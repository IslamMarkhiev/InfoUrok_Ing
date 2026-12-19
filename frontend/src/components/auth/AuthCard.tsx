import type { ReactNode } from 'react'
import { Container } from '../layout/Container'

interface AuthCardProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

/** Общий каркас страниц входа и регистрации (разделы 14-15 ТЗ) */
export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <Container className="flex justify-center py-12">
      <div className="w-full max-w-md rounded-card border border-line bg-surface p-6 shadow-soft sm:p-8">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">{title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <div className="mt-6 border-t border-line pt-4 text-sm text-ink-soft">{footer}</div>
      </div>
    </Container>
  )
}
