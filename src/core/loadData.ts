import type { DataBundle } from "./types";
import type { AliasEntry } from "./detectFromText";
import testsRaw from "../../data/tests.json";
import schoolsRaw from "../../data/schools.json";
import mappingsRaw from "../../data/mappings.json";
import aliasesRaw from "../../data/aliases-en.json";

export const data: DataBundle = {
  tests: testsRaw as DataBundle["tests"],
  schools: schoolsRaw as DataBundle["schools"],
  mappings: mappingsRaw as DataBundle["mappings"],
};

export const aliases: AliasEntry[] = aliasesRaw as AliasEntry[];
