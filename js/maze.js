export function initMaze() {
  const SVG_W = 976;
  const SVG_H = 1002;
  const DISPLAY = 700;
  const SCALE = DISPLAY / SVG_W;

  const PAD_LEFT = 28;
  const PAD_RIGHT = 12;
  const PAD_TOP = 12;
  const PAD_BOTTOM = 34;

  const canvas = document.getElementById("maze-canvas");
  const photos = document.querySelectorAll(".footer-photo");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const mazeWidth = DISPLAY;
  const mazeHeight = Math.round(SVG_H * SCALE);

  canvas.width = mazeWidth + PAD_LEFT + PAD_RIGHT;
  canvas.height = mazeHeight + PAD_TOP + PAD_BOTTOM;

  const playerImage = new Image();
  let playerImageLoaded = false;
  playerImage.src = "./img/maze-player.svg";

  playerImage.onload = () => {
    playerImageLoaded = true;
  };

  const RAW =
    `M436.503 2.63078V176.407M782.491 179.75L783.391 357.38M873.69 82.3354V181.264M692.982 81.8831V184.797M609.512 84.3544V357.922M434.321 79.8496H166.787M966.889 996.416L6.53138 996.413M169.321 267.07L169.321 81.8307M4.57982 79.5876L94.214 80.0763M4.57982 260.211L94.214 260.7M4.57982 442.44L94.471 442.445M435.495 268.83L345.898 268.049M354.232 358.848L80.3089 357.41M260.472 356.913L260.472 179.481M519.081 277.669V88.3923M347.422 178.343L258.095 178.343M875.182 359.618L691.518 359.841M608.451 86.8396L516.607 86.1486M4.57982 801.59L265.879 802.448M2.44702 894.13H97.05M89.7644 718.207L177.083 718.207M263.431 896.983L263.431 804.616M346.917 994.397V796.9M964.316 996.416V900.33M2.57209 804.111V0M784.33 94.3775V2.62128M867.384 813.701L868.839 537.609M696.356 728.507L696.382 538.38M522.126 539.628V446.708M694.202 452.308V360.093M782.391 902.03L782.391 626.328M92.19 718.81L92.1899 444.737M261.491 894.561L166.789 894.561M442.45 892.561H349.295M702.387 269.401H611.735M516.169 812.097L430.306 812.097M603.68 900.695L515.199 900.695M700.993 817.739L700.993 911.62M517.982 809.663L517.982 898.052M605.913 897.992L605.913 994.902M4.96152 891.935V1002M432.953 635.528L432.953 810.168M256.639 635.528L256.64 729.41M435.587 266.06L435.587 450.438M703.418 817.234L610.764 817.234M174.955 621.753L174.658 716.414M348.593 175.712L348.593 268.049M174.497 548.884L174.497 360.446M608.753 542.657V592.815V820.01M76.8889 169.725L168.351 169.725M862.182 271.475H969.255M784.431 182.028H876.116M784.916 182.028H690.807M438.068 360.094H611.99M864.958 815.72H968.55M515.11 721.787H606.884M348.415 454.832L348.414 631.491M341.261 721.747L430.791 721.747M176.598 546.19L265.371 546.19M254.242 633.294H528.821M253.753 452.893L438.068 452.893M426.709 541.243L866.899 540.133M4.57982 2.62791H972.447L968.538 818.215M780.065 903.04L964.316 903.04M602.611 453.655H967.8`;

  function parsePaths(d) {
    const segs = [];
    const parts = d.split("M").filter(Boolean);

    for (const part of parts) {
      const nums = (str) => str.match(/-?\d+\.?\d*/g)?.map(Number) || [];
      const mStr = "M" + part;
      const tokens = mStr.trim().split(/(?=[MLHV])/);

      let cx = 0;
      let cy = 0;

      for (const tok of tokens) {
        const cmd = tok[0];
        const ns = nums(tok.slice(1));

        if (cmd === "M") {
          cx = ns[0];
          cy = ns[1];
        } else if (cmd === "L") {
          let prevX = cx;
          let prevY = cy;

          for (let i = 0; i < ns.length; i += 2) {
            const ex = ns[i];
            const ey = ns[i + 1];
            segs.push([prevX, prevY, ex, ey]);
            prevX = ex;
            prevY = ey;
          }

          cx = prevX;
          cy = prevY;
        } else if (cmd === "H") {
          for (const x of ns) {
            segs.push([cx, cy, x, cy]);
            cx = x;
          }
        } else if (cmd === "V") {
          for (const y of ns) {
            segs.push([cx, cy, cx, y]);
            cy = y;
          }
        }
      }
    }

    return segs;
  }

  const rawSegs = parsePaths(RAW);

  const walls = rawSegs.map(([x1, y1, x2, y2]) => [
    x1 * SCALE + PAD_LEFT,
    y1 * SCALE + PAD_TOP,
    x2 * SCALE + PAD_LEFT,
    y2 * SCALE + PAD_TOP,
  ]);

  const WALL_THICK = 5.14395 * SCALE;
  const HALF = WALL_THICK / 2 + 1;

  const pSize = 12;
  const playerDrawSize = 30;

  const startX = PAD_LEFT + 6;
  const startY = mazeHeight * 0.84 + PAD_TOP;

  const exitX = (972 - 10) * SCALE + PAD_LEFT;
  const exitY = (SVG_H - 20) * SCALE - PAD_TOP * 7;

  // clamp to full canvas bounds
  const MIN_X = 0;
  const MIN_Y = 0;
  const MAX_X = canvas.width - pSize;
  const MAX_Y = canvas.height - pSize;

  const player = {
    x: startX,
    y: startY,
    speed: 4.5,
  };

  const keys = new Set();
  let won = false;

  // small blocked-move feedback
  const bump = {
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
  };

  function addBump(dx, dy) {
    const strength = 1.8;
    if (dx !== 0) bump.vx = -Math.sign(dx) * strength;
    if (dy !== 0) bump.vy = -Math.sign(dy) * strength;
  }

  function updateBump() {
    bump.x += bump.vx;
    bump.y += bump.vy;

    bump.vx *= 0.72;
    bump.vy *= 0.72;
    bump.x *= 0.82;
    bump.y *= 0.82;

    if (Math.abs(bump.vx) < 0.01) bump.vx = 0;
    if (Math.abs(bump.vy) < 0.01) bump.vy = 0;
    if (Math.abs(bump.x) < 0.01) bump.x = 0;
    if (Math.abs(bump.y) < 0.01) bump.y = 0;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function segRect([x1, y1, x2, y2]) {
    return {
      left: Math.min(x1, x2) - HALF,
      right: Math.max(x1, x2) + HALF,
      top: Math.min(y1, y2) - HALF,
      bottom: Math.max(y1, y2) + HALF,
    };
  }

  function overlaps(px, py) {
    const r = {
      left: px,
      right: px + pSize,
      top: py,
      bottom: py + pSize,
    };

    for (const w of walls) {
      const s = segRect(w);

      if (
        r.left < s.right &&
        r.right > s.left &&
        r.top < s.bottom &&
        r.bottom > s.top
      ) {
        return true;
      }
    }

    return false;
  }

  function drawPlayer() {
    const visualX = player.x + bump.x;
    const visualY = player.y + bump.y;

    const drawX = visualX - (playerDrawSize - pSize) / 2;
    const drawY = visualY - (playerDrawSize - pSize) / 2;

    if (playerImageLoaded) {
      ctx.drawImage(playerImage, drawX, drawY, playerDrawSize, playerDrawSize);
    } else {
      ctx.fillStyle = "#f4d06f";
      ctx.fillRect(visualX, visualY, pSize, pSize);
    }
  }

  function drawFinish() {
    const finishW = 22;
    const finishH = 28;
    const poleH = 34;
    const x = exitX - finishW / 2;
    const y = exitY - finishH / 2;

    ctx.save();

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 2);
    ctx.lineTo(x, y + poleH);
    ctx.stroke();

    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, finishW, finishH);

    const cols = 4;
    const rows = 4;
    const cellW = finishW / cols;
    const cellH = finishH / rows;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#fffef5" : "#d9c1d2";
        ctx.fillRect(x + col * cellW, y + row * cellH, cellW, cellH);
      }
    }

    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = WALL_THICK;
    ctx.lineCap = "square";
    ctx.beginPath();

    for (const [x1, y1, x2, y2] of walls) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    }

    ctx.stroke();

    drawFinish();
    drawPlayer();

    if (won) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = "#fff";
      ctx.font = "bold 36px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        "Вы выиграли! Нажмите R",
        canvas.width / 2,
        canvas.height / 2,
      );

      for (let photo of photos) {
        photo.classList.add("revealed");
      }
    }
  }

  function update() {
    if (!won) {
      let dx = 0;
      let dy = 0;

      if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) {
        dx -= player.speed;
      }
      if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) {
        dx += player.speed;
      }
      if (keys.has("ArrowUp") || keys.has("w") || keys.has("W")) {
        dy -= player.speed;
      }
      if (keys.has("ArrowDown") || keys.has("s") || keys.has("S")) {
        dy += player.speed;
      }

      if (dx !== 0) {
        const nx = clamp(player.x + dx, MIN_X, MAX_X);

        if (nx !== player.x && !overlaps(nx, player.y)) {
          player.x = nx;
        } else if (dx !== 0) {
          addBump(dx, 0);
        }
      }

      if (dy !== 0) {
        const ny = clamp(player.y + dy, MIN_Y, MAX_Y);

        if (ny !== player.y && !overlaps(player.x, ny)) {
          player.y = ny;
        } else if (dy !== 0) {
          addBump(0, dy);
        }
      }

      const px = player.x + pSize / 2;
      const py = player.y + pSize / 2;

      if (Math.abs(px - exitX) < 20 && Math.abs(py - exitY) < 20) {
        won = true;
      }
    }

    updateBump();
    draw();
    requestAnimationFrame(update);
  }

  function resetPlayer() {
    player.x = clamp(startX, MIN_X, MAX_X);
    player.y = clamp(startY, MIN_Y, MAX_Y);
    bump.x = 0;
    bump.y = 0;
    bump.vx = 0;
    bump.vy = 0;
    won = false;
  }

  function onKeyDown(e) {
    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(e.key)
    ) {
      e.preventDefault();
    }

    if (e.key === "r" || e.key === "R") {
      resetPlayer();
    }

    keys.add(e.key);
  }

  function onKeyUp(e) {
    keys.delete(e.key);
  }

  if (canvas.dataset.mazeInitialized === "true") return;
  canvas.dataset.mazeInitialized = "true";

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);

  resetPlayer();
  draw();
  update();
}
