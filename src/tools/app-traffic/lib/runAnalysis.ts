import type { AnalysisInput, AnalysisResponse } from './analyzeInput'

/* loaded only when the worker can't be used */
const analyzeOnMainThread = (input: AnalysisInput): Promise<AnalysisResponse> =>
  import('./analyzeInput').then(({ analyzeInput }) => analyzeInput(input))

export interface Analyzer {
  run: (input: AnalysisInput) => Promise<AnalysisResponse>
  dispose: () => void
}

/**
 * Starts the analysis Web Worker straight away, so its script is already
 * loaded if the person switches to airplane mode before choosing a file.
 * Falls back to the main thread where workers aren't available
 *
 * The worker keeps nothing between runs: each message is parsed, answered
 * and then out of scope
 */
export const createAnalyzer = (): Analyzer => {
  let worker: Worker | null = null
  try {
    if (typeof Worker !== 'undefined') {
      worker = new Worker(new URL('./analysis.worker.ts', import.meta.url), { type: 'module' })
    }
  } catch {
    worker = null
  }

  let pending: ((response: AnalysisResponse) => void) | null = null
  let pendingInput: AnalysisInput | null = null

  if (worker) {
    worker.onmessage = (event: MessageEvent<AnalysisResponse>) => {
      pending?.(event.data)
      pending = null
      pendingInput = null
    }
    worker.onerror = () => {
      worker?.terminate()
      worker = null
      if (pending && pendingInput) analyzeOnMainThread(pendingInput).then(pending)
      pending = null
      pendingInput = null
    }
  }

  return {
    run: (input) => {
      if (!worker) return analyzeOnMainThread(input)
      return new Promise((resolve) => {
        pending = resolve
        pendingInput = input
        worker!.postMessage(input)
      })
    },
    dispose: () => {
      worker?.terminate()
      worker = null
    }
  }
}
