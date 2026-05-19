export interface AliasEntry {
  code: string;
  patterns: string[];
}

export interface Detection {
  code: string;
  matchedPhrase: string;
  confidence: "high" | "low";
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findMatch(
  text: string,
  pattern: string,
): { phrase: string; index: number } | null {
  // word-boundary 매칭 (대소문자 무시). 패턴 내 특수문자는 이스케이프.
  const re = new RegExp(`\\b${escapeRegex(pattern)}\\b`, "i");
  const m = re.exec(text);
  if (!m) return null;
  return { phrase: m[0], index: m.index };
}

/**
 * 영문 텍스트에서 aliases 의 patterns 를 찾아 code 별 1건씩 감지 결과를 반환한다.
 * - 매칭은 단어 경계 + 대소문자 무시.
 * - 동일 code 가 여러 번 잡혀도 결과는 1건(첫 매칭).
 * - confidence: 매칭된 패턴의 길이 >= 8 이면 "high", 아니면 "low".
 */
export function detectFromText(
  text: string,
  aliases: AliasEntry[],
): Detection[] {
  const seen = new Map<string, Detection>();
  for (const entry of aliases) {
    if (seen.has(entry.code)) continue;
    for (const pattern of entry.patterns) {
      const m = findMatch(text, pattern);
      if (!m) continue;
      seen.set(entry.code, {
        code: entry.code,
        matchedPhrase: m.phrase,
        confidence: pattern.length >= 8 ? "high" : "low",
      });
      break;
    }
  }
  return [...seen.values()];
}
