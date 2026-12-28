import { ArrowUpRight, MapPin } from 'lucide-react'
import { ubicacion } from './contacto.json'
import streetMap from './images/los-llanos.svg'
import symbol from './icons/favicon.png'
import './workshop-location.css'

const { zona, localidad, latitud, longitud } = ubicacion
const mapsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${latitud},${longitud}`)

// Proyección local del plano de 1000 × 440, a 1,23 unidades por metro.
const pinX = 500 + (longitud - (-17.91572)) * 97510 * 1.23
const pinY = 220 - (latitud - 28.65992) * 110840 * 1.23
const avenue = 'M-82 164.6 148.6 202.3 291.5 225.6 363.4 236 397.8 241.5 479.1 255.3 518.4 261.9 584.4 271.9 663.2 284.7 698 290.1'

function MapArtwork() {
  return <span className="map-art" aria-hidden="true">
    <img src={streetMap} width="1000" height="440" loading="lazy" decoding="async" alt="" />
    <svg viewBox="0 0 1000 440">
      <g className="map-avenue" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={avenue} stroke="#0c201a" strokeWidth="10" />
        <path d={avenue} stroke="#145e3d" strokeWidth="8.5" />
        <path d={avenue} stroke="#2fcc76" strokeWidth="4.5" />
      </g>
      <text transform="translate(366.9 139.6) rotate(-81)" fontSize="12.6">C. Ramón Pol</text>
      <text className="map-fleming" transform="translate(704 270) rotate(-82)" fontSize="13.2">Av. Doctor Fleming</text>
      <text className="map-tanausu" transform="translate(548 355) rotate(2)" fontSize="13">Av. Tanausú</text>
      <text className="map-label" transform="translate(468.8 252.7) rotate(9.4)" y="23">Av. Enrique Mederos</text>
      <g className="map-point" transform={`translate(${pinX} ${pinY})`} fill="var(--green)">
        <circle r="50" fillOpacity=".08" stroke="var(--green)" strokeOpacity=".44" />
        <circle r="14" fillOpacity=".24" />
        <circle r="6" stroke="#09251b" strokeWidth="2" />
        <g className="map-pin">
          <path d="M0 -8 C-6 -19 -32 -28 -32 -50 A32 32 0 0 1 32 -50 C32 -28 6 -19 0 -8Z" stroke="#071310" strokeWidth="2" />
          <circle cy="-50" r="28" fill="#080d0c" />
          <image x="-21" y="-71" width="42" height="42" href={symbol} />
        </g>
      </g>
    </svg>
  </span>
}

export function WorkshopLocation() {
  return <section id="ubicacion" aria-labelledby="location-title">
    <div className="wrap">
      <div className="workshop-address">
        <div className="eyebrow">Ubicación aproximada</div>
        <h2 id="location-title">Dónde estamos<em>.</em></h2>
        <address>{zona}<br /><span>{localidad}</span></address>
        <a className="btn secondary to-maps" target="_blank" rel="noopener noreferrer" href={mapsUrl}>
          <MapPin size={20} />Ver en Google Maps<ArrowUpRight size={17} />
        </a>
      </div>
      <div className="workshop-map">
        <a className="map-drawing" aria-label="Abrir la ubicación aproximada de SmartEgo en Google Maps"
          target="_blank" rel="noopener noreferrer" href={mapsUrl}>
          <MapArtwork />
        </a>
        <a className="map-credits" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">
          © OpenStreetMap contributors
        </a>
      </div>
    </div>
  </section>
}
