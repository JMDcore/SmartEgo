const profiles = [
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/SmartEgoReparaciones',
    icon: <path d="M22.8 12a10.8 10.8 0 1 0-12.5 10.67v-7.55H7.55V12h2.75V9.62c0-2.7 1.61-4.2 4.08-4.2 1.18 0 2.42.21 2.42.21v2.66h-1.36c-1.34 0-1.75.83-1.75 1.68V12h2.99l-.48 3.12h-2.51v7.55A10.8 10.8 0 0 0 22.8 12Z"/>,
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/smartegoreparaciones/',
    icon: <>
      <g fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="2.5" y="2.5" width="19" height="19" rx="5.6"/>
        <circle cx="12" cy="12" r="4.6"/>
      </g>
      <circle cx="17.8" cy="6.3" r="1.25"/>
    </>,
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@smartegoreparaciones',
    icon: <path d="M13.2 1.5h3.65a5.78 5.78 0 0 0 5.62 5.68v3.7a9.47 9.47 0 0 1-5.62-1.9v7.1a6.95 6.95 0 1 1-6.94-6.94c.38 0 .76.03 1.12.09v3.82a3.25 3.25 0 1 0 2.17 3.06Z"/>,
  },
]

export function SocialLinks() {
  return <ul className="socials" aria-label="Redes sociales">
    {profiles.map(({name, href, icon}) => <li key={name}>
      <a href={href} target="_blank" rel="noopener noreferrer">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">{icon}</svg>
        {name}
      </a>
    </li>)}
  </ul>
}
