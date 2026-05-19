import type { DataBundle, Category, TestStatus, GapType } from "./types";

const ALLOWED_CATEGORIES: Category[] = ["기본", "추가"];
const ALLOWED_TEST_STATUS: TestStatus[] = ["가능", "불가", "조건부"];
const ALLOWED_GAP_TYPES: GapType[] = ["커버됨", "우리불가", "대체필요"];
const REQUIRED_SCHOOL_IDS = ["XLIS", "SEISEN"];

export interface ValidationIssue {
  level: "error" | "warning";
  where: string;
  message: string;
}

export function validate(data: DataBundle): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  // tests
  const testCodes = new Set<string>();
  for (const t of data.tests) {
    const where = `tests[${t.code ?? "?"}]`;
    if (!t.code) issues.push({ level: "error", where, message: "code 누락" });
    if (!t.nameKo) issues.push({ level: "error", where, message: "nameKo 누락" });
    if (!ALLOWED_CATEGORIES.includes(t.category)) {
      issues.push({
        level: "error",
        where,
        message: `category 잘못됨: ${t.category} (허용: ${ALLOWED_CATEGORIES.join("|")})`,
      });
    }
    if (!ALLOWED_TEST_STATUS.includes(t.status)) {
      issues.push({
        level: "error",
        where,
        message: `status 잘못됨: ${t.status}`,
      });
    }
    if (t.code) {
      if (testCodes.has(t.code)) {
        issues.push({ level: "error", where, message: "code 중복" });
      }
      testCodes.add(t.code);
    }
  }

  // schools
  const schoolIds = new Set<string>();
  for (const s of data.schools) {
    const where = `schools[${s.id ?? "?"}]`;
    if (!s.id) issues.push({ level: "error", where, message: "id 누락" });
    if (!s.name) issues.push({ level: "error", where, message: "name 누락" });
    if (!s.country) issues.push({ level: "error", where, message: "country 누락" });
    if (!Array.isArray(s.requiredTestCodes) || s.requiredTestCodes.length === 0) {
      issues.push({ level: "error", where, message: "requiredTestCodes 비어있음" });
    }
    if (s.id) {
      if (schoolIds.has(s.id)) {
        issues.push({ level: "error", where, message: "id 중복" });
      }
      schoolIds.add(s.id);
    }
  }

  for (const required of REQUIRED_SCHOOL_IDS) {
    if (!schoolIds.has(required)) {
      issues.push({
        level: "error",
        where: "schools",
        message: `필수 샘플 학교 누락: ${required}`,
      });
    }
  }

  // mappings — 학교의 모든 requiredCode가 매핑되어 있어야 함
  for (const s of data.schools) {
    for (const code of s.requiredTestCodes ?? []) {
      const m = data.mappings.find(
        (mm) => mm.schoolId === s.id && mm.requiredCode === code,
      );
      if (!m) {
        issues.push({
          level: "error",
          where: `mappings[${s.id}/${code}]`,
          message: "매핑 누락",
        });
        continue;
      }
      if (!ALLOWED_GAP_TYPES.includes(m.gapType)) {
        issues.push({
          level: "error",
          where: `mappings[${s.id}/${code}]`,
          message: `gapType 잘못됨: ${m.gapType}`,
        });
      }
      if (m.gapType === "커버됨" || m.gapType === "대체필요") {
        if (!m.ourTestCode) {
          issues.push({
            level: "error",
            where: `mappings[${s.id}/${code}]`,
            message: `gapType=${m.gapType} 인데 ourTestCode 누락`,
          });
        } else if (!testCodes.has(m.ourTestCode)) {
          issues.push({
            level: "error",
            where: `mappings[${s.id}/${code}]`,
            message: `ourTestCode "${m.ourTestCode}" 가 tests에 존재하지 않음`,
          });
        }
      }
      if (m.gapType === "우리불가" && m.ourTestCode) {
        issues.push({
          level: "warning",
          where: `mappings[${s.id}/${code}]`,
          message: "gapType=우리불가 인데 ourTestCode가 채워져 있음",
        });
      }
      if (!m.message) {
        issues.push({
          level: "warning",
          where: `mappings[${s.id}/${code}]`,
          message: "message 비어있음",
        });
      }
    }
  }

  // 고아 매핑(존재하지 않는 학교/code) 경고
  for (const m of data.mappings) {
    const school = data.schools.find((s) => s.id === m.schoolId);
    if (!school) {
      issues.push({
        level: "warning",
        where: `mappings[${m.schoolId}/${m.requiredCode}]`,
        message: "존재하지 않는 학교 ID",
      });
      continue;
    }
    if (!school.requiredTestCodes.includes(m.requiredCode)) {
      issues.push({
        level: "warning",
        where: `mappings[${m.schoolId}/${m.requiredCode}]`,
        message: "학교의 requiredTestCodes에 없는 항목",
      });
    }
  }

  return issues;
}
