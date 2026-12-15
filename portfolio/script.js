"use strict";

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const copyButton = document.querySelector(".copy-email");
const toast = document.querySelector(".toast");
const yearEl = document.querySelector("#current-year");

if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navigation.classList.toggle("open", !isOpen);
  });

  navigation.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navigation.classList.remove("open");
    });
  });
}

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
