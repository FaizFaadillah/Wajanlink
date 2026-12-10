// helper umum, simpan progres, suara, kerangka halaman (langit + laci menu), dan widget soal

const wait = ms => new Promise(done => setTimeout(done, ms))

function norm (raw) {
  return String(raw || '').toLowerCase()
    .replace(/[−–—]/g, '-')
    .replace(/,/g, '.')
    .replace(/\s+/g, '')
    .replace(/[.!]+$/, '')
}

function toNumber (raw) {
  const m = norm(raw).match(/-?\d+(\.\d+)?/)
  return m ? parseFloat(m[0]) : NaN
}

const $ = id => document.getElementById(id)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const minus = n => String(Math.round(n)).replace('-', '−')
const clock = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`

function shuffle (list) {
  const out = list.slice()
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = out[i]
    out[i] = out[j]
    out[j] = tmp
  }
  return out
}

function el (tag, cls, html) {
  const node = document.createElement(tag)
  if (cls) node.className = cls
  if (html != null) node.innerHTML = html
  return node
}

// ---------- penyimpanan: wb.progress & wb.settings ----------
const store = (() => {
  const memory = {}
  const read = key => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) return JSON.parse(raw)
    } catch (e) { /* localStorage diblok, pakai memori */ }
    return memory[key] ? JSON.parse(memory[key]) : null
  }
  const write = (key, value) => {
    memory[key] = JSON.stringify(value)
    try { localStorage.setItem(key, memory[key]) } catch (e) { /* abaikan */ }
  }
  const progress = () => {
    const p = read('wb.progress') || {}
    return { name: typeof p.name === 'string' ? p.name : '', levels: p.levels || {}, quiz: p.quiz || null }
  }
  const settings = () => Object.assign({ sound: true, motion: true }, read('wb.settings') || {})
  const update = fn => {
    const p = progress()
    fn(p)
    write('wb.progress', p)
    return p
  }
  const setSettings = fn => {
    const s = settings()
    fn(s)
    write('wb.settings', s)
    return s
  }
  const resetProgress = () => {
    delete memory['wb.progress']
    try { localStorage.removeItem('wb.progress') } catch (e) {}
  }
  const isDone = id => !!(progress().levels[id] && progress().levels[id].done)
  const isOpen = id => {
    const i = DATA.levels.findIndex(l => l.id === id)
    return i <= 0 || isDone(DATA.levels[i - 1].id)
  }
  const doneCount = () => DATA.levels.filter(l => isDone(l.id)).length
  return { progress, settings, update, setSettings, resetProgress, isDone, isOpen, doneCount }
})()

const calm = () => !store.settings().motion || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

// ---------- suara: blip sine + desis noise yang makin jernih kalau sinyal bagus ----------
const sound = (() => {
  let ctx = null
  let noise = null
  const getCtx = () => {
    if (!store.settings().sound) return null
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    if (!ctx) ctx = new AC()
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }
  const blip = (freq = 880, dur = 0.12, vol = 0.14) => {
    try {
      const c = getCtx()
      if (!c) return
      const t = c.currentTime + 0.01
      const osc = c.createOscillator()
      const gain = c.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      osc.connect(gain).connect(c.destination)
      osc.start(t)
      osc.stop(t + dur + 0.03)
    } catch (e) {}
  }
  // quality 0 = desis kasar, 1 = nada bersih dengan sedikit desis
  const hiss = (quality = 0.5, dur = 0.32) => {
    try {
      const c = getCtx()
      if (!c) return
      if (!noise) {
        noise = c.createBuffer(1, c.sampleRate, c.sampleRate)
        const ch = noise.getChannelData(0)
        for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1
      }
      const q = Math.max(0, Math.min(1, quality))
      const t = c.currentTime + 0.01
      const src = c.createBufferSource()
      const filter = c.createBiquadFilter()
      const gain = c.createGain()
      src.buffer = noise
      filter.type = 'lowpass'
      filter.frequency.value = 5000 - q * 4200
      gain.gain.setValueAtTime(0.0001, t)
      gain.gain.exponentialRampToValueAtTime(0.004 + (1 - q) * 0.11, t + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      src.connect(filter).connect(gain).connect(c.destination)
      src.start(t)
      src.stop(t + dur + 0.02)
      if (q > 0.35) blip(520 + q * 500, dur, 0.02 + q * 0.09)
    } catch (e) {}
  }
  const tap = () => blip(700, 0.06, 0.07)
  const good = async () => {
    blip(660, 0.1)
    await wait(90)
    blip(990, 0.16)
  }
  const bad = () => {
    hiss(0.05, 0.22)
    blip(210, 0.2, 0.1)
  }
  const win = async () => {
    for (const f of [523, 659, 784, 1047]) {
      blip(f, 0.16)
      await wait(110)
    }
  }
  return { blip, hiss, tap, good, bad, win }
})()

// ---------- ikon putih solid, garis bulat ----------
const ICON = {
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 8 12l6.5 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 11 12 4l8.5 7v8.5a1 1 0 0 1-1 1H15v-6H9v6H4.5a1 1 0 0 1-1-1z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 7h15M4.5 12h15M4.5 17h15" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="m16 9.5 5 5M21 9.5l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5" fill="currentColor"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .8-1 1.6" fill="none" stroke="#1d4f86" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1.3" fill="#1d4f86"/></svg>',
  tower: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6 7 22M12 6l5 16M8.5 16h7M9.8 11.5h4.4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="5" r="2" fill="currentColor"/></svg>'
}

const starSvg = on => `<svg viewBox="0 0 24 24" class="${on ? 'lit' : 'dim'}" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.8-4.9 4.6 1.3 6.5L12 17.2l-5.9 3.3 1.3-6.5-4.9-4.6 6.6-.8z" fill="#ffd166" stroke="#e08a1e" stroke-width="1.3" stroke-linejoin="round"/></svg>`
const stars = (n, max = 3) => Array.from({ length: max }, (_, i) => starSvg(i < n)).join('')

// ---------- kerangka halaman ----------
const ROOT = document.body.dataset.root || '.'
const link = page => page === 'index' ? `${ROOT}/index.html` : `${ROOT}/scene/${page}.html`

function buildSky () {
  const sky = el('div', 'sky')
  sky.setAttribute('aria-hidden', 'true')
  const cloud = '<path d="M22 52a18 18 0 0 1 8-34 25 25 0 0 1 46 4 17 17 0 0 1 23 16 15 15 0 0 1-11 14z"/>'
  const layer = (cls, n) => `<div class="cloud-layer ${cls}">${Array.from({ length: n }, (_, i) => `<svg class="cloud c${i}" viewBox="0 0 100 56">${cloud}</svg>`).join('')}</div>`
  sky.innerHTML = `<div class="sun"></div>${layer('far', 3)}${layer('mid', 2)}
    <svg class="hills" viewBox="0 0 1200 260" preserveAspectRatio="none">
      <path d="M0 150 Q220 70 470 140 T900 110 T1200 130 V260 H0z" fill="#9fc98a"/>
      <g class="towers" fill="none" stroke="#3a4d5e" stroke-width="3" stroke-linecap="round">
        <path d="M1040 150 1058 40 1076 150M1046 118h24M1052 82h12"/><path d="M1058 40v-8"/>
        <path d="M150 168 164 78 178 168M155 140h18M159 110h10"/>
      </g>
      <path d="M1062 46 q16 8 0 22" fill="#e9eef3" stroke="#3a4d5e" stroke-width="2.5"/>
      <path d="M160 84 q-14 8 0 20" fill="#e9eef3" stroke="#3a4d5e" stroke-width="2.5"/>
      <path d="M0 200 Q300 140 600 190 T1200 180 V260 H0z" fill="#6aa86a"/>
    </svg>${layer('near', 2)}`
  document.body.prepend(sky)
  // parallax pelan saat halaman digulir
  const layers = [...sky.querySelectorAll('.cloud-layer')]
  const speed = [0.04, 0.09, 0.16]
  let ticking = false
  window.addEventListener('scroll', () => {
    if (ticking || calm()) return
    ticking = true
    requestAnimationFrame(() => {
      layers.forEach((l, i) => { l.style.transform = `translateY(${-window.scrollY * speed[i]}px)` })
      ticking = false
    })
  }, { passive: true })
}

function buildShell () {
  document.documentElement.classList.toggle('calm', calm())
  buildSky()
  const back = document.body.dataset.back
  const bar = el('div', 'float-bar')
  bar.innerHTML = `<div class="float-left">
      ${back ? `<a class="round" href="${back}" aria-label="Kembali">${ICON.back}</a>` : ''}
      <a class="brand" href="${link('index')}" aria-label="WajanLink, ke beranda">${ICON.tower}<span>WajanLink</span></a>
    </div>
    <div class="float-right">
      <button type="button" class="round" id="sound-btn"></button>
      <button type="button" class="round" id="menu-btn" aria-controls="drawer" aria-expanded="false" aria-label="Buka menu">${ICON.menu}</button>
    </div>`
  document.body.prepend(bar)

  const items = [['index', 'Beranda'], ['peta', 'Peta level'], ['materi', 'Materi'], ['petunjuk', 'Petunjuk'], ['kuis', 'Kuis akhir'], ['hasil', 'Hasil & sertifikat'], ['pengaturan', 'Pengaturan'], ['tentang', 'Tentang']]
  const here = document.body.dataset.page
  const drawer = el('nav', 'drawer')
  drawer.id = 'drawer'
  drawer.setAttribute('aria-label', 'Menu utama')
  drawer.hidden = true
  drawer.innerHTML = `<div class="drawer-head"><b>Menu</b><button type="button" class="round" id="drawer-close" aria-label="Tutup menu">${ICON.close}</button></div>
    <ul>${items.map(([p, t]) => `<li><a href="${link(p)}"${p === here ? ' aria-current="page"' : ''}>${t}</a></li>`).join('')}</ul>
    <p class="drawer-foot">Pertemuan 4 · XI TKJ</p>`
  const scrim = el('div', 'scrim')
  scrim.hidden = true
  document.body.append(scrim, drawer)

  const menuBtn = $('menu-btn')
  const open = async () => {
    drawer.hidden = false
    scrim.hidden = false
    await wait(20)
    drawer.classList.add('open')
    scrim.classList.add('open')
    menuBtn.setAttribute('aria-expanded', 'true')
    drawer.querySelector('a').focus()
    sound.tap()
  }
  const close = async () => {
    drawer.classList.remove('open')
    scrim.classList.remove('open')
    menuBtn.setAttribute('aria-expanded', 'false')
    menuBtn.focus()
    await wait(calm() ? 0 : 260)
    drawer.hidden = true
    scrim.hidden = true
  }
  menuBtn.addEventListener('click', open)
  $('drawer-close').addEventListener('click', close)
  scrim.addEventListener('click', close)
  drawer.addEventListener('keydown', e => {
    if (e.key === 'Escape') close()
    if (e.key !== 'Tab') return
    const f = [...drawer.querySelectorAll('a, button')]
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
  })

  const soundBtn = $('sound-btn')
  soundBtn.paint = () => {
    const on = store.settings().sound
    soundBtn.innerHTML = on ? ICON.sound : ICON.mute
    soundBtn.setAttribute('aria-pressed', on ? 'true' : 'false')
    soundBtn.setAttribute('aria-label', on ? 'Suara nyala, ketuk untuk matikan' : 'Suara mati, ketuk untuk nyalakan')
  }
  soundBtn.addEventListener('click', () => {
    store.setSettings(s => { s.sound = !s.sound })
    soundBtn.paint()
    sound.tap()
  })
  soundBtn.paint()

  const foot = el('footer', 'foot', 'WajanLink · Faiz Faadillah · 2026')
  document.body.append(foot)
}

// ---------- kekuatan sinyal (tabel E.4.6) ----------
function quality (dbm) {
  if (dbm >= -50) return 'Sangat baik'
  if (dbm >= -60) return 'Baik'
  if (dbm >= -70) return 'Cukup'
  if (dbm >= -80) return 'Lemah'
  if (dbm >= -90) return 'Sangat lemah'
  return 'Tidak layak'
}
const percent = dbm => Math.max(0, Math.min(100, Math.round(2 * (dbm + 100))))

// meter jarum: -100 dBm di kiri, -30 dBm di kanan
function makeGauge (host) {
  const box = el('div', 'gauge')
  const arc = (from, to, color) => {
    const pt = v => {
      const a = Math.PI * (1 - (v + 100) / 70)
      return `${(100 + 80 * Math.cos(a)).toFixed(1)} ${(100 - 80 * Math.sin(a)).toFixed(1)}`
    }
    return `<path d="M${pt(from)} A80 80 0 0 1 ${pt(to)}" stroke="${color}" stroke-width="14" fill="none"/>`
  }
  box.innerHTML = `<svg viewBox="0 0 200 112" aria-hidden="true">
      ${arc(-100, -90, '#d64545')}${arc(-90, -80, '#ef7d3c')}${arc(-80, -70, '#f2c14e')}${arc(-70, -60, '#b7d65a')}${arc(-60, -30, '#4cb36b')}
      <text x="18" y="110" font-size="10" fill="#fff">−100</text><text x="168" y="110" font-size="10" fill="#fff">−30</text>
      <g class="needle"><line x1="100" y1="100" x2="100" y2="30" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>
      <circle cx="100" cy="100" r="8" fill="#fff"/></svg>
    <div class="gauge-read" aria-live="polite"></div>`
  host.append(box)
  const needle = box.querySelector('.needle')
  const read = box.querySelector('.gauge-read')
  return {
    el: box,
    set (dbm, note) {
      const v = Math.max(-100, Math.min(-30, dbm))
      needle.style.transform = `rotate(${((v + 100) / 70) * 180 - 90}deg)`
      read.innerHTML = `<b class="gauge-num">${minus(dbm)} dBm</b><span>${quality(dbm)} · Signal ≈ ${percent(dbm)}%</span>${note ? `<small>${note}</small>` : ''}`
    }
  }
}

// ---------- widget soal ----------
function say (box, tone, html) {
  box.className = `say say-${tone} pop`
  box.innerHTML = html
}

function nextButton (row, label = 'Lanjut') {
  return new Promise(resolve => {
    const b = el('button', 'pill pill-go', label)
    b.type = 'button'
    b.dataset.next = '1'
    b.addEventListener('click', () => { sound.tap(); resolve() }, { once: true })
    row.append(b)
    b.focus({ preventScroll: false })
  })
}

function choice (host, item, api) {
  return new Promise(resolve => {
    const wrap = el('div', 'quest pop')
    wrap.innerHTML = `<div class="quest-text">${item.q}</div><div class="opts" role="group" aria-label="Pilihan jawaban"></div><div class="say" aria-live="polite"></div><div class="row"></div>`
    host.append(wrap)
    const opts = wrap.querySelector('.opts')
    const box = wrap.querySelector('.say')
    shuffle(item.options.map((_, i) => i)).forEach((i, k) => {
      const b = el('button', 'opt', `<span class="opt-key" aria-hidden="true">${'ABCDE'[k]}</span><span>${item.options[i]}</span>`)
      b.type = 'button'
      b.addEventListener('click', () => {
        if (i === item.answer) {
          b.classList.add('is-right')
          opts.querySelectorAll('.opt').forEach(o => { o.disabled = true })
          say(box, 'good', `<b>Tepat!</b> ${item.why || ''}`)
          api.hit()
          nextButton(wrap.querySelector('.row')).then(resolve)
        } else {
          b.classList.add('is-wrong')
          b.disabled = true
          say(box, 'bad', `<b>Belum pas.</b> ${(item.wrong && item.wrong[i]) || 'Baca lagi soalnya, coba pilihan lain.'}`)
          api.miss()
        }
      })
      opts.append(b)
    })
  })
}

async function choices (host, list, api, mix = true) {
  const order = mix ? shuffle(list) : list
  for (let i = 0; i < order.length; i++) {
    host.innerHTML = `<p class="counter">Soal ${i + 1} / ${order.length}</p>`
    await choice(host, order[i], api)
  }
  host.innerHTML = ''
}

function judge (item, raw) {
  if (item.check) return item.check(raw)
  const v = norm(raw)
  return (item.accept || []).some(a => norm(a) === v)
}

function shortAnswer (host, item, api) {
  return new Promise(resolve => {
    const id = `ans-${Math.random().toString(36).slice(2, 7)}`
    const wrap = el('div', 'quest short pop')
    wrap.innerHTML = `<label class="quest-text" for="${id}">${item.q}</label>
      <div class="row"><input class="field" id="${id}" type="text" autocomplete="off" spellcheck="false" placeholder="${esc(item.ph || 'ketik jawaban')}">
      <button type="button" class="pill pill-sun" data-check="1">Cek</button></div>
      <div class="say" aria-live="polite"></div><div class="row row-next"></div>`
    host.append(wrap)
    const input = wrap.querySelector('input')
    const btn = wrap.querySelector('[data-check]')
    const box = wrap.querySelector('.say')
    const go = () => {
      if (!input.value.trim()) {
        say(box, 'note', 'Isi jawabanmu dulu.')
        input.focus()
        return
      }
      const res = judge(item, input.value)
      if (res === true) {
        input.classList.remove('is-wrong')
        input.classList.add('is-right')
        input.disabled = true
        btn.disabled = true
        say(box, 'good', `<b>Benar!</b> ${item.why || ''}`)
        api.hit()
        nextButton(wrap.querySelector('.row-next')).then(resolve)
      } else {
        input.classList.add('is-wrong')
        say(box, 'bad', `<b>Belum pas.</b> ${typeof res === 'string' ? res : (item.miss || 'Cek lagi jawabanmu.')}`)
        api.miss()
        input.select()
      }
    }
    btn.addEventListener('click', go)
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); go() } })
    setTimeout(() => input.focus(), 30)
  })
}

async function shortAnswers (host, list, api) {
  for (let i = 0; i < list.length; i++) {
    host.innerHTML = `<p class="counter">Isian ${i + 1} / ${list.length}</p>`
    await shortAnswer(host, list[i], api)
  }
  host.innerHTML = ''
}

// seret & lepas: pointer events, cadangan ketuk kartu lalu ketuk slot, dan keyboard (Enter)
function dragBoard (host, cfg, api) {
  return new Promise(resolve => {
    const root = el('div', `board${cfg.ordered ? ' board-ordered' : ''}`)
    root.innerHTML = `<p class="board-tip">Seret kartu ke slot yang pas. Bisa juga: ketuk kartu, lalu ketuk slotnya (atau Tab + Enter).</p>
      <div class="tray" aria-label="Kartu yang belum ditaruh"></div><div class="slots"></div>
      <div class="say" aria-live="polite"></div><div class="row"></div>`
    host.append(root)
    const tray = root.querySelector('.tray')
    const slots = root.querySelector('.slots')
    const box = root.querySelector('.say')
    const cards = Object.fromEntries(cfg.cards.map(c => [c.id, c]))
    const filled = {}
    let left = cfg.cards.length
    let picked = null
    let drag = null
    let skipClick = false

    cfg.bins.forEach(b => {
      const s = el('div', 'slot', `<p class="slot-title">${b.label}</p>${b.sub ? `<p class="slot-sub">${b.sub}</p>` : ''}<div class="slot-body"></div>`)
      s.dataset.slot = b.id
      s.tabIndex = 0
      s.setAttribute('role', 'button')
      s.setAttribute('aria-label', `Slot ${cfg.ordered ? 'urutan ' : ''}${b.label}${b.sub ? ', ' + b.sub : ''}`)
      slots.append(s)
      filled[b.id] = 0
    })
    shuffle(cfg.cards).forEach(c => {
      const b = el('button', 'tag', `<span>${c.label}</span>${c.sub ? `<small>${c.sub}</small>` : ''}`)
      b.type = 'button'
      b.dataset.card = c.id
      b.setAttribute('aria-pressed', 'false')
      tray.append(b)
    })

    const mark = () => {
      root.querySelectorAll('.tag').forEach(t => t.setAttribute('aria-pressed', t.dataset.card === picked ? 'true' : 'false'))
      root.querySelectorAll('.slot').forEach(s => s.classList.toggle('ready', !!picked))
    }
    const place = (cardId, slotId) => {
      const card = cards[cardId]
      const slot = slots.querySelector(`[data-slot="${slotId}"]`)
      const bin = cfg.bins.find(b => b.id === slotId)
      const tag = root.querySelector(`[data-card="${cardId}"]`)
      picked = null
      mark()
      if (!card || !slot || !tag || tag.classList.contains('placed')) return
      if (bin.cap && filled[slotId] >= bin.cap) {
        say(box, 'note', 'Slot itu sudah terisi, pilih yang lain.')
        return
      }
      if (card.to === slotId) {
        slot.querySelector('.slot-body').append(tag)
        tag.classList.add('placed')
        // jangan pakai disabled: klik di atas kartu yang sudah ditaruh harus tetap sampai ke slot
        tag.tabIndex = -1
        tag.setAttribute('aria-disabled', 'true')
        tag.removeAttribute('aria-pressed')
        filled[slotId]++
        left--
        say(box, 'good', `<b>Pas!</b> ${card.why || ''}`)
        api.hit()
        if (cfg.onPlace) cfg.onPlace(card, bin)
        if (left === 0) {
          say(box, 'good', `<b>Semua kartu sudah di tempatnya.</b> ${card.why || ''}`)
          nextButton(root.querySelector('.row')).then(resolve)
        }
      } else {
        slot.classList.remove('shake')
        void slot.offsetWidth
        slot.classList.add('shake')
        say(box, 'bad', `<b>Belum pas.</b> ${card.miss || (cfg.missText ? cfg.missText(card, bin) : 'Kartu ini bukan untuk slot itu.')}`)
        api.miss()
      }
    }

    root.addEventListener('click', e => {
      if (skipClick) return
      const tag = e.target.closest('.tag')
      if (tag && !tag.classList.contains('placed')) {
        picked = picked === tag.dataset.card ? null : tag.dataset.card
        mark()
        sound.tap()
        if (picked) say(box, 'note', `Dipilih: <b>${cards[picked].label}</b>. Sekarang ketuk slot tujuannya.`)
        return
      }
      const slot = e.target.closest('.slot')
      if (slot && picked) place(picked, slot.dataset.slot)
    })
    root.addEventListener('keydown', e => {
      const slot = e.target.closest && e.target.closest('.slot')
      if (slot && e.target === slot && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        if (picked) place(picked, slot.dataset.slot)
        else say(box, 'note', 'Pilih kartu dulu (Tab ke kartu, Enter), baru slot ini.')
      }
      if (e.key === 'Escape' && picked) {
        picked = null
        mark()
      }
    })

    root.addEventListener('pointerdown', e => {
      const tag = e.target.closest('.tag')
      if (!tag || tag.classList.contains('placed') || (e.pointerType === 'mouse' && e.button !== 0)) return
      const r = tag.getBoundingClientRect()
      drag = { tag, id: tag.dataset.card, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, live: false, ghost: null, over: null, pid: e.pointerId }
      try { tag.setPointerCapture(e.pointerId) } catch (er) {}
    })
    root.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.pid) return
      if (!drag.live) {
        if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6) return
        drag.live = true
        drag.ghost = drag.tag.cloneNode(true)
        drag.ghost.classList.add('ghost')
        drag.ghost.removeAttribute('data-card')
        drag.ghost.style.width = `${drag.w}px`
        document.body.append(drag.ghost)
        drag.tag.classList.add('lifted')
        picked = null
        mark()
      }
      e.preventDefault()
      drag.ghost.style.left = `${e.clientX - drag.dx}px`
      drag.ghost.style.top = `${e.clientY - drag.dy}px`
      const under = document.elementFromPoint(e.clientX, e.clientY)
      let slot = under && under.closest ? under.closest('.slot') : null
      if (slot && !root.contains(slot)) slot = null
      if (drag.over !== slot) {
        if (drag.over) drag.over.classList.remove('hover')
        if (slot) slot.classList.add('hover')
        drag.over = slot
      }
    })
    const finish = (e, cancel) => {
      if (!drag || (e && e.pointerId !== drag.pid)) return
      const d = drag
      drag = null
      if (!d.live) return
      skipClick = true
      setTimeout(() => { skipClick = false }, 0)
      d.ghost.remove()
      d.tag.classList.remove('lifted')
      if (d.over) d.over.classList.remove('hover')
      if (!cancel && d.over) place(d.id, d.over.dataset.slot)
      else if (!cancel) say(box, 'note', 'Lepas kartunya tepat di atas salah satu slot.')
    }
    root.addEventListener('pointerup', e => finish(e, false))
    root.addEventListener('pointercancel', e => finish(e, true))
  })
}

// ---------- mesin level ----------
async function runLevel (cfg) {
  const meta = DATA.levels.find(l => l.id === cfg.id)
  const stage = $('stage')
  const statsEl = $('stats')
  const hintBtn = $('hint-btn')
  const st = { step: -1, miss: 0, hints: 0, used: {}, start: 0, live: false }
  let timer = null

  const drawStats = () => {
    const sec = st.start ? Math.round((Date.now() - st.start) / 1000) : 0
    statsEl.innerHTML = `<span class="chip">Tahap ${Math.max(1, st.step + 1)}/${cfg.stages.length}</span>
      <span class="chip chip-warm" id="miss-count">Salah ${st.miss}</span><span class="chip">Bantuan ${st.hints}</span><span class="chip">${clock(sec)}</span>`
  }

  if (!store.isOpen(cfg.id)) {
    const prev = DATA.levels[meta.no - 2]
    stage.innerHTML = `<section class="glass pop center"><div class="lock-big">${ICON.lock}</div><h2>Masih terkunci</h2>
      <p>Selesaikan dulu <b>Level ${prev.no}: ${prev.title}</b>.</p><a class="pill pill-go" href="peta.html">Ke peta</a></section>`
    hintBtn.hidden = true
    return
  }
  drawStats()
  hintBtn.disabled = true

  const api = {
    miss () {
      st.miss++
      sound.bad()
      drawStats()
      const m = $('miss-count')
      if (m) m.classList.add('shake')
    },
    hit () { sound.good() }
  }

  hintBtn.addEventListener('click', () => {
    if (!st.live) return
    const hb = $('hint-box')
    if (!hb) return
    if (!st.used[st.step]) {
      st.used[st.step] = true
      st.hints++
      drawStats()
    }
    hb.hidden = false
    hb.innerHTML = `<b>Bantuan:</b> ${cfg.stages[st.step].hint}<br><small>Bantuan di tahap ini sudah dihitung, bintang maksimal turun 1.</small>`
    sound.blip(560, 0.1)
    hb.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' })
  })

  const old = store.progress().levels[cfg.id]
  stage.innerHTML = `<section class="glass pop"><p class="eyebrow">Tujuan level</p><h2>Yang kamu latih di sini</h2>
    <ul class="goals">${cfg.goals.map(g => `<li>${g}</li>`).join('')}</ul>
    <p class="soft">${cfg.stages.length} tahap. Bintang dihitung dari jumlah salah dan bantuan. Bantuan = petunjuk, tapi bintang maksimal turun 1.</p>
    ${old && old.done ? `<p class="chip">Rekor: ${old.stars} bintang, skor ${old.score}</p>` : ''}
    <div class="row" id="intro-row"><a class="pill pill-ghost" href="peta.html">Ke peta</a></div></section>`
  const startBtn = el('button', 'pill pill-go', 'Mulai level')
  startBtn.type = 'button'
  startBtn.id = 'start-level'
  $('intro-row').prepend(startBtn)
  await new Promise(resolve => startBtn.addEventListener('click', resolve, { once: true }))
  sound.tap()
  st.start = Date.now()
  st.live = true
  timer = setInterval(drawStats, 1000)

  for (let i = 0; i < cfg.stages.length; i++) {
    st.step = i
    drawStats()
    const s = cfg.stages[i]
    const dots = cfg.stages.map((_, k) => `<span class="${k < i ? 'past' : k === i ? 'now' : ''}"></span>`).join('')
    stage.innerHTML = `<section class="glass pop" data-step="${i + 1}"><div class="dots" aria-hidden="true">${dots}</div>
      <p class="eyebrow">Tahap ${i + 1} dari ${cfg.stages.length}</p><h2 tabindex="-1">${s.title}</h2><p>${s.task}</p>
      <div class="step-body"></div><div class="hint-box" id="hint-box" hidden aria-live="polite"></div></section>`
    hintBtn.disabled = false
    stage.querySelector('h2').focus({ preventScroll: true })
    if (i > 0) window.scrollTo({ top: Math.max(0, stage.offsetTop - 80), behavior: calm() ? 'auto' : 'smooth' })
    await s.play(stage.querySelector('.step-body'), api)
  }

  st.live = false
  clearInterval(timer)
  hintBtn.disabled = true
  const sec = Math.round((Date.now() - st.start) / 1000)
  const base = st.miss <= 2 ? 3 : st.miss <= 5 ? 2 : 1
  const got = Math.max(1, base - st.hints)
  const score = Math.max(40, 100 - st.miss * 5 - st.hints * 10)
  const prev = store.progress().levels[cfg.id] || {}
  store.update(p => {
    const l = p.levels[cfg.id] || {}
    p.levels[cfg.id] = { done: true, stars: Math.max(l.stars || 0, got), score: Math.max(l.score || 0, score), miss: st.miss, hints: st.hints, time: sec, plays: (l.plays || 0) + 1 }
  })
  const next = DATA.levels[meta.no]
  const line = got === 3 ? 'Rapi banget, kerja teknisi beneran!' : got === 2 ? 'Mantap, dikit lagi sempurna.' : 'Level beres. Ulangi biar bintangnya nambah.'
  stage.innerHTML = `<section class="glass pop center" id="level-done"><p class="eyebrow">Level ${meta.no} beres</p><h2 tabindex="-1">${meta.title}</h2>
    <div class="star-row" role="img" aria-label="${got} dari 3 bintang">${stars(0)}</div><p class="big-line">${line}</p>
    <div class="chips"><span class="chip">Skor ${score}</span><span class="chip chip-warm">Salah ${st.miss}</span><span class="chip">Bantuan ${st.hints}</span><span class="chip">${clock(sec)}</span></div>
    ${prev.done && prev.score > score ? `<p class="soft">Rekor terbaikmu tetap disimpan (skor ${prev.score}).</p>` : ''}
    <div class="row row-center"><button type="button" class="pill pill-ghost" id="replay">Ulangi</button><a class="pill pill-ghost" href="peta.html">Peta</a>
    <a class="pill pill-go" id="next-level" href="${next ? next.file : 'kuis.html'}">${next ? `Lanjut Level ${next.no}` : 'Lanjut ke Kuis'}</a></div></section>`
  stage.querySelector('h2').focus()
  $('replay').addEventListener('click', () => location.reload())
  sound.win()
  const row = stage.querySelector('.star-row')
  for (let k = 1; k <= got; k++) {
    await wait(calm() ? 0 : 260)
    row.innerHTML = stars(k)
    row.lastElementChild && row.children[k - 1].classList.add('pop-star')
  }
}

buildShell()
