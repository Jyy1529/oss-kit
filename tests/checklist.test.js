const { test } = require("node:test");
const assert = require("node:assert/strict");
const { CHECKLIST } = require("../js/checklist.js");

test("covers the five community files with a plain-language note each", () => {
  assert.deepEqual(
    CHECKLIST.map((item) => item.filename),
    ["README", "LICENSE", "CONTRIBUTING", "CODE_OF_CONDUCT", ".gitignore"]
  );
  const ids = CHECKLIST.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const item of CHECKLIST) {
    assert.equal(item.why, item.why.trim());
    assert.ok(item.why.length >= 80, item.filename + " note is too short");
    assert.equal(item.why.includes("\n"), false);
  }
});
