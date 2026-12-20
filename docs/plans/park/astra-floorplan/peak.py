"""Replay the ten-minute planning pulse with standard-library Python."""
from math import ceil
from pathlib import Path
import json

HERE = Path(__file__).parent
END = 600


def queue(jobs, servers, service, slots, assist=False):
    """FCFS. Keep scheduling past the cutoff to expose the recovery tail."""
    free = [0] * servers
    aide = 0
    busy = 0
    result = {}
    for arrival, name, kind in sorted(jobs):
        lane = free.index(min(free))
        start = max(arrival, free[lane])
        finish = start + service[kind]
        if assist and kind == 'm':
            aide = finish = max(finish, aide) + 40
        busy += max(0, min(finish, END) - start)
        free[lane] = finish
        result[name] = arrival, start, finish
    counts = [sum(a <= t < b for a, b, _ in result.values()) for t in range(END)]
    peak = max(counts)
    waits = sorted(b - a for a, b, _ in result.values() if a < END)
    row = (f"{len(waits)} | {peak} @ {counts.index(peak)} | {max(0, peak-slots)} / "
           f"{sum(n > slots for n in counts)} | {waits[ceil(.95*len(waits))-1]} / {max(waits)} | "
           f"{busy/(servers*END):.0%}")
    return result, row


def simulate(d, lift=False, block=False, legacy=False, slow=False, meter=False):
    name = ('Neon split' if legacy else 'Still' if slow else
            ('Both' if lift and block else 'PL-W off' if lift else 'West shut' if block else 'Open'))
    if meter:
        name = 'Timed both' if lift else 'Timed open'
    suffix = '_closed' if block else ''
    speed = .7 if slow else .9

    def walk(key, pace=speed):
        return None if d[key] is None else ceil(d[key]/pace)

    # Background till arrivals. The alternate split keeps the same basket counts.
    bg = 'LmsHs'*4 + 'L'
    arrivals = [(i*25, f'B{i:02}', kind) for i, kind in enumerate(bg)
                if not legacy or i not in (2, 3, 7, 8)]
    train = 10 if legacy else 9
    for i in range(train):
        arrivals.append((150 + ceil((i+1)*12/train) + ceil(23/speed) + walk('rail_till'),
                         f'T{i}', 's'))

    # First up slot starts at zero. Each car returns on the down half-cycle.
    family_wc = walk('entry_wc')
    ready = family_wc + 60 + walk('wc_e')
    board = ceil(ready/40)*40
    fork = walk('show_grin'+suffix)
    family = None if fork is None else board + 20 + walk('e_show') + fork
    jobs = {key: [] for key in 'wen'}
    failed = []
    free_slot = dict.fromkeys(jobs, 20)
    holds = {'G': [], 'M': [], 'Family': []}
    reservations = {}
    for source, count, kind in [('G', 10 if legacy else 8, 'H'),
                                ('M', 8 if legacy else 7, 's'), ('Family', 1, 'L')]:
        for i in range(count):
            key = source if source == 'Family' else source+str(i)
            time = family if source == 'Family' else 150 + 4*i
            if source == 'M':
                choices = 'e'
            elif meter:
                choices = 'n' if lift else 'wn'
            else:
                choices = 'n' if lift or (source == 'G' and i%4 == 3) else 'w'
            options = []
            for car in choices:
                approach = walk('show_e' if car == 'e' else 'grin_'+car+suffix)
                if time is None or approach is None or d[car+'_till'] is None:
                    continue
                req = time+approach
                if meter:
                    # Book as soon as the party can reach the lobby with 10 s spare.
                    start = max(free_slot[car], 20+40*ceil((req+10-20)/40))
                    options.append((start, walk(car+'_till'), car, req))
                else:
                    options.append((0, 0, car, req))
            if not options:
                failed.append(key)
                continue
            start, _, car, req = min(options)
            if meter:
                free_slot[car] = start+40
                reservations[key] = start
                delay = start-10-req
                holds[source].append((time, time+delay))
                req += delay
            jobs[car].append((req, key, kind))
    trips = {}
    lifts = []
    for car in 'wen':
        if lift and car == 'w':
            lifts.append('off')
            continue
        slot = 20
        requests = []
        for req, key, kind in sorted(jobs[car]):
            start = max(slot, 20+40*ceil((req-20)/40))
            assert not meter or start == reservations[key]
            slot = start+40
            trips[key] = req, start, start+20
            requests.append((req, start))
            arrivals.append((start+20+walk(car+'_till'), key, kind))
        lines = [sum(req <= t < start for req, start in requests) for t in range(END)]
        peak = max(lines)
        used = sum(start < END for _, start in requests)
        lifts.append(f'{used}/{15-used}/{len(requests)-used} · {peak}/{max(0,peak-2)}')
    hosted, hrow = queue([j for j in arrivals if j[2].isupper()], 6, {'L':180,'H':105}, 12)
    selfpay, srow = queue([j for j in arrivals if j[2].islower()], 4, {'m':135,'s':45}, 8, True)
    results = hosted | selfpay
    assert len(results) + len(failed) == 46
    assert len(trips) + len(failed) == (19 if legacy else 16)
    assert not lift or not jobs['w']
    assert all(a <= b < c for a,b,c in results.values())
    upstream = sum(a >= END for a,_,_ in results.values())
    waiting = sum(a < END <= b for a,b,_ in results.values())
    serving = sum(b < END < c for _,b,c in results.values())
    paid = sum(c <= END for _,_,c in results.values())
    assert paid+upstream+waiting+serving+len(failed) == 46
    last = max(c for _,_,c in results.values())
    load = f'| {name} | {upstream} | {waiting} | {serving} | {paid} | {len(failed)} | {last} |'
    transfer = (' / '.join(map(str,trips['Family'])) if 'Family' in trips else 'blocked')
    sale = (' / '.join(map(str,results['Family'])) if 'Family' in results else 'missed')
    family_row = f'| {name} | {family_wc} | {ready} / {board} | {fork is not None and family or "blocked"} | {transfer} | {sale} |'
    longest = max((b-a for a,b,_ in trips.values()), default=0)
    lift_row = '| '+name+' | '+' | '.join(lifts)+f' | {longest} |'
    def hold_report(source):
        periods = holds[source]
        needed = max(sum(a <= t < b for a,b in periods) for t in range(END))
        delay = max((b-a for a,b in periods), default=0)
        return f'{needed} / {delay}'
    hold_row = f'| {name} | {hold_report("G")} | {hold_report("M")} | {hold_report("Family")} | {longest} |'
    return lift_row, f'| {name} H | {hrow} |\n| {name} S | {srow} |', load, family_row, hold_row, len(failed)


def crew(d):
    free = 0
    events, rows = [], []
    for who, stem, approach, depart, pace, handling in [('Runner','pick','dispatch',60,1.,30),
                                                       ('Stocker','stock','receiving',75,.8,90)]:
        legs = [d[approach], d[stem+'_trunk'], d[stem+'_floor']]
        if None in legs:
            rows.append(f'| {who} | blocked | — | — | — |')
            continue
        base, tunnel, floor = [ceil(leg/pace) for leg in legs]
        req = depart + base
        start = max(free, req)
        free = start + 40
        face = free + tunnel + 40 + floor
        ret = face + handling + floor + 40 + tunnel
        events.append((ret, who, req, start, face, base))
    for ret, who, req, start, face, base in sorted(events):
        free = max(free, ret)+40
        back = free + base
        bay = back + 35 + ceil(d['handoff'])
        trunk = f"{bay} / {bay+60} / {bay+60+ceil(d['handoff']+2)}" if who=='Runner' else '—'
        rows.append(f'| {who} | {req} / {start} | {face} | {ret} / {back} | {trunk} |')
    return '\n'.join(rows) or 'Both stock trips blocked.'


def render(d):
    rows = [simulate(d,*args) for args in [(),(True,), (False,True), (True,True),
                                          (False,False,True), (True,True,False,True)]]
    rows.extend([simulate(d, meter=True), simulate(d, lift=True, block=True, meter=True)])
    broken = simulate(dict(d, grin_n_closed=None), lift=True, block=True, meter=True)
    lost = broken[5]
    def table(i):
        return '\n'.join(row[i] for row in rows)
    return f"""# Ten minutes at the public lifts and Star Post

[Input metres](routes.json) · [Replay](peak.py) · [Access review](audits/04-guest.md)

**Accounting at 600 seconds.** Start empty. Arrivals and service starts at 600 fall outside the window. Completions at 600 count. The last sale projects continued service with no new arrivals. Upstream includes walking and lift delay. A missing route counts separately as blocked. As a negative control, also deleting the Grin-to-north link in the timed double outage blocks {lost} purchase attempts under this dispatch rule. This extra deletion tests accounting only. All times in seconds from opening the test window.

| Run | Upstream | Till line | Paying | Paid | Blocked | Last sale |
|---|---:|---:|---:|---:|---:|---:|
{table(2)}

**One pulse, 46 purchase attempts.** At 150 the east RAIL train arrives with 36 riders and Grin / Midway release 32 / 28. Four per party gives 9 + 8 + 7 baskets. Train parties clear in 12 s across six doors, then travel 23 m from platform approach to the interior east threshold plus the interior route. Allow 12 s boarding and 6 s interlock. Both shows start a party every 4 s, each through its own outlet. Add one family and 21 background arrivals every 25 s from zero. The *Neon split* sensitivity keeps 36 + 60 people and 46 baskets but uses ten train, ten Grin, eight Midway and 18 other parties including family, matching [Round 1](../neon-floorplan/checks-and-decisions.md). Only the party counts and arrival pattern change. Walking speed 0.90 m/s, each leg rounded up. *Still* repeats both outages with effects muted and frozen and a slower 0.70 m/s pace to stress wayfinding. Speed is a sensitivity assumption. No response to signage was measured.

## Lift bottleneck

Each active car runs L0 → L1 → L0, 20 s each way including boarding, one party per leg with cart space. Family boards east up. Of fifteen down slots per car the cells give **used / idle / left behind · peak line / excess over two**, first come first served. Max wait includes projected starts after cutoff. No other riders or L2 calls included. Reserving all cars this way is optimistic.

| Run | PL-W | PL-E | PL-N | Longest down wait |
|---|---|---|---|---:|
{table(0)}

Midway uses east, every fourth Grin party uses north, remaining Grin parties and family use west. At PL-W failure, divert all west demand toward PL-N before leaving the theatre fork. With only the west band shut (L1 x −21…−15, z 38…46), use the remaining PL-W approach ({d['grin_w_closed']} m vs {d['grin_w']} m normally). The alternate route can absorb extra walking time inside an existing wait without changing the dispatch. Both outages together leave the PL-N approach at {d['grin_n_closed']} m.

The excess is **uncontrolled spill demand**, measured before staff action. Use timed calls to retain show parties in their original audience seats or standing marks and give the passing family its departure time at Midway. Issue departure times at the show, subtracting the approach walk from each reserved lift slot. Protect the bypass, stair doors and landing turn. If reservations or staff fail, suspend new admissions and reopen after lines drain. Do not hold emergency releases. Two party places per 4 × 4 m lobby require a full-scale companion and unloading test. Idle early slots cannot clear later demand.

### Test the timed call

Reserve lift times from the show roster in outlet order. Midway uses PL-E. Grin books the earliest reachable departure at PL-W or PL-N, breaking ties by shorter walk to checkout. Keep the family in a separate seated pocket at the Grin fork until called. Dispatch each party from its source for a 10 s landing buffer, allowing one late arrival to use the spare cell. The family table below records actual lobby arrivals under this rule. Compare *Timed open* and *Timed both* with their unmetered cases above. The service rate stays fixed. Protect the existing audience places until the last call and delay the next show if necessary.

| Run | Grin groups / max hold s | Midway groups / max hold s | Family groups / max hold s | Max landing wait s |
|---|---|---|---|---:|
{rows[-2][4]}
{rows[-1][4]}

Each held party needs four places including mobility spaces. The group maxima count overlapping holds after the scheduled release, excluding parties still awaiting the 4 s outlet interval. Preserve the original 32 and 28 spectator places. A late arrival that misses its slot requires a new booking. Late or missed calls are outside this replay.

## Checkout

| Run and pool | Arrived | Peak waiting @ first time | Excess groups / seconds above capacity | Wait p95 / max | Lane occupancy |
|---|---:|---|---|---|---:|
{table(1)}

H pools six staffed lanes including both flex, 12 waiting. S pools four self terminals, eight waiting. Background repeats large H, medium S, small S, medium H, small S four times then large H. Grin brings medium H, family large H, train and Midway small S. Service takes 180 / 105 s for large / medium H and 45 / 135 s for small / medium S. Every medium S blocks its terminal for an additional 40 s with one shared assistant, waiting if busy. Each pool serves in arrival order, ties by party ID. Wait includes projected starts for arrivals before cutoff. Occupancy includes assisted stalls. Keep companions beside the party. Meter excess before S1 or stop the impulse demo and release its space. Never store excess on the direct exit. Queue counts alone cannot establish clearance.

## Family with stroller and full cart

| Run | P0 to Pond | East ready / board | Grin bypass reached | Down ready / board / land | S1 arrive / start / finish |
|---|---:|---|---:|---|---|
{table(3)}

Pause 60 s at Pond for directions and water. Take the bright route past Midway, skip the scare and descend without splitting up. This is a short family errand segment. A full WC visit, lift reversal, browsing or a second stroller adds time. If the accessible path disappears, stop before that fork and request assistance.

## Simultaneous crew trips in every run

| Actor | Request / leave | A4 or G1 stage | Return lift request / base | Bay 03 arrive / served / back |
|---|---|---:|---|---|
{crew(d)}

Use the same Underway paths in each replay. Allow 40 s per freight transfer, two each way, with shared FL-OPS at departure and return and independent remote cars. Leave DUG at 60 s and receiving at 75 s. Walk to FL-OPS before requesting it. Runner moves at 1 m/s, spends 30 s picking, then at DUG pulls staged items including frozen for 20 s, checks for 15 s, walks {d["handoff"]} m to the bay, loads for 60 s and returns via the separate lane (+2 m allowance). Frozen clock starts at pull, giving {95+ceil(d["handoff"])} s to handoff completion. Stocker moves at 0.8 m/s and replenishes for 90 s including the final shelf approach before returning empties. No vehicle queue, other freight calls, shelf conflicts or crowd collisions modeled. Times after 600 are unfinished work.

One synchronized release from empty omits later trains, background lift calls and carryover lines. Repeated pulses may overlap before these queues drain. Compare the [compressed arrivals and slower tills](service.md). These deterministic service queues test timing and capacity under stated assumptions. Verify party footprints, timed call reliability, boarding, crossflows, refuges and egress separately before committing.
"""


if __name__ == '__main__':
    data = json.loads((HERE / 'routes.json').read_text())
    (HERE / 'peak.md').write_text(render(data), encoding='utf-8')
