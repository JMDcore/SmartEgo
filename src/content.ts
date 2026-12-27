import { DeliveryIcon, DiagnosisIcon, GuaranteeIcon, TimingIcon } from './WorkshopArt'

export const nav = [
  ['inicio', 'Inicio'], ['servicios', 'Servicios'], ['drift', 'Mandos'], ['test-drift', 'Test de drift'], ['proceso', 'Cómo funciona'],
  ['garantia', 'Garantía'], ['faq', 'Dudas'],
]

export const benefits = [
  { icon: DiagnosisIcon, title: 'Diagnóstico gratis', body: 'Sin compromiso' },
  { icon: TimingIcon, title: '24–48 h', body: 'Tiempo medio de reparación' },
  { icon: GuaranteeIcon, title: 'Garantía', body: 'En todas las reparaciones' },
  { icon: DeliveryIcon, title: 'Taller o envío postal', body: 'Tú eliges cómo entregarlo' },
]

export const computers = ['PC de sobremesa', 'Portátil', 'Mac', 'MacBook'] as const
// El catálogo sigue la lista del taller. Las tarifas del borrador son orientativas.
export const services = [
  {
    name: 'Smartphones y iPhone', image: 'pantalla', devices: ['Móvil', 'iPhone'],
    description: 'Cambios de pantalla y batería, problemas de carga, cámaras y reparación de placas base.',
    prices: [{label: 'iPhone', from: 35}, {label: 'Otros móviles', from: null}],
  },
  {
    name: 'PC, portátiles y Mac', image: 'pc', devices: computers,
    description: 'Mantenimiento, software, cambios de batería y pantalla, clonación y restauración de discos, mejoras y asistencia remota.',
    prices: [{label: 'Portátiles y MacBook', from: 35}, {label: 'Sobremesa', from: 40}],
  },
  {
    name: 'Consolas y mandos', image: 'consola', devices: ['Consola', 'Mando'],
    description: 'Puertos HDMI y de carga, cambio de ventilador interno, drift del joystick, fallos al pulsar los botones, mods y mejoras.',
    prices: [{label: 'Mandos', from: 20}, {label: 'Consolas', from: 30}],
  },
  {
    name: 'Electrónica general', image: 'ventilador', devices: ['Electrónica general'],
    description: 'Soldadura, reparación de fuentes de alimentación, fusibles y componentes SMD.',
    prices: [],
  },
] as const

export type Service = typeof services[number]
export type Device = Service['devices'][number]
export type RequestDiagnosis = (target?: Device | Service, problem?: string) => void

type Spot = { x: number, y: number, title: string, model?: boolean }
export type Slide = { image: string, label: string, alt: string, device: Device, spots: Spot[] }
export const slides: Slide[] = [
  {
    image: 'mando', label: 'Mandos', device: 'Mando', alt: 'Detalle de los sticks y botones de un mando DualSense blanco',
    spots: [
      { x: 47.2, y: 55.2, title: 'Drift del joystick', model: true },
      { x: 74.5, y: 40.5, title: 'Puerto de carga' },
      { x: 81.5, y: 61, title: 'Fallos de pulsación' },
    ],
  },
  {
    image: 'iphone', label: 'Móviles', device: 'Móvil', alt: 'Teléfono en la mano con el cristal de la pantalla roto',
    spots: [
      { x: 47, y: 37, title: 'Cambio de pantalla' },
      { x: 51, y: 54, title: 'Cambio de batería' },
      { x: 59, y: 75.5, title: 'Problemas de carga' },
    ],
  },
  {
    image: 'portatil', label: 'Portátiles', device: 'Portátil', alt: 'Interior de un portátil abierto con su ventilador y batería junto a un pincel de limpieza',
    spots: [
      { x: 47.3, y: 34.5, title: 'Mantenimiento' },
      { x: 43.8, y: 76, title: 'Cambio de batería' },
      { x: 54.3, y: 58.6, title: 'Mejoras' },
    ],
  },
]

export const steps = [
  ['Cuéntanos qué falla', 'Indica el dispositivo y la avería. Revisa la solicitud y envíanosla por WhatsApp o correo electrónico.'],
  ['Te damos un presupuesto', 'Revisamos el equipo gratis y te explicamos qué le pasa. Solo empezamos cuando aceptas el presupuesto cerrado.'],
  ['Recupera tu equipo', 'Te devolvemos tu equipo reparado y con garantía.'],
]

export const questions = [
  ['¿Cuánto cuesta el diagnóstico?', 'Es gratis y sin compromiso. Tras revisar tu equipo te damos un precio cerrado. Tú decides si quieres seguir adelante.'],
  ['¿Cuánto tardáis en reparar?', 'El tiempo medio es de 24 a 48 horas. Puede variar según el fallo y la disponibilidad de piezas. Te confirmamos el plazo con el presupuesto.'],
  ['¿Cómo os envío mi dispositivo?', 'Elige «Envío postal» en la solicitud. Acordaremos contigo la dirección y los detalles del envío. Protege bien el equipo e incluye tu nombre y teléfono dentro del paquete.'],
  ['¿Cómo pido una revisión por drift?', 'Elige «Mando» en el formulario e indica el modelo y qué le pasa. Si haces el test de drift, pulsa «Pedir revisión» para incluir el resultado en tu solicitud.'],
  ['¿Qué pasa si vuelve a fallar?', 'Si se repite la misma avería durante la garantía, avísanos y la revisaremos sin coste.'],
]
