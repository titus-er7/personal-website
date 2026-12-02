const home = document.querySelector("#home");
const swimming = document.querySelector("#swimming");
const floorplan = document.querySelector(".floorplan-wrap");
const roomLinks = [...document.querySelectorAll(".room-link")];
let previewPinned = false;
let hoveredRoom = null;
let previewHover = false;
let focusedRoom = null;
let selectedRoom = null;

function updateRooms() {
  const activeRoom = hoveredRoom || focusedRoom || selectedRoom;
  if (activeRoom) floorplan.dataset.active = activeRoom;
  else delete floorplan.dataset.active;

  roomLinks.forEach((button) => {
    button.setAttribute("aria-pressed", String(selectedRoom === button.dataset.room));
  });

  const showPreview = previewPinned || previewHover || focusedRoom === "swimming";
  home.classList.toggle("preview-active", showPreview);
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
roomLinks.forEach((button) => {
  const room = button.dataset.room;
  button.addEventListener("pointerenter", () => {
    hoveredRoom = room;
    previewHover = room === "swimming";
    updateRooms();
  });
  button.addEventListener("pointerleave", () => {
    if (hoveredRoom === room) hoveredRoom = null;
    updateRooms();
  });
  button.addEventListener("focus", () => {
    focusedRoom = room;
    updateRooms();
  });
  button.addEventListener("blur", () => {
    if (focusedRoom === room) focusedRoom = null;
    updateRooms();
  });
  button.addEventListener("click", () => {
    selectedRoom = selectedRoom === room ? null : room;
    previewPinned = room === "swimming" && selectedRoom === room ? !previewPinned : false;
    updateRooms();
  });
});
home.addEventListener("pointerleave", () => {
  hoveredRoom = null;
  previewHover = false;
  updateRooms();
});
window.addEventListener("popstate", () => showPage(location.hash === "#swimming" ? "swimming" : "home", false));
showPage(location.hash === "#swimming" ? "swimming" : "home", false);
