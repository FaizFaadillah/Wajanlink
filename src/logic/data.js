// semua isi soal & materi dikumpulkan di sini, diringkas dari modul ajar P4 (lampiran E.4)
const DATA = {
  levels: [
    { id: 'sinyal', no: 1, file: 'sinyal.html', title: 'Sinyal di Lapangan', kind: 'adaptasi misi 1', fresh: false, blurb: 'dBm, jarak, halangan, pola pancaran' },
    { id: 'hotspot', no: 2, file: 'hotspot.html', title: 'Pos Hotspot', kind: 'adaptasi misi 2', fresh: false, blurb: 'hotspot, SSID, station, ipconfig' },
    { id: 'channel', no: 3, file: 'channel.html', title: 'Radar Channel', kind: 'adaptasi misi 3', fresh: false, blurb: 'channel 1-6-11, WiFi analyzer' },
    { id: 'rakit', no: 4, file: 'rakit.html', title: 'Bengkel Wajanbolic', kind: 'game baru', fresh: true, blurb: 'hitung F, rakit, titik fokus' },
    { id: 'arah', no: 5, file: 'arah.html', title: 'Tiang Antena', kind: 'game baru', fresh: true, blurb: 'alignment, polarisasi, netsh' },
    { id: 'detektif', no: 6, file: 'detektif.html', title: 'Detektif Link', kind: 'game baru', fresh: true, blurb: 'urutan uji, troubleshooting, data jujur' }
  ],

  signal: {
    obstacles: {
      kaca: { name: 'Kaca jendela', loss: 3, pass: 0.85, bounce: 0.2, note: 'Sebagian kecil dipantulkan, sebagian besar tembus. Turun sedikit (±3 dB).' },
      orang: { name: 'Tubuh manusia', loss: 5, pass: 0.6, bounce: 0.1, note: 'Tubuh banyak mengandung air yang menyerap 2,4 GHz (±5 dB). Jangan berdiri di antara dua wajan.' },
      tembok: { name: 'Tembok bata', loss: 10, pass: 0.35, bounce: 0.35, note: 'Tembok memantulkan sebagian dan menyerap sebagian besar (±10 dB).' },
      pohon: { name: 'Pohon rimbun', loss: 12, pass: 0.3, bounce: 0.08, note: 'Daun rimbun dan basah menyerap cukup besar (±12 dB), apalagi saat hujan.' },
      logam: { name: 'Pagar logam', loss: 25, pass: 0.08, bounce: 0.95, note: 'Logam memantulkan hampir semua sinyal, yang sampai ke penerima tinggal sedikit (±25 dB).' }
    },
    obstacleQs: [
      { q: 'Benda mana yang paling banyak <b>memantulkan</b> sinyal WiFi?', options: ['Pagar logam', 'Kaca jendela', 'Pohon rimbun', 'Tubuh manusia'], answer: 0,
        why: 'Logam memantulkan hampir seluruh gelombang radio. Itu juga alasan wajan <b>logam</b> bisa jadi reflektor.',
        wrong: { 1: 'Kaca cuma memantulkan sedikit, sebagian besar tembus.', 2: 'Pohon lebih banyak <b>menyerap</b> karena daunnya berair.', 3: 'Tubuh manusia menyerap (air), bukan memantulkan.' } },
      { q: 'Lokasi terbaik untuk memasang link dua wajanbolic adalah…', options: ['Area lapang tanpa halangan di antara kedua wajan', 'Di balik tembok supaya antena aman', 'Di bawah pohon supaya teduh', 'Dekat pagar logam supaya sinyal memantul'], answer: 0,
        why: 'Dua wajan butuh <b>line of sight</b>, garis pandang bebas hambatan.',
        wrong: { 1: 'Tembok menyerap ±10 dB.', 2: 'Daun rimbun menyerap sinyal.', 3: 'Pantulan logam membuang sinyal ke arah lain.' } }
    ],
    readQs: [
      { q: 'Manakah sinyal yang paling <b>kuat</b>?', options: ['−85 dBm', '−70 dBm', '−60 dBm', '−90 dBm'], answer: 2,
        why: 'dBm selalu negatif. Makin dekat ke 0, makin kuat.', wrong: { 0: 'Tandanya negatif, −85 lebih jauh dari 0.', 3: '−90 dBm itu sangat lemah.' } },
      { q: 'Menurut tabel modul, −70 dBm termasuk kualitas…', options: ['Sangat baik', 'Baik', 'Cukup', 'Tidak layak'], answer: 2,
        why: '−70 dBm ≈ Signal 60%: masih bisa dipakai, kecepatan mulai turun.', wrong: { 0: 'Sangat baik itu −50 atau lebih kuat.', 1: 'Baik itu sekitar −60.', 3: 'Tidak layak itu lebih lemah dari −90.' } },
      { q: 'Di 15 m sinyal −58 dBm. Laptop dipindah ke 30 m di ruang bebas. Perkiraannya…', options: ['−52 dBm', '−64 dBm', '−70 dBm', '−116 dBm'], answer: 1,
        why: 'Jarak dua kali lipat → turun ±6 dB: −58 − 6 = <b>−64 dBm</b>.', wrong: { 0: 'Menjauh berarti melemah, angkanya makin negatif.', 2: 'Turunnya ±6 dB, bukan 12.', 3: 'Skala dBm logaritmik, tidak dikali dua.' } },
      { q: 'Selisih 3 dB berarti daya kira-kira…', options: ['Dua kali lipat', 'Sepuluh kali lipat', 'Sama saja', 'Tiga kali lipat'], answer: 0,
        why: 'Skala dB logaritmik: <b>3 dB ≈ 2×</b> daya, 10 dB = 10× daya.', wrong: { 1: 'Sepuluh kali itu 10 dB.', 3: 'Bukan linear.' } }
    ],
    patternQs: [
      { q: 'Sekolah mau menyambung Gedung A dan Gedung B (±50 m) tanpa kabel. Paling tepat…', options: ['Dua antena terarah (wajanbolic) yang saling berhadapan', 'Dua access point biasa di tengah ruangan', 'Satu access point dengan password kuat', 'Antena diarahkan ke langit'], answer: 0,
        why: 'Link <b>Point-to-Point</b> pakai dua antena terarah yang saling diarahkan.', wrong: { 1: 'AP biasa memancar ke segala arah, jangkauannya pendek.', 2: 'Password urusan keamanan, bukan jangkauan.', 3: 'Gedung B ada di depan, bukan di atas.' } },
      { q: 'Pernyataan yang benar tentang wajan pada wajanbolic…', options: ['Wajan memusatkan arah sinyal, bukan menambah daya', 'Wajan memancarkan sinyal sendiri', 'Wajan menambah daya listrik adapter', 'Wajan mengubah frekuensi jadi 5 GHz'], answer: 0,
        why: 'Wajan itu <b>reflektor pasif</b>. Gain (dBi) didapat karena sinyal dari arah lain "dikorbankan" ke depan.', wrong: { 1: 'Sumber sinyal tetap USB WiFi adapter.', 2: 'Wajan tidak tersambung listrik.', 3: 'Frekuensinya tetap.' } }
    ]
  },

  hotspot: {
    defaultSsid: 'DESKTOP-K7Q2 5531',
    neighbours: ['SMKN1-SAWIT', 'Lab-TKJ', 'AndroidAP-3F2', 'Kantin-Free'],
    connectQs: [
      { q: 'Status penerima "<i>Connected, no internet</i>" saat praktik di lapangan artinya…', options: ['Normal: link WiFi tersambung, cuma tidak ada internet di balik hotspot', 'Link gagal total, ulang dari awal', 'Password salah', 'Adapter rusak'], answer: 0,
        why: 'Sesuai modul, status itu <b>normal</b>. Yang diuji link dua laptop, dibuktikan dengan <code>ipconfig</code> dan <code>ping</code>.', wrong: { 1: 'Penerima sudah dapat IP 192.168.137.87.', 2: 'Kalau password salah, tidak bakal tersambung.', 3: 'Adapter rusak tidak bisa tersambung.' } },
      { q: 'IP penerima di atas didapat otomatis lewat layanan…', options: ['DHCP dari laptop pemancar', 'DNS', 'Diisi manual', 'VLAN'], answer: 0,
        why: 'Mobile hotspot menjalankan <b>DHCP</b> dan membagikan 192.168.137.x. Gateway = IP pemancar.', wrong: { 1: 'DNS menerjemahkan nama domain.', 2: 'Di praktik ini IP tidak diisi manual.', 3: 'VLAN tidak dipakai di P4.' } }
    ],
    pingTarget: {
      q: 'Dari penerima kita ketik <code>ping …</code> ke IP laptop pemancar. Tulis IP-nya.', ph: 'contoh: 10.0.0.1',
      check: raw => {
        const v = norm(raw).replace(/^ping/, '')
        if (v === '192.168.137.1') return true
        if (v === '192.168.137.87') return 'Itu IP penerima sendiri. Tujuannya IP pemancar = Default Gateway.'
        return 'Lihat baris <b>Default Gateway</b> di hasil ipconfig.'
      },
      why: '<code>ping 192.168.137.1</code>. Kalau <b>Reply</b>, link dasar berhasil.'
    },
    roleBins: [
      { id: 'ap', label: 'Laptop pemancar', sub: 'mode Access Point (hotspot)' },
      { id: 'sta', label: 'Laptop penerima', sub: 'mode Station/Client' },
      { id: 'both', label: 'Kedua sisi', sub: 'dikerjakan di dua laptop' }
    ],
    roleCards: [
      { id: 'c1', label: 'Menyalakan Mobile hotspot', to: 'ap', why: 'Hotspot bikin laptop pemancar jadi Access Point.', miss: 'Yang menyalakan hotspot cuma laptop yang memancarkan.' },
      { id: 'c2', label: 'Memancarkan SSID kelompok', to: 'ap', why: 'AP memancarkan nama jaringan dan menerima sambungan.', miss: 'Station mencari SSID, tidak memancarkannya.' },
      { id: 'c3', label: 'Membagikan IP lewat DHCP', sub: '192.168.137.x', to: 'ap', why: 'Hotspot pemancar menjalankan DHCP.', miss: 'Penerima <i>menerima</i> IP, bukan membagikan.' },
      { id: 'c4', label: 'Mengizinkan ping masuk di firewall', to: 'ap', why: 'Ping dikirim ke pemancar, jadi firewall pemancar yang diberi aturan ICMP.', miss: 'Ping ditujukan ke 192.168.137.1 (pemancar). Firewall siapa yang menerima?' },
      { id: 'c5', label: 'Memilih SSID dan memasukkan password', to: 'sta', why: 'Station menyambung ke jaringan yang dipancarkan.', miss: 'Pemancar tidak perlu menyambung ke SSID-nya sendiri.' },
      { id: 'c6', label: 'Mendapat IP otomatis', sub: 'mis. 192.168.137.87', to: 'sta', why: 'Penerima dapat IP dari DHCP hotspot.', miss: 'Yang "mendapat" IP itu penerima.' },
      { id: 'c7', label: 'Menjalankan netsh wlan show interfaces untuk catat Signal', to: 'sta', why: 'Signal, Channel, dan kecepatan dicatat di penerima.', miss: 'Menurut langkah uji, pengukuran dicatat di laptop penerima.' },
      { id: 'c8', label: 'Menonaktifkan WiFi bawaan laptop', to: 'both', why: 'Supaya uji benar-benar lewat adapter di wajan, di dua laptop.', miss: 'Prasyarat ini dikerjakan di kedua laptop.' },
      { id: 'c9', label: 'Memasang USB WiFi adapter di titik fokus wajan', to: 'both', why: 'Dua sisi sama-sama pakai wajanbolic.', miss: 'Pemancar dan penerima sama-sama pakai wajan.' }
    ],
    statusQs: [
      { q: '<pre class="term">C:\\&gt; <span class="t-cmd">ipconfig</span>\n   IPv4 Address. . : <span class="t-bad">169.254.31.7</span>\n   Default Gateway : </pre>Penerima sudah tersambung ke SSID tapi IP-nya seperti di atas. Artinya…', options: ['Penerima tidak dapat IP dari DHCP hotspot', 'Link berhasil sempurna', 'Firewall memblokir ping', 'Sinyal terlalu kuat'], answer: 0,
        why: '169.254.x.x itu alamat darurat (APIPA) karena DHCP tidak membalas. Matikan-hidupkan hotspot, sambung ulang, atau <code>ipconfig /renew</code>.', wrong: { 1: 'IP yang benar mestinya 192.168.137.x.', 2: 'Firewall baru jadi masalah setelah IP benar.', 3: 'Sinyal kuat tidak bikin IP jadi 169.254.' } },
      { q: '<pre class="term">C:\\&gt; <span class="t-cmd">ping 192.168.137.1 -n 20</span>\nRequest timed out.\nRequest timed out.\n    Packets: Sent = 20, Received = 0, Lost = 20 (100% loss)</pre>IP penerima sudah 192.168.137.87. Penyebab paling mungkin…', options: ['Firewall laptop pemancar memblokir ping masuk', 'Penerima belum dapat IP', 'SSID salah ketik', 'Band 2.4 GHz terlalu lambat'], answer: 0,
        why: 'Tambah aturan ICMP di pemancar: <code>netsh advfirewall firewall add rule name="Izinkan Ping Praktik" protocol=icmpv4:8,any dir=in action=allow</code>.', wrong: { 1: 'IP sudah benar.', 2: 'Kalau SSID salah, tidak dapat IP 192.168.137.x.', 3: 'Band tidak bikin ping hilang 100%.' } },
      { q: 'Adapter penerima cuma 2,4 GHz, tapi band hotspot diatur 5 GHz. Yang terjadi…', options: ['SSID hotspot tidak muncul di penerima', 'Tetap tersambung, malah lebih cepat', 'IP jadi 169.254.x.x', 'Ping Request timed out'], answer: 0,
        why: 'Perangkat cuma "mendengar" pita yang didukungnya. Atur band ke <b>2.4 GHz</b>.', wrong: { 1: 'Adapter 2,4 GHz tidak bisa menangkap 5 GHz.', 2: 'Belum tersambung, belum sampai urusan IP.', 3: 'Belum tersambung, belum bisa ping.' } },
      { q: '<pre class="term">Reply from 192.168.137.1: bytes=32 time=3ms TTL=128\n    Packets: Sent = 20, Received = 20, Lost = 0 (0% loss)</pre>Kesimpulannya…', options: ['Link berhasil: ping membalas, loss 0%', 'Gagal karena tidak ada internet', 'Adapter harus diganti', 'Firewall masih memblokir'], answer: 0,
        why: 'Link berhasil bila ping <b>Reply</b> dengan loss rendah (idealnya 0%, paling banyak 5%).', wrong: { 1: 'Internet tidak dibutuhkan untuk link dua laptop.', 3: 'Kalau diblokir, hasilnya Request timed out.' } }
    ]
  },

  channel: {
    sites: [
      { name: 'Lapangan upacara', nets: [['SMKN1-SAWIT', 1, -48], ['Lab-TKJ', 1, -62], ['Kantin-Free', 6, -82], ['Ruang-Guru', 11, -55], ['TU-Kantor', 11, -66]] },
      { name: 'Pos jaga', nets: [['Satpam-Net', 6, -50], ['CCTV-Pos', 6, -58], ['Warung-Depan', 4, -70], ['Rumah-Pak-RT', 11, -60], ['AndroidAP-77', 1, -88]] },
      { name: 'Ruang praktik', nets: [['Lab-TKJ', 1, -52], ['Printer-Lab', 3, -60], ['TKJ-Siswa', 6, -66], ['Perpus', 9, -78], ['OSIS', 11, -80]] }
    ],
    bandQs: [
      { q: 'Laptop di ruang sebelah, terhalang dua tembok dari access point. Pita yang pas…', options: ['2,4 GHz', '5 GHz'], answer: 0, why: '2,4 GHz lebih jauh dan lebih tembus dinding.', wrong: { 1: '5 GHz lebih cepat tapi jangkauannya pendek.' } },
      { q: 'Kelas penuh 30 HP, banyak WiFi tetangga, semua perangkat dukung dua pita dan butuh cepat. Pita yang pas…', options: ['2,4 GHz', '5 GHz'], answer: 1, why: '5 GHz lebih cepat dan channel aman-nya jauh lebih banyak.', wrong: { 0: '2,4 GHz cuma punya 3 channel aman dan sudah padat.' } },
      { q: 'Praktik wajanbolic pakai USB WiFi adapter murah yang cuma 2,4 GHz. Pita hotspot harus…', options: ['2,4 GHz', '5 GHz'], answer: 0, why: 'Perangkat hanya bisa pakai pita yang didukungnya.', wrong: { 1: 'Adapter tidak bisa mendengar 5 GHz.' } },
      { q: 'Panjang gelombang WiFi 2,4 GHz (λ = c / f, c = 3 × 10⁸ m/s) sekitar…', options: ['12,5 cm', '1,25 cm', '125 cm', '2,4 cm'], answer: 0, why: 'λ = 3 × 10⁸ / 2,4 × 10⁹ = 0,125 m = <b>12,5 cm</b>. Wajan 40 cm ≈ tiga kali panjang gelombang.', wrong: { 1: 'Cek pangkatnya: 10⁸ / 10⁹ = 0,1.', 2: 'Kebesaran sepuluh kali.', 3: '2,4 itu frekuensinya.' } }
    ],
    caseQs: [
      { q: 'Sinyal kuat (−50 dBm) tapi koneksi lambat dan sering putus. Ada belasan WiFi di channel yang sama. Penyebabnya…', options: ['Interferensi dari jaringan lain di channel yang sama', 'Jarak terlalu jauh', 'Password terlalu panjang', 'SSID terlalu pendek'], answer: 0,
        why: 'Sinyal kuat berarti bukan soal jarak. Channel padat bikin perangkat sering menunggu dan kirim ulang.', wrong: { 1: 'Kalau kejauhan, sinyalnya lemah.', 2: 'Panjang password tidak ngaruh.', 3: 'Panjang SSID tidak ngaruh.' } },
      { q: 'Tiga kelompok uji link bareng di lapangan yang sama, sinyal naik-turun tanpa sebab jelas. Saran modul…', options: ['Catat channel di netsh dan ukur bergantian', 'Matikan semua laptop', 'Ganti wajan yang lebih kecil', 'Ubah angka biar kelihatan stabil'], answer: 0,
        why: 'Windows pilih channel otomatis, kelompok berdampingan bisa saling ganggu. Ukur bergantian, catat channelnya.', wrong: { 3: 'Data harus dicatat jujur.', 2: 'Ukuran wajan bukan solusi interferensi.' } },
      { q: 'Selain WiFi lain, yang juga bisa mengganggu pita 2,4 GHz…', options: ['Microwave dan Bluetooth', 'Lampu LED dan kipas angin', 'Kabel UTP', 'Kalkulator'], answer: 0,
        why: 'Microwave dan Bluetooth kerja di sekitar 2,4 GHz.', wrong: { 2: 'Kabel UTP tidak memancar di 2,4 GHz.' } }
    ]
  },

  assemble: {
    pans: [[40, 10], [36, 12], [45, 14], [42, 11], [38, 9], [30, 8]],
    bins: [
      { id: 'A', label: 'A · Bidang cekung', sub: 'memantulkan gelombang', cap: 1 },
      { id: 'B', label: 'B · Sumbu tengah', sub: 'tegak dari dasar wajan', cap: 1 },
      { id: 'C', label: 'C · Tanda F di pipa', sub: 'titik fokus', cap: 1 },
      { id: 'D', label: 'D · Ujung atas pipa', sub: 'dudukan & pelindung', cap: 1 },
      { id: 'E', label: 'E · Pengunci di dasar', sub: 'pipa ke wajan', cap: 1 },
      { id: 'F', label: 'F · Penghubung', sub: 'adapter ke laptop', cap: 1 },
      { id: 'X', label: 'Tidak dipakai', sub: 'bahan yang salah' }
    ],
    parts: [
      { id: 'k1', label: 'Wajan logam cekung', to: 'A', why: 'Wajan logam jadi reflektor yang memantulkan gelombang ke titik fokus.', miss: 'Wajan itu bagian cekung besar yang memantulkan sinyal.' },
      { id: 'k2', label: 'Pipa paralon berlapis aluminium foil', to: 'B', why: 'Pipa sejajar sumbu wajan; foil bikin pipa jadi tabung pengarah sinyal.', miss: 'Pipa dipasang tegak di sumbu tengah wajan.' },
      { id: 'k3', label: 'USB WiFi adapter', to: 'C', why: 'Bagian antena di dalam adapter harus tepat di tanda F.', miss: 'Adapter itu sumber sinyal, letaknya di titik tempat semua pantulan bertemu.' },
      { id: 'k4', label: 'Doff / tutup paralon', to: 'D', why: 'Doff di ujung pipa jadi dudukan dan pelindung adapter.', miss: 'Tutup paralon dipasang di ujung pipa.' },
      { id: 'k5', label: 'Bracket, mur, baut, ring', to: 'E', why: 'Mengunci pipa ke wajan supaya tegak lurus dan tidak goyah.', miss: 'Mur dan baut mengunci pipa ke dasar wajan.' },
      { id: 'k6', label: 'Kabel USB extension', sub: 'maks. 5 m', to: 'F', why: 'Menyambung adapter ke laptop. Ikat ke pipa, jangan sampai tegang.', miss: 'Kabel ini menghubungkan adapter dengan laptop.' },
      { id: 'k7', label: 'Baskom plastik', to: 'X', why: 'Plastik tidak memantulkan gelombang radio. Reflektor harus logam.', miss: 'Plastik ditembus gelombang, tidak bisa jadi reflektor.' },
      { id: 'k8', label: 'Kabel USB 15 m disambung berantai', to: 'X', why: 'Kabel kepanjangan bikin adapter kurang daya dan sering putus. Maks 5 m tanpa sambungan.', miss: 'Kabel kepanjangan dan disambung bikin adapter kekurangan daya.' },
      { id: 'k9', label: 'Router MikroTik', to: 'X', why: 'Di P4 router MikroTik tidak dipakai. Link cuma antara dua laptop.', miss: 'Praktik ini tanpa router, link langsung antara dua laptop.' }
    ],
    focusQs: [
      { q: 'Pipa paralon dilapisi aluminium foil supaya…', options: ['Sinyal terarah dan tidak menyebar ke samping', 'Pipa tidak berkarat', 'Pipa kelihatan lebih bagus', 'Daya listrik adapter bertambah'], answer: 0,
        why: 'Foil (logam) bikin pipa jadi tabung pengarah sinyal (waveguide sederhana). Lapisi rapat, halus, tanpa robek.', wrong: { 1: 'Paralon memang tidak berkarat; foil dipasang karena sifat logamnya.', 3: 'Foil tidak tersambung listrik.' } },
      { q: 'Waktu mengukur F di pipa, ujung ukurnya ditempatkan di…', options: ['Bagian tengah adapter (tempat antenanya)', 'Ujung konektor USB adapter', 'Bibir wajan', 'Ujung kabel USB extension'], answer: 0,
        why: 'Ukur F ke <b>tengah adapter</b> tempat antenanya, dari titik terdalam dasar wajan.', wrong: { 1: 'Konektor bukan bagian antena.', 2: 'F diukur dari dasar wajan, bukan bibir.' } }
    ]
  },

  align: {
    rounds: [
      { distance: 10, best: -42, az: 12, el: 0, pol: 0, note: 'Mulai dari yang dekat. Cukup atur kiri-kanan (azimut).' },
      { distance: 30, best: -51.5, az: -8, el: 4, pol: 0, note: 'Wajan penerima juga kedongak. Atur azimut dan elevasi.' },
      { distance: 50, best: -56, az: 6, el: -3, pol: 1, note: 'Angin menggeser wajan dan adapter penerima terpasang miring 90°. Beresin semuanya.' }
    ],
    factorQs: [
      { q: 'Guru memutar adapter penerima 90° dan Signal langsung turun. Penyebabnya…', options: ['Polarisasi pemancar dan penerima tidak sejajar lagi', 'Frekuensi berubah jadi 5 GHz', 'Kabel USB terlepas', 'Hotspot mati'], answer: 0,
        why: 'Polarisasi = orientasi getaran gelombang. Tandai arah adapter dan samakan di dua sisi.', wrong: { 1: 'Memutar adapter tidak mengubah frekuensi.', 2: 'Kalau kabel lepas, link putus total.' } },
      { q: 'Posisi kedua wajan saat uji link yang dianjurkan modul…', options: ['Sejajar tinggi (±1,2–1,5 m), bibir wajan saling berhadapan', 'Ditaruh di tanah biar stabil', 'Menghadap ke langit', 'Satu tinggi, satu rendah'], answer: 0,
        why: 'Berkas wajan sempit, tinggi dan arah harus sejajar. Penopang juga harus stabil (K3).', wrong: { 1: 'Di tanah sinyal gampang terhalang.', 2: 'Penerima ada di depan, bukan di atas.' } },
      { q: 'Bahan dan ketelitian sama, wajan berdiameter dua kali lipat menambah penguatan sekitar…', options: ['6 dB', '2 dB', '20 dB', 'tidak berubah'], answer: 0,
        why: 'Diameter 2× → luas bukaan 4× → gain ±<b>6 dB</b>. Makanya parabola satelit ukurannya besar.', wrong: { 3: 'Bukaan lebih luas menangkap lebih banyak gelombang.' } },
      { q: 'Jarak antar-wajan dari 25 m jadi 50 m di ruang bebas. Sinyal kira-kira…', options: ['Turun sekitar 6 dB', 'Turun setengahnya', 'Naik 6 dB', 'Tetap'], answer: 0,
        why: 'Tiap jarak dilipatduakan, sinyal turun ±6 dB.', wrong: { 1: 'Skala dBm logaritmik.', 2: 'Makin jauh makin lemah.' } }
    ]
  },

  detective: {
    steps: [
      ['Pasang USB WiFi adapter, pastikan dikenali laptop', 'Adapter dipasang dulu sebelum apa pun dikonfigurasi.'],
      ['Nonaktifkan WiFi bawaan laptop (Device Manager)', 'WiFi bawaan dimatikan supaya uji lewat adapter di wajan.'],
      ['Nyalakan Mobile hotspot di pemancar: SSID unik, band 2.4 GHz', 'Pemancar harus memancarkan SSID dulu supaya bisa ditemukan.'],
      ['Penerima pilih SSID kelompok dan masukkan password', 'Setelah SSID kelihatan, penerima menyambung sebagai station.'],
      ['Jalankan ipconfig: cek IP 192.168.137.x dan gateway', 'Setelah tersambung, cek IP dari DHCP.'],
      ['Jalankan ping 192.168.137.1 -n 20, catat waktu dan loss', 'Terakhir, buktikan komunikasinya dengan ping.']
    ],
    cases: [
      { q: '<b>Kasus A.</b> Sinyal di penerima tetap bagus (−55 dBm) walau wajan dilepas dan adapter dicabut. Penyebab paling mungkin…', options: ['WiFi bawaan laptop masih aktif', 'Wajan kebesaran', 'Firewall memblokir ping', 'Channel 1 terlalu sepi'], answer: 0,
        why: 'Laptop tersambung lewat WiFi bawaan, jadi hasilnya tidak menggambarkan wajan. Nonaktifkan di dua laptop.', wrong: { 2: 'Firewall tidak bikin sinyal tetap bagus.' } },
      { q: '<b>Kasus B.</b> Link putus-putus. Ternyata pakai dua kabel USB extension 10 m disambung. Perbaikannya…', options: ['Pakai satu kabel ≤ 5 m tanpa sambungan dan kencangkan konektor', 'Tambah satu kabel lagi biar lebih jauh', 'Ganti SSID', 'Matikan firewall'], answer: 0,
        why: 'Kabel kepanjangan bikin adapter kurang daya. Atur juga mode daya laptop ke performa tinggi.', wrong: { 1: 'Makin panjang makin parah.' } },
      { q: '<b>Kasus C.</b> Sinyal lemah walau pakai wajan. Ternyata adapter 4 cm di atas tanda F. Tindakannya…', options: ['Geser adapter kembali ke tanda F, lalu setel ±1–2 cm sambil lihat Signal', 'Tambah foil di wajan', 'Ganti password hotspot', 'Pindah ke channel 13'], answer: 0,
        why: 'Di luar titik fokus cuma sebagian pantulan yang kena adapter, gain berkurang.', wrong: { 1: 'Wajan logam sudah memantulkan; masalahnya posisi adapter.' } },
      { q: '<b>Kasus D.</b> Dua kali ukur di jarak sama hasilnya −62 dan −79 dBm, waktu itu ada teman lewat di antara wajan. Sikap yang benar…', options: ['Jaga jalur kosong, ulangi beberapa kali, lalu rata-ratakan', 'Ambil angka yang paling bagus saja', 'Hapus data yang jelek', 'Langsung simpulkan wajan tidak berguna'], answer: 0,
        why: 'Orang atau benda bergerak di jalur menyerap sinyal. Ulangi, rata-ratakan, catat apa adanya.', wrong: { 1: 'Pilih angka bagus saja itu tidak jujur.', 2: 'Data tidak boleh dihapus biar kelihatan bagus.' } },
      { q: '<b>Kasus E.</b> SSID pemancar tidak muncul di penerima pada 30 m, padahal hotspot aktif dan band 2.4 GHz. Langkah pertama yang masuk akal…', options: ['Dekatkan jarak, arahkan wajan berhadapan, lalu jauhkan pelan-pelan', 'Instal ulang Windows', 'Ganti wajan dengan baskom', 'Tambah aturan firewall'], answer: 0,
        why: 'SOP: cek dari yang paling dasar, ubah satu hal tiap kali. Mulai dekat, pastikan tersambung, baru dijauhkan sambil setel arah.', wrong: { 3: 'Firewall baru ngaruh setelah tersambung (ping).', 2: 'Baskom plastik bukan reflektor.' } }
    ],
    gap: {
      q: 'Di jarak 30 m, berapa dB perbaikan sinyal karena wajan? (selisih dBm dengan wajan dan tanpa wajan)', ph: 'angka dB',
      check: raw => {
        const v = Math.abs(toNumber(raw))
        if (Number.isNaN(v)) return 'Tulis angkanya.'
        if (Math.abs(v - 18) <= 0.5) return true
        if (Math.abs(v - 10) <= 0.5) return 'Itu selisih di 10 m. Yang ditanya 30 m.'
        return 'Hitung −64 − (−82).'
      },
      why: '−64 − (−82) = <b>18 dB</b>. Loss juga turun dari 25% jadi 0%.'
    },
    dataQs: [
      { q: 'Kesimpulan paling tepat dari lembar data Kelompok 2…', options: ['Wajan terbukti membantu: di 30 m sinyal naik ±18 dB dan loss turun dari 25% ke 0%', 'Wajan tidak ngaruh karena di 10 m keduanya tersambung', 'Link tanpa wajan di 30 m sudah layak karena loss 25%', 'Wajan menambah daya adapter 18 watt'], answer: 0,
        why: 'Wajan terbukti bila di jarak sama Signal-nya lebih tinggi dan link tetap layak (loss ≤ 5%).', wrong: { 1: 'Di 10 m pun lebih baik (−55 vs −65).', 2: 'Link berhasil bila loss idealnya 0%, paling banyak 5%.', 3: 'dB bukan watt, dan wajan tidak menambah daya.' } },
      { q: 'Kelompok 3 dapat hasil <b>dengan wajan lebih buruk</b> daripada tanpa wajan. Sikap yang sesuai modul…', options: ['Catat apa adanya, lalu telusuri penyebabnya pakai tabel SOP troubleshooting', 'Ubah angkanya biar sesuai teori', 'Salin data Kelompok 2', 'Tidak usah dilaporkan'], answer: 0,
        why: 'Data yang tidak sesuai harapan tetap sah dan berharga untuk dianalisis.', wrong: { 1: 'Mengubah angka itu tidak jujur.', 2: 'Menyalin data kelompok lain tidak jujur.', 3: 'Semua data harus dilaporkan.' } }
    ]
  },

  quiz: {
    choice: [
      { q: 'Komunikasi nirkabel yang menghubungkan dua titik secara langsung (satu pemancar dan satu penerima) disebut…', options: ['Point-to-Point', 'Point-to-Multipoint', 'Broadcast', 'Mesh', 'Roaming'], answer: 0, why: 'Point-to-Point menghubungkan dua titik langsung dengan antena yang saling diarahkan.' },
      { q: 'Fungsi utama wajan pada wajanbolic adalah…', options: ['Memantulkan dan memfokuskan sinyal ke titik fokus', 'Memancarkan sinyal WiFi sendiri', 'Menambah daya USB WiFi adapter', 'Mengubah frekuensi WiFi', 'Mendinginkan adapter'], answer: 0, why: 'Wajan reflektor pasif: tidak berdaya, cuma memantulkan dan memusatkan sinyal.' },
      { q: 'Wajan berdiameter 40 cm dengan kedalaman 10 cm. Panjang feeder-nya…', options: ['10 cm', '5 cm', '8 cm', '16 cm', '25 cm'], answer: 0, why: 'F = 40² / (16 × 10) = 1600 / 160 = 10 cm.' },
      { q: 'Pipa paralon dilapisi aluminium foil agar…', options: ['Sinyal terarah dan tidak menyebar ke samping', 'Pipa tampak lebih indah', 'Pipa tidak berkarat', 'Pipa menjadi lebih berat', 'Daya listrik adapter bertambah'], answer: 0, why: 'Foil berfungsi seperti tabung pengarah sinyal.' },
      { q: 'Pada sisi penerima, USB WiFi adapter bekerja pada mode…', options: ['Station/Client', 'Access Point', 'Repeater', 'Bridge', 'Monitor'], answer: 0, why: 'Penerima menyambung ke hotspot pemancar sebagai station/client.' },
      { q: 'Laptop penerima memperoleh IP otomatis dari laptop pemancar melalui layanan…', options: ['DHCP', 'DNS', 'NAT', 'VLAN', 'ARP'], answer: 0, why: 'Mobile hotspot menjalankan DHCP dan membagikan 192.168.137.x.' },
      { q: 'Penerima sudah tersambung ke SSID dan dapat IP, tetapi ping ke pemancar Request timed out. Penyebab paling mungkin…', options: ['Firewall laptop pemancar memblokir ping masuk', 'Kabel UTP terputus', 'VLAN salah', 'Subnet mask /30', 'DNS belum diisi'], answer: 0, why: 'Tambahkan aturan ICMP di firewall pemancar.' },
      { q: 'Sinyal −60 dBm dibandingkan −80 dBm. Pernyataan yang benar…', options: ['−60 dBm lebih kuat', '−80 dBm lebih kuat', 'Keduanya sama kuat', 'Tidak dapat dibandingkan', 'Bergantung pada channel'], answer: 0, why: 'Makin dekat ke 0 makin kuat. Selisih 20 dB = 100 kali daya.' },
      { q: 'Panjang gelombang WiFi 2,4 GHz (c = 3 × 10⁸ m/s) sekitar…', options: ['12,5 cm', '1,25 cm', '2,4 cm', '6 cm', '25 cm'], answer: 0, why: 'λ = c / f = 0,125 m = 12,5 cm.' },
      { q: 'Di jarak 10 m sinyal −55 dBm. Di ruang bebas, perkiraan di 20 m…', options: ['−61 dBm', '−49 dBm', '−52 dBm', '−70 dBm', '−110 dBm'], answer: 0, why: 'Jarak 2× → turun ±6 dB: −55 − 6 = −61 dBm.' }
    ],
    short: [
      { q: 'Hitung panjang feeder (cm) wajan dengan D = 36 cm dan d = 12 cm.', key: '6,75 cm', check: raw => Math.abs(toNumber(raw) - 6.75) <= 0.06, why: 'F = 36² / (16 × 12) = 1296 / 192 = 6,75 cm.' },
      { q: 'Windows menampilkan Signal 80%. Perkiraan kekuatan sinyalnya berapa dBm?', key: '−60 dBm', check: raw => Math.abs(toNumber(raw) + 60) <= 1, why: 'dBm ≈ (80 ÷ 2) − 100 = −60 dBm (baik).' },
      { q: 'Nama jaringan WiFi yang dipancarkan hotspot dan muncul di daftar WiFi disebut… (singkatan)', key: 'SSID', accept: ['ssid', 'service set identifier'], why: 'SSID (Service Set Identifier), mis. WAJAN-KEL1.' },
      { q: 'Laptop pemancar yang menyalakan Mobile hotspot bekerja pada mode…', key: 'Access Point (AP)', accept: ['access point', 'ap', 'mode ap', 'mode access point', 'access point (ap)', 'titik akses'], why: 'Pemancar = Access Point; penerima = Station/Client.' },
      { q: 'Garis pandang bebas hambatan antara dua antena disebut… (istilah Inggris atau singkatannya)', key: 'Line of Sight (LOS)', accept: ['line of sight', 'los', 'line-of-sight', 'line of sight (los)'], why: 'Line of Sight: jangan ada tembok, pohon, atau orang di antara dua wajan.' }
    ]
  },

  learn: {
    flip: [
      ['Tujuan', '<b>AP biasa:</b> melayani banyak perangkat di sekitarnya.<br><b>P2P wajan:</b> menghubungkan dua titik yang berjauhan.'],
      ['Arah sinyal', '<b>AP:</b> menyebar ke segala arah (omnidirectional).<br><b>P2P:</b> terfokus satu arah (directional).'],
      ['Jumlah perangkat', '<b>AP:</b> banyak.<br><b>P2P:</b> dua titik, satu pemancar satu penerima.'],
      ['Jangkauan', '<b>AP:</b> pendek (puluhan meter di dalam ruangan).<br><b>P2P:</b> lebih jauh ke satu arah, kalau berhadapan dan tidak terhalang.'],
      ['Pemasangan', '<b>AP:</b> bebas, asal dekat pengguna.<br><b>P2P:</b> harus saling berhadapan dan diarahkan tepat.'],
      ['Contoh', '<b>AP:</b> WiFi kelas dan rumah.<br><b>P2P:</b> penghubung dua gedung tanpa kabel.']
    ],
    safety: [
      ['Alat potong', 'Cutter dan gergaji dipakai menjauhi tubuh, jangan diacungkan, simpan habis dipakai. Rapikan tepi foil.'],
      ['Petir & hujan', 'Wajan dan alat itu logam. Stop praktik luar ruangan kalau hujan atau ada petir.'],
      ['Kabel listrik', 'Jangan angkat atau arahkan wajan dan pipa ke kabel listrik di atas kepala.'],
      ['Panas', 'Pakai topi, bawa minum, istirahat di tempat teduh. Jauhkan laptop dari matahari langsung.'],
      ['Kabel & laptop', 'Jangan tarik kabel USB extension, rapikan biar tidak tersandung, laptop di permukaan stabil.'],
      ['Beres-beres', 'Kumpulkan sisa potongan pipa dan foil, bersihkan area, kembalikan alat.']
    ],
    factors: [
      ['Line of Sight', 'Gelombang 2,4 GHz melemah lewat tembok, pohon rimbun, kaca, pagar logam, atau tubuh manusia.', 'Pilih lokasi lapang, jangan berdiri di antara dua wajan.'],
      ['Arah wajan', 'Berkas sinyal sempit; meleset sedikit, sinyal turun drastis.', 'Bibir wajan saling berhadapan, sejajar tinggi, setel pelan-pelan.'],
      ['Posisi titik fokus', 'Adapter tidak tepat di titik fokus mengurangi penguatan.', 'Ukur F teliti; geser ±1–2 cm sambil lihat Signal.'],
      ['Polarisasi', 'Orientasi adapter beda 90° bikin sinyal melemah.', 'Tandai arah adapter dan samakan di dua sisi.'],
      ['Kualitas foil', 'Foil robek atau tidak rapat bikin sinyal bocor.', 'Rekatkan rapat, halus, tanpa gelembung dan robekan.'],
      ['Kabel USB extension', 'Kepanjangan atau jelek bikin adapter kurang daya dan sering putus.', 'Maks 5 m, tanpa sambungan berantai.'],
      ['Interferensi', 'Jaringan lain di channel sama, microwave, Bluetooth.', 'Catat channel; ukur bergantian kalau perlu.'],
      ['WiFi bawaan laptop', 'Kalau masih aktif, laptop bisa tersambung lewat WiFi bawaan, hasil uji tidak menggambarkan wajan.', 'Nonaktifkan di dua laptop.']
    ],
    spots: [
      [80, 118, 'Wajan (reflektor)', 'Wajan logam cekung itu <b>reflektor pasif</b>: tidak memancar dan tidak berdaya, cuma memantulkan gelombang ke satu titik.'],
      [244, 113, 'Titik fokus & USB WiFi adapter', 'Pantulan dari seluruh permukaan wajan bertemu di <b>titik fokus</b>. Bagian antena adapter harus tepat di sini.'],
      [244, 150, 'Pipa berlapis foil', 'Pipa paralon dilapisi aluminium foil rapat supaya jadi tabung pengarah sinyal. Foil robek = sinyal bocor.'],
      [210, 80, 'Doff / tutup pipa', 'Dudukan dan pelindung adapter di ujung pipa.'],
      [330, 200, 'Kabel USB extension', 'Menyambung adapter ke laptop. Maks 5 m tanpa sambungan berantai.'],
      [150, 40, 'Sinyal datang sejajar', 'Gelombang dari antena seberang datang sejajar, kena wajan, lalu dipantulkan ke titik fokus. Makanya dua wajan harus berhadapan (line of sight).']
    ]
  }
}
