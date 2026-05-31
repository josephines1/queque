function updateDisplay() {
  // Ambil data terbaru dari localStorage
  const nomorSekarang = parseInt(localStorage.getItem("nomorSekarang")) || 0;
  const nomorTerakhir = parseInt(localStorage.getItem("nomorTerakhir")) || 0;
  const loketSekarang = localStorage.getItem("loketSekarang") || "-";
  const waktuTunggu = parseInt(localStorage.getItem("waktuTunggu")) || 5;
  const jumlahLoket = parseInt(localStorage.getItem("jumlahLoket")) || 1;
  const layoutAktif = localStorage.getItem("layout") || "layout-full";

  const mediaData = localStorage.getItem("adMedia");
  const mediaType = localStorage.getItem("adMediaType");

  let estimasiMenit = 0;

  // REVISI LOGIKA ESTIMASI:
  // Sisa antrian yang belum dipanggil = Nomor Terakhir dicetak - Nomor Sekarang diproses
  const sisaAntrian = nomorTerakhir - nomorSekarang;

  if (nomorSekarang === 0) {
    if (nomorTerakhir > 0) {
      // Loket belum buka, perhitungan dimulai dari antrian pertama di slot terdepan
      estimasiMenit = Math.ceil(nomorTerakhir / jumlahLoket) * waktuTunggu;
    } else {
      estimasiMenit = 0;
    }
  } else {
    // Sisa orang yang benar-benar belum dipanggil
    const sisaAntrian = nomorTerakhir - nomorSekarang;

    if (sisaAntrian > 0) {
      // Logika Paralel: Menghitung berapa kali siklus putaran loket yang harus dilewati
      // Urutan ke-3 dengan 2 loket -> ceil(1 / 2) = 1 siklus tunggu -> 1 * 6 menit = 6 menit.
      estimasiMenit = Math.ceil(sisaAntrian / jumlahLoket) * waktuTunggu;
    } else {
      estimasiMenit = 0;
    }
  }

  // Render ke komponen HTML Display
  document.getElementById("lblNomor").innerText = nomorSekarang;
  document.getElementById("lblLoket").innerText =
    nomorSekarang > 0 ? loketSekarang : "-";
  document.getElementById("lblTerakhir").innerText = nomorTerakhir;
  document.getElementById("lblEstimasi").innerText = `${estimasiMenit} Menit`;

  // Atur Class Layout Wrapper
  const wrapper = document.getElementById("mainWrapper");
  wrapper.className = "wrapper " + layoutAktif;

  // Render Media Iklan
  const adContainer = document.getElementById("adContainer");
  if (mediaData && mediaType) {
    // Cek jika elemen media di dalam container sudah sesuai agar tidak kedip/reload terus menerus
    const currentMedia = adContainer.querySelector("img, video");
    if (!currentMedia || currentMedia.src !== mediaData) {
      if (mediaType.startsWith("image/")) {
        adContainer.innerHTML = `<img src="${mediaData}" alt="Iklan">`;
      } else if (mediaType.startsWith("video/")) {
        adContainer.innerHTML = `<video src="${mediaData}" autoplay loop muted></video>`;
      }
    }
  }
}

// Inisialisasi awal saat load
updateDisplay();

// Dengarkan perubahan dari Halaman Dapur secara Real-Time
window.addEventListener("storage", updateDisplay);
