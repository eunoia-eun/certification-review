import { useMemo, useState } from "react";
import { data } from "../core/loadData";
import { matchSchool } from "../core/match";
import { SchoolPicker } from "./SchoolPicker";
import { ResultPanel } from "./ResultPanel";

export function RegisteredSchoolsTab() {
  const [schoolId, setSchoolId] = useState<string | null>(null);

  const result = useMemo(
    () => (schoolId ? matchSchool(data, schoolId) : null),
    [schoolId],
  );

  const onCopy = () => {
    if (!result) return;
    const lines = result.rows.map(
      (r) =>
        `${r.displayStatus}\t${r.requiredCode}\t${r.nameKo}\t${r.reasonOrNote}`,
    );
    navigator.clipboard?.writeText(
      [
        `학교: ${result.school.name} (${result.school.country})`,
        `요약: 필수 ${result.summary.requiredCount} / 가능 ${result.summary.countByStatus.가능} / 조건부 ${result.summary.countByStatus.조건부} / 불가 ${result.summary.countByStatus.불가}`,
        "",
        "상태\t요구코드\t우리검사명\t사유",
        ...lines,
      ].join("\n"),
    );
  };

  return (
    <div className="tab-layout">
      <aside>
        <div className="panel">
          <h2>학교 선택</h2>
          <SchoolPicker
            schools={data.schools}
            selectedId={schoolId}
            onSelect={setSchoolId}
          />
        </div>
      </aside>

      <section>
        {!result && (
          <div className="panel empty">
            왼쪽에서 학교를 선택하면 매칭 결과가 표시됩니다.
          </div>
        )}
        {result && (
          <div className="panel">
            <ResultPanel
              rows={result.rows}
              summary={result.summary}
              heading={`${result.school.name} · ${result.school.country} · ${result.school.id}`}
              subheading={result.school.schoolNotes}
              onPrint={() => window.print()}
              onCopy={onCopy}
            />
          </div>
        )}
      </section>
    </div>
  );
}
