import { Brand } from './Brand'
import { imageUrl } from './images'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Box, Plus } from 'lucide-react'
import { benefits, nav, slides, type RequestDiagnosis } from './content'

function firstVisit() {
  if ((location.hash && location.hash !== '#inicio') || scrollY > 0 ||
      matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (sessionStorage.getItem('smartego:entry')) return false
    sessionStorage.setItem('smartego:entry', 'seen')
  } catch { return false }
  return true
}

export function Header({ request }: { request: RequestDiagnosis }) {
  const [entry, setEntry] = useState<'playing' | 'done' | 'skip'>(() => firstVisit() ? 'playing' : 'skip')
  const intro = entry === 'playing'
  const [active, setActive] = useState('inicio')
  const [compact, setCompact] = useState(false)
  const [menu, setMenu] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useLayoutEffect(() => {
    if (!intro) return
    const dismiss = () => setEntry('skip')
    const events = ['pointerdown', 'keydown', 'scroll', 'wheel']
    events.forEach(event => window.addEventListener(event, dismiss, {passive: true}))
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    motion.addEventListener('change', dismiss)
    return () => {
      events.forEach(event => window.removeEventListener(event, dismiss))
      motion.removeEventListener('change', dismiss)
    }
  }, [intro])

  useEffect(() => {
    const sections = nav.map(([id]) => document.getElementById(id)!)
    function update() {
      // Garantía y Dudas pueden compartir la misma posición al final de la página.
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1
      const target = bottom && sections.find(section => '#' + section.id === location.hash)
      const threshold = Math.min(200, Math.max(130, innerHeight * .32))
      const current = bottom ? sections.at(-1) :
        sections.filter(section => section.getBoundingClientRect().top <= threshold).at(-1)
      const targetVisible = target && target.getBoundingClientRect().top >=
        parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) - 1
      setActive(targetVisible ? target.id : current?.id ?? 'inicio')
      setCompact(window.scrollY > 48)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('hashchange', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('hashchange', update)
    }
  }, [])

  useEffect(() => {
    if (!menu) return
    const dismiss = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        menuButton.current?.focus()
        setMenu(false)
      }
    }
    const closeOutside = (e: Event) => {
      if (!(e.target as Element).closest('header')) setMenu(false)
    }
    document.addEventListener('keydown', dismiss)
    document.addEventListener('pointerdown', closeOutside)
    document.addEventListener('focusin', closeOutside)
    return () => {
      document.removeEventListener('keydown', dismiss)
      document.removeEventListener('pointerdown', closeOutside)
      document.removeEventListener('focusin', closeOutside)
    }
  }, [menu])

  return <header className={compact ? 'compact' : undefined} data-entry={entry !== 'skip' || undefined}
    onClick={e => { if ((e.target as Element).closest('a')) setMenu(false) }}>
    <div className="wrap header-inner">
      {intro && <div className="brand-reveal" aria-hidden="true" onAnimationEnd={() => setEntry('done')} />}
      <Brand intro={intro} />
      <button className="menu-toggle" ref={menuButton} onClick={() => setMenu(!menu)}
        aria-expanded={menu} aria-controls="nav" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'}>
        <span aria-hidden="true"/>
      </button>
      <nav className={menu ? 'open' : ''} id="nav" aria-label="Principal">
        {nav.map(([id, title]) =>
          <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined}>
            {title}{id === 'drift' && <Box size={15} aria-label="3D"/>}
          </a>
        )}
      </nav>
      <button className="btn primary contact" onClick={() => { setMenu(false); request() }}>
        Contactar <ArrowUpRight size={18} />
      </button>
    </div>
  </header>
}

function Showcase({ request }: { request: RequestDiagnosis }) {
  const [index, setIndex] = useState(0)
  const requested = useRef(0)
  const photos = useRef<(HTMLImageElement | null)[]>([])
  const [spot, setSpot] = useState<number | null>(null)
  const [preview, setPreview] = useState<number | null>(null)
  const showcase = useRef<HTMLDivElement>(null)
  const swipe = useRef({x:0, y:0})
  const slide = slides[index]
  const active = spot ?? preview ?? 0
  async function move(amount: number) {
    // Los gestos se acumulan aunque la foto anterior siga descargándose.
    const next = (requested.current + amount + slides.length) % slides.length
    requested.current = next
    const photo = photos.current[next]
    if (!photo || next === index) return
    try {
      await photo.decode()
    } catch {
      if (requested.current === next) requested.current = index
      return
    }
    if (requested.current !== next || !showcase.current) return
    setSpot(null)
    setPreview(null)
    setIndex(next)
  }
  useEffect(() => {
    if (spot === null) return
    const close = (e: Event) => {
      if (!(e.target as Element).closest('.repair-point.active')) setSpot(null)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        showcase.current?.querySelector<HTMLButtonElement>('.hotspot[aria-expanded=true]')?.focus()
        setSpot(null)
      }
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', escape)
    }
  }, [spot])

  useEffect(() => {
    const area = showcase.current!
    const motion = matchMedia('(min-width: 761px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
    // The photo and its repair points share a transform. The carousel controls stay still.
    function move(e: PointerEvent) {
      if (e.pointerType !== 'mouse') return
      const rect = area.getBoundingClientRect()
      const x = 2 * (e.clientX - rect.left) / rect.width - 1
      const y = 2 * (e.clientY - rect.top) / rect.height - 1
      area.style.setProperty('--look-x', x.toFixed(3))
      area.style.setProperty('--look-y', y.toFixed(3))
    }
    function reset() {
      area.style.removeProperty('--look-x')
      area.style.removeProperty('--look-y')
    }
    function configure() {
      if (motion.matches) area.addEventListener('pointermove', move)
      else {
        area.removeEventListener('pointermove', move)
        reset()
      }
    }
    configure()
    motion.addEventListener('change', configure)
    area.addEventListener('pointerleave', reset)
    return () => {
      motion.removeEventListener('change', configure)
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', reset)
    }
  }, [])

  return <div ref={showcase} className="showcase" aria-label="Dispositivos y puntos de reparación"
    role="region" aria-roledescription="carrusel"
    onTouchStart={e => { swipe.current = {x:e.touches[0].clientX, y:e.touches[0].clientY} }}
    onTouchEnd={e => {
      const {clientX, clientY} = e.changedTouches[0]
      const dx = clientX - swipe.current.x
      if (Math.abs(dx) > Math.max(60, Math.abs(clientY - swipe.current.y))) move(dx > 0 ? -1 : 1)
    }}
    onKeyDown={e => {
      if (e.key === 'ArrowLeft') move(-1)
      if (e.key === 'ArrowRight') move(1)
    }}>
    {slides.map((item, n) => <div key={item.image} inert={n !== index} aria-hidden={n !== index}
      className={'product ' + item.image + (n === index ? ' current' : n === (index + 1) % slides.length ? ' next' : ' prev')}>
      <div className="shot">
        <img ref={el => { photos.current[n] = el }} src={imageUrl(item.image)} alt={item.alt}
          draggable="false" fetchPriority={n ? 'auto' : 'high'} />
        {n === index && item.spots.map(({ x, y, title, model }, i) => {
          const expanded = spot === i
          const label = <>{title}{model && <em> · 3D</em>}</>
          return <div key={title} className={'repair-point' + (active === i ? ' active' : '')}
            style={{ '--spot-x': x + '%', '--spot-y': y + '%' } as CSSProperties}>
            <button className="hotspot" aria-label={title} aria-expanded={expanded}
              aria-description={model ? 'Ver el despiece en 3D o probar el mando.' : 'Mostrar el botón para pedir un diagnóstico.'}
              onPointerEnter={e => { if (e.pointerType === 'mouse') setPreview(i) }}
              onPointerLeave={() => setPreview(null)}
              onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setPreview(i) }}
              onBlur={() => setPreview(null)}
              onClick={() => { setPreview(null); setSpot(expanded ? null : i) }}>
              <span><Plus size={17} strokeWidth={2} /></span>
            </button>
            {active === i && <div className={expanded ? 'callout detail' : 'callout'} aria-hidden={!expanded}>
              {expanded && model
                ? <a href="#drift" className="callout-title" aria-label="Ver despiece en 3D" onClick={() => setSpot(null)}>{label}</a>
                : <span className="callout-title">{label}</span>}
              {expanded && (model
                ? <a href="#test-drift" className="text-link" onClick={() => setSpot(null)}>Probar mando <ArrowDown size={14}/></a>
                : <button className="text-link" onClick={() => { setSpot(null); request(item.device) }}>Pedir diagnóstico <ArrowUpRight size={14}/></button>)}
            </div>}
          </div>
        })}
      </div>
    </div>)}
    <div className="slide-controls">
      <span className="counter" aria-live="polite" aria-atomic="true">
        <span className="caption" key={slide.image}>{slide.label}</span><span className="sr">, imagen </span>0{index + 1}
        <span className="track" aria-hidden="true"><i style={{transform: 'translateX(' + index * 100 + '%)'}} /></span>
        <span className="sr">de</span><span className="total">0{slides.length}</span>
      </span>
      <button className="circle" aria-label="Dispositivo anterior" onClick={() => move(-1)}><ArrowLeft size={20}/></button>
      <button className="circle" aria-label="Dispositivo siguiente" onClick={() => move(1)}><ArrowRight size={20}/></button>
    </div>
  </div>
}

export function Hero({ request }: { request: RequestDiagnosis }) {
  return <section id="inicio" aria-labelledby="headline">
    <div className="hero">
      <div className="wrap stage">
        <div className="pitch">
          <div className="eyebrow">Taller de electrónica</div>
          <h1 id="headline"><span>¿Se ha roto?</span> <span>Lo arreglamos<em>.</em></span></h1>
          <p>Reparamos móviles, ordenadores, consolas, mandos y electrónica. Te damos un precio cerrado antes de empezar.</p>
          <div className="actions">
            <button className="btn primary" onClick={() => request()}>Pedir diagnóstico gratis <ArrowRight size={19}/></button>
            <a className="btn secondary" href="#servicios">Ver precios <ArrowDown size={17}/></a>
          </div>
        </div>
        <Showcase request={request} />
      </div>
    </div>
    <div className="benefits">
      <div className="wrap">
        {benefits.map(b => <div key={b.title} className="benefit">
          <b.icon />
          <div><h3>{b.title}</h3><p>{b.body}</p></div>
        </div>)}
      </div>
    </div>
  </section>
}
