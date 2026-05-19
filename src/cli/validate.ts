import { loadDataFromFs } from "./loadFs";
import { validate } from "../core/validate";

function main() {
  const data = loadDataFromFs();
  const issues = validate(data);

  const errors = issues.filter((i) => i.level === "error");
  const warnings = issues.filter((i) => i.level === "warning");

  if (issues.length === 0) {
    console.log("✓ data/ 검증 통과");
    console.log(
      `  - tests: ${data.tests.length}, schools: ${data.schools.length}, mappings: ${data.mappings.length}`,
    );
    process.exit(0);
  }

  if (errors.length > 0) {
    console.log(`[오류 ${errors.length}건]`);
    for (const e of errors) console.log(`  ✗ ${e.where} — ${e.message}`);
  }
  if (warnings.length > 0) {
    console.log(`[경고 ${warnings.length}건]`);
    for (const w of warnings) console.log(`  ! ${w.where} — ${w.message}`);
  }

  process.exit(errors.length > 0 ? 1 : 0);
}

main();
