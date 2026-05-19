import type { MatchRow } from "../core/types";

interface Props {
  rows: MatchRow[];
}

export function AttentionList({ rows }: Props) {
  return (
    <div className="attention" aria-label="우리 불가 또는 대체 필요 항목">
      <h3>상담 시 별도 안내 필요 ({rows.length}건)</h3>
      <ul>
        {rows.map((r) => (
          <li key={r.requiredCode}>
            <span className={`badge ${r.displayStatus}`}>{r.displayStatus}</span>
            <strong> {r.nameKo}</strong>{" "}
            <code>{r.requiredCode}</code>
            <span className="gap-badge">{r.gapType}</span>
            <div className="note">{r.reasonOrNote}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
