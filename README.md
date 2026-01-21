A simple HTML/JS/CSS starter template.

## Dynamic image endpoint (Cloudflare Pages Functions)

Deploy with Cloudflare Pages and use `/image` to fetch a rendered SVG for iOS Shortcuts.
If Shortcuts cannot import SVGs directly, use `/image-png` for a PNG render (uses an external rasterization service).

Example (fit=contain keeps the full image visible, fit=cover fills the screen):

```
https://<your-domain>/image?width=1179&height=2556&fit=contain
```

PNG example:

```
https://<your-domain>/image-png?width=1179&height=2556&fit=contain
```