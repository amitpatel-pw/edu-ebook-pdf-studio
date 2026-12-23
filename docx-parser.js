// Custom zero-build DOCX XML Parser using JSZip + DOMParser
// Specifically built for educational notes containing:
//  - Tables with gridSpan / vMerge & (Note: ...) sub-notes
//  - Hindi / Devanagari Unicode detection
//  - Word OMML math equations (<m:oMath>) -> HTML fractions/radicals/sub/sup
//  - Embedded images (DrawingML + VML) & graceful EMF/WMF warnings
//  - Smart educational heading, Example, Solution, Type, Note, & Answer detection

(function (global) {
  const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const M_NS = "http://schemas.openxmlformats.org/officeDocument/2006/math";
  const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";
  const V_NS = "urn:schemas-microsoft-com:vml";

  const DEVANAGARI_RE = /[\u0900-\u097F]/;

  const COMMON_HEADING_TYPOS = [
    ["synomyms", "Synonyms"],
    ["synonmys", "Synonyms"],
    ["antomyms", "Antonyms"],
    ["antonmys", "Antonyms"],
    ["geomentry", "Geometry"],
    ["grammer", "Grammar"],
    ["vocabulery", "Vocabulary"],
    ["defination", "Definition"],
    ["explaination", "Explanation"],
    ["importent", "Important"],
    ["independance", "Independence"],
    ["parliment", "Parliament"],
    ["goverment", "Government"]
  ];

  let uidCounter = 1;
  function makeId(prefix) {
    uidCounter += 1;
    return `${prefix}-${Date.now().toString(36)}-${uidCounter}`;
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function stripTags(html) {
    const tmp = document.createElement("div");
    tmp.innerHTML = html || "";
    return (tmp.textContent || tmp.innerText || "").replace(/\s+/g, " ").trim();
  }

  function getAttr(el, ns, local) {
    if (!el) return null;
    if (el.getAttributeNS) {
      const v = el.getAttributeNS(ns, local);
      if (v) return v;
    }
    return el.getAttribute(`w:${local}`) || el.getAttribute(`r:${local}`) || el.getAttribute(local) || null;
  }

  function getFirstChild(el, local) {
    if (!el || !el.childNodes) return null;
    for (let i = 0; i < el.childNodes.length; i++) {
      const n = el.childNodes[i];
      if (n.nodeType === 1 && n.localName === local) return n;
    }
    return null;
  }

  function getChildren(el, local) {
    const out = [];
    if (!el || !el.childNodes) return out;
    for (let i = 0; i < el.childNodes.length; i++) {
      const n = el.childNodes[i];
      if (n.nodeType === 1 && n.localName === local) out.push(n);
    }
    return out;
  }

  function mimeFromExt(name) {
    const ext = (name.split(".").pop() || "").toLowerCase();
    const map = {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      gif: "image/gif",
      webp: "image/webp",
      bmp: "image/bmp",
      svg: "image/svg+xml",
      emf: "image/x-emf",
      wmf: "image/x-wmf",
      tif: "image/tiff",
      tiff: "image/tiff"
    };
    return map[ext] || "application/octet-stream";
  }

  // Convert OMML Math XML nodes to crisp HTML math
  function parseOmmlNode(node) {
    if (!node || node.nodeType !== 1) return "";
    const ln = node.localName;

    if (ln === "t") return escapeHtml(node.textContent || "");

    if (ln === "r") {
      let txt = "";
      for (const ch of node.childNodes) {
        if (ch.nodeType === 1 && ch.localName === "t") txt += escapeHtml(ch.textContent || "");
        else if (ch.nodeType === 1 && ch.localName === "rPr") continue;
      }
      return txt;
    }

    if (ln === "f") {
      const num = parseOmmlChildren(getFirstChild(node, "num"));
      const den = parseOmmlChildren(getFirstChild(node, "den"));
      return `<span class="math-frac"><span class="mf-num">${num}</span><span class="mf-den">${den}</span></span>`;
    }

    if (ln === "sSup") {
      const base = parseOmmlChildren(getFirstChild(node, "e"));
      const sup = parseOmmlChildren(getFirstChild(node, "sup"));
      return `${base}<sup>${sup}</sup>`;
    }

    if (ln === "sSub") {
      const base = parseOmmlChildren(getFirstChild(node, "e"));
      const sub = parseOmmlChildren(getFirstChild(node, "sub"));
      return `${base}<sub>${sub}</sub>`;
    }

    if (ln === "sSubSup") {
      const base = parseOmmlChildren(getFirstChild(node, "e"));
      const sub = parseOmmlChildren(getFirstChild(node, "sub"));
      const sup = parseOmmlChildren(getFirstChild(node, "sup"));
      return `${base}<sub>${sub}</sub><sup>${sup}</sup>`;
    }

    if (ln === "rad") {
      const degNode = getFirstChild(node, "deg");
      const degTxt = degNode ? parseOmmlChildren(degNode).trim() : "";
      const inner = parseOmmlChildren(getFirstChild(node, "e"));
      return `<span class="math-sqrt"><span class="ms-sym">${degTxt ? `<sup>${degTxt}</sup>` : ""}√</span><span class="ms-rad">${inner}</span></span>`;
    }

    if (ln === "d") {
      const dPr = getFirstChild(node, "dPr");
      const begEl = dPr ? getFirstChild(dPr, "begChr") : null;
      const endEl = dPr ? getFirstChild(dPr, "endChr") : null;
      const beg = begEl ? (getAttr(begEl, M_NS, "val") || begEl.getAttribute("m:val") || begEl.getAttribute("val") || "(") : "(";
      const end = endEl ? (getAttr(endEl, M_NS, "val") || endEl.getAttribute("m:val") || endEl.getAttribute("val") || ")") : ")";
      const parts = getChildren(node, "e").map(parseOmmlChildren);
      return `${escapeHtml(beg)}${parts.join(", ")}${escapeHtml(end)}`;
    }

    if (ln === "bar") {
      const inner = parseOmmlChildren(getFirstChild(node, "e"));
      return `<span style="text-decoration:overline;">${inner}</span>`;
    }

    if (ln === "nary") {
      const nPr = getFirstChild(node, "naryPr");
      const chrEl = nPr ? getFirstChild(nPr, "chr") : null;
      const sym = chrEl ? (getAttr(chrEl, M_NS, "val") || chrEl.getAttribute("m:val") || "∑") : "∑";
      const sub = parseOmmlChildren(getFirstChild(node, "sub"));
      const sup = parseOmmlChildren(getFirstChild(node, "sup"));
      const inner = parseOmmlChildren(getFirstChild(node, "e"));
      return `${escapeHtml(sym)}${sub ? `<sub>${sub}</sub>` : ""}${sup ? `<sup>${sup}</sup>` : ""}${inner}`;
    }

    return parseOmmlChildren(node);
  }

  function parseOmmlChildren(el) {
    if (!el || !el.childNodes) return "";
    let out = "";
    for (let i = 0; i < el.childNodes.length; i++) {
      const ch = el.childNodes[i];
      if (ch.nodeType === 1) {
        if (["rPr", "fPr", "dPr", "radPr", "sSupPr", "sSubPr", "ctrlPr", "naryPr"].includes(ch.localName)) continue;
        out += parseOmmlNode(ch);
      }
    }
    return out;
  }

  // Parse styles.xml -> map styleId -> { name, outlineLvl, sz, bold }
  function parseStyles(xmlDoc) {
    const map = {};
    if (!xmlDoc) return map;
    const styles = xmlDoc.getElementsByTagNameNS(W_NS, "style");
    for (let i = 0; i < styles.length; i++) {
      const st = styles[i];
      const sid = getAttr(st, W_NS, "styleId");
      if (!sid) continue;
      const nameEl = getFirstChild(st, "name");
      const name = nameEl ? (getAttr(nameEl, W_NS, "val") || sid) : sid;
      const pPr = getFirstChild(st, "pPr");
      const outEl = pPr ? getFirstChild(pPr, "outlineLvl") : null;
      const outlineLvl = outEl ? parseInt(getAttr(outEl, W_NS, "val"), 10) : NaN;
      const rPr = getFirstChild(st, "rPr");
      const szEl = rPr ? getFirstChild(rPr, "sz") : null;
      const sz = szEl ? parseInt(getAttr(szEl, W_NS, "val"), 10) / 2 : 0;
      const bEl = rPr ? getFirstChild(rPr, "b") : null;
      const bold = !!bEl && getAttr(bEl, W_NS, "val") !== "0" && getAttr(bEl, W_NS, "val") !== "false";
      map[sid] = { name, outlineLvl, sz, bold };
    }
    return map;
  }

  // Parse numbering.xml -> map numId -> ordered/unordered
  function parseNumbering(xmlDoc) {
    const abstractMap = {};
    const numMap = {};
    if (!xmlDoc) return numMap;
    const abstracts = xmlDoc.getElementsByTagNameNS(W_NS, "abstractNum");
    for (let i = 0; i < abstracts.length; i++) {
      const ab = abstracts[i];
      const abId = getAttr(ab, W_NS, "abstractNumId");
      const lvl0 = getFirstChild(ab, "lvl");
      const fmtEl = lvl0 ? getFirstChild(lvl0, "numFmt") : null;
      const fmt = fmtEl ? (getAttr(fmtEl, W_NS, "val") || "bullet") : "bullet";
      abstractMap[abId] = fmt !== "bullet";
    }
    const nums = xmlDoc.getElementsByTagNameNS(W_NS, "num");
    for (let i = 0; i < nums.length; i++) {
      const n = nums[i];
      const nId = getAttr(n, W_NS, "numId");
      const abRef = getFirstChild(n, "abstractNumId");
      const abId = abRef ? getAttr(abRef, W_NS, "val") : null;
      numMap[nId] = !!abstractMap[abId];
    }
    return numMap;
  }

  // Parse relationships -> rId -> target path
  function parseRels(xmlDoc) {
    const map = {};
    if (!xmlDoc) return map;
    const rels = xmlDoc.getElementsByTagName("Relationship");
    for (let i = 0; i < rels.length; i++) {
      const r = rels[i];
      const id = r.getAttribute("Id");
      const target = r.getAttribute("Target") || "";
      const mode = (r.getAttribute("TargetMode") || "").toLowerCase();
      if (id) map[id] = { target, external: mode === "external" };
    }
    return map;
  }

  function detectLegacyDoc(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer.slice(0, 8));
    // OLE2 Compound Binary File signature: D0 CF 11 E0 A1 B1 1A E1
    return (
      bytes.length >= 4 &&
      bytes[0] === 0xd0 && bytes[1] === 0xcf &&
      bytes[2] === 0x11 && bytes[3] === 0xe0
    );
  }

  async function parseDocxArrayBuffer(arrayBuffer, filename, smartOpts) {
    const opts = Object.assign({
      autoHeadings: true,
      autoCallouts: true,
      autoAnswers: true,
      cleanWs: true
    }, smartOpts || {});

    if (detectLegacyDoc(arrayBuffer)) {
      throw new Error(
        `"${filename}" is an older binary .doc file. Open it in MS Word or Google Docs → Save/Download as .docx, then upload again.`
      );
    }

    if (typeof JSZip === "undefined") {
      throw new Error("JSZip library not loaded. Check internet connection or reload the page.");
    }

    const zip = await JSZip.loadAsync(arrayBuffer);
    const docXmlFile = zip.file("word/document.xml");
    if (!docXmlFile) {
      throw new Error(`"${filename}" is not a valid .docx document (missing word/document.xml).`);
    }

    const domParser = new DOMParser();
    const parseXml = async (path) => {
      const f = zip.file(path);
      if (!f) return null;
      const text = await f.async("string");
      return domParser.parseFromString(text, "application/xml");
    };

    const docXml = await parseXml("word/document.xml");
    const relsXml = await parseXml("word/_rels/document.xml.rels");
    const stylesXml = await parseXml("word/styles.xml");
    const numXml = await parseXml("word/numbering.xml");

    const rels = parseRels(relsXml);
    const styles = parseStyles(stylesXml);
    const numMap = parseNumbering(numXml);

    // Pre-cache images as base64 data URIs
    const imageCache = {};
    let unsupportedImages = 0;

    async function resolveImage(rId) {
      if (!rId || !rels[rId] || rels[rId].external) return null;
      if (imageCache[rId]) return imageCache[rId];
      let target = rels[rId].target.replace(/^\/+/, "");
      if (!target.startsWith("word/")) target = "word/" + target.replace(/^\.\//, "");
      const imgFile = zip.file(target);
      if (!imgFile) return null;
      const mime = mimeFromExt(target);
      if (mime === "image/x-emf" || mime === "image/x-wmf" || mime === "image/tiff") {
        unsupportedImages += 1;
        imageCache[rId] = { unsupported: true, format: target.split(".").pop().toUpperCase(), name: target.split("/").pop() };
        return imageCache[rId];
      }
      const b64 = await imgFile.async("base64");
      imageCache[rId] = { src: `data:${mime};base64,${b64}`, name: target.split("/").pop(), unsupported: false };
      return imageCache[rId];
    }

    // Parse a run (<w:r>) into HTML + stats + extracted inline images
    async function parseRun(rEl) {
      const rPr = getFirstChild(rEl, "rPr");
      let bold = false, italic = false, underline = false, sup = false, sub = false, sz = 0, color = "";
      if (rPr) {
        const b = getFirstChild(rPr, "b");
        bold = !!b && getAttr(b, W_NS, "val") !== "0" && getAttr(b, W_NS, "val") !== "false";
        const it = getFirstChild(rPr, "i");
        italic = !!it && getAttr(it, W_NS, "val") !== "0" && getAttr(it, W_NS, "val") !== "false";
        const u = getFirstChild(rPr, "u");
        underline = !!u && getAttr(u, W_NS, "val") !== "none";
        const va = getFirstChild(rPr, "vertAlign");
        if (va) {
          const vVal = getAttr(va, W_NS, "val");
          if (vVal === "superscript") sup = true;
          if (vVal === "subscript") sub = true;
        }
        const szEl = getFirstChild(rPr, "sz");
        if (szEl) sz = parseInt(getAttr(szEl, W_NS, "val"), 10) / 2 || 0;
        const cEl = getFirstChild(rPr, "color");
        if (cEl) {
          const cVal = getAttr(cEl, W_NS, "val");
          if (cVal && cVal !== "auto" && /^[0-9a-fA-F]{6}$/.test(cVal)) color = "#" + cVal;
        }
      }

      let html = "";
      const images = [];

      for (let i = 0; i < rEl.childNodes.length; i++) {
        const ch = rEl.childNodes[i];
        if (ch.nodeType !== 1) continue;
        const ln = ch.localName;
        if (ln === "t") {
          html += escapeHtml(ch.textContent || "");
        } else if (ln === "tab") {
          html += " ";
        } else if (ln === "br") {
          html += "<br/>";
        } else if (ln === "drawing" || ln === "pict" || ln === "AlternateContent") {
          // For mc:AlternateContent, read only mc:Choice (skip mc:Fallback to prevent duplicate images)
          const targetEl = ln === "AlternateContent" ? (getFirstChild(ch, "Choice") || getFirstChild(ch, "Fallback") || ch) : ch;
          const blips = targetEl.getElementsByTagNameNS ? targetEl.getElementsByTagNameNS(A_NS, "blip") : [];
          for (let j = 0; j < blips.length; j++) {
            const rid = getAttr(blips[j], R_NS, "embed");
            const imgObj = await resolveImage(rid);
            if (imgObj) images.push(imgObj);
          }
          if (blips.length === 0) {
            const vImgs = targetEl.getElementsByTagNameNS ? targetEl.getElementsByTagNameNS(V_NS, "imagedata") : [];
            for (let j = 0; j < vImgs.length; j++) {
              const rid = getAttr(vImgs[j], R_NS, "id") || getAttr(vImgs[j], R_NS, "href");
              const imgObj = await resolveImage(rid);
              if (imgObj) images.push(imgObj);
            }
          }
        }
      }

      if (html) {
        if (sup) html = `<sup>${html}</sup>`;
        else if (sub) html = `<sub>${html}</sub>`;
        if (bold) html = `<strong>${html}</strong>`;
        if (italic) html = `<em>${html}</em>`;
        if (underline) html = `<u>${html}</u>`;
        if (color && color.toLowerCase() !== "#000000" && color.toLowerCase() !== "#1f2937") {
          html = `<span style="color:${color}">${html}</span>`;
        }
      }

      return { html, images, bold, sz };
    }

    async function parseParagraph(pEl) {
      const pPr = getFirstChild(pEl, "pPr");
      let styleId = "", numId = null, isHeadingStyle = 0;
      if (pPr) {
        const ps = getFirstChild(pPr, "pStyle");
        if (ps) styleId = getAttr(ps, W_NS, "val") || "";
        const numPr = getFirstChild(pPr, "numPr");
        if (numPr) {
          const nid = getFirstChild(numPr, "numId");
          if (nid) numId = getAttr(nid, W_NS, "val");
        }
      }

      const stInfo = styles[styleId] || {};
      const stName = (stInfo.name || styleId || "").toLowerCase();
      if (stName === "title" || /^heading\s*1\b|^h1$/i.test(stName) || stInfo.outlineLvl === 0) isHeadingStyle = 1;
      else if (/^heading\s*2\b|^h2$|^subtitle/i.test(stName) || stInfo.outlineLvl === 1) isHeadingStyle = 2;
      else if (/^heading\s*3\b|^h3$/i.test(stName) || stInfo.outlineLvl === 2) isHeadingStyle = 3;

      let html = "";
      let hasMath = false;
      let totalChars = 0;
      let boldRuns = 0;
      let maxSz = stInfo.sz || 0;
      let allRuns = 0;
      const images = [];

      for (let i = 0; i < pEl.childNodes.length; i++) {
        const ch = pEl.childNodes[i];
        if (ch.nodeType !== 1) continue;
        const ln = ch.localName;
        if (ln === "r") {
          const res = await parseRun(ch);
          html += res.html;
          const plainLen = stripTags(res.html).length;
          if (plainLen > 0) {
            allRuns += 1;
            totalChars += plainLen;
            if (res.bold || stInfo.bold) boldRuns += 1;
            if (res.sz > maxSz) maxSz = res.sz;
          }
          if (res.images.length) images.push(...res.images);
        } else if (ln === "hyperlink") {
          const hRid = getAttr(ch, R_NS, "id");
          const url = hRid && rels[hRid] ? rels[hRid].target : "";
          let inner = "";
          const hRuns = getChildren(ch, "r");
          for (const hr of hRuns) {
            const res = await parseRun(hr);
            inner += res.html;
            if (res.images.length) images.push(...res.images);
          }
          html += url && /^https?:/i.test(url)
            ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" style="color:var(--book-primary);text-decoration:underline;">${inner}</a>`
            : inner;
        } else if (ln === "oMath" || ln === "oMathPara") {
          hasMath = true;
          html += `<span class="math-expr">${parseOmmlChildren(ch)}</span>`;
        }
      }

      if (opts.cleanWs) {
        html = html.replace(/[ \t]{2,}/g, " ").trim();
      }
      const plainText = stripTags(html);
      const isAllBold = allRuns > 0 && boldRuns === allRuns;
      return {
        html,
        text: plainText,
        images,
        hasMath,
        numId,
        isOrdered: numId ? !!numMap[numId] : false,
        isHeadingStyle,
        isAllBold,
        maxSz,
        totalChars
      };
    }

    async function parseTable(tblEl) {
      const trs = getChildren(tblEl, "tr");
      const rawRows = [];
      for (const tr of trs) {
        const tcs = getChildren(tr, "tc");
        const row = [];
        for (const tc of tcs) {
          const tcPr = getFirstChild(tc, "tcPr");
          let colspan = 1;
          let vMerge = null;
          if (tcPr) {
            const gs = getFirstChild(tcPr, "gridSpan");
            if (gs) colspan = Math.max(1, parseInt(getAttr(gs, W_NS, "val"), 10) || 1);
            const vm = getFirstChild(tcPr, "vMerge");
            if (vm) vMerge = getAttr(vm, W_NS, "val") || "continue";
          }
          const cellParas = [];
          const ps = getChildren(tc, "p");
          for (const p of ps) {
            const parsed = await parseParagraph(p);
            if (parsed.text || parsed.hasMath) {
              // Subtle note styling inside table cells like "(Note: This schedule was added...)"
              if (/^\(?\s*note\s*:/i.test(parsed.text)) {
                cellParas.push(`<span class="eb-cell-note">${parsed.html}</span>`);
              } else {
                cellParas.push(parsed.html);
              }
            }
            // Keep any inline image inside cell if present
            for (const im of parsed.images) {
              if (!im.unsupported) {
                cellParas.push(`<img src="${im.src}" alt="" style="max-width:100%;max-height:110px;display:block;margin:2pt auto;" />`);
              }
            }
          }
          const joined = cellParas.join("<br/>").replace(/(<br\/>)+(<span class="eb-cell-note">)/g, "$2");
          row.push({ html: joined, colspan, vMerge });
        }
        if (row.length) rawRows.push(row);
      }
      if (!rawRows.length) return null;

      // Collapse Word vMerge continuations into empty markers / clean cells
      const cleanRows = rawRows.map((r) =>
        r.map((c) => {
          const cell = { html: c.vMerge === "continue" ? "" : c.html };
          if (c.colspan > 1) cell.colspan = c.colspan;
          return cell;
        })
      );

      // Check if first row looks like a header
      const hasHeader = cleanRows.length >= 2 && cleanRows[0].every((c) => stripTags(c.html).length < 60);
      return { id: makeId("tbl"), type: "table", hasHeader, rows: cleanRows };
    }

    const body = getFirstChild(docXml.documentElement, "body");
    if (!body) throw new Error(`"${filename}" has no document body.`);

    const rawBlocks = [];
    let activeList = null;

    function flushList() {
      if (activeList && activeList.items.length) {
        rawBlocks.push(activeList);
      }
      activeList = null;
    }

    for (let i = 0; i < body.childNodes.length; i++) {
      const node = body.childNodes[i];
      if (node.nodeType !== 1) continue;
      if (node.localName === "p") {
        const p = await parseParagraph(node);

        // Emit embedded images first or inline? For exam docs, diagrams stand nicely as separate centered blocks.
        if (p.text || p.hasMath) {
          if (p.numId && !p.isHeadingStyle) {
            if (!activeList || activeList.ordered !== p.isOrdered) {
              flushList();
              activeList = { id: makeId("lst"), type: "list", ordered: p.isOrdered, items: [] };
            }
            activeList.items.push(p.html);
          } else {
            flushList();
            const classified = classifyParagraph(p, rawBlocks.length === 0, opts);
            rawBlocks.push(classified);
          }
        } else {
          flushList();
        }

        for (const imgObj of p.images) {
          flushList();
          if (imgObj.unsupported) {
            rawBlocks.push({
              id: makeId("img"),
              type: "image",
              unsupported: true,
              format: imgObj.format,
              src: "",
              widthPct: 72,
              align: "center",
              caption: `Embedded ${imgObj.format} graphic (${imgObj.name}) — click to replace with PNG/JPG`
            });
          } else {
            rawBlocks.push({
              id: makeId("img"),
              type: "image",
              src: imgObj.src,
              widthPct: 72,
              align: "center",
              caption: ""
            });
          }
        }
      } else if (node.localName === "tbl") {
        flushList();
        const tbl = await parseTable(node);
        if (tbl) rawBlocks.push(tbl);
      }
    }
    flushList();

    // Ensure chapter starts with an H1 if none detected
    const hasH1 = rawBlocks.some((b) => b.type === "heading" && b.level === 1);
    const baseTitle = filename.replace(/\.(docx|doc)$/i, "").replace(/[_-]+/g, " ").trim();
    if (!hasH1 && rawBlocks.length) {
      rawBlocks.unshift({
        id: makeId("h1"),
        type: "heading",
        level: 1,
        text: baseTitle,
        html: escapeHtml(baseTitle)
      });
    }

    const firstH1 = rawBlocks.find((b) => b.type === "heading" && b.level === 1);
    const chapterTitle = firstH1 ? firstH1.text : baseTitle;
    const allText = rawBlocks.map(blockPlainText).join(" ");
    const hasHindi = DEVANAGARI_RE.test(allText);

    return {
      chapter: {
        id: makeId("ch"),
        title: chapterTitle,
        sourceName: filename,
        hasHindi,
        blocks: rawBlocks
      },
      meta: {
        hasHindi,
        unsupportedImages,
        wordCount: countWords(allText)
      }
    };
  }

  function classifyParagraph(p, isFirst, opts) {
    const t = p.text;

    if (opts.autoAnswers && /^hence,?\s+.{1,60}(correct answer|right answer)/i.test(t)) {
      return { id: makeId("ans"), type: "callout", calloutType: "answer", tag: "", html: p.html };
    }

    if (opts.autoCallouts) {
      const exMatch = t.match(/^(example\s*[\d.]*\s*):?\s*/i);
      if (exMatch && t.length > exMatch[0].length) {
        return {
          id: makeId("ex"),
          type: "callout",
          calloutType: "example",
          tag: exMatch[1].trim(),
          html: p.html.replace(/^(?:<strong>)?\s*example\s*[\d.]*\s*:?\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
      const solMatch = t.match(/^(solution)\s*:\s*/i);
      if (solMatch) {
        return {
          id: makeId("sol"),
          type: "callout",
          calloutType: "solution",
          tag: "Solution",
          html: p.html.replace(/^(?:<strong>)?\s*solution\s*:\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
      const noteMatch = t.match(/^(note|concept|method|tip)\s*:\s*/i);
      if (noteMatch) {
        return {
          id: makeId("note"),
          type: "callout",
          calloutType: "note",
          tag: noteMatch[1],
          html: p.html.replace(/^(?:<strong>)?\s*(?:note|concept|method|tip)\s*:\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
      const typeMatch = t.match(/^(type\s*[-–]?\s*\d+)\s*:\s*/i);
      if (typeMatch) {
        return {
          id: makeId("type"),
          type: "callout",
          calloutType: "type",
          tag: typeMatch[1],
          html: p.html.replace(/^(?:<strong>)?\s*type\s*[-–]?\s*\d+\s*:\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
    }

    // Explicit Word heading style
    if (p.isHeadingStyle > 0 && opts.autoHeadings) {
      return { id: makeId("h"), type: "heading", level: p.isHeadingStyle, text: t, html: escapeHtml(t) };
    }

    // Standalone formula line
    if (p.hasMath && t.length < 130 && /^(?:=|⇒|∴|[A-Za-zΔ∠])/.test(t) && !t.includes("When ")) {
      if (t.length < 85 && (t.includes("=") || p.html.includes("math-frac") || p.html.includes("math-sqrt"))) {
        return { id: makeId("frm"), type: "formula", html: p.html };
      }
    }

    // Smart Heuristic Heading detection for exam docs that don't use Word Heading styles
    if (opts.autoHeadings && t.length > 0 && t.length <= 78 && !/[.?!]$/.test(t)) {
      if (isFirst && t.length <= 65) {
        return { id: makeId("h1"), type: "heading", level: 1, text: t, html: escapeHtml(t) };
      }
      if (p.maxSz >= 16 && t.length <= 65) {
        return { id: makeId("h1"), type: "heading", level: 1, text: t, html: escapeHtml(t) };
      }
      if ((p.maxSz >= 13 || p.isAllBold) && t.length <= 62 && !/^(step|a\)|b\)|c\)|d\)|i\.|ii\.)/i.test(t)) {
        const lvl = p.maxSz >= 14.5 ? 2 : 2;
        return { id: makeId("h2"), type: "heading", level: lvl, text: t, html: escapeHtml(t) };
      }
      // Numbered topic headers like "1. Counting of Triangles", "2. Counting of Squares"
      if (/^\d+\.\s+[A-Z]/.test(t) && t.length <= 55 && !t.includes("=")) {
        return { id: makeId("h2"), type: "heading", level: 2, text: t, html: escapeHtml(t) };
      }
      // Known standalone vocabulary/section names
      if (/^(synomyms|synonyms|antonyms|idioms\s*&\s*phrases|one word substitution|spelling errors|introduction|circle|triangle|quadrilaterals|polygon|sine rule|cosine rule|incentre|circumcenter|orthocentre|equilateral triangle|isosceles triangle|right angle triangle|schedules of the indian constitution:?|list of 12 schedules:?|important parts and articles:?)$/i.test(t)) {
        return { id: makeId("h2"), type: "heading", level: 2, text: t.replace(/:$/, ""), html: escapeHtml(t.replace(/:$/, "")) };
      }
    }

    return { id: makeId("p"), type: "paragraph", html: p.html };
  }

  function blockPlainText(b) {
    if (!b) return "";
    if (b.type === "heading") return b.text || stripTags(b.html);
    if (b.type === "paragraph" || b.type === "callout" || b.type === "formula") {
      return (b.tag ? b.tag + " " : "") + stripTags(b.html);
    }
    if (b.type === "list") return (b.items || []).map(stripTags).join(" ");
    if (b.type === "table") {
      return (b.rows || [])
        .map((r) => r.map((c) => stripTags(c.html)).join(" "))
        .join(" ");
    }
    if (b.type === "image") return b.caption || "";
    return "";
  }

  function countWords(text) {
    const clean = String(text || "").replace(/[^\p{L}\p{N}\u0900-\u097F'-]+/gu, " ").trim();
    if (!clean) return 0;
    return clean.split(/\s+/).filter(Boolean).length;
  }

  function detectHeadingTypos(chapters) {
    const issues = [];
    for (const ch of chapters) {
      for (const b of ch.blocks) {
        if (b.type === "heading") {
          const lower = (b.text || "").toLowerCase();
          for (const [wrong, right] of COMMON_HEADING_TYPOS) {
            const re = new RegExp(`\\b${wrong}\\b`, "i");
            if (re.test(lower)) {
              issues.push({
                chapterId: ch.id,
                blockId: b.id,
                found: b.text,
                wrong,
                right
              });
            }
          }
        }
      }
    }
    return issues;
  }

  function extractGoogleDocId(url) {
    if (!url) return null;
    const m = String(url).trim().match(/\/document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,120})/);
    if (m) return m[1];
    if (/^[a-zA-Z0-9_-]{20,120}$/.test(String(url).trim())) return String(url).trim();
    return null;
  }

  global.DocxStudioParser = {
    parseDocxArrayBuffer,
    blockPlainText,
    countWords,
    stripTags,
    escapeHtml,
    detectHeadingTypos,
    extractGoogleDocId,
    makeId,
    hasDevanagari: (t) => DEVANAGARI_RE.test(t || "")
  };
})(window);
