// peta level: kunci, bintang, skor total
const prog = store.progress()
const done = store.doneCount()
let starSum = 0
let scoreSum = 0

const stops = DATA.levels.map(lv => {
  const rec = prog.levels[lv.id] || {}
  const open = store.isOpen(lv.id)
  starSum += rec.stars || 0
  scoreSum += rec.score || 0
  const state = rec.done ? `Skor terbaik ${rec.score}` : open ? 'Siap dimainkan' : `Selesaikan Level ${lv.no - 1} dulu`
  const inner = `<span class="badge" aria-hidden="true">${open ? lv.no : ICON.lock}</span>
    <p class="eyebrow">${lv.kind}</p><h2>${lv.title}</h2><p class="soft" style="margin:0">${lv.blurb}</p>
    <span class="mini-stars" role="img" aria-label="${rec.stars || 0} dari 3 bintang">${stars(rec.stars || 0)}</span>
    <span class="state">${state}</span>`
  const cls = `stop${lv.fresh ? ' fresh' : ''}${open ? '' : ' locked'}`
  return open
    ? `<a class="${cls}" href="${lv.file}" data-level="${lv.id}" aria-label="Level ${lv.no}: ${lv.title}. ${state}">${inner}</a>`
    : `<div class="${cls}" data-level="${lv.id}" aria-label="Level ${lv.no}: ${lv.title}, terkunci">${inner}</div>`
})

const quizOpen = done === DATA.levels.length
const quizState = prog.quiz ? `Nilai terbaik ${prog.quiz.best}` : quizOpen ? 'Siap dikerjakan' : `Kurang ${DATA.levels.length - done} level lagi`
const quizInner = `<span class="badge" aria-hidden="true">${quizOpen ? '?' : ICON.lock}</span><p class="eyebrow">penutup</p><h2>Kuis akhir</h2>
  <p class="soft" style="margin:0">10 pilihan ganda + 5 isian, lalu sertifikat.</p><span class="state">${quizState}</span>`
stops.push(quizOpen
  ? `<a class="stop" href="kuis.html" id="quiz-stop">${quizInner}</a>`
  : `<div class="stop locked" id="quiz-stop">${quizInner}</div>`)

$('trail').innerHTML = stops.join('')
$('totals').innerHTML = `<span class="chip">${done}/6 level</span><span class="chip">${starSum}/18 bintang</span>
  <span class="chip chip-warm" id="total-score">Skor ${scoreSum}</span>${prog.quiz ? `<span class="chip">Kuis ${prog.quiz.best}</span>` : ''}`
