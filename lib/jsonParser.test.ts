import { describe, it, expect } from 'vitest'
import parseLLMJson from './jsonParser'

describe('parseLLMJson', () => {
  it('parses valid JSON string', () => {
    const input = '{"key": "value"}'
    expect(parseLLMJson(input)).toEqual({ key: 'value' })
  })

  it('extracts JSON from markdown code blocks', () => {
    const input = 'Here is the data: ```json\n{"key": "value"}\n```'
    expect(parseLLMJson(input)).toEqual({ key: 'value' })
  })

  it('handles nested objects', () => {
    const input = '{"outer": {"inner": 123}}'
    expect(parseLLMJson(input)).toEqual({ outer: { inner: 123 } })
  })

  it('returns error object for invalid JSON', () => {
    const input = 'not a json'
    const result = parseLLMJson(input)
    expect(result).toEqual({
      success: false,
      data: null,
      error: 'No valid JSON found in the response',
      rawJson: null,
    })
  })
})
