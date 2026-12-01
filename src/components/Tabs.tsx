import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'

export interface TabItem<T extends string> {
  id: T
  label: string
}

interface TabsProps<T extends string> {
  label: string
  items: TabItem<T>[]
  selected: T
  onSelect: (id: T) => void
  children: ReactNode
  panelClassName?: string
  /**
   * Put the panel itself in the Tab order. Only needed when the panel has no
   * focusable content of its own, so keyboard users can still reach it
   */
  panelFocusable?: boolean
}

/**
 * Tabs following the WAI-ARIA Authoring Practices pattern: only the selected
 * tab is in the Tab order, arrow keys (and Home/End) move between tabs and
 * select them, and the panel is labelled by its tab
 */
export const Tabs = <T extends string>({
  label,
  items,
  selected,
  onSelect,
  children,
  panelClassName = '',
  panelFocusable = true
}: TabsProps<T>) => {
  const baseId = useId()
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([])
  const tabId = (id: T) => `${baseId}-tab-${id}`
  const panelId = `${baseId}-panel`

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const last = items.length - 1
    const next =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null
    if (next === null) return
    event.preventDefault()
    onSelect(items[next]!.id)
    tabRefs.current[next]?.focus()
  }

  return (
    <>
      <div
        role='tablist'
        aria-label={label}
        className='inline-flex rounded-md border border-default p-0.5'
      >
        {items.map((item, index) => {
          const isSelected = item.id === selected
          return (
            <button
              key={item.id}
              ref={(el) => {
                tabRefs.current[index] = el
              }}
              type='button'
              role='tab'
              id={tabId(item.id)}
              aria-selected={isSelected}
              aria-controls={panelId}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelect(item.id)}
              onKeyDown={(e) => onKeyDown(e, index)}
              className={`rounded-sm px-4 py-1.5 text-label font-medium transition-colors ${
                isSelected
                  ? 'bg-bg-elevated text-text-primary'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>
      <div
        role='tabpanel'
        id={panelId}
        aria-labelledby={tabId(selected)}
        tabIndex={panelFocusable ? 0 : undefined}
        className={`rounded-sm ${panelClassName}`}
      >
        {children}
      </div>
    </>
  )
}
