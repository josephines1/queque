// Initialize default state in localStorage when empty
const dataDefaults = {
  nomorSekarang: "0",
  nomorTerakhir: "0",
  loketSekarang: "-",
  waktuTunggu: "5",
  jumlahLoket: "3",
  layout: "layout-full",
  gridAssignments: JSON.stringify(["queue", "ad", "ad", "ad"]),
  gridAds: JSON.stringify([null, null, null, null]),
  gridAdModes: JSON.stringify(["shared", "shared", "shared", "shared"]),
};

Object.keys(dataDefaults).forEach((key) => {
  if (!localStorage.getItem(key)) localStorage.setItem(key, dataDefaults[key]);
});

// DOM Elements
const elCurrentNumber = document.getElementById("txtCurrentNumber");
const elLastNumber = document.getElementById("txtLastNumber");
const elCurrentCounter = document.getElementById("txtCurrentCounter");
const elWaitTime = document.getElementById("waitTime");
const elCounterCount = document.getElementById("counterCount");
const elLayoutSelect = document.getElementById("layoutSelect");
const elCounterSelect = document.getElementById("counterSelect");
const elGridAssignmentSelect = document.getElementById("gridAssignmentSelect");
const elGridAdModeSelect = document.getElementById("gridAdModeSelect");
const elGridInfo = document.getElementById("gridInfo");
const elGridAdInfo = document.getElementById("gridAdInfo");
const gridButtons = Array.from(document.querySelectorAll(".grid-box"));

const GRID_LABELS = ["Top Left", "Top Right", "Bottom Left", "Bottom Right"];
const GRID_NEIGHBORS = [
  [1, 2],
  [0, 3],
  [0, 3],
  [1, 2],
];
let selectedGridIndex = 0;
let gridHandlersAttached = false;

function isAllowedQueuePair(indices) {
  const sorted = [...indices].sort();
  return (
    (sorted[0] === 0 && sorted[1] === 1) ||
    (sorted[0] === 0 && sorted[1] === 2) ||
    (sorted[0] === 1 && sorted[1] === 3) ||
    (sorted[0] === 2 && sorted[1] === 3)
  );
}

function findAdjacentQueuePair(existingQueueIndices, selectedGridIndex) {
  if (existingQueueIndices.includes(selectedGridIndex)) {
    return [selectedGridIndex];
  }

  for (const existingIndex of existingQueueIndices) {
    if (GRID_NEIGHBORS[existingIndex].includes(selectedGridIndex)) {
      return [existingIndex, selectedGridIndex].sort((a, b) => a - b);
    }
  }

  if (existingQueueIndices.length === 1) {
    const currentIndex = existingQueueIndices[0];
    const candidateNeighbors = GRID_NEIGHBORS[selectedGridIndex];
    const sharedNeighbor = candidateNeighbors.find((neighbor) =>
      GRID_NEIGHBORS[currentIndex].includes(neighbor),
    );
    if (typeof sharedNeighbor === "number") {
      return [sharedNeighbor, selectedGridIndex].sort((a, b) => a - b);
    }
    return [candidateNeighbors[0], selectedGridIndex].sort((a, b) => a - b);
  }

  return null;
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
    setGridAssignments(assignments);
    return assignments;
  }

  if (queueIndices.length === 1 || isAllowedQueuePair(queueIndices)) {
    return assignments;
  }

  const keepIndex = queueIndices[0];
  assignments.forEach((_, index) => {
    assignments[index] = index === keepIndex ? "queue" : "ad";
  });
  setGridAssignments(assignments);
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

function setGridAssignments(assignments) {
  localStorage.setItem("gridAssignments", JSON.stringify(assignments));
}

function getGridAds() {
  try {
    const ads = JSON.parse(localStorage.getItem("gridAds"));
    if (!Array.isArray(ads) || ads.length !== 4) {
      throw new Error("Invalid grid ads data");
    }
    return ads;
  } catch (error) {
    return [null, null, null, null];
  }
}

function setGridAds(ads) {
  localStorage.setItem("gridAds", JSON.stringify(ads));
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

function setGridAdModes(modes) {
  localStorage.setItem("gridAdModes", JSON.stringify(modes));
}

function getSelectedGridAd() {
  const ads = getGridAds();
  return ads[selectedGridIndex];
}

function getSelectedGridAdMode() {
  const modes = getGridAdModes();
  return modes[selectedGridIndex] || "shared";
}

function handleGridAdModeChange() {
  const modes = getGridAdModes();
  modes[selectedGridIndex] = elGridAdModeSelect.value;
  setGridAdModes(modes);
  updateGridAdInfo();
}

function updateGridAdInfo() {
  const assignments = getGridAssignments();
  const selectedType = assignments[selectedGridIndex];
  const selectedAd = getSelectedGridAd();
  const selectedMode = getSelectedGridAdMode();

  if (selectedType === "queue") {
    elGridAdModeSelect.disabled = true;
    elGridAdInfo.innerText =
      "Selected grid is Queue. Switch it to Advertisement to upload media.";
    return;
  }

  elGridAdModeSelect.disabled = false;
  if (selectedMode === "shared") {
    elGridAdInfo.innerText =
      "This grid is using the shared advertisement. Uploading will update the shared ad.";
  } else if (selectedAd && selectedAd.mediaData) {
    elGridAdInfo.innerText =
      "This grid is using a custom advertisement and already has media assigned.";
  } else {
    elGridAdInfo.innerText =
      "This grid is using a custom advertisement but no media has been uploaded yet.";
  }
}

// Load data when the page is opened
function loadAdminData() {
  elCurrentNumber.innerText = localStorage.getItem("nomorSekarang");
  elLastNumber.innerText = localStorage.getItem("nomorTerakhir");
  elCurrentCounter.innerText = localStorage.getItem("loketSekarang");
  elWaitTime.value = localStorage.getItem("waktuTunggu");
  elCounterCount.value = localStorage.getItem("jumlahLoket");
  elLayoutSelect.value = localStorage.getItem("layout");

  renderCounterOptions(parseInt(localStorage.getItem("jumlahLoket"), 10));
  renderGridPlacement(getGridAssignments());
  attachGridSelectionHandlers();
  updateGridPlacementVisibility();

  elLayoutSelect.addEventListener("change", updateGridPlacementVisibility);
  elGridAdModeSelect.addEventListener("change", handleGridAdModeChange);
}

function renderCounterOptions(count) {
  elCounterSelect.innerHTML = "";
  for (let i = 1; i <= count; i++) {
    const opt = document.createElement("option");
    opt.value = `Counter ${i}`;
    opt.innerText = `Counter ${i}`;
    elCounterSelect.appendChild(opt);
  }
}

function attachGridSelectionHandlers() {
  if (gridHandlersAttached) return;
  gridButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectGridCell(parseInt(button.dataset.index, 10));
    });
  });
  gridHandlersAttached = true;
}

function selectGridCell(index) {
  selectedGridIndex = index;
  renderGridPlacement(getGridAssignments());
}

function renderGridPlacement(assignments) {
  gridButtons.forEach((button, index) => {
    const type = assignments[index];
    button.classList.toggle("selected", index === selectedGridIndex);
    button.classList.toggle("queue", type === "queue");
    button.classList.toggle("ad", type === "ad");
    const label = button.querySelector(".grid-type");
    if (label) label.innerText = type === "queue" ? "Queue" : "Ad";
  });

  const activeType = assignments[selectedGridIndex];
  elGridAssignmentSelect.value = activeType;
  elGridAdModeSelect.value = getSelectedGridAdMode();
  elGridInfo.innerText = `Selected grid ${selectedGridIndex + 1} (${GRID_LABELS[selectedGridIndex]}) is set to ${
    activeType === "queue" ? "Queue" : "Advertisement"
  }.`;
  updateGridAdInfo();
}

function applyGridAssignment() {
  const assignments = getGridAssignments();
  const selectedType = elGridAssignmentSelect.value;
  const updatedAssignments = [...assignments];

  if (selectedType === "queue") {
    const queueIndices = assignments
      .map((value, index) => (value === "queue" ? index : -1))
      .filter((index) => index >= 0);

    if (queueIndices.length === 0) {
      updatedAssignments[selectedGridIndex] = "queue";
    } else if (queueIndices.includes(selectedGridIndex)) {
      // Already selected as queue, keep existing assignment
    } else {
      const adjacentPair = findAdjacentQueuePair(
        queueIndices,
        selectedGridIndex,
      );
      if (adjacentPair && adjacentPair.length === 2) {
        updatedAssignments.forEach((_, index) => {
          updatedAssignments[index] = adjacentPair.includes(index)
            ? "queue"
            : "ad";
        });
      } else {
        updatedAssignments.forEach((_, index) => {
          updatedAssignments[index] =
            index === selectedGridIndex ? "queue" : "ad";
        });
      }
    }

    setGridAssignments(updatedAssignments);
    renderGridPlacement(updatedAssignments);
    updateGridAdInfo();
    alert("Grid assignment updated!");
    triggerStorageEvent();
    return;
  }

  if (selectedType === "ad") {
    const queueCount = updatedAssignments.filter(
      (item) => item === "queue",
    ).length;
    if (updatedAssignments[selectedGridIndex] === "queue" && queueCount === 1) {
      alert("At least one grid must display the queue.");
      return;
    }
    updatedAssignments[selectedGridIndex] = "ad";
  }

  setGridAssignments(updatedAssignments);
  renderGridPlacement(updatedAssignments);
  updateGridAdInfo();
  alert("Grid assignment updated!");
  triggerStorageEvent();
}

function updateGridPlacementVisibility() {
  const gridCard = document.getElementById("gridPlacementCard");
  if (elLayoutSelect.value === "layout-grid") {
    gridCard.classList.remove("hidden");
  } else {
    gridCard.classList.add("hidden");
  }
}

function saveConfiguration() {
  localStorage.setItem("waktuTunggu", elWaitTime.value);
  localStorage.setItem("jumlahLoket", elCounterCount.value);
  localStorage.setItem("layout", elLayoutSelect.value);
  setGridAssignments(getGridAssignments());
  renderCounterOptions(parseInt(elCounterCount.value, 10));
  updateGridPlacementVisibility();
  alert("Configuration saved successfully!");
  triggerStorageEvent(); // Force internal page synchronization
}

function issueNewTicket() {
  let lastNumber = parseInt(localStorage.getItem("nomorTerakhir"), 10) || 0;
  lastNumber++;
  localStorage.setItem("nomorTerakhir", lastNumber);
  elLastNumber.innerText = lastNumber;
  triggerStorageEvent();
}

function callNextQueue() {
  const currentNumber =
    parseInt(localStorage.getItem("nomorSekarang"), 10) || 0;
  const lastNumber = parseInt(localStorage.getItem("nomorTerakhir"), 10) || 0;
  const selectedCounter = elCounterSelect.value;

  if (currentNumber >= lastNumber) {
    alert("All issued queue numbers have already been called!");
    return;
  }

  const nextNumber = currentNumber + 1;
  localStorage.setItem("nomorSekarang", nextNumber);
  localStorage.setItem("loketSekarang", selectedCounter);

  elCurrentNumber.innerText = nextNumber;
  elCurrentCounter.innerText = selectedCounter;
  triggerStorageEvent();
}

function resetSystem() {
  if (confirm("Reset all queue data back to 0?")) {
    localStorage.setItem("nomorSekarang", "0");
    localStorage.setItem("nomorTerakhir", "0");
    localStorage.setItem("loketSekarang", "-");
    setGridAssignments(["queue", "ad", "ad", "ad"]);
    setGridAds([null, null, null, null]);
    localStorage.removeItem("adMedia");
    localStorage.removeItem("adMediaType");
    loadAdminData();
  }
}

// Media upload handler for promotional content
const inputMediaElement = document.getElementById("inputMedia");
inputMediaElement.addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const assignments = getGridAssignments();
  if (assignments[selectedGridIndex] !== "ad") {
    alert(
      "Please select a grid cell assigned to Advertisement before uploading media.",
    );
    e.target.value = "";
    return;
  }

  const adMode = getSelectedGridAdMode();
  const reader = new FileReader();
  reader.onload = function (event) {
    if (adMode === "shared") {
      localStorage.setItem("adMedia", event.target.result);
      localStorage.setItem("adMediaType", file.type);
      alert("Shared advertisement updated for all shared ad grids!");
    } else {
      const ads = getGridAds();
      ads[selectedGridIndex] = {
        mediaData: event.target.result,
        mediaType: file.type,
      };
      setGridAds(ads);
      alert("Custom advertisement updated for the selected grid!");
    }
    updateGridAdInfo();
    triggerStorageEvent();
  };
  reader.readAsDataURL(file);
});

// Helper to trigger storage event updates inside the same or different tabs
function triggerStorageEvent() {
  window.dispatchEvent(new Event("storage"));
}

// Run
loadAdminData();
