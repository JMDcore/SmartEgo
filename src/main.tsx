import { imageUrl } from './images'
import { createRoot } from 'react-dom/client'
import { useEffect, useState } from 'react'
import { ArrowUp, ArrowUpRight, Box, Gamepad2, Plus } from 'lucide-react'
import { Brand } from './Brand'
import { Header, Hero } from './Hero'
import { SocialLinks } from './SocialLinks'
import { Diagnosis } from './Diagnosis'
import { WarrantyArt, WorkshopArt } from './WorkshopArt'
import { WorkshopLocation } from './WorkshopLocation'
import { DriftTester } from './DriftTester'
import { Joystick } from './Joystick'
import { questions, services, steps, type Device, type Service, type RequestDiagnosis } from './content'
import './styles.css'
import './sections.css'

// Si se pliega una fila superior, acompaña el título nuevo solo cuando
// vaya a quedar debajo de la cabecera. También funciona sin transiciones.
function keepHeadingVisible(button: HTMLButtonElement, closingId: string) {
  const panel = document.getElementById(closingId)!
  const limit = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 12
  const observer = new ResizeObserver(([entry]) => {
    if (!panel.inert || button.getAttribute('aria-expanded') !== 'true') {
      observer.disconnect()
      return
    }
    const top = button.getBoundingClientRect().top
    if (top < limit) window.scrollBy({top: top - limit, behavior: 'instant'})
    if (!entry.contentRect.height) observer.disconnect()
  })
  observer.observe(panel)
}

function Services({ request }: { request: RequestDiagnosis }) {
  const [selected, setSelected] = useState(0)
  const [expanded, setExpanded] = useState(true)
  function choose(i: number, button: HTMLButtonElement) {
    if (expanded && selected < i) keepHeadingVisible(button, 'details-' + selected)
    setExpanded(i !== selected || !expanded)
    setSelected(i)
  }
  return <section className="wrap section" id="servicios">
    <div className="eyebrow">Servicios y precios</div>
    <h2>¿Qué reparamos?</h2>
    <div className="catalog">
      <div className="service-view" aria-hidden="true">
        {services.map(({image}, i) => <img key={image} className={selected === i ? 'current' : ''}
          loading="lazy" src={imageUrl(image)} alt="" />)}
      </div>
      <div className="service-list">
        {services.map((service, i) => {
          const open = expanded && selected === i
          const minimum = Math.min(...service.prices.map(price => price.from ?? Infinity))
          return <div key={service.name} className="service">
            <h3><button aria-expanded={open} aria-controls={'details-' + i} onClick={e => choose(i, e.currentTarget)}>
              <span>{service.name}</span>
              <small>{!Number.isFinite(minimum) ? 'A consultar' : !open && <>Desde <b>{minimum} €</b></>}</small>
              <Plus />
            </button></h3>
            <div className="expand" id={'details-' + i} inert={!open} aria-hidden={!open}>
              <div>
                <img loading="lazy" src={imageUrl(service.image)} alt="" />
                <p>{service.description}</p>
                {service.prices.length > 0 && <ul className="rates">
                  {service.prices.map(({label, from}) => <li key={label}>
                    {label} {from === null ? 'según modelo' : <>desde <b>{from} €</b></>}
                  </li>)}
                </ul>}
                <button className="text-link" onClick={() => request(service)}>Pedir diagnóstico <ArrowUpRight size={17}/></button>
                {service.devices.some(device => device === 'Mando') &&
                  <a className="text-link" href="#drift"><Box size={17}/> Ver en 3D</a>}
              </div>
            </div>
          </div>
        })}
        <p className="note">Precios orientativos. Te confirmamos el importe tras el diagnóstico gratuito.</p>
      </div>
    </div>
  </section>
}

function Drift({ request }: { request: RequestDiagnosis }) {
  return <section className="drift" id="drift">
    <Joystick>
      <div className="drift-copy">
        <div className="eyebrow">Reparación de drift</div>
        <h2>¿Tu mando se<br/> mueve solo?</h2>
        <p>Si la cámara sigue girando al soltar el stick, puede ser drift. Prueba tu mando aquí y, si quieres, incluye el resultado en tu solicitud de diagnóstico.</p>
        <div className="drift-actions">
          <button className="btn primary" onClick={() => request('Mando')}>Reparar mi mando <ArrowUpRight size={19}/></button>
          <a className="text-link" href="#test-drift"><Gamepad2 size={20}/> Probar mi mando</a>
        </div>
      </div>
    </Joystick>
  </section>
}

function Process({ request }: { request: RequestDiagnosis }) {
  return <section className="wrap section" id="proceso">
    <div className="eyebrow">Cómo funciona</div>
    <h2>Así trabajamos<em>.</em></h2>
    <div className="steps">
      {steps.map(([name, text], i) => <div className="step" key={name}>
        <div className="step-head"><WorkshopArt index={i} /><span>0{i + 1}</span></div>
        <h3>{name}</h3>
        <p>{text}</p>
      </div>)}
    </div>
    <div className="guarantee" id="garantia">
      <WarrantyArt/>
      <div><h3>Garantía en todas las reparaciones</h3>
        <p>Si se repite la avería durante la garantía, la revisamos sin coste.</p>
      </div>
      <button className="btn secondary" onClick={() => request()}>Contactar <ArrowUpRight size={18}/></button>
    </div>
  </section>
}

function Faq() {
  const [open, setOpen] = useState<number | null>(null)
  function choose(i: number, button: HTMLButtonElement) {
    if (open !== null && open < i) keepHeadingVisible(button, 'answer-' + open)
    setOpen(open === i ? null : i)
  }
  return <section className="wrap section questions" id="faq">
    <div><h2>Preguntas<br/> frecuentes</h2></div>
    <div>{questions.map(([question, answer], i) => <div key={question} className="question">
      <h3><button aria-controls={'answer-' + i} aria-expanded={open === i} onClick={e => choose(i, e.currentTarget)}>
        {question}<Plus size={21}/></button></h3>
      <div className="expand" inert={open !== i} id={'answer-' + i}><div><p>{answer}</p></div></div>
    </div>)}</div>
  </section>
}

function App() {
  const [form, setForm] = useState<{ target?: Device | Service, problem?: string } | null>(null)
  const request: RequestDiagnosis = (target, problem) => setForm({target, problem})

  useEffect(() => {
    // React can mount after the browser has already looked for the fragment.
    const anchor = document.getElementById(location.hash.slice(1))
    if (anchor && !window.scrollY) anchor.scrollIntoView({behavior: 'instant'})

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible')
          observer.unobserve(entry.target)
        }
      })
    }, {rootMargin:'0px 0px -3% 0px'})
    document.querySelectorAll('.section, .step, .workshop-map').forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  return <>
    <a className="skip" href="#servicios">Ir a los servicios</a>
    <Header request={request} />
    <main>
      <Hero request={request} />
      <Services request={request} />
      <Drift request={request} />
      <div className="test-bench"><DriftTester request={request} /></div>
      <Process request={request} />
      <Faq />
      <section className="end">
        <div className="wrap">
          <h2>¿Le echamos un vistazo?</h2>
          <button className="btn" onClick={() => request()}>Pedir diagnóstico gratis <ArrowUpRight size={21}/></button>
        </div>
      </section>
      <WorkshopLocation />
    </main>
    <footer className="wrap"><Brand badge /><p>© {new Date().getFullYear()} SmartEgo Reparaciones</p>
      <SocialLinks/>
      <a className="circle" href="#inicio" aria-label="Volver arriba"><ArrowUp size={19}/></a>
    </footer>
    {form && <Diagnosis {...form} onClose={() => setForm(null)} />}
  </>
}

createRoot(document.getElementById('root')!).render(<App />)
