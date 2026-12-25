import { describe, expect, it } from 'vitest'
import { renderUpdateEmail } from '../lib/emailTemplate'

describe('update email template', () => {
  const base = { siteUrl: 'https://focusforge.education', unsubscribeUrl: 'https://focusforge.education/api/unsubscribe?t=abc' }
  it('escapes admin text and keeps paragraphs, links, button and unsubscribe', () => {
    const { html, text } = renderUpdateEmail({ ...base, subject: 'New <b>stuff</b>', body: 'Hi & welcome\n\nSee https://focusforge.education/x <script>' })
    expect(html).not.toContain('<script>')
    expect(html).toContain('New &lt;b&gt;stuff&lt;/b&gt;')
    expect(html).toContain('Hi &amp; welcome')
    expect(html.match(/<p style="margin:0 0 18px/g)?.length).toBe(2)
    expect(html).toContain('href="https://focusforge.education/x"')
    expect(html).toContain('Open FocusForge')
    expect(html).toContain('href="https://focusforge.education/api/unsubscribe?t=abc"')
    expect(text).toContain('Unsubscribe any time: https://focusforge.education/api/unsubscribe?t=abc')
  })
})
