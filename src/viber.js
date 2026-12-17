import { person } from "./data";

const isMobile = () =>
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");

/* Viber's chat link. The phone apps want the "+" encoded; Viber Desktop
   expects it as is. */
export function viberHref() {
  const intl = person.phoneIntl;
  return isMobile()
    ? `viber://chat?number=${encodeURIComponent(intl)}`
    : `viber://chat?number=${intl}`;
}

/* Click handler for Viber links: opens a Viber chat with me. If the app
   doesn't open (not installed), copies the number and explains what to do. */
export function openViber(e) {
  e.preventDefault();
  let opened = false;
  const markOpened = () => {
    opened = true;
  };
  // Leaving the page (the app taking over) blurs or hides it.
  window.addEventListener("blur", markOpened, { once: true });
  document.addEventListener("visibilitychange", markOpened, { once: true });

  window.location.href = viberHref();

  setTimeout(() => {
    window.removeEventListener("blur", markOpened);
    document.removeEventListener("visibilitychange", markOpened);
    if (opened) return;
    navigator.clipboard?.writeText(person.phoneIntl).catch(() => {});
    showToast();
  }, 1600);
}

function showToast() {
  document.querySelector(".viber-toast")?.remove();
  const toast = document.createElement("div");
  toast.className = "viber-toast";
  toast.setAttribute("role", "status");
  toast.innerHTML = `
    <strong>Viber didn't open</strong>
    <span>My number <b>${person.phone}</b> is copied. Open Viber, paste it and send me a message.</span>
    <a href="https://www.viber.com/download/" target="_blank" rel="noopener noreferrer">Get Viber</a>
    <button type="button" aria-label="Close">×</button>
  `;
  const close = () => {
    toast.classList.remove("is-shown");
    setTimeout(() => toast.remove(), 300);
  };
  toast.querySelector("button").addEventListener("click", close);
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("is-shown"));
  setTimeout(close, 7000);
}
