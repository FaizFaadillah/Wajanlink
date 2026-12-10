// level 2: pos hotspot (perluasan misi 2 web)
const HS = DATA.hotspot
let hotspot = { ssid: HS.defaultSsid, pass: '', band: 'any', on: false }

async function hotspotStep (host, api) {
  host.innerHTML = `<p class="soft">Kondisi praktik: adapter di wajan <b>cuma mendukung 2,4 GHz</b>. Di lapangan biasanya tidak ada internet; kalau hotspot menolak aktif, guru punya cara cadangan.</p>
    <div class="glass slim">
      <p><b>Settings › Network &amp; internet › Mobile hotspot</b></p>
      <div class="grid-auto">
        <div><label for="hs-over"><b>Share over</b></label><br><select class="field" id="hs-over"><option value="wifi">Wi-Fi</option><option value="bt">Bluetooth</option></select></div>
        <div><label for="hs-band"><b>Network band</b></label><br><select class="field" id="hs-band"><option value="any">Any available</option><option value="24">2.4 GHz</option><option value="5">5 GHz</option></select></div>
        <div><label for="hs-ssid"><b>Network name (SSID)</b></label><br><input class="field" id="hs-ssid" autocomplete="off" spellcheck="false" maxlength="40"></div>
        <div><label for="hs-pass"><b>Network password</b></label><br><input class="field" id="hs-pass" autocomplete="off" spellcheck="false" maxlength="63" placeholder="minimal ? karakter"></div>
      </div>
      <div class="row"><button type="button" class="pill pill-go" id="hs-on">Aktifkan hotspot</button><span class="chip" id="hs-lamp">Hotspot: Off</span></div>
    </div>
    <div class="say" id="hs-say" aria-live="polite"></div><div class="row" id="hs-next"></div>`
  $('hs-ssid').value = hotspot.ssid
  await new Promise(resolve => {
    $('hs-on').addEventListener('click', function activate () {
      const ssid = $('hs-ssid').value.trim()
      const pass = $('hs-pass').value
      const band = $('hs-band').value
      const issues = []
      if ($('hs-over').value !== 'wifi') issues.push('<b>Share over</b> harus <b>Wi-Fi</b>, penerima nyambung lewat WiFi.')
      if (!ssid) issues.push('SSID masih kosong.')
      else if (ssid === HS.defaultSsid) issues.push('SSID masih nama bawaan Windows. Ganti nama kelompok yang unik, mis. <b>WAJAN-KEL1</b>.')
      else if (ssid.length > 32) issues.push('SSID maksimal 32 karakter.')
      else if (HS.neighbours.some(n => n.toLowerCase() === ssid.toLowerCase())) issues.push(`<b>${esc(ssid)}</b> sudah dipakai jaringan lain. Pakai nama unik.`)
      if (pass.length < 8) issues.push(`Password minimal <b>8 karakter</b> (WPA2). Sekarang ${pass.length}.`)
      if (band !== '24') issues.push('<b>Network band</b> harus <b>2.4 GHz</b> karena adapter penerima cuma 2,4 GHz. "Any available" bisa nyasar ke 5 GHz.')
      if (issues.length) {
        api.miss()
        say($('hs-say'), 'bad', `<b>Hotspot belum siap dipakai praktik:</b><br>${issues.join('<br>')}`)
        return
      }
      hotspot = { ssid, pass, band, on: true }
      host.querySelectorAll('input, select').forEach(x => { x.disabled = true })
      this.disabled = true
      $('hs-lamp').textContent = 'Hotspot: On · 0 of 8 devices'
      $('hs-lamp').classList.add('chip-warm')
      api.hit()
      say($('hs-say'), 'good', `<b>Hotspot aktif!</b> SSID <b>${esc(ssid)}</b>, 2.4 GHz, password ${pass.length} karakter. Laptop pemancar sekarang jadi <b>Access Point</b> dengan IP <b>192.168.137.1</b>.`)
      nextButton($('hs-next')).then(resolve)
    })
  })
}

const bars = n => `<span aria-hidden="true" style="display:inline-flex;gap:2px;align-items:flex-end;height:18px">${[1, 2, 3, 4, 5].map(i => `<i style="width:5px;height:${i * 3 + 3}px;border-radius:2px;background:${i <= n ? '#1d4f86' : '#c5d6e8'}"></i>`).join('')}</span>`

async function connectStep (host, api) {
  if (!hotspot.on) hotspot = { ssid: 'WAJAN-KEL1', pass: 'praktik2026', band: '24', on: true }
  const list = shuffle(HS.neighbours.map((s, i) => ({ s, b: 4 - (i % 3) })).concat({ s: hotspot.ssid, b: 4, mine: true }))
  host.innerHTML = `<div class="grid-auto"><div><p><b>Laptop penerima · daftar WiFi</b></p><div id="wifi-list" role="list"></div></div>
      <div><p><b>Laptop pemancar · Mobile hotspot</b></p><div class="glass slim" id="hs-panel"></div></div></div>
    <div class="say" id="cn-say" aria-live="polite"></div><div id="cn-after"></div>`
  const panel = n => {
    $('hs-panel').innerHTML = `<p style="margin:0"><b>Network name:</b> ${esc(hotspot.ssid)}<br><b>Network band:</b> 2.4 GHz<br><b>Devices connected:</b> ${n} of 8</p>
      ${n ? '<pre class="term">Device name   IP address\nLAPTOP-PNR    <span class="t-ok">192.168.137.87</span></pre>' : ''}`
  }
  panel(0)
  let open = ''
  await new Promise(resolve => {
    const draw = () => {
      $('wifi-list').innerHTML = list.map((n, i) => `<div role="listitem" style="margin-bottom:8px">
        <button type="button" class="opt" data-wifi="${i}" aria-expanded="${open === n.s}">${bars(n.b)}<span><b>${esc(n.s)}</b><br><small>Secured</small></span></button>
        ${open === n.s && n.mine ? '<div class="row" style="margin:8px 0 0 10px"><label class="vh" for="rx-pass">Password jaringan</label><input class="field" id="rx-pass" placeholder="network security key" autocomplete="off"><button type="button" class="pill pill-go" id="rx-join">Connect</button></div>' : ''}</div>`).join('')
      $('wifi-list').querySelectorAll('[data-wifi]').forEach(b => b.addEventListener('click', () => {
        const n = list[+b.dataset.wifi]
        if (!n.mine) {
          api.miss()
          return say($('cn-say'), 'bad', `<b>Itu jaringan orang lain.</b> ${esc(n.s)} bukan hotspot kelompokmu. Cari SSID yang kamu buat tadi.`)
        }
        open = n.s
        sound.tap()
        draw()
        $('rx-pass').focus()
        $('rx-join').addEventListener('click', join)
        $('rx-pass').addEventListener('keydown', e => { if (e.key === 'Enter') join() })
      }))
    }
    const join = () => {
      if ($('rx-pass').value !== hotspot.pass) {
        api.miss()
        return say($('cn-say'), 'bad', `<b>The network security key isn't correct.</b> Harus sama persis dengan password di hotspot (huruf besar/kecil ngaruh). Password kelompokmu: <code>${esc(hotspot.pass)}</code>`)
      }
      api.hit()
      panel(1)
      $('wifi-list').innerHTML = `<div class="say say-good"><b>${esc(hotspot.ssid)}</b><br>Connected, no internet</div>`
      say($('cn-say'), 'good', '<b>Penerima tersambung sebagai Station.</b> Devices connected di pemancar jadi 1.')
      resolve()
    }
    draw()
  })
  const after = $('cn-after')
  after.innerHTML = '<pre class="term">C:\\&gt; <span class="t-cmd">ipconfig</span>\n\nWireless LAN adapter Wi-Fi 2:\n   IPv4 Address. . . . : <span class="t-ok">192.168.137.87</span>\n   Subnet Mask . . . . : 255.255.255.0\n   Default Gateway . . : <span class="t-ok">192.168.137.1</span></pre><div id="cn-q"></div>'
  await choices($('cn-q'), HS.connectQs, api, false)
  await shortAnswer($('cn-q'), HS.pingTarget, api)
}

runLevel({
  id: 'hotspot',
  goals: [
    'Mengatur laptop pemancar jadi hotspot (Access Point): SSID unik, password ≥ 8 karakter, band 2.4 GHz.',
    'Menyambungkan laptop penerima sebagai Station dan memeriksa IP dari DHCP.',
    'Membedakan tugas pemancar, penerima, dan yang dikerjakan di dua sisi.',
    'Membaca hasil ipconfig dan ping untuk menemukan masalah.'
  ],
  stages: [
    { title: 'Atur Mobile hotspot', task: 'Isi pengaturan hotspot di laptop pemancar sampai hotspot aktif.', hint: 'Share over: Wi-Fi. SSID: nama kelompok unik (bukan bawaan, bukan nama tetangga). Password ≥ 8 karakter. Band: 2.4 GHz.', play: hotspotStep },
    { title: 'Sambungkan penerima', task: 'Cari SSID kelompokmu di daftar WiFi penerima, masukkan password, lalu baca ipconfig.', hint: 'Pilih SSID yang sama persis dengan tahap 1. Tujuan ping = Default Gateway penerima.', play: connectStep },
    { title: 'Siapa ngerjain apa?', task: 'Seret tiap kartu tugas ke laptop yang mengerjakannya.', hint: 'Pemancar = memancarkan & melayani (hotspot, SSID, DHCP, terima ping). Penerima = menyambung & mengukur. Prasyarat (WiFi bawaan, adapter di wajan) di dua sisi.', play: (host, api) => dragBoard(host, { cards: HS.roleCards, bins: HS.roleBins }, api) },
    { title: 'Baca keadaan koneksi', task: 'Empat kelompok lapor hasil uji. Tentukan artinya.', hint: 'Urutan cek: tersambung SSID? → IP 192.168.137.x? → ping Reply? IP 169.254 = DHCP gagal; IP benar tapi Request timed out = firewall pemancar.', play: (host, api) => choices(host, HS.statusQs, api) }
  ]
})
