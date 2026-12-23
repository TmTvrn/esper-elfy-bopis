// The arm held out: E, Space or the mouse kept down sweeps. (The single press is already the shift's "use".)
const KEYS = new Set(['KeyE', 'Space'])

export function createReach(canvas, reach) {
  const down = new Set()
  const set = (name, on) => {
    on ? down.add(name) : down.delete(name)
    reach(down.size > 0)
  }
  const key = e => KEYS.has(e.code) && !e.repeat && set(e.code, e.type === 'keydown'),
    press = e => e.button === 0 && e.pointerType === 'mouse' && set('mouse', true),
    lift = e => e.pointerType === 'mouse' && set('mouse', false),
    drop = () => {
      down.clear()
      reach(false)
    }
  addEventListener('keydown', key)
  addEventListener('keyup', key)
  canvas.addEventListener('pointerdown', press)
  addEventListener('pointerup', lift)
  addEventListener('blur', drop)
  return {
    button: on => set('button', on),
    dispose() {
      removeEventListener('keydown', key)
      removeEventListener('keyup', key)
      canvas.removeEventListener('pointerdown', press)
      removeEventListener('pointerup', lift)
      removeEventListener('blur', drop)
    },
  }
}
