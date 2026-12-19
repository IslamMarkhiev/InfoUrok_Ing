import { Link } from 'react-router-dom'
import { APP_NAME, APP_TAGLINE, NAV_LINKS } from '../../config/app'
import { Container } from './Container'

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="flex flex-col gap-4 py-8 text-sm text-ink-muted sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <span className="font-semibold text-ink">{APP_NAME}</span>
          <span>{APP_TAGLINE}</span>
        </div>
        <nav className="flex flex-wrap gap-4">
          {NAV_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="transition hover:text-brand-700">
              {link.label}
            </Link>
          ))}
        </nav>
      </Container>
    </footer>
  )
}
