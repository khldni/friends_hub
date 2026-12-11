// ==========================================
// 0. SAMBUNGAN FIREBASE FIRESTORE
// ==========================================
const firebaseConfig = {
  apiKey: "GANTI_DENGAN_API_KEY_ANDA",
  authDomain: "GANTI_DENGAN_AUTH_DOMAIN_ANDA",
  projectId: "GANTI_DENGAN_PROJECT_ID_ANDA",
  storageBucket: "GANTI_DENGAN_STORAGE_BUCKET_ANDA",
  messagingSenderId: "GANTI_DENGAN_SENDER_ID_ANDA",
  appId: "GANTI_DENGAN_APP_ID_ANDA"
};

let db = null;
try {
  if (typeof firebase !== 'undefined' && firebaseConfig.apiKey && !firebaseConfig.apiKey.startsWith("GANTI_")) {
    firebase.initializeApp(firebaseConfig);
    db = firebase.firestore();
  }
} catch (e) {
  db = null;
}

// ==========================================
// LABEL NAMA PENUH 6 SUBJEK
// ==========================================
const labelSubjek = {
  fiz: 'Fizik',
  chem: 'Kimia',
  snkomp: 'Sains Komputer',
  sej: 'Sejarah',
  addmath: 'Add Math',
  math: 'Matematik'
};

function namaPenuhSubjek(kod) {
  return labelSubjek[kod] || String(kod).toUpperCase();
}

// ==========================================
// 1. NAVIGASI TAB & TEMA LATAR BELAKANG
// ==========================================
function bukaTab(namaTab) {
  document.querySelectorAll('.tab-content').forEach(function (el) {
    el.style.display = 'none';
  });
  document.querySelectorAll('.tab-btn').forEach(function (btn) {
    btn.classList.remove('aktif');
  });

  document.getElementById('tab-' + namaTab).style.display = 'block';
  document.getElementById('btn-' + namaTab).classList.add('aktif');

  if (namaTab === 'game') {
    document.body.className = 'tema-ocean';
  } else {
    document.body.className = 'tema-galaxy';
  }
}

function bukaSubGame(namaSub) {
  document.querySelectorAll('.sub-game').forEach(function (el) {
    el.style.display = 'none';
  });
  document.querySelectorAll('.sub-btn').forEach(function (btn) {
    btn.classList.remove('aktif');
  });

  document.getElementById(namaSub).style.display = 'block';
  document.getElementById('sub-' + namaSub).classList.add('aktif');
}

// ==========================================
// 2. POMODORO TIMER & BUKU NOTA IKUT SUBJEK
// ==========================================
let masaBaki = 25 * 60;
let pemasaId = null;

function kemaskiniPaparanTimer() {
  let minit = Math.floor(masaBaki / 60);
  let saat = masaBaki % 60;
  document.getElementById('paparanTimer').innerText =
    String(minit).padStart(2, '0') + ':' + String(saat).padStart(2, '0');
}

function mulaTimer() {
  if (pemasaId !== null) return;
  pemasaId = setInterval(function () {
    if (masaBaki > 0) {
      masaBaki--;
      kemaskiniPaparanTimer();
    } else {
      clearInterval(pemasaId);
      pemasaId = null;
      alert('⏰ Masa 25 minit tamat! Rehat sekejap.');
    }
  }, 1000);
}

function hentiTimer() {
  clearInterval(pemasaId);
  pemasaId = null;
}

function resetTimer() {
  hentiTimer();
  masaBaki = 25 * 60;
  kemaskiniPaparanTimer();
}

let senaraiNotaRingkas = JSON.parse(localStorage.getItem('bukuNotaFriendsHub')) || [];

function kosongkanBorangNota() {
  document.getElementById('tajukNotaRingkas').value = '';
  document.getElementById('notaInput').value = '';
}

function paparBukuNota() {
  let bekas = document.getElementById('senaraiBukuNota');
  let penapis = document.getElementById('penapisSubjekNota').value;
  if (!bekas) return;

  let dataDitapis = penapis === 'SEMUA'
    ? senaraiNotaRingkas
    : senaraiNotaRingkas.filter(function (item) {
        return item.subjek === penapis;
      });

  bekas.innerHTML = '';
  if (dataDitapis.length === 0) {
    bekas.innerHTML = '<p style="opacity:0.7; font-size:13px;">Belum ada nota ringkas disimpan untuk pilihan ini.</p>';
    return;
  }

  dataDitapis.forEach(function (item) {
    let kad = document.createElement('div');
    kad.className = 'nota-item';

    let atas = document.createElement('div');
    atas.className = 'nota-item-atas';

    let tagSubjek = document.createElement('span');
    tagSubjek.className = 'tag-subjek';
    tagSubjek.textContent = namaPenuhSubjek(item.subjek);

    let masa = document.createElement('span');
    masa.className = 'nota-masa';
    masa.textContent = item.masa || '';

    atas.appendChild(tagSubjek);
    atas.appendChild(masa);

    let tajuk = document.createElement('div');
    tajuk.className = 'nota-tajuk';
    tajuk.textContent = item.tajuk || ('Nota ' + namaPenuhSubjek(item.subjek));

    let isi = document.createElement('div');
    isi.className = 'nota-isi';
    isi.textContent = item.isi;

    let butangRow = document.createElement('div');
    butangRow.style.marginTop = '8px';
    butangRow.style.display = 'flex';
    butangRow.style.gap = '6px';

    let btnMuat = document.createElement('button');
    btnMuat.type = 'button';
    btnMuat.textContent = '✏️ Edit';
    btnMuat.style.padding = '5px 10px';
    btnMuat.style.fontSize = '12px';
    btnMuat.onclick = function () {
      if (labelSubjek[item.subjek]) {
        document.getElementById('subjekNota').value = item.subjek;
      }
      document.getElementById('tajukNotaRingkas').value = item.tajuk || '';
      document.getElementById('notaInput').value = item.isi;
    };

    let btnPadam = document.createElement('button');
    btnPadam.type = 'button';
    btnPadam.textContent = '🗑️ Padam';
    btnPadam.style.padding = '5px 10px';
    btnPadam.style.fontSize = '12px';
    btnPadam.style.background = '#b91c1c';
    btnPadam.onclick = function () {
      padamNotaRingkas(item.id);
    };

    butangRow.appendChild(btnMuat);
    butangRow.appendChild(btnPadam);

    kad.appendChild(atas);
    kad.appendChild(tajuk);
    kad.appendChild(isi);
    kad.appendChild(butangRow);
    bekas.appendChild(kad);
  });
}

async function segerakBukuNotaFirestore() {
  if (!db) return;
  try {
    await db.collection('friendsHub').doc('bukuNotaSubjek').set({
      senarai: senaraiNotaRingkas
    });
  } catch (e) {
    // Biarkan data tempatan jika gagal sambung
  }
}

async function simpanNota() {
  let subjek = document.getElementById('subjekNota').value;
  let tajuk = document.getElementById('tajukNotaRingkas').value.trim();
  let isi = document.getElementById('notaInput').value.trim();
  let status = document.getElementById('statusNota');

  if (!isi) {
    status.style.color = '#ffab91';
    status.innerText = '⚠️ Tulis isi nota ringkas dahulu sebelum simpan.';
    setTimeout(function () { status.innerText = ''; }, 2000);
    return;
  }

  let rekodBaharu = {
    id: String(Date.now()),
    subjek: subjek,
    tajuk: tajuk || ('Ringkasan ' + namaPenuhSubjek(subjek)),
    isi: isi,
    masa: new Date().toLocaleString('ms-MY', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
  };

  senaraiNotaRingkas.unshift(rekodBaharu);
  localStorage.setItem('bukuNotaFriendsHub', JSON.stringify(senaraiNotaRingkas));
  paparBukuNota();

  status.style.color = '#80cbc4';
  status.innerText = '✅ Disimpan ke fail nota ' + namaPenuhSubjek(subjek) + '!';

  if (db) {
    await segerakBukuNotaFirestore();
  }

  kosongkanBorangNota();
  setTimeout(function () {
    status.innerText = '';
  }, 2200);
}

async function padamNotaRingkas(idNota) {
  senaraiNotaRingkas = senaraiNotaRingkas.filter(function (item) {
    return item.id !== idNota;
  });
  localStorage.setItem('bukuNotaFriendsHub', JSON.stringify(senaraiNotaRingkas));
  paparBukuNota();
  if (db) {
    await segerakBukuNotaFirestore();
  }
}

async function muatNotaDariDatabase() {
  paparBukuNota();
  if (!db) return;
  try {
    let doc = await db.collection('friendsHub').doc('bukuNotaSubjek').get();
    if (doc.exists && Array.isArray(doc.data().senarai)) {
      senaraiNotaRingkas = doc.data().senarai;
      localStorage.setItem('bukuNotaFriendsHub', JSON.stringify(senaraiNotaRingkas));
      paparBukuNota();
    }
  } catch (e) {
    // Kekalkan senarai tempatan jika luar talian
  }
}

// ==========================================
// 3. CHAT GENG (REALTIME FIRESTORE + BACKUP LOKAL)
// ==========================================
let senaraiChatLokal = JSON.parse(localStorage.getItem('chatFriendsHub')) || [];

function formatMasaMesej(timestampObj) {
  if (!timestampObj) {
    return new Date().toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
  }
  let tarikh = timestampObj.toDate ? timestampObj.toDate() : new Date(timestampObj);
  return tarikh.toLocaleTimeString('ms-MY', { hour: '2-digit', minute: '2-digit' });
}

function paparSenaraiMesej(senaraiData) {
  let bekas = document.getElementById('senaraiMesej');
  bekas.innerHTML = '';

  if (!senaraiData || senaraiData.length === 0) {
    bekas.innerHTML = '<p style="opacity:0.7; font-size:13px;">Belum ada mesej. Mulakan perbualan!</p>';
    return;
  }

  let namaSaya = (document.getElementById('namaPengirim').value.trim() || '').toLowerCase();

  senaraiData.forEach(function (data) {
    let adalahSaya = namaSaya && (data.nama || '').toLowerCase() === namaSaya;
    let div = document.createElement('div');
    div.className = adalahSaya ? 'chat-item chat-saya' : 'chat-item';

    let kepala = document.createElement('div');
    kepala.className = 'chat-meta';
    kepala.textContent = (data.nama || 'Kawan') + ' • ' + formatMasaMesej(data.masa);

    let badan = document.createElement('div');
    badan.className = 'chat-teks';
    badan.textContent = data.teks || '';

    div.appendChild(kepala);
    div.appendChild(badan);
    bekas.appendChild(div);
  });

  bekas.scrollTop = bekas.scrollHeight;
}

function dengarMesejRealtime() {
  if (!db) {
    paparSenaraiMesej(senaraiChatLokal);
    return;
  }

  db.collection('mesejChat')
    .orderBy('masa', 'asc')
    .limitToLast(50)
    .onSnapshot(function (snapshot) {
      let senarai = [];
      snapshot.forEach(function (doc) {
        senarai.push(doc.data());
      });
      paparSenaraiMesej(senarai);
    }, function () {
      paparSenaraiMesej(senaraiChatLokal);
    });
}

async function hantarMesej() {
  let inputNama = document.getElementById('namaPengirim');
  let nama = inputNama.value.trim() || 'Kawan';
  let input = document.getElementById('inputMesej');
  let teks = input.value.trim();
  if (!teks) return;

  localStorage.setItem('namaChatFriendsHub', nama);
  input.value = '';

  if (!db) {
    senaraiChatLokal.push({ nama: nama, teks: teks, masa: new Date().toISOString() });
    localStorage.setItem('chatFriendsHub', JSON.stringify(senaraiChatLokal));
    paparSenaraiMesej(senaraiChatLokal);
    return;
  }

  await db.collection('mesejChat').add({
    nama: nama,
    teks: teks,
    masa: firebase.firestore.FieldValue.serverTimestamp()
  });
}

// ==========================================
// 4. KUIZ IKUT 6 SUBJEK + SKOR TERBAIK
// ==========================================
const bankSoalanSubjek = {
  fiz: [
    {
      soalan: '1. Apakah unit SI bagi daya (Force)?',
      pilihan: ['Joule (J)', 'Newton (N)', 'Watt (W)'],
      jawapanBetul: 1
    },
    {
      soalan: '2. Pecutan graviti di permukaan Bumi ialah kira-kira...',
      pilihan: ['9.81 m/s²', '3.0 × 10⁸ m/s', '1.6 m/s²'],
      jawapanBetul: 0
    }
  ],
  chem: [
    {
      soalan: '1. Apakah simbol kimia bagi Natrium?',
      pilihan: ['Na', 'K', 'S'],
      jawapanBetul: 0
    },
    {
      soalan: '2. Berapakah nilai pH bagi air tulen pada suhu bilik?',
      pilihan: ['5', '7', '9'],
      jawapanBetul: 1
    }
  ],
  snkomp: [
    {
      soalan: '1. Dalam sistem binari, apakah nilai perpuluhan bagi 101₂?',
      pilihan: ['3', '5', '6'],
      jawapanBetul: 1
    },
    {
      soalan: '2. Struktur kawalan manakah yang mengulang blok kod berdasarkan syarat?',
      pilihan: ['Gelung (Loop)', 'Pemalar (Constant)', 'Komen'],
      jawapanBetul: 0
    }
  ],
  sej: [
    {
      soalan: '1. Bilakah Persekutuan Tanah Melayu mencapai kemerdekaan?',
      pilihan: ['16 September 1963', '31 Ogos 1957', '1 Mei 1946'],
      jawapanBetul: 1
    },
    {
      soalan: '2. Siapakah Perdana Menteri Malaysia yang pertama?',
      pilihan: ['Tun Abdul Razak', 'Tunku Abdul Rahman', 'Tun Hussein Onn'],
      jawapanBetul: 1
    }
  ],
  addmath: [
    {
      soalan: '1. Jika f(x) = 2x + 3, berapakah nilai f(4)?',
      pilihan: ['8', '11', '14'],
      jawapanBetul: 1
    },
    {
      soalan: '2. Terbitan pertama (dy/dx) bagi y = x² ialah...',
      pilihan: ['2x', 'x', '2'],
      jawapanBetul: 0
    }
  ],
  math: [
    {
      soalan: '1. Berapakah hasil tambah sudut pedalaman sebuah segitiga?',
      pilihan: ['90°', '180°', '360°'],
      jawapanBetul: 1
    },
    {
      soalan: '2. Apakah nilai bagi 3² + 4²?',
      pilihan: ['12', '25', '49'],
      jawapanBetul: 1
    }
  ]
};

let subjekSemasa = 'fiz';
let indeksSoalan = 0;
let markah = 0;
let rekodSkorTerbaik = JSON.parse(localStorage.getItem('skorTerbaikKuiz')) || {};

function ambilSkorTerbaikSubjek(subjek) {
  return rekodSkorTerbaik[subjek] || 0;
}

function kemaskiniPaparanSkorTerbaik() {
  let elSkorTerbaik = document.getElementById('skorTerbaikKuiz');
  if (!elSkorTerbaik) return;
  let jumlahSoalan = bankSoalanSubjek[subjekSemasa].length;
  let terbaik = ambilSkorTerbaikSubjek(subjekSemasa);
  elSkorTerbaik.innerText = '🏆 Skor Terbaik (' + namaPenuhSubjek(subjekSemasa) + '): ' + terbaik + ' / ' + jumlahSoalan;
}

function semakDanSimpanSkorTerbaik() {
  let terbaikLama = ambilSkorTerbaikSubjek(subjekSemasa);
  if (markah > terbaikLama) {
    rekodSkorTerbaik[subjekSemasa] = markah;
    localStorage.setItem('skorTerbaikKuiz', JSON.stringify(rekodSkorTerbaik));
    kemaskiniPaparanSkorTerbaik();
    return true;
  }
  return false;
}

function tukarSubjekKuiz() {
  subjekSemasa = document.getElementById('pilihSubjek').value;
  indeksSoalan = 0;
  markah = 0;
  document.getElementById('maklumBalasKuiz').innerText = '';
  kemaskiniPaparanSkorTerbaik();
  paparSoalan();
}

function paparSoalan() {
  let senarai = bankSoalanSubjek[subjekSemasa];
  let markahEl = document.getElementById('markahKuiz');
  let soalanEl = document.getElementById('soalanKuiz');
  let pilihanEl = document.getElementById('pilihanJawapan');
  let maklumBalasEl = document.getElementById('maklumBalasKuiz');

  markahEl.innerText = 'Markah: ' + markah + ' / ' + senarai.length;
  pilihanEl.innerHTML = '';

  if (indeksSoalan >= senarai.length) {
    let rekodBaru = semakDanSimpanSkorTerbaik();
    soalanEl.innerText = '🎉 Kuiz ' + namaPenuhSubjek(subjekSemasa) + ' tamat!';
    maklumBalasEl.innerText = rekodBaru
      ? '🔥 Rekod baharu! Markah akhir: ' + markah + ' / ' + senarai.length + '.'
      : 'Markah akhir: ' + markah + ' / ' + senarai.length + '. Tekan Main Semula atau tukar subjek lain!';
    return;
  }

  let data = senarai[indeksSoalan];
  soalanEl.innerText = data.soalan;

  data.pilihan.forEach(function (teksPilihan, i) {
    let btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'pilihan-btn';
    btn.innerText = teksPilihan;
    btn.onclick = function () {
      if (i === data.jawapanBetul) {
        markah++;
        maklumBalasEl.style.color = '#80cbc4';
        maklumBalasEl.innerText = 'Betul! +1 markah';
      } else {
        maklumBalasEl.style.color = '#ffab91';
        maklumBalasEl.innerText = 'Kurang tepat. Jawapan betul: ' + data.pilihan[data.jawapanBetul];
      }
      indeksSoalan++;
      setTimeout(function () {
        maklumBalasEl.innerText = '';
        paparSoalan();
      }, 800);
    };
    pilihanEl.appendChild(btn);
  });
}

function mulaSemulaKuiz() {
  indeksSoalan = 0;
  markah = 0;
  document.getElementById('maklumBalasKuiz').innerText = '';
  kemaskiniPaparanSkorTerbaik();
  paparSoalan();
}

// ==========================================
// 5. MINI-GAME SEPAKAN PENALTI BOLA
// ==========================================
let golSemasa = 0;
let rekodGolTerbaik = parseInt(localStorage.getItem('rekodGolBola') || '0', 10);
let sedangMenendang = false;

function kemaskiniStatusBola(teksTambahan) {
  let el = document.getElementById('statusBola');
  if (!el) return;
  let asas = 'Gol: ' + golSemasa + ' | Rekod Terbaik: ' + rekodGolTerbaik;
  el.innerText = teksTambahan ? asas + ' — ' + teksTambahan : asas;
}

function lukisPadangBola(posisiBola, posisiKiper) {
  let canvas = document.getElementById('padangBola');
  if (!canvas) return;
  let ctx = canvas.getContext('2d');
  let w = canvas.width;
  let h = canvas.height;

  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#1b5e20';
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(70, 22, w - 140, 48);

  let xKiper = posisiKiper === 'kiri' ? 105 : posisiKiper === 'kanan' ? w - 105 : w / 2;
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(xKiper, 54, 11, 0, Math.PI * 2);
  ctx.fill();

  let xBola = w / 2;
  let yBola = h - 32;
  if (posisiBola === 'kiri') {
    xBola = 105;
    yBola = 52;
  } else if (posisiBola === 'kanan') {
    xBola = w - 105;
    yBola = 52;
  } else if (posisiBola === 'tengah') {
    xBola = w / 2;
    yBola = 52;
  }

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(xBola, yBola, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function tendangBola(arahPemain) {
  if (sedangMenendang) return;
  sedangMenendang = true;

  let senaraiArah = ['kiri', 'tengah', 'kanan'];
  let arahKiper = senaraiArah[Math.floor(Math.random() * senaraiArah.length)];

  lukisPadangBola(arahPemain, arahKiper);

  if (arahPemain !== arahKiper) {
    golSemasa++;
    if (golSemasa > rekodGolTerbaik) {
      rekodGolTerbaik = golSemasa;
      localStorage.setItem('rekodGolBola', String(rekodGolTerbaik));
    }
    kemaskiniStatusBola('⚽ GOL! Kiper ke ' + arahKiper + '.');
  } else {
    golSemasa = 0;
    kemaskiniStatusBola('🧤 Diselamatkan penjaga gol (' + arahKiper + ')!');
  }

  setTimeout(function () {
    lukisPadangBola(null, 'tengah');
    sedangMenendang = false;
  }, 900);
}

// ==========================================
// 6. PAPAN Q&A
// ==========================================
let senaraiQna = JSON.parse(localStorage.getItem('qnaFriendsHub')) || [];

function paparSoalanSusah() {
  let bekas = document.getElementById('senaraiSoalanSusah');
  bekas.innerHTML = '';

  if (senaraiQna.length === 0) {
    bekas.innerHTML = '<p style="opacity:0.7; font-size:13px;">Belum ada soalan lagi.</p>';
    return;
  }

  senaraiQna.forEach(function (item, indeks) {
    let kad = document.createElement('div');
    kad.className = 'qna-item';

    let senaraiJawapanHtml = item.jawapan.map(function (j) {
      return '<div class="jawapan-item">↳ ' + j + '</div>';
    }).join('');

    kad.innerHTML =
      '<p style="font-weight:bold;">❓ ' + item.soalan + '</p>' +
      senaraiJawapanHtml +
      '<div class="input-row" style="margin-top:6px;">' +
      '<input type="text" id="jawapan-' + indeks + '" placeholder="Tulis jawapan..." />' +
      '<button type="button" onclick="tambahJawapanQna(' + indeks + ')">Balas</button>' +
      '</div>';

    bekas.appendChild(kad);
  });
}

function tambahSoalanSusah() {
  let input = document.getElementById('inputSoalanBaru');
  let teks = input.value.trim();
  if (!teks) return;

  senaraiQna.push({ soalan: teks, jawapan: [] });
  localStorage.setItem('qnaFriendsHub', JSON.stringify(senaraiQna));
  input.value = '';
  paparSoalanSusah();
}

function tambahJawapanQna(indeks) {
  let input = document.getElementById('jawapan-' + indeks);
  let teks = input.value.trim();
  if (!teks) return;

  senaraiQna[indeks].jawapan.push(teks);
  localStorage.setItem('qnaFriendsHub', JSON.stringify(senaraiQna));
  paparSoalanSusah();
}

// ==========================================
// 7. MULA APLIKASI & SERVICE WORKER
// ==========================================
window.onload = function () {
  let namaTersimpan = localStorage.getItem('namaChatFriendsHub');
  if (namaTersimpan) {
    document.getElementById('namaPengirim').value = namaTersimpan;
  }

  kemaskiniPaparanTimer();
  muatNotaDariDatabase();
  dengarMesejRealtime();
  bukaTab('study');
  bukaSubGame('kuizSubjek');
  tukarSubjekKuiz();
  lukisPadangBola(null, 'tengah');
  kemaskiniStatusBola();
  paparSoalanSusah();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(function () {
      // Abaikan ralat jika dibuka terus melalui file:// tanpa pelayan tempatan
    });
  }
};