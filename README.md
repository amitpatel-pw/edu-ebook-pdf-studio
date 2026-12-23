# EduBook PDF Studio (v5 — Bold Chapter Plates & Dark Table Lines)

A **zero-build, zero-dependency** educational e-book PDF generator for `.docx` files and public Google Docs links, built for GitHub + Vercel.

## What's New in v5
- **Bold, Bigger, Centered Chapter & Section Color Plates:**
  - Both **H1 (Chapters)** and **H2 (Sections / Topics like Synonyms, Antonyms, Geometry topics)** now default to full-width, bold, larger, centered color plates with crisp white text (`Gradient Plate` default).
  - Centered **`CHAPTER N`** pill badge inside the H1 plate (toggleable).
  - Full customization under **Style → Chapter & Heading Plates**: Plate Style (`Gradient Plate`, `Solid Color Plate`, `Soft Tint + Border`, `Underline Classic`), Alignment (`Center` / `Left` / `Right`), `H1 Size`, `H2 Size`, and custom Plate Start/End/Text colors.
  - Pure 1×1 banner-table `.docx` files (e.g., `English Vocabulary.docx`) auto-promote their banners to **H1 chapters** so every chapter gets its own badge and clean page break.
- **Topic Page Break Control (`Smart` tab):** Optional **"Start each topic (H2) on a new page"** toggle.
- **Dark, Crisp Table Lines (`Style → Tables & Images`):**
  - Darker default borders (`#475569`, `0.9pt`) and clearer zebra tint (`#eaf0f8`).
  - New **Extra Dark Outer Grid** border style.
  - 1-click **Quick Line Darkness** presets: `Light` / `Medium` / `Dark` / `Black`.
  - Custom **Line Color** picker, **Line Width** slider (`0.4pt`–`2.2pt`), and **"Dark dividers inside table header too"** toggle.

## Deploy / Update on GitHub + Vercel
1. Unzip `edu-ebook-pdf-studio-v5.zip`.
2. Replace `styles.css`, `index.html`, `app.js`, `paginator.js`, `docx-parser.js`, `package.json`, and `README.md` in your GitHub repo root (or upload all files inside `edu-ebook-pdf-studio-v5/`).
3. Vercel automatically redeploys with zero build commands and zero npm errors!
