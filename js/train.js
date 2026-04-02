export function attachTrainControls() {
  const trainSection = document.querySelector(".train");
  const trainImage = document.querySelector(".train-image");
  const moveLeftButton = document.querySelector(".train-button-left");
  const moveRightButton = document.querySelector(".train-button-right");
  const arrowSvg = document.querySelector(".growth-arrow-svg");

  if (!trainSection || !trainImage) return;

  let currentX = 0;
  const step = 80;
  const minX = -240;
  let isLeaving = false;

  function getMaxInsideX() {
    const sectionWidth = trainSection.clientWidth;
    const trainWidth = trainImage.offsetWidth;

    return Math.max(0, sectionWidth - trainWidth);
  }

  function getExitX() {
    const trainWidth = trainImage.offsetWidth;

    /* one full train width outside + a little extra */
    return getMaxInsideX() + trainWidth + 80;
  }

  function updateTrainPosition() {
    trainImage.style.transform = `translateX(${currentX}px)`;
  }

  function animateArrow() {
    if (!arrowSvg) return;

    arrowSvg.classList.remove("arrow-animate");
    requestAnimationFrame(() => {
      arrowSvg.classList.add("arrow-animate");
    });
  }

  function scrollNextScreen() {
    window.scrollBy({
      top: window.innerHeight,
      behavior: "smooth",
    });
  }

  function leaveScene() {
    if (isLeaving) return;
    isLeaving = true;

    trainImage.style.transition = "transform 1.6s ease-in-out";

    currentX = getExitX();
    updateTrainPosition();
    animateArrow();

    setTimeout(() => {
      scrollNextScreen();
    }, 1650);
  }

  function moveTrain(direction) {
    if (isLeaving) return;

    const maxInsideX = getMaxInsideX();

    if (direction === "right") {
      const nextX = currentX + step;

      /* allow going a bit past the visible edge */
      if (nextX <= maxInsideX + 120) {
        currentX = nextX;
        updateTrainPosition();
        animateArrow();
      } else {
        leaveScene();
      }
    } else if (direction === "left") {
      currentX = Math.max(currentX - step, minX);
      updateTrainPosition();
      animateArrow();
    }
  }

  updateTrainPosition();

  moveRightButton?.addEventListener("click", () => moveTrain("right"));
  moveLeftButton?.addEventListener("click", () => moveTrain("left"));
}
