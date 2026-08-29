/* Makefile Catalog - client-side catalogue, routing and filtering.
   No framework, no build step: the whole app is this file plus generated data. */
(function () {
  "use strict";

  var T = window.CATALOG.templates;
  var TAG_ORDER = window.CATALOG.tagOrder;
  var BY_SLUG = {};
  T.forEach(function (t, i) { t.index = i + 1; BY_SLUG[t.slug] = t; });

  var TOTAL_LINES = T.reduce(function (n, t) { return n + t.lines; }, 0);

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var main = $("#main"), rail = $("#rail"), input = $("#q"), toastEl = $("#toast");

  var state = { q: "", tags: [], sel: -1 };

  /* ---- helpers ---------------------------------------------------------- */

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
                    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function rxEsc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  /* Escape first, then wrap matches, so user input can never inject markup. */
  function mark(text, q) {
    var out = esc(text);
    if (!q) return out;
    try {
      return out.replace(new RegExp("(" + rxEsc(esc(q)) + ")", "gi"), "<mark>$1</mark>");
    } catch (e) { return out; }
  }

  /* Real tokenisation via highlight.js; plain escaped text if it failed to load. */
  function hl(code) {
    if (window.hljs && window.hljs.getLanguage("makefile")) {
      return window.hljs.highlight(code, { language: "makefile" }).value;
    }
    return esc(code);
  }

  function gutter(n, start) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(start + i);
    return a.join("\n");
  }

  function codeBlock(src, head, start) {
    /* Makefiles end with a newline. Rendering it would show a blank final
       line and a line number one past the end - so strip it for display only.
       Copy and download still get the original bytes. */
    var shown = src.replace(/\n+$/, "");
    var n = shown.split("\n").length;
    return '<div class="code">' +
      (head || "") +
      '<div class="code-body">' +
        '<div class="gutter" aria-hidden="true">' + gutter(n, start || 1) + "</div>" +
        '<div class="code-scroll"><pre><code class="hljs language-makefile">' +
          hl(shown) +
        "</code></pre></div>" +
      "</div></div>";
  }

  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { toastEl.classList.remove("is-on"); }, 1600);
  }

  /* ---- filtering -------------------------------------------------------- */

  function haystack(t) {
    if (!t._hay) {
      t._hay = [t.name, t.slug, t.tagline, t.summary, t.tags.join(" "),
                t.targets.join(" "), t.makefile].join("\n").toLowerCase();
    }
    return t._hay;
  }

  function visible() {
    var q = state.q.trim().toLowerCase();
    return T.filter(function (t) {
      if (state.tags.length && !state.tags.some(function (g) { return t.tags.indexOf(g) > -1; }))
        return false;
      return !q || haystack(t).indexOf(q) > -1;
    });
  }

  function tagCounts(list) {
    var c = {};
    list.forEach(function (t) {
      t.tags.forEach(function (g) { c[g] = (c[g] || 0) + 1; });
    });
    return c;
  }

  /* ---- rail ------------------------------------------------------------- */

  function renderRailIndex() {
    /* Counts reflect the text query only, so a tag never hides its own count. */
    var q = state.q.trim().toLowerCase();
    var base = q ? T.filter(function (t) { return haystack(t).indexOf(q) > -1; }) : T;
    var counts = tagCounts(base);

    var facets = TAG_ORDER.map(function (g) {
      var n = counts[g] || 0;
      var on = state.tags.indexOf(g) > -1;
      return '<button class="facet" type="button" data-tag="' + g + '"' +
             ' aria-pressed="' + on + '" data-empty="' + (n ? 0 : 1) + '">' +
             "<span>" + g + '</span><span class="n">' + n + "</span></button>";
    }).join("");

    rail.innerHTML =
      '<div class="rail-group">' +
        '<h2 class="rail-h">Filter by tag</h2>' + facets +
        (state.tags.length || state.q
          ? '<button class="reset" type="button" data-reset>clear filters</button>' : "") +
      "</div>" +
      '<div class="rail-group">' +
        '<h2 class="rail-h">Index</h2>' +
        T.map(function (t) {
          return '<a class="rail-link" href="#t/' + t.slug + '">' +
                 '<span class="i">' + String(t.index).padStart(2, "0") + "</span>" +
                 "<span>" + esc(t.name) + "</span></a>";
        }).join("") +
      "</div>" +
      '<div class="rail-group">' +
        '<h2 class="rail-h">About</h2>' +
        '<p class="rail-note">' +
          "<b>" + T.length + "</b> templates, <b>" + TOTAL_LINES + "</b> lines.<br>" +
          "Every one was built and run before it was published.<br><br>" +
          "Tested with <b>GNU Make 3.81</b> and 4.x, gcc and clang." +
        "</p>" +
      "</div>";
  }

  function renderRailDetail(t) {
    rail.innerHTML =
      '<div class="rail-group">' +
        '<h2 class="rail-h">Contents</h2>' +
        ["overview", "makefile", "sections", "when", "alternatives"].map(function (id) {
          var label = { overview: "Overview", makefile: "The Makefile",
                        sections: "Section by section", when: "Reach for this when",
                        alternatives: "Or reach for" }[id];
          return '<a class="rail-link" href="#t/' + t.slug + '"' +
                 ' data-scroll="' + id + '"><span>' + label + "</span></a>";
        }).join("") +
      "</div>" +
      '<div class="rail-group">' +
        '<h2 class="rail-h">Index</h2>' +
        T.map(function (o) {
          return '<a class="rail-link' + (o.slug === t.slug ? " is-current" : "") +
                 '" href="#t/' + o.slug + '">' +
                 '<span class="i">' + String(o.index).padStart(2, "0") + "</span>" +
                 "<span>" + esc(o.name) + "</span></a>";
        }).join("") +
      "</div>";
  }

  /* ---- index view ------------------------------------------------------- */

  function cardHTML(t, q) {
    return '<article class="card" data-slug="' + t.slug + '">' +
      '<div class="card-top">' +
        '<div class="card-line1">' +
          '<span class="card-n">' + String(t.index).padStart(2, "0") + "</span>" +
          "<h2><a href=\"#t/" + t.slug + "\">" + mark(t.name, q) + "</a></h2>" +
        "</div>" +
        "<p>" + mark(t.tagline, q) + "</p>" +
        '<div class="card-tags">' +
          t.tags.map(function (g) {
            return '<button class="tag' + (state.tags.indexOf(g) > -1 ? " is-on" : "") +
                   '" type="button" data-tag="' + g + '">' + g + "</button>";
          }).join("") +
        "</div>" +
      "</div>" +
      codeBlock(t.preview, null, t.previewStart) +
      '<div class="card-foot">' +
        '<span><span class="k">lines</span> <span class="v">' + t.lines + "</span></span>" +
        '<span><span class="k">targets</span> <span class="v">' +
          esc(t.targets.join(" ")) + "</span></span>" +
      "</div>" +
    "</article>";
  }

  function renderIndex() {
    var list = visible(), q = state.q.trim();
    document.title = "Makefile Catalog — build templates for C and C++";
    $("#foot-left").textContent = T.length + " templates · " + TOTAL_LINES + " lines";

    var head =
      '<div class="index-head">' +
        "<div><h1>Makefile templates for C and C++</h1>" +
        "<p>Eight build templates, from a four-line starter to a cross-compiling " +
        "firmware build. Each one was written as a real Makefile, compiled, run and " +
        "cleaned before it was published here — no simplified-for-the-screenshot " +
        "versions.</p></div>" +
        '<div class="count"><b>' + list.length + "</b> of " + T.length +
        (q || state.tags.length ? " shown" : " templates") + "</div>" +
      "</div>";

    var body = list.length
      ? '<div class="grid">' + list.map(function (t) { return cardHTML(t, q); }).join("") + "</div>"
      : '<div class="empty">No template matches <b>' + esc(q || state.tags.join(" + ")) +
        "</b>.<br>Try a broader term, or <b>clear filters</b> in the sidebar.</div>";

    main.innerHTML = head + body;
    renderRailIndex();
    applySel(list);
  }

  /* ---- detail view ------------------------------------------------------ */

  function detailHTML(t) {
    var head =
      '<div class="code-head">' +
        '<span class="name">Makefile</span>' +
        '<span class="sep">|</span><span>' + t.lines + " lines</span>" +
        '<span class="sep">|</span><span>' + t.bytes + " B</span>" +
        '<span class="spacer"></span>' +
        '<button class="btn" type="button" data-copy="' + t.slug + '">copy</button>' +
        '<button class="btn" type="button" data-dl="' + t.slug + '">download</button>' +
      "</div>";

    var panels =
      '<div class="panels">' +
        '<div class="panel"><h3>Layout</h3><pre>' + esc(t.layout) + "</pre></div>" +
        '<div class="panel"><h3>Usage</h3><div class="rows">' +
          t.usage.map(function (c) {
            return '<span class="cmd"><span class="p">$</span> ' + esc(c) + "</span>";
          }).join("") +
        "</div></div>" +
        '<div class="panel"><h3>Facts</h3>' +
          '<div class="kv"><span class="k">targets</span><span class="v">' +
            esc(t.targets.join(" ")) + "</span></div>" +
          '<div class="kv"><span class="k">lines</span><span class="v">' + t.lines + "</span></div>" +
          '<div class="kv"><span class="k">needs</span><span class="v">GNU Make 3.81+</span></div>' +
          '<div class="kv"><span class="k">tested</span><span class="v">gcc, clang</span></div>' +
        "</div>" +
      "</div>";

    return '<nav class="crumbs"><a href="#">catalog</a>' +
        '<span class="sep">/</span><span class="here">' + esc(t.slug) + "</span></nav>" +
      '<div class="detail-head">' +
        "<h1>" + esc(t.name) + "</h1>" +
        '<p class="lede">' + esc(t.tagline) + "</p>" +
        '<div class="card-tags">' + t.tags.map(function (g) {
          return '<span class="tag tag-static">' + g + "</span>";
        }).join("") + "</div>" +
      "</div>" +

      '<section class="sec" id="overview" style="margin-top:0">' +
        panels +
        '<p class="prose">' + esc(t.summary) + "</p>" +
      "</section>" +

      '<section class="sec" id="makefile">' +
        '<h2><span class="hash">#</span>The Makefile</h2>' +
        codeBlock(t.makefile, head) +
      "</section>" +

      '<section class="sec" id="sections">' +
        '<h2><span class="hash">#</span>Section by section</h2>' +
        '<dl class="notes">' + t.sections.map(function (s) {
          return '<div class="note"><dt>' + esc(s.title) + "</dt><dd>" + esc(s.body) + "</dd></div>";
        }).join("") + "</dl>" +
      "</section>" +

      '<section class="sec" id="when">' +
        '<h2><span class="hash">#</span>Reach for this when</h2>' +
        '<ul class="bullets">' + t.useWhen.map(function (b) {
          return "<li>" + esc(b) + "</li>";
        }).join("") + "</ul>" +
      "</section>" +

      '<section class="sec" id="alternatives">' +
        '<h2><span class="hash">#</span>Or reach for something else</h2>' +
        '<div class="xref">' + t.instead.map(function (x) {
          var o = BY_SLUG[x.slug];
          return '<a class="xrow" href="#t/' + x.slug + '">' +
            '<span class="to">' + esc(o ? o.name : x.slug) + "</span>" +
            '<span class="arrow">&rarr;</span>' +
            '<span class="why">' + esc(x.reason) + "</span></a>";
        }).join("") + "</div>" +
      "</section>";
  }

  function renderDetail(t) {
    document.title = t.name + " — Makefile Catalog";
    $("#foot-left").textContent = "templates/" + t.slug + "/Makefile";
    main.innerHTML = '<div class="detail">' + detailHTML(t) + "</div>";
    renderRailDetail(t);
  }

  /* ---- selection (j / k / enter) ---------------------------------------- */

  function applySel(list) {
    var cards = main.querySelectorAll(".card");
    if (state.sel >= list.length) state.sel = list.length - 1;
    cards.forEach(function (c, i) { c.classList.toggle("is-sel", i === state.sel); });
    if (state.sel > -1 && cards[state.sel]) {
      cards[state.sel].scrollIntoView({ block: "nearest" });
    }
  }

  function moveSel(d) {
    var list = visible();
    if (!list.length) return;
    state.sel = Math.max(0, Math.min(list.length - 1, state.sel + d));
    applySel(list);
  }

  /* ---- clipboard / download --------------------------------------------- */

  function copyText(text, btn) {
    var done = function () {
      toast("copied to clipboard");
      if (btn) {
        btn.textContent = "copied";
        btn.classList.add("is-done");
        setTimeout(function () {
          btn.textContent = "copy"; btn.classList.remove("is-done");
        }, 1400);
      }
    };
    /* clipboard API needs a secure context; file:// does not have one. */
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, function () { legacy(text, done); });
    } else {
      legacy(text, done);
    }
  }

  function legacy(text, done) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;top:0;left:-9999px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    ok ? done() : toast("copy failed — select the text manually");
  }

  function download(t) {
    var blob = new Blob([t.makefile], { type: "text/plain" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "Makefile";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    toast("saved as Makefile");
  }

  /* ---- routing ---------------------------------------------------------- */

  var lastHash = null;

  function route() {
    if (location.hash === lastHash) return;   /* popstate + hashchange both fire */
    lastHash = location.hash;
    var m = /^#t\/([\w-]+)$/.exec(location.hash);
    var t = m && BY_SLUG[m[1]];
    if (t) { renderDetail(t); } else { renderIndex(); }
    if (!m) window.scrollTo(0, 0);
    if (document.activeElement !== input) main.focus({ preventScroll: true });
  }

  /* Assigning location.hash is a fragment navigation, and the spec says that
     resets focus to the document - which would yank the caret out of the
     filter box mid-word. pushState changes the URL without navigating. */
  function goIndex() {
    var wasDetail = location.hash.indexOf("#t/") === 0;
    if (wasDetail) {
      history.pushState(null, "", location.pathname + location.search);
      lastHash = location.hash;
      window.scrollTo(0, 0);
    }
    renderIndex();
  }

  /* ---- events ----------------------------------------------------------- */

  input.addEventListener("input", function () {
    state.q = input.value;
    state.sel = -1;
    goIndex();
  });

  document.addEventListener("click", function (e) {
    var tagBtn = e.target.closest("[data-tag]");
    if (tagBtn) {
      var g = tagBtn.dataset.tag;
      var i = state.tags.indexOf(g);
      i > -1 ? state.tags.splice(i, 1) : state.tags.push(g);
      state.sel = -1;
      goIndex();
      return;
    }
    if (e.target.closest("[data-reset]")) {
      state.tags = []; state.q = ""; input.value = ""; state.sel = -1;
      renderIndex();
      return;
    }
    var scroller = e.target.closest("[data-scroll]");
    if (scroller) {
      e.preventDefault();
      var sec = document.getElementById(scroller.dataset.scroll);
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    var copyBtn = e.target.closest("[data-copy]");
    if (copyBtn) { copyText(BY_SLUG[copyBtn.dataset.copy].makefile, copyBtn); return; }

    var dlBtn = e.target.closest("[data-dl]");
    if (dlBtn) { download(BY_SLUG[dlBtn.dataset.dl]); return; }

    /* Whole card is clickable, but never swallow a real link or button. */
    var card = e.target.closest(".card");
    if (card && !e.target.closest("a, button")) {
      location.hash = "#t/" + card.dataset.slug;
    }
  });

  document.addEventListener("keydown", function (e) {
    var typing = e.target === input;

    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) {
      e.preventDefault(); input.focus(); input.select(); return;
    }
    if (e.key === "Escape") {
      if (typing) { input.blur(); return; }
      if (location.hash.indexOf("#t/") === 0) { goIndex(); return; }
      if (state.q || state.tags.length) {
        state.q = ""; input.value = ""; state.tags = []; renderIndex();
      }
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (location.hash.indexOf("#t/") === 0) return;

    if (e.key === "j" || e.key === "ArrowDown") { e.preventDefault(); moveSel(1); }
    else if (e.key === "k" || e.key === "ArrowUp") { e.preventDefault(); moveSel(-1); }
    else if (e.key === "Enter" && state.sel > -1) {
      var list = visible();
      if (list[state.sel]) location.hash = "#t/" + list[state.sel].slug;
    }
  });

  /* ---- theme ------------------------------------------------------------ */

  var themeBtn = $("#theme");
  function setTheme(name) {
    document.documentElement.setAttribute("data-theme", name);
    themeBtn.textContent = name === "dark" ? "light" : "dark";
    try { localStorage.setItem("mkcat-theme", name); } catch (e) {}
  }
  themeBtn.addEventListener("click", function () {
    setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });
  var saved = null;
  try { saved = localStorage.getItem("mkcat-theme"); } catch (e) {}
  setTheme(saved || (window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark"));

  window.addEventListener("hashchange", route);
  window.addEventListener("popstate", route);
  route();
})();
