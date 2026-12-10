// level 4 (baru): bengkel wajanbolic
const AS = DATA.assemble
const feeder = (D, d) => D * D / (16 * d)
const comma = (x, n = 2) => x.toFixed(n).replace('.', ',')

function panSketch (D, d) {
  return `<svg viewBox="0 0 420 200" style="width:100%;max-width:460px;display:block" role="img" aria-label="Penampang wajan diameter ${D} cm kedalaman ${d} cm">
    <path d="M50 50 Q210 250 370 50" fill="#eef3f8" stroke="#56687a" stroke-width="7" stroke-linecap="round"/>
    <line x1="50" y1="50" x2="370" y2="50" stroke="#8a99ad" stroke-width="2" stroke-dasharray="6 5"/>
    <path d="M50 185H370M50 178v14M370 178v14" stroke="#1d4f86" stroke-width="2.5" stroke-linecap="round"/>
    <text x="210" y="176" font-size="16" font-weight="800" fill="#163d69" text-anchor="middle">D = ${D} cm</text>
    <path d="M390 50V150M383 50h14M383 150h14" stroke="#e2631f" stroke-width="2.5" stroke-linecap="round"/>
    <line x1="210" y1="150" x2="390" y2="150" stroke="#e2631f" stroke-width="1.5" stroke-dasharray="3 4"/>
    <text x="404" y="106" font-size="16" font-weight="800" fill="#a34a00" text-anchor="end" transform="rotate(-90 404 106)">d = ${d} cm</text></svg>`
}

function calcStep (host, api) {
  const pans = [AS.pans[0], ...shuffle(AS.pans.slice(1)).slice(0, 2)]
  return shortAnswers(host, pans.map(([D, d]) => {
    const F = feeder(D, d)
    return {
      q: `<span data-big="${D}" data-small="${d}">Hasil ukur wajan: <b>D = ${D} cm</b>, <b>d = ${d} cm</b>. Hitung <b>F = D² / (16 × d)</b> dalam cm (boleh 2 angka di belakang koma).</span>${panSketch(D, d)}`,
      ph: 'contoh: 8,50',
      check: raw => {
        const v = toNumber(raw)
        if (Number.isNaN(v)) return 'Tulis dalam bentuk angka, mis. 8,50.'
        if (Math.abs(v - F) <= 0.06) return true
        if (Math.abs(v - D / (16 * d)) < 0.05) return 'Kayaknya D belum dikuadratkan. D² = D × D.'
        if (Math.abs(v - D * D / 16 * d) < 1) return 'Urutannya: hitung (16 × d) dulu, baru D² dibagi hasil itu.'
        if (Math.abs(v - D * D / 16) < 1) return 'Penyebutnya 16 × d, bukan 16 saja.'
        return 'Pelan-pelan: (1) D², (2) 16 × d, (3) bagi (1) dengan (2).'
      },
      why: `D² = ${D * D}, 16 × d = ${16 * d}, jadi F = ${D * D} / ${16 * d} ≈ <b>${comma(F)} cm</b>. Adapter dipasang sejauh itu dari dasar wajan, diukur sepanjang pipa.`
    }
  }), api)
}

const PARTS_ART = {
  A: '<path d="M60 70 Q210 270 360 70" fill="#e2e9f1" stroke="#56687a" stroke-width="8" stroke-linecap="round"/>',
  B: '<rect x="203" y="100" width="14" height="70" rx="3" fill="#d1dae5" stroke="#7d8da0" stroke-width="1.5"/><path d="M203 112h14M203 126h14M203 140h14M203 154h14" stroke="#fff" stroke-width="1.5"/>',
  C: '<rect x="198" y="103" width="24" height="22" rx="5" fill="#17324b"/><circle cx="210" cy="114" r="4" fill="#ffc75a" class="blink"/>',
  D: '<rect x="199" y="93" width="22" height="9" rx="3" fill="#f4f4f4" stroke="#7d8da0" stroke-width="1.5"/>',
  E: '<rect x="186" y="168" width="48" height="10" rx="4" fill="#7a8794"/><circle cx="194" cy="173" r="3" fill="#d1dae5"/><circle cx="226" cy="173" r="3" fill="#d1dae5"/>',
  F: '<path d="M222 114 C300 110 280 240 352 248" fill="none" stroke="#17324b" stroke-width="4" stroke-linecap="round"/><rect x="350" y="232" width="50" height="30" rx="4" fill="#17324b"/><rect x="354" y="236" width="42" height="20" rx="2" fill="#8fd3ff"/>'
}
const PARTS_TAG = { A: [70, 122], B: [246, 156], C: [256, 114], D: [244, 88], E: [178, 200], F: [318, 196] }

async function buildStep (host, api) {
  const letters = Object.keys(PARTS_ART)
  host.innerHTML = `<svg class="scene-svg" id="rig" viewBox="0 0 420 280" role="img" aria-label="Rangka wajanbolic dengan posisi A sampai F yang masih kosong" style="max-width:560px;margin:0 auto 10px">
    <path d="M60 70 Q210 270 360 70" fill="none" stroke="#9fb1c3" stroke-width="3" stroke-dasharray="7 6"/><line x1="210" y1="170" x2="210" y2="92" stroke="#9fb1c3" stroke-width="2" stroke-dasharray="4 5"/>
    ${letters.map(k => `<g id="part-${k}" style="display:none">${PARTS_ART[k]}</g>`).join('')}
    ${letters.map(k => { const [x, y] = PARTS_TAG[k]; return `<g><circle cx="${x}" cy="${y}" r="12" fill="#e2631f" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y + 5}" font-size="14" font-weight="800" fill="#fff" text-anchor="middle">${k}</text></g>` }).join('')}
    </svg><div id="rig-board"></div>`
  await dragBoard($('rig-board'), {
    cards: AS.parts,
    bins: AS.bins,
    onPlace: (card, bin) => {
      const g = $(`part-${bin.id}`)
      if (!g) return
      g.style.display = ''
      g.classList.add('fade-in')
    }
  }, api)
}

async function focusStep (host, api) {
  const [D, d] = shuffle(AS.pans)[0]
  const F = feeder(D, d)
  const s = 300 / D
  const cx = 220
  const base = 24 + 16.5 * s
  const lip = base - d * s
  const panY = x => { const u = (x - cx) / s; return base - (u * u / (4 * F)) * s }
  let path = ''
  for (let x = cx - 150; x <= cx + 150; x += 5) path += `${x === cx - 150 ? 'M' : 'L'}${x.toFixed(1)} ${panY(x).toFixed(1)} `
  host.innerHTML = `<p class="quest-text" id="pan-info" data-big="${D}" data-small="${d}">Wajan kelompokmu: <b>D = ${D} cm</b>, <b>d = ${d} cm</b>. Geser adapter di pipa sampai pas di titik fokus, lalu <b>Kunci posisi</b>.</p>
    <svg class="scene-svg" id="focus-scene" viewBox="0 0 440 ${Math.round(base + 30)}" role="img" aria-label="Wajan dengan sinar sejajar yang dipantulkan ke titik fokus dan adapter yang bisa digeser" style="max-width:560px;margin:0 auto">
      <g id="rays" class="rays"></g>
      <path d="${path}" fill="#fff" fill-opacity=".2" stroke="#56687a" stroke-width="7" stroke-linecap="round" class="tappable" id="pan" tabindex="0" role="button" aria-label="Wajan, ketuk untuk menyalakan atau menghentikan animasi sinar"/>
      <rect x="${cx - 5}" y="${base - 16.5 * s}" width="10" height="${16.5 * s}" rx="3" fill="#d1dae5" stroke="#7d8da0" pointer-events="none"/>
      <g id="adapter" pointer-events="none"><rect x="${cx - 11}" y="-10" width="22" height="20" rx="5" fill="#17324b"/><circle cx="${cx}" cy="0" r="4" fill="#ffc75a"/></g>
      <text x="${cx + 160}" y="${lip - 8}" font-size="12" fill="#3f5a72" text-anchor="end">sinyal datang sejajar ↓</text></svg>
    <label for="focus-range"><b>Jarak adapter dari dasar wajan: <span id="focus-label"></span></b></label>
    <div class="row"><button type="button" class="round" id="focus-down" aria-label="Turunkan adapter 0,25 cm">−</button>
      <input class="slider" style="flex:1;min-width:140px" type="range" id="focus-range" min="2" max="16" step="0.25" value="3">
      <button type="button" class="round" id="focus-up" aria-label="Naikkan adapter 0,25 cm">+</button></div>
    <div id="focus-gauge"></div>
    <div class="row"><button type="button" class="pill pill-sun" id="focus-lock">Kunci posisi</button></div>
    <div class="say" id="focus-say" aria-live="polite"></div><div id="focus-q"></div>`
  const range = $('focus-range')
  const gauge = makeGauge($('focus-gauge'))
  let pos = 3
  let animate = true
  const draw = () => {
    pos = +range.value
    const ya = base - pos * s
    const yf = base - F * s
    const near = Math.abs(pos - F) <= 0.5
    $('adapter').setAttribute('transform', `translate(0,${ya.toFixed(1)})`)
    $('rays').innerHTML = [-130, -95, -60, 60, 95, 130].map(dx => {
      const x = cx + dx
      const yh = panY(x)
      const vx = cx - x
      const vy = yf - yh
      const L = Math.hypot(vx, vy)
      return `<path d="M${x} 10 L${x} ${yh.toFixed(1)}" stroke="#fff" stroke-width="2.5" fill="none"/>
        <path d="M${x} ${yh.toFixed(1)} L${(cx + vx / L * 30).toFixed(1)} ${(yf + vy / L * 30).toFixed(1)}" stroke="${near ? '#3f9a57' : '#e2631f'}" stroke-width="2.5" fill="none"/>`
    }).join('') + `<circle cx="${cx}" cy="${yf.toFixed(1)}" r="5" fill="none" stroke="#e2631f" stroke-width="2" stroke-dasharray="2 2"/>`
    $('focus-label').textContent = `${comma(pos)} cm`
    const dbm = -58 - Math.min(27, 1.8 * (pos - F) ** 2)
    gauge.set(dbm, near ? 'pantulan terkumpul di adapter' : `pantulan bertemu di ${pos < F ? 'atas' : 'bawah'} adapter`)
    return dbm
  }
  range.addEventListener('input', () => sound.hiss((draw() + 85) / 27, 0.15))
  const nudge = step => {
    range.value = Math.max(2, Math.min(16, +range.value + step))
    sound.hiss((draw() + 85) / 27, 0.15)
  }
  $('focus-down').addEventListener('click', () => nudge(-0.25))
  $('focus-up').addEventListener('click', () => nudge(0.25))
  const toggleRays = async () => {
    animate = !animate
    $('rays').classList.toggle('rays', animate)
    sound.blip(1200, 0.05)
    const pan = $('pan')
    pan.classList.add('wobble')
    await wait(520)
    pan.classList.remove('wobble')
  }
  $('pan').addEventListener('click', toggleRays)
  $('pan').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleRays() } })
  draw()
  await new Promise(resolve => {
    $('focus-lock').addEventListener('click', function lock () {
      if (Math.abs(pos - F) > 0.5) {
        api.miss()
        return say($('focus-say'), 'bad', `<b>Belum di titik fokus.</b> Garis pantul jingga masih bertemu di <b>${pos < F ? 'atas' : 'bawah'}</b> adapter, jadi cuma sebagian pantulan yang ketangkep. Hitung F dari D dan d, atau cari jarum dBm paling tinggi.`)
      }
      api.hit()
      this.disabled = true
      range.disabled = true
      $('focus-down').disabled = true
      $('focus-up').disabled = true
      say($('focus-say'), 'good', `<b>Terkunci di ${comma(pos)} cm.</b> F = ${D * D} / ${16 * d} ≈ ${comma(F)} cm. Semua pantulan ketemu di adapter. Di lapangan tetap geser ±1–2 cm sambil lihat Signal, karena wajan bukan parabola sempurna.`)
      resolve()
    })
  })
  await choices($('focus-q'), AS.focusQs, api, false)
}

runLevel({
  id: 'rakit',
  goals: [
    'Menghitung panjang feeder F = D² / (16 × d) dari hasil ukur wajan.',
    'Menyusun komponen wajanbolic di posisi yang tepat dan menolak bahan yang salah.',
    'Menempatkan USB WiFi adapter tepat di titik fokus dan tahu alasannya.'
  ],
  stages: [
    { title: 'Hitung panjang feeder', task: 'Tiga wajan sudah diukur. Hitung F masing-masing.', hint: 'Contoh modul: D = 40, d = 10 → D² = 1600, 16 × d = 160, F = 1600 / 160 = 10 cm.', play: calcStep },
    { title: 'Rakit wajanbolic', task: 'Seret tiap komponen ke posisi A–F di rangka. Bahan yang salah masuk "Tidak dipakai". Komponen yang pas langsung muncul di gambar.', hint: 'Dari bawah ke atas: wajan (A), pengunci (E), pipa berfoil (B), adapter di tanda F (C), tutup pipa (D), lalu kabel ke laptop (F). Plastik, kabel kepanjangan, dan router tidak dipakai.', play: buildStep },
    { title: 'Cari titik fokus', task: 'Geser adapter naik-turun. Ketuk wajan untuk menyalakan/menghentikan animasi sinar.', hint: 'Hitung F dari D dan d yang tertulis (sama kayak tahap 1), lalu geser sampai cm-nya mendekati F. Jarum dBm paling tinggi di titik fokus.', play: focusStep }
  ]
})
