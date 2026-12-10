// level 6 (baru): detektif link
const DT = DATA.detective

function orderStep (host, api) {
  return dragBoard(host, {
    ordered: true,
    bins: DT.steps.map((_, i) => ({ id: `s${i + 1}`, label: String(i + 1), sub: `langkah ke-${i + 1}`, cap: 1 })),
    cards: DT.steps.map(([label, why], i) => ({ id: `l${i + 1}`, label, to: `s${i + 1}`, why })),
    missText: (card, bin) => {
      const right = +card.to.slice(1)
      const here = +bin.id.slice(1)
      return `Langkah ini datang ${right < here ? 'lebih <b>awal</b>' : 'lebih <b>akhir</b>'} dari urutan ke-${here}. Apa yang harus siap dulu sebelum langkah ini bisa dikerjakan?`
    }
  }, api)
}

async function caseStep (host, api) {
  host.innerHTML = `<div class="row" aria-hidden="true" style="justify-content:center">
    <svg viewBox="0 0 120 70" style="width:120px"><circle cx="48" cy="32" r="22" fill="rgba(255,255,255,.6)" stroke="#1d4f86" stroke-width="6"/><path d="M64 48 86 66" stroke="#1d4f86" stroke-width="9" stroke-linecap="round"/><path d="M38 30q10-12 20 0" fill="none" stroke="#e2631f" stroke-width="3" stroke-linecap="round"/></svg></div><div id="case-q"></div>`
  await choices($('case-q'), DT.cases, api, false)
}

async function dataStep (host, api) {
  host.innerHTML = `<div class="scroll-x"><table class="grid-table"><caption class="soft" style="text-align:left;margin-bottom:6px">Lembar data Kelompok 2 (di lapangan sekolah)</caption>
    <thead><tr><th>Kondisi</th><th>Jarak</th><th>Signal</th><th>≈ dBm</th><th>Ping loss</th></tr></thead>
    <tbody><tr><td>Tanpa wajan</td><td>10 m</td><td>70%</td><td>−65</td><td>0%</td></tr><tr><td>Tanpa wajan</td><td>30 m</td><td>36%</td><td>−82</td><td>25%</td></tr>
    <tr><td>Dengan wajan</td><td>10 m</td><td>90%</td><td>−55</td><td>0%</td></tr><tr><td>Dengan wajan</td><td>30 m</td><td>72%</td><td>−64</td><td>0%</td></tr></tbody></table></div>
    <div id="data-q" style="margin-top:12px"></div>`
  await shortAnswer($('data-q'), DT.gap, api)
  await choices($('data-q'), DT.dataQs, api, false)
}

runLevel({
  id: 'detektif',
  goals: [
    'Mengurutkan langkah menyiapkan dan menguji link wireless Point-to-Point.',
    'Menemukan penyebab link gagal atau lemah pakai SOP troubleshooting.',
    'Membandingkan data tanpa wajan dan dengan wajan lalu menyimpulkan dengan jujur.'
  ],
  stages: [
    { title: 'Susun urutan uji link', task: 'Seret enam langkah ke slot 1–6 sesuai urutan kerja di lapangan.', hint: 'Prasyarat dulu (adapter, WiFi bawaan), lalu pemancar (hotspot), penerima (connect), cek IP, baru ping.', play: orderStep },
    { title: 'Kasus di lapangan', task: 'Lima kelompok kena masalah. Jadi detektif: pilih penyebab atau tindakan yang paling pas.', hint: 'SOP: catat gejala, cek dari yang paling dasar (adapter, WiFi bawaan, hotspot, IP, firewall, lalu arah dan posisi antena), ubah satu hal tiap kali.', play: caseStep },
    { title: 'Data jujur', task: 'Baca lembar data, hitung selisihnya, lalu tarik kesimpulan.', hint: 'Selisih dB = dBm dengan wajan − dBm tanpa wajan di jarak yang sama. Data dicatat apa adanya.', play: dataStep }
  ]
})
