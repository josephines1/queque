function updateDisplay() {
  // Get latest data from localStorage
  const currentNumber =
    parseInt(localStorage.getItem("nomorSekarang"), 10) || 0;
  const lastNumber = parseInt(localStorage.getItem("nomorTerakhir"), 10) || 0;
  const currentCounter = localStorage.getItem("loketSekarang") || "-";
  const waitTime = parseInt(localStorage.getItem("waktuTunggu"), 10) || 5;
  const counterCount = parseInt(localStorage.getItem("jumlahLoket"), 10) || 1;
  const activeLayout = localStorage.getItem("layout") || "layout-full";

  const mediaData = localStorage.getItem("adMedia");
  const mediaType = localStorage.getItem("adMediaType");

  let estimatedMinutes = 0;
  const remainingQueue = lastNumber - currentNumber;

  if (currentNumber === 0) {
    if (lastNumber > 0) {
      // No counter has started yet, estimate from the total issued tickets.
      estimatedMinutes = Math.ceil(lastNumber / counterCount) * waitTime;
    } else {
      estimatedMinutes = 0;
    }
  } else if (remainingQueue > 0) {
    // Parallel logic: how many counter cycles remain until the next number is served.
    estimatedMinutes = Math.ceil(remainingQueue / counterCount) * waitTime;
  }

  // Render into display components
  document.getElementById("lblNomor").innerText = currentNumber;
  document.getElementById("lblCounter").innerText =
    currentNumber > 0 ? currentCounter : "-";
  document.getElementById("lblLastNumber").innerText = lastNumber;
  document.getElementById("lblEstimated").innerText = `${estimatedMinutes} min`;

  const wrapper = document.getElementById("mainWrapper");
  wrapper.className = "wrapper " + activeLayout;

  // Render promotional media
  const adContainer = document.getElementById("adContainer");
  if (mediaData && mediaType) {
    const currentMedia = adContainer.querySelector("img, video");
    if (!currentMedia || currentMedia.src !== mediaData) {
      if (mediaType.startsWith("image/")) {
        adContainer.innerHTML = `<img src="${mediaData}" alt="Ad">`;
      } else if (mediaType.startsWith("video/")) {
        adContainer.innerHTML = `<video src="${mediaData}" autoplay loop muted></video>`;
      }
    }
  }
}

// Initialize display on load
updateDisplay();

// Listen for realtime updates from the control page
window.addEventListener("storage", updateDisplay);
