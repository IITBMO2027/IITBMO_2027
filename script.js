const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");

document.body.classList.add("page-navigation");

menuButton?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
});

const pageElements = document.querySelectorAll("main > .hero, main > .dates, main > .quick-links, main > .content-section");

function showPage() {
  const pageId = window.location.hash.slice(1) || "home";
  const target = document.getElementById(pageId);
  pageElements.forEach((element) => {
    element.hidden = true;
  });

  if (!target || pageId === "home" || target === document.getElementById("resources")) {
    document.querySelectorAll("main > .hero, main > .dates, main > .quick-links").forEach((element) => {
      element.hidden = false;
    });
  } else if (target.matches("main > .dates, main > .content-section")) {
    target.hidden = false;
  } else {
    const page = target.closest("main > .content-section");
    if (page) page.hidden = false;
  }

  nav.classList.remove("open");
  menuButton?.setAttribute("aria-expanded", "false");
  window.scrollTo(0, 0);
}

document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || link.getAttribute("href") === "#") return;
  event.preventDefault();
  const destination = link.getAttribute("href");
  if (window.location.hash === destination) {
    showPage();
  } else {
    window.history.pushState(null, "", destination);
    showPage();
  }
});

window.addEventListener("popstate", showPage);
showPage();

const REGISTRATION_DEADLINE = "";

const countdownStatus = document.getElementById("countdown-status");
if (REGISTRATION_DEADLINE) {
  const deadline = new Date(REGISTRATION_DEADLINE);
  const updateCountdown = () => {
    const remaining = deadline.getTime() - Date.now();
    if (remaining <= 0) {
      countdownStatus.textContent = "Registration closed";
      return;
    }
    const days = Math.floor(remaining / 86400000);
    const hours = Math.floor((remaining % 86400000) / 3600000);
    const minutes = Math.floor((remaining % 3600000) / 60000);
    countdownStatus.textContent = `${days}d ${hours}h ${minutes}m`;
  };
  updateCountdown();
  setInterval(updateCountdown, 60000);
}

document.querySelectorAll("[data-placeholder-document]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    alert(`${link.dataset.placeholderDocument} will be available after the official document is released.`);
  });
});
