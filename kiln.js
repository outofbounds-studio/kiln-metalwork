/* Kiln site script, linked from Webflow custom code.
   Hero film follows the Osmo Vimeo background: https://www.osmo.supply/resource/vimeo-background-video
   Leave data-vimeo-video-id empty and the still stays. A numeric id loads the player. */

(function () {
  var PLAYER_SRC = "https://player.vimeo.com/api/player.js";

  function videoId(element) {
    var id = (element.getAttribute("data-vimeo-video-id") || "").trim();
    return /^[0-9]+$/.test(id) ? id : "";
  }

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function loadPlayer(callback) {
    if (window.Vimeo && window.Vimeo.Player) {
      callback();
      return;
    }

    var existing = document.querySelector('script[src="' + PLAYER_SRC + '"]');
    if (existing) {
      if (window.Vimeo && window.Vimeo.Player) callback();
      else existing.addEventListener("load", callback);
      return;
    }

    var script = document.createElement("script");
    script.src = PLAYER_SRC;
    script.onload = callback;
    document.head.appendChild(script);
  }

  function initPlayer(element, index) {
    var id = videoId(element);
    var iframe = element.querySelector("iframe");
    if (!id || !iframe || !window.Vimeo) return;

    iframe.src = "https://player.vimeo.com/video/" + id + "?api=1&background=1&autoplay=1&loop=1&muted=1";
    element.id = "vimeo-bg-basic-index-" + index;

    var player = new window.Vimeo.Player(element.id);
    var videoAspectRatio;

    player.setVolume(0);

    player.on("bufferend", function () {
      element.setAttribute("data-vimeo-activated", "true");
      element.setAttribute("data-vimeo-loaded", "true");
    });

    function sizeToVideo(width, height) {
      videoAspectRatio = height / width;
      var before = element.querySelector(".vimeo-bg__before");
      if (before) before.style.paddingTop = (videoAspectRatio * 100) + "%";
      fit();
    }

    if (element.getAttribute("data-vimeo-update-size") === "true") {
      player.getVideoWidth().then(function (width) {
        player.getVideoHeight().then(function (height) {
          sizeToVideo(width, height);
        });
      });
    }

    function fit() {
      var wrapper = element.querySelector(".vimeo-bg__iframe-wrapper");
      if (!wrapper || !videoAspectRatio || !element.offsetWidth) return;

      var containerRatio = (element.offsetHeight / element.offsetWidth) * 100;
      var videoRatio = videoAspectRatio * 100;

      if (containerRatio > videoRatio) {
        wrapper.style.width = ((containerRatio / videoRatio) * 100) + "%";
      } else {
        wrapper.style.width = "";
      }
    }

    fit();
    window.addEventListener("resize", fit);
  }

  function init() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var players = Array.prototype.filter.call(
      document.querySelectorAll("[data-vimeo-bg-init]"),
      videoId
    );

    if (!players.length) return;

    loadPlayer(function () {
      players.forEach(initPlayer);
    });
  }

  ready(init);
})();

/* Lenis, paired with GSAP ScrollTrigger.
   https://www.osmo.supply/resource/lenis-smooth-scroll-setup */
const lenis = new Lenis();
lenis.on("scroll", ScrollTrigger.update);
gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
gsap.ticker.lagSmoothing(500, 33);

/* Shutter Scroll Transition.
   https://www.osmo.supply/resource/shutter-scroll-transition */
gsap.registerPlugin(ScrollTrigger);

function initShutterScrollTransition() {
  // Defaults. Edit these to change fallbacks if no data-attribute is added.
  const defaultRows = 6;
  const defaultMode = "cover";
  const defaultScrollStart = { cover: "bottom bottom", reveal: "top bottom" };
  const defaultScrollEnd = { cover: "bottom top", reveal: "top center" };
  const defaultScrub = 0.3;
  const defaultShutterDuration = 0.1;
  const defaultStaggerAmount = 0.01;

  const panelClass = "shutter-scroll-transition__panel";
  const rowClass = "shutter-scroll-transition__row";

  const breakpoints = {
    mobile: "(max-width: 478px)",
    landscape: "(max-width: 767px)",
    tablet: "(max-width: 991px)",
  };

  const instances = [];
  let mm = null;

  function getMode(wrapper) {
    return wrapper.dataset.mode === "reveal" ? "reveal" : defaultMode;
  }

  function getRows(wrapper) {
    const base = parseInt(wrapper.dataset.rows, 10) || defaultRows;

    if (window.matchMedia(breakpoints.mobile).matches) {
      return parseInt(wrapper.dataset.rowsMobile, 10) || base;
    }
    if (window.matchMedia(breakpoints.landscape).matches) {
      return parseInt(wrapper.dataset.rowsLandscape, 10) || base;
    }
    if (window.matchMedia(breakpoints.tablet).matches) {
      return parseInt(wrapper.dataset.rowsTablet, 10) || base;
    }
    return base;
  }

  function getScrollStart(wrapper, mode) {
    return wrapper.dataset.scrollStart || defaultScrollStart[mode];
  }

  function getScrollEnd(wrapper, mode) {
    return wrapper.dataset.scrollEnd || defaultScrollEnd[mode];
  }

  function createRow() {
    const row = document.createElement("div");
    row.classList.add(rowClass);
    row.setAttribute("data-shutter-scroll-row", "");
    return row;
  }

  function buildRows(wrapper, rows) {
    const panel = document.createElement("div");
    panel.classList.add(panelClass);
    panel.setAttribute("data-shutter-scroll-panel", "");

    const fragment = document.createDocumentFragment();
    for (let r = 0; r < rows; r++) {
      fragment.appendChild(createRow());
    }
    panel.appendChild(fragment);
    wrapper.appendChild(panel);

    return { panel };
  }

  function collectRows(panel) {
    return Array.from(panel.children);
  }

  function createAnimation(wrapper, rows, section, mode) {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: getScrollStart(wrapper, mode),
        end: getScrollEnd(wrapper, mode),
        scrub: defaultScrub,
        invalidateOnRefresh: true,
      },
    });

    const fromScale = mode === "cover" ? 0 : 1;
    const toScale = mode === "cover" ? 1 : 0;
    const origin = mode === "cover" ? "bottom center" : "top center";

    gsap.set(rows, {
      scaleY: fromScale,
      transformOrigin: origin,
    });

    tl.to(rows, {
      scaleY: toScale,
      duration: defaultShutterDuration,
      stagger: { each: defaultStaggerAmount, from: "end" },
      ease: "none",
    });

    return tl;
  }

  function setupInstance(wrapper) {
    const section = wrapper.closest("section") || wrapper.parentElement;
    const rows = getRows(wrapper);
    const mode = getMode(wrapper);

    const { panel } = buildRows(wrapper, rows);
    const rowList = collectRows(panel);
    const tl = createAnimation(wrapper, rowList, section, mode);

    return { wrapper, tl };
  }

  function destroyInstance(instance) {
    if (instance.tl) {
      instance.tl.scrollTrigger?.kill();
      instance.tl.kill();
    }
    const panel = instance.wrapper.querySelector("[data-shutter-scroll-panel]");
    if (panel) panel.remove();
  }

  function buildAll() {
    const wrappers = document.querySelectorAll("[data-shutter-scroll-transition]");
    wrappers.forEach((wrapper) => {
      instances.push(setupInstance(wrapper));
    });
    ScrollTrigger.refresh();
  }

  function destroyAll() {
    instances.forEach(destroyInstance);
    instances.length = 0;
  }

  const wrappers = document.querySelectorAll("[data-shutter-scroll-transition]");
  if (!wrappers.length) return;

  mm = gsap.matchMedia();

  mm.add(
    {
      isDesktop: "(min-width: 992px)",
      isTablet: "(min-width: 768px) and (max-width: 991px)",
      isLandscape: "(min-width: 479px) and (max-width: 767px)",
      isMobile: "(max-width: 478px)",
      reduceMotion: "(prefers-reduced-motion: reduce)",
    },
    (context) => {
      if (context.conditions.reduceMotion) return;

      buildAll();

      return () => {
        destroyAll();
      };
    }
  );
}

document.addEventListener("DOMContentLoaded", () => {
  initShutterScrollTransition();
});

/* Gradient Wave Text on Scroll.
   https://www.osmo.supply/resource/gradient-wave-text-on-scroll */
gsap.registerPlugin(ScrollTrigger, SplitText);

function initGradientWaveText() {
  document.querySelectorAll("[data-gradient-wave-text]").forEach((heading) => {
    const scrollStart = heading.getAttribute("data-gradient-wave-scroll-start") || "top 90%";
    const scrollEnd = heading.getAttribute("data-gradient-wave-scroll-end") || "center 40%";
    const startColor = heading.getAttribute("data-gradient-wave-color-start") || "rgba(255, 255, 255, 0.2)";
    const waveColor = heading.getAttribute("data-gradient-wave-color-wave") || "#F84131";
    const waveDuration = parseFloat(heading.getAttribute("data-gradient-wave-duration")) || 0.4;
    const scrubValue = parseFloat(heading.getAttribute("data-gradient-wave-scrub")) || 0.1;
    const endColor = getComputedStyle(heading).color;

    new SplitText(heading, {
      type: "words, chars",
      autoSplit: true,
      onSplit(self) {
        const chars = self.chars;
        const activeChars = new Set();
        const progress = { value: 0 };
        let isReady = false;

        const syncChars = () => {
          const activeCount = Math.round(progress.value * chars.length);

          chars.forEach((char, index) => {
            const isActive = index < activeCount;
            gsap.killTweensOf(char);
            gsap.set(char, { color: isActive ? endColor : startColor });
            if (isActive) activeChars.add(char);
            else activeChars.delete(char);
          });
        };

        const ctx = gsap.context(() => {
          gsap.set(chars, { color: startColor });

          gsap.to(progress, {
            value: 1,
            ease: "none",
            scrollTrigger: {
              trigger: heading,
              start: scrollStart,
              end: scrollEnd,
              scrub: scrubValue,
              onRefresh: () => {
                isReady = false;
                syncChars();
                requestAnimationFrame(() => {
                  isReady = true;
                });
              },
            },
            onUpdate: () => {
              if (!isReady) return;

              const activeCount = Math.round(progress.value * chars.length);
              chars.forEach((char, index) => {
                const isActive = index < activeCount;

                if (isActive && !activeChars.has(char)) {
                  activeChars.add(char);
                  gsap.killTweensOf(char);

                  gsap.timeline()
                    .to(char, {
                      color: waveColor,
                      duration: waveDuration * 0.3,
                      ease: "power2.out",
                    })
                    .to(char, {
                      color: endColor,
                      duration: waveDuration * 0.7,
                      ease: "power2.in",
                    });
                }

                if (!isActive && activeChars.has(char)) {
                  activeChars.delete(char);
                  gsap.killTweensOf(char);

                  gsap.to(char, {
                    color: startColor,
                    duration: waveDuration * 0.5,
                    ease: "none",
                  });
                }
              });
            },
          });
        }, heading);

        return ctx;
      },
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initGradientWaveText();
});

/* What Kiln is paragraph.
   Character scramble follows the Aino nav links:
   https://aino.agency/work/sandisk
   The copy stays in the HTML. Reduced motion leaves the final paragraph and brackets. */
(function () {
  var UPPER = "$MBNQØW@&R8GD6S9ÖOH#ÉE5UK0ÄÅA2XP34ZC%VIF17YTJL*";
  var LOWER = UPPER.toLowerCase().replace(/[0-9@&#$%()[\]{}|\\/?!;*^]/g, "");
  var DURATION = 1000;
  var TICK = 25;
  var STEP = 32;
  var OPENING = 4;

  function easeOutQuint(value) {
    return 1 + --value * value * value * value * value;
  }

  function lerp(from, to, amount) {
    return from * (1 - amount) + to * amount;
  }

  function scrambleChar(char, progress) {
    var lower = char === char.toLowerCase() && char !== char.toUpperCase();
    var alphabet = lower ? LOWER : UPPER;
    var index = alphabet.indexOf(lower ? char : char.toUpperCase());
    if (index < 0) return char;
    var eased = easeOutQuint(Math.min(progress, 1));
    var wave = 1 - 2 * Math.abs(eased - 0.5);
    var far = index < alphabet.length / 2 ? alphabet.length - 1 : 0;
    return alphabet[Math.floor(lerp(index, far, wave))];
  }

  function canScramble(char) {
    return !!(char.trim() && (UPPER.indexOf(char.toUpperCase()) >= 0 || LOWER.indexOf(char) >= 0));
  }

  function splitParagraph(paragraph) {
    var chars = [];
    var walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var node = walker.nextNode();
    while (node) {
      nodes.push(node);
      node = walker.nextNode();
    }
    nodes.forEach(function (textNode) {
      var parent = textNode.parentNode;
      var text = textNode.textContent;
      var fragment = document.createDocumentFragment();
      var word = null;
      for (var i = 0; i < text.length; i++) {
        var character = text.charAt(i);
        var span = document.createElement("span");
        span.className = "about-char is-pending";
        span.textContent = character;
        span.dataset.char = character;
        chars.push(span);
        if (character === " ") {
          word = null;
          fragment.appendChild(span);
        } else {
          if (!word) {
            word = document.createElement("span");
            word.className = "about-word";
            fragment.appendChild(word);
          }
          word.appendChild(span);
        }
      }
      parent.replaceChild(fragment, textNode);
    });
    return chars;
  }

  function placeCorners(link, chars) {
    var visible = [];
    for (var i = 0; i < chars.length; i++) {
      if (!chars[i].classList.contains("is-pending")) visible.push(chars[i]);
    }
    if (!visible.length) return;
    var linkRect = link.getBoundingClientRect();
    var style = window.getComputedStyle(link);
    var padTop = parseFloat(style.paddingTop) || 0;
    var padRight = parseFloat(style.paddingRight) || 0;
    var padBottom = parseFloat(style.paddingBottom) || 0;
    var padLeft = parseFloat(style.paddingLeft) || 0;
    var rects = new Array(visible.length);
    for (var r = 0; r < visible.length; r++) rects[r] = visible[r].getBoundingClientRect();
    var left = Infinity;
    var top = Infinity;
    var right = -Infinity;
    var bottom = -Infinity;
    for (var n = 0; n < rects.length; n++) {
      var rect = rects[n];
      if (!rect.width && !rect.height) continue;
      left = Math.min(left, rect.left);
      top = Math.min(top, rect.top);
      right = Math.max(right, rect.right);
      bottom = Math.max(bottom, rect.bottom);
    }
    if (!isFinite(left)) return;
    var frameLeft = left - linkRect.left - padLeft;
    var frameTop = top - linkRect.top - padTop;
    var frameRight = linkRect.right - right - padRight;
    var frameBottom = linkRect.bottom - bottom - padBottom;
    var corners = link.querySelectorAll(".about-corner");
    for (var c = 0; c < corners.length; c++) {
      corners[c].style.top = "auto";
      corners[c].style.right = "auto";
      corners[c].style.bottom = "auto";
      corners[c].style.left = "auto";
    }
    var tl = link.querySelector(".about-corner-tl");
    var tr = link.querySelector(".about-corner-tr");
    var bl = link.querySelector(".about-corner-bl");
    var br = link.querySelector(".about-corner-br");
    if (tl) {
      tl.style.top = frameTop + "px";
      tl.style.left = frameLeft + "px";
    }
    if (tr) {
      tr.style.top = frameTop + "px";
      tr.style.right = frameRight + "px";
    }
    if (bl) {
      bl.style.bottom = frameBottom + "px";
      bl.style.left = frameLeft + "px";
    }
    if (br) {
      br.style.bottom = frameBottom + "px";
      br.style.right = frameRight + "px";
    }
  }

  function visibleCharCount(chars) {
    var count = 0;
    for (var i = 0; i < chars.length; i++) {
      if (!chars[i].classList.contains("is-pending")) count += 1;
    }
    return count;
  }

  function clearCorners(link) {
    link.querySelectorAll(".about-corner").forEach(function (corner) {
      corner.style.top = "";
      corner.style.right = "";
      corner.style.bottom = "";
      corner.style.left = "";
    });
  }

  function restoreParagraph(paragraph, original) {
    paragraph.classList.remove("is-writing");
    paragraph.innerHTML = original;
  }

  function initAboutWrite() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var paragraph = document.querySelector("[data-kiln-write]") || document.querySelector(".about-support");
    var link = paragraph && paragraph.closest(".about-link");
    if (!paragraph || !link || paragraph.dataset.kilnWrite === "done") return;

    var original = paragraph.innerHTML;
    var started = false;

    function start() {
      if (started) return;
      started = true;
      paragraph.setAttribute("aria-label", paragraph.textContent.replace(/\s+/g, " ").trim());
      var chars = splitParagraph(paragraph);
      paragraph.classList.add("is-writing");
      var active = [];
      var next = 0;
      var opened = 0;
      var cornerFrame = 0;
      var cornerForce = false;
      var lastVisibleCount = -1;

      function scheduleCorners(force) {
        if (force) cornerForce = true;
        if (cornerFrame) return;
        cornerFrame = window.requestAnimationFrame(function () {
          cornerFrame = 0;
          var count = visibleCharCount(chars);
          if (!cornerForce && count === lastVisibleCount) return;
          cornerForce = false;
          lastVisibleCount = count;
          placeCorners(link, chars);
        });
      }

      function reveal(span) {
        span.classList.remove("is-pending");
        if (canScramble(span.dataset.char)) {
          active.push({ span: span, start: Date.now() });
        }
        scheduleCorners(false);
      }

      while (next < chars.length && opened < OPENING) {
        var opening = chars[next++];
        reveal(opening);
        if (opening.dataset.char.trim()) opened += 1;
      }

      var writer = window.setInterval(function () {
        if (next >= chars.length) {
          window.clearInterval(writer);
          return;
        }
        reveal(chars[next++]);
      }, STEP);

      var ticker = window.setInterval(function () {
        var now = Date.now();
        active = active.filter(function (item) {
          var progress = (now - item.start) / DURATION;
          if (progress >= 0.99) {
            item.span.textContent = item.span.dataset.char;
            return false;
          }
          item.span.textContent = scrambleChar(item.span.dataset.char, progress);
          return true;
        });
        scheduleCorners(true);
        if (next >= chars.length && !active.length) {
          window.clearInterval(ticker);
          if (cornerFrame) window.cancelAnimationFrame(cornerFrame);
          paragraph.setAttribute("data-kiln-write", "done");
          restoreParagraph(paragraph, original);
          clearCorners(link);
        }
      }, TICK);
    }

    if (!("IntersectionObserver" in window)) {
      start();
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        start();
      });
    }, { threshold: 0.4 });
    observer.observe(paragraph);

    window.addEventListener("resize", function () {
      if (!started || paragraph.dataset.kilnWrite === "done") return;
      var chars = paragraph.querySelectorAll(".about-char");
      if (chars.length) placeCorners(link, chars);
    });
  }

  function caretAt(x, y) {
    if (document.caretPositionFromPoint) {
      var pos = document.caretPositionFromPoint(x, y);
      if (!pos) return null;
      return { node: pos.offsetNode, offset: pos.offset };
    }
    if (document.caretRangeFromPoint) {
      var range = document.caretRangeFromPoint(x, y);
      if (!range) return null;
      return { node: range.startContainer, offset: range.startOffset };
    }
    return null;
  }

  function initHoverScramble() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    var hosts = document.querySelectorAll(".nav-link, .button-070");
    if (!hosts.length) return;

    var active = new Map();
    var locked = new Map();
    var originals = new WeakMap();
    var timer = 0;
    var chWidth = 0;

    hosts.forEach(function (host) {
      var label = (host.textContent || "").replace(/\s+/g, " ").trim();
      if (label && !host.getAttribute("aria-label")) host.setAttribute("aria-label", label);
    });

    function lockWidth(node) {
      var host = node.parentNode && node.parentNode.closest("button, a.button-070, a.btn");
      if (!host || host.classList.contains("fullwidth")) return;
      if (!locked.has(host)) {
        locked.set(host, new Set());
        host.style.width = host.getBoundingClientRect().width + "px";
      }
      locked.get(host).add(node);
    }

    function unlockWidth(node) {
      locked.forEach(function (nodes, host) {
        nodes.delete(node);
        if (!nodes.size) {
          host.style.width = "";
          if (!host.getAttribute("style")) host.removeAttribute("style");
          locked.delete(host);
        }
      });
    }

    function startChar(node, index) {
      var entry = active.get(node);
      if (!entry) {
        entry = {};
        active.set(node, entry);
        lockWidth(node);
      }
      if (index in entry) return;
      if (!originals.has(node)) originals.set(node, node.textContent);
      var character = originals.get(node).charAt(index);
      if (!character || !canScramble(character)) return;
      entry[index] = {
        start: Date.now(),
        char: character,
      };
    }

    function tick() {
      active.forEach(function (entry, node) {
        var chars = node.textContent.split("");
        var moving = false;
        Object.keys(entry).forEach(function (key) {
          var item = entry[key];
          var progress = (Date.now() - item.start) / DURATION;
          if (progress >= 0.99) {
            chars[key] = item.char;
            delete entry[key];
            return;
          }
          chars[key] = scrambleChar(item.char, progress);
          moving = true;
        });
        if (moving || Object.keys(entry).length === 0) node.textContent = chars.join("");
        if (!Object.keys(entry).length) {
          active.delete(node);
          unlockWidth(node);
        }
      });
      if (active.size) timer = window.setTimeout(tick, TICK);
      else timer = 0;
    }

    function onMove(event) {
      var host = event.currentTarget;
      var point = event.touches ? event.touches[0] : event;
      if (!point) return;
      if (!chWidth) {
        var probe = document.createElement("span");
        probe.textContent = "0";
        probe.style.cssText = "position:absolute;visibility:hidden;font:inherit;";
        host.appendChild(probe);
        chWidth = probe.getBoundingClientRect().width || 8;
        host.removeChild(probe);
      }
      var ch = chWidth;
      var dx = 1;
      var dy = 0;
      for (var row = -dy; row <= dy; row++) {
        for (var col = -dx; col <= dx; col++) {
          var x = point.clientX + col * ch;
          var y = point.clientY + row * ch * 2;
          var caret = caretAt(x, y);
          if (!caret) return;
          var range = document.createRange();
          range.setStart(caret.node, caret.offset);
          range.setEnd(caret.node, caret.offset);
          var rects = range.getClientRects();
          if (!rects.length) break;
          var box = rects[0];
          if (x > box.left + ch * caret.offset) break;
          var node = caret.node;
          if (!node || node.nodeType !== Node.TEXT_NODE || !host.contains(node)) continue;
          var chars = (node.textContent || "").split("");
          if (caret.offset >= 0 && caret.offset < chars.length) startChar(node, caret.offset);
        }
      }
      if (!timer && active.size) tick();
    }

    hosts.forEach(function (host) {
      host.addEventListener("mousemove", onMove);
      host.addEventListener("touchmove", onMove, { passive: true });
    });
  }

  function startWrites() {
    initAboutWrite();
    initHoverScramble();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startWrites);
      } else {
        startWrites();
      }
    });
  } else if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(startWrites);
  } else {
    startWrites();
  }
})();

/* Liquid Glass Carousel by Osmo: https://www.osmo.supply/resource/liquid-glass-carousel
   Three.js loads from the import inside the resource script. GSAP is already on the page.
   panelHeight follows the Present images: 320px in a 650px section. Glass constants stay as Osmo wrote them.
   Each slide is drawn as a frosted steel plate: blur, dark base tint, and grain.
   The hovered plate heats from beneath: a thin orange rim is brightest at the pointer and fades with distance.
   The glass edge bend is slightly milder than the Osmo default.
   Three.js loads only when the carousel is near the viewport, after the hero has painted.
   The canvas loop pauses when the carousel leaves, and the lens pass is skipped once the carousel is idle.
   Canvas bounds are cached between frames. Lens samples drop only when the machine cannot hold frame time. */
async function initLiquidGlassCarousel() {

  const wrappers = document.querySelectorAll("[data-glass-carousel]");
  if (!wrappers.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.184.0/build/three.module.min.js");

  const panelHeight = 320 / 650; // Present images are 320px in a 650px section
  const panelGap = 40; // px between images
  const wheel = "horizontal"; // "horizontal" | "all" | "off"

  // Oval size
  const lensWidth = 1;
  const lensHeight = 0.6;
  const lensRotation = 90; // degrees
  const lensWidthNarrow = 1; // the same three, below 768px
  const lensHeightNarrow = 0.7;
  const lensRotationNarrow = 90;

  const lensColor = "#009dff"; // the ring and its aura
  const lensGlow = 4; // brightness of the ring, the outline and the centre, 0 to 17
  const lensRing = 1; // the coloured ring, 0 removes it
  const lensRingRadius = 0.49; // 0.1 sits near the middle, 0.49 on the edge
  const lensRingWidth = 0.01; // higher is softer and wider
  const lensRimLine = 1; // the white outline, 0 removes it
  const lensNova = 0.1; // white bloom in the middle, 0 to 1
  const lensDispersion = 11; // how far red and blue split near the edge
  const lensRimWave = 0.22; // how much the edge ripples. Osmo default is 0.3; eased so the screen-edge bend is slightly milder
  const lensZoom = 0.4; // how much the glass magnifies, 0 is flat
  const lensVignette = 0; // darkens the corners of the section, 0 to 1
  const lensShimmer = true; // animates the ring

  // Finer shader detail, rarely worth touching
  const lensNovaSize = 12;
  const lensShimmerFreq = 12;
  const lensShimmerSpeed = 3.5;
  const lensShimmerDepth = 0.12;
  const lensRimStart = 0.578;
  const lensRimFreq1 = 2;
  const lensRimFreq2 = 1;
  const lensRimLinePos = 0.488;
  const lensRimLineWidth = 0.003;
  const lensVignetteSize = 0.3;
  const lensSamples = 16;

  const textureDetail = 1.5; // texture resolution over the size it is drawn at
  const panelWidthMax = 0.78; // the widest image never passes this share of the section width
  const narrowBreakpoint = 768;

  const repeats = 4;
  const ease = 0.09;
  const wheelSpeed = 1.4;
  const dragSpeed = 1.6;
  const touchSpeed = 1;
  const touchEase = 0.22;
  const friction = 0.865;
  const snapIdle = 120;
  const snapEase = 0.05;
  const shrinkMax = 60;
  const shrinkAttack = 0.25;
  const shrinkDecay = 0.06;
  const clickSlop = 6;
  const touchClickSlop = 12;
  const flickIdle = 90;

  const vertexShader = `
    varying vec2 vUv;
    void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
  `;

  const fragmentShader = `
    #define PI 3.14159265
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uTex;
    uniform vec2  uRes;
    uniform vec2  uCenter;
    uniform float uSizeX;
    uniform float uSizeY;
    uniform float uAspect;
    uniform float uZoom;
    uniform float uDispersion;
    uniform float uGlow;
    uniform float uWhiteGlow;
    uniform float uNovaSize;
    uniform float uBlueRing;
    uniform float uRingRadius;
    uniform float uRingWidth;
    uniform float uShimmer;
    uniform float uShimmerFreq;
    uniform float uShimmerSpeed;
    uniform float uShimmerDepth;
    uniform float uTime;
    uniform float uRimStart;
    uniform float uRimTangential;
    uniform float uRimFreq1;
    uniform float uRimFreq2;
    uniform vec3  uBlueColor;
    uniform float uRimLine;
    uniform float uRimLinePos;
    uniform float uRimLineWidth;
    uniform float uVignette;
    uniform float uVignetteSize;
    uniform float uRotation;
    uniform int   uSamples;

    const int MAX_SAMPLES = 16;

    vec3 discLens(vec2 center, float aspectCorrect, out float outA) {
      vec2 p = (vUv - center);
      p.x *= aspectCorrect;
      float ca = cos(uRotation), sa = sin(uRotation);
      p = mat2(ca, -sa, sa, ca) * p;
      vec2 halfSize = vec2(uSizeX, uSizeY);
      float dist = length(p / halfSize);
      outA = 0.0;

      float maskND = dist;
      if (maskND > 1.0) return vec3(0.0);

      float shapeND = clamp(maskND, 0.0, 1.0);
      float nd = clamp(dist, 0.0, 1.0);
      vec2  offset = vUv - center;
      vec2  radialDir = normalize(offset + 1e-6);
      vec2  tangentDir = vec2(-radialDir.y, radialDir.x);
      float angle = atan(p.y, p.x);

      float pull = uZoom * 0.30 * (nd * nd);
      float rimStrength = smoothstep(uRimStart, 1.0, nd);
      float fluidWave = sin(angle * uRimFreq1) * 0.55 + sin(angle * uRimFreq2) * 0.25;
      float rScreen = (uSizeX + uSizeY) * 0.5;
      vec2  rimOff = tangentDir * fluidWave * rimStrength * rScreen * uRimTangential;

      vec2 baseUV = center + offset * (1.0 - pull) + rimOff;

      float rimMask = smoothstep(0.55, 1.0, nd);
      vec2  dispDir = offset * uDispersion * 0.004 * rimMask;
      int N = uSamples;
      if (N < 2) N = 2;
      if (N > MAX_SAMPLES) N = MAX_SAMPLES;
      vec3 col = vec3(0.0);
      vec3 caW = vec3(0.0);
      for (int i = 0; i < MAX_SAMPLES; i++) {
        if (i >= N) break;
        float t = float(i) / float(N - 1);
        vec2 sUV = baseUV + dispDir * (t - 0.5);
        vec3 s = texture2D(uTex, sUV).rgb;
        vec3 w = vec3(
          exp(-pow((t - 0.00) / 0.38, 2.0)),
          exp(-pow((t - 0.50) / 0.38, 2.0)),
          exp(-pow((t - 1.00) / 0.38, 2.0))
        );
        col += s * w;
        caW += w;
      }
      col /= max(caW, vec3(0.001));

      col *= mix(0.91, 1.0, smoothstep(0.0, 0.38, shapeND));

      float r2 = shapeND * shapeND * 0.25;
      float gs = max(uNovaSize * uGlow * 0.003, 0.004);
      float nova = exp(-r2 / gs) + exp(-r2 / (gs * 7.0)) * 0.18;
      nova *= uWhiteGlow * (uGlow / 17.0) * 1.15;
      col += vec3(nova);

      float dC = shapeND * 0.5;
      float tR = clamp(uRingRadius, 0.1, 0.49);
      float rW = max(uRingWidth, 0.003);
      float ring = exp(-pow((dC - tR) / rW, 2.0));
      ring *= uBlueRing * (uGlow / 17.0) * 1.8;
      if (uShimmer > 0.5) ring *= sin(angle * uShimmerFreq + uTime * uShimmerSpeed) * uShimmerDepth + (1.0 - uShimmerDepth);
      float ringAura = exp(-pow((dC - tR) / (rW * 6.0), 2.0)) * 0.28 * uBlueRing * (uGlow / 17.0);
      col += uBlueColor * (ring + ringAura);
      col += vec3(exp(-pow((dC - uRimLinePos) / max(uRimLineWidth, 0.0001), 2.0)) * uRimLine);

      outA = smoothstep(1.0, 0.93, maskND);
      return col;
    }

    void main(){
      vec3 base = texture2D(uTex, vUv).rgb;
      vec3 outc = base;

      float a = 0.0;
      vec3 c = discLens(uCenter, uAspect, a);
      outc = mix(outc, c, a);

      if (uVignette > 0.001) {
        vec2 vc = vUv - 0.5;
        vc.x *= uAspect;
        float d = length(vc) / max(uVignetteSize, 0.0001);
        float vig = 1.0 - uVignette * smoothstep(0.5, 1.0, d);
        outc *= clamp(vig, 0.0, 1.0);
      }

      gl_FragColor = vec4(outc, 1.0);
    }
  `;

  function backgroundOf(element) {
    let node = element;
    while (node && node !== document.documentElement) {
      const color = getComputedStyle(node).backgroundColor;
      if (color && color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
      node = node.parentElement;
    }
    return "#ffffff";
  }

  function setupInstance(wrapper) {
    const mount = wrapper.querySelector("[data-glass-carousel-canvas]");
    const items = Array.from(wrapper.querySelectorAll("[data-glass-carousel-item]"));
    if (!mount || !items.length) return null;
	if (wrapper.getAttribute("data-glass-carousel") === "canvas") return null;
    
    const captionEl = wrapper.querySelector("[data-glass-carousel-caption]");
    const counterEl = wrapper.querySelector("[data-glass-carousel-counter]");

    const total = items.length;
    let W = Math.max(1, mount.clientWidth);
    let H = Math.max(1, mount.clientHeight);
    let narrow = W < narrowBreakpoint;
    let panelH = 0;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, canvas: mount });
    } catch {
      return null; // no webgl, the authored list stays as it is
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(W, H, false);
    renderer.setClearColor(new THREE.Color(backgroundOf(wrapper)), 1);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -100, 100);
    camera.position.z = 10;

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const sources = items.map((item) => ({
      tex: null,
      aspect: 1,
      image: item.querySelector("[data-glass-carousel-image]") || item.querySelector("img"),
    }));

    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");

    function fitToPanel(image) {
      const cap = Math.round(panelH * Math.min(window.devicePixelRatio || 1, 2) * textureDetail);
      const height = image.naturalHeight || image.height;
      const width = image.naturalWidth || image.width;
      if (!height || height <= cap) return image;
      const scaled = document.createElement("canvas");
      scaled.width = Math.max(1, Math.round(width * (cap / height)));
      scaled.height = cap;
      scaled.getContext("2d").drawImage(image, 0, 0, scaled.width, scaled.height);
      return scaled;
    }

    function imageReadable(image) {
      try {
        const probe = document.createElement("canvas");
        probe.width = 1;
        probe.height = 1;
        const ctx = probe.getContext("2d");
        ctx.drawImage(image, 0, 0, 1, 1);
        ctx.getImageData(0, 0, 1, 1);
        return true;
      } catch {
        return false;
      }
    }

    function useTexture(source, image) {
      const tex = new THREE.Texture(fitToPanel(image));
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = maxAnisotropy;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      source.tex = tex;
      measurePanel();
      recomputeTotal();
      if (!userInteracted) {
        scroll = centerForIndex(0);
        target = scroll;
      }
      wake();
    }

    function adoptTexture(source) {
      const image = source.image;
      if (!image || !image.naturalWidth || !image.naturalHeight) return;
      source.aspect = image.naturalWidth / image.naturalHeight;
      measurePanel();
      if (imageReadable(image)) {
        useTexture(source, image);
        return;
      }
      const url = image.currentSrc || image.src;
      loader.load(url, (tex) => {
        useTexture(source, tex.image);
      }, undefined, () => {
        console.warn("Glass Carousel: image failed to load", url);
      });
    }

    function bindTextures() {
      sources.forEach((source) => {
        if (!source.image) return;
        if (source.image.complete) adoptTexture(source);
        else source.image.addEventListener("load", () => adoptTexture(source), { once: true });
      });
    }

    function measurePanel() {
      let widest = 1;
      for (let i = 0; i < sources.length; i++) widest = Math.max(widest, sources[i].aspect);
      panelH = Math.min(H * panelHeight, (W * panelWidthMax) / widest);
    }
    measurePanel();

    function slotWidth(index) {
      return sources[index].aspect * panelH + panelGap;
    }

    let offsets = [];
    let totalWidth = 0;
    function recomputeTotal() {
      offsets = [];
      let acc = 0;
      for (let i = 0; i < sources.length; i++) {
        offsets.push(acc);
        acc += slotWidth(i);
      }
      totalWidth = acc;
    }
    recomputeTotal();

    function slotCenter(index) {
      return offsets[index] + slotWidth(index) / 2 - panelGap / 2;
    }

    function centerForIndex(index) {
      const loop = Math.floor(index / total);
      const s = ((index % total) + total) % total;
      return slotCenter(s) + loop * totalWidth;
    }

    function nearestIndex(value) {
      if (!totalWidth) return 0;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < total; i++) {
        const center = slotCenter(i);
        const k = Math.round((value - center) / totalWidth);
        const dist = Math.abs(center + k * totalWidth - value);
        if (dist < bestDist) {
          bestDist = dist;
          best = i + k * total;
        }
      }
      return best;
    }

    function sourceIndex(value) {
      return ((nearestIndex(value) % total) + total) % total;
    }

    const panelGeometry = new THREE.PlaneGeometry(1, 1);
    const plateVertex = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `;
    const plateFragment = `
      precision highp float;
      varying vec2 vUv;
      uniform sampler2D uMap;
      uniform float uHasMap;
      uniform vec2 uSize;
      uniform vec3 uBase;
      uniform vec3 uOrange;
      uniform float uHeat;
      uniform vec2 uHeatUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      void main() {
        vec2 size = max(uSize, vec2(1.0));
        vec2 px = 1.0 / size;
        vec3 photo = uBase;
        if (uHasMap > 0.5) {
          vec3 sum = texture2D(uMap, vUv).rgb * 0.28;
          sum += texture2D(uMap, vUv + vec2(px.x, 0.0)).rgb * 0.12;
          sum += texture2D(uMap, vUv - vec2(px.x, 0.0)).rgb * 0.12;
          sum += texture2D(uMap, vUv + vec2(0.0, px.y)).rgb * 0.12;
          sum += texture2D(uMap, vUv - vec2(0.0, px.y)).rgb * 0.12;
          sum += texture2D(uMap, vUv + px).rgb * 0.06;
          sum += texture2D(uMap, vUv - px).rgb * 0.06;
          sum += texture2D(uMap, vUv + vec2(px.x, -px.y)).rgb * 0.06;
          sum += texture2D(uMap, vUv + vec2(-px.x, px.y)).rgb * 0.06;
          photo = mix(sum, uBase, 0.34);
        }
        float grain = hash(floor(vUv * size)) - 0.5;
        photo += grain * 0.055;
        if (uHeat > 0.001) {
          vec2 p = vUv * size;
          float edgeDist = min(min(p.x, size.x - p.x), min(p.y, size.y - p.y));
          float rim = 1.0 - smoothstep(0.0, 11.0, edgeDist);
          vec2 delta = (vUv - uHeatUv) * vec2(size.x / max(size.y, 1.0), 1.0);
          float follow = exp(-dot(delta, delta) * 8.0);
          float warm = uHeat * rim * (0.03 + 0.47 * follow);
          photo = mix(photo, uOrange, warm);
          photo += uOrange * warm * 0.12;
        }
        gl_FragColor = vec4(photo, 1.0);
      }
    `;
    const pool = [];
    for (let r = 0; r < repeats; r++) {
      for (let i = 0; i < total; i++) {
        const mat = new THREE.ShaderMaterial({
          uniforms: {
            uMap: { value: null },
            uHasMap: { value: 0 },
            uSize: { value: new THREE.Vector2(1, 1) },
            uBase: { value: new THREE.Color("#0a0a0b") },
            uOrange: { value: new THREE.Color("#ff500b") },
            uHeat: { value: 0 },
            uHeatUv: { value: new THREE.Vector2(0.5, 0.5) },
          },
          vertexShader: plateVertex,
          fragmentShader: plateFragment,
          transparent: true,
        });
        const mesh = new THREE.Mesh(panelGeometry, mat);
        mesh.visible = false;
        scene.add(mesh);
        pool.push({ mesh, mat, srcIndex: i, bound: false, heat: 0 });
      }
    }

    let scroll = centerForIndex(0);
    let target = scroll;
    let userInteracted = false;
    let velocity = 0;
    let prevScroll = 0;
    let scrollEnergy = 0;
    let lastInput = performance.now();
    let snapped = false;
    let lastCenter = -1;

    const dpr = renderer.getPixelRatio() || 1;
    const bufferW = () => Math.max(1, Math.round(W * dpr));
    const bufferH = () => Math.max(1, Math.round(H * dpr));
    let rt = new THREE.WebGLRenderTarget(bufferW(), bufferH());
    const lensScene = new THREE.Scene();
    const lensCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const lensUniforms = {
      uTex: { value: rt.texture },
      uRes: { value: new THREE.Vector2(bufferW(), bufferH()) },
      uCenter: { value: new THREE.Vector2(0.5, 0.5) },
      uSizeX: { value: (narrow ? lensWidthNarrow : lensWidth) * (W / H) },
      uSizeY: { value: (narrow ? lensHeightNarrow : lensHeight) * (W / H) },
      uRotation: { value: 0 },
      uAspect: { value: W / H },
      uZoom: { value: lensZoom },
      uDispersion: { value: lensDispersion },
      uGlow: { value: lensGlow },
      uWhiteGlow: { value: lensNova },
      uNovaSize: { value: lensNovaSize },
      uBlueRing: { value: lensRing },
      uRingRadius: { value: lensRingRadius },
      uRingWidth: { value: lensRingWidth },
      uShimmer: { value: lensShimmer ? 1 : 0 },
      uShimmerFreq: { value: lensShimmerFreq },
      uShimmerSpeed: { value: lensShimmerSpeed },
      uShimmerDepth: { value: lensShimmerDepth },
      uTime: { value: 0 },
      uRimStart: { value: lensRimStart },
      uRimTangential: { value: lensRimWave },
      uRimFreq1: { value: lensRimFreq1 },
      uRimFreq2: { value: lensRimFreq2 },
      uBlueColor: { value: new THREE.Color(lensColor) },
      uRimLine: { value: lensRimLine },
      uRimLinePos: { value: lensRimLinePos },
      uRimLineWidth: { value: lensRimLineWidth },
      uVignette: { value: lensVignette },
      uVignetteSize: { value: lensVignetteSize },
      uSamples: { value: lensSamples },
    };
    const lensMat = new THREE.ShaderMaterial({ uniforms: lensUniforms, vertexShader, fragmentShader });
    const lensQuad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), lensMat);
    lensScene.add(lensQuad);

    function applyLook() {
      renderer.setClearColor(new THREE.Color(backgroundOf(wrapper)), 1);
      const active = sourceIndex(scroll);
      measurePanel();
      recomputeTotal();
      scroll = centerForIndex(active);
      target = scroll;
      lensUniforms.uAspect.value = W / H;
      lensUniforms.uSizeX.value = (narrow ? lensWidthNarrow : lensWidth) * (W / H);
      lensUniforms.uSizeY.value = (narrow ? lensHeightNarrow : lensHeight) * (W / H);
      lensUniforms.uRotation.value = ((narrow ? lensRotationNarrow : lensRotation) * Math.PI) / 180;
    }

    let panelRects = [];
    let centeredPanel = null;

    function layout() {
      panelRects = [];
      centeredPanel = null;
      let centeredDist = Infinity;
      const half = W / 2;
      const buffer = panelH;

      pool.forEach((p, poolIdx) => {
        const rep = Math.floor(poolIdx / total);
        const i = p.srcIndex;
        const src = sources[i];

        let x = slotCenter(i) - scroll;
        x = ((x % totalWidth) + totalWidth) % totalWidth;
        x += (rep - Math.floor(repeats / 2)) * totalWidth;
        if (x > half + totalWidth) x -= totalWidth * repeats;

        const centerX = x;
        if (centerX < -half - buffer || centerX > half + buffer) {
          p.mesh.visible = false;
          return;
        }

        const shrink = 1 - 0.25 * scrollEnergy;
        const h = panelH * shrink;
        const w = src.aspect * panelH * shrink;

        if (src.tex && !p.bound) {
          p.mat.uniforms.uMap.value = src.tex;
          p.mat.uniforms.uHasMap.value = 1;
          p.bound = true;
        }

        p.mat.uniforms.uSize.value.set(w, h);
        p.mesh.visible = true;
        p.mesh.position.set(centerX, 0, 0);
        p.mesh.scale.set(w, h, 1);

        const sx = centerX + W / 2;
        const sy = H / 2;
        panelRects.push({
          left: sx - w / 2,
          right: sx + w / 2,
          top: sy - h / 2,
          bottom: sy + h / 2,
          poolIdx,
          srcIndex: i,
          centerX,
        });

        if (Math.abs(centerX) < centeredDist) {
          centeredDist = Math.abs(centerX);
          centeredPanel = { srcIndex: i, poolIdx };
        }
      });
    }

    const el = mount;
    wrapper.setAttribute("data-glass-carousel-wheel", wheel);

    let canvasLeft = 0;
    let canvasTop = 0;
    function cacheCanvasBounds() {
      const bounds = el.getBoundingClientRect();
      canvasLeft = bounds.left;
      canvasTop = bounds.top;
    }
    cacheCanvasBounds();

    function rectOf(px, py) {
      const x = px - canvasLeft;
      const y = py - canvasTop;
      for (let i = 0; i < panelRects.length; i++) {
        const r = panelRects[i];
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return r;
      }
      return null;
    }

    let dragging = false;
    let dragPointerId = null;
    let dragLastX = 0;
    let dragDist = 0;
    let dragVel = 0;
    let dragMoveT = 0;
    let suppressClick = false;
    let dragPointerType = "mouse";
    let lastPointerX = NaN;
    let lastPointerY = NaN;
    let pointerInside = false;
    let lastPointerType = "mouse";

    let pointerState = "";

    function setPointer(v) {
      if (v === pointerState) return;
      pointerState = v;
      wrapper.setAttribute("data-glass-carousel-pointer", v);
    }

    function setHover(on) {
      setPointer(dragging ? "grabbing" : on ? "grab" : "");
    }

    function refreshHover() {
      if (!pointerInside || lastPointerType !== "mouse") return;
      if (!Number.isFinite(lastPointerX)) return;
      setHover(rectOf(lastPointerX, lastPointerY) !== null);
    }

    function onWheel(e) {
      if (wheel === "off") return;
      const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (wheel === "horizontal" && !sideways) return;
      e.preventDefault();
      userInteracted = true;
      target += (sideways ? e.deltaX : e.deltaY) * wheelSpeed;
      lastInput = performance.now();
      snapped = false;
    }

    function onPointerDown(e) {
      suppressClick = false;
      if (dragging) return;
      if (e.button !== 0 && e.pointerType === "mouse") return;
      dragging = true;
      dragPointerId = e.pointerId;
      dragPointerType = e.pointerType || "mouse";
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      dragLastX = e.clientX;
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      cacheCanvasBounds();
      dragDist = 0;
      dragVel = 0;
      dragMoveT = performance.now();
      setHover(false);
      velocity = 0;
      userInteracted = true;
      snapped = false;
      lastInput = dragMoveT;
    }

    function onPointerMove(e) {
      if (dragging && e.pointerId === dragPointerId) {
        const sens = dragPointerType === "mouse" ? dragSpeed : touchSpeed;
        const dx = e.clientX - dragLastX;
        dragLastX = e.clientX;
        dragDist += Math.abs(dx);
        target -= dx * sens;
        dragVel = dragVel * 0.6 + -dx * sens * 0.4;
        dragMoveT = performance.now();
        lastInput = dragMoveT;
        snapped = false;
      }
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      lastPointerType = e.pointerType || "mouse";
      pointerInside = true;
      cacheCanvasBounds();
      if (e.pointerType !== "mouse") return;
      setHover(rectOf(e.clientX, e.clientY) !== null);
    }

    function onPointerUp(e) {
      if (!dragging) return;
      if (e && dragPointerId !== null && e.pointerId !== dragPointerId) return;
      dragging = false;
      if (dragPointerId !== null) {
        try {
          el.releasePointerCapture(dragPointerId);
        } catch {}
        dragPointerId = null;
      }
      velocity = performance.now() - dragMoveT > flickIdle ? 0 : dragVel;
      dragVel = 0;
      lastInput = performance.now();
      snapped = false;
      suppressClick = dragDist > (dragPointerType === "mouse" ? clickSlop : touchClickSlop);
      if (dragPointerType === "mouse") setHover(rectOf(lastPointerX, lastPointerY) !== null);
      else setHover(false);
    }

    function onEnter(e) {
      pointerInside = true;
      lastPointerType = e.pointerType || "mouse";
      cacheCanvasBounds();
    }

    function onLeave() {
      pointerInside = false;
      setHover(false);
    }

    function updateHeat() {
      let hit = null;
      if (pointerInside && lastPointerType === "mouse" && Number.isFinite(lastPointerX)) {
        hit = rectOf(lastPointerX, lastPointerY);
      }
      pool.forEach((p, poolIdx) => {
        const on = hit && hit.poolIdx === poolIdx;
        p.heat += ((on ? 1 : 0) - p.heat) * 0.14;
        p.mat.uniforms.uHeat.value = p.heat;
        if (!on || !hit) return;
        const x = lastPointerX - canvasLeft;
        const y = lastPointerY - canvasTop;
        const u = (x - hit.left) / Math.max(1, hit.right - hit.left);
        const v = 1 - (y - hit.top) / Math.max(1, hit.bottom - hit.top);
        p.mat.uniforms.uHeatUv.value.set(u, v);
      });
    }

    function onClick(e) {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      cacheCanvasBounds();
      const hit = rectOf(e.clientX, e.clientY);
      if (!hit) return;
      if (centeredPanel && hit.poolIdx === centeredPanel.poolIdx) {
        followLink(hit.srcIndex, e);
        return;
      }
      userInteracted = true;
      velocity = 0;
      target = centerForIndex(nearestIndex(scroll + hit.centerX));
      snapped = true;
      setHover(false);
    }

    function followLink(srcIndex, e) {
      const item = items[srcIndex];
      const link = item && (item.matches("a[href]") ? item : item.querySelector("a[href]"));
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || link.target === "_blank") {
        window.open(link.href, link.target || "_blank", "noopener");
        return;
      }
      link.click();
    }

    function showActive(index) {
      if (counterEl) {
        counterEl.textContent = `${String(index + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`;
      }
      const content = items[index].querySelector("[data-glass-carousel-content]");
      if (captionEl && content) {
        captionEl.replaceChildren(content.cloneNode(true));
        gsap.fromTo(captionEl, { yPercent: 25, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.4, ease: "power3.out" });
      }
    }

    function onWheelWake(e) {
      wake();
      onWheel(e);
    }
    function onPointerDownWake(e) {
      wake();
      onPointerDown(e);
    }
    function onPointerMoveWake(e) {
      wake();
      onPointerMove(e);
    }
    function onPointerUpWake(e) {
      onPointerUp(e);
      wake();
    }
    function onEnterWake(e) {
      onEnter(e);
      wake();
    }
    function onLeaveWake() {
      onLeave();
      wake();
    }

    el.addEventListener("wheel", onWheelWake, { passive: false });
    el.addEventListener("pointerdown", onPointerDownWake);
    el.addEventListener("pointermove", onPointerMoveWake);
    el.addEventListener("pointerup", onPointerUpWake);
    el.addEventListener("pointercancel", onPointerUpWake);
    el.addEventListener("pointerenter", onEnterWake);
    el.addEventListener("pointerleave", onLeaveWake);
    el.addEventListener("click", onClick);

    let raf = 0;
    let loopOn = false;
    let inView = true;
    let glassHeld = false;
    let lensSampleCount = lensSamples;
    let slowFrames = 0;
    let lastFrameAt = 0;

    function heatBusy() {
      for (let i = 0; i < pool.length; i++) {
        if (pool[i].heat > 0.001) return true;
      }
      return false;
    }

    function carouselBusy() {
      if (dragging) return true;
      if (!snapped) return true;
      if (Math.abs(velocity) >= 0.05) return true;
      if (Math.abs(target - scroll) > 0.05) return true;
      if (pointerInside) return true;
      if (heatBusy()) return true;
      return false;
    }

    function drawGlass() {
      lensUniforms.uTime.value = performance.now() * 0.001;
      renderer.setRenderTarget(rt);
      renderer.render(scene, camera);
      renderer.setRenderTarget(null);
      renderer.render(lensScene, lensCam);
      glassHeld = true;
    }

    function stopLoop() {
      loopOn = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }

    function wake() {
      if (!inView || loopOn || !wrapper.isConnected) return;
      loopOn = true;
      glassHeld = false;
      raf = requestAnimationFrame(tick);
    }

    function tick() {
      if (!wrapper.isConnected) return destroy();
      if (!inView) {
        stopLoop();
        return;
      }
      if (!dragging) {
        target += velocity;
        velocity *= friction;
        if (Math.abs(velocity) < 0.05) velocity = 0;

        if (!snapped && performance.now() - lastInput > snapIdle) {
          target = centerForIndex(nearestIndex(scroll));
          snapped = true;
        }
      }

      const follow = dragging && dragPointerType !== "mouse"
        ? touchEase
        : snapped
          ? snapEase
          : ease;
      scroll += (target - scroll) * follow;

      const ci = sourceIndex(scroll);
      if (ci !== lastCenter) {
        lastCenter = ci;
        showActive(ci);
      }

      const rawSpeed = scroll - prevScroll;
      prevScroll = scroll;
      const norm = Math.min(1, Math.abs(rawSpeed) / Math.max(1, shrinkMax));
      const k = norm > scrollEnergy ? shrinkAttack : shrinkDecay;
      scrollEnergy += (norm - scrollEnergy) * k;

      if (snapped && !dragging && Math.abs(velocity) < 0.05 && Math.abs(target - scroll) <= 0.05 && !pointerInside && !heatBusy()) {
        scrollEnergy = 0;
      }

      layout();
      updateHeat();
      refreshHover();

      const busy = carouselBusy();
      if (busy || !glassHeld) drawGlass();

      const now = performance.now();
      if (lastFrameAt) {
        const frameMs = now - lastFrameAt;
        if (frameMs > 24) slowFrames += 1;
        else if (frameMs < 18) slowFrames = Math.max(0, slowFrames - 1);
        if (slowFrames > 6 && lensSampleCount > 8) {
          lensSampleCount = 8;
          lensUniforms.uSamples.value = lensSampleCount;
        }
      }
      lastFrameAt = now;

      if (!busy && glassHeld) {
        stopLoop();
        return;
      }

      raf = requestAnimationFrame(tick);
    }

    function onResize() {
      const nextW = mount.clientWidth;
      const nextH = mount.clientHeight;
      if (!nextW || !nextH) return;
      W = nextW;
      H = nextH;
      renderer.setSize(W, H, false);
      camera.left = -W / 2;
      camera.right = W / 2;
      camera.top = H / 2;
      camera.bottom = -H / 2;
      camera.updateProjectionMatrix();
      rt.setSize(bufferW(), bufferH());
      lensUniforms.uRes.value.set(bufferW(), bufferH());
      narrow = W < narrowBreakpoint;
      applyLook();
      cacheCanvasBounds();
      wake();
    }

    function onScrollBounds() {
      cacheCanvasBounds();
    }
    window.addEventListener("scroll", onScrollBounds, { passive: true });

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    const viewObserver = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting);
      if (inView) wake();
      else stopLoop();
    }, { rootMargin: "160px 0px" });
    viewObserver.observe(wrapper);

    function onVisibility() {
      if (document.hidden) stopLoop();
      else if (inView) wake();
    }
    document.addEventListener("visibilitychange", onVisibility);

    wrapper.setAttribute("data-glass-carousel", "canvas");
    bindTextures();
    showActive(0);
    wake();

    return {
      destroy() {
        stopLoop();
        resizeObserver.disconnect();
        viewObserver.disconnect();
        document.removeEventListener("visibilitychange", onVisibility);
        window.removeEventListener("scroll", onScrollBounds);
        el.removeEventListener("wheel", onWheelWake);
        el.removeEventListener("pointerdown", onPointerDownWake);
        el.removeEventListener("pointermove", onPointerMoveWake);
        el.removeEventListener("pointerup", onPointerUpWake);
        el.removeEventListener("pointercancel", onPointerUpWake);
        el.removeEventListener("pointerenter", onEnterWake);
        el.removeEventListener("pointerleave", onLeaveWake);
        el.removeEventListener("click", onClick);
        renderer.dispose();
        rt.dispose();
        lensQuad.geometry.dispose();
        lensMat.dispose();
        panelGeometry.dispose();
        pool.forEach((p) => p.mat.dispose());
        sources.forEach((s) => {
          if (s.tex) s.tex.dispose();
        });
        wrapper.setAttribute("data-glass-carousel", "");
      },
    };
  }

  const instances = [];
  const mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", () => {
    wrappers.forEach((wrapper) => {
      const instance = setupInstance(wrapper);
      if (instance) instances.push(instance);
    });

    return () => {
      instances.forEach((instance) => instance.destroy());
      instances.length = 0;
    };
  });
}

function initPlateHeatFallback() {
  document.querySelectorAll("[data-glass-carousel]").forEach((wrapper) => {
    function items() {
      return Array.from(wrapper.querySelectorAll("[data-glass-carousel-item]"));
    }

    function clear() {
      items().forEach((item) => item.style.setProperty("--plate-heat", "0"));
    }

    wrapper.addEventListener("pointermove", (e) => {
      if (wrapper.getAttribute("data-glass-carousel") === "canvas") return;
      if ((e.pointerType || "mouse") !== "mouse") return;
      let hit = null;
      items().forEach((item) => {
        const rect = item.getBoundingClientRect();
        const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
        if (inside) hit = { item, rect };
        else item.style.setProperty("--plate-heat", "0");
      });
      if (!hit) return;
      hit.item.style.setProperty("--plate-heat", "1");
      hit.item.style.setProperty("--plate-x", ((e.clientX - hit.rect.left) / Math.max(1, hit.rect.width)) * 100 + "%");
      hit.item.style.setProperty("--plate-y", ((e.clientY - hit.rect.top) / Math.max(1, hit.rect.height)) * 100 + "%");
    });

    wrapper.addEventListener("pointerleave", () => {
      if (wrapper.getAttribute("data-glass-carousel") === "canvas") return;
      clear();
    });
  });
}

function whenHeroPainted(callback) {
  const start = () => {
    requestAnimationFrame(() => requestAnimationFrame(callback));
  };
  const afterLoad = () => {
    const hero = document.querySelector(".hero-photo, .vimeo-bg__placeholder");
    if (hero && !hero.complete) hero.addEventListener("load", start, { once: true });
    else start();
  };
  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });
}

function startCarouselWhenNear() {
  const wrappers = document.querySelectorAll("[data-glass-carousel]");
  if (!wrappers.length) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let started = false;
  const observer = new IntersectionObserver((entries) => {
    if (started || !entries.some((entry) => entry.isIntersecting)) return;
    started = true;
    observer.disconnect();
    initLiquidGlassCarousel();
  }, { rootMargin: "480px 0px" });
  wrappers.forEach((wrapper) => observer.observe(wrapper));
}

// Initialize Liquid Glass Carousel after the hero has painted, and only as the carousel approaches.
document.addEventListener("DOMContentLoaded", () => {
  initPlateHeatFallback();
  whenHeroPainted(startCarouselWhenNear);
});
