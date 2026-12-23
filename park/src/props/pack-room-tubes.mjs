// The pneumatic parcel tubes of the dock pack room: the path of each one. The room draws them and parcels ride them.
export const TUBES = [[-63.2, 10.02, 4.72], [-63.2, 14.72, 4.88], [-58.8, 18.23, 5.04]].map(([x, z, h]) =>
  [[x, 1.95, z], [x, h, z], [-65.05, h, z < 17 ? z : 17.1], [-65.05, h, 17.1], [-65.05, 2.4, 17.1]].filter((p, i, a) => !i || Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1], p[2] - a[i - 1][2]) > 0.05),
)
