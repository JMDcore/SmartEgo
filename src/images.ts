// Let Vite fingerprint the assets for the site and embed them in the portable demo.
const images = import.meta.glob<string>('./images/*.webp', { eager: true, import: 'default' })

export function imageUrl(name: string) {
  return images['./images/' + name + '.webp']
}
