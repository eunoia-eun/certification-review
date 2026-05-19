import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import type { DataBundle } from "../core/types";

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = resolve(here, "..", "..", "data");

function readJson<T>(name: string): T {
  return JSON.parse(readFileSync(resolve(dataDir, name), "utf8")) as T;
}

export function loadDataFromFs(): DataBundle {
  return {
    tests: readJson("tests.json"),
    schools: readJson("schools.json"),
    mappings: readJson("mappings.json"),
  };
}
