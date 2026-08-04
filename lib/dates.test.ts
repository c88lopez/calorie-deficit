import { describe, expect, it } from "vitest";
import { localDayKey } from "./dates";

describe("localDayKey", () => {
  it("uses the user's timezone, not UTC", () => {
    // 2026-08-05T02:30Z is still Aug 4 in Buenos Aires (UTC-3)
    const instant = new Date("2026-08-05T02:30:00Z");
    expect(localDayKey(instant, "America/Argentina/Buenos_Aires")).toBe("2026-08-04");
    expect(localDayKey(instant, "UTC")).toBe("2026-08-05");
  });

  it("handles the day boundary exactly", () => {
    const beforeMidnight = new Date("2026-08-05T02:59:59Z");
    const afterMidnight = new Date("2026-08-05T03:00:00Z");
    const tz = "America/Argentina/Buenos_Aires";
    expect(localDayKey(beforeMidnight, tz)).toBe("2026-08-04");
    expect(localDayKey(afterMidnight, tz)).toBe("2026-08-05");
  });
});
