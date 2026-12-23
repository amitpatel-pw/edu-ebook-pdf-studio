// Exact Height-Measured Pagination Engine
// - Splits long tables across pages with repeated <thead> headers
// - Groups empty first-column cells (e.g., Part I / Article 1, 2, 3)
// - Prevents orphan headings (keep-with-next)
// - Two-pass clickable Index/TOC with exact page numbers & section word counts
// - Supports Footer rules (All / First / Last / First+Last / Manual e.g. "1,3,5-7,last") + per-page overrides
// - Supports Promotional Banners at Cover/Index/Chapter/End/Every-N/Manual pages

(function (global) {
  const PAGE_DIMS_MM = {
    A4: { w: 210, h: 297 },
    A5: { w: 148, h: 210 },
    "6x9": { w: 152.4, h: 228.6 },
    LETTER: { w: 215.9, h: 279.4 }
  };

  function mmToPx(mm) {
    return (mm * 96) / 25.4;
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Parses rules like "1, 3, 5-7, last" into Set of 1-based page numbers
  function parsePageRule(ruleStr, totalPages, coverOffset) {
    const out = new Set();
    if (!ruleStr) return out;
    const tokens = String(ruleStr)
      .split(/[,;\s]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    for (const tok of tokens) {
      if (tok === "last" || tok === "end") {
        out.add(totalPages);
      } else if (tok === "first") {
        out.add(1);
      } else if (tok === "first-content") {
        out.add(Math.min(totalPages, 1 + (coverOffset || 0)));
      } else if (/^\d+-\d+$/.test(tok)) {
        const [a, b] = tok.split("-").map((n) => parseInt(n, 10));
        const lo = Math.max(1, Math.min(a, b));
        const hi = Math.min(totalPages, Math.max(a, b));
        for (let p = lo; p <= hi; p++) out.add(p);
      } else if (/^\d+$/.test(tok)) {
        const p = parseInt(tok, 10);
        if (p >= 1 && p <= totalPages) out.add(p);
      }
    }
    return out;
  }

  function shouldShowFooter(cfg, pageNum, totalPages, pageType, override) {
    if (override && typeof override.footer === "boolean") return override.footer;
    const mode = cfg.footer.mode || "all-no-cover";
    if (mode === "none") return false;
    if (mode === "all") return true;
    if (mode === "all-no-cover") return pageType !== "cover";
    if (mode === "first-content") {
      const firstContent = cfg.cover.enabled ? 2 : 1;
      return pageNum === firstContent;
    }
    if (mode === "last") return pageNum === totalPages;
    if (mode === "first-and-last") {
      const firstPg = cfg.cover.enabled ? 2 : 1;
      return pageNum === firstPg || pageNum === totalPages;
    }
    if (mode === "custom") {
      const set = parsePageRule(cfg.footer.customPages, totalPages, cfg.cover.enabled ? 1 : 0);
      return set.has(pageNum);
    }
    return pageType !== "cover";
  }

  function shouldShowHeader(cfg, pageNum, pageType, override) {
    if (!cfg.header.enabled) return false;
    if (pageType === "cover") return false;
    if (override && typeof override.header === "boolean") return override.header;
    return true;
  }

  function buildCoverHtml(cfg) {
    const c = cfg.cover;

    // Direct Full Cover Image Only (zero text, zero badges, zero dark overlay)
    if (c.layout === "layout-image-only") {
      if (!c.bgImage) {
        return `
          <div class="cover-wrap layout-image-only is-empty">
            <div class="cover-empty-hint">
              <div style="font-size:32pt;margin-bottom:8pt;">🖼️</div>
              <div style="font-size:14pt;font-weight:700;color:#0f172a;">Upload Your Cover Image</div>
              <div style="font-size:10pt;color:#475569;margin-top:5pt;line-height:1.45;">Left panel → <strong>Cover</strong> tab → click or drop a JPG, PNG, or WebP cover image to place it directly as Page 1.</div>
            </div>
          </div>`;
      }
      const fit = c.imgFit || "contain";
      const bg = c.imgBg || "#ffffff";
      return `
        <div class="cover-wrap layout-image-only" style="background:${esc(bg)};">
          <img class="cover-full-img" src="${c.bgImage}" alt="${esc(c.title || "Book Cover")}" style="object-fit:${esc(fit)};" />
        </div>`;
    }

    const tags = (c.tags || "")
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => `<span class="cover-tag">${esc(t)}</span>`)
      .join("");
    const bgStyle = c.bgImage
      ? `style="background-image:linear-gradient(180deg, rgba(15,23,42,0.52), rgba(15,23,42,0.82)), url('${c.bgImage}');color:#ffffff;"`
      : "";
    const cls = `cover-wrap ${c.layout || "layout-gradient"} ${c.bgImage ? "has-bg-img" : ""}`;

    if (c.layout === "layout-split" && !c.bgImage) {
      return `
        <div class="${cls}">
          <div class="cover-split-top">
            ${c.badge ? `<div><span class="cover-badge">${esc(c.badge)}</span></div>` : ""}
            <h1 class="cover-title">${esc(c.title)}</h1>
            <p class="cover-subtitle">${esc(c.subtitle)}</p>
          </div>
          <div class="cover-split-bottom">
            <div class="cover-tags">${tags}</div>
            <div class="cover-footer">
              <div><div class="cover-author">${esc(c.author)}</div><div class="cover-meta">${esc(c.edition)}</div></div>
              <div class="cover-meta" style="text-align:right;">E-book Edition</div>
            </div>
          </div>
        </div>`;
    }

    return `
      <div class="${cls}" ${bgStyle}>
        <div class="cover-decor-ring"></div>
        <div class="cover-decor-ring-2"></div>
        <div style="padding-top:8mm;">
          ${c.badge ? `<span class="cover-badge">${esc(c.badge)}</span>` : ""}
        </div>
        <div style="position:relative;z-index:2;">
          <h1 class="cover-title">${esc(c.title)}</h1>
          <p class="cover-subtitle">${esc(c.subtitle)}</p>
          ${tags ? `<div class="cover-tags">${tags}</div>` : ""}
        </div>
        <div class="cover-footer" style="position:relative;z-index:2;">
          <div>
            <div class="cover-author">${esc(c.author)}</div>
            <div class="cover-meta">${esc(c.edition)}</div>
          </div>
          <div class="cover-meta" style="text-align:right;">Clickable PDF Edition</div>
        </div>
      </div>`;
  }

  function buildBannerHtml(banner) {
    if (!banner || !banner.enabled) return "";
    const href = banner.url && /^https?:\/\//i.test(banner.url) ? banner.url : "#";
    const target = href !== "#" ? `target="_blank" rel="noopener"` : "";

    if (banner.kind === "image" && banner.imgSrc) {
      return `<a class="promo-banner-img" href="${esc(href)}" ${target}><img src="${banner.imgSrc}" alt="${esc(banner.title || "Promotion")}" /></a>`;
    }
    const c1 = banner.color1 || "#4f46e5";
    const c2 = banner.color2 || "#0f766e";
    return `
      <a class="promo-banner" href="${esc(href)}" ${target} style="background:linear-gradient(120deg, ${c1}, ${c2});">
        <div class="pb-content">
          ${banner.badge ? `<span class="pb-badge">${esc(banner.badge)}</span>` : ""}
          <div class="pb-title">${esc(banner.title || "Join Our Latest Batch")}</div>
          ${banner.subtitle ? `<div class="pb-sub">${esc(banner.subtitle)}</div>` : ""}
        </div>
        ${banner.cta ? `<span class="pb-cta">${esc(banner.cta)} →</span>` : ""}
      </a>`;
  }

  function buildFooterHtml(cfg, pageNum, totalPages) {
    const f = cfg.footer;
    const links = [];
    if (f.tgOn && f.tgUrl) {
      links.push(`<a class="ft-link ft-tg" href="${esc(f.tgUrl)}" target="_blank" rel="noopener">✈️ ${esc(f.tgLabel || "Telegram")}</a>`);
    }
    if (f.appOn && f.appUrl) {
      links.push(`<a class="ft-link ft-app" href="${esc(f.appUrl)}" target="_blank" rel="noopener">📱 ${esc(f.appLabel || "Get App")}</a>`);
    }
    if (f.ytOn && f.ytUrl) {
      links.push(`<a class="ft-link ft-yt" href="${esc(f.ytUrl)}" target="_blank" rel="noopener">▶ ${esc(f.ytLabel || "YouTube")}</a>`);
    }
    if (f.brandOn && f.brandLabel) {
      if (f.brandUrl) {
        links.push(`<a class="ft-link" href="${esc(f.brandUrl)}" target="_blank" rel="noopener">🌐 ${esc(f.brandLabel)}</a>`);
      } else {
        links.push(`<span class="ft-brand">${esc(f.brandLabel)}</span>`);
      }
    }

    let pgTxt = "";
    if (f.showPageNum) {
      if (f.pageNumFmt === "slash") pgTxt = `${pageNum} / ${totalPages}`;
      else if (f.pageNumFmt === "num") pgTxt = `${pageNum}`;
      else pgTxt = `Page ${pageNum} of ${totalPages}`;
    }

    return `
      <div class="ebook-running-footer ${esc(f.style || "style-pills")}">
        <div class="ft-links">${links.join("")}</div>
        ${pgTxt ? `<div class="ft-page-num">${esc(pgTxt)}</div>` : ""}
      </div>`;
  }

  function buildHeaderHtml(cfg, chapterTitle) {
    return `
      <div class="ebook-running-header">
        <span class="rh-book">${esc(cfg.header.text || cfg.cover.title)}</span>
        ${cfg.header.showChapter ? `<span class="rh-chap">${esc(chapterTitle || "")}</span>` : ""}
      </div>`;
  }

  function buildWatermarkHtml(cfg) {
    const wm = cfg.watermark || {};
    if (!wm.enabled) return "";
    const kind = wm.kind || "text";
    const opacity = wm.opacity != null ? wm.opacity : 0.08;
    const angle = wm.angle != null ? wm.angle : -32;
    const pos = wm.position || "center";
    const layerCls = wm.layer === "front" ? "wm-front" : "";
    const repeat = wm.repeat === "tile" ? "tile" : "single";

    if (kind === "image") {
      if (!wm.imgSrc) return "";
      const imgSize = Math.max(10, Math.min(100, Number(wm.imgSize) || 50));
      if (repeat === "tile") {
        const cols = imgSize >= 45 ? 2 : (imgSize >= 28 ? 2 : 3);
        const rows = imgSize >= 45 ? 3 : 4;
        const count = cols * rows;
        const cellW = Math.min(92, Math.max(30, Math.round(imgSize * 1.35)));
        const tileHtml = `<img class="wm-img" src="${esc(wm.imgSrc)}" alt="" style="width:${cellW}%;opacity:${opacity};transform:rotate(${angle}deg);" />`;
        return `
          <div class="ebook-watermark wm-tiled ${layerCls}" style="grid-template-columns:repeat(${cols}, 1fr);grid-template-rows:repeat(${rows}, 1fr);">
            ${tileHtml.repeat(count)}
          </div>`;
      }
      return `
        <div class="ebook-watermark wm-pos-${esc(pos)} ${layerCls}">
          <img class="wm-img" src="${esc(wm.imgSrc)}" alt="" style="width:${imgSize}%;opacity:${opacity};transform:rotate(${angle}deg);" />
        </div>`;
    }

    // Text watermark (single or tiled)
    if (!wm.text) return "";
    const txtSize = wm.size || 42;
    if (repeat === "tile") {
      const tileTxtSize = Math.max(14, Math.round(txtSize * 0.55));
      const tileSpan = `<span style="opacity:${opacity};font-size:${tileTxtSize}pt;transform:rotate(${angle}deg);color:${cfg.style.primary};">${esc(wm.text)}</span>`;
      return `
        <div class="ebook-watermark wm-tiled ${layerCls}" style="grid-template-columns:repeat(2, 1fr);grid-template-rows:repeat(4, 1fr);">
          ${tileSpan.repeat(8)}
        </div>`;
    }
    return `
      <div class="ebook-watermark wm-pos-${esc(pos)} ${layerCls}">
        <span style="opacity:${opacity};font-size:${txtSize}pt;transform:rotate(${angle}deg);color:${cfg.style.primary};">${esc(wm.text)}</span>
      </div>`;
  }

  // Build HTML string for a single non-table block
  function renderBlockEl(block, chId, cfg, chapterIdx) {
    const div = document.createElement("div");
    div.className = "eb-block-node";
    div.dataset.blockId = block.id;
    div.dataset.chapterId = chId;

    if (block.type === "heading") {
      const hStyle = (cfg.style && cfg.style.hPlateStyle) || "hstyle-plate-gradient";
      div.classList.add(hStyle);
      const tag = block.level === 1 ? "h1" : block.level === 2 ? "h2" : "h3";
      const h = document.createElement(tag);
      h.id = `sec-${block.id}`;
      h.className = `eb-h${block.level}`;
      h.setAttribute("contenteditable", "true");
      h.dataset.edit = "heading";
      h.dataset.chapterId = chId;
      h.dataset.blockId = block.id;
      h.innerHTML = block.html || esc(block.text);

      if (block.level === 1) {
        const plate = document.createElement("div");
        plate.className = "eb-h1-plate";
        if (cfg.style.showChapterBadge !== false) {
          const badge = document.createElement("div");
          badge.className = "eb-chapter-badge";
          badge.textContent = block._badgeLabel || `Chapter ${chapterIdx + 1}`;
          plate.appendChild(badge);
        }
        plate.appendChild(h);
        div.appendChild(plate);
      } else {
        div.appendChild(h);
      }
      return div;
    }

    if (block.type === "paragraph") {
      const p = document.createElement("p");
      p.className = "eb-p";
      p.setAttribute("contenteditable", "true");
      p.dataset.edit = "html";
      p.dataset.chapterId = chId;
      p.dataset.blockId = block.id;
      p.innerHTML = block.html;
      div.appendChild(p);
      return div;
    }

    if (block.type === "formula") {
      const box = document.createElement("div");
      box.className = "eb-formula";
      box.setAttribute("contenteditable", "true");
      box.dataset.edit = "html";
      box.dataset.chapterId = chId;
      box.dataset.blockId = block.id;
      box.innerHTML = block.html;
      div.appendChild(box);
      return div;
    }

    if (block.type === "callout") {
      const box = document.createElement("div");
      box.className = `eb-callout type-${block.calloutType || "note"}`;
      if (block.tag) {
        const sp = document.createElement("span");
        sp.className = "eb-tag";
        sp.textContent = block.tag;
        box.appendChild(sp);
      }
      const content = document.createElement("span");
      content.setAttribute("contenteditable", "true");
      content.dataset.edit = "html";
      content.dataset.chapterId = chId;
      content.dataset.blockId = block.id;
      content.innerHTML = block.html;
      box.appendChild(content);
      div.appendChild(box);
      return div;
    }

    if (block.type === "list") {
      const list = document.createElement(block.ordered ? "ol" : "ul");
      list.className = "eb-list";
      (block.items || []).forEach((itHtml, idx) => {
        const li = document.createElement("li");
        li.setAttribute("contenteditable", "true");
        li.dataset.edit = "list-item";
        li.dataset.chapterId = chId;
        li.dataset.blockId = block.id;
        li.dataset.itemIdx = String(idx);
        li.innerHTML = itHtml;
        list.appendChild(li);
      });
      div.appendChild(list);
      return div;
    }

    if (block.type === "image") {
      const wrap = document.createElement("div");
      const w = block.widthPct || cfg.style.defaultImgWidth || 78;
      const align = block.align || "center";
      wrap.className = `eb-img-wrap align-${align}${cfg.style.imgBorder ? " bordered" : ""}${cfg.style.imgShadow ? " shadowed" : ""}`;
      wrap.dataset.imgBlockId = block.id;
      wrap.dataset.chapterId = chId;

      if (block.unsupported) {
        wrap.innerHTML = `<div class="eb-img-missing">⚠️ ${esc(block.format || "WMF/EMF")} graphic cannot render natively in browser — <strong>click to replace with PNG/JPG</strong></div>`;
      } else if (block.svg) {
        const holder = document.createElement("div");
        holder.style.display = "inline-block";
        holder.style.width = `${w}%`;
        holder.style.maxWidth = "100%";
        holder.innerHTML = block.svg.replace(/<svg\b/, '<svg style="width:100%;height:auto;"');
        wrap.appendChild(holder);
      } else if (block.src) {
        const img = document.createElement("img");
        img.src = block.src;
        img.alt = block.caption || "Diagram";
        img.style.width = `${w}%`;
        img.style.maxWidth = "100%";
        wrap.appendChild(img);
      }

      if (block.caption) {
        const cap = document.createElement("div");
        cap.className = "eb-img-caption";
        cap.textContent = block.caption;
        wrap.appendChild(cap);
      }
      div.appendChild(wrap);
      return div;
    }

    if (block.type === "banner") {
      div.innerHTML = buildBannerHtml(block.banner);
      return div;
    }

    return div;
  }

  // Render a table slice with optional repeated header & smart grouping for empty first column cells
  function createTableWrap(block, chId, rowsSlice, headerRow, cfg, isCont, startRowIdx) {
    const wrap = document.createElement("div");
    wrap.className = "eb-table-wrap";
    if (isCont) {
      const lbl = document.createElement("div");
      lbl.className = "eb-table-cont-label";
      lbl.textContent = "(table continued from previous page)";
      wrap.appendChild(lbl);
    }

    const tbl = document.createElement("table");
    const isDense = (block.rows || []).length >= 10 && cfg.smart.compactVocab;
    tbl.className = `eb-table ${cfg.style.tblBorder || "border-full"}${cfg.style.tblZebra ? " zebra" : ""}`;
    if (isDense) {
      tbl.style.fontSize = `calc(var(--book-table-font-size) - 0.5pt)`;
    }

    if (headerRow) {
      const thead = document.createElement("thead");
      const tr = document.createElement("tr");
      headerRow.forEach((cell, cIdx) => {
        const th = document.createElement("th");
        if (cell.colspan && cell.colspan > 1) th.colSpan = cell.colspan;
        th.setAttribute("contenteditable", "true");
        th.dataset.edit = "cell";
        th.dataset.chapterId = chId;
        th.dataset.blockId = block.id;
        th.dataset.rowIdx = "0";
        th.dataset.colIdx = String(cIdx);
        th.innerHTML = cell.html;
        tr.appendChild(th);
      });
      thead.appendChild(tr);
      tbl.appendChild(thead);
    }

    const tbody = document.createElement("tbody");
    rowsSlice.forEach((row, idxOffset) => {
      const origRowIdx = startRowIdx + idxOffset;
      const tr = document.createElement("tr");
      row.forEach((cell, cIdx) => {
        const td = document.createElement("td");
        if (cell.colspan && cell.colspan > 1) td.colSpan = cell.colspan;
        const plain = global.DocxStudioParser.stripTags(cell.html || "");
        if (cfg.style.tblGroupFirst && cIdx === 0 && !plain && row.length >= 3) {
          td.className = "grp-cell";
          td.style.borderTop = "none";
          td.style.borderBottom = "none";
        } else if (cfg.style.tblGroupFirst && cIdx === 0 && plain && row.length >= 3 && idxOffset < rowsSlice.length - 1) {
          const nextPlain = global.DocxStudioParser.stripTags((rowsSlice[idxOffset + 1][0] || {}).html || "");
          if (!nextPlain) td.className = "grp-cell";
        }
        td.setAttribute("contenteditable", "true");
        td.dataset.edit = "cell";
        td.dataset.chapterId = chId;
        td.dataset.blockId = block.id;
        td.dataset.rowIdx = String(origRowIdx);
        td.dataset.colIdx = String(cIdx);
        td.innerHTML = cell.html;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    wrap.appendChild(tbl);
    return wrap;
  }

  // Compute section word counts for TOC entries
  function computeTocEntries(chapters, depth) {
    const entries = [];
    for (const ch of chapters) {
      let current = null;
      for (const b of ch.blocks) {
        if (b.type === "heading" && b.level <= depth) {
          if (current) entries.push(current);
          current = {
            blockId: b.id,
            chapterId: ch.id,
            level: b.level,
            text: b.text || global.DocxStudioParser.stripTags(b.html),
            words: 0,
            pageNum: 0
          };
        } else if (current) {
          current.words += global.DocxStudioParser.countWords(global.DocxStudioParser.blockPlainText(b));
        }
      }
      if (current) entries.push(current);
    }
    return entries;
  }

  function renderTocChunks(entries, cfg, maxBodyPx, measureBox, firstReservePx, lastReservePx) {
    if (!cfg.toc.enabled || !entries.length) return [];
    const pages = [];
    let currentList = [];

    const makeTocEl = (list, isFirst) => {
      const wrap = document.createElement("div");
      if (isFirst) {
        wrap.innerHTML = `
          <div class="toc-header">
            <h1 class="toc-title">${esc(cfg.toc.title || "Table of Contents")}</h1>
            <span class="toc-subtitle">Click any topic to jump directly to its page</span>
          </div>`;
      } else {
        wrap.innerHTML = `<div class="eb-table-cont-label" style="margin-bottom:6pt;">${esc(cfg.toc.title || "Table of Contents")} (continued)</div>`;
      }
      const listDiv = document.createElement("div");
      listDiv.className = "toc-list";
      for (const e of list) {
        const a = document.createElement("a");
        a.className = `toc-entry lvl-${e.level}`;
        a.href = `#sec-${e.blockId}`;
        a.dataset.jumpBlock = e.blockId;
        const wcHtml = cfg.toc.showWordCount && e.words > 0 ? `<span class="toc-wc">(${e.words} w)</span>` : "";
        a.innerHTML = `<span class="toc-text">${esc(e.text)}${wcHtml}</span><span class="toc-leader"></span><span class="toc-pg">${e.pageNum || "–"}</span>`;
        listDiv.appendChild(a);
      }
      wrap.appendChild(listDiv);
      return wrap;
    };

    for (const entry of entries) {
      currentList.push(entry);
      measureBox.innerHTML = "";
      measureBox.appendChild(makeTocEl(currentList, pages.length === 0));
      const availPx = Math.max(80, maxBodyPx - (pages.length === 0 ? (firstReservePx || 0) : 0));
      if (measureBox.scrollHeight > availPx && currentList.length > 1) {
        currentList.pop();
        pages.push(makeTocEl(currentList, pages.length === 0));
        currentList = [entry];
      }
    }
    if (currentList.length) {
      pages.push(makeTocEl(currentList, pages.length === 0));
    }
    return pages;
  }

  function paginateBook(chapters, cfg) {
    const dims = PAGE_DIMS_MM[cfg.style.pageSize] || PAGE_DIMS_MM.A4;
    const pageWpx = mmToPx(dims.w);
    const pageHpx = mmToPx(dims.h);

    // Reserve header/footer height cleanly for safe overflow-free measurement
    const hdrReservePx = cfg.header.enabled ? mmToPx(11.5) : 0;
    const ftrReservePx = cfg.footer.mode !== "none" ? mmToPx(14) : 0;
    const padTopPx = cfg.header.enabled ? mmToPx(5) : mmToPx(cfg.style.marginTop);
    const padBotPx = cfg.footer.mode !== "none" ? mmToPx(4) : mmToPx(cfg.style.marginBottom);
    const padLeftPx = mmToPx(cfg.style.marginLeft);
    const padRightPx = mmToPx(cfg.style.marginRight);
    const contentWpx = pageWpx - padLeftPx - padRightPx;
    const maxBodyPx = Math.max(180, pageHpx - hdrReservePx - ftrReservePx - padTopPx - padBotPx - 6);

    const stage = document.getElementById("measure-stage");
    stage.innerHTML = "";
    const measureBox = document.createElement("div");
    measureBox.style.width = `${contentWpx}px`;
    measureBox.style.fontFamily = cfg.style.fontBody;
    measureBox.style.fontSize = `${cfg.style.fontSize}pt`;
    measureBox.style.lineHeight = String(cfg.style.lineHeight);
    measureBox.style.letterSpacing = `${cfg.style.letterSpacing || 0}em`;
    measureBox.style.textAlign = cfg.style.textAlign;
    measureBox.style.display = "flex";
    measureBox.style.flexDirection = "column";
    stage.appendChild(measureBox);

    function measureHeight(el) {
      measureBox.innerHTML = "";
      measureBox.appendChild(el.cloneNode(true));
      return measureBox.scrollHeight;
    }

    // Separate banner placements
    const activeBanners = (cfg.banners || []).filter((b) => b && b.enabled);
    const bannersAfterCover = activeBanners.filter((b) => b.placement === "after-cover");
    const bannersAfterToc = activeBanners.filter((b) => b.placement === "after-toc");
    const bannersBeforeChapter = activeBanners.filter((b) => b.placement === "before-chapter");
    const bannersEnd = activeBanners.filter((b) => b.placement === "end");
    const bannersEveryN = activeBanners.filter((b) => b.placement === "every-n");
    const bannersManual = activeBanners.filter((b) => b.placement === "manual");

    // Helper: paginate chapters into logical content pages (relative to body start)
    const contentPages = [];
    const headingPageMap = {};
    let curPage = null;
    let curChapterTitle = "";

    function startNewPage(chTitle) {
      curPage = { type: "content", chapterTitle: chTitle || curChapterTitle, nodes: [], usedH: 0 };
      contentPages.push(curPage);
    }

    function addNodeToCurrent(node, h) {
      if (!curPage) startNewPage(curChapterTitle);
      curPage.nodes.push(node);
      curPage.usedH += h;
    }

    let runningH1Num = 0;
    chapters.forEach((ch, chIdx) => {
      curChapterTitle = ch.title;
      (ch.blocks || []).forEach((blk) => {
        if (blk.type === "heading" && blk.level === 1) {
          runningH1Num += 1;
          blk._badgeLabel = `Chapter ${runningH1Num}`;
        }
      });
      if (chIdx === 0 || cfg.smart.chapterBreak) {
        startNewPage(ch.title);
      } else if (curPage && curPage.usedH > maxBodyPx * 0.85) {
        startNewPage(ch.title);
      }

      // Banners before every chapter
      for (const b of bannersBeforeChapter) {
        const bEl = renderBlockEl({ id: `bn-${b.id}-${chIdx}`, type: "banner", banner: b }, ch.id, cfg, chIdx);
        const bh = measureHeight(bEl);
        if (curPage.usedH + bh > maxBodyPx && curPage.nodes.length > 0) startNewPage(ch.title);
        addNodeToCurrent(bEl, bh);
      }

      const blocks = ch.blocks || [];
      for (let i = 0; i < blocks.length; i++) {
        const blk = blocks[i];

        if (blk.type === "table") {
          const allRows = blk.rows || [];
          if (!allRows.length) continue;
          const headerRow = blk.hasHeader ? allRows[0] : null;
          const bodyRows = blk.hasHeader ? allRows.slice(1) : allRows;
          const startIdxBase = blk.hasHeader ? 1 : 0;

          if (!cfg.smart.splitTables) {
            const tblEl = createTableWrap(blk, ch.id, bodyRows, headerRow, cfg, false, startIdxBase);
            const th = measureHeight(tblEl);
            if (curPage.usedH + th > maxBodyPx && curPage.nodes.length > 0) startNewPage(ch.title);
            addNodeToCurrent(tblEl, th);
            continue;
          }

          // Split table rows cleanly across pages!
          let rowCursor = 0;
          let isCont = false;
          while (rowCursor < bodyRows.length) {
            const remainH = maxBodyPx - curPage.usedH;
            let testCount = 0;
            let lastGoodEl = null;
            let lastGoodH = 0;

            // Fast batching for huge vocabulary tables (binary + greedy hybrid)
            // First test if remaining rows all fit
            const fullSlice = bodyRows.slice(rowCursor);
            const fullEl = createTableWrap(blk, ch.id, fullSlice, headerRow, cfg, isCont, startIdxBase + rowCursor);
            const fullH = measureHeight(fullEl);
            if (fullH <= remainH) {
              addNodeToCurrent(fullEl, fullH);
              break;
            }

            // Binary search largest row count that fits in remainH
            let lo = 1, hi = fullSlice.length;
            while (lo <= hi) {
              const mid = (lo + hi) >> 1;
              const slice = bodyRows.slice(rowCursor, rowCursor + mid);
              const el = createTableWrap(blk, ch.id, slice, headerRow, cfg, isCont, startIdxBase + rowCursor);
              const h = measureHeight(el);
              if (h <= remainH) {
                testCount = mid;
                lastGoodEl = el;
                lastGoodH = h;
                lo = mid + 1;
              } else {
                hi = mid - 1;
              }
            }

            if (testCount === 0) {
              if (curPage.nodes.length > 0) {
                // Start a fresh page and try again
                startNewPage(ch.title);
                continue;
              } else {
                // Single giant row: force 1 row on the page
                const slice = bodyRows.slice(rowCursor, rowCursor + 1);
                const el = createTableWrap(blk, ch.id, slice, headerRow, cfg, isCont, startIdxBase + rowCursor);
                addNodeToCurrent(el, measureHeight(el));
                rowCursor += 1;
                isCont = true;
                if (rowCursor < bodyRows.length) startNewPage(ch.title);
              }
            } else {
              addNodeToCurrent(lastGoodEl, lastGoodH);
              rowCursor += testCount;
              isCont = true;
              if (rowCursor < bodyRows.length) startNewPage(ch.title);
            }
          }
          continue;
        }

        if (cfg.smart.h2Break && blk.type === "heading" && blk.level === 2 && curPage && curPage.nodes.length > 0) {
          startNewPage(ch.title);
        }

        const el = renderBlockEl(blk, ch.id, cfg, chIdx);
        const h = measureHeight(el);

        // Keep heading with next block to prevent orphan headings
        let needExtra = 0;
        if (cfg.smart.keepWithNext && blk.type === "heading" && i + 1 < blocks.length) {
          const nxt = blocks[i + 1];
          if (nxt.type === "table") {
            const sampleRows = (nxt.rows || []).slice(0, 3);
            const hdr = nxt.hasHeader && sampleRows.length > 1 ? sampleRows[0] : null;
            const br = hdr ? sampleRows.slice(1) : sampleRows;
            needExtra = Math.min(130, measureHeight(createTableWrap(nxt, ch.id, br, hdr, cfg, false, hdr ? 1 : 0)));
          } else {
            needExtra = Math.min(140, measureHeight(renderBlockEl(nxt, ch.id, cfg, chIdx)));
          }
        }

        if (curPage.usedH + h + needExtra > maxBodyPx && curPage.nodes.length > 0) {
          startNewPage(ch.title);
        }

        if (blk.type === "heading") {
          headingPageMap[blk.id] = contentPages.length - 1; // 0-based index into contentPages
          if (blk.level === 1 || (cfg.smart.h2Break && blk.level === 2)) {
            curChapterTitle = blk.text || curChapterTitle;
            curPage.chapterTitle = curChapterTitle;
          }
        }

        addNodeToCurrent(el, h);
      }
    });

    // Ensure at least 1 content page if empty
    if (!contentPages.length) {
      startNewPage("Empty Document");
      const empty = document.createElement("div");
      empty.style.cssText = "text-align:center;color:#64748b;margin-top:45mm;font-size:12pt;";
      empty.innerHTML = "<strong>No chapters loaded yet.</strong><br/><br/>Upload a <code>.docx</code> file, paste a Google Doc link, or click <em>Load Sample Book</em>.";
      contentPages[0].nodes.push(empty);
    }

    // End-of-book promotional banners
    if (bannersEnd.length) {
      for (const b of bannersEnd) {
        const bEl = renderBlockEl({ id: `bn-end-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0);
        bEl.style.marginTop = "auto";
        const bh = measureHeight(bEl);
        if (curPage && curPage.usedH + bh > maxBodyPx && curPage.nodes.length > 0) {
          startNewPage("Featured Resources");
        }
        addNodeToCurrent(bEl, bh);
      }
    }

    // Measure TOC-page banner reservations so banners never clip TOC entries
    const acBannerH = bannersAfterCover.reduce((sum, b) => {
      return sum + measureHeight(renderBlockEl({ id: `m-ac-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0)) + 8;
    }, 0);
    const atBannerH = bannersAfterToc.reduce((sum, b) => {
      return sum + measureHeight(renderBlockEl({ id: `m-at-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0)) + 8;
    }, 0);

    // Two-pass TOC page sync
    const tocEntries = computeTocEntries(chapters, cfg.toc.depth || 2);
    const hasCover = !!cfg.cover.enabled;
    let tocChunks = renderTocChunks(tocEntries, cfg, maxBodyPx, measureBox, acBannerH, atBannerH);

    // Check if last TOC chunk has room for bannersAfterToc; if not, reserve an extra promo page after TOC
    let extraAfterTocPage = false;
    if (tocChunks.length && atBannerH > 0) {
      const lastTocH = measureHeight(tocChunks[tocChunks.length - 1]);
      if (lastTocH + atBannerH > maxBodyPx) extraAfterTocPage = true;
    }

    const contentStartPageNum = (hasCover ? 1 : 0) + tocChunks.length + (extraAfterTocPage ? 1 : 0) + 1;

    // Assign real 1-based page numbers to TOC entries
    for (const e of tocEntries) {
      const relIdx = headingPageMap[e.blockId];
      e.pageNum = relIdx !== undefined ? contentStartPageNum + relIdx : contentStartPageNum;
    }

    // Re-render TOC chunks with exact page numbers
    tocChunks = renderTocChunks(tocEntries, cfg, maxBodyPx, measureBox, acBannerH, atBannerH);

    // Final assembly of discrete pages
    const finalPages = [];
    if (hasCover) {
      finalPages.push({
        type: "cover",
        chapterTitle: "Cover",
        htmlNodes: null,
        rawHtml: buildCoverHtml(cfg)
      });
    }

    tocChunks.forEach((tocEl, idx) => {
      const nodes = [];
      if (idx === 0 && bannersAfterCover.length) {
        bannersAfterCover.forEach((b) => {
          nodes.push(renderBlockEl({ id: `bn-ac-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0));
        });
      }
      nodes.push(tocEl);
      if (idx === tocChunks.length - 1 && bannersAfterToc.length && !extraAfterTocPage) {
        bannersAfterToc.forEach((b) => {
          nodes.push(renderBlockEl({ id: `bn-at-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0));
        });
      }
      finalPages.push({
        type: "toc",
        chapterTitle: cfg.toc.title || "Table of Contents",
        htmlNodes: nodes
      });
    });

    if (extraAfterTocPage && bannersAfterToc.length) {
      const pNodes = bannersAfterToc.map((b) =>
        renderBlockEl({ id: `bn-at-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0)
      );
      finalPages.push({
        type: "content",
        chapterTitle: "Featured Resources",
        htmlNodes: pNodes
      });
    }

    if (!tocChunks.length && bannersAfterCover.length && contentPages.length) {
      bannersAfterCover.forEach((b) => {
        contentPages[0].nodes.unshift(renderBlockEl({ id: `bn-ac-${b.id}`, type: "banner", banner: b }, "promo", cfg, 0));
      });
    }

    contentPages.forEach((cp) => {
      finalPages.push({
        type: "content",
        chapterTitle: cp.chapterTitle,
        htmlNodes: cp.nodes
      });
    });

    const totalPages = finalPages.length;

    // Attach Every-N and Manual page banners cleanly pinned at bottom inside the target page
    const makePinnedBanner = (b, uid) => {
      const el = renderBlockEl({ id: uid, type: "banner", banner: b }, "promo", cfg, 0);
      el.style.marginTop = "auto";
      el.style.paddingTop = "4pt";
      el.style.flexShrink = "0";
      return el;
    };
    bannersEveryN.forEach((b) => {
      const step = Math.max(1, parseInt(b.everyN, 10) || 4);
      for (let p = 1; p <= totalPages; p++) {
        if (finalPages[p - 1].type === "content" && p % step === 0) {
          finalPages[p - 1].htmlNodes.push(makePinnedBanner(b, `bn-en-${b.id}-${p}`));
        }
      }
    });
    bannersManual.forEach((b) => {
      const targetSet = parsePageRule(b.manualPages, totalPages, hasCover ? 1 : 0);
      targetSet.forEach((p) => {
        const pg = finalPages[p - 1];
        if (pg && pg.htmlNodes) {
          pg.htmlNodes.push(makePinnedBanner(b, `bn-mn-${b.id}-${p}`));
        }
      });
    });

    // Clear measurement stage
    stage.innerHTML = "";

    return {
      pages: finalPages,
      totalPages,
      tocEntries,
      dims,
      helpers: {
        shouldShowFooter,
        shouldShowHeader,
        buildFooterHtml,
        buildHeaderHtml,
        buildWatermarkHtml
      }
    };
  }

  global.EduPaginator = {
    PAGE_DIMS_MM,
    paginateBook,
    parsePageRule
  };
})(window);
