(function () {
  "use strict";

  var PREP_KEY = "myglpchat_prep_v1";
  var searchCache = null;

  function loadPrep() {
    try {
      var raw = localStorage.getItem(PREP_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        return {
          items: Array.isArray(parsed.items) ? parsed.items : [],
          profile: parsed.profile && typeof parsed.profile === "object" ? parsed.profile : {},
        };
      }
    } catch (_) {}
    return { items: [], profile: {} };
  }

  function savePrep(state) {
    try {
      localStorage.setItem(PREP_KEY, JSON.stringify(state));
    } catch (_) {}
    syncPrepUI();
  }

  function showToast(text) {
    var el = document.getElementById("site-toast");
    if (!el) return;
    el.textContent = text;
    el.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      el.hidden = true;
    }, 2400);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function togglePrepItem(item) {
    var state = loadPrep();
    var idx = state.items.findIndex(function (x) {
      return x.id === item.id;
    });
    if (idx >= 0) {
      state.items.splice(idx, 1);
      savePrep(state);
      showToast("Removed from Doctor Visit Prep");
      return false;
    } else {
      state.items.push(item);
      savePrep(state);
      showToast("Saved to Doctor Visit Prep");
      return true;
    }
  }

  function removePrepItem(id) {
    var state = loadPrep();
    state.items = state.items.filter(function (x) {
      return x.id !== id;
    });
    savePrep(state);
  }

  function formatVisitBrief(state) {
    var p = state.profile || {};
    var lines = ["DOCTOR VISIT PREP — MY GLP CHAT", "===============================", ""];
    var snapshot = [];
    if (p.med) snapshot.push("Medication: " + p.med);
    if (p.dose) snapshot.push("Current dose: " + p.dose);
    if (p.weeks) snapshot.push("Time on current dose: " + p.weeks);
    if (p.coverage) snapshot.push("Coverage situation: " + p.coverage);
    if (snapshot.length) {
      lines.push("CURRENT SNAPSHOT");
      snapshot.forEach(function (s) {
        lines.push("- " + s);
      });
      lines.push("");
    }
    if (p.symptoms && p.symptoms.trim()) {
      lines.push("SYMPTOMS / PATTERNS SINCE LAST VISIT");
      lines.push(p.symptoms.trim());
      lines.push("");
    }
    lines.push("QUESTIONS TO DISCUSS");
    if (state.items.length === 0) {
      lines.push("- (No questions saved yet)");
    } else {
      state.items.forEach(function (it, i) {
        lines.push(i + 1 + ". " + it.text);
      });
    }
    if (p.goal && p.goal.trim()) {
      lines.push("");
      lines.push("MY GOAL FOR THIS VISIT");
      lines.push(p.goal.trim());
    }
    lines.push("");
    lines.push("Prepared privately at myglpchat.com/visit-prep/");
    return lines.join("\n");
  }

  function renderSavedList(container, items) {
    if (!container) return;
    if (!items.length) {
      container.innerHTML =
        '<li class="saved-item"><div><span class="saved-item-type">Empty sheet</span>' +
        '<div style="font-size:.9rem;color:var(--muted)">Click <strong>+ Visit Prep</strong> on any Q&amp;A, article, or tool to collect questions for your next appointment.</div></div></li>';
      return;
    }
    container.innerHTML = items
      .map(function (it) {
        return (
          '<li class="saved-item">' +
          '<div><span class="saved-item-type">' +
          escapeHtml(it.kind || "Question") +
          "</span>" +
          '<div style="font-size:.91rem;color:var(--ink)">' +
          escapeHtml(it.text) +
          "</div>" +
          (it.href
            ? '<div style="margin-top:4px;font-size:.78rem"><a href="' + escapeHtml(it.href) + '">View source guide →</a></div>'
            : "") +
          "</div>" +
          '<button type="button" class="remove-btn no-print" data-remove-prep="' +
          escapeHtml(it.id) +
          '" aria-label="Remove item">Remove</button>' +
          "</li>"
        );
      })
      .join("");
  }

  function syncPrepUI() {
    var state = loadPrep();
    var savedIds = new Set(
      state.items.map(function (x) {
        return x.id;
      })
    );

    document.querySelectorAll("[data-prep-count]").forEach(function (el) {
      el.textContent = String(state.items.length);
      el.setAttribute("data-empty", state.items.length === 0 ? "true" : "false");
    });

    document.querySelectorAll("[data-save-prep]").forEach(function (btn) {
      var id = btn.getAttribute("data-prep-id");
      var saved = savedIds.has(id);
      btn.classList.toggle("is-saved", saved);
      btn.setAttribute("aria-pressed", saved ? "true" : "false");
      var label = btn.querySelector("[data-prep-label]");
      if (label) {
        label.textContent = saved ? "Saved to Visit Prep" : btn.getAttribute("data-default-label") || "Visit Prep";
      }
    });

    renderSavedList(document.getElementById("drawer-prep-list"), state.items);
    renderSavedList(document.getElementById("page-prep-list"), state.items);

    var preview = document.getElementById("visit-brief-preview");
    if (preview) {
      preview.textContent = formatVisitBrief(state);
    }
  }

  // Global click delegation for Save/Remove Prep buttons
  document.addEventListener("click", function (e) {
    var saveBtn = e.target.closest("[data-save-prep]");
    if (saveBtn) {
      e.preventDefault();
      togglePrepItem({
        id: saveBtn.getAttribute("data-prep-id"),
        kind: saveBtn.getAttribute("data-prep-kind") || "Doctor question",
        text: saveBtn.getAttribute("data-prep-text") || "",
        href: saveBtn.getAttribute("data-prep-href") || "",
      });
      return;
    }

    var removeBtn = e.target.closest("[data-remove-prep]");
    if (removeBtn) {
      e.preventDefault();
      removePrepItem(removeBtn.getAttribute("data-remove-prep"));
      showToast("Removed item");
      return;
    }

    var copyLinkBtn = e.target.closest("[data-copy-url]");
    if (copyLinkBtn) {
      e.preventDefault();
      if (navigator.clipboard) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          showToast("Article link copied");
        });
      }
      return;
    }
  });

  // Visit Prep Drawer
  var drawerBackdrop = document.getElementById("prep-drawer-backdrop");
  function openDrawer() {
    if (!drawerBackdrop) return;
    syncPrepUI();
    drawerBackdrop.hidden = false;
    var closeBtn = drawerBackdrop.querySelector("[data-close-drawer]");
    if (closeBtn) closeBtn.focus();
  }
  function closeDrawer() {
    if (!drawerBackdrop) return;
    drawerBackdrop.hidden = true;
  }
  document.querySelectorAll("[data-open-drawer]").forEach(function (btn) {
    btn.addEventListener("click", openDrawer);
  });
  document.querySelectorAll("[data-close-drawer]").forEach(function (btn) {
    btn.addEventListener("click", closeDrawer);
  });
  if (drawerBackdrop) {
    drawerBackdrop.addEventListener("click", function (e) {
      if (e.target === drawerBackdrop) closeDrawer();
    });
  }

  // Copy Brief & Print buttons (both drawer and /visit-prep/ page)
  document.querySelectorAll("[data-copy-brief]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = formatVisitBrief(loadPrep());
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(function () {
          showToast("Visit brief copied for your patient portal");
        });
      }
    });
  });

  document.querySelectorAll("[data-print-brief]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      window.print();
    });
  });

  // Visit Prep Page Form Binding
  var prepForm = document.getElementById("visit-prep-form");
  if (prepForm) {
    var initState = loadPrep();
    ["med", "dose", "weeks", "coverage", "symptoms", "goal"].forEach(function (field) {
      var input = prepForm.elements[field];
      if (input && initState.profile[field]) {
        input.value = initState.profile[field];
      }
    });
    prepForm.addEventListener("input", function () {
      var st = loadPrep();
      ["med", "dose", "weeks", "coverage", "symptoms", "goal"].forEach(function (field) {
        var input = prepForm.elements[field];
        if (input) st.profile[field] = input.value;
      });
      savePrep(st);
    });
  }

  var customQuestionForm = document.getElementById("custom-question-form");
  if (customQuestionForm) {
    customQuestionForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = customQuestionForm.querySelector("input[name='customQuestion']");
      var val = input ? input.value.trim() : "";
      if (!val) return;
      var st = loadPrep();
      st.items.push({
        id: "custom-" + Date.now(),
        kind: "My question",
        text: val,
        href: "",
      });
      savePrep(st);
      input.value = "";
      showToast("Added your question");
    });
  }

  // Q&A Accordion + Filters
  document.querySelectorAll(".qa-item").forEach(function (item) {
    var trigger = item.querySelector(".qa-trigger");
    if (!trigger) return;
    trigger.addEventListener("click", function () {
      var open = item.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  document.querySelectorAll("[data-qa-root]").forEach(function (root) {
    var activeStage = "all";
    var activeMed = "all";
    var query = "";
    var maxVisible = Number(root.getAttribute("data-qa-limit") || "0");
    var items = Array.from(root.querySelectorAll(".qa-item"));
    var emptyEl = root.querySelector("[data-qa-empty]");

    function applyFilter() {
      var shown = 0;
      items.forEach(function (item) {
        var stage = item.getAttribute("data-stage") || "";
        var meds = (item.getAttribute("data-meds") || "").split(",");
        var haystack = (item.getAttribute("data-search") || "").toLowerCase();
        var matchStage = activeStage === "all" || stage === activeStage;
        var matchMed = activeMed === "all" || meds.indexOf(activeMed) !== -1;
        var matchQuery = !query || haystack.indexOf(query) !== -1;
        var ok = matchStage && matchMed && matchQuery;
        if (ok && maxVisible > 0 && shown >= maxVisible) {
          ok = false;
        }
        item.hidden = !ok;
        if (ok) shown++;
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
    }

    root.querySelectorAll("[data-stage-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeStage = btn.getAttribute("data-stage-filter");
        root.querySelectorAll("[data-stage-filter]").forEach(function (b) {
          var isOn = b === btn;
          b.classList.toggle("is-active", isOn);
          b.setAttribute("aria-pressed", isOn ? "true" : "false");
        });
        applyFilter();
      });
    });

    root.querySelectorAll("[data-med-filter]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeMed = btn.getAttribute("data-med-filter");
        root.querySelectorAll("[data-med-filter]").forEach(function (b) {
          var isOn = b === btn;
          b.classList.toggle("is-active", isOn);
          b.setAttribute("aria-pressed", isOn ? "true" : "false");
        });
        applyFilter();
      });
    });

    var searchInput = root.querySelector("[data-qa-search]");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        query = searchInput.value.trim().toLowerCase();
        applyFilter();
      });
    }

    // URL query param support (?stage=side-effects)
    try {
      var params = new URLSearchParams(window.location.search);
      var urlStage = params.get("stage");
      if (urlStage) {
        var matchBtn = root.querySelector('[data-stage-filter="' + urlStage + '"]');
        if (matchBtn) matchBtn.click();
      }
      if (window.location.hash) {
        var target = root.querySelector(window.location.hash);
        if (target && target.classList.contains("qa-item")) {
          target.classList.add("is-open");
          var trig = target.querySelector(".qa-trigger");
          if (trig) trig.setAttribute("aria-expanded", "true");
        }
      }
    } catch (_) {}

    applyFilter();
  });

  // Workbench Tabs (Cost Explorer vs Shot-Day Curve)
  document.querySelectorAll("[data-workbench]").forEach(function (wb) {
    var tabs = Array.from(wb.querySelectorAll("[data-wb-tab]"));
    var panels = Array.from(wb.querySelectorAll("[data-wb-panel]"));

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        var key = tab.getAttribute("data-wb-tab");
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("is-active", on);
          t.setAttribute("aria-selected", on ? "true" : "false");
        });
        panels.forEach(function (p) {
          p.hidden = p.getAttribute("data-wb-panel") !== key;
        });
      });
    });

    try {
      var params = new URLSearchParams(window.location.search);
      var tool = params.get("tool");
      if (tool) {
        var matchingTab = wb.querySelector('[data-wb-tab="' + tool + '"]');
        if (matchingTab) matchingTab.click();
      }
    } catch (_) {}
  });

  // Medication & Cost Coverage Toggle
  document.querySelectorAll("[data-cost-explorer]").forEach(function (explorer) {
    var btns = Array.from(explorer.querySelectorAll("[data-coverage-mode]"));
    var cards = Array.from(explorer.querySelectorAll("[data-med-card]"));

    function setMode(mode) {
      btns.forEach(function (b) {
        var on = b.getAttribute("data-coverage-mode") === mode;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      cards.forEach(function (card) {
        var dataStr = card.getAttribute("data-costs");
        if (!dataStr) return;
        try {
          var costs = JSON.parse(dataStr);
          var chosen = costs[mode] || costs.covered;
          var fig = card.querySelector("[data-cost-figure]");
          var note = card.querySelector("[data-cost-note]");
          if (fig) fig.textContent = chosen.range;
          if (note) note.textContent = chosen.note;
        } catch (_) {}
      });
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        setMode(b.getAttribute("data-coverage-mode"));
      });
    });
  });

  // Shot-Day & Half-Life Curve Explorer
  document.querySelectorAll("[data-pk-explorer]").forEach(function (root) {
    var dataEl = root.querySelector("script[data-pk-json]");
    if (!dataEl) return;
    var models;
    try {
      models = JSON.parse(dataEl.textContent);
    } catch (_) {
      return;
    }

    var currentMed = "semaglutide";
    var currentDay = 2;

    var pathEl = root.querySelector("[data-pk-path]");
    var areaEl = root.querySelector("[data-pk-area]");
    var dotEl = root.querySelector("[data-pk-dot]");
    var vlineEl = root.querySelector("[data-pk-vline]");
    var hlEl = root.querySelector("[data-pk-halflife]");
    var peakEl = root.querySelector("[data-pk-peak]");
    var ssEl = root.querySelector("[data-pk-steadystate]");
    var dayBadge = root.querySelector("[data-day-badge]");
    var dayTitle = root.querySelector("[data-day-title]");
    var dayExpect = root.querySelector("[data-day-expect]");
    var dayHabit = root.querySelector("[data-day-habit]");
    var daySaveBtn = root.querySelector("[data-day-save]");

    function coordsFor(curve) {
      // Viewbox 560 x 190, left pad 36, right pad 24, top pad 22, bottom pad 36
      var left = 36;
      var right = 536;
      var top = 22;
      var bottom = 152;
      return curve.map(function (val, i) {
        var x = left + ((right - left) * i) / (curve.length - 1);
        var y = bottom - ((bottom - top) * val) / 105;
        return [Math.round(x * 10) / 10, Math.round(y * 10) / 10];
      });
    }

    function smoothPath(pts) {
      if (!pts.length) return "";
      var d = "M " + pts[0][0] + " " + pts[0][1];
      for (var i = 0; i < pts.length - 1; i++) {
        var p0 = pts[i === 0 ? i : i - 1];
        var p1 = pts[i];
        var p2 = pts[i + 1];
        var p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
        var cp1x = p1[0] + (p2[0] - p0[0]) / 6;
        var cp1y = p1[1] + (p2[1] - p0[1]) / 6;
        var cp2x = p2[0] - (p3[0] - p1[0]) / 6;
        var cp2y = p2[1] - (p3[1] - p1[1]) / 6;
        d += " C " + cp1x.toFixed(1) + " " + cp1y.toFixed(1) + ", " + cp2x.toFixed(1) + " " + cp2y.toFixed(1) + ", " + p2[0] + " " + p2[1];
      }
      return d;
    }

    function renderPK() {
      var m = models[currentMed];
      if (!m) return;
      var pts = coordsFor(m.curve);
      var lineD = smoothPath(pts);
      var areaD = lineD + " L " + pts[pts.length - 1][0] + " 152 L " + pts[0][0] + " 152 Z";
      if (pathEl) pathEl.setAttribute("d", lineD);
      if (areaEl) areaEl.setAttribute("d", areaD);

      var activePt = pts[currentDay] || pts[0];
      if (dotEl) {
        dotEl.setAttribute("cx", String(activePt[0]));
        dotEl.setAttribute("cy", String(activePt[1]));
      }
      if (vlineEl) {
        vlineEl.setAttribute("x1", String(activePt[0]));
        vlineEl.setAttribute("x2", String(activePt[0]));
      }

      if (hlEl) hlEl.textContent = m.halfLife;
      if (peakEl) peakEl.textContent = m.peakWindow;
      if (ssEl) ssEl.textContent = m.steadyState;

      var dayInfo = m.days[currentDay] || m.days[0];
      if (dayBadge) dayBadge.textContent = "Relative level: " + dayInfo.level;
      if (dayTitle) dayTitle.textContent = dayInfo.title;
      if (dayExpect) dayExpect.textContent = dayInfo.expect;
      if (dayHabit) dayHabit.textContent = dayInfo.habit;

      if (daySaveBtn) {
        daySaveBtn.setAttribute("data-prep-id", "pk-" + currentMed + "-d" + currentDay);
        daySaveBtn.setAttribute(
          "data-prep-text",
          "On " +
            m.label +
            ", I want to review symptoms/appetite around " +
            dayInfo.title +
            " (expected level: " +
            dayInfo.level +
            ")."
        );
      }

      root.querySelectorAll("[data-pk-med]").forEach(function (b) {
        var on = b.getAttribute("data-pk-med") === currentMed;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      root.querySelectorAll("[data-pk-day]").forEach(function (b) {
        var on = Number(b.getAttribute("data-pk-day")) === currentDay;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      syncPrepUI();
    }

    root.querySelectorAll("[data-pk-med]").forEach(function (b) {
      b.addEventListener("click", function () {
        currentMed = b.getAttribute("data-pk-med");
        renderPK();
      });
    });
    root.querySelectorAll("[data-pk-day]").forEach(function (b) {
      b.addEventListener("click", function () {
        currentDay = Number(b.getAttribute("data-pk-day"));
        renderPK();
      });
    });

    renderPK();
  });

  // Coverage & PBM Phone-Script Decision Finder
  document.querySelectorAll("[data-decision-finder]").forEach(function (root) {
    var dataEl = root.querySelector("script[data-decision-json]");
    if (!dataEl) return;
    var paths;
    try {
      paths = JSON.parse(dataEl.textContent);
    } catch (_) {
      return;
    }

    var ins = "commercial";
    var reason = "weight";

    var headEl = root.querySelector("[data-dec-headline]");
    var rangeEl = root.querySelector("[data-dec-range]");
    var sumEl = root.querySelector("[data-dec-summary]");
    var stepsEl = root.querySelector("[data-dec-steps]");
    var scriptEl = root.querySelector("[data-dec-script]");
    var saveBtn = root.querySelector("[data-dec-save]");
    var copyBtn = root.querySelector("[data-copy-script]");

    function renderDecision() {
      var key = ins + ":" + reason;
      var data = paths[key] || paths["commercial:weight"];
      if (!data) return;
      if (headEl) headEl.textContent = data.headline;
      if (rangeEl) rangeEl.textContent = data.range;
      if (sumEl) sumEl.textContent = data.summary;
      if (stepsEl) {
        stepsEl.innerHTML = data.steps
          .map(function (s) {
            return "<li>" + escapeHtml(s) + "</li>";
          })
          .join("");
      }
      if (scriptEl) scriptEl.textContent = data.script;
      if (saveBtn) {
        saveBtn.setAttribute("data-prep-id", "coverage-" + key);
        saveBtn.setAttribute("data-prep-text", data.headline + " — " + data.script);
      }

      root.querySelectorAll("[data-dec-ins]").forEach(function (b) {
        var on = b.getAttribute("data-dec-ins") === ins;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      root.querySelectorAll("[data-dec-reason]").forEach(function (b) {
        var on = b.getAttribute("data-dec-reason") === reason;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      syncPrepUI();
    }

    root.querySelectorAll("[data-dec-ins]").forEach(function (b) {
      b.addEventListener("click", function () {
        ins = b.getAttribute("data-dec-ins");
        renderDecision();
      });
    });
    root.querySelectorAll("[data-dec-reason]").forEach(function (b) {
      b.addEventListener("click", function () {
        reason = b.getAttribute("data-dec-reason");
        renderDecision();
      });
    });
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var text = scriptEl ? scriptEl.textContent : "";
        if (text && navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            showToast("Phone script copied to clipboard");
          });
        }
      });
    }

    renderDecision();
  });

  // Archive Page Category + Keyword Filter
  var archiveRoot = document.querySelector("[data-archive-root]");
  if (archiveRoot) {
    var activeCat = "all";
    var archiveQuery = "";
    var cards = Array.from(archiveRoot.querySelectorAll("[data-article-card]"));
    var emptyArchive = archiveRoot.querySelector("[data-archive-empty]");

    function filterArchive() {
      var shown = 0;
      cards.forEach(function (c) {
        var cat = c.getAttribute("data-cat") || "";
        var text = (c.getAttribute("data-search") || "").toLowerCase();
        var ok = (activeCat === "all" || cat === activeCat) && (!archiveQuery || text.indexOf(archiveQuery) !== -1);
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (emptyArchive) emptyArchive.hidden = shown > 0;
    }

    archiveRoot.querySelectorAll("[data-archive-cat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        activeCat = btn.getAttribute("data-archive-cat");
        archiveRoot.querySelectorAll("[data-archive-cat]").forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", on ? "true" : "false");
        });
        filterArchive();
      });
    });

    var archiveInput = archiveRoot.querySelector("[data-archive-search]");
    if (archiveInput) {
      archiveInput.addEventListener("input", function () {
        archiveQuery = archiveInput.value.trim().toLowerCase();
        filterArchive();
      });
    }
  }

  // Global Instant Search Modal (Cmd+K / Ctrl+K / "/")
  var searchBackdrop = document.getElementById("search-modal-backdrop");
  var searchInput = document.getElementById("global-search-input");
  var searchResults = document.getElementById("global-search-results");

  function loadSearchIndex() {
    if (searchCache) return Promise.resolve(searchCache);
    return fetch("/search-index.json")
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        searchCache = Array.isArray(data) ? data : [];
        return searchCache;
      })
      .catch(function () {
        return [];
      });
  }

  function renderSearchHits(q) {
    if (!searchResults) return;
    loadSearchIndex().then(function (items) {
      var term = (q || "").trim().toLowerCase();
      var matches = !term
        ? items.slice(0, 7)
        : items
            .filter(function (it) {
              var blob = (it.title + " " + it.sub + " " + (it.tags || "")).toLowerCase();
              return blob.indexOf(term) !== -1;
            })
            .slice(0, 10);

      if (!matches.length) {
        searchResults.innerHTML =
          '<p style="padding:18px 12px;margin:0;color:var(--muted);font-size:.9rem">No matching guides, Q&amp;As, or terms for "' +
          escapeHtml(term) +
          '".</p>';
        return;
      }
      searchResults.innerHTML = matches
        .map(function (it) {
          return (
            '<a class="search-hit" href="' +
            escapeHtml(it.url) +
            '">' +
            '<div class="search-hit-kind">' +
            escapeHtml(it.kind) +
            "</div>" +
            '<div class="search-hit-title">' +
            escapeHtml(it.title) +
            "</div>" +
            '<div class="search-hit-sub">' +
            escapeHtml(it.sub) +
            "</div>" +
            "</a>"
          );
        })
        .join("");
    });
  }

  function openSearch() {
    if (!searchBackdrop) return;
    searchBackdrop.hidden = false;
    renderSearchHits(searchInput ? searchInput.value : "");
    if (searchInput) {
      searchInput.focus();
      searchInput.select();
    }
  }
  function closeSearch() {
    if (!searchBackdrop) return;
    searchBackdrop.hidden = true;
  }

  document.querySelectorAll("[data-open-search]").forEach(function (btn) {
    btn.addEventListener("click", openSearch);
  });
  document.querySelectorAll("[data-close-search]").forEach(function (btn) {
    btn.addEventListener("click", closeSearch);
  });
  if (searchBackdrop) {
    searchBackdrop.addEventListener("click", function (e) {
      if (e.target === searchBackdrop) closeSearch();
    });
  }
  if (searchInput) {
    searchInput.addEventListener("input", function () {
      renderSearchHits(searchInput.value);
    });
  }

  document.addEventListener("keydown", function (e) {
    var tag = document.activeElement ? document.activeElement.tagName : "";
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (!typing && e.key === "/") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape") {
      closeSearch();
      closeDrawer();
    }
  });

  // Reading Progress Bar on Article Pages
  var progressBar = document.getElementById("read-progress");
  if (progressBar) {
    window.addEventListener(
      "scroll",
      function () {
        var doc = document.documentElement;
        var scrollTop = doc.scrollTop || document.body.scrollTop;
        var max = doc.scrollHeight - doc.clientHeight;
        var pct = max > 0 ? Math.min(100, Math.max(0, (scrollTop / max) * 100)) : 0;
        progressBar.style.width = pct.toFixed(1) + "%";
      },
      { passive: true }
    );
  }

  // Biosignal Newsletter Capture (preserves exact API contract)
  document.querySelectorAll(".bsig-subscribe").forEach(function (root) {
    var form = root.querySelector(".bsig-form");
    var msg = root.querySelector(".bsig-msg");
    var btn = root.querySelector(".bsig-btn");
    if (!form) return;
    var endpoint = root.getAttribute("data-endpoint") || "https://biosignal.dev/api/subscribe";
    var source = root.getAttribute("data-source") || location.hostname;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      msg.className = "bsig-msg";
      msg.textContent = "";
      var email = form.email.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        msg.className = "bsig-msg err";
        msg.textContent = "Please enter a valid email address.";
        return;
      }
      if (!form.consent.checked) {
        msg.className = "bsig-msg err";
        msg.textContent = "Please check the box to confirm subscription.";
        return;
      }
      btn.disabled = true;
      fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          email: email,
          consent: true,
          source: source,
          company: form.company.value,
        }),
      })
        .then(function (r) {
          return r
            .json()
            .catch(function () {
              return {};
            })
            .then(function (b) {
              return { ok: r.ok, b: b };
            });
        })
        .then(function (res) {
          if (res.ok && res.b && res.b.ok) {
            form.reset();
            msg.className = "bsig-msg ok";
            msg.textContent = "You're subscribed — watch your inbox for the next weekly briefing.";
          } else {
            msg.className = "bsig-msg err";
            msg.textContent = "Something went wrong. Please try again.";
          }
        })
        .catch(function () {
          msg.className = "bsig-msg err";
          msg.textContent = "Could not reach the signup server. Please try again.";
        })
        .finally(function () {
          btn.disabled = false;
        });
    });
  });

  syncPrepUI();
})();
