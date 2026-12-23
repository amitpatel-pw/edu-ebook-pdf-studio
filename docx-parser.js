// EduBook PDF Studio — DOCX XML Parser v3 (Zero-build, JSZip + DOMParser)
// Fixes complete multi-chapter .docx heading & topic detection across ALL real-world formats:
//  - Word Heading styles + styles.xml docDefaults + basedOn inheritance
//  - Paragraph-level <w:outlineLvl>, <w:pPr><w:rPr>, <w:shd>, <w:bCs>/<w:szCs> (Hindi/Devanagari!)
//  - Bold + Underlined headings even when Word wraps them in decorative bullet <w:numPr> (e.g. Geometry)
//  - 1x1 Banner Tables unwrapped into real headings (e.g. English Vocabulary: Synonyms, Antonyms...)
//  - Inline numbered topic headings split cleanly at ":" (e.g. "2. Counting of Squares: ...")
//  - <w:sdt><w:sdtContent> content controls traversed recursively
//  - Two-pass relative heading hierarchy (H1 / H2 / H3) + Auto-Split complete doc into chapters
//  - OMML Math equations (<m:oMath>) + <mc:AlternateContent><mc:Choice> image extraction

(function (global) {
  const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
  const M_NS = "http://schemas.openxmlformats.org/officeDocument/2006/math";
  const R_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const A_NS = "http://schemas.openxmlformats.org/drawingml/2006/main";
  const V_NS = "urn:schemas-microsoft-com:vml";

  const DEVANAGARI_RE = /[\u0900-\u097F]/;
  const WHITE_FILLS = new Set(["", "auto", "clear", "none", "ffffff", "fff", "fefefe", "fdfdfd"]);

  const CHAPTER_KW_RE = /^(?:chapter|unit|module|lesson|अध्याय|इकाई|पाठ|खंड)\s*[-–:.]?\s*(?:\d+|[IVXLC]+)\b/i;
  const TOPIC_KW_RE = /^(?:topic|sub\s*-?\s*topic|टॉपिक|विषय|प्रकरण)\s*[-–:.]?\s*(?:\d+|[IVXLC]+)?\b/i;
  const CALLOUT_START_RE = /^(?:example\s*[\d.]*\s*:|solution\s*:|sol\.?\s*:|note\s*:|concept\s*:|method\s*:|tip\s*:|type\s*[-–]?\s*\d+\s*:|step\s*[-–]?\s*\d+\s*:|hence,?|therefore,?|thus,?|here,?\s|where\s|in\s+the\s+above|so,?\s|another\s+example|another\s+method|questions\s+from|according\s+to|let\s+us|from\s+the|given\s+figure|total\s+number|number\s+of\s+|radius\s+of\s+|ratio\s+of\s+|area\s+of\s+|perimeter\s+of\s+|circum-?radius|in-?radius|if\s+the|if\s+a\s|if\s+two|if\s+one|when\s+two|when\s+a\s|when\s+lines|when\s+an\s|when\s+three|when\s+radii|for\s+an\s|but,\s)/i;
  const INLINE_NUM_HEAD_RE = /^((?:\d+[.)]\s+[^:]{2,55}|(?:chapter|unit|topic|lesson|module|अध्याय|इकाई|विषय|पाठ)\s*[-–]?\s*(?:\d+|[IVXLC]+)(?:\s*[-–:]\s*[^:]{2,48})?))\s*:\s+(.{8,})$/i;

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
    return (
      el.getAttribute(`w:${local}`) ||
      el.getAttribute(`m:${local}`) ||
      el.getAttribute(`r:${local}`) ||
      el.getAttribute(local) ||
      null
    );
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

  // Recursively collect <w:p> and <w:tbl> inside body, descending into <w:sdt><w:sdtContent>
  function collectBodyNodes(container, out) {
    if (!container || !container.childNodes) return out;
    for (let i = 0; i < container.childNodes.length; i++) {
      const node = container.childNodes[i];
      if (node.nodeType !== 1) continue;
      if (node.localName === "p" || node.localName === "tbl") {
        out.push(node);
      } else if (node.localName === "sdt") {
        const sc = getFirstChild(node, "sdtContent");
        if (sc) collectBodyNodes(sc, out);
      }
    }
    return out;
  }

  function mimeFromExt(name) {
    const ext = (name.split(".").pop() || "").toLowerCase();
    const map = {
      png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg",
      gif: "image/gif", webp: "image/webp", bmp: "image/bmp",
      svg: "image/svg+xml", emf: "image/x-emf", wmf: "image/x-wmf",
      tif: "image/tiff", tiff: "image/tiff"
    };
    return map[ext] || "application/octet-stream";
  }

  function readSizePt(rPr) {
    if (!rPr) return 0;
    let sz = 0;
    for (const tag of ["sz", "szCs"]) {
      const el = getFirstChild(rPr, tag);
      if (el) {
        const raw = parseInt(getAttr(el, W_NS, "val"), 10);
        if (!isNaN(raw) && raw > 0) sz = Math.max(sz, raw / 2);
      }
    }
    return sz;
  }

  function readBoolFlag(rPr, tags) {
    if (!rPr) return null;
    for (const tag of tags) {
      const el = getFirstChild(rPr, tag);
      if (el) {
        const v = getAttr(el, W_NS, "val");
        return v !== "0" && v !== "false";
      }
    }
    return null;
  }

  function isNonWhiteFill(shdEl) {
    if (!shdEl) return false;
    const fill = (getAttr(shdEl, W_NS, "fill") || "").toLowerCase().trim();
    const val = (getAttr(shdEl, W_NS, "val") || "").toLowerCase().trim();
    if (val === "clear" && (!fill || WHITE_FILLS.has(fill))) return false;
    return !WHITE_FILLS.has(fill);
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
      }
      return txt;
    }
    if (ln === "f") {
      const num = parseOmmlChildren(getFirstChild(node, "num"));
      const den = parseOmmlChildren(getFirstChild(node, "den"));
      return `<span class="math-frac"><span class="mf-num">${num}</span><span class="mf-den">${den}</span></span>`;
    }
    if (ln === "sSup") {
      return `${parseOmmlChildren(getFirstChild(node, "e"))}<sup>${parseOmmlChildren(getFirstChild(node, "sup"))}</sup>`;
    }
    if (ln === "sSub") {
      return `${parseOmmlChildren(getFirstChild(node, "e"))}<sub>${parseOmmlChildren(getFirstChild(node, "sub"))}</sub>`;
    }
    if (ln === "sSubSup") {
      return `${parseOmmlChildren(getFirstChild(node, "e"))}<sub>${parseOmmlChildren(getFirstChild(node, "sub"))}</sub><sup>${parseOmmlChildren(getFirstChild(node, "sup"))}</sup>`;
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
      const beg = begEl ? (getAttr(begEl, M_NS, "val") || "(") : "(";
      const end = endEl ? (getAttr(endEl, M_NS, "val") || ")") : ")";
      const parts = getChildren(node, "e").map(parseOmmlChildren);
      return `${escapeHtml(beg)}${parts.join(", ")}${escapeHtml(end)}`;
    }
    if (ln === "bar") {
      return `<span style="text-decoration:overline;">${parseOmmlChildren(getFirstChild(node, "e"))}</span>`;
    }
    if (ln === "nary") {
      const nPr = getFirstChild(node, "naryPr");
      const chrEl = nPr ? getFirstChild(nPr, "chr") : null;
      const sym = chrEl ? (getAttr(chrEl, M_NS, "val") || "∑") : "∑";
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

  // Parse styles.xml with docDefaults + basedOn inheritance chain
  function parseStyles(xmlDoc) {
    const raw = {};
    let baseSz = 11;
    if (!xmlDoc) return { styles: {}, baseSz };

    const docDefs = xmlDoc.getElementsByTagNameNS(W_NS, "docDefaults");
    if (docDefs && docDefs.length) {
      const rPrDefs = docDefs[0].getElementsByTagNameNS(W_NS, "rPrDefault");
      if (rPrDefs && rPrDefs.length) {
        const rPr = getFirstChild(rPrDefs[0], "rPr");
        const ds = readSizePt(rPr);
        if (ds > 0) baseSz = ds;
      }
    }

    const styles = xmlDoc.getElementsByTagNameNS(W_NS, "style");
    for (let i = 0; i < styles.length; i++) {
      const st = styles[i];
      const sid = getAttr(st, W_NS, "styleId");
      if (!sid) continue;
      const nameEl = getFirstChild(st, "name");
      const name = nameEl ? (getAttr(nameEl, W_NS, "val") || sid) : sid;
      const basedEl = getFirstChild(st, "basedOn");
      const basedOn = basedEl ? (getAttr(basedEl, W_NS, "val") || "") : "";
      const pPr = getFirstChild(st, "pPr");
      const outEl = pPr ? getFirstChild(pPr, "outlineLvl") : null;
      const outlineLvl = outEl ? parseInt(getAttr(outEl, W_NS, "val"), 10) : NaN;
      const shd = pPr ? isNonWhiteFill(getFirstChild(pPr, "shd")) : false;
      const rPr = getFirstChild(st, "rPr");
      const sz = readSizePt(rPr);
      const bold = readBoolFlag(rPr, ["b", "bCs"]);
      const uEl = rPr ? getFirstChild(rPr, "u") : null;
      const under = uEl ? getAttr(uEl, W_NS, "val") !== "none" : null;
      raw[sid] = { name, basedOn, outlineLvl, sz, bold, under, shd };
    }

    const resolved = {};
    for (const sid of Object.keys(raw)) {
      let cur = sid;
      const d = {
        name: raw[sid].name,
        outlineLvl: raw[sid].outlineLvl,
        sz: raw[sid].sz,
        bold: raw[sid].bold,
        under: raw[sid].under,
        shd: raw[sid].shd
      };
      for (let step = 0; step < 6; step++) {
        const parentId = raw[cur] && raw[cur].basedOn;
        if (!parentId || !raw[parentId]) break;
        const p = raw[parentId];
        if (isNaN(d.outlineLvl) && !isNaN(p.outlineLvl)) d.outlineLvl = p.outlineLvl;
        if (d.sz === 0 && p.sz > 0) d.sz = p.sz;
        if (d.bold === null && p.bold !== null) d.bold = p.bold;
        if (d.under === null && p.under !== null) d.under = p.under;
        if (!d.shd && p.shd) d.shd = true;
        cur = parentId;
      }
      resolved[sid] = {
        name: d.name,
        outlineLvl: d.outlineLvl,
        sz: d.sz || baseSz,
        bold: !!d.bold,
        under: !!d.under,
        shd: d.shd
      };
    }
    return { styles: resolved, baseSz };
  }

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
    return (
      bytes.length >= 4 &&
      bytes[0] === 0xd0 && bytes[1] === 0xcf &&
      bytes[2] === 0x11 && bytes[3] === 0xe0
    );
  }

  function explicitLevelFromStyle(styleName, styleId, styleOutlineLvl, pOutlineLvl) {
    const norm = String(styleName || styleId || "").toLowerCase().replace(/[\s_-]+/g, "");
    if (/^(title|heading1|h1|chapterheading|chapter)$/.test(norm) || styleOutlineLvl === 0 || pOutlineLvl === 0) return 1;
    if (/^(heading2|h2|subtitle|sectionheading|topic|topicheading)$/.test(norm) || styleOutlineLvl === 1 || pOutlineLvl === 1) return 2;
    if (/^(heading[3-9]|h[3-9])$/.test(norm) || (!isNaN(styleOutlineLvl) && styleOutlineLvl >= 2) || (!isNaN(pOutlineLvl) && pOutlineLvl >= 2)) return 3;
    return 0;
  }

  // Decide whether a parsed paragraph is a heading candidate (used BEFORE list swallowing!)
  function evaluateHeadingCandidate(p, isFirst, domBodySz, opts) {
    if (!opts.autoHeadings) return null;
    const t = p.text;
    if (!t) return null;

    const isChapKw = CHAPTER_KW_RE.test(t) && t.length <= 95;
    const isTopicKw = TOPIC_KW_RE.test(t) && t.length <= 85;
    const explicit = p.isHeadingStyle;

    // Inline numbered heading prefix like "2. Counting of Squares: Counting of Squares is a concept..."
    const inlineMatch = t.match(INLINE_NUM_HEAD_RE);
    if (inlineMatch && !explicit && !p.hasMath) {
      const prefix = inlineMatch[1].trim();
      const restPlain = inlineMatch[2].trim();
      if (prefix.length <= 60 && restPlain.length >= 10) {
        return {
          inlineSplit: true,
          headingText: prefix,
          restHtml: p.html.replace(/^[\s\S]*?:\s*/, "").trim() || escapeHtml(restPlain),
          explicit: CHAPTER_KW_RE.test(prefix) ? 1 : 0,
          isChapKw: CHAPTER_KW_RE.test(prefix),
          isTopicKw: true,
          isNumberedTopic: /^\d+[.)]\s+/.test(prefix),
          isBanner: false,
          sz: Math.max(p.maxSz || domBodySz, domBodySz + 1.5),
          isBold: true,
          isUnder: p.isUnder,
          isShaded: p.isShaded,
          isFirst
        };
      }
    }

    // Hard exclusions for non-explicit heuristic headings
    if (!explicit && !isChapKw) {
      if (p.hasMath) return null;
      if (/[=⇒∴≅]/.test(t)) return null;
      if (/[∆△∠]/.test(t) && t.length <= 45) return null;
      if (CALLOUT_START_RE.test(t)) return null;
      if (/[.?!।]$/.test(t)) return null;
      if (/^(?:\(?[a-dA-D]\)?|\(?[ivx]+\))[.)]\s+/.test(t)) return null;
      if (t.length > 85) return null;
      if (t.length <= 2) return null;
    }

    const szDiff = (p.maxSz || domBodySz) - domBodySz;
    const isNumTopic = /^\d+[.)]\s+[A-Z\u0900-\u097F]/.test(t) && t.length <= 68;
    const qualifies =
      explicit > 0 ||
      isChapKw ||
      isTopicKw ||
      (isFirst && t.length <= 75 && (p.isBold || szDiff >= 1 || p.isUnder || p.hasColored)) ||
      (szDiff >= 1.5 && (p.isBold || p.isUnder || p.isShaded) && t.length <= 75) ||
      (p.isBold && p.isUnder && t.length <= 72) ||
      (p.isBold && p.isShaded && t.length <= 72) ||
      (!p.numId && p.isBold && t.length <= 74 && (
        t.endsWith(":") || isNumTopic || p.hasColored || szDiff >= 0.5 || t.length <= 42
      )) ||
      (p.numId && p.isBold && t.endsWith(":") && t.length <= 55 && !/^(another|step|types of)/i.test(t));

    if (!qualifies) return null;

    return {
      inlineSplit: false,
      headingText: t.replace(/:+\s*$/, "").trim(),
      explicit,
      isChapKw,
      isTopicKw,
      isNumberedTopic: isNumTopic,
      isBanner: false,
      sz: p.maxSz || domBodySz,
      isBold: p.isBold,
      isUnder: p.isUnder,
      isShaded: p.isShaded,
      isFirst
    };
  }

  // Pass 2: assign clean relative H1/H2/H3 levels across all detected headings in a document
  function assignRelativeHeadingLevels(blocks, domBodySz) {
    const heads = blocks.filter((b) => b.type === "heading" && b._meta);
    if (!heads.length) return;

    const hasExplicit = heads.some((h) => h._meta.explicit > 0);
    const hasChapKw = heads.some((h) => h._meta.isChapKw);
    const allBanners = heads.every((h) => h._meta.isBanner);
    const maxHSz = Math.max(...heads.map((h) => h._meta.sz || domBodySz));
    const bigTitleMode = !hasExplicit && !hasChapKw && (maxHSz - domBodySz >= 5);

    heads.forEach((h) => {
      const m = h._meta;
      let lvl = 2;
      if (m.explicit > 0) lvl = m.explicit;
      else if (m.isChapKw) lvl = 1;
      else if (m.isBanner) lvl = allBanners ? 1 : 2;
      else if (m.isTopicKw || m.isNumberedTopic) lvl = 2;
      else if (bigTitleMode) {
        if (m.sz >= maxHSz - 2.5) lvl = 1;
        else if (m.sz >= domBodySz + 1.5) lvl = 2;
        else lvl = 3;
      } else if (m.isFirst && (m.sz >= maxHSz - 1 || m.sz >= domBodySz + 1)) {
        lvl = 1;
      } else if (m.sz >= domBodySz + 3) {
        lvl = 1;
      } else if (m.sz >= domBodySz + 1 || m.inlineSplit) {
        lvl = 2;
      } else if (/^(important|schedules|list of|introduction)/i.test(h.text)) {
        lvl = 2;
      } else {
        lvl = 3;
      }
      h.level = lvl;
      delete h._meta;
    });
  }

  // Split a block stream into multiple chapters based on heading level ("h1" | "h2" | "none")
  function splitBlocksIntoChapters(blocks, sourceName, fallbackTitle, splitBy) {
    const targetLevel = splitBy === "h2" ? 2 : (splitBy === "h1" ? 1 : 0);
    const makeChap = (title, chBlocks) => {
      const txt = chBlocks.map(blockPlainText).join(" ");
      return {
        id: makeId("ch"),
        title: title || fallbackTitle,
        sourceName,
        hasHindi: DEVANAGARI_RE.test(txt),
        blocks: chBlocks
      };
    };

    if (!targetLevel) {
      return [makeChap(findFirstTitle(blocks, fallbackTitle), blocks)];
    }

    const splitIndices = [];
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.type === "heading" && b.level <= targetLevel) {
        splitIndices.push(i);
      }
    }

    // Only split if there are at least 2 matching chapter/topic headings
    if (splitIndices.length < 2) {
      return [makeChap(findFirstTitle(blocks, fallbackTitle), blocks)];
    }

    const chapters = [];
    // Include any leading intro blocks (e.g., book title) in the first chapter rather than dropping them
    const firstSplit = splitIndices[0];
    const leadBlocks = firstSplit > 0 ? blocks.slice(0, firstSplit) : [];

    // Special case: if targetLevel === 2 and block[0] is a solitary H1 cover/title with almost no prose before the first H2,
    // prepend that H1 to Chapter 1 only if needed, otherwise keep it as Chapter 1's intro!
    for (let k = 0; k < splitIndices.length; k++) {
      const start = splitIndices[k];
      const end = k + 1 < splitIndices.length ? splitIndices[k + 1] : blocks.length;
      let slice = blocks.slice(start, end);
      if (k === 0 && leadBlocks.length) slice = leadBlocks.concat(slice);

      // Skip tiny orphan wrapper H1s that only hold 1 heading and immediately jump to another H1/H2
      const firstH = blocks[start];
      const bodyCount = slice.filter((b) => b.type !== "heading").length;
      if (bodyCount === 0 && k < splitIndices.length - 1 && splitIndices[k + 1] === start + 1) {
        // Carry title forward onto next chapter so there are no blank chapters
        blocks[splitIndices[k + 1]]._leadTitle = firstH.text;
        continue;
      }

      chapters.push(makeChap(firstH.text, slice));
    }

    return chapters.length ? chapters : [makeChap(findFirstTitle(blocks, fallbackTitle), blocks)];
  }

  function findFirstTitle(blocks, fallback) {
    const h1 = blocks.find((b) => b.type === "heading" && b.level === 1);
    if (h1) return h1.text;
    const h2 = blocks.find((b) => b.type === "heading" && b.level === 2);
    if (h2) return h2.text;
    return fallback;
  }

  function splitExistingChapter(ch, maxLevel) {
    const lvl = maxLevel || 2;
    const out = splitBlocksIntoChapters(ch.blocks.slice(), ch.sourceName, ch.title, lvl === 1 ? "h1" : "h2");
    return out;
  }

  async function parseDocxArrayBuffer(arrayBuffer, filename, smartOpts) {
    const opts = Object.assign({
      autoHeadings: true,
      autoCallouts: true,
      autoAnswers: true,
      cleanWs: true,
      splitBy: "h1" // "h1" | "h2" | "none"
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
    const { styles, baseSz } = parseStyles(stylesXml);
    const numMap = parseNumbering(numXml);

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

    async function parseRun(rEl, inherited) {
      const rPr = getFirstChild(rEl, "rPr");
      let bold = inherited.bold, italic = false, underline = inherited.under, sup = false, sub = false, sz = inherited.sz, color = "";
      if (rPr) {
        const bFlag = readBoolFlag(rPr, ["b", "bCs"]);
        if (bFlag !== null) bold = bFlag;
        const itFlag = readBoolFlag(rPr, ["i", "iCs"]);
        if (itFlag !== null) italic = itFlag;
        const uEl = getFirstChild(rPr, "u");
        if (uEl) underline = getAttr(uEl, W_NS, "val") !== "none";
        const va = getFirstChild(rPr, "vertAlign");
        if (va) {
          const vVal = getAttr(va, W_NS, "val");
          if (vVal === "superscript") sup = true;
          if (vVal === "subscript") sub = true;
        }
        const rSz = readSizePt(rPr);
        if (rSz > 0) sz = rSz;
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

      const plainTrim = stripTags(html).trim();
      if (html) {
        if (sup) html = `<sup>${html}</sup>`;
        else if (sub) html = `<sub>${html}</sub>`;
        if (bold) html = `<strong>${html}</strong>`;
        if (italic) html = `<em>${html}</em>`;
        if (underline) html = `<u>${html}</u>`;
        if (color && !["#000000", "#111111", "#1f2937", "#231f20", "#333333"].includes(color.toLowerCase())) {
          html = `<span style="color:${color}">${html}</span>`;
        }
      }

      return { html, images, bold, underline, sz, color, plainLen: plainTrim.length };
    }

    async function parseParagraph(pEl) {
      const pPr = getFirstChild(pEl, "pPr");
      let styleId = "", numId = null, pOutlineLvl = NaN, isShaded = false;
      let pmBold = null, pmUnder = null, pmSz = 0;
      if (pPr) {
        const ps = getFirstChild(pPr, "pStyle");
        if (ps) styleId = getAttr(ps, W_NS, "val") || "";
        const ol = getFirstChild(pPr, "outlineLvl");
        if (ol) pOutlineLvl = parseInt(getAttr(ol, W_NS, "val"), 10);
        isShaded = isNonWhiteFill(getFirstChild(pPr, "shd"));
        const numPr = getFirstChild(pPr, "numPr");
        if (numPr) {
          const nid = getFirstChild(numPr, "numId");
          if (nid) numId = getAttr(nid, W_NS, "val");
        }
        const pMarkRpr = getFirstChild(pPr, "rPr");
        if (pMarkRpr) {
          pmBold = readBoolFlag(pMarkRpr, ["b", "bCs"]);
          const uEl = getFirstChild(pMarkRpr, "u");
          if (uEl) pmUnder = getAttr(uEl, W_NS, "val") !== "none";
          pmSz = readSizePt(pMarkRpr);
        }
      }

      const stInfo = styles[styleId] || { name: styleId, outlineLvl: NaN, sz: baseSz, bold: false, under: false, shd: false };
      const isHeadingStyle = explicitLevelFromStyle(stInfo.name, styleId, stInfo.outlineLvl, pOutlineLvl);
      const inherited = {
        bold: pmBold !== null ? pmBold : stInfo.bold,
        under: pmUnder !== null ? pmUnder : stInfo.under,
        sz: pmSz || stInfo.sz || baseSz
      };

      let html = "";
      let hasMath = false;
      let totalChars = 0;
      let boldChars = 0;
      let underChars = 0;
      let maxSz = inherited.sz;
      let hasColored = false;
      const images = [];

      for (let i = 0; i < pEl.childNodes.length; i++) {
        const ch = pEl.childNodes[i];
        if (ch.nodeType !== 1) continue;
        const ln = ch.localName;
        if (ln === "r") {
          const res = await parseRun(ch, inherited);
          html += res.html;
          if (res.plainLen > 0) {
            totalChars += res.plainLen;
            if (res.bold) boldChars += res.plainLen;
            if (res.underline) underChars += res.plainLen;
            if (res.sz > maxSz) maxSz = res.sz;
            if (res.color && !["#000000", "#111111", "#1f2937", "#231f20", "#333333"].includes(res.color.toLowerCase())) {
              hasColored = true;
            }
          }
          if (res.images.length) images.push(...res.images);
        } else if (ln === "hyperlink") {
          const hRid = getAttr(ch, R_NS, "id");
          const url = hRid && rels[hRid] ? rels[hRid].target : "";
          let inner = "";
          for (const hr of getChildren(ch, "r")) {
            const res = await parseRun(hr, inherited);
            inner += res.html;
            if (res.plainLen > 0) {
              totalChars += res.plainLen;
              if (res.bold) boldChars += res.plainLen;
              if (res.underline) underChars += res.plainLen;
              if (res.sz > maxSz) maxSz = res.sz;
            }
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
      return {
        html,
        text: plainText,
        images,
        hasMath,
        numId,
        isOrdered: numId ? !!numMap[numId] : false,
        isHeadingStyle,
        isBold: totalChars > 0 && boldChars / totalChars >= 0.85,
        isUnder: totalChars > 0 && underChars / totalChars >= 0.75,
        isShaded: isShaded || stInfo.shd,
        hasColored,
        maxSz,
        totalChars
      };
    }

    async function parseTable(tblEl, domBodySz) {
      const trs = getChildren(tblEl, "tr");
      if (!trs.length) return null;

      // Unwrap 1-row × 1-col banner tables (e.g., "Synomyms", "Antonyms", "Idioms & Phrases", "Chapter 1") into real headings!
      if (opts.autoHeadings && trs.length === 1) {
        const tcs = getChildren(trs[0], "tc");
        if (tcs.length === 1) {
          const ps = getChildren(tcs[0], "p");
          const parts = [];
          let hasImg = false;
          for (const p of ps) {
            const parsed = await parseParagraph(p);
            if (parsed.images.length) hasImg = true;
            if (parsed.text) parts.push(parsed.text);
          }
          const bannerTxt = parts.join(" ").replace(/\s+/g, " ").trim();
          if (!hasImg && bannerTxt.length >= 1 && bannerTxt.length <= 85 && !/[.?!।]$/.test(bannerTxt)) {
            const isChap = CHAPTER_KW_RE.test(bannerTxt);
            return {
              id: makeId("h"),
              type: "heading",
              level: isChap ? 1 : 2,
              text: bannerTxt.replace(/:+\s*$/, "").trim(),
              html: escapeHtml(bannerTxt.replace(/:+\s*$/, "").trim()),
              _meta: {
                explicit: isChap ? 1 : 0,
                isChapKw: isChap,
                isTopicKw: true,
                isBanner: true,
                sz: domBodySz + 3,
                isFirst: false
              }
            };
          }
        }
      }

      const rawRows = [];
      for (const tr of trs) {
        const tcs = getChildren(tr, "tc");
        const row = [];
        for (const tc of tcs) {
          const tcPr = getFirstChild(tc, "tcPr");
          let colspan = 1, vMerge = null;
          if (tcPr) {
            const gs = getFirstChild(tcPr, "gridSpan");
            if (gs) colspan = Math.max(1, parseInt(getAttr(gs, W_NS, "val"), 10) || 1);
            const vm = getFirstChild(tcPr, "vMerge");
            if (vm) vMerge = getAttr(vm, W_NS, "val") || "continue";
          }
          const cellParas = [];
          for (const p of getChildren(tc, "p")) {
            const parsed = await parseParagraph(p);
            if (parsed.text || parsed.hasMath) {
              if (/^\(?\s*note\s*:/i.test(parsed.text)) {
                cellParas.push(`<span class="eb-cell-note">${parsed.html}</span>`);
              } else {
                cellParas.push(parsed.html);
              }
            }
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

      const cleanRows = rawRows.map((r) =>
        r.map((c) => {
          const cell = { html: c.vMerge === "continue" ? "" : c.html };
          if (c.colspan > 1) cell.colspan = c.colspan;
          return cell;
        })
      );
      const hasHeader = cleanRows.length >= 2 && cleanRows[0].every((c) => stripTags(c.html).length < 60);
      return { id: makeId("tbl"), type: "table", hasHeader, rows: cleanRows };
    }

    const body = getFirstChild(docXml.documentElement, "body");
    if (!body) throw new Error(`"${filename}" has no document body.`);

    const bodyNodes = collectBodyNodes(body, []);

    // Pre-pass: estimate dominant body font size (mode of paragraphs >= 35 chars)
    const szHist = {};
    for (const node of bodyNodes) {
      if (node.localName !== "p") continue;
      let len = 0;
      const tNodes = node.getElementsByTagNameNS ? node.getElementsByTagNameNS(W_NS, "t") : [];
      for (let k = 0; k < tNodes.length; k++) len += (tNodes[k].textContent || "").length;
      if (len < 35) continue;
      let pSz = baseSz;
      const pPr = getFirstChild(node, "pPr");
      if (pPr) {
        const ps = getFirstChild(pPr, "pStyle");
        const sid = ps ? getAttr(ps, W_NS, "val") : "";
        if (sid && styles[sid] && styles[sid].sz) pSz = styles[sid].sz;
      }
      for (const r of getChildren(node, "r")) {
        const rSz = readSizePt(getFirstChild(r, "rPr"));
        if (rSz > pSz) pSz = rSz;
      }
      szHist[pSz] = (szHist[pSz] || 0) + 1;
    }
    let domBodySz = baseSz;
    let bestCnt = 0;
    for (const [k, cnt] of Object.entries(szHist)) {
      if (cnt > bestCnt) { bestCnt = cnt; domBodySz = parseFloat(k); }
    }

    const rawBlocks = [];
    let activeList = null;
    let seenContent = false;
    let tableBannerHeadings = 0;

    function flushList() {
      if (activeList && activeList.items.length) rawBlocks.push(activeList);
      activeList = null;
    }

    for (const node of bodyNodes) {
      if (node.localName === "p") {
        const p = await parseParagraph(node);

        if (p.text || p.hasMath) {
          const isFirst = !seenContent;
          seenContent = true;

          // Check heading candidate FIRST so numPr-wrapped headings (like Geometry!) are NEVER swallowed into bullet lists!
          const hCand = evaluateHeadingCandidate(p, isFirst, domBodySz, opts);
          if (hCand) {
            flushList();
            rawBlocks.push({
              id: makeId("h"),
              type: "heading",
              level: 2, // finalized in assignRelativeHeadingLevels()
              text: hCand.headingText,
              html: escapeHtml(hCand.headingText),
              _meta: hCand
            });
            if (hCand.inlineSplit && hCand.restHtml) {
              rawBlocks.push({
                id: makeId("p"),
                type: "paragraph",
                html: hCand.restHtml
              });
            }
          } else if (p.numId && !p.isHeadingStyle) {
            if (!activeList || activeList.ordered !== p.isOrdered) {
              flushList();
              activeList = { id: makeId("lst"), type: "list", ordered: p.isOrdered, items: [] };
            }
            activeList.items.push(p.html);
          } else {
            flushList();
            rawBlocks.push(classifyNonHeadingParagraph(p, opts));
          }
        } else {
          flushList();
        }

        for (const imgObj of p.images) {
          flushList();
          if (imgObj.unsupported) {
            rawBlocks.push({
              id: makeId("img"), type: "image", unsupported: true, format: imgObj.format,
              src: "", widthPct: 72, align: "center",
              caption: `Embedded ${imgObj.format} graphic (${imgObj.name}) — click to replace with PNG/JPG`
            });
          } else {
            rawBlocks.push({
              id: makeId("img"), type: "image", src: imgObj.src,
              widthPct: 72, align: "center", caption: ""
            });
          }
        }
      } else if (node.localName === "tbl") {
        flushList();
        const tblOrHead = await parseTable(node, domBodySz);
        if (tblOrHead) {
          if (tblOrHead.type === "heading") {
            seenContent = true;
            tableBannerHeadings += 1;
          }
          rawBlocks.push(tblOrHead);
        }
      }
    }
    flushList();

    // Pass 2: assign clean H1 / H2 / H3 hierarchy
    assignRelativeHeadingLevels(rawBlocks, domBodySz);

    const baseTitle = filename.replace(/\.(docx|doc)$/i, "").replace(/[_-]+/g, " ").trim();
    const headingCounts = {
      h1: rawBlocks.filter((b) => b.type === "heading" && b.level === 1).length,
      h2: rawBlocks.filter((b) => b.type === "heading" && b.level === 2).length,
      h3: rawBlocks.filter((b) => b.type === "heading" && b.level === 3).length
    };

    // Ensure at least 1 H1 title block if doc had zero headings at all
    if (headingCounts.h1 === 0 && headingCounts.h2 === 0 && rawBlocks.length) {
      rawBlocks.unshift({
        id: makeId("h1"), type: "heading", level: 1,
        text: baseTitle, html: escapeHtml(baseTitle)
      });
      headingCounts.h1 = 1;
    }

    const chapters = splitBlocksIntoChapters(rawBlocks, filename, baseTitle, opts.splitBy);
    const allText = rawBlocks.map(blockPlainText).join(" ");
    const hasHindi = DEVANAGARI_RE.test(allText);

    return {
      chapter: chapters[0],
      chapters,
      meta: {
        hasHindi,
        unsupportedImages,
        wordCount: countWords(allText),
        headingCounts,
        tableBannerHeadings,
        splitCount: chapters.length,
        domBodySz
      }
    };
  }

  function classifyNonHeadingParagraph(p, opts) {
    const t = p.text;

    if (opts.autoAnswers && /^hence,?\s+.{1,60}(correct answer|right answer)/i.test(t)) {
      return { id: makeId("ans"), type: "callout", calloutType: "answer", tag: "", html: p.html };
    }

    if (opts.autoCallouts) {
      const exMatch = t.match(/^(example\s*[\d.]*\s*):?\s*/i);
      if (exMatch && t.length > exMatch[0].length) {
        return {
          id: makeId("ex"), type: "callout", calloutType: "example", tag: exMatch[1].trim(),
          html: p.html.replace(/^(?:<strong>)?\s*example\s*[\d.]*\s*:?\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
      const solMatch = t.match(/^(solution|sol\.?)\s*:\s*/i);
      if (solMatch) {
        return {
          id: makeId("sol"), type: "callout", calloutType: "solution", tag: "Solution",
          html: p.html.replace(/^(?:<strong>)?\s*(?:solution|sol\.?)\s*:\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
      const noteMatch = t.match(/^(note|concept|method|tip)\s*:\s*/i);
      if (noteMatch) {
        return {
          id: makeId("note"), type: "callout", calloutType: "note", tag: noteMatch[1],
          html: p.html.replace(/^(?:<strong>)?\s*(?:note|concept|method|tip)\s*:\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
      const typeMatch = t.match(/^(type\s*[-–]?\s*\d+)\s*:\s*/i);
      if (typeMatch) {
        return {
          id: makeId("type"), type: "callout", calloutType: "type", tag: typeMatch[1],
          html: p.html.replace(/^(?:<strong>)?\s*type\s*[-–]?\s*\d+\s*:\s*(?:<\/strong>)?/i, "").trim() || p.html
        };
      }
    }

    if (p.hasMath && t.length < 130 && /^(?:=|⇒|∴|[A-Za-zΔ∠])/.test(t) && !t.includes("When ")) {
      if (t.length < 85 && (t.includes("=") || p.html.includes("math-frac") || p.html.includes("math-sqrt"))) {
        return { id: makeId("frm"), type: "formula", html: p.html };
      }
    }

    return { id: makeId("p"), type: "paragraph", html: p.html };
  }

  // Re-detect short bold/chapter-labeled paragraphs inside already-loaded chapters
  function reDetectHeadingsInChapters(chapters) {
    let promoted = 0;
    for (const ch of chapters) {
      const next = [];
      for (const b of ch.blocks) {
        if (b.type === "paragraph") {
          const txt = stripTags(b.html || "").trim();
          const inl = txt.match(INLINE_NUM_HEAD_RE);
          if (inl && inl[1].length <= 60) {
            next.push({ id: makeId("h"), type: "heading", level: CHAPTER_KW_RE.test(inl[1]) ? 1 : 2, text: inl[1].trim(), html: escapeHtml(inl[1].trim()) });
            next.push({ id: makeId("p"), type: "paragraph", html: (b.html || "").replace(/^[\s\S]*?:\s*/, "").trim() });
            promoted += 1;
            continue;
          }
          const isAllStrong = /^\s*<strong>[\s\S]+<\/strong>\s*$/i.test(b.html || "");
          if (txt.length >= 2 && txt.length <= 75 && !/[.?!।]$/.test(txt) && !CALLOUT_START_RE.test(txt) && !/[=⇒∴]/.test(txt)) {
            if (CHAPTER_KW_RE.test(txt)) {
              next.push({ id: b.id, type: "heading", level: 1, text: txt.replace(/:+$/, "").trim(), html: escapeHtml(txt.replace(/:+$/, "").trim()) });
              promoted += 1;
              continue;
            }
            if (TOPIC_KW_RE.test(txt) || (isAllStrong && (txt.endsWith(":") || /^\d+\.\s+/.test(txt)))) {
              next.push({ id: b.id, type: "heading", level: 2, text: txt.replace(/:+$/, "").trim(), html: escapeHtml(txt.replace(/:+$/, "").trim()) });
              promoted += 1;
              continue;
            }
          }
        }
        next.push(b);
      }
      ch.blocks = next;
    }
    return promoted;
  }

  function blockPlainText(b) {
    if (!b) return "";
    if (b.type === "heading") return b.text || stripTags(b.html);
    if (b.type === "paragraph" || b.type === "callout" || b.type === "formula") {
      return (b.tag ? b.tag + " " : "") + stripTags(b.html);
    }
    if (b.type === "list") return (b.items || []).map(stripTags).join(" ");
    if (b.type === "table") {
      return (b.rows || []).map((r) => r.map((c) => stripTags(c.html)).join(" ")).join(" ");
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
              issues.push({ chapterId: ch.id, blockId: b.id, found: b.text, wrong, right });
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
    splitBlocksIntoChapters,
    splitExistingChapter,
    reDetectHeadingsInChapters,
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
