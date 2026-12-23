# EduBook PDF Studio (v6 — Direct Full Cover Image Option)

A **zero-build, zero-dependency** educational e-book PDF generator for `.docx` files and public Google Docs links, built for GitHub + Vercel.

## What's New in v6
- **Direct Full Cover Image Only (No Text / Overlay):**
  - New **Cover Layout** option: **`Direct Full Image Only (No Text)`** — renders your uploaded JPG, PNG, or WebP image directly as Page 1 using a sharp native `<img>` tag (zero title text, zero badges, zero dark gradient overlay).
  - **Click or Drop Cover Image** zone + 1-click **`Direct Full Image`** button + thumbnail preview + **`Use as Full Image Only`** switch if you had uploaded a background behind text.
  - **Image Fit Mode:** `Fit Full (No Crop)`, `Fill Page (Edge-to-Edge)`, or `Stretch Exact`, plus **Edge Fill Color** picker.
- **Full-Bleed Cover Padding Bug Fix (`styles.css`):** Fixed CSS specificity where `.ebook-page.no-footer .ebook-page-body` added bottom padding to the cover page when footer was hidden on Page 1.

## Update on GitHub + Vercel
1. Unzip `edu-ebook-pdf-studio-v6.zip`.
2. Replace `index.html`, `app.js`, `paginator.js`, `styles.css`, `package.json`, and `README.md` in your GitHub repo root (or upload all files inside `edu-ebook-pdf-studio-v6/`).
3. Vercel automatically redeploys with zero build commands and zero npm errors.
