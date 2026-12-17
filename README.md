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

Layout, type sizes, and colour live on Designer classes. `kiln.css` keeps the two font stand-ins, the [Osmo scaling system](https://www.osmo.supply/resource/scaling-system), and the [Osmo Vimeo background](https://www.osmo.supply/resource/vimeo-background-video) (basic, no play or pause).

The hero still shows until `data-vimeo-video-id` on `.vimeo-bg` is a Vimeo number. `kiln.js` then loads the Vimeo player. No extra script tag is needed. Headings use `em` so they follow the scale. Nav, buttons, and body copy stay in px.
