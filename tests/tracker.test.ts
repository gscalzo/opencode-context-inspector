import { describe, it, expect, beforeEach, afterAll } from "vitest"
import { SessionTracker, getTracker, removeTracker, clearTrackers } from "../src/tracker.js"
import { freeEncoder } from "../src/tokenizer.js"
import type { PluginConfig } from "../src/types.js"

const defaultConfig: PluginConfig = {
  logLevel: "info",
  logOnEveryMessage: true,
  showBarChart: true,
  trackToolCallResults: true,
  warnThreshold: 0.7,
  criticalThreshold: 0.9,
  customSegmentPatterns: {},
}

afterAll(() => {
  freeEncoder()
  clearTrackers()
})

beforeEach(() => {
  clearTrackers()
})

describe("SessionTracker", () => {
  it("initializes with correct defaults", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    const stats = tracker.getStats()
    expect(stats.messageCount).toBe(0)
    expect(stats.totalInputTokens).toBe(0)
    expect(stats.totalOutputTokens).toBe(0)
    expect(stats.compactionCount).toBe(0)
    expect(stats.toolCalls).toEqual([])
  })

  it("processes system prompt and returns budget snapshot", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    const snapshot = tracker.processSystemPrompt([
      "You are a helpful coding assistant.",
      "Follow TypeScript conventions.",
    ])

    expect(snapshot.model).toBe("claude-opus-4-6")
    expect(snapshot.contextWindow).toBe(1_000_000)
    expect(snapshot.systemPromptTotal).toBeGreaterThan(0)
    expect(snapshot.availableTokens).toBeGreaterThan(0)
    expect(snapshot.availableTokens).toBeLessThan(1_000_000)
  })

  it("increments message count on each processSystemPrompt call", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    tracker.processSystemPrompt(["First message"])
    tracker.processSystemPrompt(["Second message"])
    expect(tracker.getStats().messageCount).toBe(2)
  })

  it("records tool calls", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    tracker.recordToolCall("github_list_repos", "github", '{"repos": ["repo1", "repo2"]}')

    const stats = tracker.getStats()
    expect(stats.toolCalls).toHaveLength(1)
    expect(stats.toolCalls[0].server).toBe("github")
    expect(stats.toolCalls[0].toolName).toBe("github_list_repos")
    expect(stats.toolCalls[0].responseTokens).toBeGreaterThan(0)
  })

  it("updates conversation tokens", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    tracker.updateConversationTokens("Hello, how can I help you today?")
    expect(tracker.getStats().lastConversationTokens).toBeGreaterThan(0)
  })

  it("records compaction events", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    tracker.recordCompaction()
    tracker.recordCompaction()
    expect(tracker.getStats().compactionCount).toBe(2)
  })

  it("calculates usage fraction", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    tracker.processSystemPrompt(["Some system prompt content for testing."])
    const fraction = tracker.getUsageFraction()
    expect(fraction).toBeGreaterThan(0)
    expect(fraction).toBeLessThan(1)
  })

  it("uses config overrides for model and context window", () => {
    const config: PluginConfig = {
      ...defaultConfig,
      model: "custom-model",
      contextWindow: 50_000,
    }
    const tracker = new SessionTracker(config, "claude-opus-4-6")
    const snapshot = tracker.processSystemPrompt(["Test prompt"])
    expect(snapshot.model).toBe("custom-model")
    expect(snapshot.contextWindow).toBe(50_000)
  })

  it("returns top consumer", () => {
    const tracker = new SessionTracker(defaultConfig, "claude-opus-4-6")
    tracker.processSystemPrompt([
      "You are a helpful coding assistant. This is a very long agent instruction section that goes on and on to consume tokens.",
      "# Rules\nShort rules.",
    ])
    const top = tracker.getTopConsumer()
    expect(top).toBeDefined()
    expect(top!.tokens).toBeGreaterThan(0)
  })
})

describe("getTracker / removeTracker", () => {
  it("creates a new tracker on first call", () => {
    const tracker = getTracker("session-1", defaultConfig, "claude-opus-4-6")
    expect(tracker).toBeInstanceOf(SessionTracker)
  })

  it("returns the same tracker for the same session ID", () => {
    const first = getTracker("session-2", defaultConfig, "claude-opus-4-6")
    const second = getTracker("session-2", defaultConfig, "claude-opus-4-6")
    expect(first).toBe(second)
  })

  it("returns different trackers for different session IDs", () => {
    const a = getTracker("session-a", defaultConfig, "claude-opus-4-6")
    const b = getTracker("session-b", defaultConfig, "claude-opus-4-6")
    expect(a).not.toBe(b)
  })

  it("removes tracker when session is deleted", () => {
    const first = getTracker("session-del", defaultConfig, "claude-opus-4-6")
    first.processSystemPrompt(["test"])
    removeTracker("session-del")
    const second = getTracker("session-del", defaultConfig, "claude-opus-4-6")
    expect(second.getStats().messageCount).toBe(0)
  })
})
