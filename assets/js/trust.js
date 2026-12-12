/* Trusted By marquee: duplicates each logo group for a seamless loop and translates the label. */
const section = document.getElementById("trusted");
if (section) {
  section.querySelectorAll(".trust-track").forEach((track) => {
    const clone = track.querySelector(".trust-group").cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("img").forEach((img) => (img.alt = ""));
    track.append(clone);
  });
  const title = document.getElementById("trust-title");
  const labels = { en: "Trusted by", fr: "Ils m’ont fait confiance", ar: "وثقوا بي" };
  const setTitle = () => (title.textContent = labels[document.documentElement.lang] || labels.en);
  setTitle();
  document.addEventListener("langchange", setTitle);
}
