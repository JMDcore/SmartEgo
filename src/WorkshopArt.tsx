import { useId } from 'react'
import { BrandSymbol } from './Brand'

function Inspection() {
  const pad = useId()
  const lens = useId()
  return <>
    <g id={pad} transform="rotate(-13 77 57)">
      <path className="shade" d="M25 35l2-7q2-6 10-6h13l6 10m35-1 6-9h13q10 0 12 12"/>
      <path className="shade" d="M9 85Q8 70 21 41q5-10 18-10h70q13 0 18 12 11 23 10 42l-2 7q-8 15-24-2L97 76H50L33 94Q14 108 9 85Z"/>
      <path className="surface" d="M9 82q0-12 11-40 7-19 24-14l13 3h34l12-3q17-4 24 16 11 28 10 39-2 19-17 8L99 70H47L27 90Q9 103 9 82Z"/>
      <path className="fine" d="m18 68 8-20q5-12 17-11m50 0h13q10 0 15 13l7 18M47 70l8-5h32"/>
      <path d="M51 31l4 14q1 3 4 3h28q3 0 4-3l4-14M55 34h36"/>
      <path d="M32 43h6v5h5v6h-5v5h-6v-5h-5v-6h5z"/>
      <ellipse cx="54" cy="61" rx="8" ry="6"/>
      <ellipse className="shade" cx="54" cy="58.5" rx="6" ry="4.5"/>
      <ellipse cx="93" cy="61" rx="8" ry="6"/>
      <ellipse className="shade" cx="93" cy="58.5" rx="6" ry="4.5"/>
      <path className="fine" d="M65 53h15m-14 3h13m-11 3h9M16 82l4-6"/>
      <path d="M103 39a2.8 2.8 0 1 1 5.6 0 2.8 2.8 0 1 1-5.6 0m7 6a2.8 2.8 0 1 1 5.6 0 2.8 2.8 0 1 1-5.6 0m-14 0a2.8 2.8 0 1 1 5.6 0 2.8 2.8 0 1 1-5.6 0"/>
    </g>
    <clipPath id={lens}><circle cx="94" cy="57" r="20"/></clipPath>
    <g className="magnifier">
      <g transform="rotate(-14 94 57)">
        <path className="shade" d="m108 74 7-7 27 26a5 5 0 0 1-7 7z"/>
        <path d="m115 81 7-7m-5 9 7-7"/>
      </g>
      <circle className="surface" cx="94" cy="57" r="24"/>
      <g clipPath={`url(#${lens})`}>
        <g transform="translate(-47 -28.5) scale(1.5)">
          <use href={`#${pad}`} className="lens-image"/>
        </g>
      </g>
      <circle className="accent" cx="94" cy="57" r="20"/>
      <path className="fine" d="M81 49q3-5 9-6"/>
    </g>
  </>
}

function Estimate() {
  return <>
    <g transform="matrix(.96 .23 -.34 .89 42 3)">
      <rect x="3" y="12" width="79" height="90" rx="5" className="shade"/>
      <rect x="3" y="8" width="79" height="90" rx="5" className="surface"/>
      <path d="M10 15h65v76H10Z" fill="#222725"/>
      <path className="surface" d="M28 10h8a7 7 0 0 1 14 0h8v9q0 3-3 3H31q-3 0-3-3z"/>
      <circle className="fine" cx="43" cy="10" r="2.1"/>
      <path className="fine" d="M16 32h10v10H16zM16 50h10v10H16zM16 68h10v10H16z"/>
      <path d="M33 34h30m-30 18h25M33 70h18"/>
      <path className="fine" d="M33 40h20m-20 18h13M33 76h20"/>
      {[36,54,72].map(y => <path key={y} className="accent tick" pathLength="1" d={`M18 ${y}l4 4 7-10`}/>)}
    </g>
    <g transform="translate(126 30) rotate(37)">
      <path d="M-3 39v29l-2 5 2 9h6l2-9-2-5V39" className="surface"/>
      <path className="fine" d="M0 49v20m-3 5h6"/>
      <path className="shade" d="M-9 7q0-7 9-7t9 7v24l-3 6v4H-6v-4l-3-6z"/>
      <rect x="-8" y="39" width="16" height="5" rx="1" className="surface"/>
      <path className="accent" d="M-9 9H9M-4 15v14m8-14v14"/>
    </g>
  </>
}

function Delivery() {
  return <>
    <path d="M14 37 69 11l57 24-54 28z" fill="#070808"/>
    <g transform="translate(72 63) rotate(-27.41)">
      <path className="lid-right" d="M0 0H60.83L41.53 -24.9H-19.75Z" fill="#252a28"/>
    </g>
    <g transform="translate(14 37) rotate(-25.3)">
      <path className="lid-left" d="M0 0H60.84L81.39 23.45H20.67Z" fill="#252a28"/>
    </g>
    <path className="surface" d="m14 37 58 26v43L14 79Z"/>
    <path className="shade" d="m72 63 54-28v44l-54 27Z"/>
    <path className="fine" d="M19 48v27l14 7m43 16 15-7m-73-48 18 8m18 8 13 6m14-3 33-17"/>
    <g className="box-tape">
      <path className="accent tape" d="M36 47 91 20l12 5-55 27v14l-12-5Z"/>
      <path className="fine" d="m42 49 55-26m-55 28v8"/>
    </g>
    <g transform="matrix(.43 .19 0 .41 30 60)"><BrandSymbol/></g>
    <path d="M91 66v7m4-9v7m4-9v7m5-9v7m4-9v7" className="fine"/>
    <g className="delivered">
      <circle cx="121" cy="79" r="21" className="surface"/>
      <path d="m111 79 7 7 14-15" className="accent tick" strokeWidth="3" pathLength="1"/>
    </g>
  </>
}

const drawings = [Inspection, Estimate, Delivery]

export function WorkshopArt({index}: {index: number}) {
  const Drawing = drawings[index]
  return Drawing && <svg className="workshop-art" viewBox="0 0 156 112" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <Drawing/>
  </svg>
}

export function WarrantyArt() {
  return <svg viewBox="0 0 132 116" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <g transform="rotate(-9 66 58)">
      <path d="M70 10Q89 22 114 24v27q0 37-44 59-44-22-44-59V24Q51 22 70 10Z" fill="#343937"/>
      <path d="M64 6Q83 18 108 20v27q0 37-44 59-44-22-44-59V20Q45 18 64 6Z" fill="#101312"/>
      <path d="M64 15q16 9 36 12v20q0 31-36 50-36-19-36-50V27q20-3 36-12Z" stroke="#8d9994" strokeWidth="1.3"/>
      <path d="M64 21q14 8 30 11v15q0 26-30 43Z" fill="#16352b" stroke="none"/>
      <path d="m45 51 13 13 25-26" stroke="var(--green)" strokeWidth="4"/>
      <path d="M23 21l5 6m72 0 6-6M64 97v8" stroke="#8d9994" strokeWidth="1.3"/>
    </g>
  </svg>
}

// Miniaturas de las herramientas y documentos del taller.
export function DiagnosisIcon() {
  return <svg viewBox="0 0 42 42" aria-hidden="true">
    <g transform="rotate(-12 18 18)">
      <path d="M5 8h23v22H5zM10 4v4m6-4v4m6-4v4M10 30v4m6-4v4M1 13h4m-4 6h4m-4 6h4m23-12h4"/>
      <path className="engraving" d="M10 24V13h13M14 17h3"/>
    </g>
    <circle cx="25" cy="24" r="10" fill="#0d0e0e"/>
    <path d="m31 32 6 6a2 2 0 0 0 3-3l-7-6" fill="#252a28"/>
    <path className="accent" d="M19 24h3l2-4 2 8 2-4h3"/>
  </svg>
}

export function TimingIcon() {
  return <svg viewBox="0 0 42 42" aria-hidden="true">
    <circle cx="22" cy="23" r="15.5"/>
    <path d="M19 7V3h6v4M17 3h10m6 8 3-3m-2-2 4 4M2 14h5m-6 6h3m-3 6h3"/>
    <path className="engraving" d="M22 11v2m12 10h-2M22 35v-2m-12-10h2"/>
    <path className="accent" d="M22 15v8l7 3"/><circle className="accent" cx="22" cy="23" r="1"/>
  </svg>
}

export function GuaranteeIcon() {
  return <svg viewBox="0 0 42 42" aria-hidden="true">
    <g transform="rotate(-9 21 21)">
      <path d="M21 2q7 5 16 6v10q0 13-16 22Q5 31 5 18V8q9-1 16-6Z"/>
      <path className="engraving" d="M21 7q5 3 12 4v7q0 10-12 17Q9 28 9 18v-7q7-1 12-4Z"/>
      <path className="accent" d="m15 19 4 4 8-8"/>
    </g>
  </svg>
}

export function DeliveryIcon() {
  return <svg viewBox="0 0 42 42" aria-hidden="true">
    <path d="M5 11 22 4l16 7v20l-16 8-17-8Zm0 0 17 8 16-8M22 19v20"/>
    <path className="accent" d="m12 14 17-7 4 2-17 7v6l-4-2Z"/>
    <g transform="matrix(.16 -.075 0 .16 26 25)"><BrandSymbol/></g>
  </svg>
}
