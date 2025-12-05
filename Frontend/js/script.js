// frontend/js/script.js
const form = document.getElementById("qrForm");
const generateBtn = document.getElementById("generateBtn");
const downloadBtn = document.getElementById("downloadBtn");
const copyUriBtn = document.getElementById("copyUriBtn");
const msg = document.getElementById("msg");
const spinner = document.getElementById("spinner");
const qrImage = document.getElementById("qrImage");
const upiUriEl = document.getElementById("upiUri");

let latestBlob = null;
let latestUri = "";

function setLoading(v) {
  if (v) {
    spinner.classList.remove("hidden");
    generateBtn.disabled = true;
    msg.textContent = "";
  } else {
    spinner.classList.add("hidden");
    generateBtn.disabled = false;
  }
}

function validateVpa(vpa) {
  return /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,256}$/.test(vpa);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const pa = document.getElementById("pa").value.trim();

  if (!pa) { msg.textContent = "Enter your UPI ID."; return; }
  if (!validateVpa(pa)) { msg.textContent = "VPA looks invalid (example: name@bank)."; return; }

  setLoading(true);
  try {
    const res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pa })
    });

    if (!res.ok) {
      const err = await res.json().catch(()=>({error: "Server error"}));
      msg.textContent = err.error || "Failed to generate QR";
      setLoading(false);
      return;
    }

    const blob = await res.blob();
    latestBlob = blob;
    const objectUrl = URL.createObjectURL(blob);
    qrImage.src = objectUrl;
    qrImage.classList.remove("hidden");
    setTimeout(()=>qrImage.classList.add("show"), 30);

    latestUri = `upi://pay?pa=${encodeURIComponent(pa)}&cu=INR`;
    upiUriEl.textContent = latestUri;

    downloadBtn.disabled = false;
    copyUriBtn.disabled = false;
    msg.textContent = "QR generated!";
  } catch (err) {
    console.error(err);
    msg.textContent = "Network or server error.";
  } finally {
    setLoading(false);
  }
});

downloadBtn.addEventListener("click", () => {
  if (!latestBlob) return;
  const link = document.createElement("a");
  const url = URL.createObjectURL(latestBlob);
  link.href = url;
  link.download = "upi_qr.png";
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url), 2000);
});

copyUriBtn.addEventListener("click", async () => {
  if (!latestUri) return;
  try {
    await navigator.clipboard.writeText(latestUri);
    msg.textContent = "UPI URL copied to clipboard.";
  } catch {
    msg.textContent = "Copy failed. Copy manually from the UI.";
  }
});
