import { describe, expect, it } from 'vitest'
import { questionMarkHTML } from '../src/client/logos.js'

describe('missing/invalid model fallback', () => {
  it('renders a neutral gray question mark inside the badge footprint', () => {
    const html = questionMarkHTML()
    expect(html).toContain('data-fallback="question"')
    expect(html).toContain('>?</span>')
    expect(html).toContain('color:#8a9199')
    expect(html).toContain('width:14px;height:14px')
  })
})
