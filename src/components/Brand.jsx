import emblem from '../../koonhouse.jpg'

export function Brand({ href = '#home' }) {
  return <a href={href} className="brand" aria-label="The Koon House home">
    <span className="brand-emblem"><img src={emblem} width="998" height="998" alt="" /></span>
    <span>The Koon House</span>
  </a>
}

export function WhatsAppIcon({ size = 21 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
    <path fillRule="evenodd" d="M12.05 1.2a10.73 10.73 0 0 0-9.34 16.02L1.2 22.8l5.72-1.5A10.74 10.74 0 1 0 12.05 1.2Zm0 1.83a8.9 8.9 0 1 1-4.53 16.56l-.32-.19-3.39.9.91-3.31-.21-.34a8.9 8.9 0 0 1 7.54-13.62Z"/>
    <path d="M9.22 7.29c-.2-.46-.42-.46-.65-.46l-.57-.01c-.2 0-.55.08-.84.41-.3.32-1.12 1.1-1.12 2.67 0 1.58 1.14 3.1 1.3 3.32.16.21 2.24 3.44 5.42 4.68 2.6 1.03 3.16.82 3.73.76.57-.05 1.83-.75 2.09-1.48.26-.72.26-1.35.18-1.48-.07-.14-.28-.22-.6-.39-.32-.16-1.9-.94-2.19-1.04-.3-.11-.5-.16-.72.16-.21.32-.83 1.05-1.02 1.26-.19.21-.37.24-.69.08-.32-.16-1.36-.51-2.58-1.6a9.62 9.62 0 0 1-1.79-2.22c-.19-.32-.02-.49.14-.66.15-.15.33-.37.48-.56.16-.19.22-.32.32-.53.11-.22.06-.4-.02-.56-.08-.16-.69-1.68-.87-2.35Z" transform="scale(.94) translate(.4 .1)"/>
  </svg>
}

export function Sprig() {
  return <svg aria-hidden="true" viewBox="0 0 66 36" fill="currentColor" className="sprig">
    <path fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" d="M3 30Q32 29 59 6"/>
    <path d="M42 19C42 11 49 5 63 3 57 12 50 17 42 19ZM27 26C27 19 26 12 37 3c-1 12-4 17-10 23ZM16 29C8 24 8 18 7 12q11 5 9 17Zm14-4Q43 20 54 27q-13 5-24-2Zm-20 5q11-2 18 4-11 1-18-4Z"/>
  </svg>
}

export function SectionHeading({ children }) {
  return <h2 className="section-title"><Sprig />{children}<Sprig /></h2>
}
