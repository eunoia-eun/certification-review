import type {
  DataBundle,
  Mapping,
  MatchResult,
  MatchRow,
  MatchSummary,
  School,
  Test,
  TestStatus,
} from "./types";

export function findSchool(data: DataBundle, schoolId: string): School | null {
  return data.schools.find((s) => s.id === schoolId) ?? null;
}

function buildRowFromMapping(
  data: DataBundle,
  mapping: Mapping,
  requiredCode: string,
): MatchRow {
  const ourTest: Test | null = mapping.ourTestCode
    ? (data.tests.find((t) => t.code === mapping.ourTestCode) ?? null)
    : null;

  let displayStatus: TestStatus;
  if (mapping.gapType === "우리불가") {
    displayStatus = "불가";
  } else if (mapping.gapType === "대체필요") {
    displayStatus = "조건부";
  } else {
    // 커버됨
    displayStatus = ourTest ? ourTest.status : "불가";
  }

  const reasonParts: string[] = [];
  if (mapping.message) reasonParts.push(mapping.message);
  if (ourTest?.note) reasonParts.push(ourTest.note);

  return {
    requiredCode,
    ourTest,
    displayStatus,
    category: ourTest?.category ?? null,
    nameKo: ourTest?.nameKo ?? requiredCode,
    gapType: mapping.gapType,
    reasonOrNote: reasonParts.join(" / "),
    copayNote: ourTest?.copayNote ?? "—",
    prepNote: ourTest?.prepNote,
  };
}

function missingMappingRow(requiredCode: string): MatchRow {
  return {
    requiredCode,
    ourTest: null,
    displayStatus: "불가",
    category: null,
    nameKo: requiredCode,
    gapType: "우리불가",
    reasonOrNote: "매핑 미정의 — data/mappings.json에 항목 추가 필요.",
    copayNote: "—",
  };
}

function buildSummary(rows: MatchRow[]): MatchSummary {
  const countByStatus: Record<TestStatus, number> = {
    가능: 0,
    불가: 0,
    조건부: 0,
  };
  for (const row of rows) countByStatus[row.displayStatus]++;
  return {
    requiredCount: rows.length,
    countByStatus,
    needsAttention: rows.filter((r) => r.displayStatus !== "가능"),
  };
}

export function matchSchool(data: DataBundle, schoolId: string): MatchResult {
  const school = findSchool(data, schoolId);
  if (!school) {
    throw new Error(`학교를 찾을 수 없음: ${schoolId}`);
  }

  const rows: MatchRow[] = school.requiredTestCodes.map((requiredCode) => {
    const mapping = data.mappings.find(
      (m) => m.schoolId === schoolId && m.requiredCode === requiredCode,
    );
    if (!mapping) return missingMappingRow(requiredCode);
    return buildRowFromMapping(data, mapping, requiredCode);
  });

  return { school, rows, summary: buildSummary(rows) };
}

export interface MatchRequiredCodesResult {
  rows: MatchRow[];
  summary: MatchSummary;
}

export interface MatchRequiredCodesOptions {
  schoolId?: string;
}

/**
 * 학교 ID 없이 임의의 requiredCode 배열에 대해 매칭한다.
 * - schoolId 지정 시: 기존 matchSchool과 동일 규칙으로 mappings를 조회
 * - schoolId 미지정 시: requiredCode가 tests.json의 code와 일치하면 "커버됨" 으로 간주
 *   카탈로그에 없는 코드는 "불가" + 안내 메시지로 표시
 */
export function matchRequiredCodes(
  data: DataBundle,
  requiredCodes: string[],
  options: MatchRequiredCodesOptions = {},
): MatchRequiredCodesResult {
  const { schoolId } = options;

  const rows: MatchRow[] = requiredCodes.map((requiredCode) => {
    if (schoolId) {
      const mapping = data.mappings.find(
        (m) => m.schoolId === schoolId && m.requiredCode === requiredCode,
      );
      if (!mapping) return missingMappingRow(requiredCode);
      return buildRowFromMapping(data, mapping, requiredCode);
    }

    // schoolId 없는 케이스 — tests.json 직접 일치
    const ourTest = data.tests.find((t) => t.code === requiredCode) ?? null;
    if (!ourTest) {
      return {
        requiredCode,
        ourTest: null,
        displayStatus: "불가",
        category: null,
        nameKo: requiredCode,
        gapType: "우리불가",
        reasonOrNote:
          "당원 검사 카탈로그에 없음 — mappings 또는 tests 추가 필요.",
        copayNote: "—",
      };
    }

    const synthetic: Mapping = {
      schoolId: "",
      requiredCode,
      ourTestCode: ourTest.code,
      gapType: "커버됨",
      message: "당원 검사 카탈로그에서 동일 코드로 식별.",
    };
    return buildRowFromMapping(data, synthetic, requiredCode);
  });

  return { rows, summary: buildSummary(rows) };
}
