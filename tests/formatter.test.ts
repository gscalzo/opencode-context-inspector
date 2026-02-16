import { describe, it, expect } from "vitest"
import {
  formatBudgetTable,
  formatSessionSummary,
  formatThresholdWarning,
  formatBudgetToolResponse,
} from "../src/formatter.js"
import type { BudgetSnapshot, SessionStats } from "../src/types.js"

describe("formatBudgetTable", () => {
  const snapshot: BudgetSnapshot = {
    model: "claude-opus-4-6",
    contextWindow: 200_000,
    entries: [
      { label: "MCP: github", tokens: 18200, percentage: 9.1 },
      { label: "Agent (coder)", tokens: 4200, percentage: 2.1 },
      { label: "Built-in tools", tokens: 3600, percentage: 1.8 },
      { label: "Skills", tokens: 2400, percentage: 1.2 },
      { label: "Rules/Instructions", tokens: 1800, percentage: 0.9 },
      { label: "Custom tools", tokens: 800, percentage: 0.4 },
      { label: "Unknown", tokens: 1200, percentage: 0.6 },
    ],
    systemPromptTotal: 32200,
    conversationTokens: 42000,
    availableTokens: 125800,
  }

  it("includes model name and context window", () => {
    const table = formatBudgetTable(snapshot, true)
    expect(table).toContain("claude-opus-4-6")
    expect(table).toContain("200K")
  })

  it("includes all entry labels", () => {
    const table = formatBudgetTable(snapshot, true)
    expect(table).toContain("MCP: github")
    expect(table).toContain("Agent (coder)")
    expect(table).toContain("Built-in tools")
    expect(table).toContain("Skills")
    expect(table).toContain("Custom tools")
    expect(table).toContain("Unknown")
  })

  it("includes system prompt total", () => {
    const table = formatBudgetTable(snapshot, true)
    expect(table).toContain("System prompt total")
    expect(table).toContain("32,200")
  })

  it("includes conversation and available", () => {
    const table = formatBudgetTable(snapshot, true)
    expect(table).toContain("Conversation so far")
    expect(table).toContain("42,000")
    expect(table).toContain("Available")
    expect(table).toContain("125,800")
  })

  it("works without bar chart", () => {
    const table = formatBudgetTable(snapshot, false)
    expect(table).toContain("MCP: github")
    expect(table).toContain("18,200")
  })
})

describe("formatSessionSummary", () => {
  const stats: SessionStats = {
    messageCount: 24,
    totalInputTokens: 384000,
    totalOutputTokens: 52000,
    startTime: Date.now() - 18 * 60 * 1000,
    compactionCount: 2,
    toolCalls: [
      { server: "github", toolName: "github_list_repos", responseTokens: 2000, timestamp: Date.now() },
      { server: "github", toolName: "github_get_issue", responseTokens: 1500, timestamp: Date.now() },
      { server: "context7", toolName: "context7_search", responseTokens: 800, timestamp: Date.now() },
    ],
    lastSystemPromptTokens: 35300,
    lastConversationTokens: 42000,
  }

  it("includes message count", () => {
    const summary = formatSessionSummary(stats, "claude-opus-4-6")
    expect(summary).toContain("24")
  })

  it("includes token totals", () => {
    const summary = formatSessionSummary(stats, "claude-opus-4-6")
    expect(summary).toContain("384,000")
    expect(summary).toContain("52,000")
  })

  it("includes compaction count", () => {
    const summary = formatSessionSummary(stats, "claude-opus-4-6")
    expect(summary).toContain("2")
  })

  it("includes MCP tool call costs", () => {
    const summary = formatSessionSummary(stats, "claude-opus-4-6")
    expect(summary).toContain("github")
    expect(summary).toContain("context7")
  })
})

describe("formatThresholdWarning", () => {
  it("formats a warn-level alert", () => {
    const msg = formatThresholdWarning("warn", 0.72, {
      label: "MCP: github",
      tokens: 18200,
      percentage: 9.1,
    })
    expect(msg).toContain("WARNING")
    expect(msg).toContain("72%")
    expect(msg).toContain("MCP: github")
  })

  it("formats a critical-level alert", () => {
    const msg = formatThresholdWarning("critical", 0.91, {
      label: "Conversation",
      tokens: 140000,
      percentage: 70,
    })
    expect(msg).toContain("CRITICAL")
    expect(msg).toContain("91%")
  })

  it("works without top consumer", () => {
    const msg = formatThresholdWarning("warn", 0.75)
    expect(msg).toContain("WARNING")
    expect(msg).toContain("75%")
  })
})

describe("formatBudgetToolResponse", () => {
  it("formats a readable budget report", () => {
    const snapshot: BudgetSnapshot = {
      model: "claude-opus-4-6",
      contextWindow: 200_000,
      entries: [
        { label: "MCP: github", tokens: 18200, percentage: 9.1 },
        { label: "Agent", tokens: 4200, percentage: 2.1 },
      ],
      systemPromptTotal: 22400,
      conversationTokens: 42000,
      availableTokens: 135600,
    }

    const result = formatBudgetToolResponse(snapshot)
    expect(result).toContain("claude-opus-4-6")
    expect(result).toContain("200K")
    expect(result).toContain("MCP: github")
    expect(result).toContain("18,200")
    expect(result).toContain("System prompt total")
    expect(result).toContain("Available")
  })
})
