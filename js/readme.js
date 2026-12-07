(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OssKit = Object.assign(root.OssKit || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var LICENSE_PHRASES = {
    MIT: "the MIT License",
    "Apache-2.0": "the Apache License, Version 2.0",
    "GPL-3.0": "the GNU General Public License version 3",
  };

  function oneLine(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  }

  function featureLines(value) {
    var raw = Array.isArray(value) ? value.join("\n") : String(value == null ? "" : value);
    return raw
      .split(/\r?\n/)
      .map(function (line) {
        return line.trim();
      })
      .filter(Boolean);
  }

  function commandBlock(value) {
    return String(value == null ? "" : value)
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map(function (line) {
        return line.replace(/[ \t]+$/g, "");
      })
      .join("\n")
      .trim();
  }

  function codeFence(code) {
    var runs = code.match(/`+/g) || [];
    var size = 3;
    for (var i = 0; i < runs.length; i += 1) {
      if (runs[i].length + 1 > size) size = runs[i].length + 1;
    }
    var tick = "";
    for (var n = 0; n < size; n += 1) tick += "`";
    return tick + "bash\n" + code.replace(/\n$/, "") + "\n" + tick;
  }

  function buildReadme(input) {
    var options = input || {};
    var name = oneLine(options.name).replace(/^#+\s*/, "");
    if (!name) name = "Untitled";

    var description = oneLine(options.description);
    var features = featureLines(options.features);
    var install = commandBlock(options.install);
    var run = commandBlock(options.run);
    var licenseId = oneLine(options.license);

    var parts = ["# " + name, ""];
    if (description) parts.push(description, "");
    if (features.length) {
      parts.push("## Features", "");
      for (var i = 0; i < features.length; i += 1) {
        parts.push("- " + features[i]);
      }
      parts.push("");
    }
    if (install) parts.push("## Install", "", codeFence(install), "");
    if (run) parts.push("## Run", "", codeFence(run), "");
    if (licenseId) {
      var phrase = LICENSE_PHRASES[licenseId] || licenseId;
      parts.push(
        "## License",
        "",
        "Released under " + phrase + ". See [LICENSE](LICENSE) for the full text.",
        ""
      );
    }

    var markdown = parts.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
    return { markdown: markdown, filename: "README.md" };
  }

  return { buildReadme: buildReadme };
});
