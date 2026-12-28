# VN Post Volumetric Weight (`vn-post-size`)

[Open the app](https://peterkuo.github.io/vn-post-size/)

**Public Directory**: https://peterkuo.github.io/webApps/

A 100% client-side, offline-capable volumetric weight and oversized parcel limit calculator for Vietnam domestic shipping (`VN` region only). Compares volumetric weight (`L × W × H ÷ 6000` default, plus `÷5000` and `÷4000` presets) against actual scale weight and checks carrier size/weight limits for **VNPost / EMS**, **Viettel Post**, and **GHTK**.

> **Disclaimer**: For local estimation reference only — not official carrier billing, tax, or legal advice. Rules reflect 2025–2026 published domestic guidelines for VNPost, Viettel Post, and GHTK; final charges depend on hub re-measurement, service tier, and rounding steps.

## Features

- **Chargeable Weight & Surcharge Detection**: Enter length, width, height (`cm`) and actual weight (`kg`) to see chargeable weight (`max(actual, volumetric)`) and extra kg billed due to box volume.
- **Vietnam Carrier Limit Checker**: Switch between **VNPost / EMS** (max `150 cm`, `L+2(W+H) ≤ 300 cm`, `30 kg`), **Viettel Post** (`L+W+H < 100 cm` standard vs bulky, `÷6000` air / `÷4000–5000` road), and **GHTK** (`≤100 cm / ≤20 kg` Express vs BBS bulky tier).
- **Packing Height Tip & SVG Proportion Radar**: Pure inline SVG wireframe box + limit bars plus maximum safe height (`H ≤ ... cm`) to avoid volumetric surcharges.
- **100% Local & Offline**: Preferences and parcel inputs stay in browser `localStorage` on your device. Zero runtime CDN dependencies.
- **Languages**: Supports Vietnamese (`vi`) and English (`en`) UI (`VN` region-locked Beta).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/vn-post-size/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input, and actions. Local previews, offline launches, and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it.

With the page focused, use `Ctrl+S`, `⌘S`, or **? → Download offline HTML** to save a standalone single-file copy (`offline.html`) that works offline without a server.

For iPhone and iPad, use Safari's Share menu and **Add to Home Screen**. For Android phones and tablets, open Chrome's menu and choose **Install** or **Add to Home screen**.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root:

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they'll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
