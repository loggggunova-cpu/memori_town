const svgCache = new Map();

async function fetchSvgText(src) {
  if (!svgCache.has(src)) {
    svgCache.set(
      src,
      fetch(src).then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load SVG: ${src}`);
        }
        return response.text();
      })
    );
  }

  return svgCache.get(src);
}

function createSvgNode(svgText) {
  const template = document.createElement("template");
  template.innerHTML = svgText.trim();

  const svg = template.content.querySelector("svg");

  if (!svg) {
    throw new Error("Loaded file does not contain an <svg> element.");
  }

  return svg;
}

export async function injectSvg(element, options = {}) {
  if (!element) {
    throw new Error("injectSvg: element is required.");
  }

  const src = options.src ?? element.dataset.svg;
  const className = options.className ?? element.dataset.svgClass ?? "";
  const onMount = options.onMount ?? null;

  if (!src) {
    throw new Error("injectSvg: src is required.");
  }

  const svgText = await fetchSvgText(src);
  const svg = createSvgNode(svgText).cloneNode(true);

  if (className) {
    svg.classList.add(...className.split(" ").filter(Boolean));
  }

  element.innerHTML = "";
  element.appendChild(svg);

  if (typeof onMount === "function") {
    onMount(svg, element);
  }

  return svg;
}

export async function injectSvgs(selector = "[data-svg]", options = {}) {
  const elements = document.querySelectorAll(selector);

  return Promise.all(
    [...elements].map((element) =>
      injectSvg(element, {
        src: options.src,
        className: options.className,
        onMount: options.onMount,
      })
    )
  );
}