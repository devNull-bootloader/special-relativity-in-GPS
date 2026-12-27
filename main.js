const statusEl = document.getElementById("status");
const buttons = document.querySelectorAll("button[data-cmd]");
const urls = {};
let pythonReady = false;
let csvCache = null;

const worker = new Worker("worker.js", { type: "module" });

function setButtons(disabled) {
  buttons.forEach((b) => (b.disabled = disabled));
}

async function getCSV() {
  if (!csvCache) {
    const response = await fetch("data/gnss_orbital_parameters.csv");
    if (!response.ok) throw new Error(t("err_csv"));
    csvCache = await response.text();
  }
  return csvCache;
}

worker.onmessage = (ev) => {
  const { type, cmd, png, text, data, message } = ev.data;

  if (type === "ready") {
    pythonReady = true;
    statusEl.textContent = t("ready");
    setButtons(false);
  } else if (type === "plot") {
    if (urls[cmd]) URL.revokeObjectURL(urls[cmd]);
    urls[cmd] = URL.createObjectURL(new Blob([png], { type: "image/png" }));
    document.getElementById(`out-${cmd}`).src = urls[cmd];
    statusEl.textContent = t("ready");
    setButtons(false);
  } else if (type === "text") {
    document.getElementById(`out-${cmd}`).textContent = text;
    statusEl.textContent = t("ready");
    setButtons(false);
  } else if (type === "json") {
    startAnimation(cmd, JSON.parse(data));
    statusEl.textContent = t("ready");
    setButtons(false);
  } else if (type === "error") {
    statusEl.textContent = `${t("error")}: ${message}`;
    if (pythonReady) setButtons(false);
  }
};

buttons.forEach((btn) => {
  btn.addEventListener("click", async () => {
    try {
      setButtons(true);
      statusEl.textContent = `${t("calc")} ${btn.textContent} ...`;
      worker.postMessage({ cmd: btn.dataset.cmd, csv: await getCSV() });
    } catch (e) {
      statusEl.textContent = `${t("error")}: ${e.message}`;
      if (pythonReady) setButtons(false);
    }
  });
});
