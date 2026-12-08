(function () {
const SUPABASE_URL = "https://opalfloqlzokpfdwnntm.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_OqfhGilRW6MONSR9U858Ew_iE_lg6MU";
const PASSWORD_KEY = "iitbmo_oc_password";

const lock = document.getElementById("admin-lock");
const panel = document.getElementById("admin-panel");
const unlockForm = document.getElementById("unlock-form");
const unlockError = document.getElementById("unlock-error");
const form = document.getElementById("announcement-form");
const status = document.getElementById("save-status");
const list = document.getElementById("admin-announcements");
const cancelEdit = document.getElementById("cancel-edit");

const supabase = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;
const PASSWORD = "iitbmo_27_5";

function formatAnnouncementDate(item) {
  if (item.event_date) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata"
    }).format(new Date(`${item.event_date}T12:00:00+05:30`));
  }

  if (item.created_at) {
    return `${new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata"
    }).format(new Date(item.created_at))} IST`;
  }

  return "Announcement";
}

function getPassword() {
  return sessionStorage.getItem(PASSWORD_KEY) || "";
}

function showPanel(password) {
  sessionStorage.setItem(PASSWORD_KEY, password);
  lock.hidden = true;
  panel.hidden = false;
  loadAdminAnnouncements();
}

function resetForm() {
  form.reset();
  document.getElementById("announcement-id").value = "";
  document.getElementById("save-button").textContent = "Publish announcement";
  cancelEdit.hidden = true;
  status.textContent = "";
}

cancelEdit.addEventListener("click", resetForm);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  status.textContent = "Saving...";
  if (!supabase) {
    status.textContent = "Could not connect to Supabase.";
    return;
  }

  const id = document.getElementById("announcement-id").value;
  const payload = {
    p_password: getPassword(),
    p_title: document.getElementById("announcement-title").value.trim(),
    p_description: document.getElementById("announcement-description").value.trim(),
    p_event_date: document.getElementById("announcement-date").value || null,
    p_link: document.getElementById("announcement-link").value.trim() || null
  };

  let result;
  if (id) {
    result = await supabase.rpc("update_announcement", { p_id: Number(id), ...payload });
  } else {
    result = await supabase.rpc("create_announcement", payload);
  }

  if (result.error) {
    status.textContent = "Could not save. Check the password and database setup.";
    return;
  }

  resetForm();
  status.textContent = "Announcement saved.";
  await loadAdminAnnouncements();
});

async function loadAdminAnnouncements() {
  if (!supabase) {
    list.textContent = "Could not connect to Supabase.";
    return;
  }
  const { data, error } = await supabase
    .from("announcements")
    .select("id,title,description,link_url,event_date,created_at")
    .order("event_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Could not load announcements.";
    return;
  }

  list.replaceChildren();
  data.forEach((item) => {
    const article = document.createElement("article");
    article.className = "admin-item";

    const details = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description || "";
    details.append(title, description);
    const date = document.createElement("time");
    date.dateTime = item.event_date || item.created_at || "";
    date.textContent = formatAnnouncementDate(item);
    details.appendChild(date);

    const actions = document.createElement("div");
    actions.className = "admin-item-actions";

    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "admin-small-button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => {
      document.getElementById("announcement-id").value = item.id;
      document.getElementById("announcement-title").value = item.title;
      document.getElementById("announcement-description").value = item.description || "";
      document.getElementById("announcement-date").value = item.event_date || "";
      document.getElementById("announcement-link").value = item.link_url || "";
      document.getElementById("save-button").textContent = "Save changes";
      cancelEdit.hidden = false;
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "admin-small-button danger";
    remove.textContent = "Delete";
    remove.addEventListener("click", async () => {
      if (!window.confirm(`Delete "${item.title}"?`)) return;
      const { error: deleteError } = await supabase.rpc("delete_announcement", {
        p_password: getPassword(),
        p_id: item.id
      });
      if (deleteError) {
        window.alert("Could not delete announcement.");
        return;
      }
      await loadAdminAnnouncements();
    });

    actions.append(edit, remove);
    article.append(details, actions);
    list.appendChild(article);
  });
}
}());
