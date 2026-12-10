// level 5 (baru): tiang antena, alignment wajan penerima
const AL = DATA.align
const strength = (round, st) => round.best - Math.min(35, 0.35 * st.az ** 2) - Math.min(30, 0.6 * st.el ** 2) - (st.pol ? 18 : 0)

function towersArt () {
  return `<svg class="scene-svg tappable" id="field" viewBox="0 0 640 270" tabindex="0" role="application" aria-label="Dua tiang antena wajanbolic. Tombol panah: kiri-kanan untuk azimut, atas-bawah untuk elevasi wajan penerima.">
    <circle cx="590" cy="44" r="24" fill="#ffc75a"/>
    <path d="M40 60 q8 -8 16 0 q8 -8 16 0" fill="none" stroke="#17324b" stroke-width="2" stroke-linecap="round"/>
    <path d="M0 228 Q320 214 640 228 V270 H0z" fill="#6aa86a"/>
    <path id="beam" d="M96 112 L548 92 L548 132 Z" fill="#ffc75a" opacity=".35"/>
    <g stroke="#3a4d5e" stroke-width="3" stroke-linecap="round" fill="none"><path d="M60 230 70 112 80 230M64 190h12M67 150h6"/><path d="M560 230 570 112 580 230M564 190h12M567 150h6"/></g>
    <g transform="translate(70,112)"><path d="M10 -36 Q-22 0 10 36" fill="#e9eef3" stroke="#56687a" stroke-width="5" stroke-linecap="round"/><rect x="10" y="-3" width="20" height="6" rx="2" fill="#d1dae5"/><rect x="26" y="-7" width="10" height="14" rx="3" fill="#17324b"/><rect x="29" y="-6" width="4" height="12" rx="2" fill="#ffc75a"/></g>
    <text x="70" y="252" font-size="13" text-anchor="middle" font-weight="700" fill="#17324b">Pemancar</text>
    <g id="rx" transform="translate(570,112)" class="tappable"><g id="rx-dish"><path d="M-10 -36 Q22 0 -10 36" fill="#e9eef3" stroke="#56687a" stroke-width="5" stroke-linecap="round"/><rect x="-30" y="-3" width="20" height="6" rx="2" fill="#d1dae5"/><rect x="-36" y="-7" width="10" height="14" rx="3" fill="#17324b"/>
      <rect id="rx-pol" x="-33" y="-6" width="4" height="12" rx="2" fill="#ffc75a"/></g></g>
    <text x="570" y="252" font-size="13" text-anchor="middle" font-weight="700" fill="#17324b">Penerima</text>
    <text x="320" y="252" font-size="13" text-anchor="middle" fill="#17324b" id="gap-label">jarak 10 m</text>
    <g transform="translate(250,12)"><rect width="140" height="64" rx="18" fill="#fff" opacity=".85"/><text x="70" y="15" font-size="10" text-anchor="middle" fill="#3f5a72">tampak atas</text>
      <circle cx="18" cy="38" r="5" fill="#1d4f86"/><line x1="18" y1="38" x2="118" y2="38" stroke="#9fb1c3" stroke-dasharray="3 3"/>
      <g id="mini" transform="translate(122,38)"><circle r="5" fill="#e2631f"/><line x1="0" y1="0" x2="-26" y2="0" stroke="#e2631f" stroke-width="3" stroke-linecap="round"/></g></g></svg>`
}

async function aimStep (host, api) {
  host.innerHTML = `<p class="counter" id="round-label"></p><p class="soft" id="round-note"></p>${towersArt()}
    <div id="aim-gauge"></div><p class="chip" id="aim-target"></p>
    <div class="pad">
      <div><p>Azimut (kiri-kanan)</p><button type="button" class="round" id="az-left" aria-label="Putar wajan ke kiri 2 derajat">${ICON.back}</button><button type="button" class="round" id="az-right" aria-label="Putar wajan ke kanan 2 derajat"><span style="transform:scaleX(-1);display:grid">${ICON.back}</span></button></div>
      <div><p>Elevasi (naik-turun)</p><button type="button" class="round" id="el-up" aria-label="Dongakkan wajan 1 derajat"><span style="transform:rotate(90deg);display:grid">${ICON.back}</span></button><button type="button" class="round" id="el-down" aria-label="Tundukkan wajan 1 derajat"><span style="transform:rotate(-90deg);display:grid">${ICON.back}</span></button></div>
      <div><p>Polarisasi adapter</p><button type="button" class="pill pill-ghost" id="pol-turn">Putar 90°</button><br><small id="pol-label"></small></div>
    </div>
    <div class="row"><button type="button" class="pill pill-sun" id="aim-lock">Kunci arah</button></div>
    <div class="say" id="aim-say" aria-live="polite"></div><div class="row" id="aim-next"></div>`
  const field = $('field')
  const gauge = makeGauge($('aim-gauge'))
  const controls = ['az-left', 'az-right', 'el-up', 'el-down', 'pol-turn', 'aim-lock']
  let st = {}
  let round = AL.rounds[0]

  const draw = () => {
    const dbm = strength(round, st)
    field.dataset.az = st.az
    field.dataset.el = st.el
    field.dataset.pol = st.pol
    $('rx-dish').setAttribute('transform', `rotate(${-st.el * 3})`)
    $('mini').setAttribute('transform', `translate(122,38) rotate(${st.az * 3})`)
    $('rx-pol').setAttribute('transform', st.pol ? 'rotate(90 -31 0)' : '')
    const spread = 20 + Math.abs(st.az) * 2.2 + Math.abs(st.el) * 3
    const shift = -st.el * 6
    $('beam').setAttribute('d', `M96 112 L548 ${112 - spread + shift} L548 ${112 + spread + shift} Z`)
    $('beam').setAttribute('opacity', Math.max(0.08, Math.min(0.6, (dbm + 95) / 70)).toFixed(2))
    gauge.set(dbm)
    $('pol-label').textContent = `Adapter penerima: ${st.pol ? 'mendatar' : 'tegak'} (pemancar: tegak)`
    return dbm
  }
  const move = (da, de) => {
    st.az = Math.max(-20, Math.min(20, st.az + da))
    st.el = Math.max(-10, Math.min(10, st.el + de))
    const dbm = draw()
    sound.hiss((dbm - round.best + 30) / 30, 0.2)
  }
  $('az-left').addEventListener('click', () => move(-2, 0))
  $('az-right').addEventListener('click', () => move(2, 0))
  $('el-up').addEventListener('click', () => move(0, 1))
  $('el-down').addEventListener('click', () => move(0, -1))
  $('pol-turn').addEventListener('click', () => { st.pol = st.pol ? 0 : 1; move(0, 0) })
  field.addEventListener('keydown', e => {
    const m = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
    if (m && !$('aim-lock').disabled) {
      e.preventDefault()
      move(...m)
    }
  })
  $('rx').addEventListener('click', async e => {
    e.stopPropagation()
    const dish = $('rx-dish')
    dish.classList.add('wobble')
    sound.blip(1200, 0.05)
    say($('aim-say'), 'note', 'Tips teknisi: putar wajan <b>pelan-pelan</b>, tunggu angkanya stabil, dan pastikan tanda arah adapter sama di dua sisi.')
    await wait(520)
    dish.classList.remove('wobble')
  })

  for (let i = 0; i < AL.rounds.length; i++) {
    round = AL.rounds[i]
    st = { az: round.az, el: round.el, pol: round.pol }
    $('round-label').textContent = `Babak ${i + 1} / ${AL.rounds.length} · jarak ${round.distance} m`
    $('round-note').textContent = round.note
    $('gap-label').textContent = `← jarak ${round.distance} m →`
    $('aim-target').textContent = `Target: sinyal ≥ ${minus(round.best - 1.5)} dBm`
    controls.forEach(id => { $(id).disabled = false })
    $('aim-next').innerHTML = ''
    $('aim-say').className = 'say'
    $('aim-say').innerHTML = ''
    draw()
    await new Promise(resolve => {
      const lock = () => {
        const dbm = strength(round, st)
        if (dbm < round.best - 1.5) {
          api.miss()
          return say($('aim-say'), 'bad', `<b>Sinyal baru ${minus(dbm)} dBm, belum sampai target.</b> Berkas belum tepat kena wajan penerima. Geser satu pengaturan, lihat jarumnya naik atau turun, lalu terusin ke arah yang bikin naik.${st.pol ? ' Cek juga orientasi adapter.' : ''}`)
        }
        $('aim-lock').removeEventListener('click', lock)
        api.hit()
        sound.hiss(1, 0.4)
        controls.forEach(id => { $(id).disabled = true })
        say($('aim-say'), 'good', `<b>Link terkunci di ${minus(dbm)} dBm (Signal ≈ ${percent(dbm)}%).</b> ${i === 2 ? 'Polarisasi dua adapter sekarang sama-sama tegak. Beda 90° bisa memotong sinyal belasan dB!' : 'Dua wajan sudah saling berhadapan.'}`)
        nextButton($('aim-next'), i < AL.rounds.length - 1 ? 'Babak berikutnya' : 'Lanjut').then(resolve)
      }
      $('aim-lock').addEventListener('click', lock)
    })
  }
}

const netsh = (signal, ch) => `<pre class="term">C:\\&gt; <span class="t-cmd">netsh wlan show interfaces</span>

    Name                   : Wi-Fi 2
    State                  : connected
    SSID                   : WAJAN-KEL1
    Radio type             : 802.11n
    Channel                : ${ch}
    Receive rate (Mbps)    : 72.2
    Transmit rate (Mbps)   : 72.2
    Signal                 : <span class="t-ok">${signal}%</span></pre>`

function dbmCheck (target) {
  return raw => {
    const v = toNumber(raw)
    if (Number.isNaN(v)) return 'Tulis angkanya, mis. −75.'
    if (Math.abs(v - target) <= 1) return true
    if (Math.abs(v + target) <= 1) return 'dBm itu negatif. Jangan lupa tanda minus.'
    return 'Pakai rumus modul: dBm ≈ (Signal ÷ 2) − 100.'
  }
}

runLevel({
  id: 'arah',
  goals: [
    'Menyetel azimut, elevasi, dan polarisasi wajan sampai sinyal terbaik di jarak 10, 30, dan 50 m.',
    'Mengubah Signal (%) dari netsh wlan show interfaces jadi perkiraan dBm.',
    'Menjelaskan pengaruh arah, polarisasi, tinggi, ukuran wajan, dan jarak.'
  ],
  stages: [
    { title: 'Arahkan wajan penerima', task: 'Pakai tombol (atau panah keyboard setelah mengetuk gambar) sampai jarum mencapai target, lalu Kunci arah. Ketuk wajan penerima buat tips. Dengarkan: desisnya makin jernih kalau sinyal makin bagus.', hint: 'Tekan kiri sekali. Kalau dBm naik, terusin; kalau turun, balik arah. Sama untuk naik-turun. Di babak 3, bikin adapter penerima tegak lagi.', play: aimStep },
    { title: 'Baca hasil netsh', task: 'Ubah nilai Signal (%) di laptop penerima jadi perkiraan dBm.', hint: 'dBm ≈ (Signal ÷ 2) − 100. Contoh 70% → 35 − 100 = −65 dBm.',
      play: (host, api) => shortAnswers(host, [
        { q: `Hasil di penerima, jarak 10 m (pakai wajan):${netsh(80, 6)}Perkiraan kekuatan sinyalnya berapa dBm?`, ph: 'contoh: −75', check: dbmCheck(-60), why: '(80 ÷ 2) − 100 = <b>−60 dBm</b>, kualitas <b>baik</b>.' },
        { q: `Di jarak 50 m hasilnya berubah:${netsh(46, 6)}Perkiraan kekuatan sinyalnya berapa dBm?`, ph: 'contoh: −75', check: dbmCheck(-77), why: '(46 ÷ 2) − 100 = <b>−77 dBm</b>, sudah dekat kategori lemah (−80).' },
        { q: 'Baris mana di hasil <code>netsh wlan show interfaces</code> yang menunjukkan nomor channel link? Tulis nama barisnya.', ph: 'satu kata', accept: ['channel', 'chanel', 'channel 6', 'baris channel'], why: 'Baris <b>Channel</b>. Catat di lembar data, kelompok sebelah bisa saling ganggu.' }
      ], api) },
    { title: 'Faktor yang memengaruhi link', task: 'Empat pertanyaan dari pengalaman mengarahkan wajan.', hint: 'Polarisasi harus sama, wajan sejajar tinggi dan berhadapan, diameter 2× ≈ +6 dB, jarak 2× ≈ −6 dB.', play: (host, api) => choices(host, AL.factorQs, api) }
  ]
})
