import { useMemo, useState } from "react";
import { data, aliases } from "../core/loadData";
import { detectFromText, type Detection } from "../core/detectFromText";
import { matchRequiredCodes } from "../core/match";
import { extractPdfText } from "../core/extractPdfText";
import { ResultPanel } from "./ResultPanel";

interface SelectableDetection extends Detection {
  selected: boolean;
}

export function PdfAnalysisTab() {
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [extracted, setExtracted] = useState<{
    text: string;
    pageCount: number;
    fileName: string;
  } | null>(null);
  const [detections, setDetections] = useState<SelectableDetection[]>([]);
  const [manualCode, setManualCode] = useState("");
  const [matched, setMatched] = useState<ReturnType<
    typeof matchRequiredCodes
  > | null>(null);
  const [showExtractedText, setShowExtractedText] = useState(false);
  const [pasteText, setPasteText] = useState("");

  const reset = () => {
    setExtracted(null);
    setDetections([]);
    setMatched(null);
    setError(null);
  };

  const processText = (
    text: string,
    meta: { source: string; pageCount?: number },
  ) => {
    setExtracted({
      text,
      pageCount: meta.pageCount ?? 0,
      fileName: meta.source,
    });
    const found = detectFromText(text, aliases);
    setDetections(found.map((d) => ({ ...d, selected: true })));
    setMatched(null);
  };

  const onFile = async (file: File | null) => {
    if (!file) return;
    reset();
    setExtracting(true);
    try {
      const r = await extractPdfText(file);
      processText(r.text, { source: file.name, pageCount: r.pageCount });
    } catch (e) {
      setError(e instanceof Error ? e.message : "알 수 없는 오류");
    } finally {
      setExtracting(false);
    }
  };

  const onPaste = () => {
    if (!pasteText.trim()) return;
    reset();
    processText(pasteText, { source: "(붙여넣은 텍스트)" });
  };

  const toggleDetection = (code: string) => {
    setDetections((prev) =>
      prev.map((d) =>
        d.code === code ? { ...d, selected: !d.selected } : d,
      ),
    );
  };

  const addManualCode = () => {
    const code = manualCode.trim();
    if (!code) return;
    if (detections.some((d) => d.code === code)) {
      setManualCode("");
      return;
    }
    setDetections((prev) => [
      ...prev,
      {
        code,
        matchedPhrase: "(수동 추가)",
        confidence: "low",
        selected: true,
      },
    ]);
    setManualCode("");
  };

  const runMatch = () => {
    const codes = detections.filter((d) => d.selected).map((d) => d.code);
    if (codes.length === 0) {
      setMatched(null);
      return;
    }
    setMatched(matchRequiredCodes(data, codes));
  };

  const truncatedText = useMemo(() => {
    if (!extracted) return "";
    return extracted.text.length > 500
      ? extracted.text.slice(0, 500) + "…"
      : extracted.text;
  }, [extracted]);

  const onCopy = () => {
    if (!matched) return;
    const lines = matched.rows.map(
      (r) =>
        `${r.displayStatus}\t${r.requiredCode}\t${r.nameKo}\t${r.reasonOrNote}`,
    );
    navigator.clipboard?.writeText(
      [
        `요약: 필수 ${matched.summary.requiredCount} / 가능 ${matched.summary.countByStatus.가능} / 조건부 ${matched.summary.countByStatus.조건부} / 불가 ${matched.summary.countByStatus.불가}`,
        "",
        "상태\t요구코드\t우리검사명\t사유",
        ...lines,
      ].join("\n"),
    );
  };

  return (
    <div className="panel">
      <h2>영문 PDF 분석 (브라우저 전용 · 비저장)</h2>
      <div className="note">
        업로드한 PDF 와 추출 텍스트는 브라우저 메모리에만 존재합니다. 새로고침
        시 사라집니다. 스캔(이미지) PDF 는 지원하지 않습니다.
      </div>

      <div className="upload-row">
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          disabled={extracting}
        />
        {extracting && <span className="note">PDF 추출 중…</span>}
        {error && <span className="error">⚠ {error}</span>}
      </div>

      <details className="paste-fallback">
        <summary>또는 영문 텍스트 직접 붙여넣기 (PDF 없을 때)</summary>
        <textarea
          rows={4}
          placeholder="예: Vision, Hearing, Urinalysis, Chest X-ray, QuantiFERON"
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
        />
        <button className="btn" onClick={onPaste}>
          텍스트로 분석
        </button>
      </details>

      {extracted && (
        <>
          <div className="extract-meta">
            <strong>{extracted.fileName}</strong>
            {extracted.pageCount > 0 && (
              <span className="note"> · {extracted.pageCount} 페이지</span>
            )}
            <button
              className="btn small"
              onClick={() => setShowExtractedText((v) => !v)}
            >
              {showExtractedText ? "원문 접기" : "원문 일부 펼치기"}
            </button>
          </div>
          {showExtractedText && (
            <pre className="extracted-text">{truncatedText}</pre>
          )}

          <h3 className="section-h">감지된 항목 ({detections.length}건)</h3>
          <div className="note">
            추출 결과는 참고용이며, 항목 선택·삭제·추가는 직원이 확인해야
            합니다.
          </div>

          <ul className="detection-list">
            {detections.map((d) => (
              <li key={d.code}>
                <label>
                  <input
                    type="checkbox"
                    checked={d.selected}
                    onChange={() => toggleDetection(d.code)}
                  />
                  <code>{d.code}</code>
                  <span className={`conf-${d.confidence}`}>{d.confidence}</span>
                  <span className="phrase">“{d.matchedPhrase}”</span>
                </label>
              </li>
            ))}
            {detections.length === 0 && (
              <li className="note">감지된 항목이 없습니다.</li>
            )}
          </ul>

          <div className="manual-row">
            <input
              type="text"
              placeholder="수동 코드 추가 (예: COLOR_VISION)"
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") addManualCode();
              }}
            />
            <button className="btn" onClick={addManualCode}>
              추가
            </button>
          </div>

          <div className="toolbar">
            <button className="btn primary" onClick={runMatch}>
              매칭 실행
            </button>
          </div>
        </>
      )}

      {matched && (
        <>
          <hr />
          <ResultPanel
            rows={matched.rows}
            summary={matched.summary}
            onPrint={() => window.print()}
            onCopy={onCopy}
          />
        </>
      )}
    </div>
  );
}
