# EduBook PDF Studio (GitHub + Vercel Edition — v2)

A **zero-build, zero-dependency** educational e-book PDF generator for `.docx` files and public Google Docs links — tailored for competitive exam notes (Polity, Reasoning, Bilingual English–Hindi Vocabulary, and Geometry/Math with diagrams & OMML equations).

## What's Fixed in v2
- **Zero-Config Vercel Deploy:** Removed the dummy `build` script from `package.json` and explicitly set `"buildCommand": ""` and `"outputDirectory": "."` in `vercel.json` so Vercel never throws *"No Output Directory named 'public' found"*.
- **Full `mc:AlternateContent` Image Extraction:** Fixes grouped/anchored Word diagrams wrapped in `<mc:AlternateContent><mc:Choice>` (e.g., `Counting of figures.docx`) without duplicating fallback VML graphics.
- **Namespace-Safe OMML Math Parsing:** Reads `<m:d>` delimiter and `<m:nary>` attributes via XML namespace lookup for clean fractions, roots, superscripts, and subscripts.
- **Large-Doc Proxy Guard (`/api/fetch-gdoc`):** Detects oversized Google Docs exports (> 4 MB, e.g., image-heavy chapters like `Geometry (English).docx`) early with a clean JSON error and 1-click direct `.docx` download link so you can drop them directly in the browser (no server size limit).

## Deploy via GitHub + Vercel (Step-by-Step)
1. **Unzip** `edu-ebook-pdf-studio-v2.zip`.
2. **Create a new GitHub repo** (e.g., `edu-ebook-pdf-studio`).
3. **Upload the files *inside* `edu-ebook-pdf-studio/` directly into the repo root** (NOT the outer folder wrapper), so `index.html`, `vercel.json`, `package.json`, and `api/fetch-gdoc.js` sit at the top level.
   *(If you push the outer folder itself, set **Root Directory** to `edu-ebook-pdf-studio` in Vercel Project Settings.)*
4. Go to **vercel.com → Add New → Project** → Import your GitHub repo.
5. Check settings:
   - **Framework Preset:** `Other`
   - **Root Directory:** `./` (or `edu-ebook-pdf-studio` if you uploaded the wrapper folder)
   - **Build Command:** empty (handled automatically by `vercel.json`)
   - **Output Directory:** `.` (handled automatically by `vercel.json`)
   - **Environment Variables:** None required!
6. Click **Deploy**. Both the frontend app and `/api/fetch-gdoc` serverless endpoint go live automatically.

## Using Google Docs Links on Vercel
- Set Google Doc sharing to **Anyone with the link → Viewer**.
- Leave the **Proxy URL** box **blank** on your Vercel domain (the app auto-calls `/api/fetch-gdoc`).
- For very heavy image-rich chapters (over ~4 MB), use the **1-click direct `.docx` download link** shown on error and drag-and-drop the file locally — client-side parsing handles 16+ MB `.docx` files directly in the browser.

## Exporting Clickable PDFs
1. Click **Export PDF** in the top bar.
2. **Destination:** Save as PDF
3. **Margins:** **None**
4. **Options:** Check **Background graphics**, uncheck browser **Headers and footers**.
