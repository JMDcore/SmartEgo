import * as T from 'three'
import { batch, box, cylinder, fastener, finish, grain, print, put, ring, tau, thumbstick, type Paint, type Part } from './modelParts'

type Point = [number, number]
type Bore = [number, number, number]
const sides = [-1, 1]
const stick = 1.035, stickZ = .205, pad = 2.04, padZ = -.453
const faceButtons = [
  [pad,padZ-.443,'Y'], [pad+.448,padZ,'B'], [pad,padZ+.443,'A'], [pad-.448,padZ,'X'],
] as const
const posts: Point[] = [[1.32,-1.23],[2.67,.37],[2.57,1.81],[.38,.685]]

// Model space is X across the grips, Y through the layers, and -Z towards the triggers.
function mirror(half:Point[]): Point[] {
  return [...half,...half.slice(1,-1).reverse().map(([x,z]):Point=>[-x,z])]
}
function rounded(points:Point[], count=80) {
  const path = new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)),true)
  return path.getSpacedPoints(count).slice(0,-1).map(({x,z}):Point=>[x,z])
}
function outline(points:Point[], holes:Bore[]=[]) {
  const shape = new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  shape.closePath()
  for (const [x,z,r] of holes) {
    const path = new T.Path()
    path.absarc(x,-z,r,0,tau,true)
    shape.holes.push(path)
  }
  return shape
}
function panel(part: Part, material: Paint, shape: T.Shape, y:number, depth:number, edge=.012) {
  const geometry=new T.ExtrudeGeometry(shape, {
    depth, bevelSize:edge, bevelThickness:edge, bevelSegments:3, curveSegments:15,
  })
  put(part, geometry, material, 0,y,0).rotation.x=-Math.PI/2
}

// Blend concentric sections into an injection-moulded rim. The inside wall
// folds back under the face rather than filling the body with a solid block.
const perimeter = rounded(mirror([
  [0,-1.59],[.83,-1.607],[1.55,-1.69],[2.19,-1.577],[2.7,-1.27],
  [3.026,-.595],[3.165,.43],[3.247,1.258],[3.158,1.946],[2.869,2.251],
  [2.467,2.298],[2.133,2.102],[1.684,1.488],[1.358,1.17],[1.026,1.104],[0,1.07]
]),192)
function inset(distance:number) {
  return perimeter.map(([x,z],i,all):Point=>{
    const a=all[(i+all.length-1)%all.length], b=all[(i+1)%all.length]
    const dx=b[0]-a[0], dz=b[1]-a[1]
    const k=distance/Math.hypot(dx,dz)
    return [x-dz*k,z+dx*k]
  })
}
function surround(part:Part, material:Paint, sections:Point[]) {
  const coords:number[]=[], indices:number[]=[], uv:number[]=[]
  const n=perimeter.length
  sections.forEach(([offset,y],j)=>{
    inset(offset).forEach(([x,z],i)=>{
      coords.push(x,y,z)
      uv.push(i/n,j/(sections.length-1))
      const a=i+n*j, b=(i+1)%n+n*j
      if(j) indices.push(a-n,b-n,b,a-n,b,a)
    })
  })
  const geometry=new T.BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  material.side=T.DoubleSide
  put(part,geometry,material,0,0,0)
}

function wire(part:Part,material:Paint,points:number[][],radius:number,segments=32) {
  const path = new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  put(part,new T.TubeGeometry(path,segments,radius,7,false), material,0,0,0)
}
function bezel(part:Part,material:Paint,x:number,y:number,z:number,r:number,t:number) {
  const mesh=ring(part,material,y,r,t)
  mesh.position.set(x,y,z)
}
function lathe(part:Part,material:Paint,x:number,z:number,profile:Point[],sides=48) {
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),sides)
  put(part,geo,material,x,0,z)
}
function plus(x:number,z:number,half:number,reach:number) {
  const a=half, b=reach
  const path:Point[]=[[-a,-b],[a,-b],[a,-a],[b,-a],[b,a],[a,a],[a,b],[-a,b],[-a,a],[-b,a],[-b,-a],[-a,-a]]
  return path.map(([u,v]):Point=>[x+u,z+v])
}

function boardArtwork() {
  const tile=document.createElement('canvas')
  tile.width=1536
  tile.height=768
  const ctx=tile.getContext('2d')!
  ctx.fillStyle='#064536'
  ctx.fillRect(0,0,1536,768)
  ctx.translate(768,384)
  ctx.scale(256,256)
  ctx.lineJoin='round'
  for(const sign of sides){
    ctx.save()
    ctx.scale(sign,1)
    // Fan-out from the quad flat package, with paired traces and plated vias.
    for(let i=0;i<32;i++){
      const origin=i*.026-.95
      const end=origin+.39*Math.sin(i*.22)
      const span=.55+(i%8)*.04
      ctx.strokeStyle=i%4?'#23846a':'#0c382f'
      ctx.lineWidth=i%4?.013:.021
      ctx.beginPath()
      ctx.moveTo(.24,origin)
      ctx.lineTo(span,origin)
      ctx.lineTo(span+.37,origin+.37)
      ctx.lineTo(1.33+i*.009,origin+.37)
      ctx.lineTo(1.7+i*.009,end)
      ctx.lineTo(2.42,end)
      ctx.stroke()
      ctx.fillStyle='#c19c5d'
      ctx.beginPath()
      ctx.arc(2.42,end,.017,0,tau)
      ctx.fill()
    }
    for(let i=0;i<15;i++){
      const x=.05+i*.039
      ctx.beginPath()
      ctx.moveTo(x,-1.32)
      ctx.lineTo(x,-1.19+i*.026)
      ctx.lineTo(x+.285,-.905+i*.026)
      ctx.lineTo(x+.285,.41)
      ctx.stroke()
    }
    ctx.lineWidth=.009
    ctx.strokeStyle='#e3edcc'
    ctx.strokeRect(.69,-.158,.693,.73)
    ctx.strokeRect(.88,-1.14,.287,.76)
    ctx.strokeRect(1.337,-.284,.169,.663)
    ctx.restore()
  }
  ctx.strokeStyle='#eef1d3'
  ctx.lineWidth=.012
  ctx.strokeRect(-.365,-.91,.73,.73)
  ctx.fillStyle='#f8efd3'
  ctx.font='bold 0.075px monospace'
  for(const [text,x,z] of [['S E   /   01',-.39,.58],['U1',-.44,-.975],['SW-R',1.72,.258],
    ['SW-L',-2,.258],['J1',.391,-1.25],['C8',-1.23,-.27],['R6',.81,-.27]] as const) ctx.fillText(text,x,z)
  const map=new T.CanvasTexture(tile)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  return map
}

export function gamepad() {
  const root=new T.Group()
  const face=new T.Group(), buttons=new T.Group(), pcb=new T.Group()
  const membranes=[new T.Group(),new T.Group()]
  const back=new T.Group(), pack=new T.Group()
  const screws:T.Group[]=[]
  const motors=[new T.Group(),new T.Group()], shoulders=[new T.Group(),new T.Group()]
  const pearl=finish(0xc3c6c5,.185,.345)
  pearl.bumpMap=grain(6,5)
  pearl.bumpScale=.003
  const carbon=finish(0x171a1e,.14,.36)
  const soft=finish(0x24272b,.14,.49)
  soft.bumpMap=grain(7,3)
  soft.bumpScale=.012
  const black=finish(0x07090b,.14,.4)
  const gloss=finish(0x171b23,.36,.19)
  const edge=finish(0x626970,.83,.26)
  const green=finish(0x21e77e,.2,.29)
  green.emissive.setHex(0x004e23)
  const gold=finish(0xe5ab53,.75,.32)
  const tin=finish(0xbcc4c7,.8,.29)
  const shell=finish(0x101419,.15,.4)
  const gray=finish(0x94a2a3,.03,.69)
  const pcbGreen=finish(0x074936,.18,.45)
  const flex=finish(0xc87828,.53,.37)
  const copper=finish(0xb25526,.68,.34)
  const red=finish(0xa32c1c,.17,.41)

  const bores:Bore[] = sides.map(s=>[s*stick,stickZ,.447])
  faceButtons.forEach(([x,z])=>bores.push([x,z,.219]))
  // Occlusion painted in local coordinates stays under each recess as it moves.
  const shellMap = document.createElement('canvas')
  shellMap.width = 1536
  shellMap.height = 1024
  const ctx = shellMap.getContext('2d')!
  ctx.fillStyle = '#fff'
  ctx.fillRect(0,0,1536,1024)
  ctx.translate(768,512)
  ctx.scale(1536/6.6,1024/4.5)
  function shade(x:number,z:number,r:number) {
    const soft = ctx.createRadialGradient(x,z,r*.82,x,z,r*1.35)
    soft.addColorStop(0,'#262932')
    soft.addColorStop(.46,'#555d6644')
    soft.addColorStop(1,'#85858a00')
    ctx.fillStyle=soft
    ctx.fillRect(x-1.4*r,z-1.4*r,2.8*r,2.8*r)
  }
  for(const [x,z,r] of bores)shade(x,z,r)
  ctx.beginPath()
  for (const [x,z] of plus(-pad,padZ,.201,.606))ctx.lineTo(x,z)
  ctx.closePath()
  ctx.save()
  ctx.shadowBlur=15
  ctx.shadowColor='#25272d'
  ctx.fillStyle='#414349'
  ctx.fill()
  ctx.restore()
  for(const sign of sides){
    // Fine moulded stipple under the palms, fading towards the keys.
    for(let i=0;i<36;i++)for(let j=0;j<20;j++){
      const dx=(j-9.5)*.045, dz=i*.045
      const x=sign*(2.436+.21*dz+dx+.02*(i%2)), z=.528+dz
      const strength=1-Math.hypot(dx/.44,(dz-.81)/.818)
      if(strength<0)continue
      ctx.fillStyle='rgba(68,73,78,'+(.45*Math.min(1,strength*2))+')'
      ctx.beginPath()
      ctx.arc(x,z,.009,0,tau)
      ctx.fill()
    }
  }
  const porcelain = pearl.clone()
  porcelain.map = new T.CanvasTexture(shellMap)
  porcelain.map.colorSpace = T.SRGBColorSpace
  porcelain.map.anisotropy=4
  const deck=outline(inset(.29),bores)
  deck.holes.push(new T.Path(plus(-pad,padZ,.206,.612).map(([x,z])=>new T.Vector2(x,-z))))
  panel(face,porcelain,deck,.427,.08,.008)
  const lid = (face.children[0] as T.Mesh).geometry
  const lidUV = lid.getAttribute('uv'), points = lid.getAttribute('position')
  for(let i=0;i<lidUV.count;i++) lidUV.setXY(i,.5+points.getX(i)/6.6,.5+points.getY(i)/4.5)
  surround(face,pearl,[
    [.294,.515],[.226,.509],[.168,.492],[.107,.455],[.062,.405],[.024,.33],
    [.006,.258],[-.003,.146],[.002,.066],[.016,.047],[.082,.047],
    [.086,.197],[.11,.301],[.156,.368],[.208,.401],[.295,.419]
  ])
  surround(face,black,[[.05,.048],[.023,.047],[.022,.012],[.057,-.005],[.069,.048]])
  surround(back,soft,[[.315,-.582],[.224,-.559],[.148,-.51],[.078,-.428],[.025,-.318],
    [.002,-.202],[0,-.045],[.009,.003],[.026,.013],[.078,.013],[.079,-.2],
    [.121,-.335],[.204,-.441],[.319,-.488]])
  panel(back,carbon,outline(inset(.31)),-.572,.074,.011)
  // Thumb wells and the recessed centre panel.
  const bridge = rounded(mirror([[0,-.412],[.76,-.397],[1.086,-.36],[1.379,-.196],
    [1.579,.144],[1.51,.49],[1.209,.738],[.838,.773],[0,.752]]))
  panel(face,carbon,outline(bridge,bores.slice(0,2)),.525,.022,.008)
  for(const s of sides){
    lathe(face,black,s*stick,stickZ,[[.542,.55],[.514,.562],[.47,.578],[.409,.584],
      [.377,.572],[.365,.539],[.368,.511],[.404,.448],[.441,.425],[.451,.445]])
    bezel(face,edge,s*stick,.58,stickZ,.448,.012)
    bezel(face,green,s*stick,.578,stickZ,.391,.008)
    cylinder(buttons,black,s*stick,.44,stickZ,.425,.04,48)
    for (const [x,z] of posts) {
      cylinder(face,carbon,s*x,.352,z,.083,.15,18)
      cylinder(face,tin,s*x,.273,z,.046,.006,18)
    }
  }
  // Shoulders of the grip meet the palm rests along a mould parting line.
  for(const s of sides) {
    const seam = [[1.63,.337],[1.806,.467],[2.12,.522],[2.573,.392],[2.862,.186]]
    wire(face,edge,seam.map(([x,z])=>[x*s,.513,z]),.005,32)
    for (let j=0;j<3;j++) {
      const strip = box(face,j===0?green:edge,(2.196+.135*j)*s,.519,.73,.079,.006,.173)
      strip.rotation.y=s*.336
    }
  }
  const screen=rounded(mirror([[0,-1.35],[.85,-1.345],[1.083,-1.22],[.88,-.547],[.68,-.463],[0,-.46]]))
  panel(face,black,outline(screen),.517,.031,.023)
  panel(face,soft,outline(screen.map(([x,z])=>[x*.971,z*.926-.067])),.549,.035,.016)
  box(face,green,0,.584,-.47,1.257,.019,.027,.007)
  print(face,0,.604,-.904,1.56,.674,texture=>{
    texture.fillStyle='#525861'
    for (let i=0;i<50;i++)for (let j=0;j<25;j++) texture.fillRect(4+i*10,3+j*10,2,2)
    texture.fillStyle='#a1a7aa'
    texture.font='italic 900 48px Arial'
    texture.textAlign='center'
    texture.fillText('SMARTEGO',256,144)
  })
  for(const s of sides){
    const small=box(face,gloss,s*1.268,.555,-.767,.177,.095,.365,.047,3)
    small.rotation.y=s*-.25
    for(let i=-1;i<=1;i++)box(face,pearl,s*1.268,.605,-.767+.028*i,.068,.003,.008)
  }
  for(let i=0;i<3;i++)for(let j=-4+i;j<=4-i;j++){
    cylinder(face,black,j*.087,.556,-.283+i*.075,.024,.008,12)
  }
  cylinder(face,black,0,.548,.224,.232,.07)
  bezel(face,edge,0,.581,.224,.206,.013)
  cylinder(face,gloss,0,.59,.224,.195,.071)
  for (const x of [-.048,.048]) box(face,green,x,.627,.224,.056,.005,.186).rotation.y=-.45
  for(let i=-1;i<=1;i++) cylinder(face,i===0?green:edge,i*.095,.559,.623,.016,.009,12)

  // Each key passes through its own opening and has a retaining flange.
  for(const [x,z,letter] of faceButtons){
    bezel(face,carbon,x,.518,z,.221,.015)
    cylinder(buttons,black,x,.38,z,.242,.062,32)
    lathe(buttons,gloss,x,z,[[0,.356],[.193,.356],[.198,.626],[.184,.658],[.155,.68],[.135,.685],[0,.685]])
    bezel(buttons,edge,x,.646,z,.185,.005)
    print(buttons,x,.687,z,.25,.25,ctx=>{
      ctx.scale(1,.5)
      ctx.fillStyle=letter==='A'?'#39f993':'#f4f4f4'
      ctx.font='bold 378px Arial'
      ctx.textAlign='center'
      ctx.fillText(letter,256,393)
    },128)
  }
  panel(buttons,black,outline(plus(-pad,padZ,.161,.568)),.355,.245,.023)
  panel(buttons,soft,outline(plus(-pad,padZ,.137,.529)),.612,.02,.034)
  for(let i=0;i<4;i++){
    const a=i*tau/4
    const finger=new T.Group()
    finger.position.set(-pad,0,padZ)
    finger.rotation.y=a
    buttons.add(finger)
    box(finger,soft,0,.622,.439,.311,.105,.242,.043,3).rotation.x=-.11
    for(const dir of sides) box(finger,tin,.034*dir,.677,.449,.094,.008,.018,.003).rotation.y=dir*.65
  }
  cylinder(buttons,soft,-pad,.628,padZ,.142,.024)
  for(const s of sides) {
    const pads=membranes[s===1?1:0]
    cylinder(pads,gray,s*pad,.198,padZ,.661,.064,48)
    for(let i=0;i<4;i++){
      const x=s*pad+Math.cos(i*tau/4)*.446, z=padZ+Math.sin(i*tau/4)*.443
      put(pads,new T.CylinderGeometry(.13,.185,.109,24),gray,x,.274,z)
      cylinder(pads,black,x,.152,z,.109,.04,24)
      cylinder(pcb,gold,x,-.007,z,.169,.01,24)
      for(let j=-2;j<=2;j++)box(pcb,pcbGreen,x,-.001,z+j*.05,.224,.006,.02)
    }
    const cap=new T.Group()
    thumbstick(cap,true)
    cap.scale.setScalar(.412)
    cap.position.set(stick*s,.419,stickZ)
    buttons.add(cap)
    const x=stick*s
    box(pcb,tin,x,.176,stickZ,.574,.379,.559,.034,2)
    cylinder(pcb,black,x,.368,stickZ,.222,.047,32)
    bezel(pcb,tin,x,.399,stickZ,.183,.017)
    box(pcb,carbon,x,.477,stickZ,.108,.2,.103,.009)
    for(const turn of [0,Math.PI/2]){
      const pod=new T.Group()
      pcb.add(pod)
      pod.position.set(x,0,stickZ)
      pod.rotation.y=turn*s
      box(pod,pcbGreen,0,.166,.337,.402,.36,.106,.022)
      cylinder(pod,carbon,0,.196,.396,.105,.035,22).rotation.x=Math.PI/2
      for(const pin of [-.118,0,.118]) box(pod,gold,pin,.027,.378,.037,.16,.024)
    }
  }

  const boardShape=outline(mirror([[0,-1.47],[.39,-1.47],[.52,-1.32],[1.22,-1.32],
    [1.32,-1.15],[1.59,-1.15],[1.64,-1.27],[2.26,-1.27],[2.57,-1.022],[2.787,-.21],
    [2.774,.134],[2.53,.39],[1.87,.39],[1.57,.673],[.551,.673],[0,.633]]),
    [[-.735,-1.15,.058],[.735,-1.15,.058],[-1.533,.435,.048],[1.533,.435,.048]])
  panel(pcb,pcbGreen,boardShape,-.105,.084,.005)
  const map=new T.ShapeGeometry(boardShape,15)
  const uv=map.getAttribute('uv')
  for(let i=0;i<uv.count;i++) uv.setXY(i,.5+uv.getX(i)/6,.5+uv.getY(i)/3)
  const mask=finish(0xffffff,.225,.42)
  mask.map=boardArtwork()
  put(pcb,map,mask,0,-.013,0).rotation.x=-Math.PI/2
  // Controller IC, gull-wing leads, MLCC banks, spring contacts and USB port.
  box(pcb,black,0,.052,-.536,.612,.121,.618,.024)
  print(pcb,0,.115,-.536,.48,.29,ctx=>{
    ctx.fillStyle='#b9c3bd'
    ctx.font='bold 104px monospace'
    ctx.fillText('SE  01',51,120)
    ctx.font='66px monospace'
    ctx.fillText('CTRL • A',51,202)
  },256)
  for(const s of sides) {
    for(let i=0;i<14;i++){
      const n=(i-6.5)*.039
      box(pcb,tin,s*.33,.019,-.536+n,.091,.058,.018)
      box(pcb,tin,n,.019,-.536+s*.33,.018,.058,.091)
    }
    for (let i=0;i<10;i++) {
      const z=-1.071+i*.073
      box(pcb,tin,s*1.013,.018,z,.146,.058,.042)
      box(pcb,i%3===0?black:gray,s*1.013,.033,z,.074,.046,.046)
      cylinder(pcb,gold,s*.514,-.006,z,.019,.016,10)
    }
    for (let i=0;i<8;i++){
      cylinder(pcb,gold,s*(1.71+i*.091),-.007,.308,.033,.014,14)
      cylinder(pcb,carbon,s*(1.71+i*.091),.001,.308,.017,.007,14)
    }
    for(const [x,z,r] of [[.735,-1.15,.058],[1.533,.435,.048]]){
      put(pcb,new T.RingGeometry(r,r+.042,24),gold,x*s,-.008,z).rotation.x=-Math.PI/2
    }
    // A folded flex linking the contact sheet to a ZIF connector.
    box(pcb,gray,s*1.56,.023,-.829,.19,.067,.41,.013)
    box(pcb,black,s*1.49,.062,-.829,.045,.02,.394)
    for(let i=0;i<10;i++){
      const z=-.967+i*.031
      wire(membranes[s===1?1:0], i%2===0 ? gold:flex, [[1.553*s,.047,z],[1.657*s,.07,z],[1.61*s,.162,z],[1.81*s,.192,z]],.017,10)
    }
    // Rocking triggers, pivot axle and coiled return spring.
    const trigger=shoulders[s===1?1:0]
    box(trigger,carbon,0,-.204,0,.891,.61,.613,.218,5).rotation.x=.24
    box(trigger,gloss,0,.228,.045,.943,.259,.548,.123,5)
    box(trigger,soft,0,.26,-.127,.752,.204,.221,.095,3)
    cylinder(trigger,tin,0,.003,.258,.049,1.061,16).rotation.z=Math.PI/2
    const coil:number[][]=[]
    for(let i=0;i<=72;i++){
      const a=i/72*tau*5
      coil.push([i/72*.24-.12,.084*Math.cos(a),.258+.084*Math.sin(a)])
    }
    wire(trigger,tin,coil,.014,66)
    for(const d of sides)box(trigger,carbon,d*.335,.013,.272,.128,.3,.239,.045)
  }
  box(pcb,tin,0,.074,-1.448,.43,.182,.371,.076,4)
  box(pcb,black,0,.074,-1.628,.362,.112,.024,.012)
  box(pcb,gray,0,.074,-1.644,.254,.023,.023,.01)
  box(pcb,gray,0,.042,.257,.613,.107,.177,.02)
  box(pcb,carbon,0,.096,.292,.551,.042,.12,.012)
  for(let i=0;i<12;i++)box(pcb,gold,(i-5.5)*.043,.044,.149,.022,.026,.097)

  for(const s of sides) {
    // Surface-mount passives, test pads and connectors on both faces.
    box(pcb,carbon,.462*s,.045,-.54,.12,.099,.411,.013)
    box(pcb,black,1.3*s,-.17,-.625,.4,.11,.46,.014)
    for(let i=0;i<7;i++){
      const dz=-.824+.064*i
      for(const d of sides)box(pcb,tin,(1.299+.209*d)*s,-.137,dz,.085,.044,.031)
      const dx=s*(.592+i*.13)
      box(pcb,tin,dx,.011,-1.272,.087,.033,.066)
      box(pcb,black,dx,.021,-1.272,.048,.047,.07)
    }
    for (let n=0;n<6;n++) {
      box(pcb,tin,s*1.516,.02,.055*n,.113,.048,.034)
      box(pcb,gray,s*1.516,.026,.055*n,.062,.054,.037)
      box(pcb,tin,s*(.317+n*.087),-.141,.434,.042,.059,.19)
    }
  }
  const underside=map.clone()
  underside.setIndex(Array.from(underside.getIndex()!.array).reverse())
  const normals=underside.getAttribute('normal')
  for(let i=0;i<normals.count;i++)normals.setZ(i,-1)
  put(pcb,underside,mask,0,-.113,0).rotation.x=-Math.PI/2

  box(pack,black,0,-.306,-.26,1.854,.342,1.232,.101,3)
  box(pack,edge,0,-.299,-.26,1.806,.331,1.169,.065,2)
  box(pack,soft,0,-.291,-.26,1.719,.345,1.168,.041,2)
  for(const s of sides)box(pack,flex,s*.734,-.114,-.26,.092,.012,1.069)
  print(pack,0,-.115,-.26,1.242,.922,ctx=>{
    ctx.fillStyle='#282c2d'
    ctx.fillRect(0,0,512,256)
    ctx.fillStyle='#dadeda'
    ctx.font='bold 44px Arial'
    ctx.fillText('Li-ion',24,57)
    ctx.font='26px monospace'
    ctx.fillText('BATT  /  01',298,53)
    for(let i=0;i<5;i++)ctx.fillRect(29,88+i*16,i===4?290:439,5)
    for(let i=0;i<87;i++)ctx.fillRect(30+5*i,190,1+(i*i%7)%4,41)
  })
  for(let i=0;i<2;i++) wire(pack,i?red:black,[[.877,-.274,-.28],[1.144,-.259,-.587],
    [1.292,-.246,-.77],[1.08,-.21,-.968+i*.067],[.76,-.2,-.968+i*.067]],.023)
  box(pack,gray,.72,-.189,-.93,.185,.135,.187,.013)

  // Motor cans with offset weights, mounting ribs and a twisted pair in each grip.
  for(const [index,s] of sides.entries()){
    const motor=motors[index]
    for(const [z,r,d,paint] of [[0,.289,.69,tin],[-.334,.303,.066,edge],[.351,.294,.037,tin],
      [.402,.137,.093,edge],[.566,.048,.29,tin],[-.414,.247,.097,black],[-.47,.176,.04,copper]] as const) {
      cylinder(motor,paint,0,0,z,r,d,32).rotation.x=Math.PI/2
    }
    for(const z of [-.213,.21]) {
      cylinder(motor,edge,0,0,z,.292,.038,32).rotation.x=Math.PI/2
      box(motor,carbon,0,-.225,z,.683,.098,.113,.025)
      for(const d of sides) box(motor,carbon,d*.317,-.105,z,.08,.28,.112,.03)
    }
    for(let i=0;i<4;i++){
      const shape=new T.Shape()
      shape.absarc(0,0,.239,0,Math.PI,false)
      shape.closePath()
      put(motor,new T.ExtrudeGeometry(shape,{depth:.038,bevelThickness:.004,bevelSize:.004,bevelSegments:1}),i%2?edge:tin,0,0,.476+i*.057)
    }
    for(let i=0;i<2;i++) {
      box(motor,gold,i*.215-.11,0,-.482,.059,.067,.106)
      const points:number[][]=[]
      for(let j=0;j<=32;j++){
        const t=j/32, a=5*tau*t+i*Math.PI
        points.push([.26*t*s+.03*Math.cos(a)+(i-.5)*.17*(1-t),.07*t+.029*Math.sin(a),-.5-.47*t])
      }
      wire(motor,i?red:black,points,.021)
    }
    box(motor,gray,.26*s,.058,-.98,.166,.126,.136,.021)
    for(const [x,z] of posts) {
      cylinder(back,carbon,x*s,-.249,z,.121,.492,22)
      cylinder(back,edge,x*s,.002,z,.082,.026,20)
      cylinder(back,black,x*s,.017,z,.045,.007,18)
      for(const d of sides) {
        box(back,soft,s*x+d*.108,-.403,z,.178,.177,.044)
        box(back,soft,s*x,-.403,z+d*.108,.044,.177,.178)
      }
    }
    for(let i=0;i<4;i++){
      const x=1.98+i*.16
      box(back,soft,x*s,-.428,-.517,.048,.133,1.31)
    }
    for (const z of [-.89,.41])box(back,soft,.694*s,-.439,z,1.388,.12,.042)
    box(back,soft,s*.963,-.397,-.24,.05,.172,1.43)
    // Moulded motor cradle and stiffeners inside the rear housing.
    const cradle=new T.Group()
    cradle.position.set(s*2.452,-.476,1.116)
    cradle.rotation.y=s*.337
    back.add(cradle)
    for(const d of sides){
      box(cradle,soft,.401*d,.081,0,.048,.32,.968,.022)
      box(cradle,soft,0,.036,.47*d,.812,.14,.048)
      for (let i=0;i<4;i++) box(cradle,carbon,d*.474,.05,-.42+.256*i,.129,.15,.046)
      for (const z of [-.6,.107])box(back,carbon,1.436*s,-.415,z,.747,.155,.037).rotation.y=d*.87
    }
    for(let i=0;i<3;i++){
      box(back,soft,(1.07+i*.245)*s,-.429,-1.255,.045,.112,.41)
      box(back,edge,(1.07+i*.245)*s,-.373,-1.34,.04,.013,.087)
    }
    // Separate fasteners come out of the underside first.
    for(const [x,z] of [posts[0],posts[2]]) {
      const bolt = fastener(tin,black)
      bolt.scale.setScalar(.594)
      bolt.position.set(x*s,-.596,z)
      bolt.rotation.x=Math.PI
      screws.push(bolt)
      root.add(bolt)
      bezel(back,black,x*s,-.584,z,.124,.012)
    }
  }

  for (const part of [back,pack,pcb,face,...membranes,buttons,...motors,...shoulders]){
    batch(part)
    root.add(part)
  }

  function separate(amount:number) {
    const ease=T.MathUtils.smootherstep
    const loosen=ease(amount,0,.24)
    const keys=ease(amount,.09,.51)
    const lift=ease(amount,.19,.73)
    const contacts=ease(amount,.29,.86)
    const spread=ease(amount,.36,.95)
    const battery=ease(amount,.51,1)
    const outward=ease(amount,.27,.87)
    // Components move relative to their carrier. Each gap can only widen on the way out.
    back.position.y=-1.35*spread-1.11*battery
    for(const bolt of screws){
      bolt.position.y=back.position.y-.596-.716*loosen
      bolt.rotation.y=loosen*tau*2.6
    }
    pack.position.y=back.position.y+.99*battery
    pcb.position.y=pack.position.y+1.35*spread
    const contactHeight=pcb.position.y+.621*contacts
    face.position.y=contactHeight+1.131*lift
    buttons.position.y=face.position.y+1.228*keys
    buttons.rotation.x=.215*keys
    face.rotation.x=-.071*lift
    pcb.rotation.x=.131*spread
    pack.rotation.x=.133*battery
    for (const [i,s] of sides.entries()){
      membranes[i].position.set(s*1.422*outward,contactHeight,.624*outward)
      const motor=motors[i]
      motor.position.set(s*(2.451+.46*outward),pack.position.y-.182+.105*spread,1.119+.25*outward)
      motor.rotation.set(.16*spread,s*(.337+.19*outward),0)
      const trigger=shoulders[i]
      trigger.position.set(s*(1.854+1.934*outward),pcb.position.y+1.67*lift,-1.673+.614*outward)
      trigger.rotation.set(-.19*outward,-s*(.124+.244*outward),0)
    }
    return { spread, keys }
  }
  return { root, separate, face, buttons, pcb, back }
}
