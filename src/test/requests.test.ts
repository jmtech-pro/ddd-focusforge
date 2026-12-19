import { describe, expect, it } from 'vitest'
import * as server from '../../functions/_lib/requests'
import * as client from '../lib/requests'

describe('idea requests', () => {
  it('app and server agree on the choices', () => {
    expect([...client.SUBJECTS]).toEqual([...server.SUBJECTS])
    expect([...client.GRADE_BANDS]).toEqual([...server.GRADE_BANDS])
    expect([...client.STATUSES]).toEqual([...server.STATUSES])
    expect(client.KIND_OPTIONS.map(k => k.value)).toEqual([...server.KINDS])
  })
  it('accepts a good idea and trims it', () => {
    const r = server.parseRequest({ kind: 'subject', subject: 'Geography', gradeBand: '6-8', title: '  US states and capitals ', details: 'Maps!' })
    expect(r).toEqual({ kind: 'subject', subject: 'Geography', gradeBand: '6-8', title: 'US states and capitals', details: 'Maps!' })
  })
  it('rejects bad input', () => {
    expect(typeof server.parseRequest({ kind: 'spam', subject: 'Geography', title: 'Hello' })).toBe('string')
    expect(typeof server.parseRequest({ kind: 'feature', subject: 'Nope', title: 'Hello' })).toBe('string')
    expect(typeof server.parseRequest({ kind: 'feature', subject: 'App feature', title: 'Hi' })).toBe('string')
    expect(typeof server.parseRequest({ kind: 'feature', subject: 'App feature', gradeBand: '13', title: 'Hello' })).toBe('string')
  })
  it('caps long text', () => {
    const r = server.parseRequest({ kind: 'other', subject: 'Other', title: 'x'.repeat(500), details: 'y'.repeat(5000) })
    if (typeof r === 'string') throw new Error(r)
    expect(r.title.length).toBe(120)
    expect(r.details.length).toBe(2000)
  })
})
