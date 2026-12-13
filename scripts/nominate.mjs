// Run locally after review. This tool neither accepts an application nor pushes changes.
import { validateFounders, founders } from "../public/founders.js";
import { writeFileSync, readFileSync } from "node:fs";
import { catalog } from "../db/catalog.mjs";
const [handle, issue, flag] = process.argv.slice(2);
if (
  !handle ||
  flag !== "--reviewed" ||
  !catalog.some(
    (p) => p.repo && p.creator.toLowerCase() === handle.toLowerCase(),
  )
)
  throw Error(
    "Review the applicant and list their creation first. Usage: node scripts/nominate.mjs HANDLE ISSUE_NUMBER --reviewed",
  );
const slots = validateFounders(
  [...founders, { handle, issue: Number(issue), number: founders.length + 1 }],
  founders,
);
const f = "public/founders.js",
  s = readFileSync(f, "utf8"),
  start = s.indexOf("export const founders"),
  end = s.indexOf("export function validateFounders");
if (start < 0 || end <= start)
  throw Error("Registry changed. Review manually.");
writeFileSync(
  f,
  s.slice(0, start) +
    "export const founders = " +
    JSON.stringify(slots, null, 2) +
    ";\n" +
    s.slice(end),
);
console.log(
  "Proposed slot",
  slots.length,
  "for",
  handle,
  ". Review in a pull request before merging.",
);
