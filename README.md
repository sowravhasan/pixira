# Pixira — convert, compress and enhance images

Convert, compress/optimise and enhance images entirely in the browser.
No image uploads, no database, no server conversion cost.

## Features

### Compress / optimise
- Auto WebP, WebP, JPG, PNG lossless, or AVIF output
- Visual quality presets: High quality, Balanced, Smallest
- Optional target size in KB with quality search for lossy formats
- Optional maximum dimension, metadata removal through canvas re-encoding
- Before/after comparison and percentage saved
- Honest limit: smart compression is visually high quality; mathematically lossless
  reduction is limited and PNG mode is usually larger

### Enhance
- Separate enhancement tool with 1x, 2x or 3x upscale, capped at 6000px
- Sharpness, contrast, colour saturation and brightness controls
- Natural and Vivid presets, PNG/WebP/JPG/AVIF output
- Improves perceived clarity; does not invent real detail absent from the original

### Convert

- Drag-and-drop or file picker, up to 50 images, 50 MB each
- Input: PNG, JPG, WebP, GIF, BMP, SVG, AVIF, ICO where the browser can decode it
- Output: PNG, JPG, WebP, single-frame GIF, ICO, BMP, AVIF if browser supports encoding,
  SVG wrapper containing the raster image
- Batch conversion and ZIP download
- Quality control for JPG/WebP/AVIF
- Optional resize with aspect-ratio lock
- Background colour for transparent images converted to JPG/GIF/BMP
- ICO sizes 16, 24, 32, 48, 64, 128, 256 px
- Preview, dimensions, original/output sizes, per-file errors
- Private by design: files stay on the user's device

## Known format limits

- Animated GIF output is not produced; GIF output is single-frame.
- Animated GIF input converts the first visible frame in this browser version.
- SVG output is a raster image wrapped in SVG, not vector tracing.
- HEIC input is supported via heic2any, decoded in-browser. TIFF, RAW and PDF are not supported in this version.
- AVIF encoding depends on the visitor's browser; the app shows a clear error if unsupported.

## Run locally

```bash
npm install
npm run dev
```

## Build static site

```bash
npm run build
```

Static output is generated in `out/`.

## Host free on Cloudflare Pages with a free subdomain

You need your own free Cloudflare account. Do not share your password.

1. Create a free Cloudflare account and verify your email.
2. In Cloudflare dashboard, open **Workers & Pages**.
3. Choose **Create application → Pages → Upload assets** for direct upload, or connect a
   GitHub repository for automatic deploys.
4. Project name becomes the free subdomain. Try a clear name first, for example:
   - `convert-image` → `https://convert-image.pages.dev`
   - `image-converter-tool` → `https://image-converter-tool.pages.dev`
   - `sowrav-image-converter` → `https://sowrav-image-converter.pages.dev`
   Availability is only confirmed when Cloudflare accepts the project name.
5. If connecting GitHub:
   - Framework preset: Next.js, or None with the settings below
   - Build command: `npm run build`
   - Build output directory: `out`
   - Root directory: the folder containing `package.json`
6. Deploy, open the `*.pages.dev` address, and test PNG→WebP, JPG→PNG, PNG→ICO,
   batch ZIP download, and a transparent PNG→JPG conversion.
7. Later, attach a paid custom domain to the same Pages project and redirect the
   `pages.dev` address. No rebuild is needed.

## Alternative free hosts

- Netlify: free subdomain `*.netlify.app`, build command `npm run build`, publish `out`.
- Vercel: free subdomain `*.vercel.app`, import the GitHub repository.
- GitHub Pages: free subdomain `username.github.io/repository`, deploy the `out` folder.

Cloudflare Pages is recommended here because static bandwidth is generous on the free plan
and the same project can later take a custom domain.


Live project: Pixira (`pixira.pages.dev`). The old pixora-image-studio Pages project should serve a 301 `_redirects` to pixira.pages.dev.
Built by Sowrav Hasan — https://sowravhasan.pages.dev


## Background remover licenses
- U²-Net small (u2netp.onnx) model: Apache-2.0, by Xuebin Qin et al. (xuebinqin/U-2-Net), ONNX export via rembg. Commercial use permitted.
- onnxruntime-web 1.31.1: MIT, Microsoft.
