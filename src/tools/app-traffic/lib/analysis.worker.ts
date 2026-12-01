/// <reference lib="webworker" />
import { analyzeInput, type AnalysisInput, type AnalysisResponse } from './analyzeInput'

/**
 * Runs parsing off the main thread so a large file doesn't freeze the page.
 * The worker is served from this site and, like the page, is covered by
 * connect-src 'none': it can read the file it's given and nothing else.
 * It returns only the summarised result, then the page terminates it
 */
self.onmessage = async (event: MessageEvent<AnalysisInput>) => {
  const response: AnalysisResponse = await analyzeInput(event.data)
  self.postMessage(response)
}
