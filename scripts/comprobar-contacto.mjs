import { loadEnv } from 'vite'

// Lee la misma configuración que la compilación, sin mostrar los destinatarios.
const env = loadEnv('production', process.cwd(), 'VITE_WORKSHOP_')
const phone = (env.VITE_WORKSHOP_WHATSAPP || '').trim()
const email = (env.VITE_WORKSHOP_EMAIL || '').trim()

if (!/^[1-9]\d{6,14}$/.test(phone)) {
  console.error('Revisa VITE_WORKSHOP_WHATSAPP en .env.local. Usa el prefijo internacional y solo dígitos.')
  process.exitCode = 1
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error('Revisa VITE_WORKSHOP_EMAIL en .env.local. Escribe la dirección de correo del taller.')
  process.exitCode = 1
}
if (!process.exitCode) {
  console.log('Formato de contacto válido. Confirma los dos destinatarios en la vista previa de la web.')
}
