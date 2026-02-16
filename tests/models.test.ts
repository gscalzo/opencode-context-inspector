import { describe, it, expect } from "vitest"
import { getContextWindow, formatContextWindow } from "../src/models.js"

describe("getContextWindow", () => {
  it("returns correct size for known Anthropic models", () => {
    expect(getContextWindow("claude-opus-4-6")).toBe(200_000)
    expect(getContextWindow("claude-opus-4-5")).toBe(200_000)
    expect(getContextWindow("claude-sonnet-4-5")).toBe(200_000)
    expect(getContextWindow("claude-sonnet-4-0")).toBe(200_000)
    expect(getContextWindow("claude-haiku-4-5")).toBe(200_000)
    expect(getContextWindow("claude-haiku-3-5")).toBe(200_000)
  })

  it("returns correct size for known OpenAI models", () => {
    expect(getContextWindow("gpt-4o")).toBe(128_000)
    expect(getContextWindow("gpt-4.1")).toBe(1_047_576)
    expect(getContextWindow("o3")).toBe(200_000)
    expect(getContextWindow("o4-mini")).toBe(200_000)
  })

  it("returns correct size for known Google models", () => {
    expect(getContextWindow("gemini-2.5-pro")).toBe(1_000_000)
    expect(getContextWindow("gemini-2.5-flash")).toBe(1_000_000)
  })

  it("handles versioned model strings via prefix match", () => {
    expect(getContextWindow("claude-opus-4-6-20250514")).toBe(200_000)
    expect(getContextWindow("claude-sonnet-4-5-20250101")).toBe(200_000)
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
