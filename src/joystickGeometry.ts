import * as T from 'three'
import { batch, box, cylinder, fastener, finish, grain, print, put, ring, tau, thumbstick, type Paint, type Part } from './modelParts'

// Nominal scale: 1 unit = 10 mm. The cutaway PCB is illustrative.
// Each sensor has three terminals. The centre switch and the folded frame add four each.
type Hole = [x: number, z: number, radius: number]
const sensorPins = [-.25, 0, .25]
const switchPins = [-1.135, -.76]
const terminals: Hole[] = []
for (const x of sensorPins) terminals.push([x,.88,.054],[.88,x,.054])
for (const x of [-1,1]) {
  for (const z of switchPins) terminals.push([x*.315,z,.049])
  for (const z of [-1,1]) terminals.push([x*.56,z*.65,.084])
}
const mounts: Hole[] = [[-1.42,1.22,.115],[1.37,-1.23,.115]]

// Draw the solder mask and silkscreen once, rather than a mesh per track or character.
function circuit() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 1024
  const ctx = tile.getContext('2d')!
  ctx.fillStyle = '#053227'
  ctx.fillRect(0,0,1024,1024)
  ctx.translate(512,512)
  ctx.scale(1024/3.5,1024/3.1)
  ctx.lineWidth = .013
  ctx.lineJoin = 'round'
  ctx.strokeStyle = '#217059'
  for (let i=0;i<12;i++) {
    const x = (i-5.5) * .084
    ctx.beginPath()
    ctx.moveTo(x,1.32)
    ctx.lineTo(x,1.18)
    ctx.lineTo(x-.16,1.02)
    ctx.lineTo(x-.16,.88)
    ctx.lineTo(x-.39,.65)
    ctx.lineTo(x-.39,.34)
    ctx.lineTo(x-.53,.2)
    ctx.lineTo(x-.53,-.42)
    ctx.stroke()
  }
  for (let i=0;i<16;i++) {
    const z = i*.076 - .51
    ctx.beginPath()
    ctx.moveTo(1.5,z)
    ctx.lineTo(1.19,z)
    ctx.lineTo(.84,z-.35)
    ctx.lineTo(.38,z-.35)
    ctx.lineTo(.2,z-.53)
    ctx.lineTo(-.62,z-.53)
    ctx.lineTo(-1.01,z-.14)
    ctx.lineTo(-1.46,z-.14)
    ctx.stroke()
  }
  ctx.fillStyle = '#d4e4cd'
  ctx.strokeStyle = '#aecfbb'
  ctx.font = 'bold 0.094px monospace'
  for (const [label,x,z] of [['SW',-.5,-1.3],['Y',.99,.1],['X',.36,.98],['J1',.58,1.39],
    ['C5',1.33,.79],['U1',-1.44,.44],['R6',-.98,-.84],['C2',1.1,-.87]] as const) {
    ctx.fillText(label,x,z)
  }
  ctx.strokeRect(-.735,-.72,1.47,1.44)
  ctx.strokeRect(-1.55,-.33,.63,.63)
  ctx.strokeRect(.81,.8,.42,.49)
  ctx.strokeRect(-.52,1.12,1.04,.36)
  ctx.font = 'bold 0.076px monospace'
  ctx.fillText('SE   /   AXIS   02',-.51,-1.416)
  ctx.lineWidth = .008
  for(const [x,z,count] of passives) for(let i=0;i<count;i++) {
    ctx.strokeRect(x-.116,z+i*.129-.054,.232,.108)
  }
  for (let i=0;i<8;i++) {
    const z=.108*i-.35
    for (const dir of [-1,1]) {
      ctx.strokeStyle='#398463'
      ctx.beginPath()
      ctx.moveTo(dir*1.63,z)
      ctx.lineTo(dir*1.47,z)
      ctx.lineTo(dir*1.23,z+.24)
      ctx.lineTo(dir*.98,z+.24)
      ctx.stroke()
    }
  }
  ctx.strokeStyle = '#d7e4c4'
  for(const [x,z,r] of [...terminals,...mounts]) {
    ctx.beginPath()
    ctx.arc(x,z,r+.058,0,tau)
    ctx.fillStyle = '#044237'
    ctx.fill()
    ctx.stroke()
  }
  // Soft contact shadows below the fixed parts of the circuit.
  ctx.shadowColor = '#001911'
  ctx.shadowBlur = 22
  ctx.fillStyle = '#09281e'
  ctx.fillRect(-1.48,-.25,.48,.48)
  ctx.fillRect(-.53,1.17,1.06,.28)
  for(const [x,z,count] of passives) {
    ctx.fillRect(x-.083,z-.034,.166,count*.129-.06)
  }
  const map = new T.CanvasTexture(tile)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  return map
}

const passives = [[-1.25,-.97,4],[-1.21,.55,4],[1.35,-.67,9],[1.01,.92,3]]

export function joystick() {
  const pcb = new T.Group(), frame = new T.Group(), pivot = new T.Group(), grip = new T.Group()
  const sensors = [new T.Group(),new T.Group()]
  const steel = finish(0xc2cbca, .92, .33)
  steel.bumpMap = grain(1,5)
  steel.bumpScale = .002
  const nickel = finish(0x939c9e, .88, .25)
  const carbon = finish(0x151719, .08, .44)
  const chip = finish(0x202428, .15, .55)
  const brass = finish(0xf2ad53, .78, .29)
  const green = finish(0x075c44, .1, .34)
  const fiber = finish(0x053a2e, .18, .52)
  const ceramic = finish(0xd6cbb0, .14, .51)
  const resin = finish(0xedece3, .03, .4)
  function plate(part: Part, paint: Paint, y:number, a:number, b:number, depth:number, bevel:number, holes:Hole[]) {
    const shape = new T.Shape()
    const r = bevel
    shape.moveTo(-a+r,-b)
    shape.lineTo(a-r,-b); shape.lineTo(a,-b+r); shape.lineTo(a,b-r); shape.lineTo(a-r,b)
    shape.lineTo(-a+r,b); shape.lineTo(-a,b-r); shape.lineTo(-a,-b+r); shape.closePath()
    for (const [x,z,radius] of holes) {
      const cutout = new T.Path()
      cutout.absarc(x,-z,radius,0,tau,true)
      shape.holes.push(cutout)
    }
    const geometry = new T.ExtrudeGeometry(shape, {
      depth, bevelSize:.006, bevelThickness:.006, bevelSegments:1, curveSegments:12,
    })
    put(part,geometry,paint,0,y,0).rotation.x = -Math.PI / 2
    return shape
  }
  function washer(part: Part, paint: Paint, x:number, y:number, z:number, r:number, outer:number) {
    put(part,new T.RingGeometry(r,outer,32),paint,x,y,z).rotation.x = -Math.PI/2
  }
  function disc(part: Part, paint: Paint, x:number, y:number, z:number, radius:number, depth:number) {
    cylinder(part,paint,x,y,z,radius,depth,32).rotation.x = Math.PI/2
  }

  // Through-plated holes share their coordinates with the legs on the module.
  const shape = plate(pcb,fiber,-1.207,1.75,1.55,.12,.19,[...terminals,...mounts])
  const surface = new T.ShapeGeometry(shape,12)
  const uv = surface.getAttribute('uv')
  for (let i=0;i<uv.count;i++) uv.setXY(i, .5+uv.getX(i)/3.5, .5+uv.getY(i)/3.1)
  const mask = finish(0xffffff,.15,.41)
  mask.map = circuit()
  put(pcb,surface,mask,0,-1.078,0).rotation.x = -Math.PI/2
  for (const [x,z,r] of [...terminals,...mounts]) {
    const outer = r + (r>.1 ? .072 : .034)
    washer(pcb,brass,x,-1.075,z,r-.004,outer)
    put(pcb,new T.RingGeometry(r-.004,outer,24),brass,x,-1.216,z).rotation.x = Math.PI/2
    const bore = new T.CylinderGeometry(r-.004,r-.004,.14,24,1,true)
    bore.scale(-1,1,1)
    put(pcb,bore,brass,x,-1.145,z)
  }

  // Flexible cable socket and latch along the near edge.
  box(pcb,ceramic,0,-.988,1.31,1.07,.17,.31,.02)
  box(pcb,chip,0,-.977,1.468,.94,.068,.015)
  box(pcb,carbon,0,-.899,1.38,.95,.056,.159,.012)
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.084
    box(pcb,steel,x,-1.038,1.12,.038,.057,.13)
    box(pcb,brass,x,-.998,1.47,.038,.015,.022)
  }
  box(pcb,chip,-1.235,-1.018,-.015,.48,.112,.48,.022)
  print(pcb,-1.235,-.96,-.015,.35,.21, ctx=>{
    ctx.fillStyle = '#a4aaa9'
    ctx.font = 'bold 89px monospace'
    ctx.fillText('SE  024',20,105)
    ctx.font = '62px monospace'
    ctx.fillText('  X / Y',18,198)
  },256)
  // Solder mask on the reverse, visible when the module is turned over.
  const reverse = surface.clone()
  reverse.setIndex(Array.from(reverse.getIndex()!.array).reverse())
  const normals=reverse.getAttribute('normal')
  for(let i=0;i<normals.count;i++)normals.setZ(i,-1)
  put(pcb,reverse,mask,0,-1.215,0).rotation.x = -Math.PI/2
  cylinder(pcb,nickel,-1.386,-.96,-.164,.025,.004,12)
  for (let n=-3;n<=3;n++) {
    for(const dir of [-1,1]){
      box(pcb,nickel,-1.235+dir*.25,-1.046,n*.054-.015,.075,.05,.028)
      box(pcb,nickel,-1.235+n*.054,-1.046,dir*.25-.015,.028,.05,.075)
    }
  }
  for(const [x,z,count] of passives) {
    for(let i=0;i<count;i++){
      const dz=z+i*.129
      box(pcb,steel,x,-1.044,dz,.188,.064,.077,.009)
      box(pcb,i%3===0?chip:ceramic,x,-1.034,dz,.109,.079,.081,.009)
    }
  }
  for(const dir of [-1,1]){
    for (let i=-7;i<=7;i++){
      const z = i*.134
      cylinder(pcb,brass,dir*1.632,-1.073,z,.025,.009,12)
      cylinder(pcb,chip,dir*1.632,-1.067,z,.013,.004,12)
    }
    for (let i=0;i<5;i++) cylinder(pcb,brass,dir*(.69+i*.138),-1.072,-1.37,.043,.009,16)
  }

  // Folded steel frame, plastic seat, stamped slots and locating tabs.
  plate(frame,carbon,-1.063,.63,.625,.135,.075,[])
  const slots: Hole[] = [[0,0,.49]]
  for (const x of [-.51,.51]) for (const z of [-.51,.51]) slots.push([x,z,.058])
  plate(frame,steel,-.028,.655,.655,.059,.067,slots)
  ring(frame,steel,.033,.495,.019)
  ring(frame,nickel,.038,.552,.009)
  cylinder(frame,nickel,0,-.907,0,.255,.035)
  for(let i=0;i<4;i++) {
    const side = new T.Group()
    side.rotation.y = i*Math.PI/2
    frame.add(side)
    for (const dir of [-1,1]) {
      box(side,steel,dir*.535,-.494,.636,.223,1.006,.052,.014)
      box(side,nickel,dir*.552,-.778,.663,.105,.235,.014,.005)
      box(side,steel,dir*.552,-.8,.677,.076,.114,.028,.005)
      box(side,steel,dir*.553,-.187,.67,.085,.2,.022,.01)
      if(i%2===0) {
        box(side,steel,dir*.56,-1.153,.65,.107,.415,.052,.008)
        box(side,steel,dir*.56,-1.367,.65,.081,.063,.045,.009)
      }
    }
    box(side,steel,0,-.079,.633,1.172,.18,.059,.012)
    for (const dir of [-1,1]) {
      box(side,nickel,dir*.285,-.092,.664,.175,.064,.006,.003)
      box(side,carbon,dir*.285,-.09,.668,.149,.042,.005)
      for (const y of [-.358,-.64]) {
        disc(side,nickel,dir*.554,y,.663,.049,.014)
        disc(side,steel,dir*.554,y,.67,.031,.011)
      }
    }
    box(side,steel,0,-.891,.636,1.172,.105,.059,.012)
    box(side,chip,0,-.503,.547,.906,.734,.133,.038)
    disc(side,carbon,0,-.462,.63,.243,.11)
    disc(side,nickel,0,-.462,.692,.187,.041)
    if(i<2) {
      // Diametric magnet on the axis, opposite the Hall IC inside the separate pod.
      disc(side,steel,0,-.462,.722,.143,.037)
      box(side,carbon,0,-.462,.742,.025,.254,.006)
      for(const dir of [-1,1]) box(side,green,.338*dir,-.46,.635,.066,.36,.069,.014)
    } else {
      disc(side,carbon,0,-.462,.715,.121,.023)
      box(side,nickel,0,-.462,.739,.14,.07,.044,.009)
    }
  }

  // Board-mounted centre push switch behind the cage, actuated by the rocker.
  box(frame,chip,0,-.932,-.948,.635,.257,.47,.031)
  box(frame,steel,0,-.794,-.948,.612,.048,.449,.018)
  cylinder(frame,carbon,0,-.715,-.948,.134,.124)
  box(frame,carbon,0,-.588,-.829,.163,.114,.418,.026)
  for (const x of [-.315,.315]) for (const z of switchPins) {
    box(frame,nickel,x,-1.141,z,.05,.463,.049,.008)
    cylinder(frame,chip,x*.774,-.765,z,.034,.016,16)
  }

  for(const pod of sensors) {
    box(pod,green,0,-.527,.839,.936,.87,.15,.074)
    box(pod,fiber,0,-.51,.918,.759,.649,.025,.025)
    box(pod,chip,0,-.462,.949,.332,.279,.073,.023)
    cylinder(pod,nickel,-.11,-.387,.988,.022,.006,16).rotation.x = Math.PI/2
    disc(pod,carbon,0,-.462,.756,.194,.026)
    for(const dir of [-1,1]) {
      box(pod,green,dir*.426,-.537,.918,.094,.72,.098,.018)
      box(pod,green,dir*.386,-.21,.815,.136,.083,.32,.017)
      box(pod,green,dir*.386,-.827,.815,.136,.083,.32,.017)
      disc(pod,green,dir*.284,-.278,.932,.062,.047)
      disc(pod,brass,dir*.284,-.278,.956,.029,.012)
      for (let j=-1;j<=1;j++) box(pod,steel,dir*.18,-.462+j*.087,.945,.108,.038,.027)
      box(pod,steel,dir*.27,-.711,.947,.147,.059,.035)
      box(pod,ceramic,dir*.27,-.711,.959,.078,.061,.041)
    }
    box(pod,green,0,-.115,.862,.631,.074,.184,.023)
    for (const x of sensorPins) {
      box(pod,brass,x,-1.132,.88,.06,.47,.046,.006)
      box(pod,green,x,-.924,.897,.127,.13,.115,.019)
      box(pod,nickel,x,-.866,.949,.091,.109,.032,.01)
      box(pod,brass,x,-.851,.969,.051,.067,.012)
      box(pod,brass,x,-1.378,.88,.035,.038,.03)
    }
    for(let i=-1;i<=1;i++) box(pod,green,i*.09,-.158,.957,.027,.107,.015)
    for(const dir of [-1,1]) {
      disc(pod,brass,dir*.307,-.534,.935,.025,.014)
      disc(pod,chip,dir*.307,-.534,.945,.011,.006)
    }
  }

  // Two slotted rockers pivot on perpendicular axes inside the metal cage.
  const rockers = [new T.Group(),new T.Group()]
  for(const [index,rocker] of rockers.entries()) {
    const radius = index ? .46 : .346
    const arc = new T.Shape()
    arc.absarc(0,0,radius,0,Math.PI,false)
    arc.absarc(0,0,radius-.07,Math.PI,0,true)
    arc.closePath()
    for (const dir of [-1,1]) {
      put(rocker,new T.ExtrudeGeometry(arc,{depth:.07,bevelSize:.008,bevelThickness:.006,bevelSegments:1}),
        index ? carbon : resin,0,0,.2*dir-.035)
      box(rocker,index ? chip : resin,dir*(radius-.03),-.021,0,.113,.124,.49,.022)
      cylinder(rocker,carbon,dir*.476,0,0,.089,.253,24).rotation.z = Math.PI/2
    }
  }

  // A continuous return spring below the fulcrum, with a guide pin and seats.
  const spring = new T.Group()
  const helix: T.Vector3[] = []
  for(let i=0;i<=120;i++) {
    const t=i/120, a=t*tau*5.25
    helix.push(new T.Vector3(.123*Math.sin(a),-.413+.323*t,.123*Math.cos(a)))
  }
  put(spring,new T.TubeGeometry(new T.CatmullRomCurve3(helix),120,.019,8,false),steel,0,0,0)
  cylinder(spring,nickel,0,-.428,0,.154,.034)
  cylinder(pivot,carbon,0,-.249,0,.071,.38)
  cylinder(pivot,nickel,0,-.078,0,.155,.05)
  cylinder(pivot,carbon,0,.005,0,.157,.147)
  cylinder(pivot,nickel,0,.283,0,.129,.421)
  cylinder(pivot,carbon,0,.505,0,.153,.055)
  ring(pivot,steel,.453,.131,.009)
  ring(pivot,brass,.097,.135,.015)
  for(let i=0;i<6;i++) ring(pivot,nickel,.19+i*.034,.13,.006)
  ring(spring,steel,-.434,.151,.009)
  ring(pivot,steel,-.076,.152,.008)
  box(pivot,carbon,0,.849,0,.233,.689,.208,.022)
  box(pivot,chip,0,1.093,0,.213,.222,.183,.022)
  for(const dir of [-1,1]) box(pivot,chip,dir*.118,.834,0,.023,.55,.084,.006)
  box(pivot,nickel,0,1.205,0,.103,.008,.063,.003)

  // Insulating seats around the two board fixings and tin menisci around pin holes.
  const screws = mounts.map(([x,z])=>{
    const screw=fastener(nickel,carbon)
    screw.position.set(x,-1.02,z)
    return screw
  })
  for(const [x,z,r] of terminals) {
    const solder = put(pcb,new T.TorusGeometry(r+.01,.014,5,20),steel,x,-1.215,z)
    solder.rotation.x=Math.PI/2
  }
  for(const [x,z] of mounts){
    washer(pcb,steel,x,-1.07,z,.11,.21)
    const seat=put(pcb,new T.CylinderGeometry(.194,.194,.027,32,1,true),nickel,x,-1.079,z)
    seat.material.side=T.DoubleSide
  }
  thumbstick(grip)

  const root = new T.Group(), lever = new T.Group()
  for (const part of [pcb,frame,pivot,grip,spring,...rockers,...sensors]) batch(part)
  pivot.add(spring)
  lever.add(grip,pivot)
  root.add(pcb,frame,lever,...rockers,...sensors,...screws)
  sensors[1].rotation.y = Math.PI/2
  rockers[1].rotation.y = Math.PI/2
  for (const rocker of rockers) rocker.position.y = -.462

  function separate(amount: number, phase: number) {
    const cap = T.MathUtils.smootherstep(amount, 0, .38)
    const board = T.MathUtils.smootherstep(amount, .12, .68)
    const shaft = T.MathUtils.smootherstep(amount, .26, .95)
    const open = T.MathUtils.smootherstep(amount, .33, .85)
    // The terminals clear the board before either sensor moves sideways.
    pcb.position.y = -1.37 * board
    spring.scale.y=1+.253*shaft
    const release=T.MathUtils.smootherstep(amount,0,.47)
    screws.forEach((screw,i)=>{
      screw.rotation.y=release*tau*2.7
      screw.position.y=pcb.position.y-1.024+release*(1.17+.057*Math.cos(phase*2+i*Math.PI))
    })
    sensors[0].position.z = open * (.94 + .06 * Math.sin(phase*3))
    sensors[1].position.x = open * (.94 - .06 * Math.sin(phase*3))
    grip.position.y = .462 + 1.18 * cap
    lever.position.y = -.462 + 1.735 * shaft
    root.position.y = .09 - .59 * cap + .66 * board - .8 * shaft
    const tilt = (.16 - shaft*.105) * Math.sin(phase*3)
    lever.rotation.set(tilt,0,(.15 - shaft*.09)*Math.sin(phase*2),'ZXY')
    rockers[0].rotation.x = tilt * (1-shaft)
    rockers[1].rotation.order = 'YXZ'
    rockers[1].rotation.x = -lever.rotation.z * (1-shaft)
    // Fit the lens to the actual separated height, including the board's corners.
    return 8.44 + 2.13 * cap + 2.29 * board + 2.7 * shaft
  }
  return { root, separate, grip, frame, pcb, sensors }
}
