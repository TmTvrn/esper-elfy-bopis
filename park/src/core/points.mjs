// Points and vectors as plain arrays, any number of parts
export const mixPoints = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const addScaled = (a, b, t = 1) => a.map((v, i) => v + t * b[i])
export const cross = ([i, j, k], [x, y, z]) => [j * z - k * y, k * x - i * z, i * y - j * x]
