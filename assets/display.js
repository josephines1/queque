const GRID_NEIGHBORS = [
  [1, 2],
  [0, 3],
  [0, 3],
  [1, 2],
];

function isQueueGroupConnected(assignments) {
  const queueIndices = assignments
    .map((value, index) => (value === "queue" ? index : -1))
    .filter((index) => index >= 0);

  if (queueIndices.length === 0) return false;

  const visited = new Set();
  const stack = [queueIndices[0]];

  while (stack.length > 0) {
    const current = stack.pop();
    if (visited.has(current)) continue;
    visited.add(current);
    GRID_NEIGHBORS[current].forEach((neighbor) => {
      if (assignments[neighbor] === "queue" && !visited.has(neighbor)) {
        stack.push(neighbor);
      }
    });
  }

  return visited.size === queueIndices.length;
}

function sanitizeGridAssignments(assignments) {
  if (!Array.isArray(assignments) || assignments.length !== 4) {
    return ["queue", "ad", "ad", "ad"];
  }

  const queueIndices = assignments
    .map((value, index) => (value === "queue" ? index : -1))
    .filter((index) => index >= 0);

  if (queueIndices.length === 0) {
    assignments[0] = "queue";
    localStorage.setItem("gridAssignments", JSON.stringify(assignments));
    return assignments;
  }

  if (isQueueGroupConnected(assignments)) {
    return assignments;
  }

  const validQueue = new Set();
  const stack = [queueIndices[0]];
  while (stack.length > 0) {
    const current = stack.pop();
    if (validQueue.has(current)) continue;
    validQueue.add(current);
    GRID_NEIGHBORS[current].forEach((neighbor) => {
      if (assignments[neighbor] === "queue" && !validQueue.has(neighbor)) {
        stack.push(neighbor);
      }
    });
  }

  assignments.forEach((value, index) => {
    if (value === "queue" && !validQueue.has(index)) {
      assignments[index] = "ad";
    }
  });
  localStorage.setItem("gridAssignments", JSON.stringify(assignments));
  return assignments;
}

function getGridAssignments() {
  try {
    const assignments = JSON.parse(localStorage.getItem("gridAssignments"));
    return sanitizeGridAssignments(assignments);
  } catch (error) {
    return ["queue", "ad", "ad", "ad"];
  }
}

function getGridAds() {
  try {
    const ads = JSON.parse(localStorage.getItem("gridAds"));
    if (!Array.isArray(ads) || ads.length !== 4) {
      throw new Error("Invalid grid ad data");
    }
    return ads;
  } catch (error) {
    return [null, null, null, null];
  }
}

function getGridAdModes() {
  try {
    const modes = JSON.parse(localStorage.getItem("gridAdModes"));
    if (!Array.isArray(modes) || modes.length !== 4) {
      throw new Error("Invalid grid ad mode data");
    }
    return modes;
  } catch (error) {
    return ["shared", "shared", "shared", "shared"];
  }
}

function getSharedBackgroundArea(sharedIndices) {
  const sorted = [...sharedIndices].sort();
  const isOpposite =
    sorted.length === 2 &&
    ((sorted[0] === 0 && sorted[1] === 3) ||
      (sorted[0] === 1 && sorted[1] === 2));

  if (sorted.length === 4 || sorted.length === 3 || isOpposite) {
    return { top: "0%", left: "0%", width: "100%", height: "100%" };
  }

  if (sorted.length === 2) {
    if (sorted[0] === 0 && sorted[1] === 1) {
      return { top: "0%", left: "0%", width: "100%", height: "50%" };
    }
    if (sorted[0] === 2 && sorted[1] === 3) {
      return { top: "50%", left: "0%", width: "100%", height: "50%" };
    }
    if (sorted[0] === 0 && sorted[1] === 2) {
      return { top: "0%", left: "0%", width: "50%", height: "100%" };
    }
    if (sorted[0] === 1 && sorted[1] === 3) {
      return { top: "0%", left: "50%", width: "50%", height: "100%" };
    }
  }

  if (sorted.length === 1) {
    const positions = [
      { top: "0%", left: "0%" }, // 0
      { top: "0%", left: "50%" }, // 1
      { top: "50%", left: "0%" }, // 2
      { top: "50%", left: "50%" }, // 3
    ];
    return { ...positions[sorted[0]], width: "50%", height: "50%" };
  }

  return { top: "0%", left: "0%", width: "100%", height: "100%" };
}

function formatQueueCell(
  currentNumber,
  currentCounter,
  lastNumber,
  estimatedMinutes,
) {
  return `
    <div class="queue-cell-inner">
      <div class="badge">CURRENT QUEUE NUMBER</div>
      <div class="queue-number">${currentNumber}</div>
      <div class="counter-call">${currentNumber > 0 ? currentCounter : "-"}</div>
      <div class="display-info-grid small">
        <div class="info-card">
          <p>Total Tickets Issued</p>
          <div>${lastNumber}</div>
        </div>
        <div class="info-card">
          <p>Remaining Wait Time</p>
          <div style="color: #f59e0b">${estimatedMinutes} min</div>
        </div>
      </div>
    </div>
  `;
}

function formatAdCell(mediaData, mediaType) {
  if (!mediaData || !mediaType) {
    return `<div class="ad-placeholder">Waiting for promotional media upload...</div>`;
  }

  if (mediaType.startsWith("image/")) {
    return `<img src="${mediaData}" alt="Ad">`;
  }

  if (mediaType.startsWith("video/")) {
    return `<video src="${mediaData}" autoplay loop muted playsinline></video>`;
  }

  return `<div class="ad-placeholder">Unsupported media type</div>`;
}

function renderBackgroundMedia(container, mediaData, mediaType) {
  if (!mediaData || !mediaType) {
    container.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  container.classList.remove("hidden");
  if (mediaType.startsWith("image/")) {
    container.innerHTML = `<img src="${mediaData}" alt="Shared Ad">`;
    return;
  }

  if (mediaType.startsWith("video/")) {
    container.innerHTML = `<video src="${mediaData}" autoplay loop muted playsinline></video>`;
    return;
  }

  container.innerHTML = `<div class="ad-placeholder">Unsupported media type</div>`;
}

function getQueueOverlayBorderRadius(queueIndices) {
  const sorted = [...queueIndices].sort();
  if (sorted.length !== 2) return "0";

  if (sorted[0] === 0 && sorted[1] === 1) {
    return "18px 18px 0 0";
  }
  if (sorted[0] === 2 && sorted[1] === 3) {
    return "0 0 18px 18px";
  }
  if (sorted[0] === 0 && sorted[1] === 2) {
    return "18px 0 0 18px";
  }
  if (sorted[0] === 1 && sorted[1] === 3) {
    return "0 18px 18px 0";
  }
  return "0";
}

function renderQueueBackground(
  container,
  queueHtml,
  area,
  borderRadius,
  borderRadius,
) {
  if (!queueHtml) {
    container.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  container.style.top = area.top;
  container.style.left = area.left;
  container.style.width = area.width;
  container.style.height = area.height;
  container.style.borderRadius = borderRadius || "0";
  container.classList.remove("hidden");
  container.innerHTML = queueHtml;
}

function renderGridCells(
  assignments,
  currentNumber,
  currentCounter,
  lastNumber,
  estimatedMinutes,
  mediaData,
  mediaType,
  gridAds,
) {
  const gridAdModes = getGridAdModes();
  const sharedBackground = document.getElementById("gridSharedBackground");
  const queueBackground = document.getElementById("gridQueueBackground");
  const sharedIndices = assignments.reduce((acc, type, index) => {
    if (type === "ad" && (gridAdModes[index] || "shared") === "shared") {
      acc.push(index);
    }
    return acc;
  }, []);
  const queueIndices = assignments
    .map((type, index) => (type === "queue" ? index : -1))
    .filter((index) => index >= 0);

  if (sharedIndices.length > 0) {
    const area = getSharedBackgroundArea(sharedIndices);
    sharedBackground.style.top = area.top;
    sharedBackground.style.left = area.left;
    sharedBackground.style.width = area.width;
    sharedBackground.style.height = area.height;
    renderBackgroundMedia(sharedBackground, mediaData, mediaType);
  } else {
    sharedBackground.classList.add("hidden");
    sharedBackground.innerHTML = "";
  }

  if (queueIndices.length === 2) {
    const queueArea = getSharedBackgroundArea(queueIndices);
    renderQueueBackground(
      queueBackground,
      formatQueueCell(
        currentNumber,
        currentCounter,
        lastNumber,
        estimatedMinutes,
      ),
      queueArea,
      getQueueOverlayBorderRadius(queueIndices),
    );
  } else {
    queueBackground.classList.add("hidden");
    queueBackground.innerHTML = "";
  }

  assignments.forEach((type, index) => {
    const cell = document.getElementById(`cell-${index}`);
    if (!cell) return;
    const mode = gridAdModes[index] || "shared";
    const isMergedQueue = type === "queue" && queueIndices.length === 2;
    cell.className = `grid-cell ${type} ${type === "ad" ? mode : ""} ${
      isMergedQueue ? "merged" : ""
    }`.trim();

    if (type === "queue") {
      if (queueIndices.length === 2) {
        cell.innerHTML = "";
        return;
      }
      cell.innerHTML = formatQueueCell(
        currentNumber,
        currentCounter,
        lastNumber,
        estimatedMinutes,
      );
      return;
    }

    if (mode === "custom") {
      const customAd = gridAds[index];
      if (customAd && customAd.mediaData && customAd.mediaType) {
        cell.innerHTML = formatAdCell(customAd.mediaData, customAd.mediaType);
      } else {
        cell.innerHTML = formatAdCell(null, null);
      }
      return;
    }

    cell.innerHTML = "";
  });
}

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
      estimatedMinutes = Math.ceil(lastNumber / counterCount) * waitTime;
    } else {
      estimatedMinutes = 0;
    }
  } else if (remainingQueue > 0) {
    estimatedMinutes = Math.ceil(remainingQueue / counterCount) * waitTime;
  }

  // Render standard display components
  document.getElementById("lblNomor").innerText = currentNumber;
  document.getElementById("lblCounter").innerText =
    currentNumber > 0 ? currentCounter : "-";
  document.getElementById("lblLastNumber").innerText = lastNumber;
  document.getElementById("lblEstimated").innerText = `${estimatedMinutes} min`;

  const wrapper = document.getElementById("mainWrapper");
  wrapper.className = "wrapper " + activeLayout;

  const queueSection = document.querySelector(".queue-section");
  const adContainer = document.getElementById("adContainer");
  const gridLayout = document.getElementById("gridLayout");

  if (activeLayout === "layout-grid") {
    queueSection.classList.add("hidden");
    adContainer.classList.add("hidden");
    gridLayout.classList.remove("hidden");
    renderGridCells(
      getGridAssignments(),
      currentNumber,
      currentCounter,
      lastNumber,
      estimatedMinutes,
      mediaData,
      mediaType,
      getGridAds(),
    );
  } else {
    queueSection.classList.remove("hidden");
    adContainer.classList.remove("hidden");
    gridLayout.classList.add("hidden");
  }

  if (mediaData && mediaType && activeLayout !== "layout-grid") {
    const currentMedia = adContainer.querySelector("img, video");
    if (!currentMedia || currentMedia.src !== mediaData) {
      if (mediaType.startsWith("image/")) {
        adContainer.innerHTML = `<img src="${mediaData}" alt="Ad">`;
      } else if (mediaType.startsWith("video/")) {
        adContainer.innerHTML = `<video src="${mediaData}" autoplay loop muted playsinline></video>`;
      }
    }
  }
}

// Initialize display on load
updateDisplay();

// Listen for realtime updates from the control page
window.addEventListener("storage", updateDisplay);
