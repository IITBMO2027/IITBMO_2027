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

const SUPABASE_URL = "https://opalfloqlzokpfdwnntm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_OqfhGilRW6MONSR9U858Ew_iE_lg6MU";

function formatAnnouncementDate(item) {
  if (item.event_date) {
    const date = new Date(`${item.event_date}T12:00:00+05:30`);
    return {
      dateTime: item.event_date,
      label: new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Kolkata"
      }).format(date)
    };
  }

  if (item.created_at) {
    const date = new Date(item.created_at);
    return {
      dateTime: item.created_at,
      label: `${new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Kolkata"
      }).format(date)} IST`
    };
  }

  return { dateTime: "", label: "Announcement" };
}

async function loadAnnouncements() {
  const list = document.getElementById("announcements-list");
  if (!list || !window.supabase) return;

  try {
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data, error } = await supabase
      .from("announcements")
      .select("id,title,description,link_url,event_date,created_at")
      .order("event_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (error) throw error;
    if (!data || data.length === 0) return;

    list.replaceChildren();
    data.forEach((item) => {
      const article = document.createElement("article");
      article.className = "announcement";

      const time = document.createElement("time");
      const announcementDate = formatAnnouncementDate(item);
      time.dateTime = announcementDate.dateTime;
      time.textContent = announcementDate.label;

      const content = document.createElement("div");
      const title = document.createElement("strong");
      title.textContent = item.title;
      content.appendChild(title);

      const description = document.createElement("p");
      description.textContent = item.description || "";
      content.appendChild(description);

      if (item.link_url) {
        const link = document.createElement("a");
        link.className = "inline-link";
        link.href = item.link_url;
        link.target = "_blank";
        link.rel = "noopener";
        link.textContent = "View details →";
        content.appendChild(link);
      }

      article.append(time, content);
      list.appendChild(article);
    });
  } catch (error) {
    console.error("Could not load announcements", error);
  }
}

loadAnnouncements();
