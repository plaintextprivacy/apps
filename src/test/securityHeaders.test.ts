import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

/**
 * The "your file never leaves your device" promise depends on public/_headers.
 * These tests fail if a change loosens it, so loosening it has to be deliberate
 */
const headersFile = readFileSync(join(process.cwd(), 'public/_headers'), 'utf-8')
const csp = headersFile.match(/Content-Security-Policy:\s*(.+)/)?.[1] ?? ''
const directive = (name: string) =>
  csp
    .split(';')
    .map((d) => d.trim())
    .find((d) => d.startsWith(`${name} `))

describe('public/_headers', () => {
  it('applies to every path', () => {
    expect(headersFile).toMatch(/^\/\*$/m)
  })

  it('blocks all network requests after load', () => {
    expect(directive('connect-src')).toBe("connect-src 'none'")
    expect(directive('default-src')).toBe("default-src 'none'")
    expect(directive('form-action')).toBe("form-action 'none'")
  })

  it('only allows files from this site', () => {
    expect(csp).not.toMatch(/https?:|\*\.|data:|blob:/)
    expect(csp).not.toContain('unsafe-inline')
    expect(csp).not.toContain('unsafe-eval')
  })

  it('cannot be framed and sends no referrer', () => {
    expect(directive('frame-ancestors')).toBe("frame-ancestors 'none'")
    expect(headersFile).toMatch(/Referrer-Policy: no-referrer/)
  })
})
