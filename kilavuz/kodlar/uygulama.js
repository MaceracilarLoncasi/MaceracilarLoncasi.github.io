// Modül baslangic
CATEGORIES.splice(9, 0, ['buyulu-esyalar','Büyülü Eşyalar','magicItem']);
ENTRIES.push(...BUYULU_ESYALAR);

// Modül ortak/bildirim
// Ortak, geçici bildirimler. Form doğrulama mesajları kendi alanlarında kalır.
(() => {
  if (typeof document==='undefined'||typeof document.createElement!=='function'||!document.body?.append||typeof window==='undefined') return;
  const turler = {
    basari: ['Başarılı', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM7 12l3 3 7-7'],
    hata: ['Hata', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 7v6m0 4h.01'],
    bilgi: ['Bilgi', 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 11v6m0-10h.01']
  };
  const root = document.createElement('div');
  root.className = 'lonca-bildirimler';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'Bildirimler');
  const live = {};
  for (const [key, role] of [['normal','status'],['hata','alert']]) {
    const e = document.createElement('div');
    e.className = 'lonca-bildirim-duyuru';
    e.setAttribute('role', role);
    e.setAttribute('aria-atomic', 'true');
    root.append(e); live[key] = e;
  }
  document.body.append(root);
  const kayitlar = [];
  function simge(d) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24'); svg.setAttribute('aria-hidden','true');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d); path.setAttribute('fill','none'); path.setAttribute('stroke','currentColor');
    path.setAttribute('stroke-width','1.8'); path.setAttribute('stroke-linecap','round'); path.setAttribute('stroke-linejoin','round');
    svg.append(path); return svg;
  }
  function bildir(metin, tur = 'bilgi') {
    const yazi = String(metin ?? '').trim();
    if (!yazi) return;
    if (!Object.prototype.hasOwnProperty.call(turler,tur)) tur='bilgi';
    const tekrar = kayitlar.find(k=>k.yazi===yazi && k.tur===tur);
    if(tekrar){tekrar.yenile();return tekrar.kapat;}
    const e=document.createElement('div');
    e.className='lonca-bildirim';e.dataset.tur=tur;
    const message=document.createElement('span');message.textContent=yazi;
    const close=document.createElement('button');close.type='button';
    close.className='lonca-bildirim-kapat';close.setAttribute('aria-label','Bildirimi kapat: '+yazi);
    close.append(simge('M6 6l12 12M18 6 6 18'));
    e.append(simge(turler[tur][1]),message,close);
    const hedef=live[tur==='hata'?'hata':'normal'];
    hedef.textContent=turler[tur][0]+': '+yazi;
    let timer, started=0, remaining=4000, hover=false, focus=false, closed=false;
    const kayit={yazi,tur,kapat,yenile};
    function pause(){if(timer!==undefined){clearTimeout(timer);timer=undefined;remaining=Math.max(0,remaining-(Date.now()-started));}}
    function resume(){if(closed||hover||focus||timer!==undefined)return;started=Date.now();timer=setTimeout(kapat,remaining);}
    function yenile(){pause();remaining=4000;resume();}
    function kapat(){
      if(closed)return;closed=true;pause();
      kayitlar.splice(kayitlar.indexOf(kayit),1);
      e.classList.add('lonca-bildirim-cikiyor');
      e.addEventListener('transitionend',()=>e.remove(),{once:true});
      setTimeout(()=>e.remove(),220);
    }
    close.addEventListener('click',kapat);
    e.addEventListener('mouseenter',()=>{hover=true;pause();});
    e.addEventListener('mouseleave',()=>{hover=false;resume();});
    e.addEventListener('focusin',()=>{focus=true;pause();});
    e.addEventListener('focusout',ev=>{if(!e.contains(ev.relatedTarget)){focus=false;resume();}});
    // Aynı anda en çok üç mesaj; eski mesajları taşırmadan kapat.
    if(kayitlar.length>=3)kayitlar[0].kapat();
    kayitlar.push(kayit); root.append(e); resume();
    return kapat;
  }
  window.LoncaBildirim = Object.freeze({
    goster: bildir,
    basari: metin=>bildir(metin,'basari'),
    hata: metin=>bildir(metin,'hata'),
    bilgi: metin=>bildir(metin,'bilgi')
  });
})();

// Modül filtreler/buyulu-esyalar
const magicFilters = [
  ['type', 'Kategori', ['Asa', 'Çubuk', 'Değnek', 'Harikulade Eşya', 'İksir', 'Parşömen', 'Silah', 'Yüzük', 'Zırh']],
  ['attunement', 'Uyumlanma', ['Evet', 'Hayır']],
  ['rarity', 'Nadirlik', ['Sıradan', 'Sıra Dışı', 'Nadir', 'Çok Nadir', 'Efsanevi', 'Eser', 'Değişken']],
  ['charges', 'Yük Durumu', ['Var', 'Yok']]
];
function magicItemClasses(item, classes) {
  const requirement = item.subtype.toLocaleLowerCase('tr').match(/\(([^()]*uyumlan[^()]*)\)$/u)?.[1] ?? '';
  const words = requirement.match(/\p{L}+/gu) ?? [];
  const named = classes.filter(({ name }) => {
    const term = name.toLocaleLowerCase('tr');
    return words.some(word => word === term || (word.startsWith(term) && /^n?[ıiuü]n$/u.test(word.slice(term.length))));
  });
  if (named.length) return named;
  if (/büyü (?:kullanıcısı|yapabilen)/u.test(requirement)) {
    return classes.filter(entry => entry.features.some(feature => ['Büyü Yapma', 'Pakt Büyüsü'].includes(feature.name)));
  }
  return [];
}

function esyalariSuz(items, form, itemClasses) {
    const query = aramaSorgusu(form.querySelector('input').value);
    const selectedClass = form.elements.characterClass.value;
    const etkin = magicFilters.map(([key]) => [key, form.elements[key].value])
      .filter(([, deger]) => deger);
    return items.filter(item => adUyuyor(item, query) &&
      (!selectedClass || itemClasses.get(item).includes(selectedClass)) &&
      etkin.every(([key, deger]) => item[key] === deger));
}
function esyaFiltreleriniUyarla(hedef, form, itemClasses) {
      const arama = form.querySelector('input');
      if (!adUyuyor(hedef, aramaSorgusu(arama.value))) arama.value = '';
      const sinif = form.elements.characterClass;
      if (sinif.value && !itemClasses.get(hedef).includes(sinif.value)) sinif.value = '';
      for (const [key] of magicFilters) {
        const alan = form.elements[key];
        if (alan.value && hedef[key] !== alan.value) alan.value = '';
      }
}

// Modül baglantilar/esya-metni
const unlinkedMagicTerms = new Set(['macera-ekipmani-degnek', 'alet-zar', 'macera-ekipmani-cubbe', 'koni']);
function magicItemBody(html) {
  const seen = new Set();
  return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g, (anchor, attrs, label, index) => {
    const target = attrs.match(/data-term="([^"]+)"/)?.[1] ?? attrs.match(/href="([^"]+)"/)?.[1];
    if (!target) return anchor;
    if ((unlinkedMagicTerms.has(target) || seen.has(target)) && !linkProtected(html, index, /<\/?(?:h[1-6]|th|caption)\b[^>]*>/gi)) return label;
    seen.add(target);
    return anchor;
  });
}

// Modül ortak/secim
// Kayıtlar sayfa açıkken değişmez. Genel arama ve katalog aynı adı kullanır.
const aramaAdlari = new WeakMap();
function aramaAdi(kayit) {
  if (!aramaAdlari.has(kayit)) aramaAdlari.set(kayit, norm(kayit.name));
  return aramaAdlari.get(kayit);
}
function aramaSorgusu(metin) {
  return norm(String(metin || '').trim()).replace(/\s+/g, ' ');
}
function adUyuyor(kayit, sorgu) {
  if (!sorgu) return true;
  const ad = aramaAdi(kayit);
  return sorgu.trim().split(/\s+/).every(kelime => ad.includes(kelime));
}
function katalogAdresFiltreleri(kategori) {
  return kategori === 'buyu' ? ['sinif','seviye','kategori'] : kategori === 'marifet' ? ['tur','kategori'] : ['kategori'];
}
function katalogAdresFiltreleriniTemizle(kategori) {
  if (!location.search || typeof history === 'undefined' || !history.replaceState) return;
  const params = new URLSearchParams(location.search);
  let degisti = false;
  for (const k of katalogAdresFiltreleri(kategori)) if (params.has(k)) { params.delete(k); degisti = true; }
  if (degisti) history.replaceState(history.state,'',location.pathname+(params.size?'?'+params.toString():'')+location.hash);
}
// Aynı sekmedeki kataloglar birbirinden bağımsız filtre hatırası taşır.
// Adresle verilen filtreler kayıtlı seçimlere göre önceliklidir.
function katalogFiltreHafizasi(kategori, kok) {
  if (!kok?.querySelectorAll || typeof sessionStorage === 'undefined') return () => {};
  const alanlar = Array.from(kok.querySelectorAll('input[type="search"], input[type="number"], select'));
  const anahtar = 'kilavuz-filtre-v1:' + kategori;
  const alanAdi = (el) => el.id || el.name || 'arama';
  if (!katalogAdresFiltreleri(kategori).some(k => new URLSearchParams(location.search).has(k))) {
    try {
      const veri = JSON.parse(sessionStorage.getItem(anahtar) || '{}') || {};
      for (const el of alanlar) {
        const deger = veri[alanAdi(el)];
        if (typeof deger !== 'string') continue;
        if (el.tagName === 'SELECT' && !Array.from(el.options).some(o => o.value === deger)) continue;
        if (el.type === 'number' && deger && (!Number.isFinite(Number(deger)) || (el.min !== '' && Number(deger) < Number(el.min)))) continue;
        el.value = deger;
      }
    } catch {}
  }
  return () => {
    try {
      const veri = Object.fromEntries(alanlar.filter(el => el.value !== '').map(el => [alanAdi(el), el.value]));
      if (Object.keys(veri).length) sessionStorage.setItem(anahtar, JSON.stringify(veri));
      else sessionStorage.removeItem(anahtar);
    } catch {}
  };
}
function seciliKayit(liste, anahtar) {
  return liste.find(kayit => kayit.slug === anahtar) || liste[0];
}
function normalTiklama(olay) {
  return olay.button === 0 && !olay.ctrlKey && !olay.metaKey && !olay.shiftKey && !olay.altKey;
}

// Eski #adreslerini yeni kayıt adreslerine taşı. #main gibi sayfa içi hedefleri koru.
function katalogAdresi(kayitlar, eskiAdlar = new Map()) {
  const hash = location.hash.slice(1);
  const eski = eskiAdlar.get(hash) ?? hash;
  const kayit = hash && kayitlar.find(e => e.slug === eski);
  if (kayit) {
    if (typeof history !== 'undefined' && location.pathname) {
      history.replaceState(null, '', kayit.url + (location.search || ''));
    }
    return kayit.slug;
  }
  return kayitlar.find(e => e.url === location.pathname)?.slug || '';
}
function katalogSec(kayitlar, slug, goster) {
  const hedef = kayitlar.find(e => e.slug === slug);
  if (!hedef) return;
  if (hedef.url !== location.pathname) history.pushState(null, '', hedef.url + location.search);
  goster();
}

// Menüyü kendi içinde kaydır; ana içeriğin konumunu değiştirme.
function gezinmeSatiriniGoster(menu, satir) {
  if (!menu?.getBoundingClientRect || !satir?.getBoundingClientRect || !menu.scrollTo) return;
  const m = menu.getBoundingClientRect(), r = satir.getBoundingClientRect();
  if (r.top < m.top || r.bottom > m.bottom) {
    const fark = r.top < m.top ? r.top - m.top : r.bottom - m.bottom;
    menu.scrollTo({top: menu.scrollTop + fark, behavior: 'instant'});
  }
}
function gezinmeBolumu(bolumler, okumaCizgisi, ekranSonu, sayfaSonu) {
  if (!bolumler.length) return null;
  const son = bolumler[bolumler.length - 1];
  if (sayfaSonu && son.getBoundingClientRect().top < ekranSonu) return son;
  let etkin = null;
  for (const bolum of bolumler) {
    if (bolum.getBoundingClientRect().top <= okumaCizgisi + 2) etkin = bolum;
    else break;
  }
  return etkin;
}
function gezinmeHash(hash) {
  try { return decodeURIComponent(hash.replace(/^#/, '')); } catch { return ''; }
}
// Her katalog kendi düğmelerini saklar. Seçim değişince yalnızca iki satıra dokun.
function katalogListesi(liste, satir, bos) {
  const dugmeler = new Map();
  let onceki = null, etkin = null;
  function isaretle(dugme, durum) {
    if (!dugme) return;
    dugme.classList.toggle('active', durum);
    dugme.setAttribute('aria-pressed', String(durum));
  }
  return (kayitlar, secili) => {
    if (!liste.replaceChildren) {
      liste.innerHTML = kayitlar.map(k => satir(k, secili)).join('') || bos;
      return;
    }
    const ilkGosterim = !onceki;
    let listeDegisti = false;
    if (!onceki && liste.children.length) {
      const satirlar = Array.from(liste.children);
      const mevcut = new Map(satirlar.map(el=>[el.dataset.slug || el.dataset.id,el]));
      for (const k of kayitlar) if (mevcut.has(k.slug)) dugmeler.set(k,mevcut.get(k.slug));
      if (satirlar.length === kayitlar.length && kayitlar.every((k,i)=>dugmeler.get(k)===satirlar[i])) onceki=kayitlar;
      etkin=kayitlar.find(k=>dugmeler.get(k)?.classList.contains('active'));
    }
    if (!onceki || onceki.length !== kayitlar.length || kayitlar.some((k,i) => k !== onceki[i])) {
      const eksik = kayitlar.filter(k => !dugmeler.has(k));
      if (eksik.length) {
        const kalip = document.createElement('template');
        kalip.innerHTML = eksik.map(k => satir(k, null)).join('');
        Array.from(kalip.content.children).forEach((el,i) => dugmeler.set(eksik[i], el));
      }
      if (kayitlar.length) liste.replaceChildren(...kayitlar.map(k => dugmeler.get(k)));
      else liste.innerHTML = bos;
      onceki = kayitlar;
      listeDegisti = true;
    }
    const secimDegisti = etkin !== secili;
    if (secimDegisti) {
      isaretle(dugmeler.get(etkin), false);
      isaretle(dugmeler.get(secili), true);
      etkin = secili;
    }
    if (ilkGosterim || listeDegisti || secimDegisti) gezinmeSatiriniGoster(liste, dugmeler.get(secili));
  };
}

// Modül sayfalar/buyulu-esyalar
function magicCatalog() {
  const title = 'Büyülü Eşyalar';

  const items = kategoriOku('buyulu-esyalar');
  const classes = kategoriOku('sinif');
  const itemClasses = new Map(items.map(item => [item, magicItemClasses(item, classes).map(entry => entry.name)]));
  const filterOptions = [...magicFilters, ['characterClass', 'Sınıf', classes.map(entry => entry.name)]];
  const filters = filterOptions.map(([key, label, options]) =>
    `<label>${label}<select name="${key}"><option value="">Hepsi</option>${options.map(option => '<option>' + option + '</option>').join('')}</select></label>`
  ).join('');
  if(!main.firstElementChild) main.innerHTML = crumb(title) + `<h1>${title}</h1><div class="workspace"><section class="listbox"><form class="filters magic-filters"><input type="search" placeholder="Ara" aria-label="Eşya adında ara"><div class="filter-row">${filters}</div><button class="magic-reset" type="reset">Sıfırla</button></form><div class="entry-list"></div></section><article class="detail magic-detail"></article></div>`;
  const form = main.querySelector('form');
  const filtreleriSakla = katalogFiltreHafizasi('buyulu-esyalar',form);
  const previousSlugs = new Map([
    ['basbozuk-baltasi', 'basibozuk-baltasi'],
    ['gercek-gorus-kristal-kuresi', 'gercekgoru-kristal-kuresi'],
    ['isilti-migferi-nadir', 'isinlanma-migferi']
  ]);
  function selectedItemSlug() {
    return katalogAdresi(items, previousSlugs);
  }
  let selected = selectedItemSlug();
  const listeyiGoster = katalogListesi($('.entry-list'), (item, current) => `<button type="button" data-slug="${item.slug}" class="entry-button ${item === current ? 'active' : ''}" aria-pressed="${item === current}"><span class="magic-item-name" data-rarity="${esc(item.rarity)}">${esc(item.name)}${item.attunement === 'Evet' ? ' <span class="attunement-mark" aria-label="Uyumlanma gerekir" role="img">U</span>' : ''}</span><small>${item.type} · ${item.rarity}</small></button>`, '<p class="empty">Eşleşen büyülü eşya bulunamadı.</p>');
  const ilk = $('.entry-list').querySelector?.('.active');
  let sonEsya = ilk ? items.find(e=>e.slug===ilk.dataset.slug) : null;
  function render() {
    filtreleriSakla();
    const matches = esyalariSuz(items, form, itemClasses);
    const current = seciliKayit(matches, selected);
    document.title = current && current.slug === selected ? current.name + ' | ' + title : title;
    listeyiGoster(matches, current);
    if (sonEsya === current) return;
    sonEsya = current;
    main.querySelector('article').innerHTML = current ? `<h2 class="magic-item-name" data-rarity="${esc(current.rarity)}">${esc(current.name)}</h2><p class="item-meta"><em>${current.subtype}</em></p>${magicItemBody(current.body)}` : '';
  }
  form.oninput = render;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => requestAnimationFrame(render);
  $('.entry-list').onclick = event => {
    const row = event.target.closest('[data-slug]');
    if (!row || (row.href && !normalTiklama(event))) return;
    event.preventDefault();
    katalogSec(items, row.dataset.slug, esyayaGit);
  };
  // Doğrudan seçimde yalnızca hedefi gizleyen filtreleri kaldır.
  function esyayaGit() {
    selected = selectedItemSlug();
    const hedef = items.find(item => item.slug === selected);
    if (hedef) esyaFiltreleriniUyarla(hedef, form, itemClasses);
    render();
  }
  window.addEventListener('hashchange', esyayaGit);
  window.addEventListener('popstate', esyayaGit);
  // Adres zaten aynıysa tarayıcı hashchange olayı göndermez.
  $('#results').addEventListener('click', event => {
    if (!normalTiklama(event)) return;
    const link = event.target.closest('a.result');
    if (!link) return;
    const hedef = items.find(e => e.url === link.pathname);
    if (hedef) {
      event.preventDefault();
      katalogSec(items, hedef.slug, esyayaGit);
    } else if (link.hash && link.pathname === location.pathname && link.hash === location.hash) esyayaGit();
  });
  const ilkHedef = items.find(item => item.slug === selected);
  if (ilkHedef) esyaFiltreleriniUyarla(ilkHedef,form,itemClasses);
  render();
}

// Modül ortak/sayfa
const $=s=>document.querySelector(s),esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={settlement:'<path d="M3 24 14 14l11 10M6 22v19h17V22M11 41V30h7v11M24 17 34 7l11 10M27 15v26h15V15M32 41V28h6v13M2 41h44M32 19h5v5h-5z"/>',magicItem:'<circle cx="24" cy="30" r="12"/><path d="m15 11 4-5h10l4 5-9 10zM15 11h18"/>',alignment:'<path d="M24 4C17 4 11 6 7 9v14c0 10 7 18 17 21 10-3 17-11 17-21V9c-4-3-10-5-17-5ZM24 4v40M12 18q4-5 8 0M28 16q4 5 8 0M11 27q4 9 10 4M27 33q5-8 10-2"/>',leaf:'<path d="M39 7C20 5 8 14 9 28c1 9 11 13 19 8 10-6 12-18 11-29ZM9 41 31 17M17 32l-1-12m7 5 11-1"/>',compass:'<circle cx="24" cy="24" r="18"/><path d="m30 18-4 8-8 4 4-8zM24 3v4m0 34v4M3 24h4m34 0h4"/>',spark:'<path d="m24 5 5 14 14 5-14 5-5 14-5-14-14-5 14-5zM39 5v8m-4-4h8"/>',language:'<path d="M5 9h24M17 5v4M25 9c-2 13-8 19-19 23M10 15c3 8 9 13 18 17m0 10 9-23 9 23m-15-8h12"/>',scroll:'<path d="M12 8h25v28H15c-5 0-5 8 0 8h22M12 8c-7 0-7 9 0 9h3V8m4 8h12m-12 7h12m-12 7h7"/>',bag:'<rect x="9" y="15" width="30" height="27" rx="4"/><path d="M17 15V9a7 7 0 0 1 14 0v6M9 25c10 6 20 6 30 0M24 26v8"/>',medal:'<circle cx="24" cy="19" r="12"/><circle cx="24" cy="19" r="7"/><path d="m16 29-4 15 12-5 12 5-4-15"/>',sword:'<path d="m9 39 9-9m-6-7 13 13M19 28 37 7l4-1-1 6-17 20M7 41l4 1 2-4-4-2zM8 8l8 2 22 28m-6-1 8-8"/>',people:'<circle cx="24" cy="13" r="7"/><path d="M10 42v-6a14 14 0 0 1 28 0v6M9 10a6 6 0 0 0 0 12M4 35v-5a8 8 0 0 1 6-7m29-13a6 6 0 0 1 0 12m5 13v-5a8 8 0 0 0-6-7"/>',book:'<path d="M24 12C17 7 10 7 4 9v29c7-2 13-2 20 3 7-5 13-5 20-3V9c-6-2-13-2-20 3v29M10 16l8 1m-8 6 8 1m12-7 8-1m-8 8 8-1"/>',dragon:'<path d="M8 39c19 4 28-3 22-12l-8-9 3-10 8 3 8 8-10 2M25 8l-2-5-7 9-8 4 10 4-8 10 13-3m10-12h1M8 39l-4-7"/>',screen:'<path d="m3 11 14-4 14 4 14-4v30l-14 4-14-4-14 4zm14-4v30m14-26v30"/>',classCrest:'<path d="M24 4 42 10v14c0 10-7 17-18 22C13 41 6 34 6 24V10zM24 4v42M6 24h36"/><path d="m12 19 7-9 2 0-1 3-7 8m-3-4 6 5M13 19l-2 3m22-12 2 4 4 2-4 2-2 4-2-4-4-2 4-2zM16 28v11m-5-6h10M29 28q9 5 0 12v-12m-2 6h11m-3-3 3 3-3 3"/>',spellbook:'<path d="M10 5h26a3 3 0 0 1 3 3v31H12a4 4 0 0 0 0 8h27v-8M10 5a5 5 0 0 0-5 5v32a5 5 0 0 1 5-5h29M12 5v32M12 43h23M18 10h3m12 0h-3m-12 22h3m12 0h-3"/><path d="m26 13 2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',shopfront:'<path d="M7 20v22h34V20M4 14l5-7h30l5 7v5q-3 6-8 0-4 6-8 0-4 6-8 0-4 6-8 0-5 6-8 0zM4 14h40M12 19l3-12m5 12 1-12m7 12-1-12m9 12-3-12M13 27h10v8H13zM29 42V27h7v15M3 42h42"/>',quill:'<path d="M17 35C13 24 20 9 43 4c1 11-4 21-9 26l-9 1 3 3-11 4m-1 4L36 12M27 31l6-9M22 25l-1-6M30 17l7 0M8 30h9m-8 0v5l-4 4v5h17v-5l-4-4v-5M5 39h17"/>',route:'<path d="M11 22c-1-2-7-7-7-12a7 7 0 1 1 14 0c0 5-6 10-7 12zM35 44c-1-2-7-7-7-12a7 7 0 1 1 14 0c0 5-6 10-7 12z"/><circle cx="11" cy="10" r="2.5"/><circle cx="35" cy="32" r="2.5"/><path d="M11 25c-6 3-6 8-1 10s14-3 15 2-4 6-11 6" stroke-dasharray="2.5 3.5"/>',characterPlus:'<circle cx="20" cy="13" r="8"/><path d="M5 42v-6c0-9 7-14 15-14 6 0 10 2 13 6M5 42h22M12 41v-5m16 0h16m-8-8v16"/>'};
const icon=k=>`<svg viewBox="0 0 48 48" aria-hidden="true">${icons[k]||icons.book}</svg>`;
const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i');

// Özgün sınıf simgeleri: ortak 48 × 48 çizim alanı ve tema rengi.
// Sınıf kimliği üzerinden çağrılır; ileride karakter araçları da kullanabilir.
const sinifSimgeleri=Object.freeze({
 'sinif-barbar':'<path d="M21 7h6v34l-3 3-3-3zM21 10C15 10 10 7 6 5c-3 6-3 15 0 21 5-4 10-6 15-6M27 10c6 0 11-3 15-5 3 6 3 15 0 21-5-4-10-6-15-6M21 32h6m-6 4h6"/>',
 'sinif-buyucu':'<path d="M24 25c-6-5-13-6-20-3v17c7-3 14-2 20 3 6-5 13-6 20-3V22c-7-3-14-2-20 3v17M9 28l9 1m-9 5 9 1m12-6 9-1m-9 7 9-1M24 4l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM9 9v6m-3-3h6m27-3v6m-3-3h6"/>',
 'sinif-dovuscu':'<path d="M28 16 38 5l5-1-1 5-9 11M9 40l-4-4 6-6 4 4zM8 27l10 10M16 12l5 6M31 31l10 10-3 3-10-10M5 6c5 3 9 3 13 1l5 5-5 5c-3 0-7 4-8 8C4 21 3 13 5 6zM13 10l6 6"/><path d="M24 17 34 21v8c0 6-5 10-10 13-5-3-10-7-10-13v-8zM24 22v14m-5-9h10"/>',
 'sinif-druid':'<path d="M24 43V20M24 30C14 29 6 22 6 9c12 0 19 7 18 19M24 36C36 35 42 27 42 15c-12 0-19 8-18 19M24 22C18 15 19 8 24 4c5 4 6 11 0 18M24 30 12 16m12 20 12-14M14 43h20"/>',
 'sinif-duzenbaz':'<path d="M8 7c5 0 10 1 16 6 6-5 11-6 16-6-1 8-7 13-13 12l-3-3-3 3C15 20 9 15 8 7zM13 11q5 0 7 4m15-4q-5 0-7 4M22 19h4v6h-4zM15 25h18M19 25l1 7 4 12 4-12 1-7M24 29v9"/>',
 'sinif-kesis':'<path d="M15 42v-9l-6-7c-3-4 0-9 4-8l3 1v-6a4 4 0 0 1 8 0v-2a4 4 0 0 1 8 0v4a4 4 0 0 1 8 0v11l-5 9v7zM16 19l8 4q4 3 0 7l-6-3m6-14v7m8-5v8m8 3-7 2M15 36h20M5 11l-2 6m5 21-3-3M43 7l2 6"/>',
 'sinif-kolcu':'<path d="M9 5c13 2 23 9 23 19S22 41 9 43l9-19zM5 24h38m-7-7 7 7-7 7M8 20l4 4-4 4"/>',
 'sinif-ozan':'<path d="M8 31V12l21-5v19M8 17l21-5M40 12v21m0-21q9 4 4 11"/><ellipse cx="5.5" cy="33" rx="4" ry="2.8" transform="rotate(-20 5.5 33)"/><ellipse cx="26" cy="28" rx="4" ry="2.8" transform="rotate(-20 26 28)"/><ellipse cx="37" cy="35" rx="4" ry="2.8" transform="rotate(-20 37 35)"/>',
 'sinif-paladin':'<path d="M24 19 37 23v7c0 6-5 11-13 15-8-4-13-9-13-15v-7zM24 23l2 4v8h-4v-8zM19 35h10m-5 0v5M24 3v7M10 6l5 7M38 6l-5 7M3 17l8 2m34-2-8 2M20 14h8"/>',
 'sinif-ruhban':'<circle cx="24" cy="24" r="10"/><path d="M24 17l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM24 3v7m0 28v7M3 24h7m28 0h7M9 9l5 5m20 20 5 5M9 39l5-5m20-20 5-5"/>',
 'sinif-sehhar':'<path d="M6 24q9-10 18-10t18 10q-9 10-18 10T6 24z"/><circle cx="24" cy="24" r="5"/><path d="M24 20v8M24 3l-2 7m2-7 2 7M10 8l4 6M38 8l-4 6M4 14l5 4M44 14l-5 4M9 33l-5 6m10-3-4 8m14-8v9m10-9 4 8m1-11 5 6"/>',
 'sinif-sihirbaz':'<path d="M24 4c5 11 1 13 6 19 3-4 5-6 5-10 6 6 8 12 6 18-3 9-12 13-18 13S7 39 7 30c0-7 5-13 10-18-1 7 1 9 3 11 2-5 4-11 4-19zM24 27c1 5 7 7 7 12 0 3-4 5-7 5s-7-2-7-5c0-5 5-7 7-12zM5 7l4 4m32-4-4 4"/>'
});
function sinifSimgesi(e){
 const cizim=sinifSimgeleri[e.slug];
 return cizim?`<svg viewBox="0 0 48 48" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${cizim}</svg>`:icon(e.icon||'sword');
}

// Modül veri/varliklar
const turkceSirala = new Intl.Collator('tr').compare;
const adaGore = (a,b) => turkceSirala(a.name,b.name);
const creatures = VARLIKLAR.slice().sort(adaGore);

// Modül sayfalar/varlik-kagidi
const creatureSpellAliases = new Map([
  [
    "Gönder",
    "Gönderi"
  ],
  [
    "Hayali Katil",
    "Sanrısal Katil"
  ],
  [
    "Ruh Muhafızları",
    "Ruh Muhafızlar"
  ],
  [
    "İyiyi ve Kötüyü Defet",
    "İyiyi veya Kötüyü Defet"
  ]
]);

function creatureSheet(creature) {
  const abbreviations = new Map([['Zırh Sınıfı', 'ZS'], ['Sağlık Puanları', 'SP'], ['Tehdit Derecesi', 'TD']]);
  const facts = rows => rows.filter(([, value]) => value != null && value !== '').map(([label, value]) => {
    const abbreviation = abbreviations.get(label);
    const heading = abbreviation ? `<abbr title="${esc(label)}">${abbreviation}</abbr>` : esc(label);
    return `<p><strong>${heading}</strong> ${esc(String(value))}</p>`;
  }).join('');
  const conditions = new Map(ENTRIES.filter(entry => entry.type === 'Durum').map(entry => [entry.name, entry.slug]));
  const conditionSlugs = new Set(conditions.values());
  const immunities = [
    creature.damageImmunities.length
      ? esc(new Intl.ListFormat('tr').format(creature.damageImmunities) + ' hasarı') : '',
    creature.conditionImmunities.map(name => explicitEntryLink(conditions.get(name) || '', name)).join(', ')
  ].filter(Boolean).join('; ');
  const equipment = (creature.equipment || '').split(', ').filter(Boolean).map(name => {
    const item = adlaOku('ekipman', name);
    return item ? explicitEntryLink(item.slug, name) : esc(name);
  }).join(', ');
  const senseSlugs = new Map([
    ['Gerçekgörü', 'gercekgoru'], ['Karagörü', 'karagoru'],
    ['Körgörü', 'korgoru'], ['Titreşim Hissi', 'titresim-hissi']
  ]);
  const senses = (creature.senses || '').split(/(?<!\p{L})(Gerçekgörü|Karagörü|Körgörü|Titreşim Hissi)(?!\p{L})/u)
    .map(part => senseSlugs.has(part) ? explicitEntryLink(senseSlugs.get(part), part) : esc(part)).join('');
  const rules = new Map([
    ['Tamamıyla Korunma','tamamiyla-korunmus'],
    ['Yanmaya','yanma'], ['yanmaya','yanma'], ['Küp','kup'], ['Çizgi','cizgi'],
    ['Koni','koni'], ['Küre','kure'], ['Silindir','silindir'], ['Yayılma','yayilma'],
    ['Depar','depar'], ['Saklanma','saklanma'], ['Serbest Kalma','serbest-kalma'],
    ['Serbest Kal','serbest-kalma'], ['Avantaj','avantaj'], ['Dezavantaj','dezavantaj'],
    ['Fırsat Saldırı','firsat-saldirilari'], ['Parlak Işık','parlak-isik'], ['Loş Işık','los-isik']
  ]);
  const terms = new RegExp('(?<!\\p{L})(' + [...rules.keys()].join('|') + ')(?:\\p{Ll}*)(?!\\p{L})','gu');
  const sectionText = (text, isAction) => {
    const withConditions = text.split(/(\[\[[^\]]+\]\])/u).map(part => {
      const ref = part.match(/^\[\[([^|]+)\|([^\]]+)\]\]$/u);
      if (ref) {
        const [, id, label] = ref;
        if (!id.startsWith('varlik:')) return explicitEntryLink(id, label);
        const target = creatures.find(item => item.slug === id.slice(7));
        return target ? `<a class="term" href="${esc(target.url)}">${esc(label)}</a>` : esc(label);
      }
      return linked(part, creature.slug).replace(/<a\b[^>]*data-term="([^"]+)"[^>]*>([^<]*)<\/a>/g,
        (anchor, slug, label) => conditionSlugs.has(slug) ? anchor : label)
        .replace(/<a\b[^>]*>[^<]*<\/a>|[^<]+/gu, segment => segment.startsWith('<') ? segment :
          segment.replace(terms, (word, stem) => {
            if (stem === 'Küp' && creature.name === 'Jelatinimsi Küp') return word;
            return explicitEntryLink(rules.get(stem), word);
          }));
    }).join('');
    return isAction ? withConditions.replace(/(^|[.!?]\s+)([^.!?:<>]*?(?:Saldırısı|Kurtarma Atışı):|(?:Hasar|İsabet|Başarısızlık|Başarı|Sonuç):)/gu,
      '$1<em>$2</em>') : withConditions;
  };
  function spellListText(paragraph) {
    return paragraph.split(/(\([^)]*\)|[:,]\s*)/u).map(part => {
      const name = part.trim();
      const catalogName = creatureSpellAliases.get(name) || name;
      const spell = adlaOku('buyu', catalogName);
      return spell ? explicitEntryLink(spell.slug, name) + esc(part.slice(part.trimEnd().length)) : esc(part);
    }).join('');
  }
  const abilityTable = (rows, label) => `<table class="creature-abilities" aria-label="${label}">
    <thead><tr><th scope="col" colspan="2" aria-label="Kabiliyet ve puan"></th><th scope="col">ETK</th><th scope="col">KUR</th></tr></thead>
    <tbody>${rows.map(([name, ...values]) => `<tr><th scope="row">${esc(name)}</th>${values.map(value => `<td>${esc(String(value))}</td>`).join('')}</tr>`).join('')}</tbody>
  </table>`;
  const abilities = `<div class="creature-ability-grid">
    ${abilityTable(creature.abilities.slice(0, 3), 'Fiziksel kabiliyetler')}
    ${abilityTable(creature.abilities.slice(3), 'Zihinsel kabiliyetler')}
  </div>`;
  return `<h2>${esc(creature.name)}</h2>
    <div class="creature-columns creature-flow">
    <div class="creature-statistics">
    <p class="creature-meta"><em>${creature.metaText ? esc(creature.metaText) : `${esc(creature.size)} ${esc(creature.type)}${creature.subtype ? ' (' + esc(creature.subtype) + ')' : ''}, ${esc(creature.alignment)}`}</em></p>
    <div class="creature-combat-basics">${facts([['Zırh Sınıfı',creature.armorClass],['Öncelik',creature.initiative]])}</div>
    ${facts([['Sağlık Puanları',creature.hitPoints],['Hız',creature.speed]])}
    ${abilities}
    ${facts([['Yetenekler',creature.skills],['Savunmasızlıklar',creature.vulnerabilities.join(', ')],['Dirençler',creature.resistances.join(', ')]])}
    ${immunities ? `<p><strong>Bağışıklıklar</strong> ${immunities}</p>` : ''}
    ${equipment ? `<p><strong>Ekipman</strong> ${equipment}</p>` : ''}
    ${senses ? `<p><strong>Duyular</strong> ${senses}</p>` : ''}
    ${facts([['Diller',creature.languages],['Tehdit Derecesi',creature.challengeText]])}
    </div>${creature.sections.filter(([, rows]) => rows.length).map(([heading, rows]) => {
      const isAction = /Aksiyon|Reaksiyon/u.test(heading);
      return `<section><h3>${esc(heading)}</h3>${rows.map(([title, text]) =>
        text.split('\n').map((paragraph, index) =>
          `<p>${index === 0 ? `<strong>${esc(title)}</strong> ` : ''}${title === 'Büyü Yapma.' && index > 0 ? spellListText(paragraph) : sectionText(paragraph, isAction)}</p>`
        ).join('')).join('')}</section>`;
    }).join('')}</div>`;
}

// Modül filtreler/varliklar
const varlikFiltreAlanlari = ['name','minChallenge','maxChallenge','minArmor','maxArmor','size',
  'type','alignment','legendary','mythic','resistances','vulnerabilities','immunity'];
function varlikAlaniUyuyor(creature, key, value) {
  if (!value) return true;
  switch (key) {
    case 'name': return adUyuyor(creature, value);
    case 'minChallenge': return creature.challenge !== null && creature.challenge >= Number(value);
    case 'maxChallenge': return creature.challenge !== null && creature.challenge <= Number(value);
    case 'minArmor': return creature.armorClass !== null && creature.armorClass >= Number(value);
    case 'maxArmor': return creature.armorClass !== null && creature.armorClass <= Number(value);
    case 'size': return creature.size.split(' veya ').includes(value);
    case 'type': case 'alignment': return creature[key] === value;
    case 'legendary': case 'mythic': return creature[key] === (value === 'yes');
    case 'resistances': case 'vulnerabilities': return creature[key].includes(value);
    case 'immunity': return [...creature.damageImmunities,...creature.conditionImmunities].some(name => name === value || name.startsWith(value + ' ('));
    default: return true;
  }
}
function varliklariSuz(form) {
  const values = new FormData(form);
  const alanlar = varlikFiltreAlanlari.map(key => {
    const value = values.get(key);
    return [key, key === 'name' ? aramaSorgusu(value) : value];
  }).filter(([,value]) => value);
  return creatures.filter(creature => alanlar.every(([key,value]) => varlikAlaniUyuyor(creature,key,value)));
}
function varlikFiltreleriniUyarla(hedef, form) {
  for (const key of varlikFiltreAlanlari) {
    const alan = form.elements?.[key];
    if (alan?.value && !varlikAlaniUyuyor(hedef,key,key==='name'?aramaSorgusu(alan.value):alan.value)) alan.value = '';
  }
}

// Modül sayfalar/varliklar
function creatureCatalog() {

  const eskiAdlar = new Map([['haydut-lideri','haydut-reisi']]);
  const select = (key, label, options, emptyLabel = 'Hepsi', showLabel = true) => `<label>${showLabel ? esc(label) : ''}<select name="${key}" aria-label="${esc(label)}"><option value="">${emptyLabel}</option>${
    options.map(([value, text]) => `<option value="${esc(String(value))}">${esc(text)}</option>`).join('')
  }</select></label>`;
  const pairs = values => values.map(value => [value, value]);
  const challenge = [[0,'0'],[0.125,'1/8'],[0.25,'1/4'],[0.5,'1/2'],
    ...Array.from({length:30}, (_, index) => [index + 1, String(index + 1)])];
  const presence = [['yes','Var'],['no','Yok']];
  const damage = kayitOku('hasar-turleri').blocks
    .find(block => block.kind === 'table').rows.slice(1).map(([name]) => name).sort(turkceSirala);
  const conditions = ENTRIES.filter(entry => entry.type === 'Durum').map(entry => entry.name);
  const glossaryTypes = kayitOku('varlik-turu').blocks
    .filter(block => block.kind === 'li').map(block => block.text);
  const creatureTypes = [...new Set([...glossaryTypes, ...creatures.map(creature => creature.type)])]
    .sort((a, b) => a.localeCompare(b, 'tr'));
  const armor = (key, label) => `<input type="number" name="${key}" aria-label="${esc(label)}" min="0" placeholder="—">`;
  if(!main.firstElementChild) main.innerHTML = crumb('Varlıklar') + `<h1 class="page-title">Varlıklar</h1>
    <form class="filters creature-filters">
    <label>Varlık Adı<input type="search" name="name" placeholder="Ara"></label>
    ${select('type','Varlık Türü',pairs(creatureTypes))}
    ${select('size','Boyut',pairs(['Ufacık','Küçük','Orta','Büyük','Kocaman','Devasa']))}
    <div class="creature-range" role="group" aria-labelledby="challenge-range"><span id="challenge-range">Tehdit Derecesi</span><div class="creature-range-inputs">${select('minChallenge','En düşük Tehdit Derecesi',challenge,'—',false)}${select('maxChallenge','En yüksek Tehdit Derecesi',challenge,'—',false)}</div></div>
    ${select('alignment','Ahlaki Yönelim',pairs(ENTRIES.filter(e=>e.category==='ahlaki-yonelim').map(e=>e.name)))}
    <div class="creature-range" role="group" aria-labelledby="armor-range"><span id="armor-range">Zırh Sınıfı</span><div class="creature-range-inputs">${armor('minArmor','En düşük Zırh Sınıfı')}${armor('maxArmor','En yüksek Zırh Sınıfı')}</div></div>
    ${select('legendary','Efsanevi',presence)}${select('mythic','Mitik',presence)}
    ${select('resistances','Direnç',pairs(damage))}
    ${select('immunity','Bağışıklık',pairs([...damage,...conditions].sort(turkceSirala)))}
    ${select('vulnerabilities','Savunmasızlık',pairs(damage))}
    <button class="creature-reset" type="reset">Sıfırla</button></form>
    <div class="workspace"><section class="listbox" aria-label="Varlık listesi"><div class="entry-list"></div></section>
    <div class="creature-sheet-slot"><article class="detail creature-sheet"></article></div></div>`;
  const form = $('.creature-filters'), list = $('.entry-list'), sheet = $('.creature-sheet');
  const filtreleriSakla = katalogFiltreHafizasi('varliklar',form);
  function fitCreatureSheet() {
    if (sheet.hidden) return;
    sheet.classList.add('compact');
    // Measure the card at its reading width before choosing the column layout.
    const lineHeight = parseFloat(getComputedStyle(sheet.querySelector('.creature-meta')).lineHeight);
    sheet.classList.toggle('compact', sheet.offsetHeight <= 46 * lineHeight);
  }
  const ilk = list.querySelector?.('.active');
  let gosterilen = ilk ? creatures.find(e=>e.slug===ilk.dataset.slug) : null;
  const listeyiGoster = katalogListesi(list, (creature, current) => `<button type="button" class="entry-button${creature === current ? ' active' : ''}" data-slug="${esc(creature.slug)}" aria-pressed="${creature === current}">${esc(creature.name)}<small>${esc(creature.type)}</small></button>`, '<p class="empty">Eşleşen varlık bulunamadı.</p>');
  function render() {
    filtreleriSakla();
    const matches = varliklariSuz(form);
    const slug = katalogAdresi(creatures, eskiAdlar);
    const current = seciliKayit(matches, slug);
    document.title = current && current.slug === slug
      ? current.name + ' | Varlıklar' : 'Varlıklar';
    listeyiGoster(matches, current);
    // Liste değişse de açık kartı ve içindeki seçimi koru.
    if (current === gosterilen) return;
    gosterilen = current;
    sheet.hidden = !current;
    sheet.innerHTML = current ? creatureSheet(current) : '';
    fitCreatureSheet();
  }
  form.addEventListener('input',render);
  form.addEventListener('submit',event=>event.preventDefault());
  form.addEventListener('reset',()=>requestAnimationFrame(render));
  $('#results').addEventListener('click',event=>{
    const link = event.target.closest('a.result');
    if (!link || !normalTiklama(event)) return;
    const hedef = creatures.find(e => e.url === link.pathname);
    if (!hedef) return;
    event.preventDefault();
    varlikFiltreleriniUyarla(hedef,form);
    katalogSec(creatures, hedef.slug, render);
  });
  list.addEventListener('click',event=>{
    const row = event.target.closest('[data-slug]');
    if (!row || (row.href && !normalTiklama(event))) return;
    event.preventDefault();
    katalogSec(creatures, row.dataset.slug, render);
  });
  sheet.addEventListener('click', event => {
    const link = event.target.closest('a[href*="/varliklar/"]');
    if (link && normalTiklama(event)) {
      const hedef = creatures.find(e=>e.url===link.pathname);
      if (hedef) { varlikFiltreleriniUyarla(hedef,form); filtreleriSakla(); }
    }
  });
  let workspaceWidth;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === workspaceWidth) return;
    workspaceWidth = entry.contentRect.width;
    fitCreatureSheet();
  }).observe(sheet.parentElement);
  function varligaGit() {
    const slug = katalogAdresi(creatures, eskiAdlar);
    const hedef = creatures.find(e=>e.slug===slug);
    if (hedef) varlikFiltreleriniUyarla(hedef,form);
    render();
  }
  window.addEventListener('hashchange',varligaGit);
  window.addEventListener('popstate',varligaGit);
  varligaGit();
}

// Modül tema
function setupThemeControls(){
 const modes=document.querySelector('.theme-modes');
 if(!modes)return;
 function select(mode){
  for(const button of modes.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.themeMode===mode));
  document.documentElement.dataset.themeMode=mode;
  try{localStorage.setItem('kilavuz-theme-mode',mode)}catch{}
 }
 let saved='day';
 try{if(localStorage.getItem('kilavuz-theme-mode')==='night')saved='night'}catch{}
 select(saved);
 modes.addEventListener('click',event=>{const button=event.target.closest('button[data-theme-mode]');if(button)select(button.dataset.themeMode)});
}
setupThemeControls();

// Modül menu
ENTRIES.sort(adaGore);
function menu(items){return items.map(c=>`<a href="/kilavuz/${c[0]}/">${c[1]}${c[0]==='ze-ekrani'?' (Yakında)':''}</a>`).join('')}
$('#player-menu').innerHTML=menu(CATEGORIES.slice(0,8));$('#dm-menu').innerHTML=menu(CATEGORIES.slice(8));
// Kök ve /kilavuz/ yayınlarında aynı bölüm eşlemesi kullanılır.
function menuYolu(yol) {
  let duz = yol.replace(/^\/kilavuz(?=\/|$)/, '').replace(/\/index\.html$/, '/').replace(/\/+$/, '') || '/';
  const takmaAdlar = {'/durumlar':'/kurallar-sozlugu','/yaratiklar':'/varliklar','/maceracilar-loncasi':'/hakkimizda'};
  const ilk = '/' + duz.split('/')[1];
  if (takmaAdlar[ilk]) duz = takmaAdlar[ilk] + duz.slice(ilk.length);
  return duz;
}
function menuEslesiyor(yol, hedef) {
  return yol === hedef || (hedef !== '/' && yol.startsWith(hedef + '/'));
}
function etkinMenu() {
  const nav = document.querySelector('header nav');
  const yol = menuYolu(location.pathname);
  const baglar = [...nav.querySelectorAll(':scope > a, .nav-drop > .drop > a')];
  for (const a of baglar) a.removeAttribute('aria-current');
  for (const b of nav.querySelectorAll('.nav-drop > button')) b.removeAttribute('data-etkin-bolum');
  const adaylar = baglar.filter(a => a.origin === location.origin && menuEslesiyor(yol, menuYolu(a.pathname)));
  const a = adaylar.sort((a,b) => menuYolu(b.pathname).length - menuYolu(a.pathname).length)[0];
  if (!a) return;
  a.setAttribute('aria-current', yol === menuYolu(a.pathname) ? 'page' : 'location');
  a.closest('.nav-drop')?.querySelector('button').setAttribute('data-etkin-bolum','true');
}
etkinMenu();
window.addEventListener('popstate', etkinMenu);

function closeMenus(){document.querySelectorAll('.nav-drop').forEach(x=>{x.querySelector('.drop').hidden=true;x.querySelector('button').setAttribute('aria-expanded','false')})}
function menuHizala(menu) {
  const kenar = 8;
  const genislik = document.documentElement.clientWidth;
  const baslangic = menu.parentElement.getBoundingClientRect().left;
  const son = genislik - menu.getBoundingClientRect().width - kenar;
  menu.style.left = (Math.max(kenar, Math.min(baslangic, son)) - baslangic) + 'px';
}
function acikMenuHizala() {
  const menu = document.querySelector('.nav-drop > .drop:not([hidden])');
  if (menu) menuHizala(menu);
}
window.addEventListener('resize', acikMenuHizala);
new ResizeObserver(acikMenuHizala).observe(document.querySelector('header nav'));
document.querySelectorAll('.nav-drop>button').forEach(b => b.onclick = () => {
  const menu = b.nextElementSibling;
  const ac = menu.hidden;
  closeMenus();
  menu.hidden = !ac;
  b.setAttribute('aria-expanded',String(ac));
  if (ac) menuHizala(menu);
});

document.querySelectorAll('.nav-drop').forEach((grup, i) => {
  const dugme = grup.querySelector('button'), liste = grup.querySelector('.drop');
  liste.id ||= 'alt-menu-' + i;
  dugme.setAttribute('aria-controls', liste.id);
  grup.addEventListener('keydown', e => {
    if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return;
    if (e.key === 'Escape' && !liste.hidden) {
      e.preventDefault();
      dugme.focus();
      closeMenus();
      return;
    }
    if (!liste.hidden && (e.key === 'Home' || e.key === 'End')) {
      e.preventDefault();
      const baglar = liste.querySelectorAll('a');
      (e.key === 'Home' ? baglar[0] : baglar[baglar.length - 1])?.focus();
      return;
    }
    const yon = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (!yon) return;
    e.preventDefault();
    if (liste.hidden) dugme.click();
    const oge = [...liste.querySelectorAll('a')];
    const konum = oge.indexOf(e.target);
    const yeni = konum < 0 ? (yon > 0 ? 0 : oge.length - 1) : (konum + yon + oge.length) % oge.length;
    oge[yeni]?.focus();
  });
  grup.addEventListener('focusout', e => {
    if (!grup.contains(e.relatedTarget)) closeMenus();
  });
});

// Modül arama
function aramaDizini() {
  const kayitlar = [...ENTRIES, ...creatures].map(e => ({
    name: e.name, aranan: aramaAdi(e), type: e.category === 'ahlaki-yonelim' ? 'Ahlaki Yönelim' : e.type, url: e.url
  }));
  const bolumler = CATEGORIES.map(c => ({name:c[1],type:'Bölüm',url:`/kilavuz/${c[0]}/`}));
  return [...kayitlar, ...bolumler.map(kayit => ({...kayit, aranan: norm(kayit.name)}))];
}
const tumSonuclar = aramaDizini().sort(adaGore);
// Bir harfte önceki davranışı koru; iki ve daha çok harfte tüm adı ara.
// Sonuçlar öncelik grupları içinde Türk alfabesi sırasını korur.
let oncekiSorgu = '', eslesmeler = [];
function aramaOnceligi(ad, sorgu, kelimeler) {
  if (ad === sorgu) return 0;
  if (ad.startsWith(sorgu)) return 1;
  if (sorgu.length < 2) return -1;
  const adKelimeleri = ad.split(/[^a-z0-9]+/);
  if (kelimeler.every(kelime => adKelimeleri.some(parca => parca.startsWith(kelime)))) return 2;
  if (kelimeler.every(kelime => ad.includes(kelime))) return 3;
  return -1;
}
function genelAra(metin) {
  const sorgu = aramaSorgusu(metin);
  if (sorgu === oncekiSorgu) return eslesmeler;
  oncekiSorgu = sorgu;
  if (!sorgu) return eslesmeler = [];
  const kelimeler = sorgu.split(' '), gruplar = [[],[],[],[]];
  for (const kayit of tumSonuclar) {
    const oncelik = aramaOnceligi(kayit.aranan, sorgu, kelimeler);
    if (oncelik >= 0) gruplar[oncelik].push(kayit);
  }
  return eslesmeler = gruplar.flat();
}
const grupBoyutu = 32;
let acikListe = null, gosterilen = 0;
function sonucEkle(sonunaKadar = false) {
  if (!acikListe || gosterilen >= acikListe.length) return;
  const son = sonunaKadar ? acikListe.length : Math.min(gosterilen + grupBoyutu, acikListe.length);
  const grup = acikListe.slice(gosterilen, son);
  $('#results').insertAdjacentHTML('beforeend', grup.map(e =>
    `<a class="result" href="${esc(e.url)}">${esc(e.name)}<small>${esc(e.type)}</small></a>`
  ).join(''));
  gosterilen = son;
}
function aramayiKapat() {
  $('#results').hidden = true;
  $('#arama-durumu').textContent = '';
  $('#global').setAttribute('aria-expanded', 'false');
}
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-drop')) closeMenus();
  if (!e.target.closest('.global-search')) aramayiKapat();
  if (e.defaultPrevented && e.target.closest('#results a')) {
    aramayiKapat();
    const baslik = $('#main article h2') || $('#main');
    baslik.tabIndex = -1;
    baslik.focus();
  }
});
$('#global').addEventListener('input', () => {
  const metin = $('#global').value.trim();
  const liste = genelAra(metin);
  $('#results').hidden = !metin;
  $('#global').setAttribute('aria-expanded', String(!!metin));
  $('#arama-durumu').textContent = !metin ? '' : liste.length ? liste.length + ' sonuç bulundu.' : 'Eşleşen içerik bulunamadı.';
  if (liste === acikListe) return;
  acikListe = liste;
  gosterilen = 0;
  const kutu = $('#results');
  kutu.scrollTop = 0;
  kutu.innerHTML = metin && !liste.length ? '<div class="empty">Eşleşen içerik bulunamadı.</div>' : '';
  sonucEkle();
});
$('#results').addEventListener('scroll', e => {
  const kutu = e.currentTarget;
  if (!kutu.hidden && kutu.scrollHeight - kutu.scrollTop - kutu.clientHeight <= 180) sonucEkle();
}, {passive:true});
$('#results').addEventListener('focusin', e => {
  if (!e.target.nextElementSibling) sonucEkle();
});
$('#global').addEventListener('keydown', e => {
  if (e.isComposing) return;
  if (e.key === 'Enter' && !$('#results').hidden && $('#results a')) {
    e.preventDefault();
    $('#results a').click();
    return;
  }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  if ($('#results').hidden && e.currentTarget.value.trim()) e.currentTarget.dispatchEvent(new Event('input'));
  if ($('#results').hidden || !$('#results a')) return;
  e.preventDefault();
  if (e.key === 'ArrowUp') sonucEkle(true);
  (e.key === 'ArrowUp' ? $('#results').lastElementChild : $('#results a')).focus();
});
$('#results').addEventListener('keydown', e => {
  if (e.key === 'End') {
    e.preventDefault();
    sonucEkle(true);
    e.currentTarget.lastElementChild?.focus();
    return;
  }
  if (e.key === 'Home') {
    e.preventDefault();
    e.currentTarget.firstElementChild?.focus();
    return;
  }
  if (e.key === 'ArrowDown') { e.preventDefault(); if (!e.target.nextElementSibling) sonucEkle(); e.target.nextElementSibling?.focus(); }
  if (e.key === 'ArrowUp') { e.preventDefault(); (e.target.previousElementSibling || $('#global')).focus(); }
});
document.addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing) return;
  const hedef = document.activeElement;
  if (e.key === '/' && !e.altKey && !e.ctrlKey && !e.metaKey &&
      !hedef.isContentEditable && !hedef.closest('input,textarea,select,[role="textbox"]')) {
    e.preventDefault();
    closeMenus();
    $('#global').focus();
    $('#global').select();
  }
  if (e.key === 'Escape') {
    const menu = hedef.closest('.nav-drop');
    if (menu && !menu.querySelector('.drop').hidden) menu.querySelector('button').focus();
    if (!$('#results').hidden) {
      e.preventDefault();
      if (hedef.closest('#results')) $('#global').focus();
    }
    closeMenus();
    aramayiKapat();
  }
});
$('.global-search').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) aramayiKapat();
});
$('#main').tabIndex = -1;

// Modül ortak/kartlar
const cards=cs=>cs.map(c=>{const pending=c[0]==='ze-ekrani';const artwork=icon(c[0]==='ahlaki-yonelim'?'alignment':c[2]);return `<${pending?'div':'a'} class="card${pending?' card-pending':''}" ${pending?'aria-disabled="true"':`href="/kilavuz/${c[0]}/"`}>${artwork}<span>${c[1]}</span>${pending?'<small>Yakında</small>':''}</${pending?'div':'a'}>`}).join('');

const anaAraclar=()=>`<section id="ana-araclar"><div class="section-title"><h2>Araçlar</h2></div><div class="cards arac-kartlari">${cards([
 ['araclar/buyu-kitabi-ureticisi','Büyü Kitabı Oluştur','spellbook'],
 ['araclar/dukkanlar','Dükkanlar','shopfront'],
 ['araclar/isim-olusturma','İsim Oluştur','quill'],
 ['araclar/dovus-karsilasmasi-olusturucu','Karşılaşma Oluştur','sword'],
 ['araclar/zaman-ve-mesafe-hesaplayici','Mesafe Hesapla','route'],
 ['araclar/odk-ureticisi','ODK Oluştur','characterPlus'],
 ['araclar/yerlesim-yeri-ureticisi','Yerleşim Yeri Üreticisi','settlement']
])}</div></section>`;

// Modül veri/okuma
function veriDizini() {
  // İlk okumada, büyülü eşyalar da eklendikten sonra dizinleri oluştur.
  if (veriDizini.onbellek) return veriDizini.onbellek;
  const anahtarlar = new Map(), kategoriler = new Map(), adresler = new Map();
  for (const kayit of ENTRIES) {
    anahtarlar.set(kayit.slug, kayit);
    if (!adresler.has(kayit.url)) adresler.set(kayit.url, kayit);
    if (!kategoriler.has(kayit.category)) kategoriler.set(kayit.category, []);
    kategoriler.get(kayit.category).push(kayit);
  }
  return veriDizini.onbellek = {anahtarlar, kategoriler, adresler};
}
function kayitOku(anahtar) { return veriDizini().anahtarlar.get(anahtar); }
function adresleOku(adres) { return veriDizini().adresler.get(adres); }
function kategoriOku(kategori) { return (veriDizini().kategoriler.get(kategori) || []).slice(); }
function adlaOku(kategori, ad) {
  return veriDizini().kategoriler.get(kategori)?.find(kayit => kayit.name === ad);
}
function katalogOku(bolum) {
  if (bolum === 'durumlar') return ENTRIES.filter(e => e.type === 'Durum');
  if (bolum === 'kurallar-sozlugu') return ENTRIES.filter(e => !e.category);
  return kategoriOku(bolum);
}

// Modül baglantilar/metin
function linkProtected(html,index,headingTags=/<\/?(?:h[1-6]|th)\b[^>]*>/gi){
 const prefix=html.slice(0,index),plain=prefix.replace(/<[^>]*>/g,'').replace(/&quot;/g,'"');
 let quoted=false;for(const c of plain){if(c==='“'||c==='«')quoted=true;else if(c==='”'||c==='»')quoted=false;else if(c==='"')quoted=!quoted}
 const tags=prefix.match(headingTags)||[];let depth=0;for(const tag of tags)depth+=tag.startsWith('</')?-1:1;
 return quoted||depth>0;
}
function contentLinkPolicy(html,terms=[]){
 return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g,(anchor,attrs,label,index)=>{
  if(linkProtected(html,index))return anchor;
  const text=label.replace(/<[^>]*>/g,'').toLocaleLowerCase('tr');
  if(/^yaratık[\p{L}’']*$/u.test(text))return label;
  const entry=kayitOku(attrs.match(/data-term="([^"]+)"/)?.[1]);
  if(entry?.category==='buyu'||entry?.category==='sinif')return anchor;
  // Sınıf tablosunun açık özellik bağlantısı genel Büyü terimi değildir.
  if(/\bhref="[^"]*\/sistem-referans-belgesi\/karakter-siniflari\/#srb-[a-z-]+-\d+-[a-z0-9-]+"/.test(attrs))return anchor;
  const generic=/^(?:hedef[\p{L}’']*|düşman(?!c)[\p{L}’']*|hasar[\p{L}’']*|büyü[\p{L}’']*|varl[ıi]k[\p{L}’']*|varlığ[\p{L}’']*|bonus aksiyon[\p{L}’']*|(?:geçici )?sağlık puan[\p{L}’']*(?: zar[\p{L}’']*)?)$/u.test(text);
  const after=html.slice(index+anchor.length).replace(/<[^>]*>/g,'');
  const attack=/^saldırı[\p{L}’']*$/u.test(text)&&/^\s+aksiyon/iu.test(after);
  return generic||attack||terms.some(t=>text.startsWith(t))?label:anchor;
 });
}
function explicitEntryLink(id,label){
 const item=kayitOku(id.replace(/^entry-/,''));
 return item?`<a class="term" data-term="${item.slug}" href="${item.url}">${esc(label)}</a>`:esc(label);
}
function linked(text,current,spellContext=false,glossaryOnly=false,deferPolicy=false){
 if(/\[\[([^|]+)\|([^\]]+)\]\]/.test(text)){
  let out='',last=0;for(const m of text.matchAll(/\[\[([^|]+)\|([^\]]+)\]\]/g)){out+=linked(text.slice(last,m.index),current,spellContext,glossaryOnly)+explicitEntryLink(m[1],m[2]);last=m.index+m[0].length}return contentLinkPolicy(out+linked(text.slice(last),current,spellContext,glossaryOnly));
 }
 const currentEntry=kayitOku(current),category=currentEntry?.category;
 const allowedTerms=['buyu','sinif','dil','ahlaki-yonelim'].includes(category)&&Array.isArray(currentEntry.linkedTerms)?new Set(currentEntry.linkedTerms):null;
 const weaponContext=['Silah','Silah Özelliği','Ustalık Özelliği'].includes(currentEntry?.type);
 const armorContext=currentEntry?.armorGroup||currentEntry?.type==='Zırh Kuralı';
 const names=ENTRIES.filter(e=>(!glossaryOnly||!e.category)&&!['Yeterlilik','Yeterlilik Bonusu','Yeterlilik Bonusları'].includes(e.name)&&(!armorContext||e.type!=='Silah Özelliği')).sort((a,b)=>b.name.length-a.name.length||Number(b.slug===current)-Number(a.slug===current)||(weaponContext?1:-1)*(Number(b.type==='Silah Özelliği')-Number(a.type==='Silah Özelliği'))||Number(a.category==='buyu')-Number(b.category==='buyu')||Number(b.category===category)-Number(a.category===category));
 const aliases=[['Hokkabaz','buyu-hokkabazlik'],['Tamir','buyu-onarim'],['Hafif Perdelenmiş','hafif-perdelenmis'],['Tam Perdelenmiş','tam-perdelenme'],['Fırsat Saldırısı','firsat-saldirilari'],['Serbest Kal','serbest-kalma'],['Sağlık Puanı','saglik-puanlari'],['Nesneleri Parçalamak','nesneleri-kirmak']];
 aliases.push(...(currentEntry?.termAliases||[]));
 const localFeatures=category==='sinif'?[...currentEntry.features,...classSubclasses(currentEntry).flatMap(sub=>sub.features)].map(f=>({term:f.name,item:{slug:f.id,url:'#'+f.id,classFeature:true}})):[];
 if(category==='sinif'){
 localFeatures.push({term:'Hiddet Hasarı',item:currentEntry});
 const featBase=ENTRIES.find(e=>e.category==='marifet')?.url.replace(/[^/]+\/$/,'');
 if(featBase)localFeatures.push({term:'Dövüş Stili Marifeti',item:{slug:'category-fighting-style',url:featBase+'?tur=dovus-stili',classFeature:true,categoryLink:true}});
 for(const [term,slug] of [['İtme','ustalik-ittir'],['Güçsüzleştirme','ustalik-zayiflat'],['Yavaşlatma','ustalik-yavaslat']]){const item=kayitOku(slug);if(item)localFeatures.push({term,item})}
 }
 const spellBase=ENTRIES.find(e=>e.category==='buyu')?.url.replace(/[^/]+\/$/,'');
 const spellLists=spellBase?['Büyücü','Druid','Ozan','Ruhban','Rahip','Paladin','Kolcu','Sehhar','Sihirbaz'].flatMap(name=>['temelbüyüsü','temelbüyüleri','büyü listesi','büyü listeleri'].map(kind=>({term:name+' '+kind,item:{slug:'spell-list-'+name+'-'+kind,url:spellBase+'?sinif='+encodeURIComponent(name==='Rahip'?'Ruhban':name)+(kind.startsWith('temel')?'&seviye=0':''),classFeature:true,categoryLink:true,newTab:true}}))):[];
 const choices=[...spellLists,...localFeatures,...names.map(e=>({term:e.name,item:e})),...aliases.map(([term,slug])=>({term,item:kayitOku(slug)})).filter(x=>x.item&&x.item.slug!==current&&(!glossaryOnly||!x.item.category))].sort((a,b)=>b.term.length-a.term.length);
 const pattern=[...new Set(choices.map(e=>e.term))].join('|');if(!pattern)return esc(text);
 const suffix="(?:[’']?(?:larından|lerinden|larının|lerinin|larında|lerinde|larını|lerini|ların|lerin|lara|lere|ları|leri|lardan|lerden|larla|lerle|ndan|nden|dan|den|tan|ten|daki|deki|taki|teki|nda|nde|nın|nin|nun|nün|ına|ine|una|üne|ını|ini|unu|ünü|yla|yle|la|le|lar|ler|ya|ye|yı|yi|yu|yü|da|de|ta|te|na|ne|nı|ni|nu|nü|ın|in|un|ün|ı|i|u|ü|a|e))?";
 const re=new RegExp('(?<![\\p{L}])('+pattern+')'+suffix+'(?![\\p{L}])','gu');let out='',last=0;
 for(const m of text.matchAll(re)){let item=(choices.find(x=>x.term===m[1]&&allowedTerms?.has(x.item.slug))||choices.find(x=>x.term===m[1])).item;
  const spell=adlaOku('buyu', m[1]);if(spell&&(!allowedTerms||allowedTerms.has(spell.slug))&&(spellContext||/^ (?:büyü|temelbüyü)/i.test(text.slice(m.index+m[0].length))))item=spell;
  if(m[1]==='Mühimmat'&&/^ özelli/.test(text.slice(m.index+m[0].length)))item=kayitOku('silah-ozelligi-muhimmat')||item;
  if(m[1]==='Büyü'&&(current==='aksiyon'||/^ (?:aksiyon|Aksiyon)/.test(text.slice(m.index+m[0].length))))item=kayitOku('buyu-aksiyon')||item;
  const ordinaryGround=item.slug==='yere-dusme'&&m[1]==='Yerde'&&text.trim()!=='Yerde'&&!/^ (?:durum|ve [^.]*durum)/.test(text.slice(m.index+m[0].length));
  if(!linkProtected(text,m.index)&&(ordinaryGround||m[0]==='Öncelikle'||(glossaryOnly&&(['saglik-puani-zari','silahsiz-saldiri','temelbuyu'].includes(item.slug)||item.type==='Etki Alanı'))||(category==='sinif'&&['saglik-puani-zari','silahsiz-saldiri','buyu','buyu-aksiyon','hedef','hasar','saldiri','bonus-aksiyon','silah','silah-ozelligi-hafif','tehdit-derecesi','nesne','nesneleri-kirmak','saglik-puanlari','varlik'].includes(item.slug))||item.slug===current||(allowedTerms&&!allowedTerms.has(item.slug)&&!item.categoryLink)||(category==='buyu'&&['Büyü','Bonus Aksiyon','Temelbüyü'].includes(m[1])))){out+=esc(text.slice(last,m.index+m[0].length));last=m.index+m[0].length;continue}
  if(item.classFeature){out+=esc(text.slice(last,m.index))+`<a href="${item.url}"${item.newTab?' target="_blank" rel="noopener noreferrer"':''}>${esc(m[0])}</a>`;last=m.index+m[0].length;continue}
  out+=esc(text.slice(last,m.index))+`<a class="term" data-term="${item.slug}" href="${item.url}">${esc(m[0])}</a>`;last=m.index+m[0].length;
 }return deferPolicy?out+esc(text.slice(last)):contentLinkPolicy(out+esc(text.slice(last)));
}
function classFilterLinks(html,rule){
 if(!rule)return html;
 return html.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g,(anchor,label,index)=>!linkProtected(html,index)&&(rule===true||rule.includes(anchor.match(/data-term="([^"]+)"/)?.[1]))?label:anchor);
}

// Modül sayfalar/ayrinti
function renderBlocks(e,links=true){
 let spellContext=false;const text=t=>links?linked(t,e.slug,spellContext):esc(t);let html='',list=false;
 for(const b of (e.blocks||e.paragraphs.map(text=>({kind:'p',text})))){
  spellContext=b.kind==='table'&&(['Elf Soyları','Zebani Soyları','Adanmışlık Yemini Büyüleri','Yaşam Alemi Büyüleri','Zebani Büyüleri','Ejder Büyüleri'].includes(b.caption)||b.rows[0].includes('Küme Büyüleri'));
  if(b.kind!=='li'&&list){html+='</ul>';list=false}
  if(b.kind==='li'){if(!list){html+='<ul>';list=true}html+=`<li>${b.label?"<strong>"+esc(b.label)+"</strong> ":""}${text(b.text)}</li>`}
  else if(b.kind==='table')html+=`<div class="table-wrap"><table><caption>${esc(b.caption)}</caption><thead><tr>${b.rows[0].map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.slice(1).map(r=>'<tr>'+r.map(c=>`<td>${text(c)}</td>`).join('')+'</tr>').join('')}</tbody></table></div>`;
  else if(b.label)html+='<p><strong>'+esc(b.label)+'</strong> '+text(b.text)+'</p>';
  else{const m=b.text.match(/^([^.!?]{1,64}\.)( .*)$/); const label=!['buyu','sinif'].includes(e.category)&&m&&/^(?:Hız 0|Çevreden Habersiz|Hareketsiz|Kurtarma Atışları|Saldırı Atışları|Otomatik Kritik|Azalan Hız|Bitkinlik|Cezbedene|Sosyalleşmede|Benzer Silahlar|Hasar|Menzil|Yeterlilik|Rızası|Kararsız|Eylemsiz|Gafil Avlanma|Konsantrasyon Yok|Konuşamazsın|Etkisiz Halde|Saldırılar|Dönüşümler|Geçegen Düzlem|Görsel İllüzyonlar|Görünmezlik|Karanlık|Gizlenmiş|Hazırlıksız|Özel Hızlar|Hızındaki|Kavranma Durumu|Kavrama Sınırı|Kavramayı|Hareket Ettirilebilir|Dinlenmenin|Sağlık Puanı|Özel Özellikler|Başka Bir|Kabiliyet|Yaklaşamama|Görememe|Zırh Sınıfı|Duyamama|Silah Kuşanma|Saldırılar Arasında|Kavrama\.|İttirme|Cansız|Hasara|Zehirlenmeye|Bitkinliği|Tüm Sağlık|Boyut\.|Varlık Türü|Ahlaki Yönelim|Hız\.|Yetenekler|Dirençler|Bağışıklıklar|Ekipman|Duyular|Diller|Tehdit Derecesi|Özellikler|Aksiyonlar|Bonus Aksiyonlar|Reaksiyonlar|Saldırı Gösterimi|Kurtarma Atışı Etkilerinin|Kısıtlı Hareket|Z20 Testleri)/.test(m[1]);html+='<p>'+(label?'<strong>'+esc(m[1])+'</strong>'+text(m[2]):text(b.text))+'</p>'}
 }
 const rendered=contentLinkPolicy(classFilterLinks(html+(list?'</ul>':''),e.suppressedLinks),e.unlinkLabels||[]);
 if(e.category!=='ekipman')return rendered;
 const suppressed=new Set(['aksiyon','silah-ozelligi-muhimmat','macera-ekipmani-muhimmat']);
 if(e.weaponGroup==='Savaş')suppressed.add('silah');
 if(e.slug==='alet-demirci-aletleri')suppressed.add('silah-ozelligi-agir');
 return rendered.replace(/<a\b[^>]*data-term="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g,
  (anchor,slug,label)=>suppressed.has(slug)?label:anchor);
}
function equipmentDetail(entry){
 const price=entry.blocks.find(block=>block.label==='Fiyat.')?.text||entry.price;
 const omitted=new Set(['Fiyat.','Giyme.','Kuşanma.','Çıkarma.']);
 const blocks=entry.blocks.filter(block=>!omitted.has(block.label)&&
  (!block.label||block.label==='Ağırlık.'||!/^[\s—–-]*$/.test(block.text||'')));
 const facts=blocks.filter(block=>block.kind==='p'&&block.label&&block.label!=='Ayrıca bakınız:');
 const description=blocks.filter(block=>!facts.includes(block));
 const factBlocks=facts.map(block=>block.label==='Kategori.'&&entry.weaponGroup==='Savaş'
  ?{...block,text:block.text.replace(/^Savaş Silah(?=\s|$)/,'Savaş Silahı')}:block);
 return `<div class="equipment-detail"><div class="detail-head"><span class="badge">${esc(entry.type)}</span></div><div class="equipment-title"><h2>${esc(entry.name)}</h2>${price?`<div class="equipment-price"><strong>Fiyat.</strong> ${esc(price)}</div>`:''}</div><div class="equipment-facts">${renderBlocks({...entry,blocks:factBlocks})}</div>${renderBlocks({...entry,blocks:description})}</div>`;
}
function detail(e){if(e.category==='ekipman')return equipmentDetail(e);return `<div class="detail-head"><span class="badge">${e.type}</span><a href="${e.url}">Sayfayı aç</a></div><h2>${e.name}</h2>${e.prerequisite?'<p class="feat-meta"><strong>Gereklilik:</strong> '+esc(e.prerequisite)+'</p>':''}${e.category==='marifet'?'<p class="feat-meta">Tekrarlanabilir: '+(e.repeatable?'Evet':'Hayır')+'</p>':''}${e.category==='buyu'?'<p class="feat-meta">'+(e.level===0?'Temelbüyü':e.level+'. Seviye')+' · '+esc(e.school)+'</p>':''}${renderBlocks(e)}${e.category==='buyu'?'<div class="spell-footer"><p><strong>Sınıflar:</strong> '+e.classes.map(esc).join(', ')+'</p><p><strong>Konsantrasyon:</strong> '+(e.concentration?'Var':'Yok')+'</p></div>':''}${e.category==='tur'&&e.name==='İnsan'?'<aside class="notice"><div><h3>Sitedeki Köken Marifetleri</h3><p>'+ENTRIES.filter(f=>f.type==='Köken Marifeti').map(f=>`<a class="term" data-term="${f.slug}" href="${f.url}">${esc(f.name)}</a>`).join(' · ')+'</p></div></aside>':''}` }
function featCatalog(){return `<details class="glossary-guide feat-catalog"><summary>Tüm Marifetler Listesi</summary><p>Kalın yazılan marifetler SRB kapsamında değildir ve açıklamaları sitede yer almaz. * işaretli marifetler birden fazla kez seçilebilir.</p><div class="table-wrap"><table><thead><tr><th scope="col">Marifet</th><th scope="col">Kategori</th></tr></thead><tbody>${[...FEAT_CATALOG].sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(f=>{const entry=ENTRIES.find(e=>e.category==='marifet'&&e.name===f.name),name=esc(f.name)+(f.repeatable?' *':'');return '<tr><td>'+(entry?`<a class="term" data-term="${entry.slug}" href="${entry.url}">${name}</a>`:'<strong>'+name+'</strong>')+'</td><td>'+esc(f.category)+'</td></tr>'}).join('')}</tbody></table></div></details>`}
function alignmentIntro(){
 const traits=[['Ahlaken',['İş birlikçi','Sadık','Yargılayıcı','Sistemli']],['İyi',['Merhametli','Yardımsever','Dürüst','İyi kalpli']],['Kaotik',['Övüngen','Fevri','Asi','Kendine odaklı']],['Kötü',['Sahtekar','İntikamcı','Zalim','Açgözlü']],['Tarafsız',['Bencil','Çıkar gözetmeyen','Az konuşan','Faydacı']]];
 const definition=kayitOku('ahlaki-yonelim');
 return `<details class="glossary-guide"><summary>Ahlaki Yönelim Seçimi</summary>${renderBlocks(definition,false)}<p>Karakterin için bir ahlaki yönelim seçer ve karakter kağıdına yazarsın. D&amp;D’de oyuncu karakterlerinin kötü bir ahlaki yönelime sahip olmadığı varsayılır. Kötü bir karakter oluşturmadan önce ZE’ne danışmalısın.</p><p>Yönelim açıklamaları, o yönelime sahip varlıkların tipik davranışlarını tanımlar. Bireylerin davranışları bu tanımlardan farklılık gösterebilir.</p></details><details class="glossary-guide"><summary>Ahlaki Yönelim ve Kişilik</summary><p>Ahlaki yönelim, karakterinin kişiliğini, hedeflerini ve temel inançlarını şekillendirebilir. Bir yönelimi oluşturan iki unsuru göz önünde bulundurarak aşağıdaki listelerden karakterinin kişiliğine ilişkin ayrıntılar belirlemek için ilham alabilirsin.</p><div class="table-wrap"><table><caption>Ahlaki Yönelime Göre Kişilik Özellikleri</caption><thead><tr><th scope="col">Ahlaki Yönelim</th><th scope="col">1z4</th><th scope="col">Kişilik Özelliği</th></tr></thead><tbody>${traits.map(([name,items])=>items.map((trait,i)=>`<tr>${i===0?`<th scope="rowgroup" rowspan="4">${esc(name)}</th>`:''}<td>${i+1}</td><td>${esc(trait)}</td></tr>`).join('')).join('')}</tbody></table></div></details>`;
}
function languageIntro(){return `<details class="glossary-guide"><summary>Dil Seçimi</summary><p>Karakterin en az üç dil bilir: Ortak Dil ve genel dillerden seçtiğin veya zar atarak belirlediğin iki dil. Bir dili bilmek, o dilde iletişim kurabilmek, okuyabilmek ve yazabilmek anlamına gelir. Sınıfın ve diğer özelliklerin de sana ek diller kazandırabilir.</p><p>Genel diller, D&amp;D dünyalarında yaygın olarak kullanılır. Her oyuncu karakterinin bildiği Ortak Dil Sigil’de ortaya çıkmıştır. Diğer genel diller, D&amp;D dünyalarındaki en önemli türlerin ilk üyeleri arasında ortaya çıkmış ve zamanla geniş alanlara yayılmıştır.</p><p>Nadir diller gizli tutulur veya başka varoluş düzlemlerinden gelir. Bu nedenle Madde Düzlemindeki dünyalarda daha az yaygındır. Bazı özellikler karakterinin nadir bir dil öğrenmesini sağlar.</p><div class="table-wrap"><table><caption>Genel Diller</caption><thead><tr><th scope="col">1z12</th><th scope="col">Dil</th><th scope="col">Köken</th></tr></thead><tbody>${ENTRIES.filter(e=>e.category==='dil'&&e.type==='Genel Dil').sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(e=>`<tr><td>${esc(e.roll)}</td><td><a class="term" data-term="${e.slug}" href="${e.url}">${esc(e.name)}</a></td><td>${esc(e.origin)}</td></tr>`).join('')}</tbody></table></div></details>`}
function backgroundCatalog(){const names=['Alim','Asker','Çiftçi','Denizci','Gezgin','Katip','Muhafız','Münzevi','Mürit','Rehber','Soylu','Suçlu','Şarlatan','Şovmen','Tüccar','Zanaatkar'];return `<details class="glossary-guide background-catalog"><summary>Tüm Geçmişler</summary><p>Kalın yazılan geçmişler SRB kapsamında değildir ve açıklamaları sitede yer almaz.</p><div class="table-wrap"><table><thead><tr><th scope="col">Geçmiş</th></tr></thead><tbody>${names.sort((a,b)=>a.localeCompare(b,'tr')).map(name=>{const entry=ENTRIES.find(e=>e.category==='gecmis'&&e.name===name);return '<tr><td>'+(entry?`<a class="term" data-term="${entry.slug}" href="${entry.url}">${esc(name)}</a>`:'<strong>'+esc(name)+'</strong>')+'</td></tr>'}).join('')}</tbody></table></div></details>`}
function backgroundIntro(){return `<details class="glossary-guide"><summary>Geçmiş seçimi</summary><p>Geçmişin, maceraya atılmadan önceki hayatında seni şekillendiren ortamı ve uğraşı temsil eder.</p><p><strong>Kabiliyet Puanları.</strong> Geçmişinde belirtilen üç Kabiliyet Puanından birini 2, diğerini 1 artırabilir veya üçünü de 1 artırabilirsin. Bu artışlarla hiçbir puan 20'yi aşamaz.</p><p><strong>Marifet ve yeterlilikler.</strong> Geçmişin sana belirtilen Köken Marifetini, iki Yetenek Yeterliliğini ve bir Alet Yeterliliğini kazandırır.</p><p><strong>Ekipman.</strong> Belirtilen ekipman paketini veya 50 AS seçersin.</p></details>`}
function glossaryIntro(){return `<details class="glossary-guide"><summary>Sözlüğün kullanımı ve kısaltmalar</summary>${GLOSSARY_INTRO.paragraphs.map(p=>'<p>'+esc(p)+'</p>').join('')}<div class="table-wrap"><table><caption>Kısaltmalar</caption><thead><tr><th>Kısaltma</th><th>Türkçe</th></tr></thead><tbody>${GLOSSARY_INTRO.abbreviations.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')}</tbody></table></div></details>`}

// Modül filtreler/katalog
const ekipmanAlanlari = ['weaponGroup','weaponRange','mastery','armorGroup'];
function weaponFilters(base){return [['weaponGroup','Silah Grubu'],['weaponRange','Saldırı Türü'],['mastery','Ustalık'],['armorGroup','Zırh Türü']].map(([key,label])=>`<label>${label}<select id="${key}"><option value="">Seçiniz</option>${[...new Set(base.map(e=>e[key]).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr')).map(value=>`<option>${esc(value)}</option>`).join('')}</select></label>`).join('')}
function etkinAlanlar(alanlar) {
  return alanlar.map(key => [key, $('#'+key)?.value]).filter(([, deger]) => deger);
}
function equipmentMatches(entry, alanlar) {
  return alanlar.every(([key, deger]) => entry[key] === deger);
}
const SPELL_FILTERS=['spell-level','spell-school','spell-class','spell-time','spell-concentration','spell-ritual'];
function spellTime(e){return e.castingTime.startsWith('Bonus Aksiyon')?'Bonus Aksiyon':e.castingTime.startsWith('Reaksiyon')?'Reaksiyon':e.castingTime.startsWith('Aksiyon')?'Aksiyon':'Diğer'}
function spellFieldMatches(e,key,v=$('#'+key)?.value){if(!v)return true;return key==='spell-level'?String(e.level)===v:key==='spell-school'?e.school===v:key==='spell-class'?e.classes?.includes(v):key==='spell-time'?spellTime(e)===v:key==='spell-concentration'?e.concentration===(v==='yes'):e.ritual===(v==='yes')}
function spellMatches(e, alanlar = etkinAlanlar(SPELL_FILTERS)) {
  return alanlar.every(([key, deger]) => spellFieldMatches(e, key, deger));
}
function spellFilters(base){const select=(id,label,options)=>`<label>${label}<select id="${id}"><option value="">Seçiniz</option>${options.map(([value,text])=>`<option value="${esc(String(value))}">${esc(text)}</option>`).join('')}</select></label>`;const values=xs=>[...new Set(xs)].sort((a,b)=>a.localeCompare(b,'tr')).map(x=>[x,x]);return select('spell-level','Seviye',Array.from({length:10},(_,i)=>[i,i?i+'. Seviye':'Temelbüyü']))+select('spell-school','Okul',values(base.map(e=>e.school)))+select('spell-class','Sınıf',values(base.flatMap(e=>e.classes)))+select('spell-time','Yapma Süresi',values(base.map(spellTime)))+select('spell-concentration','Konsantrasyon',[['yes','Gerektirir'],['no','Gerektirmez']])+select('spell-ritual','Ritüel',[['yes','Ritüel yapılabilir'],['no','Ritüel yapılamaz']])}
function backgroundFilters(base){return `<select id="background-ability" aria-label="Kabiliyet"><option value="">Kabiliyet: Hepsi</option>${[...new Set(base.flatMap(e=>e.abilities))].sort((a,b)=>a.localeCompare(b,'tr')).map(a=>`<option>${esc(a)}</option>`).join('')}</select>`}

function katalogSuz(base, tur = $('#type')?.value) {
  const ekipman = etkinAlanlar(ekipmanAlanlari);
  const buyu = etkinAlanlar(SPELL_FILTERS);
  const sorgu = aramaSorgusu($('#local-search')?.value || '');
  const tekrar = $('#repeatable')?.value;
  const kabiliyet = $('#background-ability')?.value;
  return base.filter(e => adUyuyor(e, sorgu) &&
    (!tur || e.type === tur) && (!tekrar || e.repeatable === (tekrar === 'yes')) &&
    equipmentMatches(e, ekipman) && spellMatches(e, buyu) && (!kabiliyet || e.abilities?.includes(kabiliyet)));
}
function filtreleriUyarla(entry) {
 if(!adUyuyor(entry, aramaSorgusu($('#local-search')?.value||'')))$('#local-search').value='';
 if($('#type')?.value&&entry.type!==$('#type').value)$('#type').value='';
 if($('#repeatable')?.value&&entry.repeatable!==($('#repeatable').value==='yes'))$('#repeatable').value='';
 for(const key of ekipmanAlanlari){const input=$('#'+key);if(input?.value&&entry[key]!==input.value)input.value=''}
 if($('#background-ability')?.value&&!entry.abilities?.includes($('#background-ability').value))$('#background-ability').value='';

 for(const key of SPELL_FILTERS)if($('#'+key)&&!spellFieldMatches(entry,key))$('#'+key).value='';
}
function filtreleriBagla(base, render) {
 const yenile=()=>{katalogAdresFiltreleriniTemizle(path[0]);render()};
 for(const key of ekipmanAlanlari)if($('#'+key))$('#'+key).onchange=()=>{if(key==='armorGroup'&&$('#armorGroup').value){for(const other of ['weaponGroup','weaponRange','mastery'])$('#'+other).value='';if($('#type').value&&!base.some(e=>e.type===$('#type').value&&e.armorGroup===$('#armorGroup').value))$('#type').value=''}else if(key!=='armorGroup'&&$('#'+key).value){$('#armorGroup').value='';if($('#type').value!=='Silah')$('#type').value='Silah'}yenile()};

 for(const key of SPELL_FILTERS)if($('#'+key))$('#'+key).onchange=yenile;
 if($('#background-ability'))$('#background-ability').onchange=yenile;
 if($('#repeatable'))$('#repeatable').onchange=yenile;if($('#local-search'))$('#local-search').oninput=yenile;if($('#type'))$('#type').onchange=()=>{if(path[0]==='ekipman')for(const key of ekipmanAlanlari)$('#'+key).value='';yenile()};if($('#reset'))$('#reset').onclick=()=>{katalogAdresFiltreleriniTemizle(path[0]);for(const key of SPELL_FILTERS)if($('#'+key))$('#'+key).value='';if($('#background-ability'))$('#background-ability').value='';$('#local-search').value='';if($('#type'))$('#type').value='';if($('#repeatable'))$('#repeatable').value='';for(const key of ekipmanAlanlari)if($('#'+key))$('#'+key).value='';render()};if(path[0]==='marifet'&&new URLSearchParams(location.search).get('tur')==='dovus-stili')$('#type').value='Dövüş Stili Marifeti';const spellParams=new URLSearchParams(location.search);if(path[0]==='buyu'){for(const [param,id] of [['sinif','spell-class'],['seviye','spell-level']]){const value=spellParams.get(param);if(value!==null&&[...$('#'+id).options].some(o=>o.value===value))$('#'+id).value=value;}}const requestedCategory=new URLSearchParams(location.search).get('kategori');if($('#type')&&requestedCategory&&base.some(e=>e.type===requestedCategory))$('#type').value=requestedCategory;
}

// Modül sayfalar/siniflar
function classSubclasses(e){return e.subclasses||(e.subclass?[e.subclass]:[])}
function classRowFeatures(e,row,selected=null){
 const extra=selected?.features.filter(f=>(f.levels||[f.level]).includes(row.level))||[];
 const result=row.features.flatMap(name=>name==='Alt Sınıf Özelliği'&&extra.length?extra.map(f=>({name:f.name,id:f.id})): [{name,id:classFeatureTarget(e,row,name)}]);
 if(!row.features.includes('Alt Sınıf Özelliği'))for(const f of extra)result.push({name:f.name,id:f.id});
 return result.map(f=>f.id?`<a href="#${f.id}">${esc(row.featureLabels?.[f.name]||f.name)}</a>`:esc(row.featureLabels?.[f.name]||f.name)).join(', ');
}
function classFeatureTarget(e,row,name){
 if(name==='Alt Sınıf Özelliği')return classSubclasses(e).flatMap(sub=>sub.features).find(f=>f.level===row.level)?.id||'subclass-options';
 return e.features.find(f=>f.name===name&&f.level===row.level)?.id||e.features.find(f=>f.name===name)?.id;
}
function classProgressionTable(e){
 const columns=e.progressionColumns||[{key:'rage',label:'Hiddet'},{key:'rageDamage',label:'Hiddet Hasarı'},{key:'mastery',label:'Silah Ustalığı'}];
 const spellSlots=e.progression.some(r=>Array.isArray(r.slots));
 const slotCount=Math.max(0,...e.progression.map(r=>r.slots?.length||0));
 const headers=['Seviye','Yeterlilik Bonusu','Sınıf Özellikleri',...columns.map(c=>c.label)];
 return `<div class="table-wrap class-table ${spellSlots?'spell-progression':e.invocations?'pact-progression':''}" tabindex="0" role="region" aria-label="${esc(e.name)} seviye tablosu"><table><thead><tr>${headers.map(t=>`<th scope="col" ${spellSlots?'rowspan="2"':''}>${t==='Sınıf Özellikleri'?esc(t):t.split(' ').map(esc).join('<br>')}</th>`).join('')}${spellSlots?`<th scope="colgroup" colspan="${slotCount}">Büyü Seviyesi Başına Büyü Yuvası Sayısı</th>`:''}</tr>${spellSlots?'<tr>'+Array.from({length:slotCount},(_,i)=>`<th scope="col">${i+1}</th>`).join('')+'</tr>':''}</thead><tbody>${e.progression.map(r=>`<tr data-row-level="${r.level}"><th scope="row">${r.level}</th><td>${r.proficiency}</td><td>${classRowFeatures(e,r)||'—'}</td>${columns.map(c=>`<td>${esc(String(r[c.key]??'—'))}</td>`).join('')}${spellSlots?r.slots.map(n=>`<td class="spell-slot">${n||'—'}</td>`).join(''):''}</tr>`).join('')}</tbody></table></div>`;
}
function classPage(e){

 const subclasses=classSubclasses(e);let selectedSubclass=null;
 const section=f=>`<section class="class-feature" id="${f.id}" data-level="${f.level}" data-name="${esc(f.name)}"><div class="feature-title"><span class="level-mark">${f.level}. Seviye</span><h3>${esc(f.name)}</h3></div>${renderBlocks({...e,blocks:f.blocks,suppressedLinks:f.suppressedLinks})}</section>`;
 if(!main.firstElementChild) main.innerHTML=crumb('Sınıf')+`<h1 class="page-title">Sınıf</h1><div class="class-layout"><aside class="class-sidebar"><div class="class-controls"><label for="class-picker">Sınıf</label><select id="class-picker">${ENTRIES.filter(x=>x.category==='sinif').sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(x=>`<option value="${x.url}" ${x.slug===e.slug?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div><nav class="class-toc" aria-label="Sınıf içindekiler"><div class="toc-heading">Sınıf Özellikleri</div>${e.features.map(f=>`<a class="feature-nav" data-feature="${f.id}" href="#${f.id}"><span>${f.level}</span>${esc(f.name)}</a>`).join('')}<details class="toc-subclasses"><summary>Alt Sınıflar</summary>${subclasses.map((sub,i)=>`<details class="toc-subclass" data-subclass-menu="${i}"><summary>${esc(sub.name)}</summary><div class="toc-subclass-features">${sub.features.map(f=>`<a class="feature-nav" data-feature="${f.id}" href="#${f.id}"><span>${f.level}</span>${esc(f.name)}</a>`).join('')}</div></details>`).join('')}</details></nav></aside><article class="detail class-detail"><section id="genel-bakis"><div class="class-heading"><div><span class="badge">Sınıf</span><h2>${esc(e.name)}</h2></div><span class="class-emblem" aria-hidden="true">${sinifSimgesi(e)}</span></div><div class="class-traits">${e.traits.map(([k,v])=>`<div><h3>${esc(k)}</h3><p>${esc(v)}</p></div>`).join('')}</div><h3>Başlangıç Ekipmanı</h3><p>${linked(e.equipment,e.slug)}</p><details class="class-description"><summary>${esc(e.name)} Hakkında</summary>${renderBlocks(e)}</details><div class="class-start"><div><h3>1. Seviye Karakter İken</h3><ul>${e.starting.map(t=>`<li>${linked(t,e.slug)}</li>`).join('')}</ul></div><div><h3>Çoklu Sınıf ile</h3><ul>${e.multiclass.map(t=>`<li>${linked(t,e.slug)}</li>`).join('')}</ul></div></div>${e.metamagic?`<details class="class-description invocation-options"><summary>Büyüötesi Seçenekleri</summary>${[...e.metamagic].sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(option=>`<details class="invocation-option"><summary>${esc(option.name)}</summary>${renderBlocks({...e,blocks:option.blocks})}</details>`).join('')}</details>`:''}${e.invocations?`<details class="class-description invocation-options"><summary>Mistik Çağrı Seçenekleri</summary>${[...e.invocations].sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(inv=>`<details class="invocation-option"><summary>${esc(inv.name)}</summary>${renderBlocks({...e,blocks:inv.blocks})}</details>`).join('')}</details>`:''}${(e.supplements||[]).map(info=>`<details class="class-description"><summary>${esc(info.name)}</summary>${renderBlocks({...e,blocks:info.blocks,suppressedLinks:info.suppressedLinks})}</details>`).join('')}</section><section id="seviye-tablosu"><h2 class="class-section-title">${esc(e.name)} Özellikleri</h2>${classProgressionTable(e)}</section><div class="subclass-options" id="subclass-options" role="group" aria-labelledby="subclass-label"><span id="subclass-label">Alt Sınıflar:</span>${subclasses.map((sub,i)=>`<button type="button" data-subclass="${i}" aria-pressed="false" aria-controls="seviye-tablosu">${esc(sub.name)}</button>`).join('')}</div><section id="sinif-ozellikleri"><h2 class="class-section-title">Sınıf Özellikleri</h2>${e.features.map(section).join('')}</section>${subclasses.map((sub,i)=>`<section class="class-subclass" id="${i?"alt-sinif-"+i:"alt-sinif"}"><span class="badge">Alt Sınıf</span><h2 class="class-section-title">${esc(sub.name)}</h2><p>${esc(sub.intro)}</p>${sub.features.map(section).join('')}</section>`).join('')}</article></div>`;
 // Önceden oluşturulmuş sayfadaki simgeyi güncel sınıf çizimiyle eşitle.
 else {const emblem=main.querySelector('.class-emblem');if(emblem)emblem.innerHTML=sinifSimgesi(e);}
 document.querySelectorAll('[data-subclass]').forEach(button=>button.onclick=()=>{
  const choice=subclasses[Number(button.dataset.subclass)];selectedSubclass=selectedSubclass===choice?null:choice;
  document.querySelectorAll('[data-subclass]').forEach(b=>b.setAttribute('aria-pressed',String(subclasses[Number(b.dataset.subclass)]===selectedSubclass)));
  document.querySelectorAll('[data-subclass-menu]').forEach(menu=>menu.open=subclasses[Number(menu.dataset.subclassMenu)]===selectedSubclass);
  if(selectedSubclass)$('.toc-subclasses').open=true;
  for(const row of e.progression)document.querySelector(`[data-row-level="${row.level}"] td:nth-child(3)`).innerHTML=classRowFeatures(e,row,selectedSubclass);
 });
 $('#class-picker').onchange=event=>location.href=event.target.value;
 const toc=$('.class-toc'),tocLinks=[...toc.querySelectorAll('a[href^="#"]')];
 history.scrollRestoration='manual';
 let activeSection=null,scrollFrame=0,hedef=null,hedefZamani=0;
 const sections=tocLinks.map(link=>document.getElementById(gezinmeHash(link.hash))).filter(section=>section&&!section.hidden);
 function markSection(id){
  if(activeSection===id)return;activeSection=id;
  for(const link of tocLinks){const active=link.hash==='#'+id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}
  const active=tocLinks.find(link=>link.hash==='#'+id);
  for(const menu of toc.querySelectorAll('details'))menu.classList.toggle('contains-active',!!menu.querySelector('a.active'));
  let visibleActive=active;for(let parent=active?.parentElement;parent&&parent!==toc;parent=parent.parentElement)if(parent.tagName==='DETAILS'&&!parent.open)visibleActive=parent.querySelector('summary');
  gezinmeSatiriniGoster(toc,visibleActive);
 }
 function trackSection(){
  scrollFrame=0;
  if(hedef)return;
  const current=gezinmeBolumu(sections,innerHeight*.5,innerHeight,scrollY>0&&innerHeight+scrollY>=document.documentElement.scrollHeight-4);
  markSection(current?.id||'');
 }
 function scheduleTracking(){if(!scrollFrame)scrollFrame=requestAnimationFrame(trackSection)}
 function cancelTarget(){hedef=null;clearTimeout(hedefZamani);scheduleTracking()}
 window.addEventListener('scroll',scheduleTracking,{passive:true});
 window.addEventListener('resize',cancelTarget);
 window.addEventListener('wheel',cancelTarget,{passive:true});
 window.addEventListener('touchstart',cancelTarget,{passive:true});
 window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)&&!event.target.closest('input,select,textarea,button,summary'))cancelTarget()});
 new ResizeObserver(scheduleTracking).observe($('.class-detail'));
 function navigate(id,record=true){
  const target=document.getElementById(id);if(!target||!$('.class-detail').contains(target))return false;
  const link=tocLinks.find(a=>a.hash==='#'+id);
  for(let parent=link?.parentElement;parent&&parent!==toc;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
  hedef=id;clearTimeout(hedefZamani);markSection(link?id:'');if(link)gezinmeSatiriniGoster(toc,link);
  if(record&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
  window.scrollTo({top:Math.max(0,window.scrollY+target.getBoundingClientRect().top-(parseFloat(getComputedStyle(target).scrollMarginTop)||0)),behavior:'instant'});
  // Tarayıcının gecikmeli scroll olayında doğrudan seçimi koru.
  hedefZamani=setTimeout(()=>{hedef=null},150);
  return true;
 }
 window.addEventListener('scrollend',()=>{hedef=null;clearTimeout(hedefZamani)});
 scheduleTracking();
 main.addEventListener('click',event=>{const a=event.target.closest('a[href^="#"]');if(!a||!normalTiklama(event))return;if(navigate(gezinmeHash(a.hash)))event.preventDefault()});
 window.addEventListener('popstate',()=>requestAnimationFrame(()=>navigate(gezinmeHash(location.hash)||'genel-bakis',false)));
 if(location.hash)navigate(gezinmeHash(location.hash),false);
}

// Modül sayfalar/yonlendirme
const path=location.pathname.replace(/^\/kilavuz(?:\/|$)/,'/').split('/').filter(Boolean),main=$('#main');
const crumb=label=>`<div class="crumb"><a href="/kilavuz/">Ana Sayfa</a> / ${label}</div>`;
if(SITE_PAGES[path[0]]||path[0]==='maceracilar-loncasi'){const page=SITE_PAGES[path[0]]||SITE_PAGES.hakkimizda;if(!main.firstElementChild) main.innerHTML=crumb(page.title)+page.html}
else if(!path.length){if(!main.firstElementChild) main.innerHTML=`<div class="intro"><div><div class="eyebrow">Maceracılar Loncası</div><h1>D&D Türkçe Kılavuz</h1></div></div><section><div class="section-title"><h2>Oyuncular</h2></div><div class="cards">${cards(CATEGORIES.slice(0,8))}</div></section><section><div class="section-title"><h2>Zindan Efendileri</h2></div><div class="cards dm">${cards(CATEGORIES.slice(8))}</div></section>${anaAraclar()}<aside class="notice"><div><h3>Sistem Referans Belgesi</h3><p>Oyuncu veya Zindan Efendisi olarak ihtiyaç duyacağınız temel oyun kuralları.</p></div><a href="/kilavuz/sistem-referans-belgesi/">SRB'yi aç</a></aside><aside class="notice"><div><h3>Bir Öneriniz mi Var?</h3><p>Kılavuzu daha iyi hale getirmek için önerilerinizi bizimle paylaşın.</p></div><a href="https://discord.gg/VxMMdzkYhG" target="_blank" rel="noopener noreferrer">Bize Katılın</a></aside>`}
else if(path[0]==='buyulu-esyalar'){magicCatalog()}
else if(path[0]==='varliklar'){creatureCatalog()}
else if(path[0]==='sistem-referans-belgesi'){srbPage(path[1])}
else if(path[0]==='sinif'){const e=ENTRIES.find(e=>e.category==='sinif'&&e.url===location.pathname)||ENTRIES.find(e=>e.category==='sinif');classPage(e)}
else if(path[1]&&adresleOku(location.pathname)){const e=adresleOku(location.pathname);if(!main.firstElementChild) main.innerHTML=crumb(e.name)+`<article class="detail single">${detail(e)}</article>`}
else if(['kurallar-sozlugu','durumlar','ahlaki-yonelim','marifet','ekipman','gecmis','tur','buyu','dil'].includes(path[0])){const base=katalogOku(path[0]);
const title=path[0]==='durumlar'?'Durumlar':path[0]==='ahlaki-yonelim'?'Ahlaki Yönelim':path[0]==='marifet'?'Marifet':path[0]==='ekipman'?'Ekipman':path[0]==='gecmis'?'Geçmiş':path[0]==='tur'?'Tür':path[0]==='buyu'?'Büyü':path[0]==='dil'?'Dil':'Kurallar Sözlüğü';if(!main.firstElementChild) main.innerHTML=crumb(title)+`<h1 class="page-title">${title}</h1>${path[0]==='kurallar-sozlugu'?glossaryIntro():path[0]==='marifet'?featCatalog():path[0]==='gecmis'?backgroundIntro()+backgroundCatalog():path[0]==='dil'?languageIntro():path[0]==='ahlaki-yonelim'?alignmentIntro():''}<div class="workspace"><section class="listbox" aria-label="Madde listesi">${path[0]==='tur'?'':`<div class="filters${path[0]==='ekipman'?' equipment-filters':path[0]==='buyu'?' spell-filters':''}"${path[0]==='ahlaki-yonelim'?' hidden':''}><input id="local-search" type="search" placeholder="Ara" aria-label="Maddelerde ara"><div class="filter-row">${path[0]==='buyu'?'':`${path[0]==='ekipman'?'<label>Kategori':''}<select id="type" aria-label="${path[0]==='ekipman'?'Kategori':'Madde türü'}"><option value="">${path[0]==='ekipman'?'Seçiniz':'Hepsi'}</option>${[...new Set(base.map(e=>e.type))].sort((a,b)=>a.localeCompare(b,'tr')).map(t=>'<option>'+t+'</option>').join('')}</select>${path[0]==='ekipman'?'</label>':''}`}${path[0]==='marifet'?'<select id="repeatable" aria-label="Tekrarlanabilirlik"><option value="">Tekrarlanabilirlik: Hepsi</option><option value="yes">Tekrarlanabilir</option><option value="no">Bir kez seçilebilir</option></select>':''}${path[0]==='ekipman'?weaponFilters(base):''}${path[0]==='gecmis'?backgroundFilters(base):''}${path[0]==='buyu'?spellFilters(base):''}${path[0]==='buyu'?'</div><button id="reset" class="magic-reset">Sıfırla</button>':`<button id="reset"${path[0]==='ekipman'?' class="magic-reset"':''}>Sıfırla</button></div>`}</div>`}<div class="entry-list"></div></section><article id="detail" class="detail"></article></div>`;const kategoriBasligi=document.title;let selected=base.find(e=>e.slug===gezinmeHash(location.hash))?.slug||base[0]?.slug;function katalogBasligi(e){
 const ad=['buyu-aksiyon','silah-ozelligi-erisim'].includes(e.slug) ? e.name+' ('+e.type+')' : e.name;
 return ad+' | '+kategoriBasligi;
}
const filtreleriSakla=katalogFiltreHafizasi(path[0],main.querySelector?.('.filters'));
const liste=$('.entry-list');
const listeyiGoster=katalogListesi(liste,(e,etkin)=>`<button class="entry-button ${e===etkin?'active':''}" data-id="${e.slug}" aria-pressed="${e===etkin}">${e.name}<small>${e.category==='buyu'?(e.level===0?'Temelbüyü':e.level+'. Seviye')+' · '+e.school:e.category==='ahlaki-yonelim'?(e.abbreviation||''):e.type}</small></button>`,'<div class="empty">Eşleşen madde bulunamadı.</div>');
liste.onclick=olay=>{
 const satir=olay.target.closest('.entry-button[data-id]');
 if(!satir || (satir.href && !normalTiklama(olay)))return;
 olay.preventDefault();selectEntry(satir.dataset.id);
};
const ilkSatir=liste.querySelector?.('.active');
let sonMadde=ilkSatir?base.find(e=>e.slug===ilkSatir.dataset.id):null;
function render(){filtreleriSakla();const type=$('#type')?.value || '';if(path[0]==='ekipman'){for(const key of ['weaponGroup','weaponRange','mastery'])$('#'+key).closest('label').hidden=!!type&&type!=='Silah';$('#armorGroup').closest('label').hidden=!!type&&!['Zırh','Kalkan'].includes(type)}const arr=katalogSuz(base, type);
if(!arr.some(e=>e.slug===selected))selected=arr[0]?.slug;const secim=arr.find(e=>e.slug===selected);
const baslik=secim&&secim.slug===location.hash.slice(1);
document.title=baslik ? katalogBasligi(secim) : kategoriBasligi;
listeyiGoster(arr,secim);
if(sonMadde!==secim){
 sonMadde=secim;
 $('#detail').innerHTML=selected?detail(secim):'<p>Farklı bir arama deneyebilirsin.</p>';
}
}function selectEntry(slug,record=true){
 const entry=base.find(e=>e.slug===slug);
 if(!entry){const target=kayitOku(slug);if(target)location.assign('/kilavuz'+(target.category?'/'+target.category+'/':'/kurallar-sozlugu/')+'#'+encodeURIComponent(slug));return}
 // Clear only filters that would hide the destination.
 filtreleriUyarla(entry);
 if(record&&location.hash.slice(1)!==slug)history.pushState(null,'','#'+encodeURIComponent(slug));
 selected=slug;$('#preview').hidden=true;render();
 const row=$('.entry-button.active'),list=$('.entry-list');
 if(row){const r=row.getBoundingClientRect(),l=list.getBoundingClientRect();list.scrollTo({top:list.scrollTop+r.top-l.top-(list.clientHeight-r.height)/2,behavior:'smooth'})}
 const panel=$('#detail');if(panel.getBoundingClientRect().top<0||panel.getBoundingClientRect().top>innerHeight)panel.scrollIntoView({block:'start',behavior:'smooth'});
 }
 main.addEventListener('click',event=>{
 const link=event.target.closest('a[data-term]');
 if(!link||!normalTiklama(event))return;
 event.preventDefault();if(link.closest('.feat-catalog, .background-catalog'))link.closest('details').open=false;selectEntry(link.dataset.term);
 });
 window.addEventListener('popstate',()=>{const hedef=base.find(e=>e.slug===gezinmeHash(location.hash));if(hedef)selectEntry(hedef.slug,false);else render()});
 filtreleriBagla(base, render);
 if(location.hash&&base.some(e=>e.slug===gezinmeHash(location.hash)))selectEntry(gezinmeHash(location.hash),false);else render()}
else{const cat=CATEGORIES.find(c=>c[0]===path[0]);let name=path[0]==='sistem-referans-belgesi'?'Sistem Referans Belgesi':cat?.[1]||(path[0]==='maceracilar-loncasi'?'Maceracılar Loncası':'Sayfa bulunamadı');if(!main.firstElementChild) main.innerHTML=crumb(name)+`<h1 class="page-title">${name}</h1><div class="placeholder">${cat?icon(cat[2]):''}<h2>${path[0]==='ze-ekrani'?'Yakında':'Bu bölüm hazırlanıyor'}</h2><p>İçeriği birlikte adım adım oluşturuyoruz.</p><a href="/kilavuz/">Ana sayfaya dön →</a></div>`;document.querySelector('.placeholder svg')?.setAttribute('width','48')}

// Modül bilgi-pencereleri/terimler
let timer, bekleyenTerim, sonIstek;
function onizlemeyiKapat() {
  clearTimeout(timer);
  bekleyenTerim?.removeAttribute('aria-describedby');
  bekleyenTerim = null;
  sonIstek = null;
  $('#preview').hidden = true;
}
async function showPreview(a) {
  clearTimeout(timer);
  if (bekleyenTerim !== a) onizlemeyiKapat();
  // Aynı bağlantıda üst üste gelen olaylardan yalnızca sonuncusu pencereyi açar.
  const istek = sonIstek = {};
  bekleyenTerim = a;
  const e = kayitOku(a.dataset.term);
  if (!e) return;
  if (!e.blocks && !e.paragraphs && typeof ayrintiYukle === 'function') {
    $('#preview').hidden = true;
    try { await ayrintiYukle(e); }
    catch { return; }
    if (sonIstek !== istek || !a.isConnected) return;
  }
  if (!e.blocks && !e.paragraphs) return;
  const box=$('#preview');box.innerHTML=`<span class="badge">${e.type}</span><h3>${e.name}</h3>${renderBlocks(e,false)}`;box.hidden=false;
  a.setAttribute('aria-describedby','preview');
  const r=a.getBoundingClientRect();box.style.left=Math.max(12,Math.min(r.left,innerWidth-box.offsetWidth-12))+'px';box.style.top=(r.bottom+box.offsetHeight+12<innerHeight?r.bottom+8:Math.max(12,r.top-box.offsetHeight-8))+'px'}

document.addEventListener('mouseover', e => {
  const a=e.target.closest('.term[data-term]');
  if(a) showPreview(a);
});
document.addEventListener('focusin', e => {
  if(e.target.matches('.term[data-term]')) showPreview(e.target);
});
document.addEventListener('mouseout', e => {
  if(bekleyenTerim && e.target.closest('.term[data-term]') === bekleyenTerim) {
    clearTimeout(timer);
    if (bekleyenTerim === document.activeElement) return;
    timer=setTimeout(onizlemeyiKapat,180);
  }
});
document.addEventListener('focusout', e => {
  if(e.target === bekleyenTerim) onizlemeyiKapat();
});
document.addEventListener('keydown', e => {
  if(e.key==='Escape') onizlemeyiKapat();
});
$('#preview').onmouseenter=()=>clearTimeout(timer);
$('#preview').onmouseleave=()=>{if (bekleyenTerim !== document.activeElement) onizlemeyiKapat()};

// Modül ortak/liste
const catalogList = main.querySelector('.workspace .entry-list');
if (catalogList) {
  catalogList.addEventListener('keydown', olay => {
    if (olay.key === ' ' && olay.target.matches('a.entry-button')) {
      olay.preventDefault();
      olay.target.click();
    }
  });
  const updateListTop = () => {
    const top = Math.ceil(catalogList.getBoundingClientRect().top + window.scrollY);
    if (catalogList.style.getPropertyValue('--catalog-list-top') !== top + 'px') {
      catalogList.style.setProperty('--catalog-list-top', top + 'px');
    }
  };
  // İlk ölçümü HTML yapar. Yazı tipleri yüklenince yeniden ölç.
  if (!catalogList.style.getPropertyValue('--catalog-list-top')) updateListTop();
  const filters = catalogList.previousElementSibling;
  if (filters?.classList.contains('filters')) {
    new ResizeObserver(updateListTop).observe(filters);
  }
  window.addEventListener('resize', updateListTop);
  document.fonts.ready.then(updateListTop);
}

// Modül bilgi-pencereleri/kitaplar
// Kitap adlarını sonradan açılan içeriklerde de işaretle.
(() => {
  const books = new Map([
    ['Oyuncu El Kitabı', "Player's Handbook"],
    ['Yaratık Kılavuzu', 'Monster Manual'],
    ['Zindan Efendisi Rehberi', "Dungeon Master's Guide"]
  ]);
  const pattern = /(?<!\p{L})(Oyuncu El Kitabı|Yaratık Kılavuzu|Zindan Efendisi Rehberi)(?!\p{L})/gu;
  function mark(node) {
    if (node.nodeType !== Node.TEXT_NODE || !node.parentElement ||
        node.parentElement.closest('[data-kitap],script,style,textarea,select,[contenteditable]')) return;
    const parts = node.data.split(pattern);
    if (parts.length === 1) return;
    const fragment = document.createDocumentFragment();
    parts.forEach((part, i) => {
      if (i % 2 === 0) {
        if (part) fragment.append(part);
        return;
      }
      const book = document.createElement('span');
      book.dataset.kitap = '';
      book.title = books.get(part);
      book.textContent = part;
      if (!node.parentElement.closest('a,button,#preview')) {
        book.tabIndex = 0;
        book.setAttribute('aria-label', part + ' (' + book.title + ')');
        book.setAttribute('role','note');
        book.onfocus = () => {
          onizlemeyiKapat();
          const kutu = $('#preview'), r = book.getBoundingClientRect();
          kutu.textContent = book.title;
          kutu.hidden = false;
          kutu.style.left = Math.max(12, Math.min(r.left, innerWidth - kutu.offsetWidth - 12)) + 'px';
          kutu.style.top = (r.bottom + kutu.offsetHeight + 12 < innerHeight ? r.bottom + 8 : r.top - kutu.offsetHeight - 8) + 'px';
        };
        book.onblur = onizlemeyiKapat;
      }
      fragment.append(book);
    });
    node.replaceWith(fragment);
  }
  function scan(root) {
    if (root.nodeType === Node.TEXT_NODE) return mark(root);
    if (root.nodeType !== Node.ELEMENT_NODE || !root.isConnected) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(mark);
  }
  scan(document.body);
  new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'characterData') mark(record.target);
      else record.addedNodes.forEach(scan);
    }
  }).observe(document.body, {childList:true, subtree:true, characterData:true});
})();
