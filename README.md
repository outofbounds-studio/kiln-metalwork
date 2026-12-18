# kiln-metalwork

Hosted assets for the Kiln Webflow site, same pattern as [condition-gym](https://github.com/outofbounds-studio/condition-gym).

## Webflow

### Head

```html
<link rel="stylesheet" href="https://outofbounds-studio.github.io/kiln-metalwork/kiln.css">
```

### Footer

```html
<script src="https://outofbounds-studio.github.io/kiln-metalwork/kiln.js"></script>
```

Layout, type sizes, and colour live on Designer classes. `kiln.css` keeps the two font stand-ins, the [Osmo scaling system](https://www.osmo.supply/resource/scaling-system), the [Osmo Vimeo background](https://www.osmo.supply/resource/vimeo-background-video) (basic, no play or pause), and the [Osmo button 070](https://www.osmo.supply/button-pack/button-070) corners. The fill stays full size. An 8px corner mark sits 4px inside each corner, fully on the fill, and steps 2px further inward on hover. The left rail stops above the buttons so its bottom tick does not sit under them.

The hero still shows until `data-vimeo-video-id` on `.vimeo-bg` is a Vimeo number. `kiln.js` then loads the Vimeo player. No extra script tag is needed. Headings use `em` so they follow the scale. Nav, buttons, and body copy stay in px.
