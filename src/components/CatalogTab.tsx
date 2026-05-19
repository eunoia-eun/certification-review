import { useMemo, useState } from "react";
import { data } from "../core/loadData";
import type { Category, TestStatus } from "../core/types";

type CategoryFilter = "전체" | Category;
type StatusFilter = "전체" | TestStatus;

export function CatalogTab() {
  const [category, setCategory] = useState<CategoryFilter>("전체");
  const [status, setStatus] = useState<StatusFilter>("전체");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.tests.filter((t) => {
      if (category !== "전체" && t.category !== category) return false;
      if (status !== "전체" && t.status !== status) return false;
      if (!q) return true;
      return (
        t.code.toLowerCase().includes(q) ||
        t.nameKo.toLowerCase().includes(q) ||
        t.note.toLowerCase().includes(q)
      );
    });
  }, [category, status, query]);

  return (
    <div className="panel">
      <div className="catalog-toolbar">
        <input
          type="text"
          placeholder="코드·이름·메모 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Segmented
          label="구분"
          value={category}
          options={["전체", "기본", "추가"]}
          onChange={(v) => setCategory(v as CategoryFilter)}
        />
        <Segmented
          label="가능 여부"
          value={status}
          options={["전체", "가능", "조건부", "불가"]}
          onChange={(v) => setStatus(v as StatusFilter)}
        />
        <span className="note">총 {rows.length}개</span>
      </div>

      <table className="detail" aria-label="당원 검사 카탈로그">
        <thead>
          <tr>
            <th style={{ width: 120 }}>코드</th>
            <th style={{ width: 240 }}>검사명</th>
            <th style={{ width: 70 }}>구분</th>
            <th style={{ width: 70 }}>상태</th>
            <th>안내</th>
            <th style={{ width: 180 }}>본인부담 · 준비</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t) => (
            <tr key={t.code}>
              <td>
                <code>{t.code}</code>
              </td>
              <td>{t.nameKo}</td>
              <td>{t.category}</td>
              <td>
                <span className={`badge ${t.status}`}>{t.status}</span>
              </td>
              <td>{t.note}</td>
              <td>
                <div>{t.copayNote}</div>
                {t.prepNote && (
                  <div className="note">준비: {t.prepNote}</div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

interface SegProps {
  label: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
}

function Segmented({ label, value, options, onChange }: SegProps) {
  return (
    <div className="segmented" role="group" aria-label={label}>
      <span className="seg-label">{label}</span>
      {options.map((o) => (
        <button
          key={o}
          className={`seg-btn${value === o ? " active" : ""}`}
          onClick={() => onChange(o)}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
