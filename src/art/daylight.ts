import { lightWindows } from './skyline'
import * as T from 'three'
import type { Game } from '../game/game'
import { clamp } from '../game/rules'
import { Neighbors } from './neighbors'

// A camera-centred sky also works for the independent newspaper camera.
export class Daylight {
  private neighbors = new Neighbors()
  private lamps = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    fog: true,
  })
  private fill = new T.PointLight('#ffce90', 0, 8, 1.7)
  private uniforms = { night: { value: 0 }, dusk: { value: 0 }, angle: { value: 0 } }
  private sky = new T.Mesh(
    new T.SphereGeometry(1, 36, 22),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: this.uniforms,
      vertexShader: `varying vec3 v;
 void main(){v=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
      fragmentShader: `varying vec3 v;
 uniform float night,dusk,angle;
 float hash(vec2 p){return fract(sin(dot(p,vec2(12.32,78.62)))*43758.7);}
 void main(){
 vec3 d=normalize(v);
 float t=smoothstep(-.05,.48,d.y);
 vec3 sky=mix(mix(vec3(.66,.88,1.),vec3(.115,.55,.97),t),mix(vec3(1.,.49,.21),vec3(.36,.26,.55),t),dusk);
 vec3 nightSky=mix(vec3(.086,.095,.24),vec3(.004,.012,.061),t);
 sky=mix(sky,nightSky,night);
 vec2 grid=d.xz/(1.+max(0.,d.y))*158.;
 float star=step(.981,hash(floor(grid)))*(1.-smoothstep(.01,.19,length(fract(grid)-.5)));
 sky+=vec3(star*night*smoothstep(.05,.32,d.y));
 vec3 sun=normalize(vec3(.35,sin(angle),-cos(angle)));
 vec3 moon=normalize(vec3(-.44,.37+.12*cos(angle),-1.));
 float dist=length(d-mix(sun,moon,night));
 sky+=mix(vec3(1.,.71,.24),vec3(.69,.84,1.),night)*(.15*exp(-dist*6.)+1.5*(1.-smoothstep(.037,.04,dist)));
 gl_FragColor=vec4(sky,1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  constructor() {
    this.sky.frustumCulled = false
    this.sky.renderOrder = -100
  }
  update(g: Game) {
    this.neighbors.update(g)
    const h = g.roam.stories.hour
    const night = clamp((Math.abs(h - 12.25) - 5.65) / 1.1)
    const dusk = clamp(1 - Math.abs(Math.abs(h - 12.25) - 5.55) / 1.46)
    const angle = ((h - 6) / 12) * Math.PI
    this.uniforms.night.value = night
    this.uniforms.dusk.value = dusk
    this.uniforms.angle.value = angle
    const s = g.scene
    if (this.sky.parent !== s) s.add(this.sky, this.fill)
    const tint = (c: T.Color, day: string, gold: string, blue: string) =>
      c.set(day).lerp(new T.Color(gold), dusk).lerp(new T.Color(blue), night)
    if (s.fog) tint(s.fog.color, '#caedfc', '#ffc699', '#2c3263')
    for (const l of s.children) {
      if (l instanceof T.HemisphereLight) {
        tint(l.color, '#fffaff', '#ffe3d2', '#a6bffb')
        tint(l.groundColor, '#ffd8b7', '#e5947a', '#957baa')
        l.intensity = 1.83 - night * 0.55
      }
      if (l instanceof T.DirectionalLight) {
        tint(l.color, '#fff0d0', '#ffb265', '#a0baff')
        l.intensity = 2.13 - night * 1.28
      }
    }
    this.fill.position.copy(g.panda.root.position)
    this.fill.position.y += 2.55
    this.fill.position.z += 0.75
    this.fill.intensity = night * 6.3 + dusk * 1.3
    lightWindows(night + dusk * 0.38)
    this.lamps.opacity = clamp(night + dusk * 0.54)
    for (const o of s.children) {
      if (o.name === 'lamplight') {
        o.visible = this.lamps.opacity > 0.01 && !g.city?.ride
        if (o instanceof T.InstancedMesh) o.material.opacity = this.lamps.opacity
      }

      if (o.name !== 'illumination' && o.name !== 'reflection') continue
      o.visible = this.lamps.opacity > 0.01 && (!g.city?.ride || g.city.ferry)
      if (o.visible) {
        const m = o.children[0] as T.Mesh
        m.material = this.lamps
        if (o.name === 'reflection') o.position.z = Math.sin(g.time * 1.6) * 0.25
      }
    }
  }
}
