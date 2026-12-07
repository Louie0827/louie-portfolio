const root = document.documentElement;
const themeSwitch = document.getElementById("themeSwitch");
const themeThumb = document.getElementById("themeThumb");
const themeOptions = Array.from(document.querySelectorAll(".theme-option"));
const savedTheme = localStorage.getItem("portfolio-theme") || "system";

function positionThemeThumb(activeOption) {
  if (!themeSwitch || !themeThumb || !activeOption) return;
  const switchRect = themeSwitch.getBoundingClientRect();
  const optionRect = activeOption.getBoundingClientRect();
  const offsetX = optionRect.left - switchRect.left - themeSwitch.clientLeft;
  themeThumb.style.width = `${optionRect.width}px`;
  themeThumb.style.transform = `translateX(${offsetX}px)`;
  themeThumb.style.opacity = "1";
}

function applyTheme(value, persist = true) {
  const validValue = ["system", "dark", "light"].includes(value) ? value : "system";
  root.dataset.theme = validValue;
  if (persist) {
    localStorage.setItem("portfolio-theme", validValue);
  }
  let activeOption = themeOptions[0];
  themeOptions.forEach(option => {
    const selected = option.dataset.themeValue === validValue;
    option.setAttribute("aria-checked", String(selected));
    if (selected) activeOption = option;
  });
  positionThemeThumb(activeOption);
}

applyTheme(savedTheme, false);

themeOptions.forEach((option, index) => {
  option.addEventListener("click", () => {
    applyTheme(option.dataset.themeValue);
  });
  option.addEventListener("keydown", event => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const nextOption = themeOptions[(index + step + themeOptions.length) % themeOptions.length];
    nextOption.focus();
    applyTheme(nextOption.dataset.themeValue);
  });
});

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navItems = Array.from(navLinks.querySelectorAll("a[href^='#']"));
const navIndicator = document.getElementById("navIndicator");
const scrollProgress = document.getElementById("scrollProgress");
const siteHeader = document.querySelector(".site-header");

menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});

navItems.forEach(link => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    setActiveNav(link);
  });
});

const sections = navItems
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let activeNavLink = navItems[0] || null;
let hoveredNavLink = null;

function positionNavIndicator(targetLink) {
  if (!navIndicator || !targetLink || window.innerWidth <= 700) {
    if (navIndicator) navIndicator.style.opacity = "0";
    return;
  }
  const navRect = navLinks.getBoundingClientRect();
  const linkRect = targetLink.getBoundingClientRect();
  const offsetX = linkRect.left - navRect.left;
  navIndicator.style.width = `${linkRect.width}px`;
  navIndicator.style.transform = `translateX(${offsetX}px)`;
  navIndicator.style.opacity = "1";
}

function setActiveNav(nextLink) {
  if (!nextLink) return;
  activeNavLink = nextLink;
  navItems.forEach(link => {
    const isActive = link === nextLink;
    link.classList.toggle("active", isActive);
    if (isActive) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });
  positionNavIndicator(hoveredNavLink || activeNavLink);
}

navItems.forEach(link => {
  link.addEventListener("mouseenter", () => {
    hoveredNavLink = link;
    positionNavIndicator(link);
  });
  link.addEventListener("focus", () => {
    hoveredNavLink = link;
    positionNavIndicator(link);
  });
});

navLinks.addEventListener("mouseleave", () => {
  hoveredNavLink = null;
  positionNavIndicator(activeNavLink);
});

navLinks.addEventListener("focusout", event => {
  if (!navLinks.contains(event.relatedTarget)) {
    hoveredNavLink = null;
    positionNavIndicator(activeNavLink);
  }
});

let scrollTicking = false;

function updateScrollTracking() {
  scrollTicking = false;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
  if (scrollProgress) {
    scrollProgress.style.setProperty("--scroll-progress", progress.toFixed(4));
  }

  const headerOffset = (siteHeader ? siteHeader.offsetHeight : 76) + 48;
  const scrollPosition = window.scrollY + headerOffset;
  const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

  let currentSection = sections[0];
  if (nearBottom && sections.length > 0) {
    currentSection = sections[sections.length - 1];
  } else {
    for (const section of sections) {
      if (section.offsetTop <= scrollPosition) {
        currentSection = section;
      }
    }
  }

  if (currentSection) {
    const matchingLink = navItems.find(link => link.getAttribute("href") === `#${currentSection.id}`);
    if (matchingLink && matchingLink !== activeNavLink) {
      setActiveNav(matchingLink);
    }
  }
}

function requestScrollUpdate() {
  if (!scrollTicking) {
    scrollTicking = true;
    window.requestAnimationFrame(updateScrollTracking);
  }
}

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("resize", () => {
  positionNavIndicator(hoveredNavLink || activeNavLink);
  const currentThemeBtn = themeOptions.find(opt => opt.getAttribute("aria-checked") === "true");
  positionThemeThumb(currentThemeBtn);
  requestScrollUpdate();
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    positionNavIndicator(hoveredNavLink || activeNavLink);
    const currentThemeBtn = themeOptions.find(opt => opt.getAttribute("aria-checked") === "true");
    positionThemeThumb(currentThemeBtn);
  });
}

updateScrollTracking();
positionNavIndicator(activeNavLink);

// Optional subtle hover tone. Browsers only play audio after the visitor enables it.
const soundToggle = document.getElementById("soundToggle");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
let soundEnabled = false;
let audioContext;
let soundPulseTimer;

function triggerSoundBars() {
  if (!soundToggle) return;
  soundToggle.classList.remove("is-playing");
  void soundToggle.offsetWidth;
  soundToggle.classList.add("is-playing");
  clearTimeout(soundPulseTimer);
  soundPulseTimer = setTimeout(() => {
    soundToggle.classList.remove("is-playing");
  }, 190);
}

function playHoverTone() {
  if (!soundEnabled || window.innerWidth <= 700 || !canHover.matches) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 620;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.025, audioContext.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.055);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.06);
    triggerSoundBars();
  } catch (_) { /* Audio is optional; the site remains usable without it. */ }
}

if (soundToggle) {
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    if (soundEnabled) {
      playHoverTone();
    } else {
      clearTimeout(soundPulseTimer);
      soundToggle.classList.remove("is-playing");
    }
  });
}

document.querySelectorAll("a, button, .project-card, .cert-card").forEach(el => {
  el.addEventListener("mouseenter", playHoverTone);
});

// Show initials until a real profile image is added.
const profileFrame = document.getElementById("profileFrame");
const profileImage = document.getElementById("profileImage");
const profilePlaceholder = document.getElementById("profilePlaceholder");
profileImage.addEventListener("load", () => { profilePlaceholder.hidden = true; });
if (profileImage.complete && profileImage.naturalWidth > 0) profilePlaceholder.hidden = true;

if (profileFrame) {
  let lastPointerType = "";
  profileFrame.addEventListener("pointerdown", event => {
    lastPointerType = event.pointerType || "";
  });
  profileFrame.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" && window.innerWidth > 700) {
      profileFrame.classList.add("is-alt");
      playHoverTone();
    }
  });
  profileFrame.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse" && window.innerWidth > 700) {
      profileFrame.classList.remove("is-alt");
    }
  });
  profileFrame.addEventListener("click", () => {
    if (lastPointerType !== "mouse" || window.innerWidth <= 700 || !canHover.matches) {
      profileFrame.classList.toggle("is-alt");
    }
    lastPointerType = "";
  });
}
