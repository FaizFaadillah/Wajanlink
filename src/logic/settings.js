// pengaturan: suara, animasi, nama, reset
function paintSwitch (id, on) {
  $(id).setAttribute('aria-checked', on ? 'true' : 'false')
}
function paintAll () {
  const s = store.settings()
  paintSwitch('sw-sound', s.sound)
  paintSwitch('sw-motion', s.motion)
  document.documentElement.classList.toggle('calm', calm())
  $('sound-btn').paint()
}

$('sw-sound').addEventListener('click', () => {
  const s = store.setSettings(x => { x.sound = !x.sound })
  paintAll()
  sound.tap()
  say($('set-say'), 'note', s.sound ? 'Suara nyala.' : 'Suara dimatikan.')
})
$('sw-motion').addEventListener('click', () => {
  const s = store.setSettings(x => { x.motion = !x.motion })
  paintAll()
  sound.tap()
  say($('set-say'), 'note', s.motion ? 'Animasi nyala.' : 'Animasi dikurangi.')
})

$('name-in').value = store.progress().name
$('name-form').addEventListener('submit', e => {
  e.preventDefault()
  const name = $('name-in').value.replace(/\s+/g, ' ').trim()
  if (name.length < 2) return say($('set-say'), 'bad', 'Nama minimal 2 huruf.')
  store.update(p => { p.name = name })
  sound.good()
  say($('set-say'), 'good', `Nama disimpan: <b>${esc(name)}</b>.`)
})

async function askReset () {
  const row = $('reset-row')
  row.innerHTML = '<span><b>Yakin?</b> Semua bintang dan nilai hilang.</span><button type="button" class="pill pill-danger" id="reset-yes">Ya, hapus</button><button type="button" class="pill pill-ghost" id="reset-no">Batal</button>'
  $('reset-no').focus()
  sound.bad()
  const yes = await new Promise(resolve => {
    $('reset-yes').addEventListener('click', () => resolve(true))
    $('reset-no').addEventListener('click', () => resolve(false))
  })
  row.innerHTML = '<button type="button" class="pill pill-danger" id="reset-btn">Reset progres</button>'
  $('reset-btn').addEventListener('click', askReset)
  if (yes) {
    store.resetProgress()
    $('name-in').value = ''
    say($('reset-say'), 'good', 'Progres sudah dihapus. Mulai lagi dari beranda.')
  } else {
    say($('reset-say'), 'note', 'Batal, tidak ada yang dihapus.')
  }
}
$('reset-btn').addEventListener('click', askReset)

paintAll()
