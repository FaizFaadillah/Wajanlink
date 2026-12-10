// level 3: radar channel (perluasan misi 3 web)
const CH = DATA.channel
const COLORS = ['#1d4f86', '#e2631f', '#3f9a57', '#8e44ad', '#c0392b', '#0e8a96', '#6d4c41']

// beda nomor < 5 dianggap tumpang tindih (lebar ±20-22 MHz, jarak antar-channel 5 MHz)
const clash = (a, b) => a !== b && Math.abs(a - b) < 5
const chX = c => 100 + (c - 1) * 43

function spectrum (id) {
  let ticks = ''
  for (let c = 1; c <= 13; c++) ticks += `<line x1="${chX(c)}" y1="180" x2="${chX(c)}" y2="186" stroke="#8fb6dc"/><text x="${chX(c)}" y="202" font-size="13" fill="#e6f4ff" text-anchor="middle">${c}</text>`
  return `<svg class="scene-svg" id="${id}" viewBox="0 0 720 220" role="img" aria-label="Spektrum WiFi 2,4 GHz, channel 1 sampai 13" style="background:#10263c">
    <line x1="20" y1="180" x2="700" y2="180" stroke="#8fb6dc" stroke-width="2"/>${ticks}
    <text x="700" y="214" font-size="11" fill="#8fb6dc" text-anchor="end">nomor channel (jarak 5 MHz)</text><g class="arcs"></g></svg>`
}

function arc (c, height, color, label, width = 3) {
  const x = chX(c)
  const w = 2.2 * 43
  const y = 180 - height
  return `<path d="M${x - w} 180 Q${x - w * 0.6} ${y} ${x} ${y} Q${x + w * 0.6} ${y} ${x + w} 180" fill="${color}" fill-opacity=".22" stroke="${color}" stroke-width="${width}"/>
    ${label ? `<text x="${x}" y="${y - 6}" font-size="12" fill="#fff" text-anchor="middle" font-weight="700">${label}</text>` : ''}`
}

async function spectrumStep (host, api) {
  let picked = []
  let round = 1
  host.innerHTML = `<p class="quest-text" id="spec-q"></p>${spectrum('spec')}
    <div class="row" id="spec-chs" role="group" aria-label="Pilih channel"></div>
    <div class="row"><button type="button" class="pill pill-sun" id="spec-check">Cek</button><button type="button" class="pill pill-ghost" id="spec-clear">Kosongkan</button></div>
    <div class="say" id="spec-say" aria-live="polite"></div><div class="row" id="spec-next"></div>`
  const draw = () => {
    let h = round === 2 ? arc(3, 120, '#ffc75a', 'ch 3', 4) : ''
    picked.forEach((c, i) => {
      const hit = round === 1 && picked.some(d => clash(c, d))
      h += arc(c, 95 + (i % 3) * 12, hit ? '#ff6b5e' : COLORS[i % COLORS.length], `ch ${c}`)
    })
    $('spec').querySelector('.arcs').innerHTML = h
    $('spec-chs').querySelectorAll('.toggle').forEach(b => b.setAttribute('aria-pressed', picked.includes(+b.dataset.ch) ? 'true' : 'false'))
  }
  const ask = () => {
    $('spec-q').innerHTML = round === 1
      ? 'Babak 1: pilih <b>tiga</b> channel yang sama sekali tidak tumpang tindih. Busur merah = tabrakan.'
      : 'Babak 2: channel 3 (kuning) dipakai tetangga. Pilih <b>semua</b> channel lain yang bakal tabrakan dengannya.'
    if (round === 2) $('spec-chs').querySelector('[data-ch="3"]').disabled = true
  }
  for (let c = 1; c <= 13; c++) {
    const b = el('button', 'toggle', String(c))
    b.type = 'button'
    b.dataset.ch = c
    b.setAttribute('aria-pressed', 'false')
    b.setAttribute('aria-label', `Channel ${c}`)
    b.style.minWidth = '46px'
    b.addEventListener('click', () => {
      if (picked.includes(c)) picked = picked.filter(x => x !== c)
      else if (round === 1 && picked.length >= 3) return say($('spec-say'), 'note', 'Sudah tiga. Lepas salah satu dulu.')
      else picked.push(c)
      sound.blip(400 + c * 60, 0.06, 0.08)
      draw()
    })
    $('spec-chs').append(b)
  }
  $('spec-clear').addEventListener('click', () => { picked = []; draw() })
  await new Promise(resolve => {
    $('spec-check').addEventListener('click', () => {
      if (round === 1) {
        if (picked.length < 3) return say($('spec-say'), 'note', 'Pilih tiga channel dulu.')
        const bad = []
        picked.forEach((a, i) => picked.slice(i + 1).forEach(b => { if (clash(a, b)) bad.push(`${a} & ${b}`) }))
        if (bad.length) {
          api.miss()
          return say($('spec-say'), 'bad', `<b>Masih tabrakan: ${bad.join(', ')}.</b> Jarak channel cuma 5 MHz, lebarnya ±20 MHz. Dua channel harus beda minimal 5 nomor.`)
        }
        api.hit()
        const classic = picked.slice().sort((a, b) => a - b).join(',') === '1,6,11'
        say($('spec-say'), 'good', `<b>Tidak ada yang tabrakan!</b> ${classic ? 'Channel <b>1, 6, 11</b> memang trio yang dipakai di mana-mana.' : 'Pilihanmu aman, tapi yang umum dipakai semua perangkat itu <b>1, 6, 11</b>.'} Lanjut babak 2.`)
        round = 2
        picked = []
        ask()
        draw()
        return
      }
      const key = [1, 2, 4, 5, 6, 7]
      const sorted = picked.slice().sort((a, b) => a - b)
      const extra = sorted.filter(c => !key.includes(c))
      const missing = key.filter(c => !sorted.includes(c))
      if (extra.length || missing.length) {
        api.miss()
        return say($('spec-say'), 'bad', `<b>Belum pas.</b> ${extra.length ? `Channel ${extra.join(', ')} beda ≥ 5 dari channel 3, jadi aman. ` : ''}${missing.length ? `Masih ada ${missing.length} channel lain yang tabrakan. Beda kurang dari 5 = tumpang tindih.` : ''}`)
      }
      api.hit()
      $('spec-check').disabled = true
      $('spec-clear').disabled = true
      say($('spec-say'), 'good', '<b>Tepat: 1, 2, 4, 5, 6, 7.</b> Channel 3 menabrak channel 1 dan 6 sekaligus. Makanya channel di luar 1-6-11 malah ganggu dua kelompok.')
      nextButton($('spec-next')).then(resolve)
    })
    ask()
    draw()
  })
}

const noiseAt = (site, c) => site.nets.reduce((sum, [, ch, dbm]) => {
  const d = Math.abs(ch - c)
  return d < 5 ? sum + (100 + dbm) * (1 - d / 5) : sum
}, 0)

async function analyzerStep (host, api) {
  for (let i = 0; i < CH.sites.length; i++) {
    const site = CH.sites[i]
    host.innerHTML = `<p class="counter">Lokasi ${i + 1} / ${CH.sites.length}: <b>${site.name}</b></p>${spectrum('scan')}
      <div class="scroll-x"><table class="grid-table" style="margin-top:8px"><thead><tr><th>SSID tetangga</th><th>Channel</th><th>Sinyal</th></tr></thead>
      <tbody>${site.nets.map(([n, ch, dbm]) => `<tr><td>${n}</td><td>${ch}</td><td>${minus(dbm)} dBm</td></tr>`).join('')}</tbody></table></div>
      <p class="quest-text" style="margin-top:10px">Pasang access point barumu di channel…</p><div class="row" id="ap-ch" role="group" aria-label="Pilih channel access point"></div>
      <div class="say" id="scan-say" aria-live="polite"></div><div class="row" id="scan-next"></div>`
    $('scan').querySelector('.arcs').innerHTML = site.nets.map(([n, ch, dbm], k) => arc(ch, Math.max(18, (dbm + 100) * 2.6), COLORS[k % COLORS.length], n.length > 11 ? n.slice(0, 10) + '…' : n)).join('')
    const scores = [1, 6, 11].map(c => [c, noiseAt(site, c)])
    const best = scores.slice().sort((a, b) => a[1] - b[1])[0][0]
    await new Promise(resolve => {
      for (const c of [1, 6, 11]) {
        const b = el('button', 'pill pill-ghost', `Channel ${c}`)
        b.type = 'button'
        b.dataset.ch = c
        b.addEventListener('click', () => {
          const detail = scores.map(([k, v]) => `ch ${k}: ${Math.round(v)}`).join(' · ')
          if (c === best) {
            api.hit()
            $('ap-ch').querySelectorAll('button').forEach(x => { x.disabled = true })
            b.className = 'pill pill-go'
            say($('scan-say'), 'good', `<b>Channel ${c} paling sepi di ${site.name}.</b> Nilai gangguan (makin kecil makin baik): ${detail}. Tetangga yang kuat dan channelnya dekat paling mengganggu.`)
            nextButton($('scan-next'), i < CH.sites.length - 1 ? 'Lokasi berikutnya' : 'Lanjut').then(resolve)
          } else {
            api.miss()
            b.disabled = true
            const near = site.nets.filter(([, ch]) => Math.abs(ch - c) < 5).map(([n, ch, dbm]) => `${n} (ch ${ch}, ${minus(dbm)})`)
            say($('scan-say'), 'bad', `<b>Channel ${c} masih ramai.</b> ${near.length ? `Tabrakan dengan ${near.join(', ')}.` : ''} Cari yang tetangganya paling sedikit dan paling lemah.`)
          }
        })
        $('ap-ch').append(b)
      }
    })
  }
  host.innerHTML = ''
}

runLevel({
  id: 'channel',
  goals: [
    'Menentukan channel 2,4 GHz yang tidak tumpang tindih (1, 6, 11) dan yang saling tabrakan.',
    'Memilih channel paling sepi dari data WiFi analyzer.',
    'Membandingkan 2,4 GHz dan 5 GHz serta mengenali gejala interferensi.'
  ],
  stages: [
    { title: 'Spektrum 2,4 GHz', task: 'Ketuk nomor channel untuk menggambar lebarnya, lalu Cek.', hint: 'Dua channel aman kalau beda nomornya minimal 5. Mulai dari 1, tambah 5, tambah 5 lagi.', play: spectrumStep },
    { title: 'WiFi analyzer di tiga lokasi', task: 'Baca grafik dan tabel tetangga, lalu pasang access point di channel 1, 6, atau 11 yang paling sepi.', hint: 'Hitung tetangga yang channelnya kurang dari 5 nomor dari pilihanmu. Yang sinyalnya kuat (dekat 0 dBm) paling mengganggu.', play: analyzerStep },
    { title: '2,4 GHz atau 5 GHz?', task: 'Tentukan pita yang lebih pas untuk tiap keadaan.', hint: '2,4 GHz: lebih jauh, lebih tembus, didukung semua perangkat, tapi padat. 5 GHz: lebih cepat, channel lebih banyak, jangkauan pendek.', play: (host, api) => choices(host, CH.bandQs, api) },
    { title: 'Kasus gangguan', task: 'Pilih penyebab atau tindakan yang paling pas.', hint: 'Sinyal kuat tapi lambat biasanya bukan soal jarak, tapi interferensi.', play: (host, api) => choices(host, CH.caseQs, api) }
  ]
})
