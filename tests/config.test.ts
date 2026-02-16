import { describe, it, expect } from "vitest"
import { parseConfig, shouldLog } from "../src/config.js"

describe("parseConfig", () => {
  it("returns defaults when no input provided", () => {
    const config = parseConfig()
    expect(config.logLevel).toBe("info")
    expect(config.logOnEveryMessage).toBe(true)
    expect(config.showBarChart).toBe(true)
    expect(config.trackToolCallResults).toBe(true)
    expect(config.warnThreshold).toBe(0.7)
    expect(config.criticalThreshold).toBe(0.9)
    expect(config.customSegmentPatterns).toEqual({})
    expect(config.model).toBeUndefined()
    expect(config.contextWindow).toBeUndefined()
  })

  it("returns defaults for empty object", () => {
    const config = parseConfig({})
    expect(config.logLevel).toBe("info")
  })

  it("accepts valid model override", () => {
    const config = parseConfig({ model: "gpt-4o" })
    expect(config.model).toBe("gpt-4o")
  })

  it("ignores empty model string", () => {
    const config = parseConfig({ model: "" })
    expect(config.model).toBeUndefined()
  })

  it("accepts valid context window override", () => {
    const config = parseConfig({ contextWindow: 50000 })
    expect(config.contextWindow).toBe(50000)
  })

  it("ignores invalid context window values", () => {
    expect(parseConfig({ contextWindow: -1 }).contextWindow).toBeUndefined()
    expect(parseConfig({ contextWindow: 0 }).contextWindow).toBeUndefined()
    expect(parseConfig({ contextWindow: "abc" }).contextWindow).toBeUndefined()
  })

  it("accepts valid log levels", () => {
    expect(parseConfig({ logLevel: "debug" }).logLevel).toBe("debug")
    expect(parseConfig({ logLevel: "warn" }).logLevel).toBe("warn")
    expect(parseConfig({ logLevel: "error" }).logLevel).toBe("error")
  })

  it("ignores invalid log levels", () => {
    expect(parseConfig({ logLevel: "invalid" }).logLevel).toBe("info")
    expect(parseConfig({ logLevel: 42 }).logLevel).toBe("info")
  })

  it("accepts boolean toggles", () => {
    const config = parseConfig({
      logOnEveryMessage: false,
      showBarChart: false,
      trackToolCallResults: false,
    })
    expect(config.logOnEveryMessage).toBe(false)
    expect(config.showBarChart).toBe(false)
    expect(config.trackToolCallResults).toBe(false)
  })

  it("ignores non-boolean toggles", () => {
    const config = parseConfig({
      logOnEveryMessage: "yes",
      showBarChart: 1,
    })
    expect(config.logOnEveryMessage).toBe(true) // default
    expect(config.showBarChart).toBe(true) // default
  })

  it("accepts valid thresholds", () => {
    const config = parseConfig({
      warnThreshold: 0.5,
      criticalThreshold: 0.8,
    })
    expect(config.warnThreshold).toBe(0.5)
    expect(config.criticalThreshold).toBe(0.8)
  })

  it("ignores out-of-range thresholds", () => {
    expect(parseConfig({ warnThreshold: 0 }).warnThreshold).toBe(0.7)
    expect(parseConfig({ warnThreshold: 1.5 }).warnThreshold).toBe(0.7)
    expect(parseConfig({ criticalThreshold: -0.1 }).criticalThreshold).toBe(0.9)
  })

  it("parses custom segment patterns", () => {
    const config = parseConfig({
      customSegmentPatterns: {
        "my-section": "pattern-regex",
        ignored: 42, // non-string values ignored
      },
    })
    expect(config.customSegmentPatterns).toEqual({ "my-section": "pattern-regex" })
  })
})

describe("shouldLog", () => {
  it("respects log level hierarchy", () => {
    expect(shouldLog("debug", "debug")).toBe(true)
    expect(shouldLog("info", "debug")).toBe(true)
    expect(shouldLog("warn", "debug")).toBe(true)
    expect(shouldLog("error", "debug")).toBe(true)

    expect(shouldLog("debug", "info")).toBe(false)
    expect(shouldLog("info", "info")).toBe(true)
    expect(shouldLog("warn", "info")).toBe(true)

    expect(shouldLog("debug", "error")).toBe(false)
    expect(shouldLog("info", "error")).toBe(false)
    expect(shouldLog("warn", "error")).toBe(false)
    expect(shouldLog("error", "error")).toBe(true)
  })
})
