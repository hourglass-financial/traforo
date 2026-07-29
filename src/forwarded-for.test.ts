import { describe, expect, it } from 'vitest'
import { appendClientIpToForwardedFor } from './forwarded-for.js'

describe('appendClientIpToForwardedFor', () => {
  it('prepends a trusted client IP while preserving existing hops', () => {
    const headers = { 'x-forwarded-for': '198.51.100.10, 198.51.100.11' }

    appendClientIpToForwardedFor(headers, '203.0.113.7')

    expect(headers['x-forwarded-for']).toBe(
      '203.0.113.7, 198.51.100.10, 198.51.100.11',
    )
  })

  it('is idempotent across the worker and client forwarding hops', () => {
    const headers: Record<string, string> = {}

    appendClientIpToForwardedFor(headers, '203.0.113.7')
    appendClientIpToForwardedFor(headers, '203.0.113.7')

    expect(headers['x-forwarded-for']).toBe('203.0.113.7')
  })

  it('does not duplicate an IP already present in forwarded hops', () => {
    const headers = { 'x-forwarded-for': '198.51.100.10, 203.0.113.7' }

    appendClientIpToForwardedFor(headers, '203.0.113.7')

    expect(headers['x-forwarded-for']).toBe('198.51.100.10, 203.0.113.7')
  })

  it('leaves forwarded headers unchanged without a client IP', () => {
    const headers = { 'x-forwarded-for': '198.51.100.10' }

    appendClientIpToForwardedFor(headers, '  ')

    expect(headers['x-forwarded-for']).toBe('198.51.100.10')
  })
})
