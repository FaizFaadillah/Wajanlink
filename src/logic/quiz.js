// kuis akhir: 10 pilihan ganda + 5 isian, acak, dibahas setelah dikumpulkan
const host = $('quiz')
const left = DATA.levels.length - store.doneCount()

function drawChips (text) {
  const best = store.progress().quiz
  $('quiz-chips').innerHTML = `<span class="chip">${text}</span>${best ? `<span class="chip chip-warm">Terbaik ${best.best}</span>` : ''}`
}

function lockedView () {
  const todo = DATA.levels.filter(l => !store.isDone(l.id))
  drawChips('Terkunci')
  host.innerHTML = `<section class="glass center pop" id="quiz-locked"><div class="lock-big">${ICON.lock}</div>
    <h2>Kuis masih terkunci</h2><p>Selesaikan <b>${left} level lagi</b> dulu: ${todo.map(l => `Level ${l.no} (${l.title})`).join(', ')}.</p>
    <a class="pill pill-go" href="peta.html">Ke peta level</a></section>`
}

function buildSet () {
  const pg = shuffle(DATA.quiz.choice.map((item, id) => ({ kind: 'choice', id, item, order: shuffle(item.options.map((_, k) => k)), pick: null })))
  const sa = shuffle(DATA.quiz.short.map((item, id) => ({ kind: 'short', id, item, text: '' })))
  return pg.concat(sa)
}

const answered = q => q.kind === 'choice' ? q.pick !== null : q.text.trim() !== ''
const isRight = q => q.kind === 'choice' ? q.pick === q.item.answer : judge(q.item, q.text) === true

async function runQuiz () {
  const set = buildSet()
  let at = 0

  host.innerHTML = `<section class="glass" id="q-panel"></section>
    <nav class="glass slim" aria-label="Nomor soal"><div class="row" id="q-nav" style="margin:0"></div></nav>`
  const panel = $('q-panel')

  const drawNav = () => {
    $('q-nav').innerHTML = set.map((q, i) => `<button type="button" class="toggle" data-q="${i}" aria-label="Soal ${i + 1}${answered(q) ? ', sudah dijawab' : ''}" aria-pressed="${i === at}" style="min-width:46px${answered(q) ? ';border-color:#3f9a57' : ''}">${i + 1}</button>`).join('')
    $('q-nav').querySelectorAll('[data-q]').forEach(b => b.addEventListener('click', () => { at = +b.dataset.q; draw() }))
    drawChips(`${set.filter(answered).length}/${set.length} dijawab`)
  }

  const draw = () => {
    const q = set[at]
    panel.dataset.kind = q.kind
    panel.dataset.id = q.id
    const head = `<p class="counter">Soal ${at + 1} / ${set.length} · ${q.kind === 'choice' ? 'pilihan ganda' : 'isian singkat'}</p>`
    if (q.kind === 'choice') {
      panel.innerHTML = `${head}<div class="quest"><div class="quest-text" id="q-text">${q.item.q}</div>
        <div class="opts" role="radiogroup" aria-labelledby="q-text">${q.order.map((k, n) => `<button type="button" class="opt${q.pick === k ? ' is-picked' : ''}" role="radio" aria-checked="${q.pick === k}" data-opt="${k}"><span class="opt-key" aria-hidden="true">${'ABCDE'[n]}</span><span>${q.item.options[k]}</span></button>`).join('')}</div></div>`
      panel.querySelectorAll('[data-opt]').forEach(b => b.addEventListener('click', () => {
        q.pick = +b.dataset.opt
        sound.tap()
        panel.querySelectorAll('[data-opt]').forEach(o => {
          const on = o === b
          o.classList.toggle('is-picked', on)
          o.setAttribute('aria-checked', on ? 'true' : 'false')
        })
        drawNav()
      }))
    } else {
      panel.innerHTML = `${head}<div class="quest short"><label class="quest-text" for="q-input">${q.item.q}</label>
        <input class="field" id="q-input" autocomplete="off" spellcheck="false" placeholder="ketik jawaban" style="width:320px"></div>`
      const input = $('q-input')
      input.value = q.text
      input.addEventListener('input', () => {
        const was = answered(q)
        q.text = input.value
        if (was !== answered(q)) drawNav()
      })
      input.addEventListener('keydown', e => { if (e.key === 'Enter' && at < set.length - 1) { at++; draw() } })
    }
    panel.insertAdjacentHTML('beforeend', `<div class="row"><button type="button" class="pill pill-ghost" id="q-prev"${at === 0 ? ' disabled' : ''}>Sebelumnya</button>
      ${at < set.length - 1 ? '<button type="button" class="pill pill-go" id="q-next">Berikutnya</button>' : ''}
      <button type="button" class="pill pill-sun" id="q-send">Kumpulkan</button></div><div class="say" id="q-say" aria-live="polite"></div>`)
    $('q-prev').addEventListener('click', () => { if (at > 0) { at--; draw() } })
    if ($('q-next')) $('q-next').addEventListener('click', () => { at++; draw() })
    $('q-send').addEventListener('click', () => send(false))
    drawNav()
    const focusTarget = panel.querySelector('#q-input') || panel.querySelector('.quest-text')
    if (focusTarget.id === 'q-input') focusTarget.focus()
  }

  let finish
  const done = new Promise(resolve => { finish = resolve })
  const send = sure => {
    const empty = set.filter(q => !answered(q)).length
    if (empty && !sure) {
      say($('q-say'), 'note', `Masih ada <b>${empty} soal kosong</b>. Kosong dihitung salah. <button type="button" class="pill pill-danger" id="q-sure" style="margin-left:6px">Tetap kumpulkan</button>`)
      $('q-sure').addEventListener('click', () => send(true))
      return
    }
    finish()
  }
  draw()
  await done
  return set
}

async function showReview (set) {
  const right = set.filter(isRight).length
  const score = Math.round(right / set.length * 100)
  const prev = store.progress().quiz
  store.update(p => {
    p.quiz = { best: Math.max(score, (p.quiz && p.quiz.best) || 0), last: score, right, total: set.length, tries: ((p.quiz && p.quiz.tries) || 0) + 1 }
  })
  drawChips(`Nilai ${score}`)
  const yours = q => q.kind === 'choice'
    ? (q.pick === null ? '<i>kosong</i>' : q.item.options[q.pick])
    : (q.text.trim() ? esc(q.text) : '<i>kosong</i>')
  const key = q => q.kind === 'choice' ? q.item.options[q.item.answer] : q.item.key
  host.innerHTML = `<section class="glass center pop" id="quiz-done"><p class="eyebrow">Kuis selesai</p>
      <h2 tabindex="-1">Nilaimu <span id="quiz-score">${score}</span></h2>
      <p class="big-line">${right} dari ${set.length} benar. ${score >= 75 ? 'Lulus KKM 75, mantap!' : 'Belum sampai KKM 75. Baca pembahasan lalu coba lagi.'}</p>
      ${prev && prev.best > score ? `<p class="soft">Nilai terbaikmu tetap ${prev.best}.</p>` : ''}
      <div class="row row-center"><a class="pill pill-go" href="hasil.html" id="to-result">Lihat hasil &amp; sertifikat</a><button type="button" class="pill pill-ghost" id="quiz-again">Ulangi kuis</button></div></section>
    <section class="glass"><h2>Pembahasan</h2><ol class="goals" id="review">${set.map(q => {
      const ok = isRight(q)
      return `<li class="say ${ok ? 'say-good' : 'say-bad'}" style="margin-bottom:10px"><b>${ok ? 'Benar' : 'Salah'}.</b> ${q.item.q}<br>
        <span>Jawabanmu: ${yours(q)}</span><br><span>Kunci: <b>${key(q)}</b></span><br><span class="soft">${q.item.why}</span></li>`
    }).join('')}</ol></section>`
  host.querySelector('h2').focus()
  if (score >= 75) sound.win()
  else sound.bad()
  await new Promise(resolve => $('quiz-again').addEventListener('click', resolve, { once: true }))
}

async function main () {
  if (left > 0) return lockedView()
  for (;;) {
    host.innerHTML = `<section class="glass pop" id="quiz-intro"><h2>Siap?</h2><ul class="goals">
      <li>15 soal: 10 pilihan ganda, 5 isian singkat.</li><li>Boleh lompat-lompat soal lewat nomor di bawah.</li>
      <li>Pembahasan muncul setelah dikumpulkan. Nilai terbaik yang disimpan.</li></ul>
      <div class="row"><button type="button" class="pill pill-go" id="quiz-start">Mulai kuis</button></div></section>`
    drawChips('15 soal')
    await new Promise(resolve => $('quiz-start').addEventListener('click', resolve, { once: true }))
    sound.tap()
    const set = await runQuiz()
    await showReview(set)
    window.scrollTo(0, 0)
  }
}

main()
