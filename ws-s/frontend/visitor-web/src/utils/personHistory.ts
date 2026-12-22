import { editableGender } from "./dormitoryOccupancy";

export interface PersonHistorySource {
  name?: string | null;
  centerName?: string | null;
  department?: string | null;
  gender?: string | null;
  category?: string | null;
  positionName?: string | null;
  rankName?: string | null;
}

export interface PersonHistoryFields {
  name: string;
  centerName: string;
  department: string;
  gender: "" | "男" | "女";
  category: string;
  positionName: string;
  rankName: string;
}

const PLACEHOLDER_VALUES = new Set(["未填写", "未分类"]);

function cleanText(value: string | null | undefined): string {
  const text = (value ?? "").trim();
  return PLACEHOLDER_VALUES.has(text) ? "" : text;
}

function matchKey(value: string | null | undefined): string {
  return (value ?? "").replace(/\s+/g, "");
}

function toHistoryFields(person: PersonHistorySource | undefined): PersonHistoryFields | null {
  const name = cleanText(person?.name);
  if (!name) return null;
  return {
    name,
    centerName: cleanText(person?.centerName),
    department: cleanText(person?.department),
    gender: editableGender(person?.gender),
    category: cleanText(person?.category),
    positionName: cleanText(person?.positionName),
    rankName: cleanText(person?.rankName),
  };
}

/**
 * Looks up a person's historical dormitory stay snapshot by exact name.
 * Stays are searched first (most recent record first, blanks filled from older
 * matches), then the people archive is used as a fallback for missing fields.
 * Only returns form fields; callers decide whether to apply them.
 */
export function findPersonHistory(
  name: string,
  stays: Array<{ person: PersonHistorySource }>,
  people: PersonHistorySource[],
): PersonHistoryFields | null {
  const key = matchKey(name);
  if (!key) return null;
  const candidates: PersonHistoryFields[] = [];
  for (const source of [...stays.map((stay) => stay.person), ...people]) {
    if (matchKey(source?.name) !== key) continue;
    const fields = toHistoryFields(source);
    if (fields) candidates.push(fields);
  }
  if (!candidates.length) return null;
  const merged = { ...candidates[0] };
  for (const candidate of candidates.slice(1)) {
    if (!merged.centerName) merged.centerName = candidate.centerName;
    if (!merged.department) merged.department = candidate.department;
    if (!merged.gender) merged.gender = candidate.gender;
    if (!merged.category) merged.category = candidate.category;
    if (!merged.positionName) merged.positionName = candidate.positionName;
    if (!merged.rankName) merged.rankName = candidate.rankName;
  }
  return merged;
}
