# Coat of arms background treatment (M4)

The header renders a low-opacity coat-of-arms watermark (`CoatOfArmsWatermark.vue`).

**The official artwork is not bundled.** The Kenyan coat of arms is a state symbol; the platform must use an approved, accurately
reproduced file and observe any usage rules. Until the product owner supplies it, a neutral **placeholder shield outline** is drawn.

To enable the official asset: place the approved SVG at `frontend/public/branding/coat-of-arms.svg`. No code change is needed;
the component loads it automatically and falls back to the placeholder if it is absent.

Decision needed from the product owner: source/licence of the approved asset.
