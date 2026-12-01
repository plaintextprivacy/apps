import { parseIosReport } from './parseIos'
import { parsePcapdroidCsv } from './parsePcapdroid'
import { ReportError, type ParsedReport } from './types'

/** 50 MB. A week of App Privacy Report is usually well under 5 MB */
export const MAX_FILE_BYTES = 50 * 1024 * 1024

/** works out which kind of file this is from its first line, then parses it */
export const parseReport = (text: string): ParsedReport => {
  const firstLine =
    text
      .split(/\r?\n/)
      .find((l) => l.trim() !== '')
      ?.trim() ?? ''
  if (!firstLine) throw new ReportError('This file is empty.')

  if (firstLine.startsWith('{')) return parseIosReport(text)
  if (firstLine.includes(',')) return parsePcapdroidCsv(text)

  throw new ReportError(
    "We couldn't recognise this file. It should be an iPhone App Privacy Report (.ndjson) or a PCAPdroid connections export (.csv)."
  )
}
