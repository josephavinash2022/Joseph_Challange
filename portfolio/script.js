"use strict";

const siteHeader = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const copyButton = document.querySelector(".copy-email");
const toast = document.querySelector(".toast");
const yearEl = document.querySelector("#current-year");

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

// Header scroll surface
window.addEventListener("scroll", () => {
  if (siteHeader) siteHeader.classList.toggle("is-scrolled", window.scrollY > 12);
}, { passive: true });

// Mobile menu
if (menuToggle && navigation) {
  const closeNav = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("open");
  };
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("open", !isOpen);
  });
  navLinks.forEach((link) => link.addEventListener("click", closeNav));
}

// Sliding active indicator in desktop nav
const indicator = document.querySelector(".nav-indicator");
function moveIndicator(link) {
  if (!indicator || !link || !navigation || window.innerWidth <= 960) return;
  const navRect = navigation.getBoundingClientRect();
  const rect = link.getBoundingClientRect();
  indicator.style.setProperty("--indicator-x", `${rect.left - navRect.left}px`);
  indicator.style.width = `${rect.width}px`;
}

const initialActive = document.querySelector(".nav-link.active");
if (initialActive) requestAnimationFrame(() => moveIndicator(initialActive));
window.addEventListener("resize", () => {
  const active = document.querySelector(".nav-link.active");
  if (active) moveIndicator(active);
});

const observedSections = navLinks
  .map((l) => document.querySelector(l.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && observedSections.length) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          const match = link.getAttribute("href") === id;
          link.classList.toggle("active", match);
          if (match) moveIndicator(link);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );
  observedSections.forEach((sec) => navObserver.observe(sec));
}

// Scroll reveal
const revealEls = document.querySelectorAll("[data-reveal]");
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.documentElement.classList.add("reveal-ready");
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.1 }
  );
  revealEls.forEach((el) => revealObserver.observe(el));
}

// Interactive FinPay screenshot gallery
const galleryTabs = document.querySelectorAll(".gallery-tab");
const galleryImg = document.querySelector("#finpay-gallery-img");
const galleryCaption = document.querySelector("#finpay-gallery-caption");

galleryTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    galleryTabs.forEach((t) => {
      t.classList.remove("active");
      t.setAttribute("aria-selected", "false");
    });
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    if (galleryImg) {
      galleryImg.src = tab.getAttribute("data-src");
      galleryImg.alt = tab.getAttribute("data-alt");
    }
    if (galleryCaption) {
      galleryCaption.textContent = tab.getAttribute("data-caption");
    }
  });
});

// Copy email toast
if (copyButton && toast) {
  let timer;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("avinashyeruva541@gmail.com");
      toast.textContent = "Email address copied.";
      toast.classList.add("visible");
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove("visible"), 2200);
    } catch {
      toast.textContent = "Copy unavailable — use avinashyeruva541@gmail.com";
      toast.classList.add("visible");
    }
  });
}
