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
menuToggle.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
navLinks.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
}));

// Optional subtle hover tone. Browsers only play audio after the visitor enables it.
const soundToggle = document.getElementById("soundToggle");
let audioContext;
function playHoverTone() {
  if (!soundToggle.checked) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 620;
    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.025, audioContext.currentTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.055);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(); oscillator.stop(audioContext.currentTime + 0.06);
  } catch (_) { /* Audio is optional; the site remains usable without it. */ }
}
document.querySelectorAll("a, button, select, .project-card").forEach(el => {
  el.addEventListener("mouseenter", playHoverTone);
});

// Show initials until a real profile image is added.
const profileImage = document.getElementById("profileImage");
const profilePlaceholder = document.getElementById("profilePlaceholder");
profileImage.addEventListener("load", () => { profilePlaceholder.hidden = true; });
if (profileImage.complete && profileImage.naturalWidth > 0) profilePlaceholder.hidden = true;
