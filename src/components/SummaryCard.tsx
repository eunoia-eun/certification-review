import type { MatchSummary } from "../core/types";

interface Props {
  summary: MatchSummary;
}

export function SummaryCard({ summary }: Props) {
  return (
    <div className="summary" aria-label="상담용 요약">
      <div className="stat">
        <div className="label">필수 항목</div>
        <div className="value">{summary.requiredCount}</div>
      </div>
      <div className="stat ok">
        <div className="label">가능</div>
        <div className="value">{summary.countByStatus.가능}</div>
      </div>
      <div className="stat warn">
        <div className="label">조건부</div>
        <div className="value">{summary.countByStatus.조건부}</div>
      </div>
      <div className="stat bad">
        <div className="label">불가</div>
        <div className="value">{summary.countByStatus.불가}</div>
      </div>
    </div>
  );
}
