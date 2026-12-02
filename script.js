const home = document.querySelector("#home");
const swimming = document.querySelector("#swimming");
const roomLink = document.querySelector(".room-link");
let previewPinned = false;

function setPreview(show) {
  home.classList.toggle("preview-active", show);
  roomLink.setAttribute("aria-pressed", String(previewPinned));
}

function showPage(page, updateHistory = true) {
  const showSwimming = page === "swimming";
  home.hidden = showSwimming;
  swimming.hidden = !showSwimming;
  document.title = showSwimming ? "Swimming — Titus Er" : "Titus Er — Rooms";
  if (updateHistory) {
    const nextHash = showSwimming ? "#swimming" : "#home";
    if (location.hash !== nextHash) history.pushState({ page }, "", nextHash);
  }
  window.scrollTo(0, 0);
}

document.querySelectorAll("[data-open-swimming]").forEach((button) => {
  button.addEventListener("click", () => showPage("swimming"));
});
document.querySelectorAll("[data-open-home]").forEach((button) => {
  button.addEventListener("click", () => showPage("home"));
});
roomLink.addEventListener("pointerenter", () => setPreview(true));
roomLink.addEventListener("focus", () => setPreview(true));
roomLink.addEventListener("click", () => {
  previewPinned = !previewPinned;
  setPreview(previewPinned || home.matches(":hover"));
});
home.addEventListener("pointerleave", () => {
  if (!previewPinned) setPreview(false);
});
roomLink.addEventListener("blur", () => {
  if (!previewPinned) setPreview(false);
});
window.addEventListener("popstate", () => showPage(location.hash === "#swimming" ? "swimming" : "home", false));
showPage(location.hash === "#swimming" ? "swimming" : "home", false);
