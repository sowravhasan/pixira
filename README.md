# Pixira

[Open Pixira](https://pixira.pages.dev/) · Built by [Sowrav Hasan](https://sowravhasan.pages.dev/)

Pixira is a free collection of browser-based image and document tools. You can compress a photo to fit an upload limit, convert a folder of images to WebP, or remove the background from a product shot. The processing happens in your browser, so your original images stay on your device.

## What you can do with Pixira

| Task | How Pixira helps |
| --- | --- |
| Submit a photo to an online form | Set a target size in KB, compare the preview with the original, and check the final size before submitting. If the target is too tight, reduce the dimensions and try again. |
| Make a website lighter | Resize photos to their display dimensions and export them as WebP or AVIF. Smaller files reduce the data visitors download, which can help pages load faster on slower connections. |
| Prepare a product catalog | Remove a busy background and save a transparent PNG. Reuse the same cutout on a storefront, a flyer, or a social post. |
| Process a folder of images | Convert up to 50 files at a time, with a limit of 50 MB per file. Download the results together as a ZIP instead of saving each file individually. |
| Improve a small image | Upscale by 2× or 3× and adjust sharpness, brightness, contrast, and saturation. Upscaling changes the dimensions, but it cannot recover missing detail. |
| Prepare documents | Combine photos of several pages into one PDF for submission, or convert a PDF to an editable Word document. Check the formatting before sharing. |

## Choosing an output format

- **JPG** works well for photos. Choose a background color when converting a transparent image.
- **PNG** preserves transparency and is useful for logos, screenshots, and cutouts. Lossless output can be larger than the original.
- **WebP and AVIF** are useful for web images. AVIF export depends on browser support.
- **ICO** creates favicons. **BMP** and **GIF** are also available. GIF output is a single frame, and SVG export embeds the raster image without tracing it into vector paths.

Pixira can also open HEIC photos locally using `heic2any`. For PDF files, use the separate document tools.

## Developer note

Pixira is a static Next.js app hosted on Cloudflare Pages. It uses the browser’s Canvas API for image processing and ONNX Runtime Web for local background removal.

Run `npm ci` followed by `npm run dev` to start locally. For deployment, `npm run build` generates the static site in `out/`.

**Third-party credits** · [U²-Net](https://github.com/xuebinqin/U-2-Net) by Xuebin Qin and collaborators (Apache-2.0), with the small model exported via [rembg](https://github.com/danielgatis/rembg). [ONNX Runtime Web](https://github.com/microsoft/onnxruntime) by Microsoft (MIT).

## Creator

I’m **Sowrav Hasan**, an AI automation and web developer. I built Pixira so people could prepare images for everyday use without sending personal photos or client work to a conversion server.

[Visit my portfolio](https://sowravhasan.pages.dev/) · [GitHub](https://github.com/sowravhasan)
