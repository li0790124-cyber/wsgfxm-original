import { describe, expect, it } from "vitest";
import { findConflictingStay, stayRangeText, stayRangesOverlap, validateStayDates } from "./dormitoryBooking";

const stay = (id: number, bedId: number, inDate: string | null, outDate: string | null, status: "BOOKED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED" = "BOOKED") => ({
  id,
  status,
  bed: { id: bedId },
  plannedMoveIn: inDate,
  plannedMoveOut: outDate,
  person: { name: `住客${id}` },
});

describe("dormitory booking date rules", () => {
  it("rejects a checkout date earlier than the check-in date", () => {
    expect(validateStayDates("2026-12-05", "2026-12-01")).toBe("计划退宿日期不得早于入住日期");
    expect(validateStayDates("2026-12-01", "2026-12-01")).toBeNull();
    expect(validateStayDates("2026-12-01", "")).toBeNull();
  });

  it("allows same-day checkout and next check-in but rejects real overlaps", () => {
    expect(stayRangesOverlap("2026-09-01", "2026-09-07", "2026-09-07", "2026-09-11")).toBe(false);
    expect(stayRangesOverlap("2026-09-01", "2026-09-07", "2026-09-08", "2026-09-11")).toBe(false);
    expect(stayRangesOverlap("2026-09-01", "2026-09-07", "2026-09-06", "2026-09-11")).toBe(true);
    expect(stayRangesOverlap("2026-09-01", "2026-09-07", "2026-09-05", "2026-09-06")).toBe(true);
  });

  it("treats open-ended dates as unbounded like the backend", () => {
    expect(stayRangesOverlap(null, null, "2026-09-08", "2026-09-11")).toBe(true);
    expect(stayRangesOverlap("2026-09-01", null, "2026-09-08", "2026-09-11")).toBe(true);
    expect(stayRangesOverlap("2026-09-01", "2026-09-07", null, null)).toBe(true);
  });

  it("only checks active stays on the selected bed and excludes the stay being edited", () => {
    const stays = [
      stay(1, 10, "2026-09-01", "2026-09-07"),
      stay(2, 10, "2026-09-10", "2026-09-12", "CHECKED_OUT"),
      stay(3, 11, "2026-09-01", "2026-09-07"),
      stay(4, 10, "2026-09-01", "2026-09-07", "CHECKED_IN"),
    ];
    expect(findConflictingStay(stays, 10, "2026-09-08", "2026-09-09")).toBeUndefined();
    expect(findConflictingStay(stays, 10, "2026-09-07", "2026-09-09")).toBeUndefined();
    expect(findConflictingStay(stays, 10, "2026-09-06", "2026-09-09")?.id).toBe(1);
    expect(findConflictingStay(stays, 10, "2026-09-01", "2026-09-07", 1)?.id).toBe(4);
    expect(findConflictingStay(stays, 10, "2026-09-01", "2026-09-07", 4)?.id).toBe(1);
  });

  it("formats stay ranges for conflict messages", () => {
    expect(stayRangeText({ plannedMoveIn: "2026-09-01", plannedMoveOut: "2026-09-07" })).toBe("2026-09-01 至 2026-09-07");
    expect(stayRangeText({ plannedMoveIn: null, plannedMoveOut: null })).toBe("未填入住 至 未填退宿");
  });
});
