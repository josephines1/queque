// Initialize default state in localStorage when empty
const dataDefaults = {
  nomorSekarang: "0",
  nomorTerakhir: "0",
  loketSekarang: "-",
  waktuTunggu: "5",
  jumlahLoket: "3",
  layout: "layout-full",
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

// Load data when the page is opened
function loadAdminData() {
  elCurrentNumber.innerText = localStorage.getItem("nomorSekarang");
  elLastNumber.innerText = localStorage.getItem("nomorTerakhir");
  elCurrentCounter.innerText = localStorage.getItem("loketSekarang");
  elWaitTime.value = localStorage.getItem("waktuTunggu");
  elCounterCount.value = localStorage.getItem("jumlahLoket");
  elLayoutSelect.value = localStorage.getItem("layout");

  // Update counter options dynamically based on active counters
  renderCounterOptions(parseInt(localStorage.getItem("jumlahLoket"), 10));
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

function saveConfiguration() {
  localStorage.setItem("waktuTunggu", elWaitTime.value);
  localStorage.setItem("jumlahLoket", elCounterCount.value);
  localStorage.setItem("layout", elLayoutSelect.value);
  renderCounterOptions(parseInt(elCounterCount.value, 10));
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
    loadAdminData();
  }
}

// Media upload handler for promotional content
const inputMediaElement = document.getElementById("inputMedia");
inputMediaElement.addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    localStorage.setItem("adMedia", event.target.result);
    localStorage.setItem("adMediaType", file.type);
    alert("Promotional media updated!");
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
