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

    iframe.src = "https://player.vimeo.com/video/" + id + "?api=1&background=1&autoplay=0&loop=1&muted=1";
    element.id = "vimeo-bg-index-" + index;

    var player = new window.Vimeo.Player(element.id);
    var videoAspectRatio;

    player.setVolume(0);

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

    player.on("play", function () {
      element.setAttribute("data-vimeo-loaded", "true");
      element.setAttribute("data-vimeo-playing", "true");
    });

    player.on("pause", function () {
      element.setAttribute("data-vimeo-playing", "false");
    });

    function play() {
      element.setAttribute("data-vimeo-activated", "true");
      element.setAttribute("data-vimeo-playing", "true");
      player.play();
    }

    function pause() {
      player.pause();
    }

    if (element.getAttribute("data-vimeo-autoplay") === "false") {
      pause();
      return;
    }

    function onScroll() {
      var rect = element.getBoundingClientRect();
      var inView = rect.top < window.innerHeight && rect.bottom > 0;
      if (inView) play();
      else pause();
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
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
