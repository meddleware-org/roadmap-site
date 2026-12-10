// The canonical address of the built page (scripts/site-url.ts): a plain https address is accepted, anything that could carry a credential is refused, and the
// refusal names the variable and never repeats the value (CONF lens: validated early, never echoed).
import { describe, expect, it } from 'vitest'
import { canonicalUrl } from '../scripts/site-url'

describe('the canonical address', () => {
  it('is empty when none is given, and a plain https address gets one trailing slash', () => {
    expect(canonicalUrl(undefined)).toBe('')
    expect(canonicalUrl('')).toBe('')
    expect(canonicalUrl('https://roadmap.example.org')).toBe('https://roadmap.example.org/')
    expect(canonicalUrl('https://roadmap.example.org/')).toBe('https://roadmap.example.org/')
    expect(canonicalUrl('https://example.org/roadmap')).toBe('https://example.org/roadmap/')
    expect(canonicalUrl('https://roadmap.example.org:8443/')).toBe('https://roadmap.example.org:8443/')
  })

  // Each form carries a stand-in secret (or is not an https address at all): the build stops, and the message holds neither the secret nor the host.
  it.each([
    'https://user:hunter2@roadmap.example.org/',
    'https://hunter2@roadmap.example.org/',
    'https://roadmap.example.org/?key=hunter2',
    'https://roadmap.example.org/#hunter2',
    'http://roadmap.example.org/',
    'ftp://roadmap.example.org/',
    'roadmap.example.org/hunter2',
    'https://roadmap.example.org/"><script>hunter2</script>',
    'https://roadmap.example.org/ hunter2',
  ])('refuses %j and does not repeat it', (value) => {
    let message = ''
    try {
      canonicalUrl(value)
    } catch (err) {
      message = (err as Error).message
    }
    expect(message).toContain('VITE_SITE_URL must be an https address')
    expect(message).not.toContain('hunter2')
    expect(message).not.toContain('example.org')
  })
})
