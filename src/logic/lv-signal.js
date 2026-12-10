// level 1: sinyal di lapangan (perluasan misi 1 web)
const SIG = DATA.signal

// ruang bebas: -55 dBm di 10 m, turun 20 log10(d/10) = kira-kira 6 dB tiap jarak 2x
const freeSpace = m => -55 - 20 * Math.log10(m / 10)

function apTower (x, y) {
  return `<circle class="ripple" cx="${x}" cy="${y + 8}" r="30" fill="none" stroke="#fff" stroke-width="3" pointer-events="none"/>
    <circle class="ripple r2" cx="${x}" cy="${y + 8}" r="30" fill="none" stroke="#fff" stroke-width="3" pointer-events="none"/>
    <g class="tappable" id="ap" tabindex="0" role="button" aria-label="Access point, ketuk untuk memancarkan sinyal">
      <rect x="${x - 4}" y="${y + 18}" width="8" height="${190 - y - 18}" fill="#56687a"/>
      <path d="M${x - 10} ${y}l-4 -18M${x + 10} ${y}l4 -18" stroke="#1d4f86" stroke-width="3" stroke-linecap="round"/>
      <rect x="${x - 18}" y="${y}" width="36" height="20" rx="10" fill="#fff" stroke="#1d4f86" stroke-width="3"/>
      <circle cx="${x - 6}" cy="${y + 10}" r="2.6" fill="#3f9a57" class="blink"/><circle cx="${x + 4}" cy="${y + 10}" r="2.6" fill="#ffc75a"/>
    </g><g id="bursts" pointer-events="none"></g>`
}

function laptopAt (x, y, id) {
  return `<g id="${id}" transform="translate(${x},${y})"><rect x="-22" y="-30" width="44" height="28" rx="4" fill="#17324b"/>
    <rect x="-19" y="-27" width="38" height="22" rx="2" fill="#8fd3ff"/><rect x="-28" y="-2" width="56" height="6" rx="3" fill="#3f5a72"/>
    <rect x="-18" y="4" width="4" height="28" fill="#8a6a43"/><rect x="14" y="4" width="4" height="28" fill="#8a6a43"/></g>`
}

const ground = '<path d="M0 192 Q300 178 600 192 V230 H0z" fill="#6aa86a"/>'

function wireBurst (svg, x, y) {
  const ap = svg.querySelector('#ap')
  const fire = async () => {
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
    c.setAttribute('cx', x)
    c.setAttribute('cy', y + 10)
    c.setAttribute('r', 26)
    c.setAttribute('fill', 'none')
    c.setAttribute('stroke', '#ffc75a')
    c.setAttribute('stroke-width', '5')
    c.setAttribute('class', 'burst')
    svg.querySelector('#bursts').append(c)
    sound.blip(1200, 0.05)
    await wait(950)
    c.remove()
  }
  ap.addEventListener('click', fire)
  ap.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fire() } })
}

async function distanceStep (host, api) {
  host.innerHTML = `<svg class="scene-svg" id="dist-scene" viewBox="0 0 600 230" role="img" aria-label="Access point di tiang dan laptop yang bisa digeser menjauh">
      ${ground}${apTower(60, 60)}
      ${[10, 20, 40, 80].map(m => { const x = 70 + m / 80 * 500; return `<line x1="${x}" y1="198" x2="${x}" y2="208" stroke="#17324b" stroke-width="2"/><text x="${x}" y="224" font-size="13" text-anchor="middle" fill="#17324b" font-weight="700">${m} m</text>` }).join('')}
      <line id="beam" x1="78" y1="70" x2="200" y2="140" stroke="#ffc75a" stroke-width="4" stroke-dasharray="8 8"/>
      ${laptopAt(195, 160, 'laptop')}</svg>
    <label for="dist-range"><b>Jarak laptop: <span id="dist-label">10 m</span></b></label>
    <input class="slider" type="range" id="dist-range" min="5" max="80" step="1" value="10">
    <div id="dist-gauge"></div>
    <p class="soft">Ketuk access point untuk memancarkan sinyal. Di ruang bebas, tiap jarak <b>dilipatduakan</b>, sinyal turun sekitar <b>6 dB</b>.</p>
    <div class="scroll-x"><table class="grid-table"><thead><tr><th>Jarak</th><th>10 m</th><th>20 m</th><th>40 m</th><th>80 m</th></tr></thead>
      <tbody><tr><th scope="row">Perkiraan (dBm)</th><td>−55</td>
      ${[20, 40, 80].map(m => `<td><input class="field tiny" id="in-${m}" aria-label="Perkiraan dBm di ${m} meter" placeholder="?" autocomplete="off"></td>`).join('')}</tr></tbody></table></div>
    <div class="row"><button type="button" class="pill pill-sun" id="dist-check">Cek</button></div>
    <div class="say" id="dist-say" aria-live="polite"></div><div class="row" id="dist-next"></div>`
  const svg = $('dist-scene')
  const range = $('dist-range')
  const gauge = makeGauge($('dist-gauge'))
  wireBurst(svg, 60, 60)
  let lastQ = -1
  const draw = () => {
    const m = +range.value
    const x = 70 + m / 80 * 500
    const dbm = freeSpace(m)
    $('dist-label').textContent = `${m} m`
    $('laptop').setAttribute('transform', `translate(${x},160)`)
    $('beam').setAttribute('x2', x)
    $('beam').setAttribute('y2', 140)
    $('beam').setAttribute('opacity', Math.max(0.15, Math.min(1, (dbm + 85) / 30)).toFixed(2))
    gauge.set(dbm, `di ${m} m`)
    const q = Math.round((dbm + 80) / 30 * 4)
    if (q !== lastQ) {
      lastQ = q
      sound.hiss((dbm + 80) / 30, 0.18)
    }
  }
  range.addEventListener('input', draw)
  draw()

  const target = { 20: -61, 40: -67, 80: -73 }
  const solved = {}
  await new Promise(resolve => {
    $('dist-check').addEventListener('click', function check () {
      const notes = []
      let empty = false
      for (const m of [20, 40, 80]) {
        const input = $(`in-${m}`)
        if (solved[m]) continue
        if (!input.value.trim()) { empty = true; continue }
        const v = toNumber(input.value)
        if (!Number.isNaN(v) && Math.abs(v - target[m]) <= 1) {
          solved[m] = true
          input.classList.remove('is-wrong')
          input.classList.add('is-right')
          input.disabled = true
        } else {
          input.classList.add('is-wrong')
          notes.push(v > 0 ? `${m} m: dBm sinyal WiFi selalu <b>negatif</b>.` : `${m} m: belum pas. Mulai dari −55 di 10 m, kurangi 6 tiap jarak 2×.`)
        }
      }
      if (empty && !notes.length) return say($('dist-say'), 'note', 'Isi ketiga kotaknya dulu.')
      if (notes.length) {
        api.miss()
        return say($('dist-say'), 'bad', `<b>Masih ada yang belum pas.</b><br>${notes.join('<br>')}`)
      }
      if (solved[20] && solved[40] && solved[80]) {
        this.disabled = true
        api.hit()
        say($('dist-say'), 'good', '<b>Benar semua!</b> 20 m ≈ −61, 40 m ≈ −67, 80 m ≈ −73 dBm. Di lapangan beneran bisa beda karena halangan, pantulan tanah, dan interferensi.')
        nextButton($('dist-next')).then(resolve)
      }
    })
  })
}

function obstacleArt (k) {
  const x = 300
  if (k === 'kaca') return `<rect x="${x - 8}" y="80" width="16" height="110" rx="3" fill="#c9ecff" stroke="#5aa9d6" stroke-width="3"/><path d="M${x - 4} 90l8 20" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`
  if (k === 'orang') return `<circle cx="${x}" cy="98" r="14" fill="#f2c49b"/><rect x="${x - 14}" y="114" width="28" height="46" rx="12" fill="#e2631f"/><rect x="${x - 12}" y="158" width="10" height="32" rx="4" fill="#17324b"/><rect x="${x + 2}" y="158" width="10" height="32" rx="4" fill="#17324b"/>`
  if (k === 'tembok') return `<g fill="#c9643b" stroke="#8a3f22" stroke-width="2">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${x - 16 + (i % 2) * 6}" y="${80 + i * 18}" width="26" height="18"/>`).join('')}</g>`
  if (k === 'pohon') return `<rect x="${x - 6}" y="140" width="12" height="50" fill="#7a5230"/><circle cx="${x}" cy="112" r="34" fill="#2f8a3c"/><circle cx="${x - 18}" cy="96" r="20" fill="#3fa34d"/><circle cx="${x + 16}" cy="100" r="22" fill="#3fa34d"/>`
  if (k === 'logam') return `<g stroke="#5f7182" stroke-width="4" stroke-linecap="round">${[0, 1, 2, 3].map(i => `<line x1="${x - 15 + i * 10}" y1="84" x2="${x - 15 + i * 10}" y2="190"/>`).join('')}<line x1="${x - 20}" y1="96" x2="${x + 20}" y2="96"/><line x1="${x - 20}" y1="170" x2="${x + 20}" y2="170"/></g>`
  return `<text x="${x}" y="140" font-size="14" text-anchor="middle" fill="#3f5a72">(jalur bebas)</text>`
}

async function obstacleStep (host, api) {
  const seen = new Set()
  let current = ''
  host.innerHTML = `<div class="row" id="obs-pick" role="group" aria-label="Pilih halangan"></div>
    <svg class="scene-svg" id="obs-scene" viewBox="0 0 600 230" role="img" aria-label="Sinyal access point mengenai halangan sebelum sampai ke laptop">
      ${ground}${apTower(60, 60)}
      <g id="wave-in" class="flow">${[0, 1, 2].map(i => `<path d="M${110 + i * 50} 92 q14 28 0 56" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>
      <g id="wave-pass" class="flow">${[0, 1, 2].map(i => `<path d="M${350 + i * 50} 92 q14 28 0 56" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>
      <g id="wave-back" class="flow-back">${[0, 1].map(i => `<path d="M${270 - i * 45} 92 q-14 28 0 56" fill="none" stroke="#ffc75a" stroke-width="4" stroke-linecap="round"/>`).join('')}</g>
      <g id="obstacle" class="tappable" tabindex="0" role="button" aria-label="Halangan di jalur sinyal, ketuk untuk penjelasan">${obstacleArt('')}</g>
      ${laptopAt(530, 160, 'laptop2')}</svg>
    <div id="obs-gauge"></div>
    <div class="say say-note" id="obs-say" aria-live="polite">Pilih halangan di atas. Garis putih = sinyal yang tembus, garis kuning = yang dipantulkan balik.</div>
    <div id="obs-quiz"></div>`
  const gauge = makeGauge($('obs-gauge'))
  gauge.set(-62, 'jalur bebas')
  wireBurst($('obs-scene'), 60, 60)
  $('wave-back').setAttribute('opacity', 0)
  const explain = () => {
    sound.tap()
    if (!current) return say($('obs-say'), 'note', 'Belum ada halangan. Pilih salah satu dulu.')
    say($('obs-say'), 'note', `<b>${SIG.obstacles[current].name}.</b> ${SIG.obstacles[current].note}`)
  }
  $('obstacle').addEventListener('click', explain)
  $('obstacle').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); explain() } })

  await new Promise(resolve => {
    for (const [key, ob] of Object.entries(SIG.obstacles)) {
      const b = el('button', 'toggle', ob.name)
      b.type = 'button'
      b.dataset.obstacle = key
      b.setAttribute('aria-pressed', 'false')
      b.addEventListener('click', () => {
        current = key
        seen.add(key)
        $('obs-pick').querySelectorAll('.toggle').forEach(t => {
          t.setAttribute('aria-pressed', t.dataset.obstacle === key ? 'true' : 'false')
          t.classList.toggle('seen', seen.has(t.dataset.obstacle))
        })
        $('obstacle').innerHTML = obstacleArt(key)
        $('wave-pass').setAttribute('opacity', ob.pass)
        $('wave-back').setAttribute('opacity', ob.bounce)
        gauge.set(-62 - ob.loss, 'tanpa halangan −62 dBm')
        sound.hiss(ob.pass, 0.25)
        say($('obs-say'), 'note', `<b>${ob.name}.</b> ${ob.note} (${seen.size}/5 dicoba)`)
        if (seen.size === 5) resolve()
      })
      $('obs-pick').append(b)
    }
  })
  const quiz = $('obs-quiz')
  quiz.innerHTML = '<h3 class="pop">Sekarang jawab dua pertanyaan ini</h3><div id="obs-q"></div>'
  await choices($('obs-q'), SIG.obstacleQs, api)
  say(quiz.appendChild(el('div', 'say')), 'good', 'Kelima halangan sudah diselidiki.')
  await nextButton(quiz.appendChild(el('div', 'row')))
}

async function patternStep (host, api) {
  const seen = new Set()
  host.innerHTML = `<div class="row" role="group" aria-label="Pilih jenis antena">
      <button type="button" class="toggle" data-pattern="omni" aria-pressed="false">Access point (segala arah)</button>
      <button type="button" class="toggle" data-pattern="dish" aria-pressed="false">Wajanbolic (terarah)</button></div>
    <svg class="scene-svg" viewBox="0 0 600 240" role="img" aria-label="Pola pancaran antena dilihat dari atas" style="margin-top:10px">
      <rect width="600" height="240" fill="#bfe3b0"/>
      <rect x="40" y="90" width="70" height="60" rx="8" fill="#f1e3c8" stroke="#8a6a43" stroke-width="3"/><text x="75" y="125" font-size="13" text-anchor="middle" font-weight="700">Gedung A</text>
      <rect x="490" y="90" width="70" height="60" rx="8" fill="#f1e3c8" stroke="#8a6a43" stroke-width="3"/><text x="525" y="125" font-size="13" text-anchor="middle" font-weight="700">Gedung B</text>
      <text x="300" y="228" font-size="13" text-anchor="middle" fill="#17324b">±50 m, dilihat dari atas</text>
      <g id="pattern"></g><circle cx="118" cy="120" r="8" fill="#1d4f86"/></svg>
    <div class="say say-note" id="pat-say" aria-live="polite">Ketuk kedua tombol buat membandingkan.</div><div id="pat-q"></div>`
  await new Promise(resolve => {
    host.querySelectorAll('[data-pattern]').forEach(b => b.addEventListener('click', () => {
      const p = b.dataset.pattern
      seen.add(p)
      sound.tap()
      host.querySelectorAll('[data-pattern]').forEach(t => {
        t.setAttribute('aria-pressed', t === b ? 'true' : 'false')
        t.classList.toggle('seen', seen.has(t.dataset.pattern))
      })
      $('pattern').innerHTML = p === 'omni'
        ? '<circle class="ripple" cx="118" cy="120" r="40" fill="rgba(29,79,134,.25)" stroke="#1d4f86" stroke-width="2"/><circle cx="118" cy="120" r="110" fill="rgba(29,79,134,.16)" stroke="#1d4f86" stroke-width="2" stroke-dasharray="6 6"/>'
        : '<path d="M118 120 L470 84 Q520 120 470 156 Z" fill="rgba(226,99,31,.32)" stroke="#e2631f" stroke-width="3" stroke-linejoin="round"/><path class="flow" d="M200 104 q10 16 0 32 M300 96 q12 24 0 48 M400 90 q14 30 0 60" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>'
      say($('pat-say'), 'note', p === 'omni'
        ? '<b>Access point biasa.</b> Sinyal menyebar ke segala arah. Cocok buat banyak perangkat di sekitar, tapi sudah lemah sebelum sampai Gedung B.'
        : '<b>Wajanbolic.</b> Sinyal dipusatkan ke satu arah (directional), jadi lebih jauh ke depan. Syaratnya kedua antena saling berhadapan.')
      if (seen.size === 2) resolve()
    }))
  })
  await choices($('pat-q'), SIG.patternQs, api)
}

runLevel({
  id: 'sinyal',
  goals: [
    'Membaca kekuatan sinyal dalam dBm dan memperkirakan pengaruh jarak (±6 dB tiap jarak 2×).',
    'Menjelaskan pengaruh halangan (tembok, pohon, kaca, logam, tubuh) dan pentingnya line of sight.',
    'Membedakan pancaran segala arah (access point) dan terarah (wajanbolic).'
  ],
  stages: [
    { title: 'Geser laptop menjauh', task: 'Geser laptop dan lihat jarum dBm. Lalu isi perkiraan sinyal di 20 m, 40 m, dan 80 m.', hint: '10 → 20 → 40 → 80 m itu tiga kali "jarak 2×". Kurangi 6 tiap langkah: −55, −61, …', play: distanceStep },
    { title: 'Sinyal ketemu halangan', task: 'Coba kelima halangan satu per satu, perhatikan jarumnya. Habis itu jawab pertanyaannya.', hint: 'Logam memantulkan hampir semua gelombang. Benda berair (pohon, tubuh) lebih banyak menyerap.', play: obstacleStep },
    { title: 'Baca angka dBm', task: 'Empat soal soal kekuatan sinyal.', hint: 'Makin dekat ke 0 makin kuat. Tabel modul: −50 sangat baik, −60 baik, −70 cukup, −80 lemah, −90 sangat lemah.', play: (host, api) => choices(host, SIG.readQs, api) },
    { title: 'Segala arah atau terarah?', task: 'Bandingkan dua pola pancaran dari atas, lalu jawab.', hint: 'Point-to-Point = dua titik, antena saling berhadapan. Wajan tidak menambah daya, cuma memusatkan arah.', play: patternStep }
  ]
})
