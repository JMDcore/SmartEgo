import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { joystick } from './joystickGeometry'
import { gamepad } from './gamepadGeometry'

type Part = T.Group

// Project the outline of each moving part into the SVG in CSS pixels.
// The callouts turn with the model without re-rendering the React tree.
function makeGuides(svg: SVGSVGElement, camera: T.Camera) {
  const labels = Array.from(svg.querySelectorAll('g'), group => ({
    group, path: group.querySelector('path')!, dot: group.querySelector('circle')!, text: group.querySelector('text')!,
  }))
  const point = new T.Vector3()
  return (index: number, part: Part, y: number, radius: number, width: number, height: number, opacity = 1, side = -1, z = 0, offset = 0, below = index === 0) => {
    // Sample the projected centreline and offset to the silhouette at this height.
    point.set(offset, y, z).applyMatrix4(part.matrixWorld)
    point.x += side * radius
    point.project(camera)
    const x = Math.round((point.x + 1) * width / 2) + side * 8
    const top = Math.round((1 - point.y) * height / 2)
    const labelX = Math.round(width * (.5 + side * .451))
    const end = labelX - side * (width > 440 ? 20 : 15)
    const bend = Math.round(Math.min(height * .07, Math.abs(x - end) * .32))
    const baseline = T.MathUtils.clamp(top + (below ? bend : -bend),12,height-12)
    const elbow = Math.round(x + (end - x) * .38)
    const {group, path, dot, text} = labels[index]
    group.style.opacity = String(opacity * T.MathUtils.smoothstep((end-x)*side, 2, 18))
    path.setAttribute('d', `M${x} ${top}H${elbow}L${elbow + side * bend} ${baseline}H${end}`)
    dot.setAttribute('cx', String(x))
    dot.setAttribute('cy', String(top))
    text.setAttribute('x', String(labelX))
    text.setAttribute('y', String(baseline))
  }
}

// Limit the dolly at extreme rotations. Sample each finish separately so even
// the small fasteners remain inside the frame as the trays move apart.
function framing(root: Part, camera:T.PerspectiveCamera) {
  const samples:{mesh:T.Mesh,points:T.Vector3[]}[]=[]
  root.traverse(mesh=>{
    if (!(mesh instanceof T.Mesh)) return
    const pos = mesh.geometry.getAttribute('position')
    const points:T.Vector3[]=[]
    const step = Math.max(1,Math.floor(pos.count/160))
    for (let i=0;i<pos.count;i+=step) points.push(new T.Vector3().fromBufferAttribute(pos,i))
    samples.push({mesh,points})
  })
  const p = new T.Vector3()
  const scale = 1/(Math.tan(camera.fov*Math.PI/360)*.905)
  return (minimum:number)=>{
    root.updateMatrixWorld(true)
    let distance = minimum
    for(const {mesh,points} of samples) for (const sample of points) {
      p.copy(sample).applyMatrix4(mesh.matrixWorld)
      distance=Math.max(distance,p.z+scale*Math.max(Math.abs(p.x)/camera.aspect,Math.abs(p.y)))
    }
    camera.position.z=distance
  }
}

export function mountModel(canvas: HTMLCanvasElement, guides: SVGSVGElement, reduced: boolean, onStage: (stage: number) => void) {
  const renderer = new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'})

  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  const scene = new T.Scene()
  const room = new RoomEnvironment()
  // Long diffusers give the polished rims continuous highlights when they rotate.
  for (const sign of [-1,1]) {
    const strip = new T.Mesh(new T.BoxGeometry(.2,12,2.4), new T.MeshBasicMaterial({color:new T.Color(7.5,8,8.5)}))
    strip.position.set(sign*10,5,4)
    room.add(strip)
  }
  const pmrem = new T.PMREMGenerator(renderer)
  const reflection = pmrem.fromScene(room, .04)
  room.dispose()
  pmrem.dispose()
  scene.environment = reflection.texture
  scene.environmentIntensity = .405
  const camera = new T.PerspectiveCamera(31,1,.1,80)
  const key = new T.DirectionalLight(0xfff8ef,3.25)
  const rim = new T.DirectionalLight(0x83ffcc,2.15)
  const fill = new T.DirectionalLight(0xcadfff,1.03)
  key.position.set(-6,8,5)
  key.castShadow = true
  key.shadow.mapSize.set(1536,1536)
  key.shadow.normalBias = .008
  key.shadow.bias = -.00012
  key.shadow.radius = 3
  Object.assign(key.shadow.camera, {left:-5.5,right:5.5,top:5.5,bottom:-5.5,near:3,far:21})
  key.shadow.camera.updateProjectionMatrix()
  fill.position.set(3,-1,3)
  const controller = gamepad()
  const fitPad = framing(controller.root, camera)
  let stick: ReturnType<typeof joystick> | undefined
  let fitStick: ReturnType<typeof framing>
  let fullPad = true
  let zoom = 1, panX = 0, panY = 0
  const guide = makeGuides(guides, camera)
  scene.add(key,rim,fill,controller.root)

  let yaw = 0, pitch = 0, target = reduced ? 1 : 0, amount = target
  let phase = 0
  let last = 0, raf = 0, inView = false, auto = false
  let pausedAt: number | null = performance.now()
  let width = 0, height = 0, stage = 0
  let transition: { start:number, from:number, duration:number, intro:boolean } | null = null
  function draw(time: number) {
    raf = 0
    if (pausedAt !== null) return
    const dt = last ? Math.min((time-last)/1000,.12) : 0
    last = time
    if (transition) {
      const {start,from,duration,intro} = transition
      const t = reduced ? 1 : T.MathUtils.clamp((time - start)/duration,0,1)
      amount = T.MathUtils.lerp(from,target,t)
      const current = amount < .32 ? 0 : amount < .68 ? 1 : 2
      if (intro && current !== stage) {
        stage = current
        onStage(stage)
      }
      if (t === 1) transition = null
    } else if (auto) {
      phase += dt * (fullPad ? .36 : .29 + .065 * Math.cos(phase * 2))
    }
    const drift = Math.sin(phase*2)
    rim.position.set(4 * Math.cos(phase), 2.8, -4)
    const reveal = T.MathUtils.smoothstep(amount,0,1)
    if (fullPad) {
      // The orbit dwells on the front and returns through a low, layered side view.
      const { keys, spread } = controller.separate(amount)
      const elevation = 1.14 - .66*reveal + pitch + .118*drift
      const azimuth = .16 - .39*reveal + yaw + .415*Math.sin(phase)
      controller.root.rotation.set(elevation,azimuth,.04-.186*reveal,'ZXY')
      controller.root.position.y = .32-.18*reveal
      fitPad(10.3 + 5.85*reveal)
      renderer.render(scene,camera)
      const facing = T.MathUtils.smoothstep(Math.cos(azimuth),.48,.84)
      guides.style.opacity = zoom>1 ? '0' : String(facing*(1-T.MathUtils.smoothstep(Math.abs(elevation),1.2,1.5)))
      guide(0,controller.face,.367,0,width,height,1,-1,.68,-3.116)
      guide(1,controller.buttons,.68,0,width,height,keys,1,-.46,2.65)
      guide(2,controller.pcb,-.04,0,width,height,spread,1,.29,2.646,true)
    } else if (stick) {
      const {root, separate, grip, sensors, pcb} = stick
      const elevation = pitch + .407 + .125*drift
      const azimuth = yaw + phase - .66 + (reduced ? 0 : .54*(reveal-1))
      const distance = separate(amount,phase)
      root.rotation.set(elevation,azimuth,0,'XYZ')
      fitStick(distance + .26*drift)
      renderer.render(scene,camera)
      const cos = Math.cos(azimuth), sin = Math.sin(azimuth)
      guides.style.opacity = zoom>1 ? '0' : String(1-T.MathUtils.smoothstep(Math.abs(elevation),.65,.95))
      guide(0, grip, 1.36, .89, width, height)
      const front = Math.abs(sin) > Math.abs(cos)
      const side = Math.sign(front ? sin : cos)
      const fade = T.MathUtils.smoothstep(Math.abs(Math.abs(cos) - Math.abs(sin)),0,.14)
      guide(1, sensors[front ? 0 : 1], -.48, .38, width, height,
        fade * T.MathUtils.smoothstep(amount,.15,.32),side,.86)
      guide(2, pcb, -1.14, 1.75 * Math.abs(cos) + 1.55 * Math.abs(sin), width, height,
        T.MathUtils.smoothstep(amount,.55,.74))
    }
    if (transition || auto) schedule()
  }
  function schedule() {
    if (pausedAt === null && !raf) raf = requestAnimationFrame(draw)
  }
  function project() {
    // At inspection scales, panning changes the crop without moving the lights.
    const limitX = (zoom-1)*width/2, limitY = (zoom-1)*height/2
    panX = T.MathUtils.clamp(panX,-limitX,limitX)
    panY = T.MathUtils.clamp(panY,-limitY,limitY)
    camera.setViewOffset(width*zoom,height*zoom,limitX-panX,limitY-panY,width,height)
    schedule()
  }
  const resize = new ResizeObserver(() => {
    const {clientWidth:w,clientHeight:h} = canvas
    if (!w || !h) return
    width = w
    height = h
    renderer.setPixelRatio(Math.min(Math.max(window.devicePixelRatio,1.5),2,Math.sqrt(3000000/(w*h))))
    renderer.setSize(w,h,false)
    project()
  })
  resize.observe(canvas)
  // Keep the remaining animation time when the viewer or the tab is hidden.
  function playback() {
    if (!inView || document.hidden) {
      pausedAt ??= performance.now()
      return
    }
    if (pausedAt === null) return
    if (transition) transition.start += performance.now() - pausedAt
    pausedAt = null
    last = 0
    schedule()
  }
  const visibility = new IntersectionObserver(entries => {
    inView = entries[entries.length - 1].isIntersecting
    playback()
  })
  visibility.observe(canvas)
  document.addEventListener('visibilitychange',playback)

  return {
    device(pad: boolean) {
      if (!pad && !stick) {
        stick = joystick()
        scene.add(stick.root)
        fitStick = framing(stick.root, camera)
      }
      fullPad = pad
      controller.root.visible = pad
      if (stick) stick.root.visible = !pad
      stage=amount=phase=yaw=pitch=panX=panY=0
      zoom=1
      transition=null
      project()
    },
    zoom(scale: number) {
      zoom=scale
      project()
    },
    reduceMotion(on: boolean) { reduced = on; schedule() },
    progress(value: number, intro: boolean) {
      target = T.MathUtils.clamp(value,0,1)
      const duration = intro ? (fullPad ? 3100 : 2250) : (fullPad ? 2150 : 1450) * Math.abs(target-amount)
      const start = (pausedAt ?? performance.now()) + (intro && fullPad ? 490 : 0)
      transition = duration ? {start, from: amount, duration, intro} : null
      schedule()
    },
    spin(on: boolean) { auto = on; schedule() },
    rotate(dx: number, dy: number) {
      if (zoom>1) {
        panX+=dx
        panY+=dy
        project()
        return
      }
      yaw += dx*.011
      pitch = T.MathUtils.clamp(pitch+dy*.009,-2,1.25)
      schedule()
    },
    dispose() {
      pausedAt = performance.now()
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange',playback)
      visibility.disconnect()
      resize.disconnect()
      scene.traverse(child => {
        if (child instanceof T.Mesh) {
          child.geometry.dispose()
          child.material.map?.dispose()
          child.material.bumpMap?.dispose()
          child.material.dispose()
        }
      })
      reflection.dispose()
      key.shadow.dispose()
      renderer.dispose()
    },
  }
}
