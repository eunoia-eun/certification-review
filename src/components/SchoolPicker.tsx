import { useMemo, useState } from "react";
import type { School } from "../core/types";

interface Props {
  schools: School[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function SchoolPicker({ schools, selectedId, onSelect }: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return schools;
    return schools.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.country.toLowerCase().includes(q),
    );
  }, [schools, query]);

  return (
    <div>
      <div className="school-search">
        <input
          type="text"
          placeholder="이름·국가·ID 검색"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="학교 검색"
        />
      </div>
      <div className="school-list">
        {filtered.length === 0 && (
          <div className="empty">검색 결과 없음</div>
        )}
        {filtered.map((s) => (
          <button
            key={s.id}
            className={`school-item${selectedId === s.id ? " active" : ""}`}
            onClick={() => onSelect(s.id)}
          >
            <div className="name">{s.name}</div>
            <div className="country">
              {s.country} · {s.id}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
