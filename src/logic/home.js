// beranda: layar pembuka, nama pemain, wajan yang bisa diketuk

async function playSplash () {
  const splash = $('splash')
  let seen = false
  try { seen = sessionStorage.getItem('wb.splash') === '1' } catch (e) {}
  if (seen || calm()) {
    splash.remove()
    return
  }
  let skip = false
  const close = async () => {
    if (skip) return
    skip = true
    splash.classList.add('gone')
    try { sessionStorage.setItem('wb.splash', '1') } catch (e) {}
    await wait(500)
    splash.remove()
  }
  splash.addEventListener('click', close)
  document.addEventListener('keydown', close, { once: true })
  const lines = ['nyari sinyal…', 'ngarahin wajan…', 'link tersambung!']
  for (const line of lines) {
    if (skip) return
    $('splash-line').textContent = line
    await wait(700)
  }
  close()
}

function drawHello () {
  const p = store.progress()
  const box = $('hello')
  if (!p.name) {
    box.innerHTML = `<form class="name-form" id="name-form"><label for="name-in">Nama kamu siapa? (buat sertifikat)</label>
      <input class="field" id="name-in" maxlength="40" autocomplete="name" placeholder="nama lengkap">
      <button type="submit" class="pill pill-go">Simpan</button></form><div class="say" id="name-say" aria-live="polite"></div>`
    $('name-form').addEventListener('submit', e => {
      e.preventDefault()
      const name = $('name-in').value.replace(/\s+/g, ' ').trim()
      if (name.length < 2) {
        say($('name-say'), 'bad', 'Tulis namamu dulu (minimal 2 huruf).')
        return $('name-in').focus()
      }
      store.update(x => { x.name = name })
      sound.good()
      drawHello()
      $('start').focus()
    })
    return
  }
  const done = store.doneCount()
  const total = DATA.levels.reduce((n, l) => n + ((p.levels[l.id] && p.levels[l.id].stars) || 0), 0)
  const msg = done === 0 ? 'Siap jadi teknisi link nirkabel?'
    : done < 6 ? `Sudah ${done}/6 level (${total} bintang).`
    : `Semua level beres (${total} bintang). ${p.quiz ? 'Cek sertifikatmu!' : 'Gas kuis akhir!'}`
  box.innerHTML = `<p style="margin:0">Halo, <b id="player">${esc(p.name)}</b>! ${msg} <a href="scene/pengaturan.html">ganti nama</a></p>`
  $('start').textContent = done === 0 ? 'Mulai' : 'Lanjutkan'
}

$('start').addEventListener('click', e => {
  if (store.progress().name) return
  e.preventDefault()
  say($('name-say'), 'note', 'Isi nama dulu ya, biar bisa ditulis di sertifikat.')
  $('name-in').focus()
  sound.bad()
})

async function sendPacket (id) {
  const pkt = $(id)
  if (calm()) {
    pkt.style.opacity = 1
    pkt.style.transform = id === 'ping' ? 'translateX(420px)' : 'none'
    sound.blip(1200, 0.06)
    await wait(600)
    pkt.style.opacity = ''
    pkt.style.transform = ''
    return
  }
  pkt.classList.remove('go', 'back')
  void pkt.getBBox()
  pkt.classList.add(id === 'ping' ? 'go' : 'back')
  sound.blip(1200, 0.06)
  await wait(1400)
  sound.blip(id === 'ping' ? 1500 : 900, 0.08)
}

for (const [dish, pkt] of [['dish-left', 'ping'], ['dish-right', 'reply']]) {
  $(dish).addEventListener('click', () => sendPacket(pkt))
  $(dish).addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      sendPacket(pkt)
    }
  })
}

drawHello()
playSplash()
