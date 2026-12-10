/* GILLIAN — FLOATING PORTFOLIO
   Vanilla JS: scroll-reveal, cursor parallax on the cloud fields, and a
   click-to-drift lightbox that lets visitors float between images within
   a project. Everything degrades gracefully with JS disabled, since the
   base layout and floating CSS animation render without it. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- REVEAL ON SCROLL ---------- */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    revealEls.forEach(function (el) { el.classList.add("reveal-init"); });
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- CURSOR PARALLAX ON EACH CLOUD FIELD ---------- */
  var canHover = window.matchMedia("(pointer: fine)").matches;
  var fields = document.querySelectorAll(".cloud-field");
  if (canHover && !reduceMotion) {
    fields.forEach(function (field) {
      var photos = field.querySelectorAll(".photo");
      field.addEventListener("mousemove", function (e) {
        var rect = field.getBoundingClientRect();
        var x = (e.clientX - rect.left) / rect.width - 0.5;
        var y = (e.clientY - rect.top) / rect.height - 0.5;
        photos.forEach(function (photo, i) {
          var depth = 0.4 + ((i % 5) * 0.18);
          var tx = (x * 26 * depth).toFixed(2);
          var ty = (y * 26 * depth).toFixed(2);
          photo.style.transform = "translate(" + tx + "px," + ty + "px)";
        });
      });
      field.addEventListener("mouseleave", function () {
        photos.forEach(function (photo) { photo.style.transform = "translate(0,0)"; });
      });
    });
  }

  /* ---------- DRIFT VIEWER: click a photo to float closer ---------- */
  var viewer = document.getElementById("drift-viewer");
  var surface = document.getElementById("drift-surface");
  var caption = document.getElementById("drift-caption");
  var btnClose = document.getElementById("drift-close");
  var btnPrev = document.getElementById("drift-prev");
  var btnNext = document.getElementById("drift-next");

  if (viewer && surface && caption && btnClose && btnPrev && btnNext) {
    var activeGroup = [];
    var activeIndex = 0;
    var lastFocused = null;

    function getPhotoImageUrl(photo) {
      var surfaceEl = photo.querySelector(".photo-surface");
      if (!surfaceEl) return null;
      var style = window.getComputedStyle(surfaceEl);
      var bgImage = style.backgroundImage;
      var urlMatch = bgImage.match(/url\(['"]?([^'")]+)['"]?\)/);
      return urlMatch ? urlMatch[1] : null;
    }

    function render() {
      var photo = activeGroup[activeIndex];
      if (!photo) return;
      var url = getPhotoImageUrl(photo);
      surface.style.backgroundImage = url ? "url('" + url + "')" : "";
      var project = photo.closest(".project");
      var projectName = project ? project.getAttribute("data-project") : "";
      caption.textContent = projectName || "";
    }

    function onKeydown(e) {
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    }

    function openViewer(group, index, trigger) {
      activeGroup = group;
      activeIndex = index;
      lastFocused = trigger || document.activeElement;
      render();
      viewer.classList.add("is-open");
      viewer.setAttribute("aria-hidden", "false");
      document.body.classList.add("drift-lock");
      btnClose.focus();
      document.addEventListener("keydown", onKeydown);
    }

    function closeViewer() {
      viewer.classList.remove("is-open");
      viewer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("drift-lock");
      document.removeEventListener("keydown", onKeydown);
      if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    }

    function step(dir) {
      if (!activeGroup.length) return;
      activeIndex = (activeIndex + dir + activeGroup.length) % activeGroup.length;
      if (reduceMotion) {
        render();
        return;
      }
      surface.classList.add("is-drifting");
      window.setTimeout(function () {
        render();
        surface.classList.remove("is-drifting");
      }, 220);
    }

    document.querySelectorAll(".cloud-field").forEach(function (field) {
      var group = Array.prototype.slice.call(field.querySelectorAll(".photo"));
      group.forEach(function (photo, index) {
        photo.addEventListener("click", function () { openViewer(group, index, photo); });
      });
    });

    btnClose.addEventListener("click", closeViewer);
    btnPrev.addEventListener("click", function () { step(-1); });
    btnNext.addEventListener("click", function () { step(1); });
    viewer.addEventListener("click", function (e) {
      if (e.target === viewer) closeViewer();
    });
  }
})();