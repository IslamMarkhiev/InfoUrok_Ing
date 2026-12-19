import {
  Archive,
  AudioLines,
  FileSpreadsheet,
  FileText,
  Film,
  Image as ImageIcon,
  Presentation,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { SoftTone } from '../../data/catalog'
import { cn } from '../../lib/cn'

interface FileTypeStyle {
  icon: LucideIcon
  tone: SoftTone
}

const EXTENSION_STYLES: Record<string, FileTypeStyle> = {
  '.pdf': { icon: FileText, tone: 'rose' },
  '.doc': { icon: FileText, tone: 'brand' },
  '.docx': { icon: FileText, tone: 'brand' },
  '.rtf': { icon: FileText, tone: 'brand' },
  '.txt': { icon: FileText, tone: 'slate' },
  '.xls': { icon: FileSpreadsheet, tone: 'emerald' },
  '.xlsx': { icon: FileSpreadsheet, tone: 'emerald' },
  '.csv': { icon: FileSpreadsheet, tone: 'emerald' },
  '.ppt': { icon: Presentation, tone: 'amber' },
  '.pptx': { icon: Presentation, tone: 'amber' },
  '.zip': { icon: Archive, tone: 'violet' },
  '.rar': { icon: Archive, tone: 'violet' },
  '.7z': { icon: Archive, tone: 'violet' },
  '.jpg': { icon: ImageIcon, tone: 'sky' },
  '.jpeg': { icon: ImageIcon, tone: 'sky' },
  '.png': { icon: ImageIcon, tone: 'sky' },
  '.webp': { icon: ImageIcon, tone: 'sky' },
  '.gif': { icon: ImageIcon, tone: 'sky' },
  '.mp3': { icon: AudioLines, tone: 'teal' },
  '.wav': { icon: AudioLines, tone: 'teal' },
  '.ogg': { icon: AudioLines, tone: 'teal' },
  '.mp4': { icon: Film, tone: 'rose' },
  '.webm': { icon: Film, tone: 'rose' },
  '.mov': { icon: Film, tone: 'rose' },
}

const TONE_CLASSES: Record<SoftTone, string> = {
  brand: 'bg-brand-50 text-brand-700',
  sky: 'bg-sky-50 text-sky-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  violet: 'bg-violet-50 text-violet-700',
  rose: 'bg-rose-50 text-rose-700',
  teal: 'bg-teal-50 text-teal-700',
  slate: 'bg-slate-100 text-slate-700',
}

interface FileTypeIconProps {
  extension: string
  className?: string
}

/** Небольшая иконка формата файла (раздел 37 второго плана) */
export function FileTypeIcon({ extension, className }: FileTypeIconProps) {
  const style = EXTENSION_STYLES[extension.toLowerCase()] ?? { icon: FileText, tone: 'slate' as const }
  const Icon = style.icon

  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-lg',
        TONE_CLASSES[style.tone],
        className,
      )}
    >
      <Icon className="size-4.5" aria-hidden="true" />
    </span>
  )
}
