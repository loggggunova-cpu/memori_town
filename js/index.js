import { initMemoryGenerator } from "./balls.js";
import { initFilmStrip } from "./film-strip.js";
import { injectSvgs } from "./svg-loader.js";
import { attachTrainControls } from "./train.js";
import { initMaze } from "./maze.js";
import { initFooterRope } from "./rope.js";

document.addEventListener("DOMContentLoaded", initApp);

const CARD_FLIP_BACK_DELAY = 1800;
const CARD_RETURN_DURATION = 900;

export function initFlippableCards() {
  const cards = document.querySelectorAll(".cards .card");

  cards.forEach((card) => {
    let isLocked = false;

    card.addEventListener("click", () => {
      if (isLocked || card.classList.contains("is-flipped")) return;

      isLocked = true;
      card.classList.remove("is-returning");
      card.classList.add("is-flipped");

      setTimeout(() => {
        card.classList.remove("is-flipped");
        card.classList.add("is-returning");

        setTimeout(() => {
          card.classList.remove("is-returning");
          isLocked = false;
        }, CARD_RETURN_DURATION);
      }, CARD_FLIP_BACK_DELAY);
    });
  });
}

window.addEventListener("maze-won", () => {
  const photos = document.querySelectorAll(".footer-photo");
  photos.forEach((el, i) => {
    setTimeout(() => el.classList.add("revealed"), i * 200);
  });
});

async function initApp() {
  await initSvgs();
  attachTrainControls();
  initMemoryGenerator();
  initFlippableCards();
  initFilmStrip();
  initMaze();
  initFooterRope();
}

async function initSvgs() {
  await injectSvgs(".svg-slot", {
    onMount(svg, element) {
      svg.setAttribute("aria-hidden", "true");
    },
  });
}
