import { AiAssistant } from '../components/ai/AiAssistant'
import { Container } from '../components/layout/Container'

/** Страница ИИ-помощника (раздел 13 ТЗ). Реальных запросов к ИИ нет. */
export function AiAssistantPage() {
  return (
    <Container className="py-10">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-ink">AI Assistant</h1>
        <p className="text-sm text-ink-muted">
          Помощник для подготовки материалов. Интерфейс работает в демонстрационном режиме.
        </p>
      </div>

      <AiAssistant className="mt-6" />
    </Container>
  )
}
