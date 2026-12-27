import { loadEnv } from 'vite'
import contacto from '../src/contacto.json' with { type: 'json' }

// Lee la misma configuración que la compilación, sin mostrar los destinatarios.
const env = loadEnv('production', process.cwd(), 'VITE_WORKSHOP_')
const phone = env.VITE_WORKSHOP_WHATSAPP?.trim() || contacto.whatsapp
const email = env.VITE_WORKSHOP_EMAIL?.trim() || contacto.email

if (!/^[1-9]\d{6,14}$/.test(phone)) {
  console.error('Revisa el WhatsApp en src/contacto.json o VITE_WORKSHOP_WHATSAPP. Usa el prefijo internacional y solo dígitos.')
  process.exitCode = 1
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Revisa el correo en src/contacto.json o VITE_WORKSHOP_EMAIL. Escribe la dirección del taller.')
  process.exitCode = 1
}
if (!process.exitCode) {
  console.log('Formato de contacto válido. Confirma los dos destinatarios en la vista previa de la web.')
}
