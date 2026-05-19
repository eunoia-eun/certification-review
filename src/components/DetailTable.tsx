import type { MatchRow } from "../core/types";

interface Props {
  rows: MatchRow[];
}

export function DetailTable({ rows }: Props) {
  return (
    <table className="detail" aria-label="상세 매칭 표">
      <thead>
        <tr>
          <th style={{ width: 70 }}>상태</th>
          <th style={{ width: 120 }}>요구 코드</th>
          <th style={{ width: 240 }}>우리 검사명 / 구분</th>
          <th>사유 · 주의</th>
          <th style={{ width: 180 }}>본인부담 · 준비</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.requiredCode}>
            <td>
              <span className={`badge ${r.displayStatus}`}>
                {r.displayStatus}
              </span>
            </td>
            <td>
              <code>{r.requiredCode}</code>
              <div className="note">{r.gapType}</div>
            </td>
            <td>
              {r.nameKo}
              {r.category && <div className="note">{r.category}</div>}
            </td>
            <td>{r.reasonOrNote}</td>
            <td>
              <div>{r.copayNote}</div>
              {r.prepNote && <div className="note">준비: {r.prepNote}</div>}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
