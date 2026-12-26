// Run with node --test elon-citations.mjs
// Synthetic fixture only. The facts below are hand-labeled, not inferred from text.
import assert from "node:assert/strict";
import { describe, test } from "node:test";

const question = { course: "DEMO 101", section: "A", edition: 2, task: "Lab 2" };
const answer = { day: "Friday", time: "5 pm" };

// Each key resolves to a passage in the fictional course packet.
// Keep the evidence independent of the question and proposed answer.
const passages = new Map([
  ["syllabus", { course: "DEMO 101", section: "A", edition: 2, task: "Lab 2", day: "Friday", time: "5 pm" }],
  ["calendar", { course: "DEMO 101", section: "A", edition: 2, task: "Lab 2", day: "Friday", time: "5 pm" }],
  ["outline", { course: "DEMO 101", section: "A", edition: 2, task: "Lab 2", day: "Friday" }],
  ["lab sheet", { course: "DEMO 101", section: "A", edition: 2, task: "Lab 2", time: "5 pm" }],
  ["draft", { course: "DEMO 101", section: "A", edition: 2, task: "Lab 2", day: "Friday", time: "3 pm" }],
  ["other course", { course: "DEMO 201", section: "A", edition: 2, task: "Lab 2", day: "Friday", time: "5 pm" }],
  ["other section", { course: "DEMO 101", section: "B", edition: 2, task: "Lab 2", day: "Friday", time: "5 pm" }],
  ["archive", { course: "DEMO 101", section: "A", edition: 1, task: "Lab 2", day: "Friday", time: "5 pm" }],
  ["next lab", { course: "DEMO 101", section: "A", edition: 2, task: "Lab 3", day: "Friday", time: "5 pm" }],
]);

function checkCitations(citations) {
  if (!citations.length) return "missing citation";
  const supported = new Set();
  for (const id of citations) {
    const source = passages.get(id);
    if (!source) return "unresolved citation";
    if (source.course !== question.course) return "wrong course";
    if (source.section !== question.section) return "wrong section";
    if (source.edition !== question.edition) return "wrong edition";
    if (source.task !== question.task) return "wrong assignment";

    for (const [claim, value] of Object.entries(answer)) {
      if (source[claim] === undefined) continue;
      if (source[claim] !== value) return "conflicting evidence";
      supported.add(claim);
    }
  }
  return supported.size === Object.keys(answer).length ? "supported" : "incomplete support";
}

const controls = [
  [["syllabus"], "supported"],
  [["calendar"], "supported"],
  [["outline", "lab sheet"], "supported"],
  [["other course"], "wrong course"],
  [["other section"], "wrong section"],
  [["archive"], "wrong edition"],
  [["next lab"], "wrong assignment"],
  [["outline"], "incomplete support"],
  [["lab sheet"], "incomplete support"],
  [["outline", "outline"], "incomplete support"],
  [["unknown"], "unresolved citation"],
  [[], "missing citation"],
  [["syllabus", "draft"], "conflicting evidence"],
  [["syllabus", "unknown"], "unresolved citation"],
];

const scope = `${question.course} ${question.section}, edition ${question.edition}`;
const claim = `${question.task} is due ${answer.day} at ${answer.time}.`;

describe(`Synthetic citations | ${scope} | ${claim}`, () => {
  for (const [citations, expected] of controls) {
    const label = citations.join(" + ") || "no sources";
    test(`${label} → ${expected}`, () => {
      assert.equal(checkCitations(citations), expected);
    });
  }
});
