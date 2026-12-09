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

document.getElementById("year").textContent = new Date().getFullYear();

document.querySelectorAll("[data-project]").forEach((card) => {
  card.addEventListener("click", () => {
    const project = card.dataset.project;
    const businessEmail = document.querySelector('[data-contact-email="business"]');
    if (businessEmail) {
      businessEmail.href = `mailto:zonestudiophotography@gmail.com?subject=${encodeURIComponent(`Enquiry about ${project}`)}`;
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


// Submit portfolio enquiries to the Zone Studio business inbox.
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
      const formData = Object.fromEntries(new FormData(contactForm).entries());
      const response = await fetch(contactForm.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify(formData)
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("The form service returned an unexpected response. Please try again.");
      }

      // FormSubmit may return HTTP 200 even when it rejects a submission.
      if (!response.ok || result.success === "false" || result.success === false || result.success !== "true" && result.success !== true) {
        throw new Error(result.message || "The form service could not accept your message.");
      }

      contactStatus.textContent = "Thank you! Your message has been sent successfully.";
      contactStatus.classList.add("is-success");
      contactForm.reset();
    } catch (error) {
      const reason = error && error.message ? error.message : "A connection problem prevented the message from being sent.";
      contactStatus.textContent = `We couldn't send your message. ${reason} You can also email zonestudiophotography@gmail.com directly.`;
      contactStatus.classList.add("is-error");
    } finally {
      contactSubmit.disabled = false;
    }
  });
}
