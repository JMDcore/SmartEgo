import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronDown, Copy, Mail, MapPin, MessageCircle, Monitor, Package, X } from 'lucide-react'
import { computers, services, type Device, type Service } from './content'
import contacto from './contacto.json'
import { LocationFields } from './LocationFields'

const phone = (import.meta.env.VITE_WORKSHOP_WHATSAPP?.trim() || contacto.whatsapp).replace(/\D/g, '')
const email = import.meta.env.VITE_WORKSHOP_EMAIL?.trim() || contacto.email
const recipientHint = phone && email ? 'Confirma el envío en la aplicación que elijas.'
  : !phone && !email ? 'En la aplicación que elijas, añade el contacto de SmartEgo y confirma el envío.'
  : phone ? 'Si eliges correo electrónico, añade la dirección de SmartEgo antes de enviar.'
  : 'Si eliges WhatsApp, selecciona el contacto de SmartEgo antes de enviar.'

function canAssistRemotely(device: string) {
  return computers.some(name => name === device)
}

const methods = [
  {label: 'En el taller', icon: MapPin},
  {label: 'Envío postal', icon: Package},
  {label: 'En remoto', icon: Monitor},
] as const

function formatRequest(data: FormData) {
  const field = (name: string) => String(data.get(name) ?? '').trim()
  const name = field('name')
  const device = field('device')
  const delivery = field('delivery')
  const remote = delivery === 'En remoto'

  function body(bold: (label: string) => string) {
    return [
      '¡Hola, SmartEgo! Me gustaría pedir un diagnóstico gratuito.',
      '',
      bold('Dispositivo:') + ' ' + device,
      remote ? bold('Modalidad:') + ' Asistencia remota' : bold('Entrega:') + ' ' + delivery,
      '',
      bold('Descripción de la avería'),
      field('problem'),
      '',
      bold('Nombre:') + ' ' + name,
      bold('Teléfono:') + ' ' + field('tel'),
      bold('Localidad:') + ' ' + field('town'),
      '',
      '¡Gracias!',
    ].join('\n')
  }

  return {
    subject: ['Solicitud de diagnóstico', device, name].join(' · '),
    text: body(label => label),
    whatsapp: body(label => '*' + label + '*'),
  }
}

export function Diagnosis({ target, problem, onClose }: { target?: Device | Service, problem?: string, onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const family = typeof target === 'object' ? target : undefined
  const groups = family ? [family, ...services.filter(group => group !== family)] : services
  const [device, setDevice] = useState<string>(typeof target === 'string' ? target :
    family?.devices.length === 1 ? family.devices[0] : '')
  const [delivery, setDelivery] = useState<typeof methods[number]['label']>('En el taller')
  const [message, setMessage] = useState<ReturnType<typeof formatRequest> | null>(null)
  const [copied, setCopied] = useState(false)
  const summary = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const element = dialog.current!
    element.showModal()
    return () => { if (element.open) element.close() }
  }, [])

  async function dismiss() {
    const element = dialog.current!
    if (element.classList.contains('closing')) return
    element.classList.add('closing')
    // Keep the native focus trap until the exit motion completes. With reduced
    // motion there are no transitions to await.
    await Promise.allSettled(element.getAnimations().map(animation => animation.finished))
    element.close()
    onClose()
  }

  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setCopied(false)
    setMessage(formatRequest(new FormData(e.currentTarget)))
    dialog.current!.scrollTop = 0
  }

  async function copy() {
    if (!message) return
    try {
      await navigator.clipboard.writeText(message.text)
      setCopied(true)
    } catch {
      summary.current?.select()
    }
  }

  return <dialog ref={dialog} onCancel={e => { e.preventDefault(); dismiss() }} aria-labelledby="modal-title"
    onClick={e => { if (e.target === dialog.current) dismiss() }}>
    <div className="dialog-content">
      <button className="close" onClick={dismiss} aria-label="Cerrar formulario"><X size={21}/></button>
      <div className="eyebrow">Diagnóstico gratuito</div>
      <h2 id="modal-title" aria-live="polite">{message ? 'Revisa tu solicitud' : 'Cuéntanos qué falla'}</h2>
      <form hidden={!!message} onSubmit={prepare}>
        <label>Nombre<input name="name" autoComplete="name" required maxLength={70} pattern=".*\S.*" /></label>
        <label>Teléfono<input type="tel" name="tel" autoComplete="tel" pattern="\+?(?: *[0-9]){7,15} *" maxLength={24} title="Usa entre 7 y 15 cifras, con espacios y prefijo opcionales." required /></label>
        <LocationFields />
        <label className="wide">Dispositivo
          <span className="select-field">
            <select name="device" value={device} required onChange={e => {
              const next = e.target.value
              setDevice(next)
              if (!canAssistRemotely(next) && delivery === 'En remoto') setDelivery('En el taller')
            }}>
              <option value="" disabled>{family ? family.name + ' · Elige uno' : 'Elige uno'}</option>
              {groups.map(group => <optgroup label={group.name} key={group.name}>
                {group.devices.map(name => <option key={name}>{name}</option>)}
              </optgroup>)}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </span>
        </label>
        <label className="wide">¿Qué le pasa?<textarea name="problem" defaultValue={problem} placeholder="Indica el modelo y describe el problema" maxLength={700} rows={3}
          onChange={e => e.currentTarget.setCustomValidity(e.target.value.trim() ? '' : 'Describe la avería.')} required /></label>
        <fieldset className="wide">
          <legend>¿Cómo quieres que lo revisemos?</legend>
          <div className="method">
            {methods.map(({label, icon: Icon}) => (label !== 'En remoto' || canAssistRemotely(device)) &&
              <label key={label}>
                <input type="radio" name="delivery" value={label} checked={delivery === label} onChange={() => setDelivery(label)} />
                <Icon size={17}/> {label}
              </label>)}
          </div>
          {delivery === 'Envío postal' && <p>Antes de enviarlo, espera a que el taller te confirme la dirección y los detalles del envío.</p>}
        </fieldset>
        <button type="submit" className="btn primary wide">Preparar solicitud <ArrowRight size={18}/></button>
        <p className="wide">Revisa el mensaje y elige si enviarlo por WhatsApp o correo electrónico.</p>
      </form>
      {message && <div className="summary">
        <textarea readOnly aria-label="Resumen de la solicitud" rows={15} ref={summary} value={message.text}/>
        <h3 id="channel-heading">¿Cómo quieres enviarla?</h3>
        <div className="channels" role="group" aria-labelledby="channel-heading">
          <a className="btn secondary" target="_blank" rel="noopener noreferrer" href={'https://wa.me/' + phone + '?text=' + encodeURIComponent(message.whatsapp)}>
            <MessageCircle size={20}/> WhatsApp <ArrowUpRight size={17}/>
          </a>
          <a className="btn secondary" href={'mailto:' + encodeURIComponent(email).replace('%40','@') +
            '?subject=' + encodeURIComponent(message.subject) +
            '&body=' + encodeURIComponent(message.text.replace(/\n/g, '\r\n'))}>
            <Mail size={20}/> Correo electrónico <ArrowUpRight size={17}/>
          </a>
        </div>
        <p>{recipientHint}</p>
        <div className="summary-tools"><button onClick={() => setMessage(null)}>Editar datos</button>
          <button className="text-link" onClick={copy} aria-live="polite">
            {copied ? <><Check size={17}/> Copiado</> : <><Copy size={17}/> Copiar mensaje</>}
          </button>
        </div>
      </div>}
    </div>
  </dialog>
}
