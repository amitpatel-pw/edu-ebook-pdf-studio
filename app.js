// EduBook PDF Studio — Main Application Controller
// Zero dependencies, zero build step — GitHub Pages & Vercel ready.

(function () {
  const THEMES = [
    {
      id: "royal",
      name: "Royal Indigo",
      swatch: "linear-gradient(135deg,#1e3a8a,#0f766e)",
      primary: "#1e3a8a", accent: "#0f766e", heading: "#0f172a", body: "#1f2937",
      pageBg: "#ffffff", tblHdr: "#1e3a8a", tblHdrText: "#ffffff", zebra: "#eaf0f8",
      calloutBg: "#f0f4ff", calloutBorder: "#1e3a8a"
    },
    {
      id: "emerald",
      name: "Emerald Academy",
      swatch: "linear-gradient(135deg,#065f46,#0284c7)",
      primary: "#065f46", accent: "#0284c7", heading: "#064e3b", body: "#1f2937",
      pageBg: "#ffffff", tblHdr: "#065f46", tblHdrText: "#ffffff", zebra: "#ecfdf5",
      calloutBg: "#ecfdf5", calloutBorder: "#059669"
    },
    {
      id: "saffron",
      name: "Saffron Classic",
      swatch: "linear-gradient(135deg,#9a3412,#b45309)",
      primary: "#9a3412", accent: "#b45309", heading: "#431407", body: "#292524",
      pageBg: "#fffdf8", tblHdr: "#9a3412", tblHdrText: "#ffffff", zebra: "#fff7ed",
      calloutBg: "#fff7ed", calloutBorder: "#c2410c"
    },
    {
      id: "slate",
      name: "Minimal Slate",
      swatch: "linear-gradient(135deg,#0f172a,#475569)",
      primary: "#0f172a", accent: "#2563eb", heading: "#0f172a", body: "#334155",
      pageBg: "#ffffff", tblHdr: "#1e293b", tblHdrText: "#ffffff", zebra: "#f8fafc",
      calloutBg: "#f1f5f9", calloutBorder: "#334155"
    },
    {
      id: "plum",
      name: "Plum Scholar",
      swatch: "linear-gradient(135deg,#581c87,#db2777)",
      primary: "#581c87", accent: "#be185d", heading: "#3b0764", body: "#1f2937",
      pageBg: "#ffffff", tblHdr: "#581c87", tblHdrText: "#ffffff", zebra: "#faf5ff",
      calloutBg: "#faf5ff", calloutBorder: "#7e22ce"
    },
    {
      id: "ocean",
      name: "Ocean Teal",
      swatch: "linear-gradient(135deg,#0e7490,#1d4ed8)",
      primary: "#0e7490", accent: "#1d4ed8", heading: "#083344", body: "#1e293b",
      pageBg: "#ffffff", tblHdr: "#0e7490", tblHdrText: "#ffffff", zebra: "#ecfeff",
      calloutBg: "#ecfeff", calloutBorder: "#0891b2"
    }
  ];

  const state = {
    chapters: JSON.parse(JSON.stringify(window.SAMPLE_BOOK.chapters)),
    themeId: "royal",
    zoom: 0.78,
    selectedImg: null, // { chapterId, blockId }
    selectedBlk: null, // { chapterId, blockId }
    pageOverrides: {}, // { [pageNum]: { footer?: bool, header?: bool, hideBanners?: bool } }
    lastResult: null,
    config: {
      style: {
        pageSize: "A4",
        marginTop: 15, marginRight: 13, marginBottom: 16, marginLeft: 13,
        fontBody: "'Inter', 'Noto Sans Devanagari', 'Nirmala UI', sans-serif",
        fontHeading: "'Poppins', 'Noto Serif Devanagari', 'Noto Sans Devanagari', serif",
        fontSize: 9.8,
        lineHeight: 1.48,
        paraGap: 5.5,
        letterSpacing: 0,
        textAlign: "left",
        primary: "#1e3a8a", accent: "#0f766e", heading: "#0f172a", body: "#1f2937",
        pageBg: "#ffffff", tblHdr: "#1e3a8a", tblHdrText: "#ffffff", zebra: "#eaf0f8",
        calloutBg: "#f0f4ff", calloutBorder: "#1e3a8a",
        tblSize: 8.2, tblPad: 4, tblBorder: "border-full", tblBorderColor: "#475569", tblBorderW: 0.9, tblDarkHdrBorder: false,
        tblZebra: true, tblGroupFirst: true,
        hPlateStyle: "hstyle-plate-gradient", hAlign: "center", h1Size: 1.82, h2Size: 1.38,
        hPlateBg1: "#1e3a8a", hPlateBg2: "#0f766e", hPlateText: "#ffffff", showChapterBadge: true,
        defaultImgWidth: 78, imgBorder: true, imgShadow: false
      },
      smart: {
        autoHeadings: true,
        autoCallouts: true,
        autoAnswers: true,
        keepWithNext: true,
        splitTables: true,
        chapterBreak: true,
        h2Break: false,
        compactVocab: true,
        cleanWs: true,
        splitBy: "h1"
      },
      toc: {
        enabled: true,
        showWordCount: false,
        title: "Table of Contents",
        depth: 3
      },
      cover: {
        enabled: true,
        layout: "layout-gradient",
        badge: "COMPLETE STUDY GUIDE • 2027 EDITION",
        title: "Competitive Exam Master Handbook",
        subtitle: "Polity • Reasoning • Bilingual English Vocabulary • Geometry Formulas & Visual Tricks",
        tags: "SSC CGL, Railway, Banking, State Exams",
        author: "Amit Patel",
        edition: "Edition 2027",
        bgImage: "",
        imgFit: "contain",
        imgBg: "#ffffff"
      },
      header: {
        enabled: true,
        text: "Competitive Exam Master Handbook",
        showChapter: true
      },
      footer: {
        mode: "all-no-cover",
        customPages: "2, 4, last",
        style: "style-pills",
        showPageNum: true,
        pageNumFmt: "page-of",
        tgOn: true, tgLabel: "Join Telegram", tgUrl: "https://t.me/yourchannel",
        appOn: true, appLabel: "Get App", appUrl: "https://play.google.com/store",
        ytOn: true, ytLabel: "YouTube Classes", ytUrl: "https://youtube.com/@yourchannel",
        brandOn: false, brandLabel: "MyAcademy.in", brandUrl: ""
      },
      watermark: {
        enabled: false,
        kind: "text",
        text: "EDUCATIONAL NOTES",
        imgSrc: "",
        imgSize: 50,
        position: "center",
        repeat: "single",
        layer: "behind",
        opacity: 0.08,
        size: 42,
        angle: -32
      },
      banners: [
        {
          id: "bn-default-1",
          enabled: true,
          kind: "card",
          placement: "end",
          everyN: 4,
          manualPages: "2",
          badge: "FREE PRACTICE & UPDATES",
          title: "Download Our App & Join Daily Quiz Channel",
          subtitle: "Topic-wise mock tests, PDF revisions, and bilingual class notes updated weekly.",
          cta: "Join Now",
          url: "https://t.me/yourchannel",
          color1: "#1e3a8a",
          color2: "#0f766e",
          imgSrc: ""
        }
      ]
    }
  };

  let renderTimer = null;
  function scheduleRender(delay) {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(renderAll, delay === undefined ? 90 : delay);
  }

  function $(id) { return document.getElementById(id); }

  function toast(msg, kind) {
    const c = $("toast-container");
    const t = document.createElement("div");
    t.className = `toast ${kind || ""}`;
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3800);
  }

  function applyCssVars() {
    const s = state.config.style;
    const dims = window.EduPaginator.PAGE_DIMS_MM[s.pageSize] || window.EduPaginator.PAGE_DIMS_MM.A4;
    const root = document.documentElement.style;
    root.setProperty("--book-page-w", `${dims.w}mm`);
    root.setProperty("--book-page-h", `${dims.h}mm`);
    root.setProperty("--book-margin-t", `${s.marginTop}mm`);
    root.setProperty("--book-margin-r", `${s.marginRight}mm`);
    root.setProperty("--book-margin-b", `${s.marginBottom}mm`);
    root.setProperty("--book-margin-l", `${s.marginLeft}mm`);
    root.setProperty("--book-font-body", s.fontBody);
    root.setProperty("--book-font-heading", s.fontHeading);
    root.setProperty("--book-font-size", `${s.fontSize}pt`);
    root.setProperty("--book-line-height", String(s.lineHeight));
    root.setProperty("--book-para-gap", `${s.paraGap}pt`);
    root.setProperty("--book-text-align", s.textAlign);
    root.setProperty("--book-primary", s.primary);
    root.setProperty("--book-accent", s.accent);
    root.setProperty("--book-heading-color", s.heading);
    root.setProperty("--book-body-color", s.body);
    root.setProperty("--book-page-bg", s.pageBg);
    root.setProperty("--book-table-hdr-bg", s.tblHdr);
    root.setProperty("--book-table-hdr-text", s.tblHdrText);
    root.setProperty("--book-table-zebra", s.zebra);
    root.setProperty("--book-table-border", s.tblBorderColor || "#475569");
    root.setProperty("--book-table-border-w", `${s.tblBorderW != null ? s.tblBorderW : 0.9}pt`);
    root.setProperty("--book-table-hdr-divider", s.tblDarkHdrBorder ? (s.tblBorderColor || "#0f172a") : "rgba(255, 255, 255, 0.35)");
    root.setProperty("--book-table-pad-y", `${s.tblPad}pt`);
    root.setProperty("--book-table-pad-x", `${(s.tblPad * 1.4).toFixed(1)}pt`);
    root.setProperty("--book-table-font-size", `${s.tblSize}pt`);
    root.setProperty("--book-h-plate-bg", s.hPlateBg1 || s.primary);
    root.setProperty("--book-h-plate-bg2", s.hPlateBg2 || s.accent);
    root.setProperty("--book-h-plate-text", s.hPlateText || "#ffffff");
    root.setProperty("--book-h-align", s.hAlign || "center");
    root.setProperty("--book-h1-size", `${s.h1Size || 1.82}em`);
    root.setProperty("--book-h2-size", `${s.h2Size || 1.38}em`);
    root.setProperty("--book-callout-bg", s.calloutBg);
    root.setProperty("--book-callout-border", s.calloutBorder);

    const dynStyle = $("dynamic-page-style");
    if (dynStyle) {
      dynStyle.textContent = `@page { size: ${dims.w}mm ${dims.h}mm; margin: 0; }`;
    }
  }

  function computeBookStats() {
    let words = 0, tables = 0, images = 0;
    const chStats = [];
    for (const ch of state.chapters) {
      let cw = 0;
      for (const b of ch.blocks) {
        if (b.type === "table") tables += 1;
        if (b.type === "image") images += 1;
        cw += window.DocxStudioParser.countWords(window.DocxStudioParser.blockPlainText(b));
      }
      words += cw;
      chStats.push({ id: ch.id, title: ch.title, words: cw });
    }
    return { words, tables, images, chStats };
  }

  function renderChaptersSidebar() {
    $("chapter-count").textContent = String(state.chapters.length);
    const list = $("chapter-list");
    list.innerHTML = "";
    if (!state.chapters.length) {
      list.innerHTML = `<p class="ctrl-hint">No chapters added yet.</p>`;
      return;
    }
    state.chapters.forEach((ch, idx) => {
      const wc = ch.blocks.reduce((sum, b) => sum + window.DocxStudioParser.countWords(window.DocxStudioParser.blockPlainText(b)), 0);
      const h1Cnt = ch.blocks.filter((b) => b.type === "heading" && b.level === 1).length;
      const h2Cnt = ch.blocks.filter((b) => b.type === "heading" && b.level <= 2).length;
      const canSplitH1 = h1Cnt >= 2;
      const canSplitH2 = !canSplitH1 && h2Cnt >= 2;
      const splitBtn = canSplitH1
        ? `<button class="btn btn-xs" data-ch-act="split1" data-idx="${idx}" title="Split into ${h1Cnt} chapters by H1">✂${h1Cnt}</button>`
        : (canSplitH2 ? `<button class="btn btn-xs" data-ch-act="split2" data-idx="${idx}" title="Split into ${h2Cnt} chapters by H2 topics">✂${h2Cnt}</button>` : "");
      const item = document.createElement("div");
      item.className = "chapter-item";
      item.innerHTML = `
        <div class="chapter-item-info">
          <div class="chapter-item-title" title="${window.DocxStudioParser.escapeHtml(ch.title)}">${idx + 1}. ${window.DocxStudioParser.escapeHtml(ch.title)}</div>
          <div class="chapter-item-meta">${wc.toLocaleString()} w • ${h2Cnt} head • ${ch.hasHindi ? "EN+HI" : "EN"}</div>
        </div>
        <div class="chapter-actions">
          ${splitBtn}
          <button class="btn btn-xs" data-ch-act="up" data-idx="${idx}" ${idx === 0 ? "disabled" : ""} title="Move up">↑</button>
          <button class="btn btn-xs" data-ch-act="down" data-idx="${idx}" ${idx === state.chapters.length - 1 ? "disabled" : ""} title="Move down">↓</button>
          <button class="btn btn-xs btn-danger" data-ch-act="del" data-idx="${idx}" title="Remove">✕</button>
        </div>`;
      list.appendChild(item);
    });
  }

  function renderTypoChecks() {
    const issues = window.DocxStudioParser.detectHeadingTypos(state.chapters);
    const el = $("typo-list");
    el.innerHTML = "";
    if (issues.length) {
      issues.forEach((iss) => {
        const chip = document.createElement("div");
        chip.className = "typo-chip";
        chip.innerHTML = `<span>“<strong>${window.DocxStudioParser.escapeHtml(iss.wrong)}</strong>” → <strong>${window.DocxStudioParser.escapeHtml(iss.right)}</strong></span><button class="btn btn-xs btn-primary">Fix</button>`;
        chip.querySelector("button").addEventListener("click", () => {
          const ch = state.chapters.find((c) => c.id === iss.chapterId);
          const blk = ch && ch.blocks.find((b) => b.id === iss.blockId);
          if (blk) {
            const re = new RegExp(`\\b${iss.wrong}\\b`, "i");
            blk.text = blk.text.replace(re, iss.right);
            blk.html = window.DocxStudioParser.escapeHtml(blk.text);
            toast(`Fixed heading → "${blk.text}"`, "ok");
            renderAll();
          }
        });
        el.appendChild(chip);
      });
    }

    // Populate Detected Headings Inspector
    const hiList = $("heading-inspector-list");
    const hiCnt = $("hi-count");
    if (!hiList || !hiCnt) return;
    const allHeads = [];
    for (const ch of state.chapters) {
      for (const b of ch.blocks) {
        if (b.type === "heading") allHeads.push({ chId: ch.id, blk: b });
      }
    }
    hiCnt.textContent = String(allHeads.length);
    hiList.innerHTML = "";
    if (!allHeads.length) {
      hiList.innerHTML = `<p class="ctrl-hint">No headings detected yet. Click any line in the preview and press <strong>Make H1/H2</strong>.</p>`;
      return;
    }
    allHeads.forEach(({ chId, blk }) => {
      const row = document.createElement("div");
      row.className = "hi-row";
      row.innerHTML = `
        <button class="hi-badge lvl-${blk.level}" title="Click to cycle H1 → H2 → H3">H${blk.level}</button>
        <span class="hi-text" title="${window.DocxStudioParser.escapeHtml(blk.text)}">${window.DocxStudioParser.escapeHtml(blk.text)}</span>
        <button class="hi-demote" title="Convert back to normal paragraph">✕</button>`;
      row.querySelector(".hi-badge").addEventListener("click", () => {
        blk.level = blk.level >= 3 ? 1 : blk.level + 1;
        renderAll();
      });
      row.querySelector(".hi-text").addEventListener("click", () => {
        const t = document.getElementById(`sec-${blk.id}`);
        if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      row.querySelector(".hi-demote").addEventListener("click", () => {
        blk.type = "paragraph";
        blk.html = window.DocxStudioParser.escapeHtml(blk.text || "");
        delete blk.level;
        renderAll();
      });
      hiList.appendChild(row);
    });
  }

  function renderBannersConfig() {
    const list = $("banners-list");
    list.innerHTML = "";
    if (!state.config.banners.length) {
      list.innerHTML = `<p class="ctrl-hint">No promotional banners yet. Click <strong>+ New Banner</strong> to add one.</p>`;
      return;
    }
    state.config.banners.forEach((bn, idx) => {
      const card = document.createElement("div");
      card.className = "banner-cfg-item";
      card.innerHTML = `
        <div class="banner-cfg-head">
          <label style="display:flex;align-items:center;gap:6px;margin:0;cursor:pointer;">
            <input type="checkbox" ${bn.enabled ? "checked" : ""} data-bn-k="enabled" data-bn-i="${idx}" />
            Banner ${idx + 1}
          </label>
          <button class="btn btn-xs btn-danger" data-bn-del="${idx}">Remove</button>
        </div>
        <div class="row-2" style="margin-bottom:6px;">
          <div class="field" style="margin:0;">
            <label>Style</label>
            <select data-bn-k="kind" data-bn-i="${idx}">
              <option value="card" ${bn.kind === "card" ? "selected" : ""}>Designed Card</option>
              <option value="image" ${bn.kind === "image" ? "selected" : ""}>Uploaded Image</option>
            </select>
          </div>
          <div class="field" style="margin:0;">
            <label>Placement</label>
            <select data-bn-k="placement" data-bn-i="${idx}">
              <option value="after-cover" ${bn.placement === "after-cover" ? "selected" : ""}>After Cover</option>
              <option value="after-toc" ${bn.placement === "after-toc" ? "selected" : ""}>After Index</option>
              <option value="before-chapter" ${bn.placement === "before-chapter" ? "selected" : ""}>Before Every Chapter</option>
              <option value="every-n" ${bn.placement === "every-n" ? "selected" : ""}>Every N Pages</option>
              <option value="manual" ${bn.placement === "manual" ? "selected" : ""}>Manual Page #(s)</option>
              <option value="end" ${bn.placement === "end" ? "selected" : ""}>End of Book</option>
            </select>
          </div>
        </div>
        ${bn.placement === "every-n" ? `<div class="field"><label>Repeat Every N Pages</label><input type="number" min="2" max="50" value="${bn.everyN || 4}" data-bn-k="everyN" data-bn-i="${idx}" /></div>` : ""}
        ${bn.placement === "manual" ? `<div class="field"><label>Page Numbers (e.g. 2, 5, last)</label><input type="text" value="${window.DocxStudioParser.escapeHtml(bn.manualPages || "2")}" data-bn-k="manualPages" data-bn-i="${idx}" /></div>` : ""}
        ${bn.kind === "image" ? `
          <div class="field">
            <button class="btn btn-sm btn-block" data-bn-upload="${idx}">🖼️ ${bn.imgSrc ? "Change Banner Image" : "Upload Banner Image"}</button>
            <input type="file" accept="image/*" hidden id="bn-file-${idx}" />
          </div>
        ` : `
          <div class="field"><label>Badge Text</label><input type="text" value="${window.DocxStudioParser.escapeHtml(bn.badge)}" data-bn-k="badge" data-bn-i="${idx}" /></div>
          <div class="field"><label>Headline</label><input type="text" value="${window.DocxStudioParser.escapeHtml(bn.title)}" data-bn-k="title" data-bn-i="${idx}" /></div>
          <div class="field"><label>Subtitle</label><input type="text" value="${window.DocxStudioParser.escapeHtml(bn.subtitle)}" data-bn-k="subtitle" data-bn-i="${idx}" /></div>
          <div class="row-2">
            <div class="field"><label>Button CTA</label><input type="text" value="${window.DocxStudioParser.escapeHtml(bn.cta)}" data-bn-k="cta" data-bn-i="${idx}" /></div>
            <div class="field"><label>Colors</label><div class="row-2"><input type="color" value="${bn.color1 || "#1e3a8a"}" data-bn-k="color1" data-bn-i="${idx}" /><input type="color" value="${bn.color2 || "#0f766e"}" data-bn-k="color2" data-bn-i="${idx}" /></div></div>
          </div>
        `}
        <div class="field" style="margin-top:5px;"><label>Clickable URL</label><input type="url" value="${window.DocxStudioParser.escapeHtml(bn.url)}" data-bn-k="url" data-bn-i="${idx}" placeholder="https://..." /></div>
      `;
      list.appendChild(card);
    });

    list.querySelectorAll("[data-bn-k]").forEach((el) => {
      const evt = el.type === "checkbox" || el.tagName === "SELECT" || el.type === "color" ? "change" : "input";
      el.addEventListener(evt, () => {
        const i = parseInt(el.dataset.bnI, 10);
        const k = el.dataset.bnK;
        state.config.banners[i][k] = el.type === "checkbox" ? el.checked : (k === "everyN" ? parseInt(el.value, 10) || 4 : el.value);
        if (k === "kind" || k === "placement") renderBannersConfig();
        scheduleRender(80);
      });
    });

    list.querySelectorAll("[data-bn-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.config.banners.splice(parseInt(btn.dataset.bnDel, 10), 1);
        renderBannersConfig();
        renderAll();
      });
    });

    list.querySelectorAll("[data-bn-upload]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = parseInt(btn.dataset.bnUpload, 10);
        const fInput = $(`bn-file-${idx}`);
        fInput.onchange = () => {
          const file = fInput.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            state.config.banners[idx].imgSrc = reader.result;
            renderBannersConfig();
            renderAll();
          };
          reader.readAsDataURL(file);
        };
        fInput.click();
      });
    });
  }

  function renderAll() {
    applyCssVars();
    const res = window.EduPaginator.paginateBook(state.chapters, state.config);
    state.lastResult = res;

    const container = $("pages-container");
    container.innerHTML = "";

    res.pages.forEach((pg, idx) => {
      const pageNum = idx + 1;
      const ov = state.pageOverrides[pageNum] || {};
      const showHdr = res.helpers.shouldShowHeader(state.config, pageNum, pg.type, ov);
      const showFtr = res.helpers.shouldShowFooter(state.config, pageNum, res.totalPages, pg.type, ov);

      const wrapper = document.createElement("div");
      wrapper.className = "page-wrapper";

      // Quick per-page override bar (screen-only, hidden during Print/PDF!)
      const bar = document.createElement("div");
      bar.className = "page-controls-bar";
      bar.innerHTML = `
        <div class="page-controls-left">
          <span>Page ${pageNum} / ${res.totalPages}</span>
          <span class="page-badge-type">${pg.type}</span>
        </div>
        <div class="page-controls-right">
          <button class="p-toggle ${showFtr ? "on" : "off"}" data-pt-act="footer" data-pg="${pageNum}" title="Toggle footer on Page ${pageNum}">Footer ${showFtr ? "ON" : "OFF"}</button>
          ${pg.type !== "cover" ? `<button class="p-toggle ${showHdr ? "on" : "off"}" data-pt-act="header" data-pg="${pageNum}" title="Toggle header on Page ${pageNum}">Header ${showHdr ? "ON" : "OFF"}</button>` : ""}
        </div>`;
      wrapper.appendChild(bar);

      const sheet = document.createElement("article");
      sheet.className = `ebook-page ${pg.type === "cover" ? "cover-page" : ""} ${showHdr ? "has-header" : ""} ${showFtr ? "" : "no-footer"}`;
      sheet.id = `ebook-page-${pageNum}`;
      sheet.dataset.pageNum = String(pageNum);

      // Watermark
      if (pg.type !== "cover") {
        const wmHtml = res.helpers.buildWatermarkHtml(state.config);
        if (wmHtml) sheet.insertAdjacentHTML("beforeend", wmHtml);
      }

      // Header
      if (showHdr) {
        sheet.insertAdjacentHTML("beforeend", res.helpers.buildHeaderHtml(state.config, pg.chapterTitle));
      }

      // Body
      const bodyDiv = document.createElement("div");
      bodyDiv.className = "ebook-page-body";
      if (pg.rawHtml) {
        bodyDiv.innerHTML = pg.rawHtml;
      } else if (pg.htmlNodes) {
        pg.htmlNodes.forEach((n) => bodyDiv.appendChild(n));
      }
      sheet.appendChild(bodyDiv);

      // Footer
      if (showFtr) {
        sheet.insertAdjacentHTML("beforeend", res.helpers.buildFooterHtml(state.config, pageNum, res.totalPages));
      }

      wrapper.appendChild(sheet);
      container.appendChild(wrapper);
    });

    // Wire per-page override pills
    container.querySelectorAll(".p-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const pg = parseInt(btn.dataset.pg, 10);
        const act = btn.dataset.ptAct;
        const pageObj = res.pages[pg - 1];
        const cur = state.pageOverrides[pg] || {};
        if (act === "footer") {
          const curVal = res.helpers.shouldShowFooter(state.config, pg, res.totalPages, pageObj.type, cur);
          state.pageOverrides[pg] = Object.assign({}, cur, { footer: !curVal });
        } else if (act === "header") {
          const curVal = res.helpers.shouldShowHeader(state.config, pg, pageObj.type, cur);
          state.pageOverrides[pg] = Object.assign({}, cur, { header: !curVal });
        }
        renderAll();
      });
    });

    // Bind inline edits back to state (without re-paginating on every keystroke!)
    bindInlineEditing(container);

    // Bind internal TOC jump links
    container.querySelectorAll("[data-jump-block]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(`sec-${a.dataset.jumpBlock}`);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });

    // Update stats & right panel
    const stats = computeBookStats();
    $("top-pages").textContent = String(res.totalPages);
    $("top-words").textContent = stats.words.toLocaleString();
    $("top-tables").textContent = String(stats.tables);
    $("top-images").textContent = String(stats.images);
    $("rs-words").textContent = stats.words.toLocaleString();
    $("rs-pages").textContent = String(res.totalPages);
    $("rs-tables").textContent = String(stats.tables);
    $("rs-images").textContent = String(stats.images);
    $("read-time-badge").textContent = `${Math.max(1, Math.round(stats.words / 200))} min read`;

    // Chapter word count list
    const wcEl = $("chapter-wc-list");
    wcEl.innerHTML = stats.chStats.length
      ? stats.chStats.map((c) => `<div class="ch-wc-row"><span class="ch-wc-name" title="${window.DocxStudioParser.escapeHtml(c.title)}">${window.DocxStudioParser.escapeHtml(c.title)}</span><span class="ch-wc-val">${c.words.toLocaleString()} w</span></div>`).join("")
      : `<p class="ctrl-hint">—</p>`;

    // Right TOC panel
    const rToc = $("right-toc-list");
    rToc.innerHTML = "";
    if (!res.tocEntries.length) {
      rToc.innerHTML = `<p class="ctrl-hint">No headings found.</p>`;
    } else {
      res.tocEntries.forEach((e) => {
        const a = document.createElement("a");
        a.className = `nav-toc-item lvl-${e.level}`;
        a.href = `#sec-${e.blockId}`;
        a.innerHTML = `<span>${window.DocxStudioParser.escapeHtml(e.text)}</span><span class="nav-toc-pg">p.${e.pageNum}</span>`;
        a.addEventListener("click", (ev) => {
          ev.preventDefault();
          const t = document.getElementById(`sec-${e.blockId}`);
          if (t) t.scrollIntoView({ behavior: "smooth", block: "center" });
        });
        rToc.appendChild(a);
      });
    }

    renderChaptersSidebar();
    renderTypoChecks();
    applyZoom();
  }

  function bindInlineEditing(container) {
    container.querySelectorAll("[data-edit='heading'], [data-edit='html']").forEach((el) => {
      el.addEventListener("focus", () => {
        const ch = state.chapters.find((c) => c.id === el.dataset.chapterId);
        const blk = ch && ch.blocks.find((b) => b.id === el.dataset.blockId);
        if (!blk || (blk.type !== "paragraph" && blk.type !== "heading")) return;
        state.selectedBlk = { chapterId: ch.id, blockId: blk.id };
        const tb = $("blk-toolbar");
        if (tb) tb.classList.add("show");
      });
    });

    container.querySelectorAll("[data-edit]").forEach((el) => {
      el.addEventListener("blur", () => {
        const ch = state.chapters.find((c) => c.id === el.dataset.chapterId);
        if (!ch) return;
        const blk = ch.blocks.find((b) => b.id === el.dataset.blockId);
        if (!blk) return;
        const mode = el.dataset.edit;
        if (mode === "heading") {
          const txt = el.textContent.replace(/\s+/g, " ").trim();
          if (txt && txt !== blk.text) {
            blk.text = txt;
            blk.html = window.DocxStudioParser.escapeHtml(txt);
            if (blk.level === 1 && ch.blocks.find((b) => b.type === "heading" && b.level === 1)?.id === blk.id) {
              ch.title = txt;
            }
            scheduleRender(220);
          }
        } else if (mode === "html") {
          blk.html = el.innerHTML;
        } else if (mode === "list-item") {
          const idx = parseInt(el.dataset.itemIdx, 10);
          if (blk.items && !isNaN(idx)) blk.items[idx] = el.innerHTML;
        } else if (mode === "cell") {
          const r = parseInt(el.dataset.rowIdx, 10);
          const c = parseInt(el.dataset.colIdx, 10);
          if (blk.rows && blk.rows[r] && blk.rows[r][c]) blk.rows[r][c].html = el.innerHTML;
        }
      });
    });

    // Image click -> open floating toolbar
    container.querySelectorAll(".eb-img-wrap").forEach((wrap) => {
      wrap.addEventListener("click", (e) => {
        e.stopPropagation();
        const chId = wrap.dataset.chapterId;
        const blkId = wrap.dataset.imgBlockId;
        const ch = state.chapters.find((c) => c.id === chId);
        const blk = ch && ch.blocks.find((b) => b.id === blkId);
        if (!blk) return;
        container.querySelectorAll(".eb-img-wrap.selected").forEach((x) => x.classList.remove("selected"));
        wrap.classList.add("selected");
        state.selectedImg = { chapterId: chId, blockId: blkId };
        $("it-width").value = String(blk.widthPct || state.config.style.defaultImgWidth);
        $("it-width-val").textContent = `${blk.widthPct || state.config.style.defaultImgWidth}%`;
        $("it-align").value = blk.align || "center";
        $("it-caption").value = blk.caption || "";
        $("img-toolbar").classList.add("show");
      });
    });
  }

  function applyZoom() {
    const wrap = $("pages-zoom-wrap");
    wrap.style.transform = `scale(${state.zoom})`;
    $("zoom-val").textContent = `${Math.round(state.zoom * 100)}%`;
  }

  // Handle uploading 1 or multiple .docx files
  async function handleDocxFiles(fileList) {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    const status = $("import-status");
    status.innerHTML = `<div class="notice-box notice-info">Parsing ${files.length} file(s)…</div>`;
    let added = 0, hindiFound = false, emfCount = 0;

    for (const file of files) {
      try {
        const buf = await file.arrayBuffer();
        const result = await window.DocxStudioParser.parseDocxArrayBuffer(buf, file.name, state.config.smart);
        const importedChs = result.chapters && result.chapters.length ? result.chapters : [result.chapter];
        state.chapters.push(...importedChs);
        added += importedChs.length;
        const hc = result.meta.headingCounts || { h1: 0, h2: 0, h3: 0 };
        var lastHeadSummary = `${hc.h1} H1 / ${hc.h2} H2 / ${hc.h3} H3` + (result.meta.tableBannerHeadings ? ` (${result.meta.tableBannerHeadings} from banner tables)` : "");
        if (result.meta.hasHindi) hindiFound = true;
        emfCount += result.meta.unsupportedImages;
      } catch (err) {
        status.innerHTML = `<div class="notice-box notice-err">❌ ${window.DocxStudioParser.escapeHtml(err.message)}</div>`;
        toast(err.message, "err");
      }
    }

    if (added > 0) {
      const notes = [`Imported <strong>${added}</strong> chapter(s)`];
      if (typeof lastHeadSummary !== "undefined") notes.push(`• Detected <strong>${lastHeadSummary}</strong>.`);
      if (hindiFound) notes.push("Hindi/Devanagari font pairing active.");
      if (emfCount > 0) notes.push(`${emfCount} EMF/WMF graphic(s) flagged — click to replace.`);
      status.innerHTML = `<div class="notice-box notice-ok">✅ ${notes.join(" ")}</div>`;
      if (state.chapters.length === added && added >= 1) {
        state.config.cover.title = state.chapters[0].title;
        state.config.header.text = state.chapters[0].title;
        $("cfg-cover-title").value = state.config.cover.title;
        $("cfg-hdr-text").value = state.config.header.text;
      }
      renderAll();
      toast(`Loaded ${added} chapter(s) & synced Index!`, "ok");
    }
  }

  // Handle Google Docs link fetch (via Vercel /api/fetch-gdoc or custom proxy, with graceful GitHub Pages fallback)
  async function handleFetchGoogleDoc() {
    const rawUrl = $("gdoc-url").value.trim();
    const status = $("gdoc-status");
    const docId = window.DocxStudioParser.extractGoogleDocId(rawUrl);
    if (!docId) {
      status.innerHTML = `<div class="notice-box notice-err">Please paste a valid Google Docs URL (e.g. <code>https://docs.google.com/document/d/.../edit</code>).</div>`;
      return;
    }

    const directDownloadUrl = `https://docs.google.com/document/d/${docId}/export?format=docx`;
    const customProxy = $("proxy-url").value.trim();
    const isGhPages = /\.github\.io$/i.test(location.hostname) || location.protocol === "file:";
    const endpoint = customProxy
      ? `${customProxy.replace(/\/$/, "")}?url=${encodeURIComponent(rawUrl)}`
      : `/api/fetch-gdoc?url=${encodeURIComponent(rawUrl)}`;

    // On pure GitHub Pages without a custom proxy URL, show instant 1-click download instructions
    if (isGhPages && !customProxy) {
      status.innerHTML = `
        <div class="notice-box notice-warn">
          <strong>GitHub Pages Mode:</strong> Browser CORS blocks direct Google Docs fetching without a proxy.<br/>
          👉 <a href="${directDownloadUrl}" target="_blank" rel="noopener">Click here to download .docx directly</a>, then drop it above — <em>or deploy on Vercel for 1-click fetch!</em>
        </div>`;
      return;
    }

    status.innerHTML = `<div class="notice-box notice-info">Fetching Google Doc via proxy…</div>`;
    try {
      const resp = await fetch(endpoint);
      if (!resp.ok) {
        let msg = `HTTP ${resp.status}`;
        try {
          const j = await resp.json();
          if (j.error) msg = j.error;
        } catch (_) {}
        throw new Error(msg);
      }
      const buf = await resp.arrayBuffer();
      const result = await window.DocxStudioParser.parseDocxArrayBuffer(buf, `GoogleDoc-${docId.slice(0, 6)}.docx`, state.config.smart);
      const importedChs = result.chapters && result.chapters.length ? result.chapters : [result.chapter];
      state.chapters.push(...importedChs);
      const hc = result.meta.headingCounts || { h1: 0, h2: 0, h3: 0 };
      status.innerHTML = `<div class="notice-box notice-ok">✅ Imported <strong>${importedChs.length} chapter(s)</strong> (${result.meta.wordCount} words • ${hc.h1} H1 / ${hc.h2} H2 / ${hc.h3} H3).</div>`;
      toast("Google Doc imported!", "ok");
      renderAll();
    } catch (err) {
      status.innerHTML = `
        <div class="notice-box notice-warn">
          Could not fetch via proxy: ${window.DocxStudioParser.escapeHtml(err.message)}<br/>
          👉 <a href="${directDownloadUrl}" target="_blank" rel="noopener">Download .docx directly</a> and drop it in the uploader above.
        </div>`;
    }
  }

  // Export standalone clickable HTML e-book
  function exportStandaloneHtml() {
    const pagesHtml = $("pages-container").innerHTML;
    const dims = window.EduPaginator.PAGE_DIMS_MM[state.config.style.pageSize] || window.EduPaginator.PAGE_DIMS_MM.A4;
    const rootCss = document.documentElement.getAttribute("style") || "";
    const cssText = Array.from(document.styleSheets)
      .filter((ss) => !ss.href || ss.href.startsWith(location.origin) || ss.href.includes("styles.css"))
      .map((ss) => {
        try { return Array.from(ss.cssRules).map((r) => r.cssText).join("\n"); } catch (_) { return ""; }
      })
      .join("\n");

    const title = state.config.cover.title || "Educational E-book";
    const html = `<!DOCTYPE html>
<html lang="en" style="${window.DocxStudioParser.escapeHtml(rootCss)}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${window.DocxStudioParser.escapeHtml(title)}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Merriweather:ital,wght@0,400;0,700;1,400&family=Noto+Sans+Devanagari:wght@400;500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&family=Poppins:wght@500;600;700;800&family=STIX+Two+Text:ital,wght@0,400;0,600;1,400&display=swap" rel="stylesheet" />
<style>
${cssText}
@page { size: ${dims.w}mm ${dims.h}mm; margin: 0; }
body { background: #1e293b !important; padding: 24px 0 !important; }
.page-controls-bar { display: none !important; }
.ebook-page [contenteditable] { outline: none !important; }
@media print { body { background: #fff !important; padding: 0 !important; } }
</style>
</head>
<body>
  <div class="pages-container">${pagesHtml.replace(/contenteditable="true"/g, "")}</div>
</body>
</html>`;

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48) || "ebook"}.html`;
    a.click();
    toast("Downloaded standalone HTML e-book!", "ok");
  }

  // Save & Load JSON project
  function saveProjectJson() {
    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      themeId: state.themeId,
      config: state.config,
      pageOverrides: state.pageOverrides,
      chapters: state.chapters
    };
    const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${(state.config.cover.title || "ebook").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-project.json`;
    a.click();
    toast("Project saved (.json)", "ok");
  }

  function loadProjectJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data.chapters || !data.config) throw new Error("Invalid project JSON.");
        state.chapters = data.chapters;
        state.config.style = Object.assign({}, state.config.style, data.config.style || {});
        state.config.smart = Object.assign({}, state.config.smart, data.config.smart || {});
        state.config.toc = Object.assign({}, state.config.toc, data.config.toc || {});
        state.config.cover = Object.assign({}, state.config.cover, data.config.cover || {});
        state.config.header = Object.assign({}, state.config.header, data.config.header || {});
        state.config.footer = Object.assign({}, state.config.footer, data.config.footer || {});
        state.config.watermark = Object.assign({}, state.config.watermark, data.config.watermark || {});
        if (Array.isArray(data.config.banners)) state.config.banners = data.config.banners;
        state.themeId = data.themeId || "royal";
        state.pageOverrides = data.pageOverrides || {};
        syncInputsFromState();
        renderBannersConfig();
        renderAll();
        toast("Project loaded!", "ok");
      } catch (err) {
        toast("Failed to load JSON: " + err.message, "err");
      }
    };
    reader.readAsText(file);
  }

  function runFindReplace() {
    const needle = $("fr-find").value;
    const repl = $("fr-replace").value;
    const cs = $("fr-case").checked;
    if (!needle) return;
    const escRe = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(escRe, cs ? "g" : "gi");
    let count = 0;

    const repStr = (str) => {
      if (!str) return str;
      return str.replace(re, (m) => { count += 1; return repl; });
    };

    for (const ch of state.chapters) {
      ch.title = repStr(ch.title);
      for (const b of ch.blocks) {
        if (b.type === "heading") {
          b.text = repStr(b.text);
          b.html = window.DocxStudioParser.escapeHtml(b.text);
        } else if (b.type === "paragraph" || b.type === "callout" || b.type === "formula") {
          b.html = repStr(b.html);
        } else if (b.type === "list" && b.items) {
          b.items = b.items.map(repStr);
        } else if (b.type === "table" && b.rows) {
          b.rows.forEach((r) => r.forEach((c) => { c.html = repStr(c.html); }));
        }
      }
    }
    $("fr-status").textContent = count > 0 ? `Replaced ${count} occurrence(s).` : "No matches found.";
    if (count > 0) renderAll();
  }

  function updateCoverUi() {
    const c = state.config.cover;
    const isImgOnly = c.layout === "layout-image-only";
    const imgOnlyOpts = $("cover-img-only-opts");
    const txtFields = $("cover-text-fields");
    const thumbWrap = $("cover-thumb-wrap");
    const thumbImg = $("cover-thumb-img");
    const clearBtn = $("btn-clear-cover");
    const useDirectBtn = $("btn-use-cover-direct");
    if (imgOnlyOpts) imgOnlyOpts.style.display = isImgOnly ? "block" : "none";
    if (txtFields) txtFields.style.display = isImgOnly ? "none" : "block";
    if (thumbWrap && thumbImg) {
      if (c.bgImage) {
        thumbImg.src = c.bgImage;
        thumbWrap.style.display = "flex";
      } else {
        thumbImg.src = "";
        thumbWrap.style.display = "none";
      }
    }
    if (clearBtn) clearBtn.style.display = c.bgImage ? "inline-flex" : "none";
    if (useDirectBtn) useDirectBtn.style.display = (c.bgImage && !isImgOnly) ? "inline-flex" : "none";
  }

  function applyCoverImageFile(file, switchToDirectOnly) {
    if (!file || !file.type.startsWith("image/")) {
      toast("Please choose a valid JPG, PNG, or WebP image.", "err");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      state.config.cover.bgImage = r.result;
      state.config.cover.enabled = true;
      if (switchToDirectOnly) {
        state.config.cover.layout = "layout-image-only";
      }
      syncInputsFromState();
      renderAll();
      toast(
        switchToDirectOnly
          ? "Direct full cover image applied (no text/overlay)!"
          : "Cover background image updated!",
        "ok"
      );
    };
    r.readAsDataURL(file);
  }

  function updateWatermarkUi() {
    const wm = state.config.watermark;
    const isImg = (wm.kind || "text") === "image";
    const isTiled = (wm.repeat || "single") === "tile";
    const txtOpts = $("wm-text-opts");
    const imgOpts = $("wm-img-opts");
    const posField = $("wm-pos-field");
    const thumbWrap = $("wm-thumb-wrap");
    const thumbImg = $("wm-thumb-img");
    const clearBtn = $("btn-clear-wm-img");
    if (txtOpts) txtOpts.style.display = isImg ? "none" : "block";
    if (imgOpts) imgOpts.style.display = isImg ? "block" : "none";
    if (posField) posField.style.opacity = isTiled ? "0.45" : "1";
    if ($("cfg-wm-pos")) $("cfg-wm-pos").disabled = isTiled;
    if (thumbWrap && thumbImg) {
      if (wm.imgSrc) {
        thumbImg.src = wm.imgSrc;
        thumbWrap.style.display = "flex";
      } else {
        thumbImg.src = "";
        thumbWrap.style.display = "none";
      }
    }
    if (clearBtn) clearBtn.style.display = wm.imgSrc ? "inline-flex" : "none";
  }

  function applyWatermarkImageFile(file) {
    const isImgFile = file && (file.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(file.name || ""));
    if (!isImgFile) {
      toast("Please choose a valid PNG, JPG, WebP, or SVG image.", "err");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      state.config.watermark.imgSrc = r.result;
      state.config.watermark.kind = "image";
      state.config.watermark.enabled = true;
      syncInputsFromState();
      renderAll();
      toast("Image watermark applied to pages!", "ok");
    };
    r.readAsDataURL(file);
  }

  function initThemeGrid() {
    const grid = $("theme-grid");
    grid.innerHTML = "";
    THEMES.forEach((th) => {
      const btn = document.createElement("button");
      btn.className = `theme-card ${state.themeId === th.id ? "active" : ""}`;
      btn.innerHTML = `<span class="theme-swatch" style="background:${th.swatch};"></span><span>${th.name}</span>`;
      btn.addEventListener("click", () => {
        state.themeId = th.id;
        Object.assign(state.config.style, {
          primary: th.primary, accent: th.accent, heading: th.heading, body: th.body,
          pageBg: th.pageBg, tblHdr: th.tblHdr, tblHdrText: th.tblHdrText, zebra: th.zebra,
          calloutBg: th.calloutBg, calloutBorder: th.calloutBorder,
          hPlateBg1: th.primary, hPlateBg2: th.accent, hPlateText: "#ffffff"
        });
        syncInputsFromState();
        initThemeGrid();
        renderAll();
      });
      grid.appendChild(btn);
    });
  }

  function syncInputsFromState() {
    const s = state.config.style;
    $("cfg-page-size").value = s.pageSize;
    $("cfg-mt").value = s.marginTop; $("cfg-mr").value = s.marginRight;
    $("cfg-mb").value = s.marginBottom; $("cfg-ml").value = s.marginLeft;
    $("cfg-font-body").value = s.fontBody;
    $("cfg-font-heading").value = s.fontHeading;
    $("cfg-font-size").value = s.fontSize; $("val-font-size").textContent = `${s.fontSize}pt`;
    $("cfg-line-height").value = s.lineHeight; $("val-line-height").textContent = String(s.lineHeight);
    $("cfg-para-gap").value = s.paraGap; $("val-para-gap").textContent = `${s.paraGap}pt`;
    $("cfg-text-align").value = s.textAlign;
    $("cfg-color-primary").value = s.primary; $("cfg-color-accent").value = s.accent;
    $("cfg-color-pagebg").value = s.pageBg; $("cfg-color-heading").value = s.heading;
    $("cfg-color-body").value = s.body; $("cfg-color-tblhdr").value = s.tblHdr;
    $("cfg-color-tblhdrtext").value = s.tblHdrText; $("cfg-color-zebra").value = s.zebra;
    $("cfg-tbl-size").value = s.tblSize; $("val-tbl-size").textContent = `${s.tblSize}pt`;
    $("cfg-tbl-pad").value = s.tblPad; $("val-tbl-pad").textContent = `${s.tblPad}pt`;
    $("cfg-tbl-border").value = s.tblBorder;
    $("cfg-tbl-border-color").value = s.tblBorderColor || "#475569";
    $("cfg-tbl-border-w").value = s.tblBorderW != null ? s.tblBorderW : 0.9;
    $("val-tbl-border-w").textContent = `${s.tblBorderW != null ? s.tblBorderW : 0.9}pt`;
    $("cfg-tbl-dark-hdr").checked = !!s.tblDarkHdrBorder;
    $("cfg-tbl-zebra").checked = s.tblZebra;
    $("cfg-h-style").value = s.hPlateStyle || "hstyle-plate-gradient";
    $("cfg-h-align").value = s.hAlign || "center";
    $("cfg-h1-size").value = s.h1Size || 1.82; $("val-h1-size").textContent = `${s.h1Size || 1.82}em`;
    $("cfg-h2-size").value = s.h2Size || 1.38; $("val-h2-size").textContent = `${s.h2Size || 1.38}em`;
    $("cfg-h-bg1").value = s.hPlateBg1 || s.primary;
    $("cfg-h-bg2").value = s.hPlateBg2 || s.accent;
    $("cfg-h-text").value = s.hPlateText || "#ffffff";
    $("cfg-h-badge").checked = s.showChapterBadge !== false;
    $("cfg-tbl-group").checked = s.tblGroupFirst;
    $("cfg-img-w").value = s.defaultImgWidth; $("val-img-w").textContent = `${s.defaultImgWidth}%`;
    $("cfg-img-border").checked = s.imgBorder;
    $("cfg-img-shadow").checked = s.imgShadow;

    const sm = state.config.smart;
    $("sm-headings").checked = sm.autoHeadings; $("sm-callouts").checked = sm.autoCallouts;
    $("sm-answers").checked = sm.autoAnswers; $("sm-keep-next").checked = sm.keepWithNext;
    $("sm-split-tables").checked = sm.splitTables; $("sm-chapter-break").checked = sm.chapterBreak;
    $("sm-h2-break").checked = !!sm.h2Break;
    $("sm-compact-vocab").checked = sm.compactVocab; $("sm-clean-ws").checked = sm.cleanWs;
    if ($("cfg-split-by")) $("cfg-split-by").value = sm.splitBy || "h1";

    $("cfg-toc-enabled").checked = state.config.toc.enabled;
    $("cfg-toc-wc").checked = state.config.toc.showWordCount;
    $("cfg-toc-title").value = state.config.toc.title;
    $("cfg-toc-depth").value = String(state.config.toc.depth);

    const wm = state.config.watermark;
    $("cfg-wm-enabled").checked = !!wm.enabled;
    $("cfg-wm-kind").value = wm.kind || "text";
    $("cfg-wm-repeat").value = wm.repeat || "single";
    $("cfg-wm-text").value = wm.text || "";
    $("cfg-wm-img-size").value = wm.imgSize != null ? wm.imgSize : 50;
    $("val-wm-img-size").textContent = `${wm.imgSize != null ? wm.imgSize : 50}%`;
    $("cfg-wm-pos").value = wm.position || "center";
    $("cfg-wm-layer").value = wm.layer || "behind";
    $("cfg-wm-opacity").value = wm.opacity != null ? wm.opacity : 0.08;
    $("val-wm-opacity").textContent = String(wm.opacity != null ? wm.opacity : 0.08);
    $("cfg-wm-size").value = wm.size || 42; $("val-wm-size").textContent = `${wm.size || 42}pt`;
    $("cfg-wm-angle").value = wm.angle != null ? wm.angle : -32;
    $("val-wm-angle").textContent = `${wm.angle != null ? wm.angle : -32}°`;
    updateWatermarkUi();

    const c = state.config.cover;
    $("cfg-cover-enabled").checked = c.enabled; $("cfg-cover-layout").value = c.layout;
    $("cfg-cover-badge").value = c.badge; $("cfg-cover-title").value = c.title;
    $("cfg-cover-subtitle").value = c.subtitle; $("cfg-cover-tags").value = c.tags;
    $("cfg-cover-author").value = c.author; $("cfg-cover-edition").value = c.edition;
    $("cfg-cover-img-fit").value = c.imgFit || "contain";
    $("cfg-cover-img-bg").value = c.imgBg || "#ffffff";
    updateCoverUi();

    const f = state.config.footer;
    $("cfg-ft-mode").value = f.mode;
    $("ft-custom-pages-wrap").style.display = f.mode === "custom" ? "block" : "none";
    $("cfg-ft-pages").value = f.customPages;
    $("cfg-ft-style").value = f.style;
    $("cfg-pg-num-on").checked = f.showPageNum;
    $("cfg-pg-num-fmt").value = f.pageNumFmt;
    $("ft-tg-on").checked = f.tgOn; $("ft-tg-label").value = f.tgLabel; $("ft-tg-url").value = f.tgUrl;
    $("ft-app-on").checked = f.appOn; $("ft-app-label").value = f.appLabel; $("ft-app-url").value = f.appUrl;
    $("ft-yt-on").checked = f.ytOn; $("ft-yt-label").value = f.ytLabel; $("ft-yt-url").value = f.ytUrl;
    $("ft-brand-on").checked = f.brandOn; $("ft-brand-label").value = f.brandLabel; $("ft-brand-url").value = f.brandUrl;

    $("cfg-hdr-enabled").checked = state.config.header.enabled;
    $("cfg-hdr-text").value = state.config.header.text;
    $("cfg-hdr-chap").checked = state.config.header.showChapter;
  }

  function bindControls() {
    // Tabs
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".tab-pane").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        $(`tab-${btn.dataset.tab}`).classList.add("active");
      });
    });

    // Dropzone & upload
    const dz = $("docx-dropzone");
    const fInput = $("input-docx");
    dz.addEventListener("click", () => fInput.click());
    fInput.addEventListener("change", () => { handleDocxFiles(fInput.files); fInput.value = ""; });
    ["dragenter", "dragover"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add("dragover"); }));
    ["dragleave", "drop"].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove("dragover"); }));
    dz.addEventListener("drop", (e) => handleDocxFiles(e.dataTransfer.files));

    $("btn-load-demo").addEventListener("click", () => {
      state.chapters = JSON.parse(JSON.stringify(window.SAMPLE_BOOK.chapters));
      state.config.cover.title = window.SAMPLE_BOOK.title;
      state.config.header.text = window.SAMPLE_BOOK.title;
      state.pageOverrides = {};
      syncInputsFromState();
      renderAll();
      toast("Loaded sample book from all 4 study formats!", "ok");
    });

    $("btn-clear-book").addEventListener("click", () => {
      if (!confirm("Clear all chapters to upload a fresh book?")) return;
      state.chapters = [];
      state.pageOverrides = {};
      renderAll();
    });

    $("btn-fetch-gdoc").addEventListener("click", handleFetchGoogleDoc);

    // Chapter actions (delegated)
    $("chapter-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ch-act]");
      if (!btn) return;
      const idx = parseInt(btn.dataset.idx, 10);
      const act = btn.dataset.chAct;
      if (act === "up" && idx > 0) {
        [state.chapters[idx - 1], state.chapters[idx]] = [state.chapters[idx], state.chapters[idx - 1]];
      } else if (act === "down" && idx < state.chapters.length - 1) {
        [state.chapters[idx + 1], state.chapters[idx]] = [state.chapters[idx], state.chapters[idx + 1]];
      } else if (act === "split1" || act === "split2") {
        const lvl = act === "split1" ? 1 : 2;
        const parts = window.DocxStudioParser.splitExistingChapter(state.chapters[idx], lvl);
        if (parts.length > 1) {
          state.chapters.splice(idx, 1, ...parts);
          toast(`Split into ${parts.length} chapters!`, "ok");
        }
      } else if (act === "del") {
        state.chapters.splice(idx, 1);
      }
      renderAll();
    });

    // Add standalone image block
    $("btn-add-image-block").addEventListener("click", () => $("input-insert-img").click());
    $("input-insert-img").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (!state.chapters.length) {
          state.chapters.push({ id: window.DocxStudioParser.makeId("ch"), title: "Images", sourceName: "Inserted", hasHindi: false, blocks: [] });
        }
        state.chapters[state.chapters.length - 1].blocks.push({
          id: window.DocxStudioParser.makeId("img"),
          type: "image",
          src: reader.result,
          widthPct: state.config.style.defaultImgWidth,
          align: "center",
          caption: file.name.replace(/\.[^.]+$/, "")
        });
        renderAll();
        toast("Image added to end of book.", "ok");
      };
      reader.readAsDataURL(file);
      e.target.value = "";
    });

    // Quick bind helper
    const bindVal = (id, path, parser, labelId, suffix) => {
      const el = $(id);
      const evt = el.type === "checkbox" || el.tagName === "SELECT" || el.type === "color" ? "change" : "input";
      el.addEventListener(evt, () => {
        const val = el.type === "checkbox" ? el.checked : (parser ? parser(el.value) : el.value);
        const parts = path.split(".");
        let obj = state.config;
        for (let i = 0; i < parts.length - 1; i++) obj = obj[parts[i]];
        obj[parts[parts.length - 1]] = val;
        if (labelId) $(labelId).textContent = `${val}${suffix || ""}`;
        if (id === "cfg-ft-mode") $("ft-custom-pages-wrap").style.display = val === "custom" ? "block" : "none";
        scheduleRender(60);
      });
    };

    bindVal("cfg-page-size", "style.pageSize");
    bindVal("cfg-mt", "style.marginTop", Number); bindVal("cfg-mr", "style.marginRight", Number);
    bindVal("cfg-mb", "style.marginBottom", Number); bindVal("cfg-ml", "style.marginLeft", Number);
    bindVal("cfg-font-body", "style.fontBody"); bindVal("cfg-font-heading", "style.fontHeading");
    bindVal("cfg-font-size", "style.fontSize", Number, "val-font-size", "pt");
    bindVal("cfg-line-height", "style.lineHeight", Number, "val-line-height");
    bindVal("cfg-para-gap", "style.paraGap", Number, "val-para-gap", "pt");
    bindVal("cfg-text-align", "style.textAlign");
    bindVal("cfg-color-primary", "style.primary"); bindVal("cfg-color-accent", "style.accent");
    bindVal("cfg-color-pagebg", "style.pageBg"); bindVal("cfg-color-heading", "style.heading");
    bindVal("cfg-color-body", "style.body"); bindVal("cfg-color-tblhdr", "style.tblHdr");
    bindVal("cfg-color-tblhdrtext", "style.tblHdrText"); bindVal("cfg-color-zebra", "style.zebra");
    bindVal("cfg-tbl-size", "style.tblSize", Number, "val-tbl-size", "pt");
    bindVal("cfg-tbl-pad", "style.tblPad", Number, "val-tbl-pad", "pt");
    bindVal("cfg-tbl-border", "style.tblBorder");
    bindVal("cfg-tbl-border-color", "style.tblBorderColor");
    bindVal("cfg-tbl-border-w", "style.tblBorderW", Number, "val-tbl-border-w", "pt");
    bindVal("cfg-tbl-dark-hdr", "style.tblDarkHdrBorder");
    bindVal("cfg-tbl-zebra", "style.tblZebra"); bindVal("cfg-tbl-group", "style.tblGroupFirst");
    bindVal("cfg-h-style", "style.hPlateStyle");
    bindVal("cfg-h-align", "style.hAlign");
    bindVal("cfg-h1-size", "style.h1Size", Number, "val-h1-size", "em");
    bindVal("cfg-h2-size", "style.h2Size", Number, "val-h2-size", "em");
    bindVal("cfg-h-bg1", "style.hPlateBg1");
    bindVal("cfg-h-bg2", "style.hPlateBg2");
    bindVal("cfg-h-text", "style.hPlateText");
    bindVal("cfg-h-badge", "style.showChapterBadge");

    // 1-click Table Line Darkness presets
    const TBL_PRESETS = {
      light:  { border: "border-full",      color: "#cbd5e1", w: 0.6, darkHdr: false, zebra: "#f4f7fb" },
      medium: { border: "border-full",      color: "#475569", w: 0.9, darkHdr: false, zebra: "#eaf0f8" },
      dark:   { border: "border-dark-grid", color: "#1e293b", w: 1.2, darkHdr: true,  zebra: "#e2e8f0" },
      black:  { border: "border-dark-grid", color: "#000000", w: 1.3, darkHdr: true,  zebra: "#e5e7eb" }
    };
    document.querySelectorAll("[data-tbl-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = TBL_PRESETS[btn.dataset.tblPreset];
        if (!p) return;
        Object.assign(state.config.style, {
          tblBorder: p.border,
          tblBorderColor: p.color,
          tblBorderW: p.w,
          tblDarkHdrBorder: p.darkHdr,
          zebra: p.zebra
        });
        syncInputsFromState();
        renderAll();
        toast(`Table lines set to ${btn.textContent}`, "ok");
      });
    });
    bindVal("cfg-img-w", "style.defaultImgWidth", Number, "val-img-w", "%");
    bindVal("cfg-img-border", "style.imgBorder"); bindVal("cfg-img-shadow", "style.imgShadow");

    bindVal("sm-headings", "smart.autoHeadings"); bindVal("sm-callouts", "smart.autoCallouts");
    bindVal("sm-answers", "smart.autoAnswers"); bindVal("sm-keep-next", "smart.keepWithNext");
    bindVal("sm-split-tables", "smart.splitTables"); bindVal("sm-chapter-break", "smart.chapterBreak");
    bindVal("sm-h2-break", "smart.h2Break");
    bindVal("sm-compact-vocab", "smart.compactVocab"); bindVal("sm-clean-ws", "smart.cleanWs");
    bindVal("cfg-split-by", "smart.splitBy");

    bindVal("cfg-toc-enabled", "toc.enabled"); bindVal("cfg-toc-wc", "toc.showWordCount");
    bindVal("cfg-toc-title", "toc.title"); bindVal("cfg-toc-depth", "toc.depth", Number);

    bindVal("cfg-wm-enabled", "watermark.enabled");
    bindVal("cfg-wm-kind", "watermark.kind");
    $("cfg-wm-kind").addEventListener("change", updateWatermarkUi);
    bindVal("cfg-wm-repeat", "watermark.repeat");
    $("cfg-wm-repeat").addEventListener("change", updateWatermarkUi);
    bindVal("cfg-wm-text", "watermark.text");
    bindVal("cfg-wm-img-size", "watermark.imgSize", Number, "val-wm-img-size", "%");
    bindVal("cfg-wm-pos", "watermark.position");
    bindVal("cfg-wm-layer", "watermark.layer");
    bindVal("cfg-wm-opacity", "watermark.opacity", Number, "val-wm-opacity");
    bindVal("cfg-wm-size", "watermark.size", Number, "val-wm-size", "pt");
    bindVal("cfg-wm-angle", "watermark.angle", Number, "val-wm-angle", "°");

    $("btn-wm-angle-straight").addEventListener("click", () => {
      state.config.watermark.angle = 0;
      $("cfg-wm-angle").value = 0;
      $("val-wm-angle").textContent = "0°";
      renderAll();
    });
    $("btn-wm-angle-diag").addEventListener("click", () => {
      state.config.watermark.angle = -32;
      $("cfg-wm-angle").value = -32;
      $("val-wm-angle").textContent = "-32°";
      renderAll();
    });

    $("btn-upload-wm-img").addEventListener("click", () => $("input-wm-img").click());
    $("input-wm-img").addEventListener("change", (e) => {
      if (e.target.files[0]) applyWatermarkImageFile(e.target.files[0]);
      e.target.value = "";
    });
    const wmdz = $("wm-dropzone");
    wmdz.addEventListener("click", () => $("input-wm-img").click());
    ["dragenter", "dragover"].forEach((ev) => wmdz.addEventListener(ev, (e) => { e.preventDefault(); wmdz.classList.add("dragover"); }));
    ["dragleave", "drop"].forEach((ev) => wmdz.addEventListener(ev, (e) => { e.preventDefault(); wmdz.classList.remove("dragover"); }));
    wmdz.addEventListener("drop", (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) applyWatermarkImageFile(f);
    });
    $("btn-clear-wm-img").addEventListener("click", () => {
      state.config.watermark.imgSrc = "";
      updateWatermarkUi();
      renderAll();
      toast("Watermark image removed.");
    });

    bindVal("cfg-cover-enabled", "cover.enabled"); bindVal("cfg-cover-layout", "cover.layout");
    $("cfg-cover-layout").addEventListener("change", updateCoverUi);
    bindVal("cfg-cover-img-fit", "cover.imgFit"); bindVal("cfg-cover-img-bg", "cover.imgBg");
    bindVal("cfg-cover-badge", "cover.badge"); bindVal("cfg-cover-title", "cover.title");
    bindVal("cfg-cover-subtitle", "cover.subtitle"); bindVal("cfg-cover-tags", "cover.tags");
    bindVal("cfg-cover-author", "cover.author"); bindVal("cfg-cover-edition", "cover.edition");

    $("btn-upload-cover-direct").addEventListener("click", () => $("input-cover-direct-img").click());
    $("input-cover-direct-img").addEventListener("change", (e) => {
      if (e.target.files[0]) applyCoverImageFile(e.target.files[0], true);
      e.target.value = "";
    });

    $("btn-upload-cover").addEventListener("click", () => $("input-cover-img").click());
    $("input-cover-img").addEventListener("change", (e) => {
      if (e.target.files[0]) applyCoverImageFile(e.target.files[0], false);
      e.target.value = "";
    });

    const cdz = $("cover-dropzone");
    cdz.addEventListener("click", () => $("input-cover-direct-img").click());
    ["dragenter", "dragover"].forEach((ev) => cdz.addEventListener(ev, (e) => { e.preventDefault(); cdz.classList.add("dragover"); }));
    ["dragleave", "drop"].forEach((ev) => cdz.addEventListener(ev, (e) => { e.preventDefault(); cdz.classList.remove("dragover"); }));
    cdz.addEventListener("drop", (e) => {
      const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) applyCoverImageFile(f, true);
    });

    $("btn-use-cover-direct").addEventListener("click", () => {
      state.config.cover.layout = "layout-image-only";
      syncInputsFromState();
      renderAll();
      toast("Switched to Direct Full Cover Image!", "ok");
    });

    $("btn-clear-cover").addEventListener("click", () => {
      state.config.cover.bgImage = "";
      updateCoverUi();
      renderAll();
      toast("Cover image removed.");
    });

    bindVal("cfg-ft-mode", "footer.mode"); bindVal("cfg-ft-pages", "footer.customPages");
    bindVal("cfg-ft-style", "footer.style"); bindVal("cfg-pg-num-on", "footer.showPageNum");
    bindVal("cfg-pg-num-fmt", "footer.pageNumFmt");
    bindVal("ft-tg-on", "footer.tgOn"); bindVal("ft-tg-label", "footer.tgLabel"); bindVal("ft-tg-url", "footer.tgUrl");
    bindVal("ft-app-on", "footer.appOn"); bindVal("ft-app-label", "footer.appLabel"); bindVal("ft-app-url", "footer.appUrl");
    bindVal("ft-yt-on", "footer.ytOn"); bindVal("ft-yt-label", "footer.ytLabel"); bindVal("ft-yt-url", "footer.ytUrl");
    bindVal("ft-brand-on", "footer.brandOn"); bindVal("ft-brand-label", "footer.brandLabel"); bindVal("ft-brand-url", "footer.brandUrl");

    bindVal("cfg-hdr-enabled", "header.enabled"); bindVal("cfg-hdr-text", "header.text");
    bindVal("cfg-hdr-chap", "header.showChapter");

    $("btn-add-banner").addEventListener("click", () => {
      state.config.banners.push({
        id: window.DocxStudioParser.makeId("bn"),
        enabled: true,
        kind: "card",
        placement: "after-cover",
        everyN: 4,
        manualPages: "2",
        badge: "ANNOUNCEMENT",
        title: "New Live Batch Starting Soon",
        subtitle: "Click to enroll or get free syllabus PDF.",
        cta: "Explore",
        url: "https://t.me/yourchannel",
        color1: state.config.style.primary,
        color2: state.config.style.accent,
        imgSrc: ""
      });
      renderBannersConfig();
      renderAll();
    });

    $("btn-run-smart-clean").addEventListener("click", () => {
      let cleaned = 0;
      for (const ch of state.chapters) {
        for (const b of ch.blocks) {
          if (b.type === "paragraph" && state.config.smart.cleanWs) {
            const before = b.html;
            b.html = b.html.replace(/[ \t]{2,}/g, " ").trim();
            if (b.html !== before) cleaned += 1;
          }
          if (b.type === "image" && !b.widthPct) {
            b.widthPct = state.config.style.defaultImgWidth;
            b.align = "center";
          }
        }
      }
      const promoted = window.DocxStudioParser.reDetectHeadingsInChapters(state.chapters);
      renderAll();
      toast(`Smart alignment complete (${promoted} heading(s) promoted, ${cleaned} blocks cleaned).`, "ok");
    });

    // Zoom controls
    $("btn-zoom-in").addEventListener("click", () => { state.zoom = Math.min(1.4, +(state.zoom + 0.08).toFixed(2)); applyZoom(); });
    $("btn-zoom-out").addEventListener("click", () => { state.zoom = Math.max(0.4, +(state.zoom - 0.08).toFixed(2)); applyZoom(); });
    $("btn-zoom-fit").addEventListener("click", () => {
      const avail = $("preview-scroll").clientWidth - 60;
      const dims = window.EduPaginator.PAGE_DIMS_MM[state.config.style.pageSize] || window.EduPaginator.PAGE_DIMS_MM.A4;
      const pgPx = (dims.w * 96) / 25.4;
      state.zoom = Math.max(0.42, Math.min(1.15, +(avail / pgPx).toFixed(2)));
      applyZoom();
    });
    $("btn-repaginate").addEventListener("click", () => { renderAll(); toast("Pages refreshed & Index synced.", "ok"); });

    // Image floating toolbar
    const getSelectedImgBlock = () => {
      if (!state.selectedImg) return null;
      const ch = state.chapters.find((c) => c.id === state.selectedImg.chapterId);
      return ch ? { ch, blk: ch.blocks.find((b) => b.id === state.selectedImg.blockId) } : null;
    };
    $("it-width").addEventListener("input", (e) => {
      const ref = getSelectedImgBlock(); if (!ref || !ref.blk) return;
      ref.blk.widthPct = Number(e.target.value);
      $("it-width-val").textContent = `${ref.blk.widthPct}%`;
      scheduleRender(70);
    });
    $("it-align").addEventListener("change", (e) => {
      const ref = getSelectedImgBlock(); if (!ref || !ref.blk) return;
      ref.blk.align = e.target.value; renderAll();
    });
    $("it-caption").addEventListener("input", (e) => {
      const ref = getSelectedImgBlock(); if (!ref || !ref.blk) return;
      ref.blk.caption = e.target.value; scheduleRender(140);
    });
    $("it-replace").addEventListener("click", () => $("it-replace-input").click());
    $("it-replace-input").addEventListener("change", (e) => {
      const ref = getSelectedImgBlock(); const f = e.target.files[0];
      if (!ref || !ref.blk || !f) return;
      const r = new FileReader();
      r.onload = () => {
        ref.blk.src = r.result;
        delete ref.blk.svg;
        delete ref.blk.unsupported;
        renderAll();
        toast("Image replaced!", "ok");
      };
      r.readAsDataURL(f);
      e.target.value = "";
    });
    $("it-delete").addEventListener("click", () => {
      const ref = getSelectedImgBlock(); if (!ref || !ref.blk) return;
      ref.ch.blocks = ref.ch.blocks.filter((b) => b.id !== ref.blk.id);
      state.selectedImg = null;
      $("img-toolbar").classList.remove("show");
      renderAll();
      toast("Image removed.");
    });
    $("it-close").addEventListener("click", () => {
      state.selectedImg = null;
      $("img-toolbar").classList.remove("show");
      document.querySelectorAll(".eb-img-wrap.selected").forEach((x) => x.classList.remove("selected"));
    });
    // Floating Block Level Toolbar actions
    const blkTb = $("blk-toolbar");
    if (blkTb) {
      blkTb.querySelectorAll("[data-bt-lvl]").forEach((btn) => {
        btn.addEventListener("click", () => {
          if (!state.selectedBlk) return;
          const ch = state.chapters.find((c) => c.id === state.selectedBlk.chapterId);
          const blk = ch && ch.blocks.find((b) => b.id === state.selectedBlk.blockId);
          if (!blk) return;
          const lvl = parseInt(btn.dataset.btLvl, 10);
          const plain = window.DocxStudioParser.stripTags(blk.text || blk.html || "").trim();
          if (lvl === 0) {
            blk.type = "paragraph";
            blk.html = window.DocxStudioParser.escapeHtml(plain);
            delete blk.level;
            toast("Converted to normal paragraph.");
          } else {
            blk.type = "heading";
            blk.level = lvl;
            blk.text = plain;
            blk.html = window.DocxStudioParser.escapeHtml(plain);
            toast(`Set as H${lvl} Heading — Index updated!`, "ok");
          }
          blkTb.classList.remove("show");
          renderAll();
        });
      });
      $("bt-close").addEventListener("click", () => blkTb.classList.remove("show"));
    }

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".eb-img-wrap") && !e.target.closest("#img-toolbar")) {
        $("img-toolbar").classList.remove("show");
      }
      if (!e.target.closest("[data-edit='heading'], [data-edit='html']") && !e.target.closest("#blk-toolbar")) {
        const btb = $("blk-toolbar");
        if (btb) btb.classList.remove("show");
      }
    });

    // Modals & Topbar buttons
    $("btn-find-replace").addEventListener("click", () => $("modal-find").classList.add("show"));
    $("btn-do-replace").addEventListener("click", runFindReplace);
    $("btn-deploy-help").addEventListener("click", () => $("modal-deploy").classList.add("show"));
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => $(btn.dataset.close).classList.remove("show"));
    });

    $("btn-save-json").addEventListener("click", saveProjectJson);
    $("btn-load-json").addEventListener("click", () => $("input-load-json").click());
    $("input-load-json").addEventListener("change", (e) => { if (e.target.files[0]) loadProjectJson(e.target.files[0]); e.target.value = ""; });
    $("btn-export-html").addEventListener("click", exportStandaloneHtml);

    $("btn-export-pdf").addEventListener("click", () => {
      renderAll();
      toast('Choose "Save as PDF", Margins: "None", and enable "Background graphics"!', "ok");
      setTimeout(() => window.print(), 260);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initThemeGrid();
    syncInputsFromState();
    renderBannersConfig();
    bindControls();
    renderAll();
    // Auto-fit once fonts load
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => scheduleRender(50));
    }
  });
})();
