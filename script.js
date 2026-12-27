const $ = (id) => document.getElementById(id);
const video = $("video"), strip = $("strip"), ctx = strip.getContext("2d");
const shootBtn = $("shoot"), saveBtn = $("save"), status = $("status");
const W = 540, H = 405, PAD = 30;
let photos = [], filter = "none", stream = null, busy = false;

const preview = {
  none: "none",
  mono: "grayscale(1) contrast(1.1)",
  sepia: "sepia(.8)",
  warm: "sepia(.25) saturate(1.3)",
};

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function startCamera() {
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 1280 } },
      audio: false,
    });
    video.srcObject = stream;
    await video.play();
    shootBtn.textContent = "Take photos";
    status.textContent = "Camera ready. Strike a pose!";
  } catch {
    status.textContent = "Camera blocked or missing. Allow camera access, then try again.";
  }
}

// Center-crop to 4:3 and mirror, matching the live preview
function grab() {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  const vw = video.videoWidth, vh = video.videoHeight;
  const sw = Math.min(vw, vh * W / H), sh = sw * H / W;
  g.translate(W, 0);
  g.scale(-1, 1);
  g.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, W, H);
  return c;
}

// Pixel filters work in every browser, including Safari
function filtered(source) {
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d");
  g.drawImage(source, 0, 0);
  if (filter === "none") return c;
  const img = g.getImageData(0, 0, W, H), d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gr = d[i + 1], b = d[i + 2];
    const l = 0.299 * r + 0.587 * gr + 0.114 * b;
    if (filter === "mono") {
      d[i] = d[i + 1] = d[i + 2] = (l - 128) * 1.1 + 128;
    } else if (filter === "sepia") {
      d[i] = l + 40; d[i + 1] = l + 15; d[i + 2] = l - 20;
    } else {
      d[i] = r * 1.1 + 8; d[i + 1] = gr * 1.02; d[i + 2] = b * 0.88;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}

function render() {
  const total = Number($("shots").value);
  const frame = $("frame").value;
  strip.height = PAD + total * (H + PAD) + 120;
  ctx.fillStyle = frame;
  ctx.fillRect(0, 0, strip.width, strip.height);
  for (let i = 0; i < total; i++) {
    const y = PAD + i * (H + PAD);
    if (photos[i]) ctx.drawImage(filtered(photos[i]), PAD, y);
    else { ctx.fillStyle = "#d9d9e3"; ctx.fillRect(PAD, y, W, H); }
  }
  const n = parseInt(frame.slice(1), 16);
  const light = 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 140;
  ctx.fillStyle = light ? "#14142b" : "#fbfbf8";
  ctx.textAlign = "center";
  ctx.font = "800 44px 'Bricolage Grotesque', sans-serif";
  ctx.fillText($("caption").value, 300, strip.height - 68, W);
  ctx.font = "24px 'Bricolage Grotesque', sans-serif";
  ctx.fillText(new Date().toLocaleDateString(), 300, strip.height - 30);
}

async function session() {
  busy = true;
  photos = [];
  shootBtn.disabled = saveBtn.disabled = $("shots").disabled = true;
  render();
  const total = Number($("shots").value);
  for (let i = 0; i < total; i++) {
    status.textContent = `Photo ${i + 1} of ${total}`;
    for (let s = 3; s > 0; s--) {
      $("count").textContent = s;
      await wait(1000);
    }
    $("count").textContent = "";
    photos.push(grab());
    $("flash").classList.remove("on");
    void $("flash").offsetWidth; // restart the animation
    $("flash").classList.add("on");
    render();
    await wait(700);
  }
  busy = false;
  shootBtn.disabled = saveBtn.disabled = $("shots").disabled = false;
  shootBtn.textContent = "Retake photos";
  status.textContent = "Your strip is ready.";
}

shootBtn.addEventListener("click", () => (stream ? session() : startCamera()));

$("filters").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  filter = btn.dataset.filter;
  video.style.filter = preview[filter];
  for (const b of $("filters").children) b.setAttribute("aria-pressed", b === btn);
  render();
});

$("frame").addEventListener("input", render);
$("caption").addEventListener("input", render);
$("shots").addEventListener("change", () => {
  if (busy) return;
  photos = [];
  saveBtn.disabled = true;
  render();
});

saveBtn.addEventListener("click", () => {
  const a = document.createElement("a");
  a.download = `snapbooth-${Date.now()}.png`;
  a.href = strip.toDataURL("image/png");
  a.click();
});

document.fonts.ready.then(render);
render();
