// The park is only drawn again when something changed. Whatever changes it (a picture that arrived, a lamp) asks here.
let draw = () => {}
export const onRedraw = fn => {
  draw = fn
}
export const requestRedraw = () => draw()
