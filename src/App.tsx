import { useState } from "react";
import { RegisteredSchoolsTab } from "./components/RegisteredSchoolsTab";
import { PdfAnalysisTab } from "./components/PdfAnalysisTab";
import { CatalogTab } from "./components/CatalogTab";

type Tab = "schools" | "pdf" | "catalog";

const TABS: { id: Tab; label: string }[] = [
  { id: "schools", label: "등록 학교" },
  { id: "pdf", label: "PDF 분석" },
  { id: "catalog", label: "당원 검사" },
];

export function App() {
  const [tab, setTab] = useState<Tab>("schools");

  return (
    <div className="app">
      <header className="app-header">
        <h1>학교 건강확인서 상담 보조</h1>
        <div className="subtitle">
          내부 직원용 · 학교 요구 항목과 당원 제공 검사 매칭
        </div>
        <nav className="tabs" role="tablist">
          {TABS.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              className={`tab${tab === t.id ? " active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="app-main app-main-tabs">
        {tab === "schools" && <RegisteredSchoolsTab />}
        {tab === "pdf" && <PdfAnalysisTab />}
        {tab === "catalog" && <CatalogTab />}
      </main>

      <footer className="app-footer">
        본 도구는 학교 양식과 당원 제공 항목을 매칭해 보여주는 내부 상담 보조
        자료이며, 의학적 진단이나 법적 효력을 갖지 않습니다. 최종 발급 여부는
        담당의 판단을 따릅니다.
      </footer>
    </div>
  );
}
