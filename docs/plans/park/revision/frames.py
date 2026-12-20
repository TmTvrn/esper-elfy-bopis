"""Draw the camera guides for the two walks using simple silhouettes.

Run beside the other plates. These are screen-space staging studies, not CAD.
No reference image is traced, placed or modified.
"""
from pathlib import Path

HERE = Path(__file__).resolve().parent
INK, SHADE, MID, LIT, SKY, WHITE = '#162131', '#344354', '#708494', '#aabdc3', '#e3eaeb', '#fffef4'
ACCENT = '#f25439'


class Frame:
    def __init__(self):
        self.parts = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">']
        self.rect(0, 0, 1600, 900, SKY)

    def path(self, d, color, width=0):
        style = f'fill="none" stroke="{color}" stroke-width="{width}"' if width else f'fill="{color}"'
        self.parts.append(f'<path d="{d}" {style} stroke-linecap="round" stroke-linejoin="round"/>')

    def rect(self, x, y, w, h, color, r=0):
        self.parts.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{color}"/>')

    def oval(self, x, y, rx, ry, color):
        self.parts.append(f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{color}"/>')

    def group(self, x, y, scale=1, rotate=0):
        self.parts.append(f'<g transform="translate({x} {y}) scale({scale}) rotate({rotate})">')

    def end(self):
        self.parts.append('</g>')

    def save(self, file):
        assert sum(p.startswith('<g ') for p in self.parts) == self.parts.count('</g>')
        (HERE / (file + '.svg')).write_text('\n'.join(self.parts + ['</svg>', '']))


def palm(f, x, y, size, lean=0, color=MID):
    f.group(x, y, size, lean)
    f.path('M-18 0Q20 -172 0 -323Q43 -227 20 0Z', color)
    for angle in (-83, -56, -28, 0, 34, 62, 87):
        f.group(0, -312, 1, angle)
        f.path('M0 0Q-76 -99 0 -178Q-5 -96 26 -58Z', color)
        f.end()
    f.end()


def villa(f, x, y, size):
    f.group(x, y, size)
    f.oval(0, -6, 255, 31, LIT)
    f.oval(-5, -9, 230, 25, WHITE)
    f.oval(-102, -6, 92, 16, MID)
    f.rect(-111, -128, 224, 110, MID, 42)
    f.oval(0, -167, 159, 149, MID)
    f.oval(-3, -178, 151, 137, LIT)
    for dx, dy, rx, ry in [(0, -217, 58, 52), (0, -106, 54, 53),
                           (-102, -184, 28, 46), (102, -184, 28, 46),
                           (-94, -105, 23, 21), (94, -105, 23, 21),
                           (-71, -269, 23, 13), (71, -269, 23, 13)]:
        f.oval(dx, dy, rx + 5, ry + 5, WHITE)
        f.oval(dx, dy, rx, ry, SHADE)
    f.path('M-38 -80Q-36 -45 -82 -25L44 -25Q32 -38 38 -80Z', WHITE)
    for i in range(5):
        f.path(f'M{-39-i*i*1.45} {-69+9*i}h{76+i*i*1.4}', MID, 4)
    f.end()


def lagoon(approach):
    f = Frame()
    f.oval(524, 330, 149, 149, WHITE)
    f.rect(0, 528, 1600, 372, LIT)
    for x, scale in [(85, .37), (220, .5), (330, .32), (495, .38), (684, .56), (1019, .51)]:
        palm(f, x, 521, scale, (x % 37) - 16, LIT)
    for x, scale in [(152, .9), (358, .62), (530, .44)]:
        f.group(x, 528, scale)
        f.oval(0, 0, 108, 13, MID)
        f.rect(-82, -75, 164, 72, MID, 13)
        for i in range(-3, 4):
            f.rect(i * 24 - 3, -77, 7, 71, SKY)
        f.path('M-105 -71Q-82 -144 0 -158Q79 -143 105 -71Z', SHADE)
        f.end()
    for i in range(9):
        f.path(f'M{(i*71)%570} {536+i*11}h{41+19*i}', SKY, i*.7+2)
    f.path('M498 525C965 571 369 590 -143 790L-60 940H1600V532Z', SKY)
    for off in (0, 68, 357, 416):
        f.path(f'M498 525C{965+off*.25} 571 {369+off} 590 {-143+off*2} 790L{-300+off*2} 940', LIT, 8 if off else 19)
    f.path('M-75 597Q995 508 495 506', MID, 13)
    for x, top, bottom in [(79,584,713), (273,568,639), (422,554,595), (528,540,571), (603,531,551)]:
        f.path(f'M{x} {top}V{bottom}', MID, 11)
    palm(f, 675, 553, .94, -10)
    palm(f, 1097, 539, .89, 15)
    if approach:
        villa(f, 858, 537, .66)
        # A bank and the right return hide the plinth and the shopper.
        f.path('M555 546Q625 499 774 524Q888 500 1028 527L1459 626L1139 700Z', MID)
        f.path('M921 0L978 294L1024 448L935 649L1448 944H1670V0Z', SHADE)
        f.path('M1040 0Q1061 151 1115 412L1042 628L1577 930', MID, 33)
    else:
        f.oval(971, 787, 388, 50, LIT)
        f.rect(676, 579, 469, 193, SHADE, 56)
        f.oval(910, 720, 233, 61, SHADE)
        f.oval(904, 594, 289, 60, INK)
        f.oval(904, 574, 289, 55, MID)
        f.oval(904, 568, 274, 48, SKY)
        villa(f, 893, 564, .91)
        # One adult Mycel in profile. Keep the small furniture in clear sky.
        f.path('M1261 520L1220 813L1148 839L1157 866H1268L1326 635L1371 839L1450 860L1457 828L1423 536Z', INK)
        f.path('M1258 303L1364 312L1421 373L1391 507L1435 620L1236 627L1244 504L1213 400Z', SHADE)
        f.path('M1251 340L1358 448L1248 557M1378 369L1247 487', MID, 17)
        f.path('M1196 188L1226 230L1215 279L1259 301L1273 343L1336 312L1350 211Z', INK)
        f.path('M1178 216L1170 185Q1230 120 1328 155L1391 188L1381 210L1330 250L1247 242Z', SHADE)
        f.path('M1171 187Q1289 140 1391 188', LIT, 12)
        f.oval(1238, 248, 9, 4, WHITE)
        f.path('M1288 384L1223 497L1093 465', INK, 56)
        f.path('M1292 383L1220 492L1091 461', SHADE, 42)
        f.oval(1091, 458, 40, 16, MID)
        f.rect(1053, 404, 77, 44, ACCENT, 12)
        f.rect(1043, 420, 98, 29, ACCENT, 8)
        f.path('M1064 426H1120', WHITE, 4)
    f.path('M-10 -20H1610V909L1490 947Q1521 632 1481 390C1457 180 1372 94 1038 113S496 71 326 210Q132 328 36 920H-10Z', INK)
    for i, col in [(0, MID), (26, SHADE), (49, LIT), (68, SHADE)]:
        f.path(f'M{12-i} 896Q{100-i} 314 296 {187-i}C536 {-21-i} 887 {127-i} 1117 {88-i}Q{1448+i} {38-i} {1508+i} 397L{1550+i} 903', col, 12 if i != 49 else 4)
    f.save('lagoon-approach' if approach else 'lagoon-turn')


def promenade():
    f = Frame()
    # Look east from the arcade side. The train's nose comes west towards us.
    f.rect(0, 580, 1600, 320, LIT)
    for i in range(6):
        f.path(f'M{425+i*90} -40L{949+i*40} 385', WHITE, 12)
    f.path('M365 179Q941 59 1570 307M457 306Q1058 213 1590 390', WHITE, 11)
    f.path('M300 610L440 321L616 417L701 342L788 410L800 552H1310L1448 609Z', MID)
    f.path('M638 570Q646 408 1008 382Q1336 358 1390 617H1225Q1181 461 1009 465Q786 467 771 596Z', MID)
    f.path('M704 500Q914 322 1227 462', LIT, 16)
    f.path('M784 588Q795 459 1012 461Q1197 451 1239 594Z', WHITE)
    f.path('M804 589L875 545L927 553L977 529L1023 551L1112 523L1208 586Z', LIT)
    for i in range(3):
        f.group(848+i*131, 580, .68+i*.04)
        f.path('M0 0V-54H194V0H181Q161 -82 12 0Z', MID)
        f.end()
    # Twin ducted fans and a glazed canopy, distinct from the train above.
    f.group(1023, 504, .9, -10)
    f.path('M-138 2L-70 -17L-13 -8L86 -15L143 1L41 32H-47Z', SHADE)
    for x in (-111, 111):
        f.oval(x, 10, 53, 19, INK)
        f.oval(x, 9, 40, 10, SKY)
    f.oval(0, -8, 43, 26, SHADE)
    f.oval(0, -13, 37, 18, LIT)
    f.path('M-66 -4L0 8L68 -4L24 32H-27Z', ACCENT)
    f.end()
    f.path('M1181 339L1378 105L1620 58V752L1220 578Z', SHADE)
    f.path('M1230 336L1366 287L1600 112V494L1291 568Z', MID)
    f.path('M1244 563Q1370 320 1617 380V697Z', INK)
    for i in range(4):
        f.path(f'M1283 {537+i*10}L1617 {423+i*78}', LIT, 10)
    # Dry floor, inset glass and seams. Keep the display edges outside it.
    f.path('M0 900L924 587H1097L1640 787V921Z', SKY)
    for x in (94, 337, 1110, 1501):
        f.path(f'M{x} 912L1008 580', LIT, 3)
    f.path('M352 909Q635 695 955 591H1024Q772 692 762 909Z', MID)
    f.path('M387 907Q650 695 964 591H1013Q757 692 742 909Z', LIT)
    for i in range(1, 6):
        y = 590 + i*i*10
        f.path(f'M163 {y}H1460', WHITE, 2+i)
    for y in (742, 780):
        f.path(f'M0 {y}H221L358 {y-58}H491L726 {y-93}L921 610', MID, 9)
    f.path('M1236 910Q1196 745 1104 693T1070 586', MID, 36)
    for i in range(7):
        f.path(f'M{1070+i*22} {703+i*32}l112 -20', SKY, 9)
    # Shelves and the crook of the large machine frame the left edge.
    f.path('M0 0H212L657 364L618 628L0 841Z', SHADE)
    for i in range(3):
        f.path(f'M0 {455+i*156}L575 {526+i*47}', LIT, 11)
    for x, w, h in [(16, 114, 118), (146, 75, 97), (247, 68, 80), (338, 64, 68), (439, 52, 57)]:
        f.rect(x, 595-(x//4)-h//2, w, h, MID, 7)
    f.path('M0 685L242 270L544 314L628 636', INK, 42)
    for i in range(4):
        f.path(f'M{36+i*42} {333+i*97}L{149+i*43} {351+i*74}L{352+i*24} {415+i*40}', MID, 25)
    f.path('M-94 483L159 76L392 314L554 315', INK, 129)
    f.path('M-90 430L159 76L411 292L561 293', MID, 68)
    for x, y, r in [(185, 105, 149), (395, 299, 76), (560, 303, 42)]:
        for n, c in enumerate([INK, MID, SHADE, LIT]):
            f.oval(x, y, r*(1-.23*n), r*(1-.23*n), c)
    f.path('M-10 -8L-12 355Q109 -128 557 32L942 -18Z', INK)
    # A smaller silhouette and packaged purchase for scale. One foot on glass.
    f.group(678, 819, .94)
    f.oval(1, 1, 131, 12, MID)
    f.path('M-35 -124L-78 -14L-43 -5L5 -72L54 10L100 0L64 -15L32 -127Z', INK)
    f.path('M-65 -240L-13 -260L51 -241L77 -173L94 -150L64 -132L41 -177L58 -93L-59 -105L-41 -175L-73 -144L-87 -159Z', SHADE)
    f.path('M-42 -233L39 -172M35 -238L-46 -176', LIT, 7)
    f.path('M-32 -242L-37 -292L-1 -315L38 -294L26 -241Z', INK)
    f.path('M-57 -300Q-6 -346 60 -300L57 -281H-55Z', LIT)
    f.path('M52 -87L73 -149L109 -88', INK, 6)
    f.rect(43, -115, 78, 69, MID, 10)
    f.oval(81, -84, 26, 23, WHITE)
    f.end()
    # Three distinct connected passenger cabins in foreshortened view.
    f.path('M177 95L1458 365', MID, 9)
    f.path('M109 108L1474 374', WHITE, 4)
    for x, y, scale in [(1228, 288, .66), (984, 225, .85), (663, 148, 1.15)]:
        f.group(x, y, scale, 11)
        f.rect(-167, -36, 343, 89, INK, 40)
        f.rect(-159, -82, 307, 165, SHADE, 81)
        f.path('M-148 -16C-95 -122 94 -93 132 -11Z', MID)
        for i in range(5):
            f.rect(-108+i*49, -25, 38, 65, WHITE, 18)
            f.oval(-88+i*49, 15, 9, 9, MID)
        f.path('M-146 45Q23 86 143 41', LIT, 7)
        if scale > 1:
            f.path('M-145 0Q-126 -99 77 -120L33 -63L171 -96L113 -5Z', SHADE)
            f.path('M-125 -13Q-106 -71 42 -103L14 -59L102 -76Q67 -35 -45 -9Z', LIT)
            f.oval(-129, 19, 43, 45, INK)
            f.oval(-129, 19, 36, 36, ACCENT)
            f.oval(-129, 19, 23, 23, WHITE)
        f.end()
    f.save('sky-hall-view')


if __name__ == '__main__':
    lagoon(True)
    lagoon(False)
    promenade()
