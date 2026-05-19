import type { MatchRow, MatchSummary } from "../core/types";
import { SummaryCard } from "./SummaryCard";
import { AttentionList } from "./AttentionList";
import { DetailTable } from "./DetailTable";

interface Props {
  rows: MatchRow[];
  summary: MatchSummary;
  heading?: string;
  subheading?: React.ReactNode;
  onPrint?: () => void;
  onCopy?: () => void;
}

export function ResultPanel({
  rows,
  summary,
  heading,
  subheading,
  onPrint,
  onCopy,
}: Props) {
  return (
    <>
      {(heading || subheading) && (
        <div className="school-meta">
          {heading && <strong>{heading}</strong>}
          {subheading && <div className="note">{subheading}</div>}
        </div>
      )}

      {(onPrint || onCopy) && (
        <div className="toolbar">
          {onPrint && (
            <button className="btn" onClick={onPrint}>
              인쇄
            </button>
          )}
          {onCopy && (
            <button className="btn" onClick={onCopy}>
              표 복사
            </button>
          )}
        </div>
      )}

      <SummaryCard summary={summary} />

      {summary.needsAttention.length > 0 && (
        <AttentionList rows={summary.needsAttention} />
      )}

      <DetailTable rows={rows} />
    </>
  );
}
