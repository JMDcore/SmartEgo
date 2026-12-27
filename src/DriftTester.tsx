import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Check, ChevronDown, RotateCcw, Scan } from 'lucide-react'
import { measureRest, standardAxes, sticks, useGamepads, type Controller, type Point, type Result } from './gamepad'
import type { RequestDiagnosis } from './content'
import './tester.css'

const sides = ['Izquierdo', 'Derecho']
const axisNames = ['X izquierdo', 'Y izquierdo', 'X derecho', 'Y derecho']
const percentage = (n: number) => Math.round(n * 1000) / 10
const decimal = (n: number) => percentage(n).toFixed(1).replace('.', ',')
const percent = (n: number) => decimal(n) + ' %'
const axis = (v: number) => (v < -.0005 ? '−' : '+') + Math.abs(v).toFixed(3).replace('.', ',')
// Each lead starts at a stick socket and ends on the centreline of its dial.
function StickGuide({online}: {online: boolean}) {
  return <svg className="stick-guide" viewBox="0 0 600 86" fill="none" stroke="currentColor"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g className="pad-shell">
      {[-1, 1].map(side => <g key={side} transform={`translate(300 0) scale(${side} 1)`}>
        <path d="M0 13h20l8-3q18-5 25 8c9 17 18 49 12 57-3 5-10 5-15-1L36 56q-3-4-10-4H0"/>
        <path d="m24 11 3-5q1-2 5-2l10 1q5 1 7 9M65 70q-4 9-12 1L41 56q-6-8-12-8H0"/>
        <path d="M59 42q-10 5-19 0l-9-6q-4-3-7-11l-4-12M23 18l3-1 2 5-3 1z"/>
        <circle cx="18" cy="41" r="10"/>
      </g>)}
      <path d="M-19 0h38l-4 13q-1 3-5 3h-20q-4 0-5-3z" transform="translate(300 16)"/>
      <path d="M260 20h5v5h5v5h-5v5h-5v-5h-5v-5h5zM296 35h8"/>
      <circle cx="300" cy="41" r="2.6"/>
      <circle cx="331" cy="27" r="2.8"/><circle cx="345" cy="27" r="2.8"/>
      <circle cx="338" cy="20" r="2.8"/><circle cx="338" cy="34" r="2.8"/>
    </g>
    <g className={online ? 'leads online' : 'leads'}>
      {[-1, 1].map(side => <g key={side} transform={`translate(300 0) scale(${side} 1)`}>
        <circle cx="18" cy="41" r="6.8" fill="var(--bench)"/>
        <circle cx="18" cy="41" r="2" fill="currentColor" stroke="none"/>
        <path d="M23 46l15 15h97l21 21" pathLength="1"/>
        <circle cx="156" cy="82" r="2.6" stroke="none" fill="currentColor"/>
      </g>)}
    </g>
  </svg>
}

// Fixed scale, shared by both dials. One radial division = 10% of travel.
const scaleMarks = <g>
  <circle r="85" fill="#080c0bb3" stroke="#67716b" strokeWidth=".7"/>
  {Array.from({length: 120}, (_, i) =>
    <path key={i} d={i % 5 ? 'M0 -89v-3' : i % 30 ? 'M0 -89v-6' : 'M0 -87v-12'}
      transform={`rotate(${i * 3})`} stroke={i % 5 ? '#626d68' : i % 15 ? '#a2aea7' : '#e5ece6'}
      strokeWidth={i % 30 ? 1 : 1.8} />)}
  <g stroke="#46514c" strokeDasharray="1.4 3.2" strokeWidth=".85">
    <circle r="63.75"/><circle r="42.5" stroke="#707d76"/><circle r="21.25"/>
    <path d="M-60-60 60 60M60-60-60 60" opacity=".62"/>
  </g>
  {[0, 90, 180, 270].map(angle => <g key={angle} transform={`rotate(${angle})`}>
    <path d="M0 0V-85" stroke="#59655e" strokeWidth=".8"/>
    <path d="M-2 -17h4M-2 -25.5h4M-2 -34h4M-4 -42.5h8M-2 -51h4M-2 -59.5h4M-2 -68h4M-2 -76.5h4" stroke="#718078" strokeWidth=".85"/>
  </g>)}
  <g className="scale-labels" fill="#a5b0a9">
    <text x="6" y="-44">50</text><text x="6" y="-75">100</text>
  </g>
</g>

function Dial({point, label, reference, moved, progress}: {
  point?: Point, label: string, reference: number, moved: boolean, progress: number | null
}) {
  const trail = useRef<SVGPolylineElement>(null)
  const history = useRef<{time: number, pos: string}[]>([])
  // The drawing fits in a circular gate. Preserve raw diagonal values in the readout.
  const scale = 85 / Math.max(1, point?.radius ?? 0)
  const x = (point?.x ?? 0) * scale, y = (point?.y ?? 0) * scale
  useEffect(() => {
    const path = trail.current!
    if (!point || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      history.current = []
      path.removeAttribute('points')
      return
    }
    const now = performance.now()
    history.current = history.current.filter(p => now - p.time < 300)
    history.current.push({time: now, pos: x + ',' + y})
    path.setAttribute('points', history.current.map(p => p.pos).join(' '))
    path.style.opacity = '0.55'
    const timer = setTimeout(() => { path.style.opacity = '0' }, 100)
    return () => clearTimeout(timer)
  }, [x, y, !!point])

  return <div className={'dial' + (!point ? ' idle' : percentage(point.radius) > reference ? ' outside' : '')}>
    <h3>{label}{moved && <Check size={14} aria-label="Movimiento detectado" />}</h3>
    <svg viewBox="-104 -104 208 208" aria-hidden="true" fill="none">
      {scaleMarks}
      {progress !== null && <circle className="sample-progress" r="102" pathLength="1" transform="rotate(-90)"
        stroke="var(--green)" strokeWidth="2" strokeDasharray="1" strokeDashoffset={1 - progress} />}
      <circle r={.85 * reference} stroke="var(--green)" fill="var(--green)" strokeOpacity=".8" fillOpacity=".1" />
      <polyline ref={trail} stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      {point && <>
        <path d={'M0 0L' + x + ' ' + y} stroke="currentColor" opacity=".8" />
        <circle cx={x} cy={y} r="11" fill="currentColor" opacity=".15"/>
        <circle cx={x} cy={y} r="5" fill="currentColor" stroke="#080b0a" strokeWidth="1.5"/>
      </>}
    </svg>
    <strong>{point ? decimal(point.radius) : '—'} <small>%</small></strong>
    <div className="axis-values"><span><b>X</b> {point ? axis(point.x) : '—'}</span><span><b>Y</b> {point ? axis(point.y) : '—'}</span></div>
  </div>
}

function Instrument({pad, active, request, reference, setReference}: {
  pad?: Controller, active: boolean, request: RequestDiagnosis, reference: number, setReference: (value: number) => void
}) {
  const [mapping, setMapping] = useState(standardAxes)
  const [configure, setConfigure] = useState(!!pad && !pad.standard)
  const [moved, setMoved] = useState([false, false])
  const [progress, setProgress] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [result, setResult] = useState<Result | null>(null)
  const [previous, setPrevious] = useState<Result | null>(null)
  const controls = useRef<HTMLDivElement>(null)
  const cancel = useRef<(() => void) | null>(null)
  const readings = pad && sticks(pad.axes, mapping)
  const measuring = progress !== null
  const bothMoved = moved.every(Boolean)
  const tilted = readings?.some(p => p.radius >= .4)
  const ready = !!readings && !configure && bothMoved && active && !tilted
  const canMap = !!pad && pad.axes.length >= 4
  const duplicate = new Set(mapping).size < 4

  useEffect(() => {
    if (!configure && readings?.some((p, i) => !moved[i] && p.radius >= .4)) {
      setMoved(readings.map((p, i) => moved[i] || p.radius >= .4))
    }
  }, [configure, readings, moved])

  useEffect(() => {
    if (!active && cancel.current) {
      cancel.current()
      cancel.current = null
      setMessage('Prueba interrumpida. Deja esta sección a la vista y vuelve a medir.')
      setProgress(null)
    }
  }, [active])
  useEffect(() => () => cancel.current?.(), [])

  useEffect(() => {
    if (result) controls.current?.scrollIntoView({block: 'nearest'})
  }, [result])

  function start() {
    if (!ready || !pad || cancel.current) return
    setMessage('')
    setProgress(0)
    cancel.current = measureRest(pad, mapping, setProgress, outcome => {
      cancel.current = null
      setProgress(null)
      if (typeof outcome === 'string') setMessage(outcome)
      else {
        setPrevious(result)
        setResult(outcome)
      }
    })
  }
  function review() {
    if (!result) return
    request('Mando', 'Prueba de drift en reposo. ' + result.map((r, i) =>
      sides[i] + ' ' + percent(r.mean) + ' de media (máx. ' + percent(r.peak) + ').').join(' '))
  }
  let hint = 'Pulsa un botón del mando para empezar.'
  if (pad && !canMap) hint = 'Necesitas un mando con dos sticks y cuatro ejes disponibles.'
  else if (duplicate) hint = 'Elige un eje distinto para cada dirección.'
  else if (pad && !readings) hint = 'El mando no ofrece lecturas válidas para estos ejes.'
  else if (configure) hint = 'Comprueba que cada stick mueve su propio punto.'
  else if (measuring) hint = progress ? 'Midiendo en reposo…' : 'Suelta los sticks…'
  else if (message) hint = message
  else if (pad && !bothMoved) hint = moved.some(Boolean) ? 'Mueve el stick ' + (moved[0] ? 'derecho' : 'izquierdo') + ' hasta el borde.' : 'Mueve ambos sticks hasta el borde y suéltalos.'
  else if (tilted) hint = 'Suelta ambos sticks. Si alguno sigue al 40 % o más, revisa la lectura en directo.'
  else if (pad) hint = 'Deja el mando sobre la mesa sin tocar los sticks.'

  return <>
    {configure && canMap && <div className="axis-map">
      <p>Este mando usa una distribución propia. Mueve cada stick en horizontal (X) y en vertical (Y) y elige el eje que cambia.</p>
      {axisNames.map((name, i) => <label key={name}>{name}
        <select value={mapping[i]} onChange={e => setMapping(mapping.map((v, j) => i === j ? Number(e.target.value) : v))}>
          {pad.axes.map((value, j) => <option key={j} value={j}>Eje {j} · {axis(value)}</option>)}
        </select>
      </label>)}
    </div>}
    <div className="dials">
      <StickGuide online={!!readings} />
      {sides.map((label, i) => <Dial key={label} label={label} point={readings?.[i]} moved={moved[i]}
        reference={reference} progress={progress} />)}
    </div>
    <label className="deadzone">
      <span>Zona muerta de referencia</span>
      <span className="reference-track">
        <input type="range" min="0" max="30" value={reference} aria-valuetext={reference + ' %'}
          style={{backgroundSize: (reference / 30 * 100) + '% 3px, 100% 3px'}}
          onChange={e => setReference(Number(e.target.value))} />
      </span>
      <b>{reference} %</b>
    </label>
    {result && !measuring && <div className="rest-result" role="status">
      <h3>Desviación media en reposo</h3>
      {result.map(({mean, peak}, i) => {
        const outside = percentage(mean) > reference
        return <div key={sides[i]}>
          <span>{sides[i]} <b className={outside ? 'outside' : ''}>{percent(mean)}</b></span>
          <span>{outside ? 'Fuera de zona' : 'Dentro de zona'}</span>
          <small>Máx. {percent(peak)}{previous && ' · Antes ' + percent(previous[i].mean)}</small>
        </div>
      })}
    </div>}
    <div ref={controls} className="test-controls">
      {result && !message && !measuring
        ? <button className="text-link" onClick={review}>Pedir revisión <ArrowUpRight size={17}/></button>
        : <p role="status">{hint}</p>}
      {configure && canMap
        ? <button className="btn primary" disabled={!readings} onClick={() => setConfigure(false)}>Confirmar ejes <Check size={17}/></button>
        : <button className="btn primary" disabled={!ready || measuring} aria-busy={measuring} onClick={start}>
          {measuring ? 'Midiendo…'
            : result ? <><RotateCcw size={16}/> Repetir prueba</> : <><Scan size={18}/> Medir en reposo</>}
        </button>}
    </div>
    {pad && !pad.standard && canMap && !configure && !measuring &&
      <button className="remap" onClick={() => {
        setResult(null)
        setMoved([false,false])
        setMessage('')
        setConfigure(true)
      }}>Cambiar asignación de ejes</button>}
  </>
}

export function DriftTester({request}: {request: RequestDiagnosis}) {
  const panel = useRef<HTMLDivElement>(null)
  const {pads, active, error} = useGamepads(panel)
  const [reference, setReference] = useState(10)
  const [slot, setSlot] = useState<number | null>(null)
  const pad = pads.find(p => p.index === slot) ?? pads[0]
  const name = (p: Controller) => p.id.replace(/\s*\(.*(?:Vendor|STANDARD GAMEPAD).*\)\s*$/i, '') || 'Mando'
  return <section id="test-drift" className="wrap section tester" aria-labelledby="test-heading">
    <div className="test-intro">
      <div className="eyebrow">Prueba de drift</div>
      <h2 id="test-heading">Pon a prueba <br/>tu mando<em>.</em></h2>
      <p>Conecta el mando por <b>USB o Bluetooth</b> y pulsa uno de sus botones con esta pestaña activa.</p>
      <p>Mueve ambos sticks, suéltalos y pulsa <b>Medir en reposo</b> para comprobar si vuelven al centro.</p>
      <div className={pad ? 'test-header connected' : 'test-header'}>
        {pads.length > 1 ? <select aria-label="Seleccionar mando" value={pad.index} onChange={e => setSlot(Number(e.target.value))}>
          {pads.map(p => <option key={p.index} value={p.index}>{p.index + 1} · {name(p)}</option>)}
        </select> : <strong role="status" title={pad?.id}>{pad ? name(pad) : error ? 'Sin acceso al mando' : 'Esperando mando'}</strong>}
        {pad && <span>En directo</span>}
      </div>
      <details>
        <summary>¿No aparece el mando? <ChevronDown size={16}/></summary>
        <p>Comprueba que aparece en tu sistema. Si usas USB, prueba un cable de datos. Cierra los juegos, vuelve a conectar el mando y pulsa un botón con la página activa.</p>
      </details>
      <details>
        <summary>¿Cómo leo el resultado? <ChevronDown size={16}/></summary>
        <p>El punto indica la posición en directo. El círculo verde marca la zona que tu juego puede ignorar. Ajusta la referencia al valor de tu juego. Si la media queda fuera, podrías notar movimiento sin tocar el stick.</p>
        <p>En diagonal, la distancia puede superar el 100 % del recorrido de un solo eje. Mide siempre con los sticks sueltos.</p>
        <p>El 10 % inicial es orientativo. El juego, el sistema y el propio mando pueden aplicar filtros. La página mide la señal que recibe el navegador.</p>
      </details>
    </div>
    <div className="instrument" ref={panel}>
      {error ? <p className="test-error" role="alert">{error}</p> :
        <Instrument key={pad && JSON.stringify([pad.index, pad.id, pad.standard, pad.axes.length])}
          pad={pad} active={active} request={request} reference={reference} setReference={setReference} />}
    </div>
  </section>
}
