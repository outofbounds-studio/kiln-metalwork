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

The hero still shows until `data-vimeo-video-id` on `.vimeo-bg` is a Vimeo number. `kiln.js` then loads the Vimeo player. No extra script tag is needed.
