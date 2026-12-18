const home = document.querySelector("#home");
const floorplan = document.querySelector(".floorplan-wrap");
const floorplanGraphic = document.querySelector(".floorplan");
const roomPages = [...document.querySelectorAll(".room-page")];
const roomLinks = [...document.querySelectorAll(".room-link")];
const previewLabel = document.querySelector("#preview-label");
const previewImage = document.querySelector("#preview-image");
const previewButton = document.querySelector("[data-open-room]");
const ageSlider = document.querySelector("#age-slider");
const ageValue = document.querySelector("#age-value");
const roomStartAges = { prologue: 1, swimming: 6, music: 7, debate: 12, investing: 16 };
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
    src: "assets/debate-awards-team.jpeg",
    alt: "Debaters and coaches celebrating an award on stage.",
  },
  investing: {
    label: "Investing",
    src: "assets/investing-event-conversation.jpeg",
    alt: "Titus and his mentor at an investing convention.",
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

function applyAgeLayout() {
  const age = Number(ageSlider.value);
  ageValue.value = age;
  ageValue.textContent = age;
  const visibleRooms = new Set(
    Object.entries(roomStartAges)
      .filter(([, startAge]) => age >= startAge)
      .map(([room]) => room),
  );

  roomLinks.forEach((button) => {
    button.hidden = !visibleRooms.has(button.dataset.room);
  });

  document.querySelectorAll(".room-highlight").forEach((highlight) => {
    highlight.style.display = visibleRooms.has(highlight.dataset.room) ? "" : "none";
  });

  const svg = floorplanGraphic.contentDocument;
  svg?.querySelectorAll(".room-shell, .room-art, .room-art-label").forEach((item) => {
    const room = item.dataset.floorplanRoom || item.id.replace("room-art-", "");
    item.classList.toggle("is-hidden", !visibleRooms.has(room));
  });

  const visibleShells = [...(svg?.querySelectorAll(".room-shell") || [])]
    .filter((shell) => visibleRooms.has(shell.dataset.floorplanRoom));
  if (visibleShells.length) {
    const roomBounds = visibleShells.map((shell) => ({
      x: Number(shell.getAttribute("x")),
      y: Number(shell.getAttribute("y")),
      width: Number(shell.getAttribute("width")),
      height: Number(shell.getAttribute("height")),
    }));
    const padding = 6;
    const left = Math.min(...roomBounds.map((bounds) => bounds.x)) - padding;
    const top = Math.min(...roomBounds.map((bounds) => bounds.y)) - padding;
    const right = Math.max(...roomBounds.map((bounds) => bounds.x + bounds.width)) + padding;
    const bottom = Math.max(...roomBounds.map((bounds) => bounds.y + bounds.height)) + padding;
    const width = right - left;
    const height = bottom - top;
    const availableWidth = window.matchMedia("(max-width: 700px)").matches
      ? window.innerWidth - 32
      : window.innerWidth * 0.799 - 32;
    const scale = Math.max(
      0.1,
      Math.min(0.76, availableWidth / width, (window.innerHeight - 120) / height),
    );

    svg.documentElement.setAttribute("viewBox", `${left} ${top} ${width} ${height}`);
    floorplan.querySelector(".floorplan-highlights").setAttribute("viewBox", `${left} ${top} ${width} ${height}`);
    floorplanGraphic.style.width = `${width * scale}px`;
    floorplanGraphic.style.height = `${height * scale}px`;
    floorplan.style.width = `${width * scale}px`;
    floorplan.style.height = `${height * scale}px`;

    roomLinks.forEach((button) => {
      const shell = visibleShells.find((item) => item.dataset.floorplanRoom === button.dataset.room);
      if (!shell) return;
      const x = Number(shell.getAttribute("x"));
      const y = Number(shell.getAttribute("y"));
      const roomWidth = Number(shell.getAttribute("width"));
      const roomHeight = Number(shell.getAttribute("height"));
      button.style.left = `${((x - left) / width) * 100}%`;
      button.style.top = `${((y - top) / height) * 100}%`;
      button.style.width = `${(roomWidth / width) * 100}%`;
      button.style.height = `${(roomHeight / height) * 100}%`;
    });
  }

  if (selectedRoom && !visibleRooms.has(selectedRoom)) {
    selectedRoom = null;
    previewPinned = false;
    previewRoom = null;
    previewHoverRoom = null;
  }
  updateRooms();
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
    { src: "assets/music-orchestra-5.heic", alt: "Orchestra friends sharing a moment together." },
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
ageSlider.addEventListener("input", applyAgeLayout);
floorplanGraphic.addEventListener("load", applyAgeLayout);
window.addEventListener("resize", applyAgeLayout);
applyAgeLayout();
showPage(location.hash.slice(1) || "home", false);
