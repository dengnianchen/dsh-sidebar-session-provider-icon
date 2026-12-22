// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import { MAX_CUSTOM_SVG_BYTES, parseAppearance, sanitizeSvg } from '../src/client/appearance.js'

describe('custom SVG sanitizer', () => {
  it('keeps the drawing and strips scripts, handlers, links and unsafe styles', () => {
    const svg = sanitizeSvg(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="host-class">
      <script>alert(1)</script>
      <style>body { display: none }</style>
      <circle cx="12" cy="12" r="10" fill="#00ff00" onclick="alert(2)" style="fill:#00ff00;position:fixed;top:0" />
      <a href="https://evil.example/x"><rect x="2" y="2" width="4" height="4" /></a>
    </svg>`)
    expect(svg).not.toBe('')
    expect(svg).toContain('<circle')
    expect(svg).toContain('fill="#00ff00"')
    expect(svg).not.toContain('script')
    expect(svg).not.toContain('alert')
    expect(svg).not.toContain('evil.example')
    expect(svg).not.toContain('host-class')
    expect(svg).not.toContain('position')
    expect(svg).not.toContain('display')
    expect(svg).not.toContain('<a')
  })

  it('keeps safe presentation styles', () => {
    const svg = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path d="M0 0h10" stroke="currentColor" style="stroke-width:2;fill:none;background:url(https://evil.example/x)" /></svg>')
    expect(svg).toContain('stroke-width:2')
    expect(svg).toContain('fill:none')
    expect(svg).not.toContain('background')
    expect(svg).not.toContain('evil.example')
  })

  it('rejects non-SVG, malformed and oversized input', () => {
    expect(sanitizeSvg('<div>hello</div>')).toBe('')
    expect(sanitizeSvg('<svg><path></svg>')).toBe('')
    expect(sanitizeSvg(`<svg viewBox="0 0 1 1"><title>${'x'.repeat(MAX_CUSTOM_SVG_BYTES)}</title></svg>`)).toBe('')
    expect(sanitizeSvg('')).toBe('')
  })

  it('infers a viewBox when width/height are present', () => {
    const svg = sanitizeSvg('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="32"><path d="M0 0h10" /></svg>')
    expect(svg).toContain('viewBox="0 0 48 32"')
  })

  it('sanitizes stored SVGs again when loading a rule document', () => {
    const parsed = parseAppearance({
      version: 1,
      rules: [{
        id: 'r',
        provider: 'deepseek',
        icon: { kind: 'svg', svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><path d="M0 0h4" onclick="alert(1)"/></svg>' },
        color: '#ff0000',
      }],
    })
    expect(parsed.rules).toHaveLength(1)
    const stored = parsed.rules[0]?.icon
    expect(stored?.kind).toBe('svg')
    if (stored?.kind === 'svg') {
      expect(stored.svg).not.toContain('onclick')
      expect(stored.svg).toContain('<path')
    }
  })
})
