import {
  ClipboardCheck,
  ClipboardList,
  FileText,
  Lightbulb,
  ListChecks,
  NotebookPen,
  Presentation,
  ScrollText,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/** Поля формы сценария. Набор задаётся данными — новые сценарии не требуют нового кода. */
export interface AiScenarioField {
  name: string
  label: string
  type: 'text' | 'number' | 'textarea'
  placeholder?: string
  required?: boolean
}

export interface AiScenario {
  id: string
  /** Подпись на кнопке-сценарии */
  label: string
  icon: LucideIcon
  fields: AiScenarioField[]
}

const notesField: AiScenarioField = {
  name: 'notes',
  label: 'Дополнительные пожелания',
  type: 'textarea',
  placeholder: 'Стиль, акценты, примеры, что важно учесть',
}

const gradeField: AiScenarioField = {
  name: 'grade',
  label: 'Класс',
  type: 'text',
  placeholder: 'Например: 8 класс',
}

/** Сценарии ИИ-помощника (раздел 13 ТЗ) */
export const AI_SCENARIOS: AiScenario[] = [
  {
    id: 'presentation',
    label: 'Создать презентацию',
    icon: Presentation,
    fields: [
      {
        name: 'topic',
        label: 'Тема',
        type: 'text',
        placeholder: 'Например: Квадратные уравнения',
        required: true,
      },
      gradeField,
      { name: 'slides', label: 'Количество слайдов', type: 'number', placeholder: '12' },
      notesField,
    ],
  },
  {
    id: 'lesson-plan',
    label: 'Составить план урока',
    icon: ClipboardList,
    fields: [
      {
        name: 'topic',
        label: 'Тема',
        type: 'text',
        placeholder: 'Например: Строение клетки',
        required: true,
      },
      gradeField,
      { name: 'duration', label: 'Длительность урока', type: 'text', placeholder: '45 минут' },
      notesField,
    ],
  },
  {
    id: 'worksheet',
    label: 'Создать рабочий лист',
    icon: ScrollText,
    fields: [
      { name: 'topic', label: 'Тема', type: 'text', required: true },
      gradeField,
      { name: 'tasks', label: 'Количество заданий', type: 'number', placeholder: '10' },
      notesField,
    ],
  },
  {
    id: 'test',
    label: 'Подготовить тест',
    icon: ClipboardCheck,
    fields: [
      { name: 'topic', label: 'Тема', type: 'text', required: true },
      gradeField,
      { name: 'questions', label: 'Количество вопросов', type: 'number', placeholder: '20' },
      notesField,
    ],
  },
  {
    id: 'summary',
    label: 'Создать конспект',
    icon: NotebookPen,
    fields: [
      { name: 'topic', label: 'Тема', type: 'text', required: true },
      gradeField,
      notesField,
    ],
  },
  {
    id: 'explain',
    label: 'Объяснить сложную тему',
    icon: Lightbulb,
    fields: [
      { name: 'topic', label: 'Тема', type: 'text', required: true },
      gradeField,
      {
        name: 'difficulty',
        label: 'Что вызывает сложность',
        type: 'textarea',
        placeholder: 'Какие моменты нужно объяснить подробнее',
      },
    ],
  },
  {
    id: 'tasks',
    label: 'Создать задания',
    icon: ListChecks,
    fields: [
      { name: 'topic', label: 'Тема', type: 'text', required: true },
      gradeField,
      { name: 'count', label: 'Количество заданий', type: 'number', placeholder: '8' },
      notesField,
    ],
  },
  {
    id: 'control',
    label: 'Создать контрольную работу',
    icon: FileText,
    fields: [
      { name: 'topic', label: 'Тема', type: 'text', required: true },
      gradeField,
      { name: 'variants', label: 'Количество вариантов', type: 'number', placeholder: '2' },
      notesField,
    ],
  },
]
