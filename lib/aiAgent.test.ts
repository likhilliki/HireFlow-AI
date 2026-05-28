import { describe, it, expect, vi, beforeEach } from 'vitest'
import { extractText, callAIAgent } from './aiAgent'

describe('extractText', () => {
  it('extracts message from NormalizedAgentResponse', () => {
    const response = { status: 'success' as const, result: {}, message: 'Hello' }
    expect(extractText(response)).toBe('Hello')
  })

  it('extracts text from result if message is missing', () => {
    const response = { status: 'success' as const, result: { text: 'Hello from result' } }
    expect(extractText(response)).toBe('Hello from result')
  })

  it('extracts response from result', () => {
    const response = { status: 'success' as const, result: { response: 'Hello response' } }
    expect(extractText(response)).toBe('Hello response')
  })
})

describe('callAIAgent', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('calls the agent API and polls for result', async () => {
    const mockFetch = vi.mocked(fetch)

    // First call: Submit task
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ task_id: 'task-123', success: true }),
      clone() { return this },
    } as any)

    // Second call: Poll (completed)
    mockFetch.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({
        status: 'completed',
        success: true,
        response: { status: 'success', result: { text: 'Done' } }
      }),
      clone() { return this },
    } as any)

    const result = await callAIAgent('test message', 'agent-123')

    expect(mockFetch).toHaveBeenCalledTimes(2)
    expect(result.success).toBe(true)
    expect(result.response.result.text).toBe('Done')
  })

  it('handles task failure during submission', async () => {
    const mockFetch = vi.mocked(fetch)

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: () => Promise.resolve({ success: false, error: 'Bad request' }),
      clone() { return this },
    } as any)

    const result = await callAIAgent('test message', 'agent-123')

    expect(result.success).toBe(false)
  })
})
