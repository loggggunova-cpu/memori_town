export function initFooterRope() {
    const footer = document.querySelector("#footer");
    const container = footer?.querySelector(".footer-photos");
    const canvas = footer?.querySelector(".footer-rope-canvas");
    const leftAnchorEl = footer?.querySelector("#footer-rope-left");
    const rightAnchorEl = footer?.querySelector("#footer-rope-right");
    const pins = container?.querySelectorAll(".clothespin");

    if (
        !footer ||
        !container ||
        !canvas ||
        !leftAnchorEl ||
        !rightAnchorEl ||
        !pins?.length
    ) {
        return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function getPointRelativeToCanvas(el, canvasRect, yFactor = 0.5) {
        const rect = el.getBoundingClientRect();

        return {
            x: rect.left - canvasRect.left + rect.width / 2,
            y: rect.top - canvasRect.top + rect.height * yFactor,
        };
    }

    function getPinPoint(pin, canvasRect) {
        return getPointRelativeToCanvas(pin, canvasRect, 0.58);
    }

    function getAnchorPoint(anchorEl, canvasRect) {
        return getPointRelativeToCanvas(anchorEl, canvasRect, 0.5);
    }

    function setCanvasSize() {
        const rect = footer.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;

        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawSmoothRope(points) {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);

        for (let i = 0; i < points.length - 1; i++) {
            const current = points[i];
            const next = points[i + 1];
            const midX = (current.x + next.x) / 2;
            const midY = (current.y + next.y) / 2;

            ctx.quadraticCurveTo(current.x, current.y, midX, midY);
        }

        const last = points[points.length - 1];
        ctx.lineTo(last.x, last.y);
    }

    function drawTie(x, y, side = "left") {
        const dir = side === "left" ? 1 : -1;

        ctx.save();
        ctx.strokeStyle = "#E9E6E6";
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 10 * dir, y + 7, x + 2 * dir, y + 15);
        ctx.quadraticCurveTo(x - 4 * dir, y + 9, x + 8 * dir, y + 3);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x + 1, y - 1);
        ctx.quadraticCurveTo(x + 10 * dir, y + 5, x + 3 * dir, y + 13);
        ctx.quadraticCurveTo(x - 2 * dir, y + 8, x + 8 * dir, y + 3);
        ctx.strokeStyle = "rgba(255,255,255,0.28)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }

    function drawRope() {
        const canvasRect = canvas.getBoundingClientRect();

        const pinPoints = [...pins].map((pin) => getPinPoint(pin, canvasRect));
        if (pinPoints.length < 2) return;

        const leftAnchor = getAnchorPoint(leftAnchorEl, canvasRect);
        const rightAnchor = getAnchorPoint(rightAnchorEl, canvasRect);

        const ropePoints = [leftAnchor, ...pinPoints, rightAnchor];

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        drawSmoothRope(ropePoints);
        ctx.strokeStyle = "#E9E6E6";
        ctx.lineWidth = 4;
        ctx.stroke();

        drawSmoothRope(ropePoints);
        ctx.strokeStyle = "rgba(255,255,255,0.35)";
        ctx.lineWidth = 1.2;
        ctx.stroke();

        drawTie(leftAnchor.x, leftAnchor.y, "left");
        drawTie(rightAnchor.x, rightAnchor.y, "right");

        ctx.restore();
    }

    function render() {
        setCanvasSize();
        drawRope();
    }

    const images = footer.querySelectorAll("img");
    let resizeRaf = null;

    function onResize() {
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(render);
    }

    images.forEach((img) => {
        if (!img.complete) {
            img.addEventListener("load", render, { once: true });
        }
    });

    window.addEventListener("resize", onResize);
    render();
}
