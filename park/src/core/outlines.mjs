const {PI, cos, sin} = Math
export const starOutline = (r, k = 0.44, n = 5) =>
  Array.from({length: n * 2}, (_, i) => {
    const t = PI / 2 + (i * PI) / n,
      q = i % 2 ? r * k : r
    return [q * cos(t), q * sin(t)]
  })
