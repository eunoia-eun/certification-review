import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { detectFromText, type AliasEntry } from "./detectFromText";

const here = dirname(fileURLToPath(import.meta.url));
const aliases: AliasEntry[] = JSON.parse(
  readFileSync(resolve(here, "../../data/aliases-en.json"), "utf8"),
);

// 1. 샘플 영문 문자열에서 핵심 항목 감지
{
  const detections = detectFromText(
    "Vision, Hearing, Urinalysis, Chest X-ray, QuantiFERON",
    aliases,
  );
  const codes = new Set(detections.map((d) => d.code));
  assert.ok(codes.has("VISION"), "VISION 감지 실패");
  assert.ok(codes.has("HEARING"), "HEARING 감지 실패");
  assert.ok(codes.has("URINE"), "URINE 감지 실패");
  assert.ok(codes.has("CHEST_XRAY"), "CHEST_XRAY 감지 실패");
  assert.ok(codes.has("TB_IGRA"), "TB_IGRA 감지 실패");
}

// 2. 동일 code 는 중복되지 않음
{
  const detections = detectFromText("Vision vision visual acuity", aliases);
  const visions = detections.filter((d) => d.code === "VISION");
  assert.equal(visions.length, 1, "VISION 중복 제거 실패");
}

// 3. 관련 없는 텍스트는 빈 결과
{
  const detections = detectFromText(
    "We will have lunch and read a book together.",
    aliases,
  );
  assert.equal(detections.length, 0, "관련 없는 텍스트에서 감지 발생");
}

// 4. confidence 분류 (길이 ≥ 8 → high)
{
  const detections = detectFromText(
    "Please record visual acuity and the blood pressure.",
    aliases,
  );
  const vision = detections.find((d) => d.code === "VISION");
  const bp = detections.find((d) => d.code === "BP");
  assert.ok(vision, "VISION 미감지");
  assert.equal(vision!.confidence, "high", "visual acuity 는 high 여야 함");
  assert.ok(bp, "BP 미감지");
  assert.equal(bp!.confidence, "high", "blood pressure 는 high 여야 함");
}

// 5. 학교 양식 전용 코드(COLOR_VISION, SCOLIOSIS_CHECK)도 잡힘
{
  const detections = detectFromText(
    "Ishihara color blindness test required; scoliosis screening at grade 5.",
    aliases,
  );
  const codes = new Set(detections.map((d) => d.code));
  assert.ok(codes.has("COLOR_VISION"), "COLOR_VISION 감지 실패");
  assert.ok(codes.has("SCOLIOSIS_CHECK"), "SCOLIOSIS_CHECK 감지 실패");
}

console.log("✓ detectFromText 테스트 통과");
