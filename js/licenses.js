(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.OssKit = Object.assign(root.OssKit || {}, api);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var TEXTS = loadTexts();

  var LICENSES = [
    {
      id: "MIT",
      name: "MIT License",
      kind: "Permissive",
      summary:
        "Short and widely used. People may use, change, and share the work, including in closed-source projects, if they keep this notice.",
    },
    {
      id: "Apache-2.0",
      name: "Apache License 2.0",
      kind: "Permissive, with a patent grant",
      summary:
        "Similar freedom to MIT, plus an explicit patent license from contributors and a requirement to note what you changed.",
    },
    {
      id: "GPL-3.0",
      name: "GNU General Public License v3.0",
      kind: "Copyleft",
      summary:
        "People who distribute a modified version of the program must also share the source under this same license.",
    },
  ];

  function loadTexts() {
    if (typeof module === "object" && module.exports && typeof require === "function") {
      return require("./license-texts.js");
    }
    var kit = globalThis.OssKit;
    if (!kit || !kit.LICENSE_TEXTS) {
      throw new Error("License texts are missing.");
    }
    return kit.LICENSE_TEXTS;
  }

  function cleanHolder(value) {
    return String(value == null ? "" : value)
      .replace(/[\u0000-\u001f\u007f]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 200);
  }

  function cleanYear(value) {
    var year = String(value == null ? "" : value).trim().replace(/\s+/g, "");
    return /^\d{4}(-\d{4})?$/.test(year) ? year : "";
  }

  function warningFor(yearOk, holderOk) {
    if (yearOk && holderOk) return "";
    if (!yearOk && !holderOk) return "Add a four-digit year and a copyright holder.";
    if (!yearOk) return "Use a four-digit year, such as 2026, or a range such as 2020-2026.";
    return "Add a copyright holder.";
  }

  function fillMit(template, year, holder, yearOk, holderOk) {
    var text = template;
    if (yearOk) text = text.replace("<year>", year);
    if (holderOk) text = text.replace("<copyright holders>", holder);
    return text;
  }

  function fillApache(template, year, holder, complete) {
    var notice =
      "Copyright " +
      year +
      " " +
      holder +
      "\n\nLicensed under the Apache License, Version 2.0.\n\n";
    var body = template;
    if (complete) {
      body = body.replace(
        "Copyright [yyyy] [name of copyright owner]",
        "Copyright " + year + " " + holder
      );
    }
    return notice + body;
  }

  function fillGpl(template, year, holder) {
    var notice = [
      "Copyright (C) " + year + " " + holder,
      "",
      "This program is free software: you can redistribute it and/or modify",
      "it under the terms of the GNU General Public License as published by",
      "the Free Software Foundation, either version 3 of the License, or",
      "(at your option) any later version.",
      "",
      "This program is distributed in the hope that it will be useful,",
      "but WITHOUT ANY WARRANTY; without even the implied warranty of",
      "MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the",
      "GNU General Public License for more details.",
      "",
      "You should have received a copy of the GNU General Public License",
      "along with this program.  If not, see <https://www.gnu.org/licenses/>.",
      "",
      "The complete GNU General Public License, version 3, follows.",
      "",
      "",
    ].join("\n");
    return notice + template;
  }

  function buildLicense(input) {
    var options = input || {};
    var id = String(options.id == null ? "" : options.id);
    var license = null;
    for (var i = 0; i < LICENSES.length; i += 1) {
      if (LICENSES[i].id === id) license = LICENSES[i];
    }
    if (!license) {
      throw new Error("Unknown license: " + id);
    }

    var year = cleanYear(options.year);
    var holder = cleanHolder(options.holder);
    var yearOk = year.length > 0;
    var holderOk = holder.length > 0;
    var complete = yearOk && holderOk;
    var yearText = yearOk ? year : "<year>";
    var holderText = holderOk ? holder : "<copyright holder>";
    var template = TEXTS[id];
    if (!template) {
      throw new Error("Missing license text: " + id);
    }

    var text;
    if (id === "MIT") text = fillMit(template, yearText, holderText, yearOk, holderOk);
    else if (id === "Apache-2.0") text = fillApache(template, yearText, holderText, complete);
    else text = fillGpl(template, yearText, holderText);

    return {
      id: license.id,
      name: license.name,
      text: text,
      complete: complete,
      warning: warningFor(yearOk, holderOk),
    };
  }

  return {
    LICENSES: LICENSES,
    buildLicense: buildLicense,
  };
});
