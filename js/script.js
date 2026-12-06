const root = document.documentElement;
const themeSelect = document.getElementById("themeSelect");
const savedTheme = localStorage.getItem("portfolio-theme") || "system";
themeSelect.value = savedTheme;
themeSelect.addEventListener("change", () => {
  root.dataset.theme = themeSelect.value;
  localStorage.setItem("portfolio-theme", themeSelect.value);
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
  requestScrollUpdate();
});

if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => {
    positionNavIndicator(hoveredNavLink || activeNavLink);
  });
}

updateScrollTracking();
positionNavIndicator(activeNavLink);

// Optional subtle hover tone. Browsers only play audio after the visitor enables it.
const soundToggle = document.getElementById("soundToggle");
let soundEnabled = false;
let audioContext;
function playHoverTone() {
  if (!soundEnabled) return;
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
  } catch (_) { /* Audio is optional; the site remains usable without it. */ }
}
if (soundToggle) {
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    if (soundEnabled) playHoverTone();
  });
}
document.querySelectorAll("a, button, select, .project-card, .cert-card").forEach(el => {
  el.addEventListener("mouseenter", playHoverTone);
});

// Show initials until a real profile image is added.
const profileImage = document.getElementById("profileImage");
const profilePlaceholder = document.getElementById("profilePlaceholder");
profileImage.addEventListener("load", () => { profilePlaceholder.hidden = true; });
if (profileImage.complete && profileImage.naturalWidth > 0) profilePlaceholder.hidden = true;
