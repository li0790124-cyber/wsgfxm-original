export interface BookingStayLike {
  id: number;
  status: "BOOKED" | "CHECKED_IN" | "CHECKED_OUT" | "CANCELLED";
  bed: { id: number };
  plannedMoveIn: string | null;
  plannedMoveOut?: string | null;
  person?: { name?: string };
}

const MIN_DATE = "0001-01-01";
const MAX_DATE = "9999-12-31";

export function validateStayDates(plannedMoveIn: string | null | undefined, plannedMoveOut: string | null | undefined): string | null {
  if (plannedMoveIn && plannedMoveOut && plannedMoveOut < plannedMoveIn) {
    return "计划退宿日期不得早于入住日期";
  }
  return null;
}

/** Mirrors the backend's half-open [plannedMoveIn, plannedMoveOut) rule: checkout day can be the next check-in day. */
export function stayRangesOverlap(
  aIn: string | null | undefined,
  aOut: string | null | undefined,
  bIn: string | null | undefined,
  bOut: string | null | undefined,
): boolean {
  const aStart = aIn || MIN_DATE;
  const aEnd = aOut || MAX_DATE;
  const bStart = bIn || MIN_DATE;
  const bEnd = bOut || MAX_DATE;
  return aStart < bEnd && bStart < aEnd;
}

export function findConflictingStay<T extends BookingStayLike>(
  stays: T[],
  bedId: number,
  plannedMoveIn: string | null | undefined,
  plannedMoveOut: string | null | undefined,
  excludeStayId?: number | null,
): T | undefined {
  return stays.find((stay) => stay.bed.id === bedId
    && (stay.status === "BOOKED" || stay.status === "CHECKED_IN")
    && stay.id !== excludeStayId
    && stayRangesOverlap(stay.plannedMoveIn, stay.plannedMoveOut, plannedMoveIn, plannedMoveOut));
}

export function stayRangeText(stay: Pick<BookingStayLike, "plannedMoveIn" | "plannedMoveOut">): string {
  const start = stay.plannedMoveIn || "未填入住";
  const end = stay.plannedMoveOut || "未填退宿";
  return `${start} 至 ${end}`;
}
