const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");
const navLinks = document.querySelectorAll(".nav-link");

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const sections = document.querySelectorAll("main section[id], footer[id]");
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
    });
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach((section) => observer.observe(section));

const yearElement = document.getElementById("year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

document.querySelectorAll("[data-project]").forEach((card) => {
  card.addEventListener("click", () => {
    const project = card.dataset.project;
    const businessEmail = document.querySelector('[data-contact-email="business"]');
    if (businessEmail) {
      businessEmail.href = `mailto:zonestudiophotographey@gmail.com?subject=${encodeURIComponent(`Enquiry about ${project}`)}`;
    }
  });
});

// Keep Zone Studio service galleries in sync with direct links and browser history.
const zoneGalleries = ["photography", "videography", "music-production"];
function syncZoneGalleryRoute() {
  zoneGalleries.forEach((id) => {
    const gallery = document.getElementById(id);
    if (!gallery) return;
    const shouldShow = window.location.hash === `#${id}`;
    gallery.hidden = !shouldShow;
    gallery.setAttribute("aria-hidden", String(!shouldShow));
  });
}
window.addEventListener("DOMContentLoaded", syncZoneGalleryRoute);
window.addEventListener("hashchange", syncZoneGalleryRoute);
window.addEventListener("popstate", syncZoneGalleryRoute);
syncZoneGalleryRoute();

// Reveal the selected Zone Studio service gallery.
document.querySelectorAll('.zone-service-action[href="#photography"], .zone-service-action[href="#videography"], .zone-service-action[href="#music-production"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const target = link.getAttribute("href");
    const gallery = document.querySelector(target);
    if (gallery) {
      gallery.hidden = false;
      gallery.setAttribute("aria-hidden", "false");
      gallery.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    if (window.location.hash !== target) history.pushState(null, "", target);
  });
});

// Open Zone Studio photographs in a centered, full-size viewer.
const photoLightbox = document.getElementById("photoLightbox");
const photoLightboxImage = document.getElementById("photoLightboxImage");
const photoLightboxCaption = document.getElementById("photoLightboxCaption");
const photoLightboxClose = document.getElementById("photoLightboxClose");
let lastPhotoTrigger = null;

function closePhotoLightbox() {
  if (!photoLightbox || photoLightbox.hidden) return;
  photoLightbox.hidden = true;
  photoLightbox.setAttribute("aria-hidden", "true");
  photoLightboxImage.src = "";
  if (lastPhotoTrigger) lastPhotoTrigger.focus();
}

function openPhotoLightbox(trigger) {
  if (!photoLightbox || !photoLightboxImage) return;
  lastPhotoTrigger = trigger;
  photoLightboxImage.src = trigger.currentSrc || trigger.src;
  photoLightboxImage.alt = trigger.alt;
  photoLightboxCaption.textContent = trigger.closest("figure")?.querySelector("figcaption")?.textContent || trigger.alt;
  photoLightbox.hidden = false;
  photoLightbox.setAttribute("aria-hidden", "false");
  photoLightboxClose.focus();
}

document.querySelectorAll(".photography-lightbox-trigger").forEach((photo) => {
  photo.addEventListener("click", () => openPhotoLightbox(photo));
  photo.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPhotoLightbox(photo);
    }
  });
});

photoLightboxClose?.addEventListener("click", closePhotoLightbox);
photoLightbox?.addEventListener("click", (event) => {
  if (event.target === photoLightbox) closePhotoLightbox();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePhotoLightbox();
});


// Submit portfolio enquiries to the Zone Studio business inbox using Web3Forms.
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  const contactStatus = document.getElementById("contactFormStatus");
  const contactSubmit = document.getElementById("contactSubmit");

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    contactStatus.textContent = "Sending your message...";
    contactStatus.className = "contact-form-status";
    contactSubmit.disabled = true;

    try {
      const formData = new FormData(contactForm);
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(Object.fromEntries(formData.entries()))
      });
      const result = await response.json();
      const success = result.success === true || result.body?.success === true;

      if (!response.ok || !success) {
        const reason = result.message || result.body?.message || result.error || "The email service could not accept this submission.";
        throw new Error(reason);
      }

      contactStatus.textContent = result.message || result.body?.message || "Thank you! Your message has been sent successfully.";
      contactStatus.classList.add("is-success");
      contactForm.reset();
    } catch (error) {
      console.error("Portfolio contact form submission failed:", error);
      const reason = error && error.message ? error.message : "A network or connection problem prevented the request.";
      contactStatus.textContent = `Sorry, we couldn't send your message. ${reason} Please email zonestudiophotographey@gmail.com directly.`;
      contactStatus.classList.add("is-error");
    } finally {
      contactSubmit.disabled = false;
    }
  });
}


// Portfolio sharing controls.
const shareModal = document.getElementById("shareProfile");
const shareOpen = document.getElementById("openShareProfile");
const shareClose = document.getElementById("closeShareProfile");
const shareCopy = document.getElementById("copyProfileLink");
const shareNative = document.getElementById("nativeShareProfile");
const shareStatus = document.getElementById("shareStatus");
const shareUrl = "https://mark-william-portfolio.mw872567.workers.dev/";

function closeShareDialog() {
  if (!shareModal) return;
  shareModal.hidden = true;
  shareOpen?.focus();
}
shareOpen?.addEventListener("click", () => {
  shareModal.hidden = false;
  shareClose?.focus();
});
shareClose?.addEventListener("click", closeShareDialog);
shareModal?.addEventListener("click", (event) => {
  if (event.target === shareModal) closeShareDialog();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && shareModal && !shareModal.hidden) closeShareDialog();
});
shareCopy?.addEventListener("click", async () => {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(shareUrl);
    } else {
      throw new Error("Clipboard API unavailable");
    }
    shareStatus.textContent = "Portfolio link copied. Paste it anywhere to share.";
  } catch (error) {
    // Fallback for browsers that block the Clipboard API or its permissions.
    const temporaryInput = document.createElement("textarea");
    temporaryInput.value = shareUrl;
    temporaryInput.setAttribute("readonly", "");
    temporaryInput.style.position = "fixed";
    temporaryInput.style.opacity = "0";
    document.body.appendChild(temporaryInput);
    temporaryInput.select();
    temporaryInput.setSelectionRange(0, temporaryInput.value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (fallbackError) {
      copied = false;
    }
    temporaryInput.remove();
    shareStatus.textContent = copied
      ? "Portfolio link copied. Paste it anywhere to share."
      : "Automatic copy was blocked. Please select and copy this link: " + shareUrl;
  }
});
shareNative?.addEventListener("click", async () => {
  if (!navigator.share) {
    shareStatus.textContent = "Your browser does not support the share menu. Use WhatsApp, email or Copy Profile Link.";
    return;
  }
  try {
    await navigator.share({ title: "Mark William Hakim Adolfo — Portfolio", text: "Explore my professional portfolio.", url: shareUrl });
  } catch (error) {
    if (error.name !== "AbortError") shareStatus.textContent = "Sharing could not be completed. Please try another option.";
  }
});

const downloadPortfolioQR = document.getElementById("downloadPortfolioQR");
downloadPortfolioQR?.addEventListener("click", () => {
  if (typeof QRCode === "undefined") {
    if (shareStatus) shareStatus.textContent = "QR generator is still loading. Please try again in a moment.";
    return;
  }
  downloadPortfolioQR.disabled = true;
  downloadPortfolioQR.textContent = "Preparing QR Code...";
  try {
    const qrContainer = document.createElement("div");
    qrContainer.style.position = "fixed";
    qrContainer.style.left = "-9999px";
    qrContainer.style.top = "0";
    document.body.appendChild(qrContainer);
    new QRCode(qrContainer, {
      text: shareUrl,
      width: 800,
      height: 800,
      colorDark: "#000000",
      colorLight: "#ffffff",
      correctLevel: QRCode.CorrectLevel.H
    });
    const qrCanvas = qrContainer.querySelector("canvas");
    if (!qrCanvas) throw new Error("QR canvas was not created");
    const downloadLink = document.createElement("a");
    downloadLink.href = qrCanvas.toDataURL("image/png");
    downloadLink.download = "Mark-William-Portfolio-QR.png";
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    qrContainer.remove();
    if (shareStatus) shareStatus.textContent = "Your portfolio QR code has been downloaded.";
  } catch (error) {
    console.error("QR download failed:", error);
    if (shareStatus) shareStatus.textContent = "The QR code could not be generated. Please refresh the page and try again.";
  } finally {
    downloadPortfolioQR.disabled = false;
    downloadPortfolioQR.textContent = "Download QR Code";
  }
});


// Subtle cinematic motion: reveal content as it enters view.
(() => {
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;
  const items = document.querySelectorAll('.about-highlight, .skill-group, .project-card, .zone-service, .testimonial-card, .stat-card, .about-image-wrap');
  items.forEach((item, index) => { item.classList.add('motion-reveal'); item.style.setProperty('--motion-delay', ((index % 4) * 75) + 'ms'); });
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('motion-visible'); observer.unobserve(entry.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
  items.forEach((item) => revealObserver.observe(item));
})();
