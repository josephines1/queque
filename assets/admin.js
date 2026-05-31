// Inisialisasi State Awal di LocalStorage jika kosong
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

// Dom Elements
const elNomorSekarang = document.getElementById("txtNomorSekarang");
const elNomorTerakhir = document.getElementById("txtNomorTerakhir");
const elLoketSekarang = document.getElementById("txtLoketSekarang");
const elWaktuTunggu = document.getElementById("waktuTunggu");
const elJumlahLoket = document.getElementById("jumlahLoket");
const elLayoutSelect = document.getElementById("layoutSelect");
const elLoketPanggil = document.getElementById("loketPanggil");

// Load data saat halaman dibuka
function loadAdminData() {
  elNomorSekarang.innerText = localStorage.getItem("nomorSekarang");
  elNomorTerakhir.innerText = localStorage.getItem("nomorTerakhir");
  elLoketSekarang.innerText = localStorage.getItem("loketSekarang");
  elWaktuTunggu.value = localStorage.getItem("waktuTunggu");
  elJumlahLoket.value = localStorage.getItem("jumlahLoket");
  elLayoutSelect.value = localStorage.getItem("layout");

  // Update opsi pilihan loket secara dinamis berdasarkan jumlah loket aktif
  renderOpsiLoket(parseInt(localStorage.getItem("jumlahLoket")));
}

function renderOpsiLoket(jumlah) {
  elLoketPanggil.innerHTML = "";
  for (let i = 1; i <= jumlah; i++) {
    let opt = document.createElement("option");
    opt.value = `LOKET ${i}`;
    opt.innerText = `Loket ${i}`;
    elLoketPanggil.appendChild(opt);
  }
}

function simpanKonfigurasi() {
  localStorage.setItem("waktuTunggu", elWaktuTunggu.value);
  localStorage.setItem("jumlahLoket", elJumlahLoket.value);
  localStorage.setItem("layout", elLayoutSelect.value);
  renderOpsiLoket(parseInt(elJumlahLoket.value));
  alert("Konfigurasi berhasil disimpan!");
  triggerStorageEvent(); // Paksa sinkronisasi internal halaman
}

function cetakAntrianBaru() {
  let terakhir = parseInt(localStorage.getItem("nomorTerakhir")) || 0;
  terakhir++;
  localStorage.setItem("nomorTerakhir", terakhir);
  elNomorTerakhir.innerText = terakhir;
  triggerStorageEvent();
}

function panggilAntrian() {
  let sekarang = parseInt(localStorage.getItem("nomorSekarang")) || 0;
  let terakhir = parseInt(localStorage.getItem("nomorTerakhir")) || 0;
  let loketPilihan = elLoketPanggil.value;

  if (sekarang >= terakhir) {
    alert("Semua nomor antrian yang tercetak sudah dipanggil!");
    return;
  }

  sekarang++;
  localStorage.setItem("nomorSekarang", sekarang);
  localStorage.setItem("loketSekarang", loketPilihan);

  elNomorSekarang.innerText = sekarang;
  elLoketSekarang.innerText = loketPilihan;
  triggerStorageEvent();
}

function resetSistem() {
  if (confirm("Reset seluruh antrian kembali ke 0?")) {
    localStorage.setItem("nomorSekarang", "0");
    localStorage.setItem("nomorTerakhir", "0");
    localStorage.setItem("loketSekarang", "-");
    loadAdminData();
  }
}

// Handler Upload Media Iklan
document.getElementById("inputMedia").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (event) {
    localStorage.setItem("adMedia", event.target.result);
    localStorage.setItem("adMediaType", file.type);
    alert("Media iklan diperbarui!");
    triggerStorageEvent();
  };
  reader.readAsDataURL(file);
});

// Helper agar update di tab yang sama/berbeda berjalan simultan
function triggerStorageEvent() {
  window.dispatchEvent(new Event("storage"));
}

// Run
loadAdminData();
