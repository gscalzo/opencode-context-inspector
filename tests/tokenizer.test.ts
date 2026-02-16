import { describe, it, expect, afterAll } from "vitest"
import { countTokens, countTokensMultiple, freeEncoder } from "../src/tokenizer.js"

afterAll(() => {
  freeEncoder()
})

describe("countTokens", () => {
  it("returns 0 for empty string", () => {
    expect(countTokens("")).toBe(0)
  })

  it("returns 0 for null/undefined input", () => {
    expect(countTokens(null as unknown as string)).toBe(0)
    expect(countTokens(undefined as unknown as string)).toBe(0)
  })

  it("counts tokens for a simple English sentence", () => {
    const text = "Hello, world!"
    const tokens = countTokens(text)
    expect(tokens).toBeGreaterThan(0)
    expect(tokens).toBeLessThan(10)
  })

  it("counts tokens for a longer text", () => {
    const text =
      "The quick brown fox jumps over the lazy dog. This is a test sentence to verify token counting works correctly with tiktoken."
    const tokens = countTokens(text)
    expect(tokens).toBeGreaterThan(15)
    expect(tokens).toBeLessThan(40)
  })

  it("counts tokens for JSON content (typical tool schema)", () => {
    const json = JSON.stringify({
      name: "github_list_repos",
      description: "List repositories for the authenticated user",
      parameters: {
        type: "object",
        properties: {
          page: { type: "number", description: "Page number" },
          per_page: { type: "number", description: "Items per page" },
        },
      },
    })
    const tokens = countTokens(json)
    expect(tokens).toBeGreaterThan(20)
  })

  it("returns consistent results for repeated calls", () => {
    const text = "Consistency test string"
    const first = countTokens(text)
    const second = countTokens(text)
    expect(first).toBe(second)
  })
})

describe("countTokensMultiple", () => {
  it("returns 0 for empty array", () => {
    expect(countTokensMultiple([])).toBe(0)
  })

  it("sums tokens across multiple strings", () => {
    const texts = ["Hello world", "Goodbye world"]
    const total = countTokensMultiple(texts)
    const individual = countTokens("Hello world") + countTokens("Goodbye world")
    expect(total).toBe(individual)
  })
})
