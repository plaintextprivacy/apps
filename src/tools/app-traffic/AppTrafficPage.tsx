import { useCallback, useEffect, useRef, useState } from 'react'
import { LoaderCircle, Trash2, TriangleAlert } from 'lucide-react'
import { usePageTitle } from '@/lib/usePageTitle'
import { createAnalyzer, type Analyzer } from './lib/runAnalysis'
import type { AnalysisInput } from './lib/analyzeInput'
import type { AnalysisResult } from './lib/types'
import sampleReport from './sample/sample-app-privacy-report.ndjson?raw'
import { PrivacyPromise } from './components/PrivacyPromise'
import { GetYourFile } from './components/GetYourFile'
import { FilePicker } from './components/FilePicker'
import { Results } from './components/Results'
import { Sources } from './components/Sources'

type State =
  | { status: 'idle' }
  | { status: 'working' }
  | { status: 'error'; message: string }
  | { status: 'done'; result: AnalysisResult; isSample: boolean }

export const AppTrafficPage = () => {
  usePageTitle('Who are your apps talking to? · Plaintext Privacy Apps')
  // results live only in this component's state: never in storage or the URL
  const [state, setState] = useState<State>({ status: 'idle' })
  const runId = useRef(0)
  const analyzer = useRef<Analyzer | null>(null)

  useEffect(() => {
    analyzer.current = createAnalyzer()
    return () => {
      analyzer.current?.dispose()
      analyzer.current = null
    }
  }, [])

  const analyze = useCallback(async (input: AnalysisInput, isSample: boolean) => {
    const id = ++runId.current
    setState({ status: 'working' })
    analyzer.current ??= createAnalyzer()
    const response = await analyzer.current.run(input)
    if (id !== runId.current) return // cleared or replaced while working
    setState(
      response.ok
        ? { status: 'done', result: response.result, isSample }
        : { status: 'error', message: response.error }
    )
  }, [])

  const clear = () => {
    runId.current++
    setState({ status: 'idle' })
    window.scrollTo({ top: 0 })
  }

  useEffect(() => {
    // move focus to the results heading so keyboard and screen reader users land on them
    if (state.status === 'done') document.getElementById('results-heading')?.focus()
  }, [state.status])

  return (
    <div className='space-y-10'>
      <header>
        <h1 className='text-title-lg font-medium text-text-primary sm:text-display-sm'>
          Who are your apps talking to?
        </h1>
        <p className='mt-4 text-body-lg text-text-secondary'>
          Apps quietly connect to advertisers, analytics firms and data brokers. Your phone can keep
          a log of those connections. Open it here to see which companies your apps reach, and what
          kind of companies they are.
        </p>
      </header>

      <PrivacyPromise />
      <GetYourFile />
      <FilePicker
        disabled={state.status === 'working'}
        onFile={(file) => analyze({ file }, false)}
        onSample={() => analyze({ text: sampleReport }, true)}
      />

      {/* Both regions are always in the page so screen readers reliably announce
          changes: progress politely, errors straight away */}
      <div>
        <div role='status'>
          {state.status === 'working' && (
            <p className='flex items-center gap-2 text-body-md text-text-secondary'>
              <LoaderCircle
                size={16}
                className='animate-spin text-accent motion-reduce:animate-none'
                aria-hidden='true'
              />
              Reading your file on this device…
            </p>
          )}
        </div>
        <div role='alert'>
          {state.status === 'error' && (
            <p className='flex items-start gap-2 rounded-lg border border-risk-high bg-[var(--color-warn-bg)] p-4 text-body-md text-text-primary'>
              <TriangleAlert
                size={17}
                className='mt-0.5 shrink-0 text-risk-high'
                aria-hidden='true'
              />
              {state.message}
            </p>
          )}
        </div>
      </div>

      {state.status === 'done' && (
        <div className='space-y-6'>
          <div className='sticky top-12 z-30 -mx-4 flex justify-end border-b border-default bg-[#09090b] px-4 py-2 sm:-mx-6 sm:px-6'>
            <button
              type='button'
              onClick={clear}
              className='inline-flex items-center gap-1.5 rounded-md border border-default px-3 py-1.5 text-label text-text-secondary transition-colors hover:border-risk-critical hover:text-risk-critical'
            >
              <Trash2 size={14} aria-hidden='true' />
              Clear results
            </button>
          </div>
          <Results result={state.result} isSample={state.isSample} />
        </div>
      )}

      <Sources />
    </div>
  )
}
