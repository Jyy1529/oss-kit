const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const texts = require("../js/license-texts.js");
const { LICENSES, buildLicense } = require("../js/licenses.js");

const licenseDir = path.join(__dirname, "..", "licenses");

function readLicense(name) {
  return fs.readFileSync(path.join(licenseDir, name), "utf8");
}

test("ships MIT, Apache-2.0, and GPL-3.0", () => {
  assert.deepEqual(
    LICENSES.map((license) => license.id),
    ["MIT", "Apache-2.0", "GPL-3.0"]
  );
});

test("embedded texts match the files in licenses/", () => {
  assert.equal(texts.MIT, readLicense("MIT.txt"));
  assert.equal(texts["Apache-2.0"], readLicense("Apache-2.0.txt"));
  assert.equal(texts["GPL-3.0"], readLicense("GPL-3.0.txt"));
});

test("MIT license fills the year and copyright holder", () => {
  const result = buildLicense({ id: "MIT", year: "2026", holder: "Ada Lovelace" });
  assert.equal(result.complete, true);
  assert.equal(result.warning, "");
  assert.equal(
    result.text,
    readLicense("MIT.txt").replace("<year>", "2026").replace("<copyright holders>", "Ada Lovelace")
  );
  assert.match(result.text, /Permission is hereby granted/);
  assert.doesNotMatch(result.text, /<year>|<copyright holders>/);
});

test("MIT keeps the official template when the form is empty", () => {
  const result = buildLicense({ id: "MIT", year: "", holder: "   " });
  assert.equal(result.complete, false);
  assert.equal(result.text, readLicense("MIT.txt"));
  assert.match(result.warning, /year/i);
  assert.match(result.warning, /copyright holder/i);
});

test("a year range and a holder with punctuation are kept literally", () => {
  const result = buildLicense({
    id: "MIT",
    year: "2020-2026",
    holder: '  Ada & "Team" \n Labs  ',
  });
  assert.equal(result.complete, true);
  assert.match(result.text, /Copyright \(c\) 2020-2026 Ada & "Team" Labs/);
});

test("Apache-2.0 keeps the full terms and fills both copyright lines", () => {
  const raw = readLicense("Apache-2.0.txt");
  const result = buildLicense({ id: "Apache-2.0", year: "2026", holder: "Ada Lovelace" });
  const body = raw.replace(
    "Copyright [yyyy] [name of copyright owner]",
    "Copyright 2026 Ada Lovelace"
  );
  assert.equal(result.complete, true);
  assert.ok(result.text.endsWith(body));
  assert.match(result.text, /^Copyright 2026 Ada Lovelace\n\nLicensed under the Apache License, Version 2\.0\.\n\n/);
  assert.match(result.text, /Grant of Patent License/);
  assert.match(result.text, /END OF TERMS AND CONDITIONS/);
  assert.doesNotMatch(result.text, /\[yyyy\]|\[name of copyright owner\]/);
});

test("Apache-2.0 leaves the appendix blank until the form is complete", () => {
  const result = buildLicense({ id: "Apache-2.0", year: "2026", holder: "" });
  assert.equal(result.complete, false);
  assert.match(result.text, /Copyright \[yyyy\] \[name of copyright owner\]/);
  assert.match(result.text, /Copyright 2026 <copyright holder>/);
});

test("GPL-3.0 places a notice above the unmodified license", () => {
  const raw = readLicense("GPL-3.0.txt");
  const result = buildLicense({ id: "GPL-3.0", year: "2026", holder: "Ada Lovelace" });
  assert.equal(result.complete, true);
  assert.match(result.text, /^Copyright \(C\) 2026 Ada Lovelace\n/);
  assert.match(result.text, /either version 3 of the License/);
  assert.ok(result.text.endsWith(raw));
  assert.match(result.text, /GNU GENERAL PUBLIC LICENSE/);
  assert.match(result.text, /Version 3, 29 June 2007/);
  assert.match(result.text, /changing it is not allowed/);
  assert.match(result.text, /END OF TERMS AND CONDITIONS/);
});

test("an unknown license id is rejected", () => {
  assert.throws(() => buildLicense({ id: "BSD-3-Clause", year: "2026", holder: "Ada" }), /Unknown license/);
});
