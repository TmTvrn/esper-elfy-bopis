"""Round 2 sensitivity checks. Run with python3 -B service.py."""
import csv
import math
from pathlib import Path

HERE = Path(__file__).resolve().parent


def arrivals(span):
    # Alternate medium destinations. Large always uses hosted.
    base = "LMSMS" * 4 + "L"
    events = []
    for i, size in enumerate(base):
        hosted = size == 'L' or i % 5 == 3
        events.append((25 * i, hosted, size))
    events += [(300, True, 'L')]
    for n, offset, hosted in [(9, 0, False), (8, 1, True), (7, 2, False)]:
        for j in range(n):
            events.append((180 + offset + j * span / (n-1), hosted, 'M' if hosted else 'S'))
    assert len(events) == 46
    return sorted(events)


def lanes(events, hosted, count, factor):
    free = [0] * count
    bookings = [[] for _ in free]
    waits = []
    assisted_until = 0
    for arrival, host, size in events:
        if host != hosted:
            continue
        k = free.index(min(free))
        begin = max(arrival, free[k])
        duration = ({'M': 105, 'L': 180} if hosted else {'S': 45, 'M': 135})[size]
        end = begin + factor * duration
        if not hosted and size == 'M':
            end = assisted_until = max(end, assisted_until) + 40
        bookings[k].append((arrival, begin, end))
        free[k] = end
        waits.append(begin-arrival)
    jobs = sum(bookings, [])
    peak = deferred = 0
    for t, _, _ in jobs:
        queues = [sum(a <= t < b for a, b, _ in line) for line in bookings]
        peak = max(peak, sum(queues))
        deferred = max(deferred, sum(max(0, q-2) for q in queues))
    return (len(jobs), round(sum(waits)/len(waits)),
            math.ceil(sorted(waits)[math.ceil(.95*len(jobs))-1]),
            peak, deferred, sum(e <= 600 for _, _, e in jobs), math.ceil(max(free)))


def review():
    with (HERE.parent / 'checkout.tsv').open(encoding='utf8') as f:
        slots = list(csv.DictReader(f, delimiter='\t'))
    with (HERE.parent / 'blockout/addresses.tsv').open(encoding='utf8') as f:
        ids = {r['key'] for r in csv.DictReader(f, delimiter='\t')
               if r['source'] == 'stock' and r['stop'] == 'S1'}
    assert ids == {r['product_id'] for r in slots if r['product_id']}
    assert len(ids) == 38 and len(slots) == 44
    units = [sum(int(r[key]) for r in slots)
             for key in ('visible_units', 'behind_units', 'reserve_units', 'current_units')]
    assert units == [47, 20, 39, 106]
    out = ['# Service sensitivity · Round 2', '',
           'Rebuild with `python3 -B service.py`. See [workforce review](audits/06-workforce.md) for spatial limits and mitigations.',
           '', '## Checkout · assigned lines', '',
           'Independent timing test, separate from the walking trace. From empty, send one group every 25 s from 0 to 500 s, repeating large/medium/small/medium/small four times then ending with large. A large family arrives at 300 s. Host all large and the second medium in each cycle. Send other baskets to self. From seconds 180/181/182 respectively, distribute nine small train, eight hosted medium Grin and seven small Midway groups evenly across each indicated span.',
           '', 'Assign each arrival to the earliest predicted free lane of its type, preserving order per lane. Hosted medium/large take 105/180 s. Self small/medium take 45/135 s. One assistant serves every self medium serially for 40 s after scanning. Slow cases increase scan/payment times only. Whole seconds, mean rounded, p95 by nearest rank. No walk-up delay, missed calls, initial backlog or routing error. Demand and times are assumed.',
           '', '| Wave / lanes / slowdown | Type | Groups | Mean wait s | p95 wait s | Peak waiting | Peak beyond two per lane | Paid by 600 s | Last paid s |',
           '|---|---|---:|---:|---:|---:|---:|---:|---:|']
    for span, h, s, factor in [(180,6,4,1), (45,6,4,1), (45,5,4,1.25), (45,6,3,1.25)]:
        for hosted, count in [(True,h), (False,s)]:
            row = lanes(arrivals(span), hosted, count, factor)
            out.append(f'| {span} s / {h}+{s} / +{(factor-1):.0%} | {"host" if hosted else "self"} | '
                       + ' | '.join(map(str, row)) + ' |')
    out += ['', 'Beyond two counts simultaneous reservations without a physical waiting cell, even when other lines have space. Peak columns can occur at different times. Count from first request through payment, including waiting away from the lanes. A reservation defers a trip to the tills. It cannot create floor area or capacity.',
            '', f'Checkout ledger matched {len(ids)} stock keys plus {len(slots)-len(ids)} concept rows against Study 03. {units[0]} visible + {units[1]} behind + {units[2]} reserve = {units[3]} units.',
            '', '## Space and staffing thresholds', '',
            'Uniform demand and perfect turnover give ceilings only. A partial cycle carries over. Food uses one meal per diner. Pickup assumes prepacked orders.', '',
            '| Resource | Positions | Minutes per use | Ceiling per hour | Test per hour | Utilization |',
            '|---|---:|---:|---:|---:|---:|']
    for label, n, minutes, demand in [
        ('DIN',88,35,120), ('DIN slow',88,50,120), ('CAFE',48,25,64),
        ('L4 meal assembly',2,.75,144), ('L4 single line',1,.75,144),
        ('DUG bays',8,5,72), ('DUG late',8,8,72),
        ('DUG runners',3,2.55,72), ('DUG reserve active',4,2.55,72),
        ('DUG sustained picking',4,7,32), ('DUG sustained packing',1,1.5,32),
        ('Berths, mixed batch',4,(6+6+9+12)/4,16)]:
        rate = n*60/minutes
        out.append(f'| {label} | {n} | {minutes:g} | {rate:.1f} | {demand} | {demand/rate:.1%} |')
    out += ['', '## Personal storage by shift', '',
            'Assumed overlap as in [Neon reviewer 9](../neon-floorplan/agents/agent-09-crew-facilities-challenge.md). Day visitors add four lockers only.',
            '', '| Team | Open | Mid | Close | Active open + mid | Overlap |', '|---|---:|---:|---:|---:|---:|']
    teams = [('Station',12,6,12), ('Upper retail',9,5,9), ('Tills',6,4,7),
             ('Food',7,5,7), ('Pickup',6,3,6), ('Receiving',7,2,5), ('Transport',3,2,3),
             ('Show',4,3,4), ('Facilities',3,2,4), ('Care',3,1,3), ('Leads',2,1,2)]
    totals = [sum(column) for column in list(zip(*teams))[1:]]
    for team, a, b, c in teams + [('Total', *totals)]:
        out.append(f'| {team} | {a} | {b} | {c} | {a+b} | {a+b+c} |')
    demand = sum(totals)+4
    out += ['', f'{demand} personal lockers required. Shortfall at 144 is {demand-144}. At 182, spare capacity is {182-demand}. At 15% more demand, shortfall is {math.ceil(demand*1.15)-182}.']
    return '\n'.join(out) + '\n'


if __name__ == '__main__':
    (HERE / 'service.md').write_text(review(), encoding='utf8')
