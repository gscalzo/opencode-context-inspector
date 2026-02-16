import { describe, it, expect } from "vitest"
import { getContextWindow, formatContextWindow } from "../src/models.js"

describe("getContextWindow", () => {
  it("returns correct size for known Anthropic models", () => {
    expect(getContextWindow("claude-opus-4-6")).toBe(1_000_000)
    expect(getContextWindow("claude-opus-4-5")).toBe(200_000)
    expect(getContextWindow("claude-sonnet-4-5")).toBe(200_000)
    expect(getContextWindow("claude-sonnet-4-0")).toBe(200_000)
    expect(getContextWindow("claude-haiku-4-5")).toBe(200_000)
    expect(getContextWindow("claude-haiku-3-5")).toBe(200_000)
  })

  it("returns correct size for known OpenAI models", () => {
    expect(getContextWindow("gpt-5.2")).toBe(400_000)
    expect(getContextWindow("gpt-5.1")).toBe(400_000)
    expect(getContextWindow("gpt-5-mini")).toBe(400_000)
    expect(getContextWindow("gpt-5")).toBe(400_000)
    expect(getContextWindow("gpt-4o")).toBe(128_000)
    expect(getContextWindow("gpt-4.1")).toBe(1_000_000)
    expect(getContextWindow("gpt-4.1-mini")).toBe(1_000_000)
    expect(getContextWindow("gpt-4.1-nano")).toBe(1_000_000)
    expect(getContextWindow("o3")).toBe(200_000)
    expect(getContextWindow("o4-mini")).toBe(128_000)
  })

  it("returns correct size for known Google models", () => {
    expect(getContextWindow("gemini-2.5-pro")).toBe(1_000_000)
    expect(getContextWindow("gemini-2.5-flash")).toBe(1_000_000)
    expect(getContextWindow("gemini-3-pro")).toBe(1_000_000)
  })

  it("returns correct size for xAI models", () => {
    expect(getContextWindow("grok-4")).toBe(256_000)
    expect(getContextWindow("grok-4-fast")).toBe(2_000_000)
    expect(getContextWindow("grok-4.1-fast")).toBe(2_000_000)
  })

  it("returns correct size for Meta Llama models", () => {
    expect(getContextWindow("llama-4-scout")).toBe(10_000_000)
    expect(getContextWindow("llama-4-maverick")).toBe(1_000_000)
  })

  it("returns correct size for DeepSeek models", () => {
    expect(getContextWindow("deepseek-r1")).toBe(128_000)
    expect(getContextWindow("deepseek-v3")).toBe(128_000)
    expect(getContextWindow("deepseek-chat")).toBe(128_000)
    expect(getContextWindow("deepseek-reasoner")).toBe(128_000)
  })

  it("handles versioned model strings via prefix match", () => {
    expect(getContextWindow("claude-opus-4-6-20260205")).toBe(1_000_000)
    expect(getContextWindow("claude-sonnet-4-5-20250929")).toBe(200_000)
    expect(getContextWindow("gpt-5.2-2025-12-11")).toBe(400_000)
  })

  it("returns default for unknown models", () => {
    expect(getContextWindow("unknown-model")).toBe(128_000)
    expect(getContextWindow("my-custom-model")).toBe(128_000)
  })
})

describe("formatContextWindow", () => {
  it("formats thousands as K", () => {
    expect(formatContextWindow(128_000)).toBe("128K")
    expect(formatContextWindow(200_000)).toBe("200K")
  })

  it("formats millions as M", () => {
    expect(formatContextWindow(1_000_000)).toBe("1M")
  })

  it("handles values over 1M", () => {
    expect(formatContextWindow(1_047_576)).toBe("1.0M")
  })

  it("handles fractional K values", () => {
    expect(formatContextWindow(150_500)).toBe("150.5K")
  })
})
