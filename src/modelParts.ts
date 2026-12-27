import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export type Part = T.Group
export type Paint = T.MeshStandardMaterial
export const tau = Math.PI * 2

// Each assembly moves as a unit. Batch its static parts by finish to keep draw calls low.
export function batch(part: Part) {
  const buffers = new Map<Paint, T.BufferGeometry[]>()
  part.updateMatrixWorld(true)
  part.traverse(child => {
    if (!(child instanceof T.Mesh)) return
    const original = child.geometry as T.BufferGeometry
    const geometry = original.index ? original.toNonIndexed() : original.clone()
    geometry.applyMatrix4(child.matrixWorld)
    if (!buffers.has(child.material)) buffers.set(child.material, [])
    buffers.get(child.material)!.push(geometry)
    original.dispose()
  })
  part.clear()
  buffers.forEach((geometries, material) => {
    const mesh = new T.Mesh(mergeGeometries(geometries), material)
    mesh.castShadow = mesh.receiveShadow = true
    part.add(mesh)
    geometries.forEach(buffer => buffer.dispose())
  })
}

// Moulded elastomer has a finer, less regular surface than the plastic under it.
export function grain(repeatX=3,repeatY=1) {
  const data = new Uint8Array(128*128)
  let seed = 19
  for (let i=0; i<data.length; i++) {
    seed = (1664525*seed + 1013904223) >>> 0
    data[i] = seed >>> 24
  }
  const map = new T.DataTexture(data,128,128,T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.repeat.set(repeatX,repeatY)
  map.generateMipmaps = true
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}

export const finish = (color: number, metalness: number, roughness: number) =>
  new T.MeshStandardMaterial({ color, metalness, roughness })
export function put(part: Part, geometry: T.BufferGeometry, paint: Paint, x: number, y: number, z: number) {
  const mesh = new T.Mesh(geometry, paint)
  mesh.position.set(x,y,z)
  part.add(mesh)
  return mesh
}
export function box(part: Part, paint: Paint, x:number, y:number, z:number, w:number, h:number, d:number, fillet = 0, segments = 1) {
  return put(part, fillet ? new RoundedBoxGeometry(w,h,d,segments,fillet) : new T.BoxGeometry(w,h,d), paint,x,y,z)
}
export function cylinder(part: Part, paint: Paint, x:number, y:number, z:number, r:number, h:number, sides=48) {
  return put(part, new T.CylinderGeometry(r,r,h,sides), paint,x,y,z)
}
export function ring(part: Part, paint: Paint, y:number, radius:number, thickness:number) {
  const mesh = put(part,new T.TorusGeometry(radius, thickness, 10, 96), paint,0,y,0)
  mesh.rotation.x = Math.PI / 2
  return mesh
}

// A printed surface on the XZ plane. Negative Z is the top edge of the artwork.
export function print(part: Part, x:number, y:number, z:number, w:number, d:number,
  draw: (ctx: CanvasRenderingContext2D) => void, resolution = 512) {
  const tile = document.createElement('canvas')
  tile.width = resolution
  tile.height = Math.round(resolution*d/w)
  const ctx = tile.getContext('2d')!
  ctx.scale(tile.width/512,tile.height/256)
  draw(ctx)
  const paint = finish(0xffffff,.08,.54)
  paint.map = new T.CanvasTexture(tile)
  paint.map.colorSpace = T.SRGBColorSpace
  paint.map.anisotropy = 4
  paint.alphaTest = .38
  const mesh = put(part,new T.PlaneGeometry(w,d),paint,x,y,z)
  mesh.rotation.x = -Math.PI/2
  return mesh
}

// Continuous lathed profile with a mould seam and the recessed socket under the stem.
export function thumbstick(grip:Part, compact = false) {
  const rubber = finish(0x27292b,0,.68)
  rubber.bumpMap = grain(4,1.3)
  rubber.bumpScale = .026
  const skirt = finish(0x191c20,.17,.39)
  skirt.bumpMap = grain(4,2)
  skirt.bumpScale = .004
  const graphite = finish(0x383c40,.66,.29)
  const green = finish(0x22ed80,.22,.33)
  green.emissive.setHex(0x005325)
  const slices = compact ? 48 : 112
  function turn(paint: Paint, profile: number[][]) {
    put(grip, new T.LatheGeometry(profile.map(([r,y]) => new T.Vector2(r,y)),slices), paint,0,0,0)
  }
  turn(skirt,[[.161,.817],[.161,.323],[.199,.295],[.223,.342],[.261,.406],[.386,.453],
    [.564,.404],[.726,.284],[.862,.105],[.885,.057],[.932,.057],[.939,.085],
    [.9,.186],[.853,.269],[.795,.341],[.714,.417],[.618,.478],[.51,.525],
    [.406,.558],[.356,.582],[.333,.61],[.325,.66],[.317,.925],[.325,.977],
    [.354,1.007],[.433,1.042],[.716,1.079],[.797,1.119],[.827,1.158],
    [.819,1.185],[.814,1.218],[0,1.218],[0,.817]])
  ring(grip,graphite,.085,.936,.008)
  ring(grip,graphite,.613,.335,.014)
  ring(grip,graphite,1.139,.819,.014)
  ring(grip,green,1.179,.821,.018)
  turn(rubber,[[0,1.204],[.812,1.204],[.842,1.215],[.868,1.247],[.879,1.29],
    [.881,1.377],[.873,1.438],[.856,1.48],[.83,1.509],[.793,1.53],
    [.728,1.541],[.668,1.531],[.633,1.511],[.59,1.472],[.53,1.442],
    [.435,1.411],[.31,1.385],[.16,1.371],[0,1.366]])
  ring(grip,rubber,1.447,.53,.009)

  // Two crossing helical cuts. Sampling the height along the crown profile
  // keeps the chequering attached to the rubber even when viewed edge-on.
  const profile = [[.877,1.266],[.883,1.32],[.882,1.376],[.877,1.428],[.857,1.482],
    [.816,1.523],[.764,1.54],[.71,1.544],[.663,1.531],[.627,1.508]]
  const vertices:number[] = [], uv:number[] = [], indices:number[] = []
  const rows = compact ? 12 : 36, around = compact ? 96 : 288
  for(let j=0;j<=rows;j++) {
    const p = j*(profile.length-1)/rows
    const n = Math.min(Math.floor(p),profile.length-2)
    const [r,y] = profile[n], [nextR,nextY] = profile[n+1]
    const normal = Math.atan2(r-nextR,nextY-y)
    for(let i=0;i<=around;i++) {
      const a = i*tau/around
      const facet = Math.max(0, 1 - (Math.abs((i+j)%8-4) + Math.abs((i-j+40)%8-4))*.24)
      const depth = .02*facet*Math.min(j,rows-j,2)/2+.002
      const radius = r+(nextR-r)*(p-n)+Math.cos(normal)*depth
      vertices.push(Math.sin(a)*radius,y+(nextY-y)*(p-n)+Math.sin(normal)*depth,Math.cos(a)*radius)
      uv.push(i/around,j/rows)
      const k = j*(around+1)+i
      if(i<around && j<rows) indices.push(k,k+1,k+around+1,k+1,k+around+2,k+around+1)
    }
  }
  const knurl = new T.BufferGeometry()
  knurl.setIndex(indices)
  knurl.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  knurl.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  knurl.computeVertexNormals()
  put(grip,knurl,rubber,0,0,0)

  if (compact) return
  for(let i=0;i<8;i++){
    const a = i*tau/8
    const rib=box(grip,skirt,.304*Math.sin(a),.432,.304*Math.cos(a),.033,.099,.206)
    rib.rotation.y = a
  }
  for(const height of [.669,.708,.747]) ring(grip,skirt,height,.324,.004)
}

// A formed thread and a recessed cross are visible at inspection scale.
export function fastener(metal:Paint, recess:Paint) {
  const part = new T.Group()
  const profile=[[0,-.933],[.061,-.933],[.077,-.88],[.077,-.047],[.158,-.047],
    [.181,-.017],[.181,.037],[.16,.077],[.121,.093],[0,.093]]
  put(part,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),32),metal,0,0,0)
  const helix:T.Vector3[]=[]
  for(let i=0;i<=144;i++) {
    const theta=i*tau/16
    helix.push(new T.Vector3(.08*Math.cos(theta),-.879+i*.005,.08*Math.sin(theta)))
  }
  put(part,new T.TubeGeometry(new T.CatmullRomCurve3(helix),144,.014,5),metal,0,0,0)
  for(const a of [0,Math.PI/2])box(part,recess,0,.094,0,.039,.006,.173).rotation.y=a
  batch(part)
  return part
}
