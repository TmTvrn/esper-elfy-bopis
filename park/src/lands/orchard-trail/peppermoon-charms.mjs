// Peppermoon charm tower (products 291-293) by the backpacks, level 2.
import pmHead from '../../../assets/logos/peppermoon-header.jpg?inline' // 2:1
import {F2, star, header} from '../../props/wall-display-kit.mjs'
import {tau} from '../../core/math.mjs'

function starTag(a, W, H) {
  a.fillStyle = '#8a6a2e'
  a.beginPath()
  a.arc(W / 2, H / 2, W * 0.48, 0, tau)
  a.fill()
  a.fillStyle = '#c9a24a'
  a.beginPath()
  a.arc(W / 2, H / 2, W * 0.42, 0, tau)
  a.fill()
  a.fillStyle = '#8a6a2e'
  star(a, W / 2, H / 2, W * 0.36, W * 0.08, 8)
  a.fill()
  a.fillStyle = '#e8c870'
  star(a, W / 2, H / 2, W * 0.3, W * 0.07, 8)
  a.fill()
}

export function buildPeppermoonCharms(kit) {
  const {disp, lvl} = kit
  const PEP = {x: 24.75, z: 36.25, face: 'S'}
  lvl('toys32')
  {
    const d = disp(PEP.x, PEP.z, PEP.face, F2)
    const VEL = '#7a1a3a',
      CREAM = '#f4ead2',
      BRASS = '#c9a24a',
      NAVY = '#16224f'
    d.p(0, 0.3, 0, 0.3, 0.05, VEL)
    d.p(0, 0.3, 0.05, 0.22, 0.03, '#5a1030') // velvet base disc
    d.p(0, 0.3, 0.08, 0.022, 1.645, BRASS) // brass pole (seated into header at 1.72)
    d.b(0, 0.3, 1.72, 0.82, 0.05, 0.46, NAVY)
    d.b(0, 0.3, 1.72, 0.86, 0.03, 0.5, '#0c1233') // header board (faces the aisle)
    d.pl2(pmHead, 0, 0.34, 1.95, 0.8, 0.4)
    // tiny daypack on a ledge, with the charm dangling from its zip pull
    d.b(0, 0.3, 0.82, 0.56, 0.36, 0.04, '#d8c9a8') // ledge (0.82..0.86, supports daypack and lower charm)
    d.b(0, 0.3, 0.86, 0.26, 0.14, 0.3, '#2c4aa0')
    d.b(0, 0.3, 0.86, 0.2, 0.03, 0.16, '#3a5cc0')
    d.b(0, 0.3, 0.97, 0.14, 0.03, 0.16, '#3a5cc0')
    d.b(-0.1, 0.3, 0.9, 0.025, 0.14, 0.2, '#0c1233')
    d.b(0.1, 0.3, 0.9, 0.025, 0.14, 0.2, '#0c1233') // straps
    d.b(0, 0.3, 1.12, 0.08, 0.03, 0.02, '#0c1233')
    d.s('seed', 0, 0.38, 1.0, 0.012, 0.012, 0.012, BRASS)
    // charm builder: velvet pouch, cream crescent light, brass clip and star medallion on a chain
    const charm = (a, dd, y) => {
      d.s('seed', a, dd, y - 0.02, 0.012, 0.018, 0.012, BRASS) // clip
      d.bm(a, dd, y - 0.03, a, dd, y - 0.11, 0.004, BRASS)
      d.s('round', a, dd, y - 0.2, 0.075, 0.085, 0.075, VEL)
      d.s('round', a, dd, y - 0.21, 0.06, 0.075, 0.06, '#a02a52') // pouch
      // crescent: a cream disc with the pouch colour biting a round bite out of it
      d.s('seed', a, dd + 0.058, y - 0.2, 0.056, 0.056, 0.02, '#fff1c4', true)
      d.s('seed', a + 0.022, dd + 0.07, y - 0.195, 0.05, 0.05, 0.02, '#8a2040')
      d.s('seed', a + 0.018, dd + 0.07, y - 0.2, 0.016, 0.016, 0.01, '#ffd68a', true) // warm glow in the hollow
      d.bm(a, dd, y - 0.28, a, dd, y - 0.34, 0.004, BRASS)
      d.pl('pmstar', 128, 128, starTag, a, dd + 0.012, y - 0.39, 0.1, 0.1)
    }
    for (const [a, y] of [[-0.28, 1.52], [0.28, 1.38], [0, 1.22]]) {
      d.bm(0, 0.3, y + 0.02, a, 0.3, y + 0.02, 0.012, BRASS)
      d.s('seed', a, 0.3, y + 0.02, 0.02, 0.02, 0.02, BRASS)
      charm(a, 0.3, y)
    }
    d.s('seed', 0, 0.3, 1.725, 0.03, 0.03, 0.03, BRASS)
    charm(-0.12, 0.38, 0.82)
    d.bm(0, 0.3, 0.28, 0, 0.495, 0.28, 0.01, BRASS) // standoff rod supporting front placard
    d.pl(
      'pmplate',
      640,
      110,
      (a, w, h) => header(a, w, h, 'BACKPACK CHARMS', '#f4ead2', '#4a1f4a', '#c0305a', 'MOON LIGHT AND STAR TAG'),
      0,
      0.5,
      0.28,
      0.6,
      0.1,
    )
  }
}
