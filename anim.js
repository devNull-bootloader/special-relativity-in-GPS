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

// Multi-line text in a rounded box
function drawLabelBox(ctx, lines, x, y, o) {
  ctx.save();
  ctx.font = `${o.bold ? "bold " : ""}${o.size}px ${FONT}`;
  const lh = o.size * 1.3;
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + o.pad * 2;
  const h = lines.length * lh + o.pad * 2;
  const left = o.anchor === "right" ? x - w : x - w / 2;
  const top = y - h / 2;
  ctx.globalAlpha = o.fillAlpha;
  ctx.fillStyle = o.fill;
  ctx.strokeStyle = o.edge;
  ctx.lineWidth = o.edgeW;
  ctx.beginPath();
  ctx.roundRect(left, top, w, h, 5);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = o.text;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  lines.forEach((line, k) => ctx.fillText(line, left + w / 2, top + o.pad + lh * (k + 0.5)));
  ctx.restore();
}

// one entry per animation
const ANIMATIONS = {
  position: {
    count: (d) => d.hours.length,
    fps: (d) => d.fps,
    draw(ctx, W, H, d, i) {
      const S = 640;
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

      // legend
      const lx = L + 12;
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

  multi: {
    count: (d) => d.earth_angle.length,
    fps: (d) => d.fps,
    draw(ctx, W, H, d, i) {
      const S = 880;
      const L = (W - S) / 2;
      const T = 70;
      const k = S / 100000;
      const X = (v) => L + (v + 50000) * k;
      const Y = (v) => T + S - (v + 50000) * k;

      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);

      // grid and tick labels
      ctx.font = `13px ${FONT}`;
      for (let v = -50000; v <= 50000; v += 10000) {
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
      ctx.strokeRect(L, T, S, S);

      // title and axis labels
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText("Multi-Orbit Time Dilation Visualization: 24-Hour Accumulation", W / 2, 34);
      ctx.font = `bold 16px ${FONT}`;
      ctx.fillText("Distance (km)", L + S / 2, T + S + 40);
      ctx.save();
      ctx.translate(L - 78, T + S / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Distance (km)", 0, 0);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(L, T, S, S);
      ctx.clip();

      // orbital tracks and labels
      d.sats.forEach((s, n) => {
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(X(0), Y(0), s.radius_km * k, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const a = Math.PI / 4 + (2 * Math.PI * n) / d.sats.length;
        drawLabelBox(ctx, [s.name, `(${s.alt_km} km)`], X(s.radius_km * Math.cos(a)), Y(s.radius_km * Math.sin(a)), {
          size: 11, bold: true, pad: 5, anchor: "center",
          text: s.color, fill: "#fff", fillAlpha: 0.7, edge: s.color, edgeW: 1.5,
        });
      });

      // Earth with rotation marker
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#2a7f2a";
      ctx.strokeStyle = "#1a5f1a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(0), Y(0), d.earth_radius_km * k, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      const ea = d.earth_angle[i];
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X(d.earth_radius_km * Math.cos(ea)), Y(d.earth_radius_km * Math.sin(ea)));
      ctx.stroke();

      // satellites
      d.sats.forEach((s) => {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(X(s.x[i]), Y(s.y[i]));
        ctx.lineTo(X(s.x_toward[i]), Y(s.y_toward[i]));
        ctx.stroke();
      });
      d.sats.forEach((s) => {
        ctx.beginPath();
        ctx.arc(X(s.x[i]), Y(s.y[i]), 7, 0, 2 * Math.PI);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      ctx.restore();

      // clock counters
      d.sats.forEach((s, n) => {
        const dil = s.dilation[i];
        const fast = dil >= 0;
        drawLabelBox(
          ctx,
          [s.name, `${fast ? "+" : ""}${dil.toFixed(2)} μs ${fast ? "FAST" : "SLOW"}`],
          X(48000), Y(40000 - n * 8500),
          {
            size: 14, bold: true, pad: 7, anchor: "right",
            text: fast ? "#008000" : "#ff0000", fill: "#fff", fillAlpha: 0.85, edge: s.color, edgeW: 2.5,
          }
        );
      });

      // legend (lower left)
      const rows = d.sats.length;
      const lw = 270;
      const lh = 44 + rows * 24;
      const lx = L + 12;
      const ly = T + S - 12 - lh;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#888";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, 4);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `14px ${FONT}`;
      ctx.fillText("Time Dilation Rates", lx + lw / 2, ly + 20);
      ctx.textAlign = "left";
      ctx.font = `13px ${FONT}`;
      d.sats.forEach((s, n) => {
        const y = ly + 50 + n * 24;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx + 12, y);
        ctx.lineTo(lx + 48, y);
        ctx.stroke();
        ctx.fillStyle = "#000";
        const sign = s.dilation_us_per_day >= 0 ? "+" : "";
        ctx.fillText(`${s.name}: ${sign}${s.dilation_us_per_day.toFixed(1)} μs/day`, lx + 58, y);
      });
      ctx.restore();
    },
  },

  bounded: {
    count: (d) => d.earth_angle.length,
    fps: (d) => d.fps,
    draw(ctx, W, H, d, i) {
      const S = 920;
      const L = (W - S) / 2;
      const T = 70;
      const k = S / 100000;
      const X = (v) => L + (v + 50000) * k;
      const Y = (v) => T + S - (v + 50000) * k;
      const sgn = (v) => {
        const r = Math.round(v);
        return `${r < 0 ? "-" : "+"}${Math.abs(r)}`;
      };

      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, W, H);

      // grid and tick labels
      ctx.font = `13px ${FONT}`;
      for (let v = -50000; v <= 50000; v += 10000) {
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
      ctx.strokeRect(L, T, S, S);

      // title and axis labels
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `bold 20px ${FONT}`;
      ctx.fillText("Bounded Effects (Eccentricity + Sagnac) Animation: 24 Hours", W / 2, 34);
      ctx.font = `bold 16px ${FONT}`;
      ctx.fillText("Distance (km)", L + S / 2, T + S + 40);
      ctx.save();
      ctx.translate(L - 78, T + S / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText("Distance (km)", 0, 0);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(L, T, S, S);
      ctx.clip();

      // orbital tracks and labels
      d.sats.forEach((s, n) => {
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(X(0), Y(0), s.radius_km * k, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.globalAlpha = 1;

        const a = Math.PI / 4 + (Math.PI / 2) * n;
        drawLabelBox(ctx, [s.name, `(${s.alt_km} km)`], X(s.radius_km * Math.cos(a)), Y(s.radius_km * Math.sin(a)), {
          size: 11, bold: true, pad: 5, anchor: "center",
          text: s.color, fill: "#fff", fillAlpha: 0.7, edge: s.color, edgeW: 1.5,
        });
      });

      // Earth with rotation marker
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#2a7f2a";
      ctx.strokeStyle = "#1a5f1a";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(X(0), Y(0), d.earth_radius_km * k, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      const ea = d.earth_angle[i];
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(X(0), Y(0));
      ctx.lineTo(X(d.earth_radius_km * Math.cos(ea)), Y(d.earth_radius_km * Math.sin(ea)));
      ctx.stroke();

      // ground station (Bremen)
      const [gx0, gy0] = d.ground_km;
      const gx = X(gx0 * Math.cos(ea) - gy0 * Math.sin(ea));
      const gy = Y(gx0 * Math.sin(ea) + gy0 * Math.cos(ea));
      ctx.strokeStyle = "#ff0000";
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(gx - 9, gy - 9); ctx.lineTo(gx + 9, gy + 9);
      ctx.moveTo(gx - 9, gy + 9); ctx.lineTo(gx + 9, gy - 9);
      ctx.stroke();

      // satellites
      d.sats.forEach((s) => {
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(X(s.x[i]), Y(s.y[i]));
        ctx.lineTo(X(s.x_toward[i]), Y(s.y_toward[i]));
        ctx.stroke();
      });
      d.sats.forEach((s) => {
        ctx.beginPath();
        ctx.arc(X(s.x[i]), Y(s.y[i]), 7, 0, 2 * Math.PI);
        ctx.fillStyle = s.color;
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
      ctx.restore();

      // correction boxes
      d.sats.forEach((s, n) => {
        const b = s.bounded[i];
        drawLabelBox(
          ctx,
          [s.name, `Bounded: ${sgn(b)} ns`, `(ecc: ${sgn(s.ecc[i])} | sag: ${sgn(s.sagnac[i])})`],
          X(48000), Y(45000 - n * 9000),
          {
            size: 13, bold: true, pad: 7, anchor: "right",
            text: b >= 0 ? "#008000" : "#ff0000", fill: "#fff", fillAlpha: 0.85, edge: s.color, edgeW: 2.5,
          }
        );
      });

      // legend
      const lw = 300;
      const lh = 44 + (d.sats.length + 1) * 24;
      const lx = L + 12;
      const ly = T + S - 12 - lh;
      ctx.save();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = "#888";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(lx, ly, lw, lh, 4);
      ctx.fill();
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = "#000";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `14px ${FONT}`;
      ctx.fillText("Satellites & Ground", lx + lw / 2, ly + 20);
      ctx.textAlign = "left";
      ctx.font = `13px ${FONT}`;
      d.sats.forEach((s, n) => {
        const y = ly + 50 + n * 24;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(lx + 12, y);
        ctx.lineTo(lx + 48, y);
        ctx.stroke();
        ctx.fillStyle = "#000";
        ctx.fillText(`${s.name} (e=${s.e.toFixed(4)})`, lx + 58, y);
      });
      const gyl = ly + 50 + d.sats.length * 24;
      ctx.strokeStyle = "#ff0000";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(lx + 24, gyl - 6); ctx.lineTo(lx + 36, gyl + 6);
      ctx.moveTo(lx + 24, gyl + 6); ctx.lineTo(lx + 36, gyl - 6);
      ctx.stroke();
      ctx.fillStyle = "#000";
      ctx.fillText("Ground Station", lx + 58, gyl);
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
