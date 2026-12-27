import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'

type Directory = typeof import('spain-postal-codes')

export function LocationFields() {
  const [directory, setDirectory] = useState<Directory | null>()
  const [code, setCode] = useState('')
  const [town, setTown] = useState<string | null>(null)
  const [manual, setManual] = useState(false)
  const complete = /^[0-9]{5}$/.test(code)

  // The same local file serves every code. No address is sent to a lookup service.
  useEffect(() => {
    import('spain-postal-codes').then(setDirectory).catch(() => setDirectory(null))
  }, [])

  const places = complete && directory ? directory.lookup(code) : []
  const shared = places.length > 1
  const suggested = places.length === 1 ? places[0].nombre : ''
  const value = town ?? suggested
  let notice = ''
  if (directory === null) notice = 'Callejero no disponible. Escribe tu localidad.'
  else if (complete && directory && !places.length) notice = 'Código no encontrado. Escribe tu localidad.'

  let announcement = ''
  if (!complete) announcement = 'El código postal completa la localidad.'
  else if (!directory) announcement = 'Buscando la localidad…'
  else if (shared && !manual) announcement = 'Varias localidades posibles.'
  else if (suggested && town === null) announcement = `Localidad sugerida, ${suggested}.`

  return <div className="location-fields wide">
    <label>Código postal
      <input name="postalCode" type="text" inputMode="numeric" autoComplete="postal-code"
        pattern="[0-9]{5}" maxLength={5} title="Introduce cinco cifras o deja el campo vacío."
        placeholder="Opcional" value={code} aria-describedby="postal-status"
        onChange={e => {
          setCode(e.target.value)
          setTown(null)
          setManual(false)
        }} />
    </label>
    <div className="town-field">
      <div className="town-heading">
        <label htmlFor="town">Localidad</label>
        {shared && <button type="button" onClick={() => {
          setManual(!manual)
          setTown(null)
        }}>{manual ? 'Ver lista' : 'Escribir a mano'}</button>}
      </div>
      {shared && !manual
        ? <span className="select-field">
            <select id="town" name="town" required value={value} onChange={e => setTown(e.target.value)}>
              <option value="" disabled>Elige una</option>
              {places.map(place => <option key={place.id} value={place.nombre}>{place.nombre}</option>)}
            </select>
            <ChevronDown size={18} aria-hidden="true" />
          </span>
        : <input id="town" name="town" autoComplete="address-level2" required maxLength={70} autoFocus={shared && manual}
            pattern=".*\S.*" value={value} onChange={e => {
              setTown(e.target.value)
              setManual(true)
            }} />}
    </div>
    <div id="postal-status" role="status" aria-atomic="true" className={notice ? 'postal-notice' : 'sr'}>
      {notice || announcement}
    </div>
  </div>
}
