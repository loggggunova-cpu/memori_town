export function initFilmStrip() {
    const cityWrap = document.querySelector(".city-wrap");
    const filmStrip = document.querySelector(".film-strip-svg");

    if (!filmStrip) return;

    const CITY_REVEAL_MS = 4800;
    const FILM_STRIP_SEQUENCE_MS = 6400;

    let hasStarted = false;

    // shake only after city reveal finishes
    setTimeout(() => {
        if (!hasStarted) {
            filmStrip.classList.add("is-ready");
        }
    }, CITY_REVEAL_MS);

    filmStrip.addEventListener("click", () => {
        if (hasStarted) return;

        hasStarted = true;

        // stop shaking
        filmStrip.classList.remove("is-ready");

        // start strip animation only now
        filmStrip.classList.add("is-playing");

        // scroll only after strip animation ends

        setTimeout(() => {
            document.querySelector("#train")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }, FILM_STRIP_SEQUENCE_MS);
    });
}
