# kiln-metalwork

Hosted assets for the Kiln Webflow site, same pattern as [condition-gym](https://github.com/outofbounds-studio/condition-gym).

## Webflow

### Head

```html
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<link rel="preconnect" href="https://outofbounds-studio.github.io">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/lenis@1.2.3/dist/lenis.css">
<link rel="stylesheet" href="https://outofbounds-studio.github.io/kiln-metalwork/kiln.css">
```

### Footer

`ScrollTrigger`, `SplitText`, `Observer` and `CustomEase` load after `gsap.min.js` and before `kiln.js`.

```html
<script defer src="https://cdn.jsdelivr.net/npm/lenis@1.2.3/dist/lenis.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/SplitText.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/Observer.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/CustomEase.min.js"></script>
<script defer src="https://outofbounds-studio.github.io/kiln-metalwork/kiln.js"></script>
```

Layout, type sizes, and colour live on Designer classes. `kiln.css` keeps the two font stand-ins, the [Osmo scaling system](https://www.osmo.supply/resource/scaling-system), the [Osmo Vimeo background](https://www.osmo.supply/resource/vimeo-background-video) (basic, no play or pause), the [Osmo button 070](https://www.osmo.supply/button-pack/button-070) corners, the [Osmo shutter scroll transition](https://www.osmo.supply/resource/shutter-scroll-transition) behaviour, and the [Osmo liquid glass carousel](https://www.osmo.supply/resource/liquid-glass-carousel) behaviour. The fill stays full size. An 8px corner mark sits 4px inside each corner, fully on the fill, and steps 2px further inward on hover. The left rail stops above the buttons so its bottom tick does not sit under them.

The hero still shows until `data-vimeo-video-id` on `.vimeo-bg` is a Vimeo number. `kiln.js` then loads the Vimeo player. Smooth scroll is the [Osmo Lenis setup](https://www.osmo.supply/resource/lenis-smooth-scroll-setup), paired with ScrollTrigger. GSAP lag smoothing is restored to the default 500 ms threshold and 33 ms step, because a hitch remained while the glass canvas was drawing. The orange copy in What Kiln is uses [Osmo gradient wave text](https://www.osmo.supply/resource/gradient-wave-text-on-scroll). The paragraph in the corner brackets writes itself in with the same character scramble as the nav links on [Aino Sandisk](https://aino.agency/work/sandisk). The copy stays in the HTML. Reduced motion shows the finished paragraph and brackets. Navbar links and button labels use that same hover scramble: the character under the pointer, and its neighbours, scramble and settle back to the real word. The labels stay in the HTML. Reduced motion leaves those labels still. Headings use `em` so they follow the scale. Nav, buttons, and body copy stay in px.

The remaining home sections follow Osmo as closely as Present allows. MSC work uses the [3D cards tornado](https://www.osmo.supply/resource/3d-cards-tornado), with images from the MSC work CMS collection. How we work uses the [tab system with autoplay](https://www.osmo.supply/resource/tab-system-with-autoplay-option). Materials, finishes and standards uses the [depth tiles infinite loop](https://www.osmo.supply/resource/depth-tiles-infinite-loop), with images and copy from the Specification CMS collection. Who we work with draws each line from 0 to full width, staggered. FAQs use the [accordion CSS animation](https://www.osmo.supply/resource/accordion-css-animation), with answers in the HTML. Start a project uses [live form validation advanced](https://www.osmo.supply/resource/live-form-validation-advanced), and the form card wipes open like the contact form on auar.io. The closing banner parallaxes the image and the text, and the footer reveals on scroll. The footer wordmark is the orange Kiln logo. Footer links, service enquire links, the form submit label, and the orange Metal Staircase Co. text use the same hover scramble as the navbar. Navbar links and buttons keep their width while the label scrambles.

The home carousel is the Osmo liquid glass resource. Slides come from the Projects CMS collection: name, image, and caption. The script imports Three.js from the same path, but only after the hero has painted and the carousel is approaching. The canvas builds each plate from the Collection List image already on the page when that photo can be read. If the photo was loaded without CORS, the script still fetches it for WebGL. Webflow cannot set `crossorigin` on the bound Collection List image, and a head script cannot mark the first photo before that first request starts, so the live photos stay as they are and the second fetch remains. The canvas loop pauses when the carousel leaves the viewport, and the lens pass is skipped once the carousel is idle, snapped, and the pointer is away. Canvas bounds are cached and refreshed on scroll, resize, and pointer events, so heat does not read layout every frame. The lens keeps 16 samples while frames stay on time, and drops to 8 only when the machine cannot hold frame time. The frosted plate stays in the live shader, because baking it changed the look. Panel height follows the Present images, 320px in a 650px section. The glass constants stay as Osmo wrote them, except the edge ripple is eased from 0.3 to 0.22 so the bend at the screen edge is slightly milder. Once the canvas takes over, the Collection List wrapper ignores pointer events so drag and wheel reach the canvas. Each slide is a frosted steel plate: the photo stays softly blurred, tinted with the dark base, with a faint grain. The hovered plate heats from beneath: a thin Kiln orange rim is brightest at the pointer and fades with distance. The About scramble still writes the paragraph, and the corner marks are measured once per animation frame after the character writes.
