import logo from '../Info-Reference/Logo/logo1.jpeg'
import { BrandMark } from './BrandMark'
import seal from '../Info-Reference/Logo/logo2.jpeg'
import './brand.css'

// Encuadre del símbolo de las tarjetas, sin las letras que lleva debajo.
export function BrandSymbol() {
  return <svg className="brand-symbol" viewBox="295 112 950 940" width="56" height="56" overflow="hidden" aria-hidden="true">
    <image href={logo} width="1536" height="1536"/>
  </svg>
}

export function Brand({intro = false, badge = false}: {intro?: boolean, badge?: boolean}) {
  return (
    <a className={intro ? 'brand intro' : 'brand'} href="#inicio" aria-label="SmartEgo Reparaciones, inicio">
      {badge ? <img src={seal} alt="" width="1254" height="1254" /> : <span className="brand-lockup">
        <BrandMark/>
        <span className="brand-name" aria-hidden="true">
          <span>SMARTEGO</span>
          <small>REPARACIONES</small>
        </span>
      </span>}
    </a>
  )
}
