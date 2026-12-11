document.addEventListener("DOMContentLoaded", () => {
  // Subtle sticky header shadow on scroll
  const siteHeader = document.querySelector(".site-header");
  if (siteHeader) {
    const syncHeaderShadow = () => {
      siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    syncHeaderShadow();
    window.addEventListener("scroll", syncHeaderShadow, { passive: true });
  }

  // Category filtering on Destinations, Food, and Gallery pages
  const filterGroups = document.querySelectorAll("[data-filter-group]");

  filterGroups.forEach((group) => {
    const targetSelector = group.getAttribute("data-target");
    const statusSelector = group.getAttribute("data-status");
    const itemLabel = group.getAttribute("data-label") || "items";
    const buttons = group.querySelectorAll(".filter-btn");
    const items = document.querySelectorAll(targetSelector);
    const statusEl = statusSelector ? document.querySelector(statusSelector) : null;

    if (!buttons.length || !items.length) return;

    const applyFilter = (category) => {
      let visibleCount = 0;

      items.forEach((item) => {
        const itemCategory = item.getAttribute("data-category");
        const matches = category === "all" || itemCategory === category;
        item.hidden = !matches;
        if (matches) visibleCount += 1;
      });

      buttons.forEach((btn) => {
        const isActive = btn.getAttribute("data-filter") === category;
        btn.setAttribute("aria-pressed", String(isActive));
      });

      if (statusEl) {
        statusEl.textContent = `Showing ${visibleCount} of ${items.length} ${itemLabel}`;
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-filter") || "all";
        applyFilter(category);
      });
    });

    applyFilter("all");
  });

  // Accessible photo zoom lightbox for card, gallery, and hero images
  const zoomableImages = document.querySelectorAll(".card img, .gallery-item > img, .hero-media > img");
  if (!zoomableImages.length) return;

  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Image preview");
  dialog.innerHTML = `
    <div class="lightbox-frame">
      <div class="lightbox-bar">
        <p class="lightbox-caption"></p>
        <button type="button" class="lightbox-close" aria-label="Close image preview">Close</button>
      </div>
      <img class="lightbox-img" src="" alt="">
    </div>
  `;
  document.body.appendChild(dialog);

  const lightboxImg = dialog.querySelector(".lightbox-img");
  const lightboxCaption = dialog.querySelector(".lightbox-caption");
  const closeBtn = dialog.querySelector(".lightbox-close");
  let lastTrigger = null;

  const openLightbox = (img) => {
    lastTrigger = img;
    lightboxImg.src = img.getAttribute("src") || "";
    lightboxImg.alt = img.getAttribute("alt") || "";
    lightboxCaption.textContent = img.getAttribute("alt") || "";
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    closeBtn.focus();
  };

  const closeLightbox = () => {
    if (typeof dialog.close === "function" && dialog.open) {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  };

  zoomableImages.forEach((img) => {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");
    img.setAttribute("aria-label", `Zoom photo: ${img.getAttribute("alt") || "Pangasinan photo"}`);

    img.addEventListener("click", () => openLightbox(img));
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(img);
      }
    });
  });

  closeBtn.addEventListener("click", closeLightbox);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeLightbox();
    }
  });

  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeLightbox();
  });
});
