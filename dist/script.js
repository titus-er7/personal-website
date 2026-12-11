const home = document.querySelector("#home");
const floorplan = document.querySelector(".floorplan-wrap");
const floorplanImage = document.querySelector(".floorplan");
const originalFloorplanSrc = floorplanImage.getAttribute("src");
const perspectiveFloorplanSrc = floorplanImage.dataset.perspectiveSrc;
const roomPages = [...document.querySelectorAll(".room-page")];
const roomLinks = [...document.querySelectorAll(".room-link")];
const previewLabel = document.querySelector("#preview-label");
const previewImage = document.querySelector("#preview-image");
const previewButton = document.querySelector("[data-open-room]");
const sidebarTools = [...document.querySelectorAll("[data-sidebar-action]")];
const ageSlider = document.querySelector("#age-slider");
const debateAgeReveal = floorplan.querySelector(".debate-age-reveal");
const viewModes = ["furnish", "perspective"];

home.dataset.age = ageSlider.value;
function updateAge() {
  home.dataset.age = ageSlider.value;
  debateAgeReveal.classList.toggle("is-visible", ageSlider.value === "12");
}
ageSlider.addEventListener("input", updateAge);
ageSlider.addEventListener("change", updateAge);

function setFloorplanPerspective(enabled) {
  floorplanImage.src = enabled ? perspectiveFloorplanSrc : originalFloorplanSrc;
}
const photos = {
  prologue: {
    label: "Start Here",
    src: "assets/start-here-yorktown-family.jpeg",
    alt: "A family visiting aircraft aboard the USS Yorktown.",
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
let ignoredHoverRoom = null;
let ignoredFocusRoom = null;

function updateRooms() {
  const activeHover = hoveredRoom === ignoredHoverRoom ? null : hoveredRoom;
  const activeFocus = focusedRoom === ignoredFocusRoom ? null : focusedRoom;
  const activeRoom = activeHover || activeFocus || selectedRoom;
  if (activeRoom) floorplan.dataset.active = activeRoom;
  else delete floorplan.dataset.active;

  roomLinks.forEach((button) => {
    button.setAttribute("aria-pressed", String(selectedRoom === button.dataset.room));
  });

  const focusedPhoto = photos[activeFocus] ? activeFocus : null;
  const nextPreview = previewPinned ? previewRoom : focusedPhoto || previewHoverRoom;
  const photo = photos[nextPreview];
  if (photo) {
    previewLabel.textContent = photo.label.toLowerCase();
    previewImage.src = photo.src;
    previewImage.alt = photo.alt;
    previewButton.setAttribute("aria-label", `Open ${photo.label} page`);
    previewButton.dataset.page = nextPreview;
  }
  home.classList.toggle("preview-active", Boolean(photo));
  home.classList.toggle("room-interacting", Boolean(hoveredRoom || focusedRoom || selectedRoom));
}

function showPage(page, updateHistory = true) {
  const room = roomPages.find((section) => section.id === page);
  const activePage = room ? page : "home";
  home.hidden = activePage !== "home";
  roomPages.forEach((section) => {
    section.hidden = section.id !== activePage;
    if (section.hidden) {
      section.querySelectorAll("video").forEach((video) => video.pause());
    }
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

sidebarTools.forEach((button) => {
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    const action = button.dataset.sidebarAction;
    if (action === "discover" || action === "reset") {
      selectedRoom = null;
      previewPinned = false;
      previewRoom = null;
      previewHoverRoom = null;
      hoveredRoom = null;
      focusedRoom = null;
      ignoredHoverRoom = null;
      ignoredFocusRoom = null;
      ageSlider.value = "18";
      updateAge();
      viewModes.forEach((mode) => home.classList.remove(`${mode}-mode`));
      setFloorplanPerspective(false);
      sidebarTools.forEach((tool) => tool.setAttribute("aria-pressed", "false"));
      updateRooms();
      showPage("home");
      return;
    }

    const wasActive = home.classList.contains(`${action}-mode`);
    viewModes.forEach((mode) => home.classList.remove(`${mode}-mode`));
    sidebarTools.forEach((tool) => tool.setAttribute("aria-pressed", "false"));
    if (!wasActive) {
      home.classList.add(`${action}-mode`);
      button.setAttribute("aria-pressed", "true");
    }
    setFloorplanPerspective(home.classList.contains("perspective-mode"));
  });
});

roomLinks.forEach((button) => {
  const room = button.dataset.room;
  button.addEventListener("pointerenter", () => {
    hoveredRoom = room;
    if (ignoredHoverRoom !== room) ignoredHoverRoom = null;
    previewHoverRoom = photos[room] ? room : null;
    updateRooms();
  });
  button.addEventListener("pointerleave", () => {
    if (hoveredRoom === room) hoveredRoom = null;
    if (previewHoverRoom === room) previewHoverRoom = null;
    if (ignoredHoverRoom === room) ignoredHoverRoom = null;
    updateRooms();
  });
  button.addEventListener("focus", () => {
    focusedRoom = room;
    ignoredFocusRoom = null;
    updateRooms();
  });
  button.addEventListener("blur", () => {
    if (focusedRoom === room) focusedRoom = null;
    if (ignoredFocusRoom === room) ignoredFocusRoom = null;
    updateRooms();
  });
  button.addEventListener("click", () => {
    const isDeselecting = selectedRoom === room;
    selectedRoom = isDeselecting ? null : room;
    ignoredHoverRoom = isDeselecting ? room : null;
    ignoredFocusRoom = isDeselecting && focusedRoom === room ? room : null;
    if (photos[room] && selectedRoom === room) {
      previewPinned = true;
      previewRoom = room;
    } else {
      previewPinned = false;
      previewRoom = null;
      if (isDeselecting) previewHoverRoom = null;
    }
    updateRooms();
  });
});

home.addEventListener("click", (event) => {
  if (event.target.closest(".room-link, [data-open-room]")) return;
  selectedRoom = null;
  previewPinned = false;
  previewRoom = null;
  previewHoverRoom = null;
  ignoredHoverRoom = hoveredRoom;
  updateRooms();
});

const swimSlideshowPhotos = {
  action: [
    { src: "assets/swim-action-1.jpg", alt: "A swimmer in action during a race." },
    { src: "assets/swim-action-2.jpg", alt: "Swimmers waiting for a race at the pool." },
    { src: "assets/swim-action-3.jpg", alt: "A swimmer racing butterfly." },
  ],
  friends: [
    { src: "assets/swim-friend-1.jpg", alt: "Friends together after a swim meet." },
    { src: "assets/swim-friend-2.jpg", alt: "Swim teammates gathered together in the pool." },
    { src: "assets/swim-friend-3.jpg", alt: "Friends spending time together." },
    { src: "assets/swim-friend-4.jpg", alt: "Friends posing together after an event." },
    { src: "assets/swim-friend-5.jpg", alt: "Friends sharing a moment together." },
  ],
};

const musicSlideshowPhotos = {
  friends: [
    { src: "assets/music-orchestra-1.jpeg", alt: "Friends from orchestra gathered together at home." },
    { src: "assets/music-orchestra-2.jpeg", alt: "Orchestra friends sharing a meal around a table." },
    { src: "assets/music-orchestra-3.jpeg", alt: "Student musicians standing together backstage with their instruments." },
    { src: "assets/music-orchestra-4.jpeg", alt: "A group of student musicians celebrating with their teacher after a concert." },
  ],
};

document.querySelectorAll("[data-swim-slideshow]").forEach((slideshow) => {
  const images = swimSlideshowPhotos[slideshow.dataset.swimSlideshow];
  const image = slideshow.querySelector("img");
  const button = slideshow.querySelector(".swim-slide-next");
  let current = 0;

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    current = (current + 1) % images.length;
    image.src = images[current].src;
    image.alt = images[current].alt;
  });
});

document.querySelectorAll("[data-music-slideshow]").forEach((slideshow) => {
  const images = musicSlideshowPhotos[slideshow.dataset.musicSlideshow];
  const image = slideshow.querySelector("img");
  const button = slideshow.querySelector(".swim-slide-next");
  let current = 0;

  button.addEventListener("click", (event) => {
    event.stopPropagation();
    current = (current + 1) % images.length;
    image.src = images[current].src;
    image.alt = images[current].alt;
  });
});

document.querySelectorAll(".prologue-video").forEach((player) => {
  const video = player.querySelector("video");
  const playButton = player.querySelector(".prologue-play");
  playButton.addEventListener("click", async () => {
    try {
      await video.play();
    } catch {
      return;
    }

    const moveFocus = document.activeElement === playButton;
    video.controls = true;
    playButton.hidden = true;
    if (moveFocus) video.focus({ preventScroll: true });
  });
});

home.addEventListener("pointerleave", () => {
  hoveredRoom = null;
  previewHoverRoom = null;
  ignoredHoverRoom = null;
  updateRooms();
});
window.addEventListener("popstate", () => showPage(location.hash.slice(1) || "home", false));
showPage(location.hash.slice(1) || "home", false);
