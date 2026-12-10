// hasil: rekap level, nilai akhir, predikat, sertifikat
const prog = store.progress()
const rows = DATA.levels.map(lv => ({ lv, rec: prog.levels[lv.id] || {} }))
const doneLevels = rows.filter(r => r.rec.done)
const starTotal = rows.reduce((n, r) => n + (r.rec.stars || 0), 0)
const levelAvg = Math.round(rows.reduce((n, r) => n + (r.rec.score || 0), 0) / rows.length)
const quiz = prog.quiz
const finalScore = quiz ? Math.round(0.6 * levelAvg + 0.4 * quiz.best) : null

function rank (n) {
  if (n >= 90) return 'Teknisi Link Utama'
  if (n >= 80) return 'Teknisi Link Andal'
  if (n >= 70) return 'Teknisi Link Muda'
  return 'Calon Teknisi Link'
}

$('recap').innerHTML = `<div class="chips" style="margin-bottom:10px"><span class="chip">${doneLevels.length}/6 level</span>
    <span class="chip" id="star-total">${starTotal}/18 bintang</span><span class="chip">Rata-rata level ${levelAvg}</span>
    <span class="chip">Kuis ${quiz ? quiz.best : '–'}</span>${finalScore !== null ? `<span class="chip chip-warm" id="final-score">Nilai akhir ${finalScore}</span>` : ''}</div>
  <div class="scroll-x"><table class="grid-table"><thead><tr><th>Level</th><th>Bintang</th><th>Skor</th><th>Salah</th><th>Bantuan</th><th>Waktu</th></tr></thead>
  <tbody>${rows.map(({ lv, rec }) => `<tr><td>${lv.no}. ${lv.title}</td><td><span role="img" aria-label="${rec.stars || 0} bintang" style="display:inline-flex">${stars(rec.stars || 0).replace(/<svg /g, '<svg style="width:20px;height:20px" ')}</span></td>
    <td>${rec.done ? rec.score : '–'}</td><td>${rec.done ? rec.miss : '–'}</td><td>${rec.done ? rec.hints : '–'}</td><td>${rec.done ? clock(rec.time) : '–'}</td></tr>`).join('')}</tbody></table></div>
  <p class="soft" style="margin:10px 0 0">Nilai akhir = 60% rata-rata skor level + 40% nilai kuis terbaik.</p>`

const wrap = $('cert-wrap')
if (doneLevels.length < 6 || !quiz) {
  const need = []
  if (doneLevels.length < 6) need.push(`${6 - doneLevels.length} level lagi`)
  if (!quiz) need.push('kuis akhir')
  wrap.innerHTML = `<div class="center" id="cert-locked"><div class="lock-big">${ICON.lock}</div><h2>Sertifikat belum kebuka</h2>
    <p>Masih kurang: <b>${need.join(' dan ')}</b>.</p><a class="pill pill-go" href="${doneLevels.length < 6 ? 'peta.html' : 'kuis.html'}">Lanjutkan</a></div>`
} else {
  const today = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
  const name = prog.name || 'Peserta didik'
  wrap.innerHTML = `<div class="cert" id="cert">
      <svg class="cert-mark" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#1d4f86" stroke="#e2a44a" stroke-width="2"/><path d="M24 14 16 40M24 14l8 26M18.5 32h11M20.5 24h7" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/><circle cx="24" cy="12" r="3" fill="#ffc75a"/></svg>
      <p class="eyebrow">WajanLink · Pertemuan 4 · XI TKJ</p>
      <h2>SERTIFIKAT</h2>
      <p>diberikan kepada</p>
      <div class="cert-name" id="cert-name">${esc(name)}</div>
      <p>yang sudah menyelesaikan 6 level simulasi link wireless Point-to-Point dengan antena wajanbolic dan kuis akhir, dengan predikat</p>
      <p class="rank" id="cert-rank">${rank(finalScore)}</p>
      <p>Nilai akhir <b>${finalScore}</b> · ${starTotal} dari 18 bintang · kuis ${quiz.best}</p>
      <div class="cert-sign"><div>${today}</div><div>Media: Faiz Faadillah<br>Modul ajar MIKRO-NET P4</div></div>
    </div>
    <div class="row row-center no-print"><button type="button" class="pill pill-go" id="print-btn">Cetak sertifikat</button><a class="pill pill-ghost" href="peta.html">Main lagi</a></div>`
  $('print-btn').addEventListener('click', () => window.print())

}
