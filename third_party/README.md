# Font attribution sources

`FONT-NOTICES.json` preserves copyright, author, license and license URL records for the eight retained SDK font families and Trazo Sans. `font-source-notices/` preserves available upstream descriptors from Excalidraw v0.18.1, including the full SIL OFL text in Excalifont.txt and full MIT text in ComicShanns.txt. Assistant's notices are embedded in FONT-NOTICES.json; its upstream directory does not contain index.ts.

Sources: https://github.com/excalidraw/excalidraw/tree/v0.18.1/packages/excalidraw/fonts

The legacy Liberation font distributed by the SDK is excluded from the built application and replaced with `liberation-sans/TrazoSans-Regular.woff2`. This is an OFL 1.1 derivative of official Liberation Sans 2.1.5. Its internal family and PostScript names were changed to Trazo Sans to avoid the upstream Reserved Font Name. Copyright, trademark notices, author records and license records are preserved. Glyph mapping and horizontal metrics are verified against the original TTF. The SDK's CSS FontFace alias is only an application routing detail.

The `liberation-sans/` directory includes the original unmodified TTF, the generated WOFF2, LICENSE.txt, AUTHORS.txt and a provenance record. Regenerate with `scripts/prepare-sans-font.py` using fonttools 4.69.1 and brotli 1.2.1. The normal application build copies the checked-in WOFF2 and does not require Python.

Upstream: https://github.com/liberationfonts/liberation-fonts/releases/tag/2.1.5

Only this fallback font is replaced. The other SDK font families remain unchanged and retain their own terms.
