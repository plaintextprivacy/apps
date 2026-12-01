import { analyze } from './analyze'
import { MAX_FILE_BYTES, parseReport } from './parseReport'
import { ReportError, type AnalysisResult } from './types'

export type AnalysisInput = { file: File } | { text: string }

export type AnalysisResponse = { ok: true; result: AnalysisResult } | { ok: false; error: string }

const GENERIC_ERROR =
  "Something went wrong reading this file. Check it's the right kind of file and try again."

/** reads, parses and analyses. Never throws: errors come back as a message */
export const analyzeInput = async (input: AnalysisInput): Promise<AnalysisResponse> => {
  try {
    let text: string
    if ('file' in input) {
      if (input.file.size > MAX_FILE_BYTES) {
        throw new ReportError(
          'This file is larger than 50 MB, which is bigger than these reports usually get.'
        )
      }
      text = await input.file.text()
    } else {
      text = input.text
    }
    return { ok: true, result: analyze(parseReport(text)) }
  } catch (error) {
    return { ok: false, error: error instanceof ReportError ? error.message : GENERIC_ERROR }
  }
}
