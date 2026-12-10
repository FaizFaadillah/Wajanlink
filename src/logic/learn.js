// materi: tab, meter dBm, kartu bolak-balik, titik info, kalkulator F, channel
const L = DATA.learn

const tabs = [...document.querySelectorAll('[role="tab"]')]
function openTab (tab, focus) {
  tabs.forEach(t => {
    const on = t === tab
    t.setAttribute('aria-selected', on ? 'true' : 'false')
    t.tabIndex = on ? 0 : -1
    $(t.getAttribute('aria-controls')).hidden = !on
  })
  if (focus) tab.focus()
  sound.tap()
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => openTab(t))
  t.addEventListener('keydown', e => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
    if (step) {
      e.preventDefault()
      openTab(tabs[(i + step + tabs.length) % tabs.length], true)
    }
    if (e.key === 'Home') { e.preventDefault(); openTab(tabs[0], true) }
    if (e.key === 'End') { e.preventDefault(); openTab(tabs[tabs.length - 1], true) }
  })
})

const gauge = makeGauge($('learn-gauge'))
const pct = $('pct-range')
const showPct = () => {
  const v = +pct.value
  $('pct-label').textContent = v
  gauge.set(v / 2 - 100, `(${v} ÷ 2) − 100`)
}
pct.addEventListener('input', () => {
  showPct()
  sound.hiss(+pct.value / 100, 0.15)
})
showPct()

function flipCards (host, list, front) {
  for (const [title, text] of list) {
    const b = el('button', 'flip', `<span class="flip-in"><span class="flip-front">${title}<small>${front}</small></span><span class="flip-back">${text}</span></span>`)
    b.type = 'button'
    b.setAttribute('aria-pressed', 'false')
    b.setAttribute('aria-label', `${title}, ketuk untuk membalik`)
    b.addEventListener('click', () => {
      const on = b.classList.toggle('turned')
      b.setAttribute('aria-pressed', on ? 'true' : 'false')
      b.setAttribute('aria-label', on ? `${title}: ${text.replace(/<[^>]+>/g, '')}` : `${title}, ketuk untuk membalik`)
      sound.blip(on ? 880 : 660, 0.06)
    })
    host.append(b)
  }
}
flipCards($('flip-p2p'), L.flip, 'ketuk untuk membalik')
flipCards($('flip-safety'), L.safety, 'aturan K3')

// titik info di gambar wajan
const map = $('pan-map')
L.spots.forEach(([x, y, title, text], i) => {
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
  g.setAttribute('class', 'spot')
  g.setAttribute('tabindex', '0')
  g.setAttribute('role', 'button')
  g.setAttribute('aria-label', title)
  g.innerHTML = `<circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y + 5}" font-size="13" font-weight="800" fill="#fff" text-anchor="middle" pointer-events="none">${i + 1}</text>`
  const show = () => {
    map.querySelectorAll('.spot').forEach(s => s.classList.toggle('on', s === g))
    say($('spot-say'), 'note', `<b>${i + 1}. ${title}.</b> ${text}`)
    sound.blip(990, 0.06)
  }
  g.addEventListener('click', show)
  g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show() } })
  map.append(g)
})

const calc = () => {
  const D = toNumber($('calc-big').value)
  const d = toNumber($('calc-small').value)
  const out = $('calc-out')
  if (!(D > 0) || !(d > 0)) {
    out.innerHTML = '<span class="t-bad">Isi D dan d dengan angka lebih dari 0.</span>'
    return
  }
  const F = D * D / (16 * d)
  const f = x => String(+x.toFixed(2)).replace('.', ',')
  out.innerHTML = `D² = ${f(D * D)}\n16 × d = ${f(16 * d)}\nF = ${f(D * D)} / ${f(16 * d)} = <span class="t-ok">${f(F)} cm</span>${F > D / 2 ? '\n<span class="t-bad">F lebih dari separuh diameter, wajannya terlalu dangkal?</span>' : ''}`
}
$('calc-big').addEventListener('input', calc)
$('calc-small').addEventListener('input', calc)
calc()

// channel yang tabrakan
for (let c = 1; c <= 13; c++) {
  const b = el('button', 'toggle', String(c))
  b.type = 'button'
  b.style.minWidth = '46px'
  b.setAttribute('aria-pressed', 'false')
  b.setAttribute('aria-label', `Channel ${c}`)
  b.addEventListener('click', () => {
    const hits = []
    for (let k = 1; k <= 13; k++) if (k !== c && Math.abs(k - c) < 5) hits.push(k)
    $('ch-row').querySelectorAll('.toggle').forEach(t => {
      const n = +t.textContent
      t.setAttribute('aria-pressed', n === c ? 'true' : 'false')
      t.classList.toggle('seen', hits.includes(n))
    })
    say($('ch-say'), 'note', `<b>Channel ${c}</b> tabrakan dengan channel <b>${hits.join(', ')}</b> (ditandai ✓). ${[1, 6, 11].includes(c) ? 'Ini salah satu dari trio aman 1, 6, 11.' : 'Channel ini mengganggu dua kelompok sekaligus kalau yang lain pakai 1-6-11.'}`)
    sound.blip(400 + c * 60, 0.06)
  })
  $('ch-row').append(b)
}

// faktor kualitas link
$('factor-list').innerHTML = L.factors.map(([name, effect, tip], i) => `<details${i === 0 ? ' open' : ''}><summary>${name}</summary>
  <div class="inner"><p><b>Pengaruh:</b> ${effect}</p><p style="margin:0"><b>Cara mengatasi:</b> ${tip}</p></div></details>`).join('')
