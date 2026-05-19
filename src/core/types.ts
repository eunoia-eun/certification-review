export type Category = "기본" | "추가";
export type TestStatus = "가능" | "불가" | "조건부";
export type GapType = "커버됨" | "우리불가" | "대체필요";

export interface Test {
  code: string;
  nameKo: string;
  category: Category;
  status: TestStatus;
  note: string;
  copayNote: string;
  prepNote?: string;
}

export interface School {
  id: string;
  name: string;
  country: string;
  requiredTestCodes: string[];
  schoolNotes?: string;
}

export interface Mapping {
  schoolId: string;
  requiredCode: string;
  ourTestCode: string | null;
  gapType: GapType;
  message: string;
}

export interface MatchRow {
  requiredCode: string;
  ourTest: Test | null;
  displayStatus: TestStatus;
  category: Category | null;
  nameKo: string;
  gapType: GapType;
  reasonOrNote: string;
  copayNote: string;
  prepNote?: string;
}

export interface MatchSummary {
  requiredCount: number;
  countByStatus: Record<TestStatus, number>;
  needsAttention: MatchRow[];
}

export interface MatchResult {
  school: School;
  rows: MatchRow[];
  summary: MatchSummary;
}

export interface DataBundle {
  tests: Test[];
  schools: School[];
  mappings: Mapping[];
}
