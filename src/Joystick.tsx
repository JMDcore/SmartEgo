import { imageUrl } from './images'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Layers2, Layers3, Rotate3D, Pause, Play, Gamepad2, Joystick as StickIcon, Maximize, X, Minus, Plus, Move } from 'lucide-react'
import type { mountModel } from './model'
import './viewer.css'

const stickParts = [
  ['Palanca', 'Al soltar el stick, un muelle devuelve la palanca al centro.'],
  ['Sensores', 'Los sensores detectan cuánto se inclina la palanca en cada eje.'],
  ['Placa', 'La placa recibe las señales que indican la posición del stick.'],
]
const padParts = [
  ['Carcasa', 'Las dos mitades de la carcasa alojan los controles y la electrónica del mando.'],
  ['Botonera', 'Al pulsar un botón, la membrana cierra el contacto en la placa.'],
  ['Placa y motores', 'La placa recoge las pulsaciones y controla los motores de vibración de las empuñaduras.'],
]
const reduceMotion = '(prefers-reduced-motion: reduce)'

// On phones wait for the model itself, even when scrolling up under the sticky header.
// In landscape the available height can be smaller than the canvas.
function observeIntro(canvas: HTMLCanvasElement, reveal: () => void) {
  let observer: IntersectionObserver | undefined
  let timer: number | undefined
  const size = new ResizeObserver(measure)
  function stop() {
    window.clearTimeout(timer)
    observer?.disconnect()
    size.disconnect()
    window.removeEventListener('resize', measure)
  }
  function measure() {
    window.clearTimeout(timer)
    observer?.disconnect()
    if (!canvas.clientHeight) return
    const mobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches
    const top = mobile && !canvas.closest('.expanded')
      ? parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0 : 0
    const available = Math.max(1, window.innerHeight - top)
    const threshold = mobile ? .85 * Math.min(1, available / canvas.clientHeight) : .4
    observer = new IntersectionObserver(entries => {
      const entry = entries[entries.length - 1]
      window.clearTimeout(timer)
      if (!entry.isIntersecting || entry.intersectionRatio < threshold) return
      // Scrolling straight past the viewer should leave its first reveal intact.
      timer = window.setTimeout(() => {
        stop()
        reveal()
      }, mobile ? 220 : 0)
    }, {threshold, rootMargin: `-${top}px 0px 0px`})
    observer.observe(canvas)
  }
  size.observe(canvas)
  window.addEventListener('resize', measure)
  return stop
}

export function Joystick({ children }: { children: ReactNode }) {
  const guides = useRef<SVGSVGElement>(null)
  const introduced = useRef(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const drag = useRef<{ id: number, x: number, y: number, pending: boolean } | null>(null)
  const model = useRef<ReturnType<typeof mountModel> | null>(null)
  const [status, setStatus] = useState<'waiting'|'loaded'|'static'>(window.WebGL2RenderingContext ? 'waiting' : 'static')
  const [spinning, setSpinning] = useState(false)
  const [stage, setStage] = useState(0)
  const [open, setOpen] = useState(false)

  const [pad, setPad] = useState(true)
  const [expanded, setExpanded] = useState(false)
  const [zoom, setZoom] = useState(1)
  const workspace = useRef<HTMLDivElement>(null)
  const expandButton = useRef<HTMLButtonElement>(null)
  const parts = pad ? padParts : stickParts

  function changeDevice(next: boolean) {
    if (next === pad) return
    setPad(next)
    setZoom(1)
    if (!model.current) return
    model.current.device(next)
    const still = matchMedia(reduceMotion).matches
    setStage(still ? 2 : 0)
    selectPart(1, !still)
    spin(!still)
    if (!still) canvas.current?.animate([{opacity:0},{opacity:1}],{duration:320})
  }

  function magnify(scale:number) {
    if (scale>1) spin(false)
    setZoom(scale)
    model.current?.zoom(scale)
  }

  function toggleExpanded() {
    magnify(1)
    setExpanded(!expanded)
  }

  useEffect(() => {
    if (!expanded) return
    const outside: HTMLElement[] = []
    let child:HTMLElement = workspace.current!
    while (child.parentElement && child !== document.body) {
      for (const other of child.parentElement.children) {
        if (other !== child && other instanceof HTMLElement && !other.inert) {
          outside.push(other)
          other.inert = true
        }
      }
      child = child.parentElement
    }
    const button = expandButton.current!
    button.focus({preventScroll:true})
    function escape(e:KeyboardEvent) {
      if (e.key === 'Escape') {
        setZoom(1)
        model.current?.zoom(1)
        setExpanded(false)
      }
    }
    document.addEventListener('keydown',escape)
    return () => {
      document.removeEventListener('keydown',escape)
      outside.forEach(el=>{el.inert=false})
      button.focus({preventScroll:true})
    }
  },[expanded])

  function selectPart(value: number, intro = false) {
    if (zoom>1) magnify(1)
    introduced.current = true
    model.current?.progress(value, intro)
    setOpen(value > .5)
    if (!intro) setStage(value * 2)
  }

  useEffect(() => {
    if (!window.WebGL2RenderingContext) return
    let disposed = false
    const element = canvas.current!
    const fallback = () => {
      model.current?.dispose()
      model.current = null
      setZoom(1)
      setStatus('static')
    }
    element.addEventListener('webglcontextlost', fallback)
    const io = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      try {
        const { mountModel } = await import('./model')
        if (disposed) return
        model.current = mountModel(element, guides.current!, matchMedia(reduceMotion).matches, setStage)
        setStatus('loaded')
      } catch {
        if (!disposed) fallback()
      }
    }, { rootMargin: '350px' })
    io.observe(element)
    return () => {
      disposed = true
      io.disconnect()
      element.removeEventListener('webglcontextlost',fallback)
      model.current?.dispose()
      model.current = null
    }
  }, [])

  useEffect(() => {
    if (status !== 'loaded') return
    const motion = matchMedia(reduceMotion)
    // The one-time reveal hands off to the orbit, independently of scroll position.
    const stopIntro = observeIntro(canvas.current!, () => {
      if (introduced.current || motion.matches) return
      selectPart(1, true)
      spin(true)
    })
    function configure() {
      model.current?.reduceMotion(motion.matches)
      if (motion.matches) {
        spin(false)
        if (!introduced.current) selectPart(1)
      }
    }
    configure()
    motion.addEventListener('change', configure)
    return () => {
      stopIntro()
      motion.removeEventListener('change', configure)
    }
  }, [status])

  function spin(value: boolean) {
    if (value && zoom>1) magnify(1)
    model.current?.spin(value)
    setSpinning(value)
  }
  const loaded = status === 'loaded'
  return <div className={'wrap section viewer ' + status}>
    {children}
    <div ref={workspace} className={'model-workspace' + (expanded ? ' expanded' : '')}
      role={expanded ? 'dialog' : undefined} aria-modal={expanded || undefined}
      aria-label={expanded ? 'Despiece en 3D' : undefined} data-device={pad ? 'mando' : 'joystick'}>
      <div className="model-scene">
        <div className="model-toolbar">
          <div className="model-switch" role="group" aria-label="Elegir despiece">
            <button aria-pressed={pad} disabled={status==='waiting'} onClick={()=>changeDevice(true)}>
              <Gamepad2 size={19}/> Mando completo
            </button>
            <button aria-pressed={!pad} disabled={status==='waiting'} onClick={()=>changeDevice(false)}>
              <StickIcon size={17}/> Joystick
            </button>
          </div>
          <button ref={expandButton} className="circle expand-model" onClick={toggleExpanded}
            aria-label={expanded ? 'Cerrar vista ampliada' : 'Ampliar despiece'}>
            {expanded ? <X size={20}/> : <Maximize size={17}/>}
          </button>
        </div>
        <div className={'model-content' + (zoom>1 ? ' panning' : '')}>
          {status === 'waiting' && <img src={imageUrl('mando-montado')} alt="Mando completo" loading="lazy"/>}
          {status === 'static' && <img src={imageUrl(pad ? 'mando-3d' : 'joystick')}
            alt={pad ? 'Despiece de un mando' : 'Despiece de un joystick'} loading="lazy"/>}
          <canvas ref={canvas} tabIndex={loaded ? 0 : -1} role="img"
            aria-label={(pad ? 'Mando' : 'Joystick') + ' en 3D. Arrastra o usa las flechas del teclado para ' + (zoom>1 ? 'moverlo.' : 'girarlo.')}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0) return
              e.currentTarget.setPointerCapture(e.pointerId)
              const pending = e.pointerType === 'touch' && !expanded
              if (!pending) spin(false)
              drag.current = { id:e.pointerId,x:e.clientX,y:e.clientY,pending }
            }}
            onPointerMove={e => {
              if (drag.current?.id !== e.pointerId) return
              const dx = e.clientX-drag.current.x, dy = e.clientY-drag.current.y
              // A vertical swipe belongs to the page and shouldn't stop the orbit.
              if (drag.current.pending) {
                if (Math.abs(dx) < Math.max(6, Math.abs(dy))) return
                drag.current.pending = false
                spin(false)
              }
              model.current?.rotate(dx,dy)
              drag.current.x = e.clientX
              drag.current.y = e.clientY
            }}
            onLostPointerCapture={() => { drag.current = null }}
            onKeyDown={e => {
              const directions: Record<string, [number,number]> = {ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-15],ArrowDown:[0,15]}
              const delta = directions[e.key]
              if (!delta) return
              e.preventDefault()
              spin(false)
              model.current?.rotate(...delta)
            }} />
          <svg ref={guides} className="part-lines" aria-hidden="true">
            {parts.map((_, i) => <g key={i} className={i === stage ? 'selected' : undefined}>
              <path/><circle r="3"/><text>0{i + 1}</text>
            </g>)}
          </svg>
        </div>
        {expanded && loaded && <div className="model-zoom" role="group" aria-label="Zoom del modelo">
          <button disabled={zoom===1} aria-label="Alejar" onClick={()=>magnify(zoom-.5)}><Minus size={16}/></button>
          <button aria-label="Restablecer zoom" onClick={()=>magnify(1)}>{zoom*100} %</button>
          <button disabled={zoom>=3} aria-label="Acercar" onClick={()=>magnify(zoom+.5)}><Plus size={16}/></button>
        </div>}
      </div>
      {status !== 'static' &&
        <div className="model-guide" inert={!loaded}>
          <div className="model-steps" aria-label={pad ? 'Piezas del mando' : 'Piezas del joystick'} role="group">
            {parts.map(([name], i) => <button key={name} onClick={() => selectPart(i / 2)}
              aria-label={name} aria-pressed={i === stage}>0{i + 1}</button>)}
          </div>
          <div className="part-copy" key={(pad ? 'pad' : 'stick')+stage}>
            <h3>{parts[stage][0]}</h3>
            <p>{parts[stage][1]}</p>
          </div>
          <div className="model-controls">
            <span className="model-hint">{zoom>1 ? <><Move size={17}/> Arrastra para mover</> : <><Rotate3D size={17}/> Arrastra para girar</>}</span>
            <button className="btn" onClick={() => selectPart(open ? 0 : 1)}>
              {open ? <Layers2 size={17} /> : <Layers3 size={17}/>} {open ? 'Montar' : 'Desmontar'}
            </button>
            <button className="circle" aria-label={spinning ? 'Pausar giro' : 'Iniciar giro'} onClick={() => spin(!spinning)}>
              {spinning ? <Pause size={17} /> : <Play size={17} />}
            </button>
          </div>
        </div>}
    </div>
  </div>
}
