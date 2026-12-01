const FONT = "DejaVu Sans, Arial, sans-serif";

// drawing helpers
function drawStar(ctx, cx, cy, R, fill) {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 === 0 ? R : R * 0.4;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const x = cx + r * Math.cos(a);
    const y = cy + r * Math.sin(a);
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawTextBox(ctx, text, right, top, fill, bold) {
  ctx.save();
  ctx.font = `${bold ? "bold " : ""}16px ${FONT}`;
  const pad = 8;
  const w = ctx.measureText(text).width + pad * 2;
  const h = 16 + pad * 2;
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = fill;
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(right - w, top, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#000";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, right - w + pad, top + h / 2);
  ctx.restore();
}

function dot(ctx, x, y, color) {
  ctx.beginPath();
  ctx.arc(x, y, 5.5, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
}

// one entry per animation
const ANIMATIONS = {
  position: {
    count: (d) => d.hours.length,
    fps: (d) => d.fps,
    draw(ctx, W, H, d, i) {
      const S = 640;                 // square plot area
      const L = (W - S) / 2;
      const T = 70;
      const X = (x) => L + ((x + 1) / 14) * S;
      const Y = (y) => T + S - ((y + 1) / 14) * S;

      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);

      // grid and tick labels
      ctx.font = `14px ${FONT}`;
      for (let v = 0; v <= 12; v += 2) {
        ctx.strokeStyle = "rgba(0,0,0,0.15)";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(X(v), T);
        ctx.lineTo(X(v), T + S);
        ctx.moveTo(L, Y(v));
        ctx.lineTo(L + S, Y(v));
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#000";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(String(v), X(v), T + S + 6);
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(String(v), L - 8, Y(v));
      }
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1;
      ctx.strokeRect(L, T, S, S);

      // title and axis labels
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText("GPS Position Error Accumulation Over 24 Hours (Without Relativistic Correction)", W / 2, 34);
      ctx.font = `bold 16px ${FONT}`;
      ctx.fillText("Distance East (km)", L + S / 2, T + S + 48);
      ctx.save();
      ctx.translate(L - 48, T + S / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Distance North (km)", 0, 0);
      ctx.restore();

      // data
      ctx.save();
      ctx.beginPath();
      ctx.rect(L, T, S, S);
      ctx.clip();
      ctx.lineWidth = 3.5;
      ctx.lineJoin = "round";

      const trace = (values, color) => {
        ctx.strokeStyle = color;
        ctx.beginPath();
        for (let k = 0; k <= i; k++) {
          if (k === 0) ctx.moveTo(X(values[k]), Y(0));
          else ctx.lineTo(X(values[k]), Y(0));
        }
        ctx.stroke();
      };
      trace(d.uncorrected, "#d62728");
      trace(d.corrected, "#1f4fd8");
      dot(ctx, X(d.uncorrected[i]), Y(0), "#d62728");
      dot(ctx, X(d.corrected[i]), Y(0), "#1f4fd8");
      drawStar(ctx, X(0), Y(0), 14, "#2ca02c");
      ctx.restore();

      // text boxes
      const right = L + S * 0.98;
      drawTextBox(ctx, `Elapsed Time: ${i} hours`, right, T + S * 0.02, "#f5deb3", false);
      const err = d.uncorrected[i];
      drawTextBox(
        ctx,
        err > 0.1 ? `Position Error: ${err.toFixed(2)} km` : "Position Error: ~0 km",
        right, T + S * 0.12, "#f08080", true
      );

      // legend      const lx = L + 12;
      const ly = T + 12;
      ctx.save();
      ctx.font = `15px ${FONT}`;
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#ccc";
      ctx.beginPath();
      ctx.roundRect(lx, ly, 330, 92, 4);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000";
      drawStar(ctx, lx + 28, ly + 20, 9, "#2ca02c");
      ctx.fillText("True Position", lx + 62, ly + 20);
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#1f4fd8";
      ctx.beginPath(); ctx.moveTo(lx + 12, ly + 46); ctx.lineTo(lx + 46, ly + 46); ctx.stroke();
      ctx.fillText("Corrected GPS (with Einstein)", lx + 62, ly + 46);
      ctx.strokeStyle = "#d62728";
      ctx.beginPath(); ctx.moveTo(lx + 12, ly + 72); ctx.lineTo(lx + 46, ly + 72); ctx.stroke();
      ctx.fillText("Uncorrected GPS (without Einstein)", lx + 62, ly + 72);
      ctx.restore();
    },
  },
};

// generic player
const players = {};

function startAnimation(cmd, data) {
  const spec = ANIMATIONS[cmd];
  const canvas = document.getElementById(`out-${cmd}`);
  const ctx = canvas.getContext("2d");
  const play = document.getElementById(`play-${cmd}`);
  const seek = document.getElementById(`seek-${cmd}`);
  const n = spec.count(data);
  const fps = spec.fps(data);

  if (players[cmd]) clearInterval(players[cmd]);

  let frame = 0;
  let playing = true;
  let wait = 0;
  seek.max = n - 1;
  seek.disabled = false;
  play.disabled = false;
  play.textContent = "Pause";

  const show = (i) => {
    frame = i;
    seek.value = i;
    spec.draw(ctx, canvas.width, canvas.height, data, i);
  };

  // pause 2 s at the end then loop
  players[cmd] = setInterval(() => {
    if (!playing) return;
    if (frame < n - 1) {
      show(frame + 1);
    } else if (++wait >= fps * 2) {
      wait = 0;
      show(0);
    }
  }, 1000 / fps);

  play.onclick = () => {
    playing = !playing;
    play.textContent = playing ? "Pause" : "Abspielen";
  };
  seek.oninput = () => {
    playing = false;
    play.textContent = "Abspielen";
    show(Number(seek.value));
  };

  show(0);
}
