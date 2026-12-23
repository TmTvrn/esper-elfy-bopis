// The line's charge, on the vehicle itself: tubes of light that fill from the nose up to your hands, and a pool of it on the floor.
import * as T from 'three'
import {CHARGE_COLORS} from './cart-model.mjs'

const TINTS = CHARGE_COLORS.map(c => new T.Color(c))
export function createChargeGlow() {
  const uniforms = {
      fill: {value: 0},
      power: {value: 0}, // how bright the filled part is
      time: {value: 0},
      flash: {value: 0},
      tint: {value: TINTS[1].clone()},
    },
    tube = new T.ShaderMaterial({
      uniforms,
      vertexShader:
        'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec2 u;varying vec3 n;uniform float fill,power,time,flash;uniform vec3 tint;
        void main(){float on=1.-smoothstep(fill-.02,fill+.02,u.x),edge=smoothstep(.09,.0,abs(u.x-fill))*step(.02,fill)*step(fill,.985),
          run=pow(.5+.5*sin(u.x*26.-time*17.),5.);
          vec3 idle=mix(vec3(.05,.07,.13),vec3(.2,.26,.38),.5+.5*n.y),hot=tint*(.62+.38*power+run*.5)+vec3(.55)*run*power*(.4+.6*max(0.,n.z));
          gl_FragColor=vec4(mix(idle,hot,on)+edge*vec3(1.2,1.1,.8)+flash*(tint+.5),1.);
          #include <colorspace_fragment>
        }`,
    }),
    pool = new T.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 u;void main(){u=uv*2.-1.;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;vec4 near=projectionMatrix*vec4(v.xyz*.94,1.);gl_Position.z=near.z/near.w*gl_Position.w;}',
      fragmentShader: `varying vec2 u;uniform float fill,power,time,flash;uniform vec3 tint;
        void main(){float r=length(u),a=pow(max(0.,1.-r),1.7);gl_FragColor=vec4(tint,min(.8,a*((.1+.6*fill)*power+flash*.7)));
          #include <colorspace_fragment>
}`,
    }),
    tubes = [],
    floor = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pool)
  floor.renderOrder = 3
  floor.name = 'charge on the floor'
  let share = 0
  return {
    floor,
    /** Tubes along these points of the scene's axes (x right, z back), light starting at the first point. */
    strips(parent, paths, r = 0.012) {
      for (const p of paths) {
        const curve = new T.CatmullRomCurve3(
            p.map(q => new T.Vector3(...q)),
            false,
            'catmullrom',
            0.3,
          ),
          m = new T.Mesh(new T.TubeGeometry(curve, p.length * 9, r, 7), tube)
        m.name = 'charge'
        tubes.push(m)
        parent.add(m)
      }
    },
    flash() {
      uniforms.flash.value = 1
    },
    frame(ride, dt, now, still) {
      const u = uniforms,
        on = ride.on ? Math.max(ride.charge, ride.boost) : 0
      share += (on - share) * (1 - Math.exp(-(on > share ? 14 : 9) * dt))
      u.fill.value = share < 0.005 ? -0.1 : share
      u.power.value = ride.on && (ride.onLine || ride.boost || ride.side) ? 0.45 + 0.55 * (Math.max(ride.tier, ride.boost * 3) / 3) : 0.3
      u.time.value = still ? 0 : now
      u.flash.value *= Math.exp(-dt * 5)
      u.tint.value.lerp(TINTS[ride.boost ? 2 : ride.tier || 1], Math.min(1, dt * 12))
      floor.visible = share > 0.02 || u.flash.value > 0.02
    },
    end() {
      for (const m of [...tubes, floor]) {
        m.removeFromParent()
        m.geometry.dispose()
      }
      tube.dispose()
      pool.dispose()
    },
  }
}
