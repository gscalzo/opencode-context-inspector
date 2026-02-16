import { describe, it, expect, afterAll } from "vitest"
import { segmentSystemPrompt, mergeSegments, extractServerPrefix } from "../src/segmenter.js"
import { freeEncoder } from "../src/tokenizer.js"

afterAll(() => {
  freeEncoder()
})

describe("segmentSystemPrompt", () => {
  it("returns empty array for empty input", () => {
    expect(segmentSystemPrompt("")).toEqual([])
  })

  it("puts unrecognized content into unknown bucket", () => {
    const result = segmentSystemPrompt("Some random text that does not match any pattern.")
    expect(result.length).toBeGreaterThanOrEqual(1)

    const unknown = result.find((s) => s.label === "Unknown")
    expect(unknown).toBeDefined()
    expect(unknown!.tokens).toBeGreaterThan(0)
  })

  it("identifies agent instructions", () => {
    const prompt = `You are a helpful coding assistant. You help users write code.

# Tools
Some tools here.`
    const result = segmentSystemPrompt(prompt)
    const agent = result.find((s) => s.category === "agent")
    expect(agent).toBeDefined()
    expect(agent!.tokens).toBeGreaterThan(0)
  })

  it("identifies skills sections", () => {
    const prompt = `Some preamble.

# Skills
The following skills are available:
- code-review: Reviews code for quality
- refactor: Refactors code

# Other Section
Other content here.`
    const result = segmentSystemPrompt(prompt)
    const skills = result.find((s) => s.category === "skills")
    expect(skills).toBeDefined()
  })

  it("identifies rules/instructions sections", () => {
    const prompt = `Some preamble.

# Rules
1. Always use TypeScript
2. Follow project conventions
3. Write tests for new code

# Tools
Tool definitions here.`
    const result = segmentSystemPrompt(prompt)
    const rules = result.find((s) => s.category === "rules")
    expect(rules).toBeDefined()
  })

  it("handles custom segment patterns", () => {
    const prompt = `Regular content here.

CUSTOM_SECTION_START
This is my custom section with special content.
CUSTOM_SECTION_END

More regular content.`
    const customPatterns = {
      "My Custom Section": "CUSTOM_SECTION_START[\\s\\S]*?CUSTOM_SECTION_END",
    }
    const result = segmentSystemPrompt(prompt, customPatterns)
    const custom = result.find((s) => s.label === "My Custom Section")
    expect(custom).toBeDefined()
    expect(custom!.tokens).toBeGreaterThan(0)
  })

  it("gives custom patterns priority over built-in patterns", () => {
    const prompt = `# Rules
These are actually my custom rules section.
End of rules.`
    const customPatterns = {
      "Custom Rules": "# Rules[\\s\\S]*?End of rules\\.",
    }
    const result = segmentSystemPrompt(prompt, customPatterns)
    const custom = result.find((s) => s.label === "Custom Rules")
    expect(custom).toBeDefined()
  })

  it("produces segments with valid token counts", () => {
    const prompt = `You are a helpful assistant.

# Skills
Available skills: code-review, refactor

# Rules
Follow TypeScript conventions.`
    const result = segmentSystemPrompt(prompt)
    for (const segment of result) {
      expect(segment.tokens).toBeGreaterThanOrEqual(0)
      expect(typeof segment.label).toBe("string")
      expect(segment.label.length).toBeGreaterThan(0)
    }
  })
})

describe("mergeSegments", () => {
  it("merges segments with the same label", () => {
    const segments = [
      { category: "mcp" as const, label: "MCP: github", content: "block 1", tokens: 100 },
      { category: "mcp" as const, label: "MCP: github", content: "block 2", tokens: 150 },
      { category: "mcp" as const, label: "MCP: sentry", content: "block 3", tokens: 80 },
    ]
    const merged = mergeSegments(segments)
    expect(merged).toHaveLength(2)

    const github = merged.find((s) => s.label === "MCP: github")
    expect(github).toBeDefined()
    expect(github!.tokens).toBe(250)

    const sentry = merged.find((s) => s.label === "MCP: sentry")
    expect(sentry).toBeDefined()
    expect(sentry!.tokens).toBe(80)
  })

  it("returns empty array for empty input", () => {
    expect(mergeSegments([])).toEqual([])
  })

  it("preserves single segments unchanged", () => {
    const segments = [
      { category: "agent" as const, label: "Agent", content: "content", tokens: 50 },
    ]
    const merged = mergeSegments(segments)
    expect(merged).toHaveLength(1)
    expect(merged[0].tokens).toBe(50)
  })
})

describe("extractServerPrefix", () => {
  it("extracts prefix before first underscore", () => {
    expect(extractServerPrefix("github_list_repos")).toBe("github")
    expect(extractServerPrefix("sentry_get_issues")).toBe("sentry")
    expect(extractServerPrefix("context7_search")).toBe("context7")
  })

  it("returns full name if no underscore", () => {
    expect(extractServerPrefix("sometool")).toBe("sometool")
  })

  it("handles edge cases", () => {
    expect(extractServerPrefix("_leading")).toBe("_leading")
    expect(extractServerPrefix("a_b")).toBe("a")
  })
})
