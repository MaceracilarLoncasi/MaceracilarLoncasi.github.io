(() => {
  const arac = document.querySelector('#yy-arac');
  if (!arac) return;
  const eleman = ad => arac.querySelector('#yy-' + ad);
  const form = eleman('form');
  const tuval = eleman('tuval');
  const ctx = tuval.getContext('2d');
  const [genislik, yukseklik] = [tuval.width, tuval.height];
  const turler = {
    koy: { ad: 'Köy', nufus: [45, 420], sutun: 4, satir: 3, genislik: 355, yukseklik: 265, bina: 3 },
    kasaba: { ad: 'Kasaba', nufus: [520, 4900], sutun: 6, satir: 5, genislik: 475, yukseklik: 390, bina: 4 },
    sehir: { ad: 'Şehir', nufus: [5800, 38000], sutun: 10, satir: 7, genislik: 530, yukseklik: 475, bina: 4 }
  };
  const cografyalar = {
    nehir: { ad: 'Nehir kıyısı', gecim: 'değirmenler ve nehir ticareti', yer: 'İskele', etkinlik: 'Her sabah pazara yük taşıyan kayıklar buraya yanaşır.' },
    kiyi: { ad: 'Deniz kıyısı', gecim: 'balıkçılık ve kıyı ticareti', yer: 'Balıkçı İskelesi', etkinlik: 'Balıkçılar burada ağ onarır ve yaklaşan gemileri kayda geçirir.' },
    orman: { ad: 'Orman', gecim: 'ormancılık ve otacılık', yer: 'Ormancı Kulübesi', etkinlik: 'İz sürücüler burada buluşur ve açık patikaları levhaya yazar.' },
    ova: { ad: 'Ova', gecim: 'tahıl tarımı ve hayvancılık', yer: 'Tahıl Ambarı', etkinlik: 'Çevre çiftliklerin ürünleri burada tartılır ve paylaştırılır.' }
  };
  const ilkAdlar = ['Ay', 'Boz', 'Çınar', 'Demir', 'Gümüş', 'Kara', 'Kızıl', 'Kurt', 'Kuzgun', 'Rüzgar', 'Saz', 'Sis', 'Turna', 'Yel'];
  const sonAdlar = ['bağ', 'bel', 'bent', 'burun', 'diken', 'gedik', 'hisar', 'ışık', 'kaynak', 'kent', 'kuyu', 'ova', 'tepe', 'yurt'];
  const lakaplar = ['Ak Fener', 'Bakır Çan', 'Çatlak Kupa', 'Gece Nöbeti', 'Kör Karga', 'Üç Kandil', 'Yaban Gülü'];
  const kisiler = ['Ada', 'Alaz', 'Arven', 'Baran', 'Defne', 'Ekin', 'Işıl', 'Mira', 'Narin', 'Sera', 'Tuna', 'Yaman'];
  const ayrintilar = [
    'Yabancılara iş vermeden önce nereden geldiklerini sorar.',
    'Gelen herkesin adını küçük bir deftere kaydeder.',
    'Son günlerde yerel bir söylentiyi araştırıyor.',
    'Kapanıştan sonra da tanıdıklara kapıyı açar.',
    'Yeni gelenlerle takas yapmayı sever.',
    'Pazar günü yardım edecek birilerini arıyor.'
  ];
  const kancalar = [
    'Pazar açılmadan önce bütün teraziler aynı mühürlü sandığı işaret ediyor. Pazar sorumlusu sandığı açmak için güvenilir tanıklar arıyor.',
    'Hanın kullanılmayan bir odasında, yarın buraya gelecek yolcuların adlarını taşıyan bir konuk defteri bulunuyor.',
    'Yerleşimin sınır taşlarından biri her gece yer değiştiriyor. Hayvanlar yeni sınırı geçmeyi reddediyor.',
    'Tapınağın kapısına bırakılan mektupta, bu akşam çan çalarsa eski bir borcun tahsil edileceği yazıyor.',
    'Yerleşime gelen ulak bir teslimat makbuzu taşıyor. Makbuzda yıllar önce ortadan kaybolan bir sakinin imzası var.',
    'Bir tüccar, pazarın altında duyduğu çekiç seslerini araştıracak birilerini arıyor. Tezgahları boşaltmak için gün batımına kadar vakti var.'
  ];
  const sayi = new Intl.NumberFormat('tr-TR');
  const noktalar = eleman('isaretler');
  const yerListesi = eleman('yerler');
  const harita = eleman('harita');
  const gorunum = { x: genislik / 2, y: yukseklik / 2, yakinlik: 1 };
  const temaslar = new Map();
  const paneller = new Map([
    ['yerler', [eleman('yerler-ac'), eleman('yer-paneli')]],
    ['notlar', [eleman('notlar-ac'), eleman('not-paneli')]],
    ['paylas', [eleman('paylas-ac'), eleman('paylas-paneli')]]
  ]);
  let yerlesim;
  let isaretKonumlari = [];
  let acikPanel;

  function rastgeleUreteci(metin) {
    let durum = 2166136261;
    for (const harf of metin) durum = Math.imul(durum ^ harf.codePointAt(0), 16777619);
    return () => {
      durum |= 0;
      durum = (durum + 0x6d2b79f5) | 0;
      let sonuc = Math.imul(durum ^ (durum >>> 15), 1 | durum);
      sonuc ^= sonuc + Math.imul(sonuc ^ (sonuc >>> 7), 61 | sonuc);
      return ((sonuc ^ (sonuc >>> 14)) >>> 0) / 4294967296;
    };
  }

  function uret(tur, cografya, kod) {
    const ayar = turler[tur];
    const bolge = cografyalar[cografya];
    const rng = rastgeleUreteci(JSON.stringify([tur, cografya, kod]));
    const sec = liste => liste[Math.floor(rng() * liste.length)];
    const ad = sec(ilkAdlar) + sec(sonAdlar);
    const [alt, ust] = ayar.nufus;
    const nufus = Math.round((alt + rng() * (ust - alt)) / 5) * 5;
    const yonetim = { koy: 'Köy İhtiyar Heyeti', kasaba: 'Kasaba Meclisi', sehir: 'Şehir Meclisi' }[tur];
    const merkez = ayar.sutun / 2;
    const orta = Math.floor(ayar.satir / 2);
    const donus = (rng() - 0.5) * 0.34;
    const faz = rng() * Math.PI * 2;
    const merkezX = cografya === 'nehir' || cografya === 'kiyi' ? 586 : 485;
    const hucreX = ayar.genislik / ayar.sutun;
    const hucreY = ayar.yukseklik / ayar.satir;
    const komsuKisiler = [...kisiler];
    const yer = (ad, gorev, tarif, u, v) => ({
      ad, gorev, tarif, u, v,
      sorumlu: komsuKisiler.splice(Math.floor(rng() * komsuKisiler.length), 1)[0],
      ayrinti: sec(ayrintilar)
    });
    const yerler = [
      yer(sec(lakaplar) + ' Hanı', 'Hancı', 'Yolcular burada oda tutar ve son gelen kervanın haberlerini dinler.', merkez - 1, orta),
      yer('Pazar Meydanı', 'Pazar sorumlusu', 'Tezgahlar çevre yerleşimlerden gelen ürünlerle dolar.', merkez, orta),
      yer(sec(lakaplar) + ' Tapınağı', 'Tapınak görevlisi', 'Yolcular dilek bırakır, yerleşim halkı önemli günlerde avluda toplanır.', merkez + 1, orta - 1),
      yer(bolge.yer, 'Sorumlu', bolge.etkinlik, 0, orta)
    ];
    if (tur !== 'koy') {
      yerler.push(
        yer('Meclis Binası', 'Meclis yazmanı', 'Açık toplantılar üst katta yapılır. Eski kararlar zemin kattaki arşivde tutulur.', merkez, orta + 1),
        yer('Demirci Avlusu', 'Demirci', 'Ustalar burada çiftlik aletlerini, nal ve el arabalarını onarır.', merkez + 1, orta + 1)
      );
    }
    // Her yol ve bina aynı eğrisel plana oturur. Böylece çizim değişse de işaretler yerinde kalır.
    const konum = (u, v) => {
      const x = (u - merkez) * hucreX;
      const y = (v - ayar.satir / 2) * hucreY;
      return [
        merkezX + x * Math.cos(donus) - y * Math.sin(donus) + 20 * Math.sin(y / 102 + faz),
        341 + x * Math.sin(donus) + y * Math.cos(donus) + 20 * Math.sin(x / 120 + faz)
      ];
    };
    return {
      ad, ayar, bolge, tur, cografya, kod, nufus, yerler, konum, orta, faz,
      tanitim: ad + ' geçimini ' + bolge.gecim + ' ile sağlıyor. Yerleşimi ' + yonetim + ' yönetiyor.',
      kanca: sec(kancalar)
    };
  }

  function ciz(veri) {
    const { ayar, konum, yerler, orta, cografya, faz } = veri;
    const rng = rastgeleUreteci(JSON.stringify(['harita', veri.tur, cografya, veri.kod]));
    const iz = (noktalar, dolgu, kenar, kalinlik = 1) => {
      ctx.beginPath();
      noktalar.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      if (dolgu) {
        ctx.closePath();
        ctx.fillStyle = dolgu;
        ctx.fill();
      }
      if (kenar) {
        ctx.lineWidth = kalinlik;
        ctx.strokeStyle = kenar;
        ctx.stroke();
      }
    };
    const daire = (x, y, r, renk, kenar) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fillStyle = renk;
      ctx.fill();
      if (kenar) {
        ctx.lineWidth = 1;
        ctx.strokeStyle = kenar;
        ctx.stroke();
      }
    };
    const parca = (u, v, w, h) => [
      konum(u, v), konum(u + w, v), konum(u + w, v + h), konum(u, v + h)
    ];
    const yol = (u, v, sonU, sonV) => Array.from({ length: 31 }, (_, i) =>
      konum(u + (sonU - u) * i / 30, v + (sonV - v) * i / 30)
    );
    const suX = y => (cografya === 'kiyi' ? 241 : 214) + 38 * Math.sin(y / 106 + faz) + 18 * Math.cos(y / 181);
    const suKenar = Array.from({ length: 51 }, (_, i) => {
      const y = yukseklik * i / 50;
      return [suX(y), y];
    });
    const suVar = cografya === 'nehir' || cografya === 'kiyi';
    const [iskeleX, iskeleY] = konum(0, orta);
    const tarla = (x, y, w, h, egim) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(egim);
      iz([[0, 0], [w, 0], [w + 7, h], [4, h]], '#d8c798', '#a99a6d');
      for (let i = 8; i < w; i += 8) iz([[i, 4], [i + 4, h - 4]], null, '#b1a16d');
      ctx.restore();
    };

    ctx.fillStyle = '#e9dcba';
    ctx.fillRect(0, 0, genislik, yukseklik);
    for (let i = 0; i < 4500; i++) {
      ctx.fillStyle = rng() < 0.5 ? '#725f3520' : '#fff9e685';
      ctx.fillRect(rng() * genislik, rng() * yukseklik, 1 + rng() * 2, 1);
    }

    if (suVar) {
      const digerKenar = cografya === 'kiyi'
        ? [[0, yukseklik], [0, 0]]
        : suKenar.map(([x, y]) => [x - 82, y]).reverse();
      iz([...suKenar, ...digerKenar], '#93aeaa');
      iz(suKenar, null, '#4d7472', 2);
      if (cografya === 'nehir') iz(digerKenar, null, '#4d7472', 2);
      for (let i = 0; i < 115; i++) {
        const y = rng() * yukseklik;
        const x = suX(y) - 16 - rng() * (cografya === 'kiyi' ? suX(y) - 16 : 55);
        const w = 3 + rng() * 9;
        iz([[x - w, y], [x, y + 1], [x + 3, y]], null, '#57878580');
      }
    }

    if (cografya !== 'orman') {
      for (let i = 0; i < 11; i++) {
        const x = 78 + rng() * (genislik - 175);
        const y = 45 + rng() * (yukseklik - 130);
        const kentte = Math.abs(x - konum(ayar.sutun / 2, ayar.satir / 2)[0]) < ayar.genislik / 2 + 70 &&
          Math.abs(y - 341) < ayar.yukseklik / 2 + 85;
        if (!kentte && (!suVar || x > suX(y) + 36)) tarla(x - 25, y, 48 + rng() * 32, 22 + rng() * 25, (rng() - 0.5) * 1.05);
      }
    }

    for (let i = 0; i < (cografya === 'orman' ? 450 : 160); i++) {
      const x = 23 + rng() * (genislik - 46);
      const y = 22 + rng() * (yukseklik - 44);
      const kentte = Math.abs(x - konum(ayar.sutun / 2, ayar.satir / 2)[0]) < ayar.genislik / 2 + 52 &&
        Math.abs(y - 341) < ayar.yukseklik / 2 + 48;
      if (kentte || (suVar && x < suX(y) + 8 && (cografya === 'kiyi' || x > suX(y) - 92))) continue;
      if (Math.abs(y - iskeleY) < 30 || (x > 825 && y < 145)) continue;
      const boy = 2 + rng() * 6;
      daire(x + 1.5, y + 3, boy, '#74674644');
      daire(x, y, boy, rng() < 0.5 ? '#919669' : '#a3a578', '#777e55');
    }

    const yollar = [];
    for (let u = -0.5; u <= ayar.sutun; u++) {
      yollar.push(yol(u, -0.5, u, ayar.satir - 0.5));
    }
    for (let v = -0.5; v <= ayar.satir; v++) {
      yollar.push(yol(-0.5, v, ayar.sutun - 0.5, v));
    }
    const suSiniri = suX(iskeleY);
    const giris = [
      [suVar ? suSiniri : 0, iskeleY],
      [iskeleX - 26, iskeleY],
      ...yol(-0.5, orta, ayar.sutun - 0.5, orta),
      [genislik, konum(ayar.sutun - 0.5, orta)[1] - 22]
    ];
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    for (const noktalar of yollar) iz(noktalar, null, '#b19a6d', 8);
    for (const noktalar of yollar) iz(noktalar, null, '#ddcba0', 6);
    iz(giris, null, '#a3885c', 15);
    iz(giris, null, '#efdeb5', 12);
    if (suVar) {
      const karsi = suSiniri - (cografya === 'nehir' ? 86 : 27);
      const kopru = [[karsi, iskeleY], giris[0]];
      if (cografya === 'nehir') iz([[0, iskeleY + 18], kopru[0]], null, '#ad9467', 9);
      iz(kopru, null, '#6c5140', 15);
      iz(kopru, null, '#ab8252', 10);
    }

    const catilar = ['#b27d58', '#97634e', '#bd9771', '#9c7457', '#c3996d'];
    for (let v = 0; v < ayar.satir; v++) {
      for (let u = 0; u < ayar.sutun; u++) {
        const ozel = yerler.find(yer => yer.u === u && yer.v === v);
        const anaYol = v === orta;
        // Ana yol parsellerin ortasından geçer. O sıradaki yapıları yolun iki yanına al.
        if (ozel) {
          const basV = v - (anaYol ? 0.38 : 0.27);
          const h = anaYol ? 0.25 : 0.55;
          iz(parca(u - 0.38, basV - 0.04, 0.76, h + 0.08), '#d3bc8e', '#a2926e');
          if (ozel.ad !== 'Pazar Meydanı') {
            iz(parca(u - 0.29, basV, 0.58, h), '#834c40', '#523e32', 1.5);
            iz([konum(u - 0.28, basV + h / 2), konum(u + 0.28, basV + h / 2)], null, '#e0ad84', 1.3);
          }
          continue;
        }
        if (veri.tur === 'koy' && rng() < 0.16) continue;
        for (let i = 0; i < ayar.bina; i++) {
          if (rng() < 0.14) continue;
          const x = u - 0.37 + i % 2 * 0.40 + rng() * 0.06;
          const y = v - 0.37 + Math.floor(i / 2) * 0.45 + rng() * 0.04;
          const w = 0.18 + rng() * 0.13;
          const h = 0.14 + rng() * 0.09;
          iz(parca(x + 0.026, y + 0.035, w, h), '#62503850');
          iz(parca(x, y, w, h), catilar[Math.floor(rng() * catilar.length)], '#5e5140');
          iz([konum(x + 0.02, y + h / 2), konum(x + w - 0.02, y + h / 2)], null, '#654a3e');
        }
      }
    }

    if (veri.tur === 'sehir') {
      const sol = -0.57;
      const sag = ayar.sutun - 0.43;
      const ust = -0.57;
      const alt = ayar.satir - 0.43;
      const surlar = [
        yol(sol, ust, sag, ust), yol(sol, alt, sag, alt),
        yol(sol, ust, sol, orta - 0.21), yol(sol, orta + 0.21, sol, alt),
        yol(sag, ust, sag, orta - 0.21), yol(sag, orta + 0.21, sag, alt)
      ];
      for (const sur of surlar) {
        iz(sur, null, '#6a5a48', 8);
        iz(sur, null, '#b1a386', 4);
        daire(...sur[0], 7.5, '#a79676', '#695844');
      }
      daire(...konum(sag, alt), 7.5, '#a79676', '#695844');
    }

    ctx.strokeStyle = '#897757';
    ctx.lineWidth = 1;
    ctx.strokeRect(13.5, 13.5, genislik - 27, yukseklik - 27);
    const kuzeyX = 890;
    const kuzeyY = 92;
    daire(kuzeyX, kuzeyY, 23, '#ebdfbb', '#887553');
    iz([[kuzeyX, kuzeyY - 19], [kuzeyX - 7, kuzeyY + 10], [kuzeyX, kuzeyY + 4], [kuzeyX + 7, kuzeyY + 10]], '#665239');
    ctx.fillStyle = '#4b3c2b';
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px Georgia';
    ctx.fillText('K', kuzeyX, kuzeyY - 31);
  }

  function panelGoster(ad, odak = false) {
    const onceki = acikPanel;
    acikPanel = ad;
    for (const [anahtar, [dugme, panel]] of paneller) {
      const acik = anahtar === ad;
      panel.hidden = !acik;
      dugme.setAttribute('aria-expanded', String(acik));
    }
    if (odak && ad === 'yerler') eleman('ara').focus();
    else if (odak && !ad && onceki) paneller.get(onceki)[0].focus();
  }

  function yerleriFiltrele() {
    const aranan = eleman('ara').value.trim().toLocaleLowerCase('tr-TR');
    let eslesme = false;
    for (const dugme of yerListesi.children) {
      dugme.hidden = !dugme.textContent.toLocaleLowerCase('tr-TR').includes(aranan);
      if (!dugme.hidden) eslesme = true;
    }
    eleman('bulunamadi').hidden = eslesme;
  }

  function olcek() {
    const { clientWidth: w, clientHeight: h } = harita;
    const tumu = Math.min(w / genislik, h / yukseklik);
    const ilkGorunum = Math.max(tumu, Math.min(w / 770, h / 610));
    return ilkGorunum * gorunum.yakinlik;
  }

  function haritayiGuncelle() {
    if (eleman('sonuc').hidden) return;
    const oran = olcek();
    const { clientWidth: w, clientHeight: h } = harita;
    // Merkezin harita sınırlarına yaklaşmasına izin ver, boş zeminde kaybolmasını önle.
    gorunum.x = Math.max(0, Math.min(genislik, gorunum.x));
    gorunum.y = Math.max(0, Math.min(yukseklik, gorunum.y));
    const sol = w / 2 - gorunum.x * oran;
    const ust = h / 2 - gorunum.y * oran;
    tuval.style.transform = `translate(${sol}px, ${ust}px) scale(${oran})`;
    isaretKonumlari.forEach(([x, y], i) => {
      const dugme = noktalar.children[i];
      const ekranX = sol + x * oran;
      const ekranY = ust + y * oran;
      dugme.style.left = ekranX + 'px';
      dugme.style.top = ekranY + 'px';
      dugme.tabIndex = ekranX >= 0 && ekranX <= w && ekranY >= 0 && ekranY <= h ? 0 : -1;
    });
  }

  function kaydir(x, y) {
    const oran = olcek();
    gorunum.x -= x / oran;
    gorunum.y -= y / oran;
    haritayiGuncelle();
  }

  function yakinlastir(katsayi, x = harita.clientWidth / 2, y = harita.clientHeight / 2) {
    const once = olcek();
    gorunum.yakinlik = Math.max(0.65, Math.min(5, gorunum.yakinlik * katsayi));
    const sonra = olcek();
    gorunum.x += (x - harita.clientWidth / 2) * (1 / once - 1 / sonra);
    gorunum.y += (y - harita.clientHeight / 2) * (1 / once - 1 / sonra);
    haritayiGuncelle();
  }

  function haritayiOrtala(tam) {
    gorunum.x = genislik / 2;
    gorunum.y = yukseklik / 2;
    gorunum.yakinlik = 1;
    if (tam) {
      const sigdir = Math.min(harita.clientWidth / genislik, harita.clientHeight / yukseklik);
      gorunum.yakinlik = sigdir / olcek();
    }
    haritayiGuncelle();
  }

  for (const [ad, [dugme, panel]] of paneller) {
    dugme.addEventListener('click', () => panelGoster(acikPanel === ad ? null : ad, true));
    panel.querySelector('[data-kapat]').addEventListener('click', () => panelGoster(null, true));
  }
  eleman('ara').addEventListener('input', yerleriFiltrele);
  eleman('sonuc').addEventListener('keydown', olay => {
    if (olay.key === 'Escape' && acikPanel) panelGoster(null, true);
  });
  eleman('yakinlastir').addEventListener('click', () => yakinlastir(1.25));
  eleman('uzaklastir').addEventListener('click', () => yakinlastir(0.8));
  eleman('sigdir').addEventListener('click', () => haritayiOrtala(true));

  harita.addEventListener('keydown', olay => {
    if (olay.target !== harita) return;
    const hareketler = { ArrowUp: [0, 45], ArrowDown: [0, -45], ArrowLeft: [45, 0], ArrowRight: [-45, 0] };
    const hareket = hareketler[olay.key];
    if (hareket) kaydir(...hareket);
    else if (olay.key === '+' || olay.key === '=') yakinlastir(1.25);
    else if (olay.key === '-') yakinlastir(0.8);
    else if (olay.key === 'Home') haritayiOrtala(true);
    else return;
    olay.preventDefault();
  });

  harita.addEventListener('wheel', olay => {
    olay.preventDefault();
    const sinir = harita.getBoundingClientRect();
    yakinlastir(olay.deltaY < 0 ? 1.12 : 1 / 1.12, olay.clientX - sinir.left, olay.clientY - sinir.top);
  }, { passive: false });

  harita.addEventListener('pointerdown', olay => {
    if (olay.button !== 0 || olay.target.closest('button') || temaslar.size >= 2) return;
    temaslar.set(olay.pointerId, [olay.clientX, olay.clientY]);
    harita.setPointerCapture(olay.pointerId);
    harita.dataset.surukleniyor = '';
  });

  harita.addEventListener('pointermove', olay => {
    const onceki = temaslar.get(olay.pointerId);
    if (!onceki) return;
    const diger = [...temaslar].find(([id]) => id !== olay.pointerId)?.[1];
    const yeni = [olay.clientX, olay.clientY];
    temaslar.set(olay.pointerId, yeni);
    const [dx, dy] = [yeni[0] - onceki[0], yeni[1] - onceki[1]];
    if (!diger) {
      kaydir(dx, dy);
      return;
    }
    const uzaklik = Math.hypot(onceki[0] - diger[0], onceki[1] - diger[1]);
    const yeniUzaklik = Math.hypot(yeni[0] - diger[0], yeni[1] - diger[1]);
    const sinir = harita.getBoundingClientRect();
    kaydir(dx / 2, dy / 2);
    if (uzaklik > 0) yakinlastir(yeniUzaklik / uzaklik, (yeni[0] + diger[0]) / 2 - sinir.left, (yeni[1] + diger[1]) / 2 - sinir.top);
  });

  for (const ad of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    harita.addEventListener(ad, olay => {
      temaslar.delete(olay.pointerId);
      if (!temaslar.size) delete harita.dataset.surukleniyor;
    });
  }
  new ResizeObserver(haritayiGuncelle).observe(harita);

  function dugme(metin, i, haritada = false) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = metin;
    btn.setAttribute('aria-controls', 'yy-mekan');
    btn.addEventListener('click', () => {
      sec(i);
      if (haritada) {
        panelGoster('yerler');
      } else {
        [gorunum.x, gorunum.y] = isaretKonumlari[i];
        haritayiGuncelle();
      }
    });
    return btn;
  }

  function sec(i) {
    const mekan = yerlesim.yerler[i];
    const alan = eleman('mekan');
    const baslik = document.createElement('h3');
    const tarif = document.createElement('p');
    const kisi = document.createElement('p');
    baslik.textContent = mekan.ad;
    tarif.textContent = mekan.tarif;
    kisi.textContent = mekan.gorev + ' · ' + mekan.sorumlu + '. ' + mekan.ayrinti;
    alan.replaceChildren(baslik, tarif, kisi);
    for (const liste of [noktalar, yerListesi]) {
      Array.from(liste.children).forEach((btn, k) => btn.setAttribute('aria-pressed', String(k === i)));
    }
  }

  function goster() {
    const { tur, cografya, kod } = form.elements;
    kod.value = kod.value.trim() || yeniKod();
    yerlesim = uret(tur.value, cografya.value, kod.value);
    const veri = yerlesim;
    const adres = new URL(location.href);
    for (const anahtar of ['tur', 'cografya', 'kod']) adres.searchParams.set(anahtar, veri[anahtar]);
    if (adres.href !== location.href) history.replaceState(null, '', adres);

    ciz(veri);
    tuval.setAttribute('aria-label', veri.ad + ' yerleşim haritası');
    eleman('ad').textContent = veri.ad;
    eleman('ozet').textContent = [veri.ayar.ad, veri.bolge.ad, sayi.format(veri.nufus) + ' kişi'].join(' · ');
    eleman('tanitim').textContent = veri.tanitim;
    eleman('kanca').textContent = veri.kanca;
    noktalar.replaceChildren();
    yerListesi.replaceChildren();
    isaretKonumlari = veri.yerler.map((mekan, i) =>
      veri.konum(mekan.u, mekan.v - (mekan.v === veri.orta && i !== 1 ? 0.28 : 0))
    );
    for (const [i, mekan] of veri.yerler.entries()) {
      const isaret = dugme(i + 1, i, true);
      isaret.setAttribute('aria-label', mekan.ad);
      isaret.title = mekan.ad;
      noktalar.append(isaret);
      yerListesi.append(dugme((i + 1) + ' · ' + mekan.ad, i));
    }
    eleman('ara').value = '';
    yerleriFiltrele();
    sec(0);
    eleman('sonuc').hidden = false;
    haritayiOrtala(false);
    eleman('durum').textContent = veri.ad + ' üretildi.';
  }

  function yeniKod() {
    return Math.floor(Math.random() * 36 ** 7).toString(36).padStart(7, '0');
  }

  function indir(dosya, ad, uzanti) {
    if (!dosya) {
      eleman('durum').textContent = 'Dosya oluşturulamadı.';
      return;
    }
    const baglanti = document.createElement('a');
    const adres = URL.createObjectURL(dosya);
    baglanti.href = adres;
    baglanti.download = ad.toLocaleLowerCase('tr-TR') + uzanti;
    baglanti.click();
    setTimeout(() => URL.revokeObjectURL(adres), 1000);
  }

  form.addEventListener('submit', olay => {
    olay.preventDefault();
    goster();
  });
  eleman('yeni').addEventListener('click', () => {
    form.elements.kod.value = yeniKod();
    goster();
  });
  eleman('isaretleri-goster').addEventListener('change', olay => {
    noktalar.hidden = !olay.target.checked;
  });
  eleman('png').addEventListener('click', () => {
    const { ad } = yerlesim;
    tuval.toBlob(dosya => indir(dosya, ad, '.png'));
  });
  eleman('not-indir').addEventListener('click', () => {
    const veri = yerlesim;
    const yerNotlari = veri.yerler.map((yer, i) =>
      (i + 1) + '. ' + yer.ad + '\n' + yer.tarif + '\n' + yer.gorev + ' · ' + yer.sorumlu + '. ' + yer.ayrinti
    );
    const not = [veri.ad, eleman('ozet').textContent, veri.tanitim, 'Üretim kodu: ' + veri.kod,
      ...yerNotlari, 'Macera Kancası\n' + veri.kanca].join('\n\n');
    indir(new Blob([not], { type: 'text/plain;charset=utf-8' }), veri.ad, '.txt');
  });
  eleman('baglantiyi-kopyala').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      eleman('durum').textContent = 'Yerleşim bağlantısı kopyalandı.';
    } catch {
      eleman('durum').textContent = 'Bağlantıyı tarayıcının adres çubuğundan kopyalayabilirsin.';
    }
  });

  const parametreler = new URLSearchParams(location.search);
  for (const [anahtar, sozluk] of [['tur', turler], ['cografya', cografyalar]]) {
    const deger = parametreler.get(anahtar);
    if (Object.hasOwn(sozluk, deger)) form.elements[anahtar].value = deger;
  }
  form.elements.kod.value = (parametreler.get('kod') ?? '').slice(0, 64);
  goster();
})();
