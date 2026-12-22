import "./styles.css";

/* -------------------------------------------------------------------------
   Scroll reveal
   ---------------------------------------------------------------------- */

const revealElements = Array.from(document.querySelectorAll("[data-reveal]"));

revealElements.forEach((element) => {
  const delay = element.dataset.delay;
  if (delay) {
    element.style.setProperty("--reveal-delay", `${delay}ms`);
  }
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -9% 0px", threshold: 0.12 }
  );

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

/* -------------------------------------------------------------------------
   Gentle image parallax
   ---------------------------------------------------------------------- */

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const narrowViewport = window.matchMedia("(max-width: 720px)");

const parallaxItems = Array.from(document.querySelectorAll("[data-parallax]"))
  .map((element) => {
    const image = element.querySelector("img");
    const speed = Number.parseFloat(element.dataset.parallax);

    if (!image || Number.isNaN(speed)) return null;

    return {
      element,
      image,
      speed: Math.min(speed, 0.08),
    };
  })
  .filter(Boolean);

let frameRequested = false;

function renderParallax() {
  frameRequested = false;

  if (reducedMotion.matches || narrowViewport.matches) {
    parallaxItems.forEach(({ image }) => {
      image.style.transform = "";
    });
    return;
  }

  const viewportHeight = window.innerHeight;

  parallaxItems.forEach(({ element, image, speed }) => {
    const rect = element.getBoundingClientRect();

    if (rect.bottom < -120 || rect.top > viewportHeight + 120) return;

    const distanceFromCentre =
      rect.top + rect.height / 2 - viewportHeight / 2;
    const shift = (distanceFromCentre / viewportHeight) * speed * rect.height;

    image.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(1.18)`;
  });
}

function requestParallax() {
  if (frameRequested) return;
  frameRequested = true;
  window.requestAnimationFrame(renderParallax);
}

window.addEventListener("scroll", requestParallax, { passive: true });
window.addEventListener("resize", requestParallax);
window.addEventListener("load", requestParallax);

requestParallax();
