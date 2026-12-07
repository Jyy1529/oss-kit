const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildReadme } = require("../js/readme.js");

test("builds a practical README from the form", () => {
  const { markdown, filename } = buildReadme({
    name: "Harbor",
    description: "A quiet place to keep shared notes.",
    features: "Works offline\nNo account required\n",
    install: "npm install",
    run: "npm start",
    license: "MIT",
  });

  assert.equal(filename, "README.md");
  assert.equal(
    markdown,
    [
      "# Harbor",
      "",
      "A quiet place to keep shared notes.",
      "",
      "## Features",
      "",
      "- Works offline",
      "- No account required",
      "",
      "## Install",
      "",
      "```bash",
      "npm install",
      "```",
      "",
      "## Run",
      "",
      "```bash",
      "npm start",
      "```",
      "",
      "## License",
      "",
      "Released under the MIT License. See [LICENSE](LICENSE) for the full text.",
      "",
    ].join("\n")
  );
});

test("names the Apache and GPL licenses in full", () => {
  const apache = buildReadme({ name: "Harbor", license: "Apache-2.0" });
  const gpl = buildReadme({ name: "Harbor", license: "GPL-3.0" });
  assert.match(apache.markdown, /Apache License, Version 2\.0/);
  assert.match(gpl.markdown, /GNU General Public License version 3/);
});

test("omits empty sections and falls back when the name is blank", () => {
  const { markdown } = buildReadme({
    name: "   ",
    description: "",
    features: "\n  \n",
    install: "",
    run: "",
    license: "",
  });
  assert.equal(markdown, "# Untitled\n");
});

test("accepts a feature array and widens the fence around backticks", () => {
  const { markdown } = buildReadme({
    name: "# Notes",
    features: ["Syncs files", "Stays local"],
    install: "cat <<EOF\n```\nEOF",
  });
  assert.match(markdown, /^# Notes\n/);
  assert.match(markdown, /- Syncs files\n- Stays local/);
  assert.match(markdown, /````bash\ncat <<EOF\n```\nEOF\n````/);
});
