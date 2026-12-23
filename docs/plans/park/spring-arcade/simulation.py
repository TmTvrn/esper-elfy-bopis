"""Rebuild service.md tables with Python 3.10+ and no dependencies."""
from collections import defaultdict
from heapq import heappush, heappop
from json import loads
from math import ceil
from pathlib import Path
from random import Random
from statistics import mean

HOUR = 3600
WARM = 600
REPORT = Path(__file__).with_name("service.md")
MARK = "<!-- replay -->"


def peak(intervals):
    # Departures before arrivals at the same second.
    active = worst = 0
    for _, delta in sorted((t, d) for a, b in intervals if a < b
                           for t, d in ((a, 1), (b, -1))):
        active += delta
        worst = max(worst, active)
    assert active == 0
    return worst


def stats(values):
    return f"{mean(values):.0f}/{sorted(values)[ceil(.95 * len(values))-1]}/{max(values)}"


class Bank:
    """One party or one cart per car. Reservations append to a car's route."""
    def __init__(self, count, leg):
        self.cars = [(-WARM, 0)] * count
        self.leg = leg
        self.work = 0

    def quote(self, ready, start, end):
        assert start != end
        board, empty, i = min((max(ready, free) + abs(floor - start) * self.leg,
                               abs(floor - start) * self.leg, i)
                              for i, (free, floor) in enumerate(self.cars))
        return board, empty, i

    def call(self, ready, start, end):
        board, empty, i = self.quote(ready, start, end)
        loaded = abs(end - start) * self.leg
        self.cars[i] = (board + loaded, end)
        if 0 <= ready < HOUR:
            self.work += loaded + empty
        return board, board + loaded


def public(pool=True, west=2, grin=2, timed=True, leg=30, slow=False, heavy=False, limited=False, seed=15, lead=420):
    rng = Random(seed)
    lifts = {k: Bank(n, leg) for k, n in zip("WENG", (west, 2, 2, grin))}
    events, sales, family = [], [], []
    calls, waits, holds = defaultdict(list), defaultdict(list), defaultdict(list)
    late = 0
    landing = defaultdict(list)
    pace = .7 if slow else .9

    def request(t, group, court, origin, dest, till=""):
        if court == "W" and not west:
            court, t = "N", t + ceil(45 / pace)
        heappush(events, (t, group, court, origin, dest, till))

    # Interleave ordinary trips, including direct L2 trips in both directions.
    for i in range(-20, 120):
        a, b = rng.choice([(0, 1), (1, 0), (1, 2), (2, 1), (0, 2), (2, 0)])
        request(i*30 + rng.randrange(30), "shop", rng.choice("WEN"), a, b)

    for t in range(-502, HOUR, 163):
        for j in range(6 if heavy else (1 if limited else 3)):
            request(t + 12 + ceil(35 / pace) + 4*j, "rail", "E", 0, 1+j%2)
        for j in range(2):
            sales.append((t + 12 + ceil(65 / pace) + 4*j, "s"))

    for t in range(-450, HOUR+600, 600):
        if limited and (t-150) % 1200:
            continue
        for j in range(10):
            if t - lead + j*9 >= -WARM:
                request(t - lead + j*9, "audience", "E" if j%2 else "N", 0, 1, t)
            request(t + ceil(12 / pace) + 4*j, "midway", "E", 1, 0, "s")
        for j in range(11):
            if j < (11 if heavy else 4):
                if t - lead + j*9 >= -WARM:
                    request(t - lead + j*9, "entry", "G", 2 if j % 3 == 2 else 0, 1, t)
                request(t + ceil(12 / pace) + 4*j, "grin", "G", 1, 0, "m")
            else:
                sales.append((t + 4*j + 35 + ceil(80 / pace), "m"))

    for i in range(-10, 60):
        sales.append((60*i, "Lbsmss"[i % 6]))

    request(ceil(45/.7) + 180, "family", "E", 0, 1)
    while events:
        t, group, k, a, b, sale = heappop(events)
        if t >= HOUR:
            continue
        walk = 0
        if pool and k != "G":
            def offer(key):
                walk = 0 if key == k else ceil(48/(.7 if group == "family" else pace))
                return lifts[key].quote(t + walk, a, b)[0], walk, key
            _, walk, k = min(offer(key) for key in "WEN" if lifts[key].cars)

        board, finish = lifts[k].call(t + walk, a, b)
        if t >= 0:
            name = "G" if k == "G" else "main"
            calls[name].append(board-t)
            waits[group].append(board-t)
            admitted = max(t + walk, board-10) if timed else t + walk
            holds[group].append((t, admitted-walk))
            landing[k, a].append((admitted, board))
        if group in ("entry", "audience"):
            late += int(0 <= sale < HOUR and finish + 120 > sale)
        elif sale:
            sales.append((finish + ceil(dict(W=30, E=57, N=66, G=80)[k] / (.7 if sale == "F" else pace)), sale))
        if group == "family":
            family.append(f"{k} {t}/{board}/{finish}")
            if b == 1:
                request(finish + ceil(55/.7) + 180, group, "W", 1, 2)
            elif b == 2:
                request(finish + ceil(38/.7) + 240, group, "W", 2, 0, "F")

    assert len(waits["midway"]) == (30 if limited else 60)
    result = [len(calls["main"]), stats(calls["main"]), stats(waits["midway"]),
              stats(calls["G"]), max(map(peak, landing.values())),
              peak(holds["midway"]), peak(holds["grin"]), late]
    return result, sales, family


def checkout(sales, host=6, self_count=4, factor=1):
    lanes = {"host": [-WARM]*host, "self": [-WARM]*self_count}
    lines, waits = defaultdict(list), defaultdict(list)
    assistant = -WARM
    family = None
    for t, basket in sorted(sales):
        if t >= HOUR:
            continue
        pool = "host" if basket in "mLF" else "self"
        lane = lanes[pool]
        i = lane.index(min(lane))
        start = max(t, lane[i])
        done = start + ceil(factor * dict(m=105, L=180, F=180, s=45, b=135)[basket])
        if basket == "b":
            assistant = done = max(assistant, done) + 40
        lane[i] = done
        if basket == "F":
            family = f"{t}/{start}/{done}"
        if t >= 0:
            lines[pool].append((t, start))
            waits[pool].append(start - t)
    return [f"{len(waits[k])} · {stats(waits[k])} · {peak(lines[k])}"
            for k in lanes], family


def freight(cars, surge=False):
    bank = Bank(cars, 40)
    trips = []
    # Two-way OPS work. Include the return as a new call after remote service.
    for kind, period, dwell in [("stock", 150 if surge else 300, 390),
                                ("help", 1800, 320), ("cast", 900, 360)]:
        for t in range(-WARM, HOUR, period):
            heappush(trips, (t + 110, kind, dwell, 0))
    waits, trace = [], []
    tagged = 110
    while trips:
        t, kind, dwell, floor = heappop(trips)
        if t >= HOUR:
            break
        start, end = bank.call(t, floor, 1-floor)
        if t >= 0:
            waits.append(start-t)
        if kind == "stock" and t == tagged:
            trace.append(f"{t}/{start}/{end}")
            tagged = end+dwell if floor == 0 else -1
        if floor == 0:
            heappush(trips, (end+dwell, kind, dwell, 1))
    return [len(waits), f"{bank.work/(HOUR*cars):.0%}", stats(waits), *trace]


def pickup(source, count, walkup):
    picks = [0]*4
    pack = 0
    packed = []
    for i in range(count):
        j = picks.index(min(picks))
        # 2 lines per order. One packer shared by all four pickers.
        picks[j] = max(picks[j], i*HOUR//count) + source
        pack = max(pack, picks[j]) + 90
        packed.append(pack - i*HOUR//count)
    return [count - walkup, walkup, stats(packed), pack-HOUR]


def curb(interval, dwell, runners, count=8):
    bays, crew = [0]*count, [0]*runners
    line, pulls, done = [], [], []
    for t in (range(0, HOUR, interval) if interval else [0]*8):
        j = bays.index(min(bays))
        k = crew.index(min(crew))
        park = max(t, bays[j])
        pull = max(park, crew[k])
        finish = pull + 123
        bays[j] = max(park + dwell, finish)
        crew[k] = finish + 30
        line.append((t, park))
        pulls.append(pull-park)
        done.append(finish-t)
    return [len(done), peak(line), stats(pulls), stats(done)]


def receiving(crews=3, shut=False, extra=()):
    """One hour at the four freight berths: cold, dry, oversize and returns, in that order.

    Sixteen booked loads, 7 cold of 5 min, 7 dry of 9 and 2 returns of 8. A cold load stays shut in its truck until
    both the cold berth and a crew are free, so it warms only while it is carried in. Dry loads may borrow the
    oversize or returns berth when nothing with a claim on it is due. A crew scans for 45 s, unloads and brings the
    empty cages back in the last 90 s. shut closes the oversize berth. extra adds loads as (minute, stream, minutes).
    """
    base = [(60*(4+8*i), "cold", 300) for i in range(7)]+[(60*(1+8*i), "dry", 540) for i in range(7)]
    base += [(60*22, "returns", 480), (60*50, "returns", 480)]
    loads = sorted(base+[(60*m, k, 60*n) for m, k, n in extra])
    berth, team = {"cold": 0, "dry": 0, "oversize": HOUR*9 if shut else 0, "returns": 0}, [0]*crews
    waits, stay, warm, blocked = [], [], [], 0
    due = {k: [t for t, q, _ in loads if q == k] for k in berth}
    for t, kind, work in loads:
        can = ["returns"] if shut and kind == "oversize" else [kind]
        if kind == "dry":
            can += [b for b in ("oversize", "returns") if not any(t-900 < d < t+work+45 for d in due[b])]
        b = min(can, key=lambda q: max(t, berth[q]))
        j = team.index(min(team))
        start = max(t, berth[b], team[j])
        blocked += berth[b] > t
        berth[b] = team[j] = start+45+work
        waits.append((start-t)/60)
        stay.append((t, start+45+work))
        if kind == "cold":
            warm.append((45+work)/60)
    late = max(e for _, e in stay)-HOUR
    return [len(loads), f"{mean(waits):.0f}/{max(waits):.0f} min", peak([(t, t+w*60) for (t, _), w in zip(stay, waits)]),
            blocked, f"{max(warm):.0f} min", f"{max(0, late)/60:.0f} min"]


# Train phase from envelope.py: cage lock closes 68.50 s and releases 128.20 s after
# RAIL departure, at a 163.03 s headway. Copied so this script stays dependency-free.
CLOSE, RELEASE, HEADWAY, CYCLE = 68.50, 128.20, 163.03, 45
# The bad minute at the dock: an oversize truck and a refused load that goes back out through quarantine.
BAD = ((24, "oversize", 20), (24, "returns", 15))


def cargo(policy, late=0.0, seed=4, stall=0, blind=0):
    """Replay air-cargo requests against trains that can run late.

    timetable: envelope.py's grant(), which reads the clock against scheduled departures.
    event: grant only from the actual departure and positive clearance of the last train.
    late: share of departures delayed 5-90 s. stall: one train held this long at 1,800 s.
    blind: seconds of lost train position at 2,400 s, when the event rule must deny.
    """
    rng = Random(seed)
    sched = [k*HEADWAY for k in range(-4, int(HOUR/HEADWAY)+6)]
    actual, prev = [], -1e9
    for t in sched:
        d = rng.uniform(5, 90) if rng.random() < late else 0
        if stall and t <= 1800 < t + HEADWAY:
            d += stall
        prev = max(t + d, prev + 120)
        actual.append(prev)
    ask = Random(seed + 100)
    requests = sorted(ask.uniform(0, HOUR) for _ in range(30))
    hits = 0
    waits, cycles = [], []
    for r in requests:
        t = r
        while t < HOUR + 900:
            if policy == "timetable":
                ok = (t - RELEASE) % HEADWAY + CYCLE <= HEADWAY - (RELEASE - CLOSE)
            else:
                ok = not (blind and 2400 <= t < 2400 + blind) and not any(
                    dep <= t < dep + RELEASE and t + CYCLE > dep + CLOSE for dep in actual)
            # One handler, so cycles never overlap under either rule.
            if ok and not any(a < t + CYCLE and t < b for a, b in cycles):
                break
            t += 1
        end = t + CYCLE
        cycles.append((t, end))
        waits.append(round(t - r))
        hits += any(dep + CLOSE < end and t < dep + RELEASE for dep in actual)
        # A train not yet departed needs no hold: CLOSE exceeds CYCLE.
        assert not any(t < dep and dep + CLOSE < end for dep in actual)
    return [len(requests), hits, stats(waits)]


def spine(runners_h, stock_h, length=31, speed=1.0, seed=7):
    """Count head-on meetings in the 1.8 m DUG-OPS strip, which takes one cart."""
    rng = Random(seed)
    trips = []
    for rate, kind in ((runners_h, "runner"), (stock_h, "stock")):
        for _ in range(rate):
            t = rng.uniform(0, HOUR)
            trips += [(t, +1), (t + length/speed + 60, -1)]
    trips.sort()
    meets, waits = 0, []
    busy = {+1: [], -1: []}
    for t, way in trips:
        clash = [b for a, b in busy[-way] if a <= t < b]
        start = max([t] + clash)
        meets += bool(clash)
        waits.append(round(start - t))
        busy[way].append((start, start + length/speed))
    return [len(trips), meets, stats(waits)]


def table(headers, rows):
    def row(values):
        return "| " + " | ".join(map(str, values)) + " |"
    return "\n".join([row(headers), row(["---"]*len(headers)), *map(row, rows)])


def check_layout():
    """Check the resources against layout.json and return the cart run from the pack benches to the stock lifts."""
    plan = loads(REPORT.with_name("layout.json").read_text())
    items = plan["items"]

    def boxes(level, kind, palette=None):
        return [i["b"] for i in items if i["l"] == level and i["k"] == kind
                and (palette is None or i["p"] == palette)]

    def shaft(level, tag):
        b, = [i["b"] for i in items if i["l"] == level
              and i["k"] == "lift" and i["tag"] == tag]
        return b

    for tag, decks in [("PL-W", "012"), ("PL-E", "012"), ("PL-N", "012"),
                       ("GR", "0G1"), ("OPS", "0B")]:
        for car in "01":
            assert all(shaft(level, tag+car) == shaft("0", tag+car) for level in decks)
    # A bench seats three and a perch one. The kit places both; the drawn banquettes come on top.
    seats = {level: sum({"bench": 3, "perch": 1}.get(p[0].split("_")[0], 0)
                        for p in plan["props"] if p[1] == level) for level in "012"}
    for level in "012":
        assert seats[level] >= 32 and len(boxes(level, "stall")) >= 14, (level, seats)
    tills = {i["tag"] for i in items if i["l"] == "0" and i["k"] == "counter"}
    assert {"1", "2", "3", "4", "5"} <= tills and len(boxes("0", "queue")) >= 6
    assert any(i["tag"] == "Self pay ring" for i in items)
    assert len(boxes("1", "table", "DIN")) == 18 and len(boxes("1", "table", "CAFE")) == 8
    assert len(boxes("G", "seats")) == 8 and len(boxes("0", "bulk")) >= 10
    assert sum(w*d for _, _, w, d in boxes("2", "holding")) >= 36*1.2

    # Shortest run for a 1.8 m wide cart strip between the solids, on a 0.25 m grid.
    cell, half = .25, .9
    x0, z0, nx, nz = -70, 0, 120, 340
    shut = bytearray(nx*nz)
    for i in items:
        if i["l"] != "0" or not i["solid"]:
            continue
        x, z, w, d = i["b"]
        for m in range(max(0, ceil((x-half-x0)/cell)), min(nx, ceil((x+w+half-x0)/cell))):
            for n in range(max(0, ceil((z-half-z0)/cell)), min(nz, ceil((z+d+half-z0)/cell))):
                shut[m*nz+n] = 1

    def at(p):
        """The nearest cell where the strip fits. A worker stands closer to a bench than a cart does."""
        a, b = round((p[0]-x0)/cell), round((p[1]-z0)/cell)
        near = [(i*i+j*j, a+i, b+j) for i in range(-6, 7) for j in range(-6, 7)
                if 0 <= a+i < nx and 0 <= b+j < nz and not shut[(a+i)*nz+b+j]]
        assert near, f"No room for a cart within 1.5 m of {p}"
        return min(near)[1:]

    def run(start, goal):
        (a, b), end = at(start), at(goal)
        far, heap = {(a, b): 0}, [(0, a, b)]
        while heap:
            t, m, n = heappop(heap)
            if (m, n) == end:
                return t
            if t > far[m, n]:
                continue
            for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (1, -1), (-1, 1), (-1, -1)):
                u, v = m+i, n+j
                if 0 <= u < nx and 0 <= v < nz and not shut[u*nz+v]:
                    k = t + cell*(1.414 if i and j else 1)
                    if k < far.get((u, v), 1e9):
                        far[u, v] = k
                        heappush(heap, (k, u, v))
        raise AssertionError(f"No 1.8 m cart run from {start} to {goal}")

    packs = [(j["x"], j["z"]) for j in plan["jobs"] if j["kind"] == "pack"]
    runs = []
    for car in "01":
        x, z, _, depth = shaft("0", "OPS"+car)
        runs.append(min(run(p, (x-1.1, z+depth/2)) for p in packs))
    return ceil(max(runs))


def report():
    lift_rows, family_rows, till_rows = [], [], []
    for name, options in [
        ("Local", dict(pool=False, timed=False)),
        ("Pooled", dict(timed=False)),
        ("Timed", {}),
        ("W1 off", dict(west=1)),
        ("G1 off", dict(grin=1)),
        ("West shut + still", dict(west=0, slow=True)),
        ("West shut + still, limited", dict(west=0, slow=True, limited=True)),
        ("35 s", dict(leg=35)),
        ("Surge", dict(heavy=True)),
        ("Surge, G1 off, 35 s", dict(heavy=True, grin=1, leg=35)),
    ]:
        row, sales, family = public(**options)
        assert len(family) == 3
        till, paid = checkout(sales)
        assert paid
        family_rows.append([name, *family, paid])
        till_rows.append([name, *till])
        lift_rows.append([name, *row])
        if name == "Timed":
            assert row[4] <= 2 and row[-1] == 0
            for h, s in [(5, 4), (6, 3)]:
                till_rows.append([f"Timed, {h}+{s}, +25%", *checkout(sales, h, s, 1.25)[0]])

    # Distance at 1 m/s, two 30 s picks and one 90 s pack per order.
    ops = 2*check_layout() + 20 + 60
    robustness = []
    for case, west, limited, lead in (("Timed", 2, False, 420), ("W1 off", 1, False, 420),
                                ("W1 off, limited", 1, True, 420),
                                ("West shut + still, limited", 0, True, 420),
                                ("West shut + still, limited, early", 0, True, 540)):
        rows = [public(seed=i, west=west, limited=limited, slow=not west, lead=lead)[0]
                for i in range(1, 31)]
        p95 = sorted(int(r[1].split("/")[1]) for r in rows)
        robustness.append([case, p95[0], p95[14], p95[-1],
                           max(r[4] for r in rows), sum(r[-1] > 0 for r in rows)])
    tables = [
        ("Lift dispatch", ["Case", "Main calls", "Main delay", "Midway down",
                           "Grin pair", "Landing peak", "Midway held", "Grin held",
                           "Late groups"], lift_rows),
        ("Thirty background patterns", ["Case", "Best p95", "Lower median p95",
                                           "Worst p95", "Landing peak", "Runs with late groups"],
         robustness),
        ("Family clock", ["Case", "Station → Loop", "Loop → Attic", "Attic → Station",
                          "Till"], family_rows),
        ("Tills", ["Case", "Hosted", "Self"], till_rows),
        ("Freight", ["OPS service", "Calls", "Work", "Delay", "Stocker out", "Stocker back"],
         [[f"{n} active · {rate} fills/h", *freight(n, rate == 24)]
          for rate in (12, 24) for n in (2, 1)]),
        ("Order preparation", ["Source", "Drive-up", "HELP", "Through pack", "Last pack vs hour"],
         [["OPS", *pickup(ops, 32, 8)], ["OPS surge", *pickup(ops, 48, 12)],
          ["Floor sensitivity", *pickup(510, 32, 8)]]),
        ("Prepacked curbside", ["Spacing / minimum dwell / crew / bays", "Cars", "Holding peak",
                                "Bay to pull", "Arrival to handoff"],
         [[f"{interval} / {dwell} / {crew} / {count}", *curb(interval, dwell, crew, count)]
          for interval, dwell, crew, count in ((150, 300, 3, 8), (0, 300, 4, 8), (50, 300, 3, 8),
                                               (50, 300, 4, 8), (50, 480, 4, 8), (50, 480, 4, 12))]),
        ("Freight berths", ["Hour at the dock", "Loads", "Wait at the gate, mean/longest", "Trucks waiting at once",
                            "Loads that found their berth taken", "Cold load out of the cold", "After the hour"],
         [[label, *receiving(**kw)] for label, kw in (
             ("Booked loads, three crews", {}),
             ("Oversize 20 min and rejected pallet 15 min together, three crews", dict(extra=BAD)),
             ("The same with two crews", dict(crews=2, extra=BAD)),
             ("The same with three crews, oversize berth shut", dict(shut=True, extra=BAD)))]),
        ("Cargo interlock with late trains", ["Grant rule / trains", "Requests", "Cycles inside lock",
                                              "Wait"],
         [[f"{policy} / {label}", *cargo(policy, **kw)]
          for policy in ("timetable", "event")
          for label, kw in (("on time", {}), ("30% late", dict(late=.3)),
                            ("30% late + 240 s stall", dict(late=.3, stall=240)),
                            ("on time + 300 s position loss", dict(blind=300)))]),
        ("West service spine", ["Runner / stock trips per hour", "Passes", "Head-on meetings",
                                "Wait"],
         [[f"{r} / {k}", *spine(r, k)] for r, k in ((24, 12), (24, 24), (72, 24))]),
    ]
    return "\n\n".join(f"### {name}\n\n{table(headers, rows)}"
                        for name, headers, rows in tables)


if __name__ == "__main__":
    before, _, after = REPORT.read_text().split(MARK)
    REPORT.write_text(before + MARK + "\n\n" + report() + "\n\n" + MARK + after)
