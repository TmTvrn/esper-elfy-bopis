"""Rebuild service.md tables with Python 3.10+ and no dependencies."""
from collections import defaultdict
from heapq import heappush, heappop
from json import loads
from math import ceil, dist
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


def curb(interval, dwell, runners):
    bays, crew = [0]*8, [0]*runners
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


# Train phase from envelope.py: cage lock closes 68.50 s and releases 128.20 s after
# RAIL departure, at a 163.03 s headway. Copied so this script stays dependency-free.
CLOSE, RELEASE, HEADWAY, CYCLE = 68.50, 128.20, 163.03, 45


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
    """Check the resources and the swept cart strip against blockout solids."""
    items = loads(REPORT.with_name("layout.json").read_text())["items"]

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
    for level in "012":
        assert len(boxes(level, "bench")) >= 8 and len(boxes(level, "stall")) >= 14
    assert len(boxes("0", "counter")) == 10 and len(boxes("0", "queue")) == 20
    assert len(boxes("1", "table", "DIN")) == 22 and len(boxes("1", "table", "CAFE")) == 12
    assert len(boxes("G", "seats")) == 8 and len(boxes("0", "bulk")) == 10
    assert sum(w*d for _, _, w, d in boxes("2", "holding")) >= 36*1.2

    def sweep(a, b):
        # Inflate the orthogonal segment by 0.9 m in each direction.
        assert a[0] == b[0] or a[1] == b[1]
        for item in items:
            if item["l"] != "0" or not item["solid"]:
                continue
            x, z, w, d = item["b"]
            clear = (min(a[0], b[0])-.9 >= x+w or max(a[0], b[0])+.9 <= x
                     or min(a[1], b[1])-.9 >= z+d or max(a[1], b[1])+.9 <= z)
            assert clear, (a, b, item)
        return dist(a, b)

    stage, corner, ops = (-58, 23), (-58, 42), (-46, 42)
    for car in "01":
        x, z, _, depth = shaft("0", "OPS"+car)
        turn = (x-1.1, ops[1])
        sweep(ops, turn)
        sweep(turn, (turn[0], z+depth/2))
    return ceil(sweep(stage, corner) + sweep(corner, ops))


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
        ("Prepacked curbside", ["Spacing / minimum dwell / crew", "Cars", "Holding peak",
                                "Bay to pull", "Arrival to handoff"],
         [[f"{interval} / {dwell} / {crew}", *curb(interval, dwell, crew)]
          for interval, dwell, crew in ((150, 300, 3), (0, 300, 4), (50, 300, 3),
                                        (50, 300, 4), (50, 480, 4))]),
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
