# EduBook PDF Studio (v7 — Image / Logo Watermark Option)

A **zero-build, zero-dependency** educational e-book PDF generator for `.docx` files and public Google Docs links, built for GitHub + Vercel.

## What's New in v7
- **Image / Logo Watermark (`Smart → Watermark (Text or Image)`):**
  - Switch between **`Text`** and **`Image / Logo`** watermarks anytime.
  - Drag & drop or click to upload **PNG (transparent recommended), JPG, WebP, or SVG** logo watermark with live preview thumbnail and 1-click remove.
  - **Image Width** slider (`15%–100%`), **Opacity** slider (`0.02–0.60`), **Angle** slider (`-90°` to `90°`) with **`0° Straight`** and **`-32° Diagonal`** quick buttons.
  - **Position** (`Center`, `Top Left`, `Top Right`, `Bottom Left`, `Bottom Right`) for single watermarks.
  - **Layout Pattern:** **`Single`** or **`Tiled Grid`** (repeated watermark across the full page, works for both Image & Text).
  - **Layer:** **`Behind Content`** or **`Over Tables (Blend)`** (`mix-blend-mode: multiply`, so logos remain faintly visible even across zebra-striped vocabulary/polity tables).

## Update on GitHub + Vercel
1. Unzip `edu-ebook-pdf-studio-v7.zip`.
2. Replace `index.html`, `app.js`, `paginator.js`, `styles.css`, `package.json`, and `README.md` in your GitHub repo root (or upload all files inside `edu-ebook-pdf-studio-v7/`).
3. Vercel automatically redeploys with zero build commands and zero npm errors.
