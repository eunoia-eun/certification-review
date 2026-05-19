import { loadDataFromFs } from "./loadFs";
import { matchSchool } from "../core/match";
import type { MatchRow } from "../core/types";

function pad(s: string, n: number) {
  const w = visualWidth(s);
  return s + " ".repeat(Math.max(0, n - w));
}

// 한글 문자는 2칸 너비로 취급해 콘솔 정렬을 맞춤
function visualWidth(s: string): number {
  let w = 0;
  for (const ch of s) {
    const code = ch.codePointAt(0) ?? 0;
    if (
      (code >= 0x1100 && code <= 0x115f) ||
      (code >= 0x2e80 && code <= 0x9fff) ||
      (code >= 0xa960 && code <= 0xa97f) ||
      (code >= 0xac00 && code <= 0xd7a3) ||
      (code >= 0xf900 && code <= 0xfaff) ||
      (code >= 0xff00 && code <= 0xff60)
    ) {
      w += 2;
    } else {
      w += 1;
    }
  }
  return w;
}

function printRow(r: MatchRow) {
  const status = pad(r.displayStatus, 6);
  const code = pad(r.requiredCode, 18);
  const name = pad(r.nameKo, 36);
  console.log(`  ${status} ${code} ${name}  ${r.reasonOrNote}`);
}

function main() {
  const schoolId = process.argv[2];
  if (!schoolId) {
    console.error("사용법: npm run school:match -- <SCHOOL_ID>");
    console.error("예시: npm run school:match -- XLIS");
    process.exit(2);
  }

  const data = loadDataFromFs();
  const result = matchSchool(data, schoolId);

  console.log(`학교: ${result.school.name}  (${result.school.country})`);
  console.log(`ID: ${result.school.id}`);
  if (result.school.schoolNotes) {
    console.log(`메모: ${result.school.schoolNotes}`);
  }
  console.log("");

  const s = result.summary;
  console.log("[요약]");
  console.log(`  필수 항목 수: ${s.requiredCount}`);
  console.log(
    `  가능 ${s.countByStatus.가능} / 조건부 ${s.countByStatus.조건부} / 불가 ${s.countByStatus.불가}`,
  );
  console.log("");

  if (s.needsAttention.length > 0) {
    console.log("[우리 불가 · 대체 필요 · 조건부]");
    for (const r of s.needsAttention) {
      console.log(
        `  - [${r.displayStatus}] ${r.requiredCode} (${r.nameKo}) — gapType:${r.gapType}`,
      );
      console.log(`      ${r.reasonOrNote}`);
    }
    console.log("");
  }

  console.log("[상세 표]");
  console.log(
    `  ${pad("상태", 6)} ${pad("요구 코드", 18)} ${pad("우리 검사명", 36)}  사유/주의`,
  );
  console.log(`  ${"-".repeat(80)}`);
  for (const r of result.rows) {
    printRow(r);
  }
  console.log("");
  console.log(
    "본 결과는 의학적 진단이나 법적 효력을 갖지 않는 내부 상담 보조 자료입니다.",
  );
}

main();
