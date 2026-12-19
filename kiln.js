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
gsap.ticker.lagSmoothing(0);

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
    var visible = Array.prototype.filter.call(chars, function (span) {
      return !span.classList.contains("is-pending");
    });
    if (!visible.length) return;
    var linkRect = link.getBoundingClientRect();
    var style = window.getComputedStyle(link);
    var padTop = parseFloat(style.paddingTop) || 0;
    var padRight = parseFloat(style.paddingRight) || 0;
    var padBottom = parseFloat(style.paddingBottom) || 0;
    var padLeft = parseFloat(style.paddingLeft) || 0;
    var left = Infinity;
    var top = Infinity;
    var right = -Infinity;
    var bottom = -Infinity;
    visible.forEach(function (span) {
      var rect = span.getBoundingClientRect();
      if (!rect.width && !rect.height) return;
      left = Math.min(left, rect.left);
      top = Math.min(top, rect.top);
      right = Math.max(right, rect.right);
      bottom = Math.max(bottom, rect.bottom);
    });
    if (!isFinite(left)) return;
    var frameLeft = left - linkRect.left - padLeft;
    var frameTop = top - linkRect.top - padTop;
    var frameRight = linkRect.right - right - padRight;
    var frameBottom = linkRect.bottom - bottom - padBottom;
    var corners = link.querySelectorAll(".about-corner");
    corners.forEach(function (corner) {
      corner.style.top = "auto";
      corner.style.right = "auto";
      corner.style.bottom = "auto";
      corner.style.left = "auto";
    });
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

      function reveal(span) {
        span.classList.remove("is-pending");
        if (canScramble(span.dataset.char)) {
          active.push({ span: span, start: Date.now() });
        }
        placeCorners(link, chars);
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
        placeCorners(link, chars);
        if (next >= chars.length && !active.length) {
          window.clearInterval(ticker);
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(initAboutWrite);
      } else {
        initAboutWrite();
      }
    });
  } else if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(initAboutWrite);
  } else {
    initAboutWrite();
  }
})();
