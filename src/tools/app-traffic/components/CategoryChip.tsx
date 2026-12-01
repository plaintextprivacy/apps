import { CATEGORIES, type CategoryId, type Level } from '../data/categories'

export const LEVEL_TEXT: Record<Level, string> = {
  critical: 'text-risk-critical',
  high: 'text-risk-high',
  medium: 'text-risk-medium',
  low: 'text-risk-low',
  neutral: 'text-text-secondary'
}

const LEVEL_CHIP: Record<Level, string> = {
  critical: 'text-risk-critical border-risk-critical bg-[var(--color-risk-critical-bg)]',
  high: 'text-risk-high border-risk-high bg-[var(--color-risk-high-bg)]',
  medium: 'text-risk-medium border-risk-medium bg-[var(--color-risk-medium-bg)]',
  low: 'text-risk-low border-risk-low bg-[var(--color-risk-low-bg)]',
  neutral: 'text-text-secondary border-default bg-bg-tertiary'
}

export const levelChipClass = (level: Level): string => LEVEL_CHIP[level]

export const CategoryChip = ({ id }: { id: CategoryId }) => {
  const category = CATEGORIES[id]
  return (
    <span
      title={category.description}
      className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-caption font-medium ${LEVEL_CHIP[category.level]}`}
    >
      {category.label}
    </span>
  )
}
