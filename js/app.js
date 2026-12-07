(function () {
  var TABS = ["license", "readme", "checklist"];
  var STORAGE_KEY = "oss-kit";

  var licenseResult = null;
  var readmeResult = null;

  function $(id) {
    return document.getElementById(id);
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (err) {
      return {};
    }
  }

  function saveState(patch) {
    var next = loadState();
    Object.keys(patch).forEach(function (key) {
      next[key] = patch[key];
    });
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (err) {
      /* Storage can be blocked in private mode. The page still works. */
    }
    return next;
  }

  function selectedLicenseId() {
    var chosen = document.querySelector('input[name="license-id"]:checked');
    return chosen ? chosen.value : "MIT";
  }

  function setLicenseId(id) {
    var input = document.querySelector('input[name="license-id"][value="' + id + '"]');
    if (input) input.checked = true;
  }

  function refreshLicense() {
    licenseResult = OssKit.buildLicense({
      id: selectedLicenseId(),
      year: $("license-year").value,
      holder: $("license-holder").value,
    });
    $("license-preview").textContent = licenseResult.text;
    $("license-meta").textContent = licenseResult.complete
      ? licenseResult.text.length.toLocaleString() + " characters · ready to copy"
      : licenseResult.text.length.toLocaleString() + " characters · " + licenseResult.warning;
    $("license-meta").classList.toggle("ready", licenseResult.complete);
    $("license-note").textContent = noteForLicense(licenseResult.id);
    saveState({
      license: {
        id: licenseResult.id,
        year: $("license-year").value,
        holder: $("license-holder").value,
      },
    });
  }

  function noteForLicense(id) {
    if (id === "Apache-2.0") {
      return "Your copyright line is placed at the top and in the Apache appendix. The terms themselves are unchanged. This is a drafting tool, not legal advice.";
    }
    if (id === "GPL-3.0") {
      return "Your copyright notice is placed above the official GPL text. The license text itself is unchanged. This is a drafting tool, not legal advice.";
    }
    return "The year and copyright holder are filled into the standard MIT notice. This is a drafting tool, not legal advice.";
  }

  function refreshReadme() {
    readmeResult = OssKit.buildReadme({
      name: $("readme-name").value,
      description: $("readme-description").value,
      features: $("readme-features").value,
      install: $("readme-install").value,
      run: $("readme-run").value,
      license: $("readme-license").value,
    });
    $("readme-preview").textContent = readmeResult.markdown;
    saveState({
      readme: {
        name: $("readme-name").value,
        description: $("readme-description").value,
        features: $("readme-features").value,
        install: $("readme-install").value,
        run: $("readme-run").value,
        license: $("readme-license").value,
      },
    });
  }

  function copyWithFallback(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "0";
    area.style.width = "1px";
    area.style.height = "1px";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.focus();
    area.select();
    area.setSelectionRange(0, area.value.length);
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function copyText(text) {
    var fallbackOk = copyWithFallback(text);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallbackOk;
        }
      );
    }
    return Promise.resolve(fallbackOk);
  }

  function flash(button, message) {
    var label = button.getAttribute("data-label") || button.textContent;
    button.textContent = message;
    window.setTimeout(function () {
      button.textContent = label;
    }, 1400);
  }

  function download(filename, text) {
    var blob = new Blob([text], { type: "application/octet-stream" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function currentHash() {
    var name = location.hash.replace(/^#/, "");
    return TABS.indexOf(name) === -1 ? "license" : name;
  }

  function setTab(name, updateHash) {
    if (TABS.indexOf(name) === -1) name = "license";
    TABS.forEach(function (tab) {
      var on = tab === name;
      var button = $("tab-" + tab);
      button.setAttribute("aria-selected", on ? "true" : "false");
      button.tabIndex = on ? 0 : -1;
    });
    document.querySelectorAll("[data-view]").forEach(function (el) {
      el.hidden = el.getAttribute("data-view") !== name;
    });
    if (updateHash && location.hash !== "#" + name) location.hash = name;
    saveState({ tab: name });
  }

  function renderChecklist(savedIds) {
    var list = $("checklist-list");
    list.replaceChildren();
    OssKit.CHECKLIST.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "check-item";
      var label = document.createElement("label");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.value = item.id;
      input.checked = savedIds.indexOf(item.id) !== -1;
      var copy = document.createElement("span");
      copy.className = "check-copy";
      var filename = document.createElement("span");
      filename.className = "file-name";
      filename.textContent = item.filename;
      var why = document.createElement("span");
      why.className = "why";
      why.textContent = item.why;
      copy.append(filename, why);
      label.append(input, copy);
      li.append(label);
      if (input.checked) li.classList.add("done");
      input.addEventListener("change", function () {
        li.classList.toggle("done", input.checked);
        persistChecks();
      });
      list.append(li);
    });
    persistChecks();
  }

  function checkedIds() {
    return Array.prototype.map.call(
      document.querySelectorAll("#checklist-list input:checked"),
      function (input) {
        return input.value;
      }
    );
  }

  function persistChecks() {
    var ids = checkedIds();
    var total = OssKit.CHECKLIST.length;
    $("checklist-progress").textContent =
      ids.length + " of " + total + (ids.length === 1 ? " file marked" : " files marked");
    $("checklist-bar").style.width = total ? (ids.length / total) * 100 + "%" : "0";
    $("tab-count").textContent = ids.length + "/" + total;
    $("tab-count").classList.toggle("complete", ids.length === total);
    saveState({ checks: ids });
  }

  function restore() {
    var state = loadState();
    var license = state.license || {};
    var readme = state.readme || {};
    if (license.id) setLicenseId(license.id);
    $("license-year").value = license.year || String(new Date().getFullYear());
    if (license.holder) $("license-holder").value = license.holder;
    if (readme.name) $("readme-name").value = readme.name;
    if (readme.description) $("readme-description").value = readme.description;
    if (readme.features) $("readme-features").value = readme.features;
    if (readme.install) $("readme-install").value = readme.install;
    if (readme.run) $("readme-run").value = readme.run;
    if (typeof readme.license === "string") $("readme-license").value = readme.license;
    renderChecklist(Array.isArray(state.checks) ? state.checks : []);
    refreshLicense();
    refreshReadme();
    var tab = currentHash();
    if (location.hash === "" && state.tab && TABS.indexOf(state.tab) !== -1) tab = state.tab;
    setTab(tab, false);
  }

  function bind() {
    document.querySelectorAll('input[name="license-id"]').forEach(function (input) {
      input.addEventListener("change", refreshLicense);
    });
    ["license-year", "license-holder"].forEach(function (id) {
      $(id).addEventListener("input", refreshLicense);
    });
    ["readme-name", "readme-description", "readme-features", "readme-install", "readme-run"].forEach(function (id) {
      $(id).addEventListener("input", refreshReadme);
    });
    $("readme-license").addEventListener("change", refreshReadme);

    $("license-copy").addEventListener("click", function () {
      var button = $("license-copy");
      copyText(licenseResult.text).then(function (ok) {
        flash(button, ok ? "Copied" : "Not copied");
      });
    });
    $("license-download").addEventListener("click", function () {
      download("LICENSE", licenseResult.text);
    });
    $("readme-copy").addEventListener("click", function () {
      var button = $("readme-copy");
      copyText(readmeResult.markdown).then(function (ok) {
        flash(button, ok ? "Copied" : "Not copied");
      });
    });
    $("readme-download").addEventListener("click", function () {
      download(readmeResult.filename, readmeResult.markdown);
    });
    $("checklist-reset").addEventListener("click", function () {
      document.querySelectorAll("#checklist-list input").forEach(function (input) {
        input.checked = false;
        input.closest(".check-item").classList.remove("done");
      });
      persistChecks();
    });

    $("tabs").addEventListener("click", function (event) {
      var button = event.target.closest("button[role='tab']");
      if (!button) return;
      setTab(button.getAttribute("data-tab"), true);
    });
    $("tabs").addEventListener("keydown", function (event) {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      var current = TABS.indexOf(activeTab());
      var delta = event.key === "ArrowRight" ? 1 : -1;
      var next = TABS[(current + delta + TABS.length) % TABS.length];
      event.preventDefault();
      setTab(next, true);
      $("tab-" + next).focus();
    });
    window.addEventListener("hashchange", function () {
      setTab(currentHash(), false);
    });
  }

  function activeTab() {
    var selected = document.querySelector(".tabs button[aria-selected='true']");
    return selected ? selected.getAttribute("data-tab") : "license";
  }

  bind();
  restore();
})();
