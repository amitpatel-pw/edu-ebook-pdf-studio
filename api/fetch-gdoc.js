// Zero-dependency Vercel Serverless Function
// Fetches a public Google Doc as .docx so the browser can parse it without CORS errors.
// Route: /api/fetch-gdoc?url=<google-doc-url>  OR  /api/fetch-gdoc?id=<doc-id>

const ALLOWED_ID_RE = /^[a-zA-Z0-9_-]{15,120}$/;

function extractDocId(raw) {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (ALLOWED_ID_RE.test(trimmed)) return trimmed;
  const match = trimmed.match(/\/document\/(?:u\/\d+\/)?d\/([a-zA-Z0-9_-]{15,120})/);
  if (match) return match[1];
  const idParam = trimmed.match(/[?&]id=([a-zA-Z0-9_-]{15,120})/);
  if (idParam) return idParam[1];
  return null;
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed. Use GET." });
  }

  const rawInput = (req.query && (req.query.url || req.query.id)) || "";
  const docId = extractDocId(rawInput);

  if (!docId) {
    return res.status(400).json({
      error: "Invalid Google Docs URL or ID. Paste a link like https://docs.google.com/document/d/YOUR_ID/edit"
    });
  }

  const exportUrl = `https://docs.google.com/document/d/${docId}/export?format=docx`;

  try {
    const response = await fetch(exportUrl, {
      method: "GET",
      redirect: "follow",
      headers: {
        "User-Agent": "EduEbookPDFStudio/1.0"
      }
    });

    if (!response.ok) {
      return res.status(response.status === 404 ? 404 : 403).json({
        error: `Google Docs returned HTTP ${response.status}. Make sure the document sharing is set to "Anyone with the link → Viewer".`,
        directDownloadUrl: exportUrl
      });
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    // If Google returns HTML (login page / access denied), notify cleanly.
    if (contentType.includes("text/html")) {
      return res.status(403).json({
        error: 'This Google Doc is private or restricted. Set Share → General Access → "Anyone with the link (Viewer)" and retry.',
        directDownloadUrl: exportUrl
      });
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Quick ZIP signature check ("PK")
    if (buffer.length < 4 || buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
      return res.status(422).json({
        error: "Received response is not a valid .docx archive. Check sharing settings or download manually.",
        directDownloadUrl: exportUrl
      });
    }

    // Vercel serverless response bodies have a payload size limit (~4.5 MB on standard plans).
    // Guard early with a clean JSON error and direct download link so heavy image docs can be dropped locally.
    if (buffer.length > 4 * 1024 * 1024) {
      const mb = (buffer.length / (1024 * 1024)).toFixed(1);
      return res.status(413).json({
        error: `Document is ${mb} MB (too large for serverless proxy response). Download it as .docx using the link below and drag-and-drop directly in the browser.`,
        directDownloadUrl: exportUrl
      });
    }

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader("Content-Disposition", `attachment; filename="gdoc-${docId}.docx"`);
    res.setHeader("X-Doc-Id", docId);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(buffer);
  } catch (err) {
    return res.status(502).json({
      error: "Failed to fetch Google Doc: " + (err && err.message ? err.message : "Unknown error"),
      directDownloadUrl: exportUrl
    });
  }
};
