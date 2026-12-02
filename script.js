const home = document.querySelector("#home");
const floorplan = document.querySelector(".floorplan-wrap");
const roomPages = [...document.querySelectorAll(".room-page")];
const roomLinks = [...document.querySelectorAll(".room-link")];
const previewLabel = document.querySelector("#preview-label");
const previewImage = document.querySelector("#preview-image");
const previewButton = document.querySelector("[data-open-room]");
const photos = {
  prologue: {
    label: "Prologue",
    src: "assets/prologue-photo.jpeg",
    alt: "A hazy black and white landscape.",
  },
  swimming: {
    label: "Swimming",
    src: "assets/swimming-team.jpeg",
    alt: "The swim team gathered together in the pool.",
  },
  debate: {
    label: "Debate",
    src: "assets/debate-photo.jpeg",
    alt: "Students receiving certificates at a community awards event.",
  },
  friends: {
    label: "Friends",
    src: "assets/friends-photo.jpeg",
    alt: "Friends posing together outdoors.",
  },
  family: {
    label: "Family",
    src: "assets/family-photo.jpeg",
    alt: "A family gathered together on a couch.",
  },
  music: {
    label: "Music",
    src: "assets/music-photo.jpeg",
    alt: "A student music group standing with their teacher and instruments.",
  },
};

let previewPinned = false;
let previewRoom = null;
let hoveredRoom = null;
let previewHoverRoom = null;
let focusedRoom = null;
let selectedRoom = null;

function updateRooms() {
  const activeRoom = hoveredRoom || focusedRoom || selectedRoom;
  if (activeRoom) floorplan.dataset.active = activeRoom;
  else delete floorplan.dataset.active;

  roomLinks.forEach((button) => {
    button.setAttribute("aria-pressed", String(selectedRoom === button.dataset.room));
  });

  const focusedPhoto = photos[focusedRoom] ? focusedRoom : null;
  const nextPreview = previewPinned ? previewRoom : focusedPhoto || previewHoverRoom;
  const photo = photos[nextPreview];
  if (photo) {
    previewLabel.textContent = photo.label;
    previewImage.src = photo.src;
    previewImage.alt = photo.alt;
    previewButton.setAttribute("aria-label", `Open ${photo.label} page`);
    previewButton.dataset.page = nextPreview;
  }
  home.classList.toggle("preview-active", Boolean(photo));
}

function showPage(page, updateHistory = true) {
  const room = roomPages.find((section) => section.id === page);
  const activePage = room ? page : "home";
  home.hidden = activePage !== "home";
  roomPages.forEach((section) => {
    section.hidden = section.id !== activePage;
  });

  const title = activePage === "home" ? "Titus Er — Rooms" : `${photos[activePage]?.label || "Room"} — Titus Er`;
  document.title = title;
  if (updateHistory) {
    const nextHash = activePage === "home" ? "#home" : `#${activePage}`;
    if (location.hash !== nextHash) history.pushState({ page: activePage }, "", nextHash);
  }
  window.scrollTo(0, 0);
}

document.querySelectorAll("[data-open-room]").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.page || "swimming"));
});
document.querySelectorAll("[data-open-home]").forEach((button) => {
  button.addEventListener("click", () => showPage("home"));
});

roomLinks.forEach((button) => {
  const room = button.dataset.room;
  button.addEventListener("pointerenter", () => {
    hoveredRoom = room;
    previewHoverRoom = photos[room] ? room : null;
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
    if (photos[room] && selectedRoom === room) {
      previewPinned = true;
      previewRoom = room;
    } else {
      previewPinned = false;
      previewRoom = null;
    }
    updateRooms();
  });
});

home.addEventListener("pointerleave", () => {
  hoveredRoom = null;
  previewHoverRoom = null;
  updateRooms();
});
window.addEventListener("popstate", () => showPage(location.hash.slice(1) || "home", false));
showPage(location.hash.slice(1) || "home", false);
