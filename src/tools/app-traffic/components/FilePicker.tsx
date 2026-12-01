import { useRef, useState, type DragEvent } from 'react'
import { FileUp, FlaskConical } from 'lucide-react'

interface FilePickerProps {
  onFile: (file: File) => void
  onSample: () => void
  disabled: boolean
}

export const FilePicker = ({ onFile, onSample, disabled }: FilePickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  const pick = (file: File | undefined) => {
    if (!file || disabled) return
    onFile(file)
    // reset so the same file can be chosen again after clearing
    if (inputRef.current) inputRef.current.value = ''
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    pick(event.dataTransfer.files[0])
  }

  return (
    <section aria-labelledby='open-file-heading'>
      <h2 id='open-file-heading' className='text-heading-md font-medium text-text-primary'>
        2. Open it here
      </h2>
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`mt-4 flex flex-col items-center rounded-lg border border-dashed px-6 py-10 text-center transition-colors ${
          dragging
            ? 'border-[var(--color-accent)] bg-accent-muted'
            : 'border-default bg-bg-secondary'
        }`}
      >
        <FileUp size={26} className='text-accent' aria-hidden='true' />
        <p className='mt-3 text-body-md text-text-primary'>Drop your file here, or</p>
        <label
          className={`mt-3 inline-flex cursor-pointer items-center rounded-md bg-[var(--color-accent)] px-4 py-2 text-label font-medium text-[#0a1a0a] transition-opacity focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[var(--color-accent)] ${
            disabled ? 'pointer-events-none opacity-50' : 'hover:opacity-90'
          }`}
        >
          Choose a file
          <input
            ref={inputRef}
            type='file'
            accept='.ndjson,.json,.csv,.txt,application/x-ndjson,application/json,text/csv,text/plain'
            className='sr-only'
            disabled={disabled}
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </label>
        <p className='mt-3 text-caption text-text-tertiary'>
          iPhone App Privacy Report (.ndjson) or PCAPdroid export (.csv)
        </p>
      </div>
      <button
        type='button'
        onClick={onSample}
        disabled={disabled}
        className='mt-3 inline-flex items-center gap-1.5 text-label text-text-secondary underline decoration-dotted transition-colors hover:text-accent disabled:opacity-50'
      >
        <FlaskConical size={14} aria-hidden='true' />
        No file yet? Try it with sample data from made-up apps
      </button>
    </section>
  )
}
