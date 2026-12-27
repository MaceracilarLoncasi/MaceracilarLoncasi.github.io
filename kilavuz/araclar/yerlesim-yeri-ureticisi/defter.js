import isimKulturleri from '../odk-ureticisi/isim-kulturleri.js';
import profiller from './varlik-profilleri.js';
import {renderOdk,odkMetni} from '../odk-ureticisi/kagit.js?v=ze-2';
import { kapakKaydet,kapakGecerli,kapakKesiti,yerlesimOzellikleri,ozellikEkonomisi,ozellikOnerileri,haritaRenkleriKaydet,haritaEtiketDuzenlemeleriKaydet,haritaAraziDuzenlemeleriKaydet,haritaSuDuzenlemeleriKaydet,haritaTarimDuzenlemeleriKaydet,haritaAgacTemizlemeYamalari,haritaBitkiDuzenlemeleriKaydet,haritaSurDuzenlemesiKaydet,haritaYolDuzenlemeleriKaydet, haritaBinaDuzenlemeleriKaydet, yonetimBicimleri, guvenlikDurumlari, guvenlikTehditleri, yonetimGorevleri, yonetimGorevAdi, yonetimTamZamanli, yonetimDefteriTaslagi, yonetimDefteriKaydet, yonetimSayilari, ekonomiDefteriTaslagi, ekonomiDefteriKaydet, ekonomiDefteriOnerileri, ticaretMalGruplari, calisanKaydet, mekanEkonomiUrunleri, yerlesimKayitlariniSil, mekanSorumlusuAta, yerlesimYedegiOlustur, yerlesimYedegiOku, yerlesimYedeginiEkle, elleMekanTipleri, elleRastgeleYas, elleRastgeleMeslek, evHaneAta, elleYerKaydet, elleHaneKisiKaydet, elleKayitlariYukle, kisiAyrintilari, kisiAyrintisiKaydet, uygunProfil, bagEtiketleri, haneleriAdlandir, kisiOdkOlustur, turler, yerlesimAdiOlustur,yerlesimAdKulturu,yerlesimKulturAdiUret, nufusGecerli, yerlesimOlustur, yerlesimKaydiniDuzenle, kayitDuzenlemeleriniUygula, kisiSayfaKapasitesi, kisileriFiltrele, haneFiltreSecenekleri, olayKaydet, olaySil, olayKategorileri, olayTurleri, olayDurumlari, olaylariFiltrele, mekanUrunleri, sakinTurleri, varsayilanTurDagilimi, turSayilari, turOraniDegistir, gercekTurSayilari, iklimTurleri, cografyaAyarlari, cografyaEtiketleri, gecimKaynaklari, ticaretYogunluklari, gecimOnerileri, gecimSecimleri, ekonomiAyarlari, araziOnerileri, uretimKaynaklariOlustur, yerlesimUretimKaynaklari, ticaretKayitlariOlustur, yerlesimTicaretKayitlari } from './defter-verisi.js?v=yerlesim-adlari-1';

import {mimariTurleri,mimariTuru,haritaZeminPaleti,haritaKatmanTuru,etiketTurleri,etiketSimgeleri,etiketHedefleri,etiketHedefRef,haritaEtiketBul,haritaEtiketSVG,etiketSurukleAdimi,ETIKET_SINIRI,araziOrnegi,araziIslemleri,araziReferans,haritaAraziAdayi,araziYamacSiniri,ARAZI_YAMA_SINIRI,haritaSuBul,suReferans,suAdi,suTurleri,suLejant,suBicimi,suOlculeri,suTutamaclari,suDuzenlenebilirKoseler,suKoseTasi,suNehirGenislet,suAkarsuCiz,suCokgenGecerli,SU_YAMA_SINIRI,haritaTarimBul,tarimReferans,tarimGeometri,tarimUrunleri,TARIM_YAMA_SINIRI,haritaBitkiBul,haritaBitkiFirca,bitkiTurleri,BITKI_YAMA_SINIRI,haritaSurTaslagi,haritaSurTemeli,haritaSurOrani,haritaSurNoktasi,haritaSavunmaBul,haritaYolBul,haritaYolCizimAdimi,haritaYolAdayi,yolTurleri,haritaBinaDonusumu,haritaYerKonumuSec,haritaDuzenlemeleriUygula,haritaKayitTemeli,haritaHanePlani,haritaHaneTemeliKaydet,haritaDuzenlemeVar,haritaSVG,haritaBinaBul,haritaBolgeBul,haritaKapiBul,bolgeTurleri,kirsalLejant,surTurleri} from './harita-vektor.js?v=zemin-2';

const arac = document.getElementById('yd-arac');
const bul = ad => document.getElementById('yd-' + ad);
const form = bul('form');
const depolama = 'lonca-yerlesim-defteri-v1';
const sayi = new Intl.NumberFormat('tr-TR');
const bolumAdlari = { genel: 'Genel Bakış', ekonomi:'Ekonomi', yonetim:'Yönetim ve Güvenlik', harita:'Harita', yerler: 'Yerler', haneler: 'Haneler', kisiler: 'Kişiler', olay: 'Olaylar', notlar: 'Notlar' };

let kayitlar = [];
let klasor = null;
let secili = null;
let acikKayit = null;
let veri = null;
const elleModu=()=>veri?.ayar.odkModu==='elle';
const sayfalar = { haneler: 0, kisiler: 0 };
let kisiSayfaLimit=24,kisiListeGozlem=null,kisiListeYenile=null;
const filtreler={yerler:'',yerKategori:'',haneler:'',kisiler:'',meslek:'',yas:'',hane:'',tur:''};
let listeModu='kart', aktifBolum='genel', adim=0;
let inspectorSelected=null;
let silmeBolumu=null;
const silmeSecimi=new Set();
let silmeSayaci=null,silmeOnay=null;
let duzenlemeHedefi=null;
let olayHedefi=null;
let olayKisiSecimi=new Set();
const olayFiltreleri={kategori:"",tur:"",durum:""};
let motorSozu;
let yerlesimMotoru;
let kisiler = new Map();
let haneAdSayilari = new Map();
let haneIndex=new Map();
let yerlesimIslemi = 0;

function eleman(tur, metin, sinif) {
  const e = document.createElement(tur);
  if (metin != null) e.textContent = metin;
  if (sinif) e.className = sinif;
  return e;
}

function dugme(metin, islem, sinif) {
  const e = eleman('button', metin, sinif);
  e.type = 'button';
  e.addEventListener('click', islem);
  return e;
}

// Küçük işlev simgeleri; çizgi biçimi kılavuzun mavi araç simgeleriyle uyumlu.
const simgeler={
 coins:'M20 7c0 2.2-3.6 4-8 4S4 9.2 4 7s3.6-4 8-4 8 1.8 8 4z M4 7v5c0 2.2 3.6 4 8 4s8-1.8 8-4V7 M4 12v5c0 2.2 3.6 4 8 4s8-1.8 8-4v-5',
 download:'M12 3v12 M7 10l5 5 5-5 M4 16v5h16v-5',upload:'M12 16V3 M7 8l5-5 5 5 M4 16v5h16v-5',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
 dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 dice:'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z M7 7h.01 M17 7h.01 M12 12h.01 M7 17h.01 M17 17h.01',
 folder:'M3 5h7l2 3h9v12H3z', plus:'M12 5v14M5 12h14',
 house:'M3 11 12 3l9 8 M5 10v11h14V10 M10 21v-7h4v7',
 users:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M17 4a4 4 0 0 1 0 7 M22 21v-2a4 4 0 0 0-3-4',
 store:'M4 10 6 3h12l2 7 M3 10h18 M5 10v11h14V10 M9 21v-7h6v7',
 scroll:'M6 3h12v16H6z M9 7h6 M9 11h6 M9 15h4',
 notes:'M5 3h14v18H5z M9 7h6 M9 11h6 M9 15h4',
 library:'M3 4h5v16H3z M10 4h5v16h-5z M17 5l4-1 3 15-4 1z',
 grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 list:'M4 5h16 M4 12h16 M4 19h16', trash:'M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
 expand:'M9 3H3v6 M15 3h6v6 M3 15v6h6 M21 15v6h-6',close:'M6 6l12 12 M18 6 6 18',
 beer:'M5 4h12v16H5z M17 8h3v7h-3 M9 8v8 M13 8v8',
 anvil:'M2 7h20l-5 5h-4v4l4 4H7l4-4v-4H7z',
 anchor:'M12 4v16 M9 7h6 M4 13v3l8 5 8-5v-3 M12 4a2 2 0 1 0 0-4 2 2 0 0 0 0 4',
 shield:'M12 3 3 7v6c0 4 5 7 9 9 4-2 9-5 9-9V7z',
 feather:'M20.2 3.8c-2.2-2.3-6.1-2.3-8.4 0L4 11.6V20h8.4l7.8-7.8c2.3-2.3 2.3-6.2 0-8.4ZM16 8 2 22M8 16h8',
 person:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2c0-4 3-6 8-6s8 2 8 6v2'
};
function simge(ad){
 const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg'), path=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('yd-icon');
 path.setAttribute('d',simgeler[ad]??simgeler.house);path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');path.setAttribute('stroke-width','1.7');path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-linejoin','round');svg.append(path);return svg;
}
function ikonlu(e,ad){e.prepend(simge(ad));e.classList.add('yd-icon-button');return e}
const aramaMetni=x=>String(x??'').toLocaleLowerCase('tr-TR');
const uyuyor=(q,...xs)=>!q||xs.some(x=>aramaMetni(x).includes(aramaMetni(q.trim())));
const yerIkon=yer=>yer.tip==='ev'?'house':({hanci:'beer',demirci:'anvil',balikci:'anchor','iskele-gorevlisi':'anchor','liman-gorevlisi':'anchor',muhafiz:'shield','garnizon-komutani':'shield',kutuphaneci:'library',muderris:'library',rahip:'house','sehir-yoneticisi':'house'}[yer.meslek]??'store');
const yerKategori=yer=>yer.kategori??({hanci:'Konaklama',demirci:'Zanaat',muhafiz:'Güvenlik',balikci:'Ulaşım'}[yer.meslek]??'Ticaret');
const yerAlt=yer=>[yer.tur,yer.konum].filter(Boolean).join(' · ');
const yerKart=yer=>kart(yer.ad,yerAlt(yer),()=>yerAc(yer.id),yerIkon(yer),yer.id);
let dukkanVeriSozu;
function dukkanVerisiYukle(){
 return dukkanVeriSozu??=Promise.all(['dukkan-uretim.js','maceraci-katalogu.js','han-menusu-verileri.js','firin-menusu-verileri.js'].map(dosya=>import('../dukkanlar/'+dosya+'?v=mekan-1')))
 .then(()=>({motor:window.dukkanUretim,esyalar:window.dukkanAraci.esyalar,han:window.hanMenusu,firin:window.firinMenusu}))
 .catch(err=>{dukkanVeriSozu=null;throw err});
}
const kapakOlcu='Önerilen boyut 1024 × 512 piksel (2∶1)';
function kapakGoster(el,kayit){
 el.dataset.tur=kayit.ayar.tur;
 el.querySelector('.yd-kapak-resim')?.remove();
 if(!kapakGecerli(kayit.kapak))return;
 const img=eleman('img',null,'yd-kapak-resim');
 img.alt='';img.onerror=()=>img.remove();img.src=kayit.kapak;el.prepend(img);
}
function landscape(kayit){
 const el=eleman('div',null,'yd-landscape');
 kapakGoster(el,kayit);return el;
}
function kapakDugmesi(id){
 const btn=duzenleDugmesi('Yerleşim görselini düzenle',()=>kapakAc(id));
 btn.classList.add('yd-kapak-duzenle');
 btn.title=kapakOlcu;btn.setAttribute('aria-description',kapakOlcu);
 btn.append(eleman('span',kapakOlcu,'yd-kapak-ipucu'));
 return btn;
}
function yanKapak(kayit){
 const el=bul('side-cover');el.replaceChildren();el.removeAttribute('aria-hidden');
 kapakGoster(el,kayit);el.append(kapakDugmesi(kayit.id));
}
async function kapakHazirla(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw new Error('JPG, PNG veya WebP biçiminde bir görsel seç.');
 const url=URL.createObjectURL(file),img=new Image();
 try{
  img.src=url;
  try{await img.decode()}catch{throw new Error('Görsel okunamadı. Başka bir dosya seç.')}
  const c=eleman('canvas');c.width=1024;c.height=512;
  const ctx=c.getContext('2d');ctx.fillStyle='#455c56';ctx.fillRect(0,0,c.width,c.height);
  const [x,y,w,h]=kapakKesiti(img.naturalWidth,img.naturalHeight);
  ctx.imageSmoothingQuality='high';ctx.drawImage(img,x,y,w,h,0,0,c.width,c.height);
  for(const kalite of [.86,.72,.55,.38]){
   let data=c.toDataURL('image/webp',kalite);
   if(!data.startsWith('data:image/webp;'))data=c.toDataURL('image/jpeg',kalite);
   if(kapakGecerli(data))return data;
  }
  throw new Error('Görsel sıkıştırılamadı. Başka bir dosya seç.');
 }finally{URL.revokeObjectURL(url)}
}
function kapakAc(id){
 const kayit=kayitlar.find(k=>k.id===id);if(!kayit)return;
 const dialog=eleman('dialog',null,'yd-kapak-dialog'),baslik=eleman('h3','Yerleşim görselini düzenle','yd-dialog-baslik');
 dialog.setAttribute('aria-label',baslik.textContent);
 const onizleme=landscape(kayit),input=eleman('input'),bilgi=eleman('p',kapakOlcu+'. Farklı oranlardaki görseller ortadan kırpılır.','yd-muted');
 input.type='file';input.accept='image/png,image/jpeg,image/webp';input.setAttribute('aria-label','Görsel seç');
 const mesaj=eleman('p',null,'yd-hata');mesaj.setAttribute('role','alert');mesaj.hidden=true;
 const islemler=eleman('div',null,'yd-dialog-islem');
 let aday=kayit.kapak,yaziliyor=false;
 const geri=dugme('Varsayılana dön',()=>{input.value='';goster(undefined)});
 const iptal=dugme('Vazgeç',()=>dialog.close());
 const save=dugme('Kaydet',sakla,'yd-birincil');
 function goster(data){
  aday=data;kapakGoster(onizleme,{...kayit,kapak:aday});mesaj.hidden=true;
  save.disabled=aday===kayit.kapak;geri.disabled=!aday;
 }
 function uyari(m){mesaj.textContent=m;mesaj.hidden=false}
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;
  input.disabled=save.disabled=geri.disabled=true;
  try{goster(await kapakHazirla(file))}
  catch(e){input.value='';goster(kayit.kapak);uyari(e.message)}
  finally{input.disabled=false}
 };
 async function sakla(){
  if(yaziliyor||save.disabled)return;
  yaziliyor=true;input.disabled=save.disabled=geri.disabled=iptal.disabled=true;
  try{
   await kaydet(rs=>kapakKaydet(rs,id,kayit.kapak,aday));
  }catch(e){
   yaziliyor=false;input.disabled=iptal.disabled=false;goster(aday);
   uyari(e.name==='QuotaExceededError'?'Tarayıcıda yeterli alan yok. Önceki görsel korundu.':e.message);return;
  }
  dialog.close();
  if(acikKayit?.id===id){
   acikKayit=kayitlar.find(k=>k.id===id);kapakGoster(bul('side-cover'),acikKayit);
   const hero=bul('icerik').querySelector('.yd-overview-cover .yd-landscape');
   if(hero)kapakGoster(hero,acikKayit);
  }else if(!acikKayit)listeyiGoster();
  durum('Yerleşim görseli güncellendi.','basari');
 }
 dialog.oncancel=e=>{if(yaziliyor)e.preventDefault()};
 dialog.onclose=()=>dialog.remove();islemler.append(geri,iptal,save);
 dialog.append(baslik,onizleme,bilgi,input,mesaj,islemler);arac.append(dialog);goster(aday);dialog.showModal();
}
function durum(metin = '',tur='bilgi') {
  bul('durum').textContent = '';
  if(metin){if(window.LoncaBildirim)window.LoncaBildirim.goster(metin,tur);else bul('durum').textContent=metin;}
}

function hata(ad, metin = '') {
  const e = bul(ad + '-hata');
  e.textContent = metin;
  e.hidden = !metin;
}

function depodanOku() {
  const ham = localStorage.getItem(depolama);
  if (ham === null) return [];
  const sonuc = JSON.parse(ham);
  if (!Array.isArray(sonuc)) throw new Error('Yerleşim kayıtları okunamadı.');
  return sonuc;
}

async function kaydet(degistir) {
  const yaz = () => {
    const yeni = degistir(depodanOku());
    localStorage.setItem(depolama, JSON.stringify(yeni));
    kayitlar = yeni;
  };
  if (navigator.locks) await navigator.locks.request(depolama, yaz);
  else yaz();
}

function klasorVar(id, liste = kayitlar) {
  return liste.some(kayit => kayit.id === id && kayit.tur === 'klasor');
}

function listeyiGoster() {
  if (!klasorVar(klasor)) klasor = null;
  const zincir = [];
  for (let id = klasor; id;) {
    const kayit = kayitlar.find(k => k.id === id);
    if (!kayit || zincir.includes(kayit)) break;
    zincir.unshift(kayit);
    id = kayit.klasor;
  }
  const yol = bul('yol');
  yol.replaceChildren(dugme('Yerleşimler', () => klasorAc(null), 'yd-baglanti'));
  for (const kayit of zincir) {
    const ayirac = eleman('span', '/');
    ayirac.setAttribute('aria-hidden', 'true');
    yol.append(ayirac, dugme(kayit.ad, () => klasorAc(kayit.id), 'yd-baglanti'));
  }
  yol.lastElementChild.setAttribute('aria-current', 'location');

  const q=bul('kayit-ara').value;
  const gorunen = kayitlar.filter(kayit => kayit.klasor === klasor&&uyuyor(q,kayit.ad,kayit.ayar&&turler[kayit.ayar.tur].ad))
    .sort((a, b) => a.tur === b.tur ? a.ad.localeCompare(b.ad, 'tr') : a.tur === 'klasor' ? -1 : 1);
  if (!gorunen.some(kayit => kayit.id === secili)) secili = null;
  const satirlar=bul('kayitlar'), kartlar=bul('kartlar');
  satirlar.replaceChildren();kartlar.replaceChildren();
  function sec(kayit){secili=kayit.id;bul('sil').disabled=false;for(const e of arac.querySelectorAll('[data-record-id]'))e.classList.toggle('yd-selected',e.dataset.recordId===secili);for(const e of arac.querySelectorAll('input[name^="yd-kayit-secimi"]'))e.checked=e.value===secili}
  function radio(kayit,mod){const e=eleman('input');e.type='radio';e.name='yd-kayit-secimi-'+mod;e.value=kayit.id;e.checked=secili===kayit.id;e.setAttribute('aria-label',kayit.ad+' kaydını seç');e.addEventListener('change',()=>sec(kayit));return e}
  for(const kayit of gorunen){
    const folder=kayit.tur==='klasor',ac=()=>folder?klasorAc(kayit.id):yerlesimAc(kayit);
    const satir=eleman('tr');const secimAlan=eleman('td'),adAlan=eleman('td');
    secimAlan.append(radio(kayit,'liste'));adAlan.append(ikonlu(dugme(kayit.ad,ac,'yd-baglanti'),folder?'folder':'house'));
    satir.append(secimAlan,adAlan,eleman('td',folder?'Klasör':turler[kayit.ayar.tur].ad),eleman('td',folder?'—':sayi.format(kayit.ayar.nufus+(kayit.ayar.odkModu==='elle'?0:(kayit.elleKisiler??[]).length-(kayit.silinenler?.kisiler??[]).length)),'yd-sayi'));
    satirlar.append(satir);
    const card=eleman('article',null,'yd-record-card'+(folder?' yd-folder-card':''));
    card.dataset.recordId=kayit.id;card.classList.toggle('yd-selected',secili===kayit.id);
    const open=dugme('',ac,'yd-record-open');open.setAttribute('aria-label',kayit.ad+' aç');
    if(folder){const icon=eleman('div',null,'yd-folder-art');icon.append(simge('folder'));open.append(icon)}
    else open.append(landscape(kayit));
    const info=eleman('div',null,'yd-record-info');info.append(eleman('strong',kayit.ad),eleman('span',folder?sayi.format(kayitlar.filter(x=>x.klasor===kayit.id).length)+' kayıt':turler[kayit.ayar.tur].ad+' · '+sayi.format(kayit.ayar.nufus+(kayit.ayar.odkModu==='elle'?0:(kayit.elleKisiler??[]).length-(kayit.silinenler?.kisiler??[]).length))+(kayit.ayar.odkModu==='elle'?' planlanan kişi':' kişi'),'yd-muted'));open.append(info);
    const select=eleman('label',null,'yd-card-select');select.append(radio(kayit,'kart'));card.append(open,select);if(!folder)card.append(kapakDugmesi(kayit.id));kartlar.append(card);
  }
  kartlar.hidden=listeModu!=='kart';bul('tablo-panel').hidden=listeModu!=='liste';
  bul('kart-gorunum').setAttribute('aria-pressed',String(listeModu==='kart'));bul('tablo-gorunum').setAttribute('aria-pressed',String(listeModu==='liste'));
  bul('bos').hidden=gorunen.length>0;bul('bos').querySelector('h2').textContent=q?'Aramana uyan kayıt yok':'Henüz bir yerleşim yok';bul('bos').querySelector('p').hidden=!!q;bul('ilk-yeni').hidden=!!q;
  bul('sil').disabled=!secili;
  bul('dis-aktar').disabled=!kayitlar.length;
}

function adresiGuncelle() {
  const adres = new URL(location.href);
  if (acikKayit) adres.searchParams.set('kayit', acikKayit.id);
  else adres.searchParams.delete('kayit');
  if (klasor) adres.searchParams.set('klasor', klasor);
  else adres.searchParams.delete('klasor');
  history.replaceState(null, '', adres);
}

function klasorAc(id) {
  if(!haritaTaslakBirak())return;
  haritaGozlemiDurdur();
  silmeKapat();
  kisiListeIzlemeyiDurdur();
  yerlesimIslemi++;
  klasor = id;
  bul('kayit-ara').value='';
  tamEkran(false);inspectorKapat();
  acikKayit = null;
  secili = null;
  bul('defter').hidden = true;
  bul('liste-gorunum').hidden = false;
  listeyiGoster();
  adresiGuncelle();
}

function motorYukle() {
  motorSozu ??= import('../odk-ureticisi/motor.js?v=kararlilik-1').then(({ D, motorOlustur }) => motorOlustur(D))
    .catch(err => { motorSozu = null; throw err; });
  return motorSozu;
}

async function yerlesimAc(kayit) {
  silmeKapat();
  const islem = ++yerlesimIslemi;
  bul('durum').textContent='Yerleşim açılıyor…';
  try {
    const motor = await motorYukle();
    if (islem !== yerlesimIslemi) return;
    const yeni = kayitDuzenlemeleriniUygula(yerlesimOlustur(kayit.ayar),kayit);
    yeni.haneler = haneleriAdlandir(yeni, motor);
    elleKayitlariYukle(yeni,kayit);
    const yeniKisiler = new Map();
    const yeniAdSayilari = new Map();
    for (const hane of yeni.haneler) {
      yeniAdSayilari.set(hane.ad, (yeniAdSayilari.get(hane.ad) ?? 0) + 1);
      for (const kisi of hane.uyeler) {
        yeniKisiler.set(kisi.id, kisi);
      }
    }
    for(const kisi of yeni.bagimsizKisiler??[])yeniKisiler.set(kisi.id,kisi);
    acikKayit = kayit;
    klasor = kayit.klasor;
    veri = yeni;
    yerlesimMotoru = motor;
    kisiler = yeniKisiler;
    haneAdSayilari = yeniAdSayilari;haneIndex=new Map(yeni.haneler.map(h=>[h.id,h]));
    sayfalar.haneler = 0;
    sayfalar.kisiler = 0;
    for(const k in filtreler)filtreler[k]='';
    for(const k in olayFiltreleri)olayFiltreleri[k]='';
    yanKapak(kayit);inspectorKapat();
    bul('yerlesim-adi').textContent = veri.ad;
    bul('ozet').textContent = [
      turler[veri.ayar.tur].ad,
      sayi.format(elleModu()?veri.ayar.nufus:kisiler.size) + (elleModu()?' planlanan kişi':' kişi'),
      sayi.format(veri.haneler.length) + ' hane',
      ...(veri.ayar.araziler?[cografyaEtiketleri(veri.ayar).iklim]:[]),
      veri.cevre
    ].filter(Boolean).join(' · ');
    bul('liste-gorunum').hidden = true;
    bul('defter').hidden = false;
    adresiGuncelle();
    bolumAc('genel', false);
    bul('yerlesim-adi').focus();
    durum();
  } catch (err) {
    if (islem === yerlesimIslemi) durum('Yerleşim açılamadı. Yeniden dene.','hata');
    console.error(err);
  }
}

function icerikAc(ad, bolum, odak) {
  for (const e of bul('bolumler').querySelectorAll('button')) {
    if (e.dataset.bolum === bolum) e.setAttribute('aria-current', 'true');
    else e.removeAttribute('aria-current');
  }
  const icerik = bul('icerik');
  const baslik = eleman('h3', ad);
  baslik.id = 'yd-icerik-baslik';
  baslik.tabIndex = -1;
  icerik.replaceChildren(baslik);
  if (odak) baslik.focus();
  return icerik;
}

function kartListesi() { return eleman('ul', null, 'yd-kart-listesi'); }

function kart(ad,aciklama,islem,ikon='house',id=null){
 const li=eleman('li',null,'yd-panel yd-kart');
 const button=dugme('',silmeBolumu&&id?()=>silmeSeciminiDegistir(id):islem,'yd-item-button');if(id)button.dataset.detailId=id;
 button.append(simge(ikon));const metin=eleman('span',null,'yd-item-text');metin.append(eleman('strong',ad),eleman('span',aciklama,'yd-muted'));button.append(metin);li.append(button);
 if(silmeBolumu&&id)li.append(silmeKutusu(li,id,ad));
 else if(id&&veri.yerler.some(y=>y.id===id)){li.classList.add('yd-editable-card');li.append(duzenleDugmesi('Mekan adını düzenle: '+ad,()=>duzenlemeAc('yer',id)))}
 return li;
}
function inspectorSec(id){inspectorSelected=id;for(const b of bul('icerik').querySelectorAll('[data-detail-id]'))b.classList.toggle('yd-active-item',b.dataset.detailId===id)}
function inspectorKapat(){bul('inspector').hidden=true;bul('workspace').classList.remove('yd-has-inspector','yd-inspector-wide');bul('inspector-expand').setAttribute('aria-pressed','false');inspectorSec(null)}
function inspectorAc(ad,id,tur){
 const panel=bul('inspector');panel.hidden=false;bul('workspace').classList.add('yd-has-inspector');bul('inspector-label').textContent=tur;const alan=bul('inspector-body');alan.replaceChildren(eleman('h3',ad,'yd-inspector-heading'));inspectorSec(id);alan.scrollTop=0;alan.focus({preventScroll:true});return alan;
}
function kisiListeIzlemeyiDurdur(){
 kisiListeGozlem?.disconnect();kisiListeGozlem=null;kisiListeYenile=null;
}
function kisiListeKapasitesi(alan){
 const genislik=alan.clientWidth;
 const tam=arac.classList.contains('yd-full');
 const rem=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;
 // Kaydırma veya son sayfanın yüksekliği değiştiğinde kapasite değişmemeli.
 const ust=(tam?15:24)*rem+(window.innerWidth<650?5*rem:0);
 return kisiSayfaKapasitesi(genislik,window.innerHeight,ust,rem);
}
function kisiListeIzle(alan,goster){
 kisiListeIzlemeyiDurdur();
 kisiSayfaLimit=kisiListeKapasitesi(alan);
 kisiListeYenile=()=>{
  if(!alan.isConnected||!alan.clientWidth)return;
  const yeni=kisiListeKapasitesi(alan);
  if(yeni===kisiSayfaLimit)return;
  const dugmeler=[...alan.querySelectorAll('.yd-person-name')];
  const i=dugmeler.findIndex(b=>b.dataset.detailId===inspectorSelected);
  const konum=sayfalar.kisiler*kisiSayfaLimit+Math.max(0,i);
  kisiSayfaLimit=yeni;sayfalar.kisiler=Math.floor(konum/yeni);goster();
 };
 if(typeof ResizeObserver!=='undefined'){
  let genislik=alan.clientWidth;
  kisiListeGozlem=new ResizeObserver(()=>{
   const yeni=alan.clientWidth;if(!yeni||yeni===genislik)return;
   genislik=yeni;kisiListeYenile?.();
  });
  kisiListeGozlem.observe(alan);
 }
}
function filtreCubugu(alan,bolum){
 const bar=eleman('div',null,'yd-filter-bar');const search=eleman('input');search.type='search';search.placeholder=({yerler:'Yer ara',haneler:'Hane veya sakin ara',kisiler:'İsim, meslek veya hane ara'})[bolum];search.setAttribute('aria-label',search.placeholder);search.value=filtreler[bolum];bar.append(search);
 const sonuc=eleman('div',null,'yd-results');const goster=()=>{sonuc.replaceChildren();if(bolum==='yerler')yerListesi(sonuc);else haneListesiniGoster(sonuc,bolum)};
 search.addEventListener('input',()=>{filtreler[bolum]=search.value;sayfalar[bolum]=0;goster()});
 if(bolum==='yerler'){
  const kategori=eleman('select');kategori.setAttribute('aria-label','Mekan kategorisi');
  kategori.append(new Option('Tüm kategoriler',''),...[...new Set(veri.yerler.map(yerKategori))].sort((a,b)=>a.localeCompare(b,'tr')).map(k=>new Option(k,k)));
  kategori.value=filtreler.yerKategori;kategori.addEventListener('change',()=>{filtreler.yerKategori=kategori.value;goster()});bar.append(kategori);
 }
 if(bolum==='kisiler'){
  bar.classList.add('yd-person-filters');
  const meslek=eleman('select'),yas=eleman('select'),hane=eleman('select'),tur=eleman('select');tur.setAttribute('aria-label','Tür filtresi');
  const mevcut=gercekTurSayilari(kisiler.values());tur.append(new Option('Tüm türler',''),...sakinTurleri.filter(t=>mevcut[t.id]).map(t=>new Option(t.ad,t.id)));tur.value=filtreler.tur;meslek.setAttribute('aria-label','Meslek filtresi');yas.setAttribute('aria-label','Yaş filtresi');hane.setAttribute('aria-label','Hane filtresi');
  meslek.append(new Option('Tüm meslekler',''),new Option('Mesleği yok','-'),...[...new Set([...kisiler.values()].map(k=>k.meslek?.ad).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr')).map(m=>new Option(m,m)));
  yas.append(new Option('Tüm yaşlar',''),new Option('Çocuk','cocuk'),new Option('Ergen','ergen'),new Option('Yetişkin','yetiskin'));
  hane.append(new Option('Tüm haneler',''),...haneFiltreSecenekleri(veri.haneler).map(ad=>new Option(ad,ad)));
  meslek.value=filtreler.meslek;yas.value=filtreler.yas;hane.value=filtreler.hane;
  for(const [el,key] of [[meslek,'meslek'],[yas,'yas'],[hane,'hane'],[tur,'tur']])el.addEventListener('change',()=>{filtreler[key]=el.value;sayfalar.kisiler=0;goster()});
  bar.append(tur,meslek,yas,hane);
 }
 alan.append(bar,sonuc);if(bolum==='kisiler')kisiListeIzle(sonuc,goster);goster();
}
function duzenleDugmesi(label,action){const button=ikonlu(dugme('',action,'yd-edit-button'),'feather');button.title=label;button.setAttribute('aria-label',label);return button}
function panelBlok(baslik,icerik,duzenle=null){
 const blok=eleman('section',null,'yd-content-card'),heading=eleman('h4',baslik);
 if(duzenle){const row=eleman('div',null,'yd-edit-heading yd-section-edit');row.append(heading,duzenleDugmesi('Yerleşim özetini düzenle',duzenle));blok.append(row)}else blok.append(heading);
 blok.append(icerik);return blok
}
function duzenlemeAc(alan,yerId=null,bolge=null){
 if(!acikKayit||!veri)return;
 const yer=alan==='yer'?veri.yerler.find(y=>y.id===yerId):null;if(alan==='yer'&&!yer)return;
 const ozet=alan==='ozet';if(alan==='bolge'&&!bolge)return;duzenlemeHedefi={kayitId:acikKayit.id,alan,yerId,bolge};
 bul('duzenle-baslik').textContent=ozet?'Yerleşim Özetini Düzenle':alan==='yer'?'Mekan Adını Düzenle':alan==='bolge'?'Bölge Adını Düzenle':'Yerleşim Adını Düzenle';
 const input=bul('duzenle-ad'),textarea=bul('duzenle-ozet');
 input.hidden=input.disabled=ozet;bul('duzenle-ad-label').hidden=ozet;
 textarea.hidden=textarea.disabled=!ozet;bul('duzenle-ozet-label').hidden=!ozet;
 input.value=ozet?'':bolge?.ad??yer?.ad??veri.ad;textarea.value=ozet?veri.tanitim:'';
 hata('duzenle');bul('duzenle-dialog').showModal();const field=ozet?textarea:input;field.focus();if(!ozet)field.select();
}
async function duzenlemeyiKaydet(olay){
 olay.preventDefault();const hedef=duzenlemeHedefi;if(!hedef)return;
 const alan=hedef.alan,metin=bul(alan==='ozet'?'duzenle-ozet':'duzenle-ad').value;
 const save=bul('duzenle-kaydet');save.disabled=true;hata('duzenle');
 try{
  await kaydet(liste=>{
   const kayit=liste.find(k=>k.id===hedef.kayitId);
   const yeni=yerlesimKaydiniDuzenle(kayit,alan,hedef.yerId,metin);
   return liste.map(k=>k.id===hedef.kayitId?yeni:k)
  });
  bul('duzenle-dialog').close();
  if(acikKayit?.id!==hedef.kayitId)return;
  acikKayit=kayitlar.find(k=>k.id===hedef.kayitId);
  kayitDuzenlemeleriniUygula(veri,acikKayit);bul('yerlesim-adi').textContent=veri.ad;
  // Başlık düzenlemesinde mevcut çalışma alanını, özellikle kaydedilmemiş notları koru.
  if(alan==='bolge'){
   hedef.bolge.guncelle(acikKayit.duzenlemeler.bolgeAdlari[hedef.yerId]);
  }else if(alan==='ad'){
   const hero=bul('icerik').querySelector('.yd-cover-caption h4');if(hero)hero.textContent=veri.ad;
  }else{
   const secim=inspectorSelected,wide=bul('workspace').classList.contains('yd-inspector-wide');
   bolumAc(aktifBolum,false);
   if(secim){
    if(veri.yerler.some(y=>y.id===secim))yerAc(secim);
    else if(kisiler.has(secim))kisiAc(kisiler.get(secim));
    else if(haneIndex.has(secim))haneAc(haneIndex.get(secim));
    else if((acikKayit.olaylar??[]).some(o=>o.id===secim))olayAc(secim);
    if(!wide&&!bul('inspector').hidden){bul('workspace').classList.remove('yd-inspector-wide');bul('inspector-expand').setAttribute('aria-pressed','false')}
   }
  }
  listeyiGoster();durum('Değişiklik kaydedildi.','basari');
 }catch(err){hata('duzenle',err.message||'Değişiklik kaydedilemedi.');}
 finally{save.disabled=false}
}
function silmeKapat(){silmeBolumu=null;silmeSecimi.clear();silmeSayaci=null;silmeOnay=null}
function silmeGuncelle(){
 if(silmeSayaci)silmeSayaci.textContent=sayi.format(silmeSecimi.size)+' kayıt seçildi';
 if(silmeOnay)silmeOnay.disabled=!silmeSecimi.size;
 for(const input of bul('icerik').querySelectorAll('[data-sil-kimlik]')){input.checked=silmeSecimi.has(input.dataset.silKimlik);input.closest('li')?.classList.toggle('yd-sil-secili',input.checked)}
}
function silmeSeciminiDegistir(id){if(silmeSecimi.has(id))silmeSecimi.delete(id);else silmeSecimi.add(id);silmeGuncelle()}
function silmeKutusu(li,id,ad){
 li.classList.add('yd-sil-kart');li.classList.toggle('yd-sil-secili',silmeSecimi.has(id));
 const input=eleman('input',null,'yd-sil-kutu');input.type='checkbox';input.dataset.silKimlik=id;input.setAttribute('aria-label',ad+' kaydını seç');input.checked=silmeSecimi.has(id);
 input.addEventListener('change',()=>{if(input.checked)silmeSecimi.add(id);else silmeSecimi.delete(id);silmeGuncelle()});return input;
}
function silmeCubugu(bolum,etiket,olustur){
 const bar=eleman('div',null,'yd-islemler yd-sil-toolbar');
 const sayiToplam=bolum==='yerler'?veri.yerler.length:bolum==='haneler'?veri.haneler.length:bolum==='kisiler'?kisiler.size:(acikKayit.olaylar??[]).length;
 if(silmeBolumu===bolum){
  silmeSayaci=eleman('span',sayi.format(silmeSecimi.size)+' kayıt seçildi','yd-muted');silmeSayaci.setAttribute('aria-live','polite');
  silmeOnay=ikonlu(dugme('Seçilenleri Sil',silmeDialogAc,'yd-sil-danger'),'trash');silmeOnay.disabled=!silmeSecimi.size;
  bar.append(silmeSayaci,silmeOnay,dugme('İptal',()=>{silmeKapat();bolumAc(bolum,false)}));
 }else{
  bar.append(ikonlu(dugme(etiket,olustur,'yd-birincil'),'plus'));
  const sil=ikonlu(dugme('Sil',()=>{silmeBolumu=bolum;silmeSecimi.clear();bolumAc(bolum,false)},'yd-sil-danger'),'trash');sil.disabled=!sayiToplam;bar.append(sil);
 }
 return bar;
}
function silmeDialogAc(){
 if(!silmeBolumu||!silmeSecimi.size)return;
 const not={yerler:'Sorumlu kişiler ve olaylar korunur, silinen yere bağlantıları kaldırılır.',haneler:'Kişileri de Sil seçeneği işaretlenmezse hane sakinleri bağımsız kişi olarak kalırlar.',kisiler:'Bu kişilerin hane, mekan sorumluluğu ve olay bağlantıları kaldırılır.',olay:'Seçilen olay kayıtları silinir.'}[silmeBolumu];
 bul('toplu-sil-metin').textContent=sayi.format(silmeSecimi.size)+' kayıt silinecek. '+not+' Bu işlem geri alınamaz.';
 bul('toplu-sil-kisi-alan').hidden=silmeBolumu!=='haneler';
 bul('toplu-sil-kisiler').checked=false;bul('toplu-sil-kisi-uyari').hidden=true;
 hata('toplu-sil');bul('toplu-sil-dialog').showModal();
}
async function topluSilKaydet(event){
 event.preventDefault();const bolum=silmeBolumu,ids=[...silmeSecimi],id=acikKayit?.id;if(!bolum||!id||!ids.length)return;
 const kisileriDeSil=bolum==='haneler'&&bul('toplu-sil-kisiler').checked;
 const b=bul('toplu-sil-onay');b.disabled=true;hata('toplu-sil');
 try{
  await kaydet(liste=>liste.map(k=>k.id===id?yerlesimKayitlariniSil(bolum==='haneler'?haritaHaneTemeliKoru(k):k,bolum,ids,kisileriDeSil):k));
  bul('toplu-sil-dialog').close();silmeKapat();
  if(acikKayit?.id===id){await yerlesimAc(kayitlar.find(k=>k.id===id));bolumAc(bolum,false);listeyiGoster()}
  durum(sayi.format(ids.length)+' kayıt silindi.','basari');
 }catch(err){hata('toplu-sil',err.message||'Kayıtlar silinemedi.')}
 finally{b.disabled=false}
}

function ekonomiUretimPaneli(ayar){
 const veri=yerlesimUretimKaynaklari(ayar);if(!veri)return null;
 const govde=eleman('div',null,'yd-uretim-grid');
 const dogal=eleman('div',null,'yd-uretim-grup'),urun=eleman('div',null,'yd-uretim-grup');
 dogal.append(eleman('strong','Doğal Kaynaklar'));
 if(veri.dogalKaynaklar.length){const liste=eleman('ul',null,'yd-uretim-listesi');for(const x of veri.dogalKaynaklar)liste.append(eleman('li',x.ad));dogal.append(liste)}else dogal.append(eleman('p','Belirlenmedi.','yd-muted'));
 urun.append(eleman('strong','Yerel Üretim'));
 for(const [k,ad] of Object.entries(gecimKaynaklari)){
  const urunler=veri.urunler.filter(x=>x.gecim===k);if(!urunler.length)continue;
  const grup=eleman('div',null,'yd-uretim-faaliyet');grup.append(eleman('span',ad,'yd-muted'),eleman('p',urunler.map(x=>x.ad).join(' · ')));urun.append(grup);
 }
 if(!veri.urunler.length)urun.append(eleman('p','Mal üretimi belirlenmedi.','yd-muted'));
 govde.append(dogal,urun);return panelBlok('Üretim ve Doğal Kaynaklar',govde);
}
function ekonomiTicaretPaneli(ayar){
 const ticaret=yerlesimTicaretKayitlari(ayar);if(!ticaret)return null;
 const govde=eleman('div',null,'yd-ticaret-summary'),grid=eleman('div',null,'yd-uretim-grid');
 for(const [baslik,items,yon,bos] of [['İhracat',ticaret.ihracat,'ihracat','İhraç edilecek üretim fazlası belirlenmedi.'],['İthalat',ticaret.ithalat,'ithalat','Başlıca ithalat ihtiyacı belirlenmedi.']]){
  const kutu=eleman('div',null,'yd-uretim-grup'),bas=eleman('strong',baslik,'yd-ticaret-baslik');bas.dataset.yon=yon;kutu.append(bas);
  if(items.length){const liste=eleman('ul',null,'yd-uretim-listesi');for(const x of items)liste.append(eleman('li',x.ad));kutu.append(liste)}else kutu.append(eleman('p',bos,'yd-muted yd-ticaret-bos'));
  grid.append(kutu);
 }
 govde.append(grid);
 const acikIhtiyac=new Set(ticaret.ihtiyaclar.filter(x=>x.durum==='eksik').map(x=>x.id));
 const cakisan=ticaret.ihracat.filter(x=>acikIhtiyac.has(x.grup));if(cakisan.length){const u=eleman('p','Yerel ihtiyacın tahminen karşılanmadığı gruplardan da ihracat kaydedilmiş: '+cakisan.map(x=>x.ad).join(' · ')+'.','yd-ekonomi-warning');govde.append(u);}
 const eksik=ticaret.ihtiyaclar.filter(x=>x.durum==='eksik');
 if(eksik.length){const not=eleman('div',null,'yd-ticaret-ihtiyac');not.append(eleman('strong','Yerel üretimin karşılamadığı ihtiyaç grupları'),eleman('p',eksik.map(x=>x.ad).join(' · ')));govde.append(not);}
 return panelBlok('İthalat ve İhracat',govde);
}
function ekonomiSecim(liste,deger,etiket){
 const sec=eleman('select');sec.setAttribute('aria-label',etiket);
 sec.replaceChildren(...liste.map(([id,ad])=>new Option(ad,id)));sec.value=deger;return sec;
}
function ekonomiDefteriGoster(alan){
 const a=veri.ekonomiAyar;
 const bar=eleman('div',null,'yd-islemler yd-ekonomi-toolbar');
 bar.append(ikonlu(dugme(a?'Ekonomiyi Düzenle':'Ekonomiyi Oluştur',()=>ekonomiDefteriDuzenle(alan,ekonomiDefteriTaslagi(acikKayit)),'yd-birincil'),'feather'));alan.append(bar);
 if(!a){alan.append(panelBlok('Ekonomi',eleman('p','Bu yerleşim için henüz ekonomi kaydı bulunmuyor. Ekonomiyi oluşturabilir ve önerilen değerleri değiştirebilirsin.','yd-muted')));return}
 const u=yerlesimUretimKaynaklari(a),t=yerlesimTicaretKayitlari(a);
 const istatistik=eleman('div',null,'yd-metric-grid');
 for(const [label,value,icon] of [['Yaşam tarzı',a.ekonomi,'coins'],['Ticaret yoğunluğu',ticaretYogunluklari[a.ticaretYogunlugu],'store'],['Yerel ürünler',sayi.format(u.urunler.length),'grid'],['Dış ticaret malları',sayi.format(t.ithalat.length+t.ihracat.length),'anchor']]){
  const tile=eleman('div',null,'yd-metric');tile.append(simge(icon),eleman('span',label),eleman('strong',value));istatistik.append(tile);
 }
 const faaliyet=eleman('div',null,'yd-ekonomi-faaliyetler');
 for(const k of a.gecimKaynaklari)faaliyet.append(eleman('span',gecimKaynaklari[k],'yd-event-tag'));
 if(!faaliyet.children.length)faaliyet.append(eleman('p','Belirlenmedi.','yd-muted'));
 alan.append(istatistik,panelBlok('Başlıca Geçim Kaynakları',faaliyet),ekonomiUretimPaneli(a),ekonomiTicaretPaneli(a));
 const mekanlar=kartListesi();
 for(const yer of veri.yerler){const u=mekanEkonomiUrunleri(a,yer);if(u.yerel.length||u.ithal.length)mekanlar.append(yerKart(yer));}
 if(mekanlar.children.length)alan.append(panelBlok('Ekonomiyle Bağlantılı Yerler',mekanlar));
}
function ekonomiDefteriDuzenle(alan,d){
 const id=acikKayit.id;
 alan.querySelectorAll(':scope > :not(h3)').forEach(x=>x.remove());
 const f=eleman('form',null,'yd-ekonomi-editor'),hataAlan=eleman('p',null,'yd-hata');hataAlan.setAttribute('role','alert');hataAlan.hidden=true;
 const bar=eleman('div',null,'yd-islemler yd-ekonomi-toolbar');
 const kaydetDugme=eleman('button','Değişiklikleri Kaydet','yd-birincil');kaydetDugme.type='submit';
 bar.append(kaydetDugme,dugme('Vazgeç',()=>bolumAc('ekonomi',false)),eleman('span','Mevcut yerler, haneler ve kişiler korunur.','yd-muted'));f.append(bar,hataAlan);
 const ayarlar=eleman('div',null,'yd-uretim-grid');
 for(const [key,ad,ops] of [['ekonomi','Yaşam tarzı',['Yoksul','Mütevazı','Rahat','Zengin'].map(x=>[x,x])],['ticaretYogunlugu','Ticaret yoğunluğu',Object.entries(ticaretYogunluklari)]]){
  const label=eleman('label',ad),sec=ekonomiSecim(ops,d[key],ad);sec.addEventListener('change',()=>{d[key]=sec.value});label.append(sec);ayarlar.append(label);
 }
 const faaliyetler=eleman('fieldset',null,'yd-ekonomi-faaliyetler');faaliyetler.append(eleman('legend','Başlıca Geçim Kaynakları'));
 for(const [k,ad] of Object.entries(gecimKaynaklari)){
  const label=eleman('label'),cb=eleman('input');cb.type='checkbox';cb.checked=d.gecimKaynaklari.includes(k);cb.addEventListener('change',()=>{d.gecimKaynaklari=Object.keys(gecimKaynaklari).filter(x=>x===k?cb.checked:d.gecimKaynaklari.includes(x));});label.append(cb,document.createTextNode(ad));faaliyetler.append(label);
 }
 const ayarGovde=eleman('div',null,'yd-ekonomi-editor-settings');ayarGovde.append(ayarlar,faaliyetler);f.append(panelBlok('Ekonomik Ayarlar',ayarGovde));
 const bolumler={dogalKaynaklar:'Doğal Kaynaklar',urunler:'Yerel Üretim',ithalat:'İthalat',ihracat:'İhracat'};
 const grid=eleman('div',null,'yd-uretim-grid yd-ekonomi-edit-grid');f.append(grid);
 const listeler=new Map();
 for(const [key,ad] of Object.entries(bolumler)){
  const govde=eleman('div',null,'yd-ekonomi-edit-group'),liste=eleman('div',null,'yd-ekonomi-edit-list');
  listeler.set(key,liste);
  const ekle=ikonlu(dugme('Ekle',()=>{
    if(d[key].length>=100){hataAlan.textContent='En fazla 100 kayıt ekleyebilirsin.';hataAlan.hidden=false;return}
    if(key==='ihracat'&&!d.urunler.some(u=>u.ad.trim()&&!d.ihracat.some(x=>x.ad===u.ad))){hataAlan.textContent='İhraç etmek için önce yerel üretim listesine ürün ekle.';hataAlan.hidden=false;return}
    d[key].push(key==='ihracat'?{ad:d.urunler.find(u=>u.ad.trim()&&!d.ihracat.some(x=>x.ad===u.ad)).ad}:key==='urunler'?{ad:'',gecim:d.gecimKaynaklari[0]??'tarim'}:key==='ithalat'?{ad:'',grup:'tahil'}:{ad:''});
    ciz(key);liste.lastElementChild?.querySelector('input,select')?.focus();
   },'yd-baglanti'),'plus');ekle.setAttribute('aria-label',ad+' kaydı ekle');govde.append(liste,ekle);
  const panel=panelBlok(ad,govde);grid.append(panel);
 }
 function ciz(key){
  const liste=listeler.get(key);liste.replaceChildren();
  if(!d[key].length)liste.append(eleman('p','Henüz kayıt yok.','yd-muted'));
  d[key].forEach((x,i)=>{
   const row=eleman('div',null,'yd-ekonomi-edit-row');
   if(key==='ihracat'){
    const ops=[['','Yerel ürün seç'],...d.urunler.filter(u=>u.ad.trim()).map(u=>[u.ad,u.ad])];
    if(x.ad&&!ops.some(([v])=>v===x.ad))ops.push([x.ad,x.ad+' (yerel listede yok)']);
    const sec=ekonomiSecim(ops,x.ad,'İhraç edilecek yerel ürün '+(i+1));sec.addEventListener('change',()=>{x.ad=sec.value;sil.setAttribute('aria-label',bolumler[key]+' kaydını kaldır: '+(x.ad||i+1));});row.append(sec);
   }else{
    const input=eleman('input');input.value=x.ad;input.required=true;input.maxLength=120;input.placeholder='Ürün veya kaynak adı';input.setAttribute('aria-label',bolumler[key]+' '+(i+1));
    input.addEventListener('input',()=>{const eski=x.ad;x.ad=input.value;sil.setAttribute('aria-label',bolumler[key]+' kaydını kaldır: '+(x.ad||i+1));if(key==='urunler'){for(const u of d.ihracat)if(u.ad===eski)u.ad=x.ad;ciz('ihracat')}});
    row.append(input);
    if(key==='urunler'||key==='ithalat'){
     const attr=key==='urunler'?'gecim':'grup',sec=ekonomiSecim(Object.entries(key==='urunler'?gecimKaynaklari:ticaretMalGruplari),x[attr],key==='urunler'?'Geçim kaynağı':'Mal grubu');
     sec.addEventListener('change',()=>{x[attr]=sec.value});row.append(sec);
    }
   }
   const sil=ikonlu(dugme('',()=>{
    d[key].splice(i,1);if(key==='urunler'){d.ihracat=d.ihracat.filter(y=>y.ad!==x.ad);ciz('ihracat')}ciz(key);
   },'yd-sil-danger yd-ekonomi-row-delete'),'trash');sil.setAttribute('aria-label',bolumler[key]+' kaydını kaldır: '+(x.ad||i+1));sil.title='Kaldır';row.append(sil);
   liste.append(row);
  });
 }
 for(const key of Object.keys(bolumler))ciz(key);
 const yeniden=eleman('div',null,'yd-ekonomi-suggestion');
 yeniden.append(dugme('Ticaret Önerilerini Yenile',()=>{
  try{const yeni=ekonomiDefteriOnerileri(acikKayit,d);d.ithalat=yeni.ithalat;d.ihracat=yeni.ihracat;ciz('ithalat');ciz('ihracat');hataAlan.hidden=true;durum('Taslak ticaret listeleri güncellendi.','basari')}
  catch(err){hataAlan.textContent=err.message;hataAlan.hidden=false;}
 },'yd-baglanti'),eleman('p','Mevcut ithalat ve ihracat taslağını güncel üretime göre yeniden hesaplar. Kaydetmeden yerleşim değişmez.','yd-muted'));f.append(yeniden);
 f.addEventListener('submit',async e=>{
  e.preventDefault();kaydetDugme.disabled=true;hataAlan.hidden=true;
  try{await kaydet(rs=>rs.map(k=>k.id===id?ekonomiDefteriKaydet(k,d):k));if(acikKayit?.id===id){await yerlesimAc(kayitlar.find(k=>k.id===id));bolumAc('ekonomi',false);}durum('Ekonomi kaydedildi.','basari')}
  catch(err){hataAlan.hidden=false;hataAlan.textContent=err.message||'Ekonomi kaydedilemedi.';hataAlan.scrollIntoView({block:'nearest'});}
  finally{kaydetDugme.disabled=false;}
 });
 alan.append(f);
}
function yonetimGorevListesi(d,duzenle=null){
 const div=eleman('div',null,'yd-yonetim-roster'),filtre=eleman('input'),liste=eleman('div',null,'yd-yonetim-list');
 filtre.type='search';filtre.placeholder='Ad veya görev ara';filtre.setAttribute('aria-label','Görevli ara');
 let limit=30;
 function ciz(){
  liste.replaceChildren();const q=filtre.value.toLocaleLowerCase('tr').trim();
  const rows=d.gorevler.filter(g=>kisiler.has(g.kisiId)&&((kisiler.get(g.kisiId).gosterimAdi+' '+yonetimGorevAdi(d,g.rol)).toLocaleLowerCase('tr').includes(q))).sort((a,b)=>Object.keys(yonetimGorevleri).indexOf(a.rol)-Object.keys(yonetimGorevleri).indexOf(b.rol));
  for(const g of rows.slice(0,limit)){
   const k=kisiler.get(g.kisiId),row=eleman('div',null,'yd-yonetim-row'),metin=eleman('div');
   metin.append(duzenle?eleman('strong',k.gosterimAdi):dugme(k.gosterimAdi,()=>kisiAc(k),'yd-person-name'),eleman('span',yonetimGorevAdi(d,g.rol,k)+(!yonetimTamZamanli(d,g.rol)&&((k.yonetimTamZamanli?k.yonetimOncekiMeslek:k.meslek))?.ad?' · '+((k.yonetimTamZamanli?k.yonetimOncekiMeslek:k.meslek)).ad:''),'yd-muted'));
   row.append(metin);if(duzenle)row.append(dugme('Kaldır',()=>duzenle(g),'yd-sil-danger'));liste.append(row);
  }
  if(!rows.length)liste.append(eleman('p',q?'Eşleşen görevli yok.':'Henüz görevli atanmamış.','yd-muted'));
  if(rows.length>limit)liste.append(dugme('Daha Fazla Göster ('+sayi.format(rows.length-limit)+')',()=>{limit+=30;ciz()},'yd-baglanti'));
 }
 filtre.addEventListener('input',()=>{limit=30;ciz()});div.append(filtre,liste);ciz();return {div,ciz};
}
function yonetimDefteriGoster(alan){
 const d=veri.yonetim,c=yonetimSayilari(d),y=yonetimBicimleri[d.bicim];
 const bar=eleman('div',null,'yd-islemler');bar.append(ikonlu(dugme('Yönetimi Düzenle',()=>yonetimDefteriDuzenle(alan,yonetimDefteriTaslagi(veri,acikKayit)),'yd-birincil'),'feather'));alan.append(bar);
 const ist=eleman('div',null,'yd-metric-grid');
 for(const [ad,val,ico] of [['Yönetim biçimi',y.ad,'house'],['Güvenlik durumu',guvenlikDurumlari[d.guvenlik],'shield'],['Düzenli muhafız',sayi.format(c.muhafiz),'users'],['Gönüllü nöbetçi',sayi.format(c.gonullu),'person']]){
  const m=eleman('div',null,'yd-metric');m.append(simge(ico),eleman('span',ad),eleman('strong',val));ist.append(m);
 }
 const idare=eleman('div',null,'yd-yonetim-info');idare.append(eleman('strong',yonetimGorevAdi(d,'yonetici',kisiler.get(d.gorevler.find(g=>g.rol==='yonetici')?.kisiId))),eleman('p',y.aciklama));
 const lider=d.gorevler.find(g=>g.rol==='yonetici');idare.append(lider&&kisiler.has(lider.kisiId)?dugme(kisiler.get(lider.kisiId).gosterimAdi,()=>kisiAc(kisiler.get(lider.kisiId)),'yd-person-name'):eleman('p','Yönetici henüz belirlenmedi.','yd-muted'));
 const guvenlik=eleman('div',null,'yd-yonetim-info');guvenlik.append(eleman('strong','Önerilen güvenlik kadrosu: '+sayi.format(d.hedef)),eleman('p','Kayıtlı: '+sayi.format(c.muhafiz+c.gonullu)+' kişi. '+(c.muhafiz+c.gonullu<d.hedef?'Önerilen kadro henüz tamamlanmadı.':'Önerilen kadro karşılanıyor.'),'yd-muted'));
 const tags=eleman('div',null,'yd-ekonomi-faaliyetler');for(const t of d.tehditler)tags.append(eleman('span',guvenlikTehditleri[t],'yd-event-tag'));if(!d.tehditler.length)tags.append(eleman('p','Belirlenmiş tehdit yok.','yd-muted'));guvenlik.append(eleman('strong','Başlıca güvenlik tehditleri'),tags);
 const grid=eleman('div',null,'yd-uretim-grid');grid.append(panelBlok('Yönetim',idare),panelBlok('Güvenlik',guvenlik));alan.append(ist,grid,panelBlok('Yöneticiler ve Güvenlik Görevlileri',yonetimGorevListesi(d).div));
 const laws=eleman('div',null,'yd-yonetim-list');for(const l of d.yasalar){const r=eleman('div',null,'yd-yonetim-law');r.append(eleman('strong',l.ad),eleman('p',l.aciklama));laws.append(r)}if(!d.yasalar.length)laws.append(eleman('p','Henüz yasa kaydedilmedi.','yd-muted'));alan.append(panelBlok('Yerel Yasalar ve Kurallar',laws));
 const yerler=kartListesi();for(const y of veri.yerler.filter(y=>['Güvenlik','Yönetim'].includes(y.kategori)||['yonetim','nobet','garnizon'].includes(y.tip)))yerler.append(yerKart(y));
 alan.append(panelBlok('Yönetim ve Güvenlik Yerleri',yerler.children.length?yerler:eleman('p','Bu alana bağlı yer henüz kaydedilmedi.','yd-muted')));
 if(d.not)alan.append(panelBlok('Yönetim Notları',eleman('p',d.not,'yd-ozet-metni')));
}
function yonetimDefteriDuzenle(alan,d){
 const id=acikKayit.id;alan.querySelectorAll(':scope > :not(h3)').forEach(x=>x.remove());
 const f=eleman('form',null,'yd-ekonomi-editor'),err=eleman('p',null,'yd-hata');err.hidden=true;err.setAttribute('role','alert');
 const hataYaz=m=>{err.hidden=!m;err.textContent=m??'';if(m)err.scrollIntoView({block:'nearest'});};
 const bar=eleman('div',null,'yd-islemler'),save=eleman('button','Değişiklikleri Kaydet','yd-birincil');save.type='submit';
 bar.append(save,dugme('Vazgeç',()=>bolumAc('yonetim',false)));f.append(bar,err);
 const settings=eleman('div',null,'yd-yonetim-info'),grid=eleman('div',null,'yd-uretim-grid');
 const adults=[...kisiler.values()].filter(k=>k.yas>=18);
 for(const [key,ad,ops] of [['bicim','Yönetim biçimi',Object.entries(yonetimBicimleri).map(([k,v])=>[k,v.ad])],['guvenlik','Güvenlik durumu',Object.entries(guvenlikDurumlari)]]){
  const label=eleman('label',ad),sel=ekonomiSecim(ops,d[key],ad);sel.addEventListener('change',()=>{d[key]=sel.value;roster.ciz();gorevSecimi();aciklama.textContent=yonetimBicimleri[d.bicim].aciklama});label.append(sel);grid.append(label);
 }
 const aciklama=eleman('p',yonetimBicimleri[d.bicim].aciklama,'yd-muted'),goalLabel=eleman('label','Önerilen güvenlik kadrosu'),goal=eleman('input');goal.type='number';goal.required=true;goal.min=0;goal.max=Math.max(veri.ayar.nufus,adults.length);goal.value=d.hedef;goal.addEventListener('input',()=>{d.hedef=goal.valueAsNumber});goalLabel.append(goal);grid.append(goalLabel);
 const threats=eleman('fieldset',null,'yd-ekonomi-faaliyetler');threats.append(eleman('legend','Başlıca güvenlik tehditleri'));
 for(const [id,ad] of Object.entries(guvenlikTehditleri)){const l=eleman('label'),cb=eleman('input');cb.type='checkbox';cb.checked=d.tehditler.includes(id);cb.addEventListener('change',()=>{d.tehditler=Object.keys(guvenlikTehditleri).filter(k=>k===id?cb.checked:d.tehditler.includes(k))});l.append(cb,document.createTextNode(ad));threats.append(l);}
 settings.append(grid,aciklama,threats);f.append(panelBlok('Yönetim ve Güvenlik Ayarları',settings));
 const staff=eleman('div',null,'yd-yonetim-info'),search=eleman('input');search.type='search';search.placeholder='Kişilerde ad veya meslek ara';search.setAttribute('aria-label','Atanacak kişiyi ara');
 const person=ekonomiSecim([], '', 'Atanacak kişi'),role=ekonomiSecim([], '', 'Atanacak görev'),assign=dugme('Görev Ata',()=>{if(!person.value)return;d.gorevler.push({kisiId:person.value,rol:role.value});roster.ciz();gorevSecimi();kisiSecimi();sayacGuncelle();},'yd-birincil');
 function kisiSecimi(){const ids=new Set(d.gorevler.map(g=>g.kisiId)),q=search.value.toLocaleLowerCase('tr').trim(),list=adults.filter(k=>!ids.has(k.id)&&((k.gosterimAdi+' '+(k.meslek?.ad??'')).toLocaleLowerCase('tr').includes(q)));person.replaceChildren(new Option(list.length?'Kişi seç':'Uygun kişi yok',''),...list.slice(0,100).map(k=>new Option(k.gosterimAdi+' · '+(k.meslek?.ad??'Mesleksiz'),k.id)));assign.disabled=true;}
 function gorevSecimi(){const roles=new Set(d.gorevler.map(g=>g.rol));role.replaceChildren(...Object.keys(yonetimGorevleri).filter(k=>!['yonetici','komutan'].includes(k)||!roles.has(k)).map(k=>new Option(yonetimGorevAdi(d,k),k)));}
 const sayac=eleman('p',null,'yd-muted');function sayacGuncelle(){const c=yonetimSayilari(d);sayac.textContent=sayi.format(c.idare)+' yönetim görevlisi · '+sayi.format(c.muhafiz)+' düzenli muhafız · '+sayi.format(c.gonullu)+' gönüllü nöbetçi';}
 const roster=yonetimGorevListesi(d,g=>{d.gorevler=d.gorevler.filter(x=>x!==g);roster.ciz();kisiSecimi();gorevSecimi();sayacGuncelle()});
 search.addEventListener('input',kisiSecimi);person.addEventListener('change',()=>{assign.disabled=!person.value});gorevSecimi();kisiSecimi();sayacGuncelle();
 const atama=eleman('div',null,'yd-yonetim-assign');atama.append(search,person,role,assign);staff.append(sayac,eleman('p','Mevcut yetişkin kişilerden görevli seç. Bir kişi yalnızca bir yönetsel veya güvenlik görevi alabilir. Tam zamanlı yöneticiler, muhafızlar ve komutanlar başka bir meslek yapamaz. Temsilciler ve gönüllüler mesleklerini korur. Kaydettiğinde uyumsuz işyerleri görev süresince ayrılır. Aramayı kullanarak ilk 100 kişinin dışındaki kişilere ulaşabilirsin.','yd-muted'),atama,roster.div);f.append(panelBlok('Görev Atamaları',staff));
 const laws=eleman('div',null,'yd-yonetim-info'),lawList=eleman('div',null,'yd-yonetim-list');
 function lawDraw(){lawList.replaceChildren();for(const [i,l] of d.yasalar.entries()){
  const r=eleman('div',null,'yd-yonetim-law'),name=eleman('input'),desc=eleman('textarea');name.required=desc.required=true;name.value=l.ad;name.placeholder='Yasa adı';name.maxLength=120;name.setAttribute('aria-label','Yasa adı '+(i+1));desc.value=l.aciklama;desc.placeholder='Yasa açıklaması';desc.maxLength=2000;desc.rows=3;desc.setAttribute('aria-label','Yasa açıklaması '+(i+1));name.addEventListener('input',()=>l.ad=name.value);desc.addEventListener('input',()=>l.aciklama=desc.value);r.append(name,desc,dugme('Kaldır',()=>{d.yasalar.splice(i,1);lawDraw()},'yd-sil-danger'));lawList.append(r);
 }}
 laws.append(lawList,dugme('Yasa Ekle',()=>{if(d.yasalar.length>=80){hataYaz('En fazla 80 yasa kaydedilebilir.');return}d.yasalar.push({id:crypto.randomUUID(),ad:'',aciklama:''});lawDraw();lawList.lastChild.querySelector('input').focus()},'yd-baglanti'));lawDraw();f.append(panelBlok('Yerel Yasalar ve Kurallar',laws));
 const note=eleman('textarea');note.rows=4;note.maxLength=4000;note.value=d.not;note.setAttribute('aria-label','Yönetim notları');note.addEventListener('input',()=>d.not=note.value);f.append(panelBlok('Yönetim Notları',note));
 f.addEventListener('submit',async e=>{e.preventDefault();save.disabled=true;hataYaz('');try{await kaydet(rs=>rs.map(k=>k.id===id?yonetimDefteriKaydet(k,d):k));if(acikKayit?.id===id){await yerlesimAc(kayitlar.find(k=>k.id===id));bolumAc('yonetim',false)}durum('Yönetim ve güvenlik kaydedildi.','basari')}catch(e){hataYaz(e.message||'Kayıt yapılamadı.')}finally{save.disabled=false}});
 alan.append(f);
}

// Keep the geographical point under the mouse stable as the canvas grows.
function haritaTekerlekBagla(viewport,canvas,degistir,engelli=()=>false){
 viewport.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||!e.deltaY||engelli())return;
  e.preventDefault();
  const before=canvas.getBoundingClientRect();
  if(!before.width||!before.height)return;
  const x=Math.max(0,Math.min(1,(e.clientX-before.left)/before.width)),y=Math.max(0,Math.min(1,(e.clientY-before.top)/before.height));
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?viewport.clientHeight:1);
  degistir(Math.exp(-Math.max(-240,Math.min(240,delta))*.003));
  const after=canvas.getBoundingClientRect();
  viewport.scrollLeft+=after.left+x*after.width-e.clientX;
  viewport.scrollTop+=after.top+y*after.height-e.clientY;
 },{passive:false});
}
function haritaGoster(alan){
 let temelHarita=elleHaritaTemel(veri.yerler);const yerMap=new Map(veri.yerler.map(y=>[y.id,y])),haneMap=new Map(veri.haneler.map(y=>[y.id,y]));
 const orijinal=(k=acikKayit)=>structuredClone({binalar:k?.duzenlemeler?.haritaBinalari??[],yollar:k?.duzenlemeler?.haritaYollari??[],savunma:k?.duzenlemeler?.haritaSavunma??null,bitkiler:k?.duzenlemeler?.haritaBitkileri??[],tarim:k?.duzenlemeler?.haritaTarimAlanlari??[],su:k?.duzenlemeler?.haritaSuAlanlari??[],arazi:k?.duzenlemeler?.haritaAraziAlanlari??[],etiket:k?.duzenlemeler?.haritaEtiketleri??[],renkler:k?.duzenlemeler?.haritaRenkleri??{}});
 let kayitli=orijinal(),taslak=structuredClone(kayitli),h=haritaDuzenlemeleriUygula(temelHarita,kayitli.binalar,kayitli.yollar,kayitli.savunma,kayitli.bitkiler,kayitli.tarim,kayitli.su,kayitli.arazi,kayitli.etiket);
 let duzenleme=false,gecmis=[],gelecek=[],editorSecili=null,binaSurukle=null,hayalet=null,kaydediliyor=false,editorMod='bina',seciliYol=null,yolSurukle=null,yolEkleModu=false,yolCizim=null,savunmaSecili='sur-hatti',kuleEkleModu=false,kuleSurukle=null,bitkiSecili=null,bitkiModu='sec',bitkiSurukle=null,bitkiStroke=null,tarimSecili=null,tarimCizim=null,tarimSurukle=null,suSecili=null,suKoseIdx=null,suCizim=null,suSurukle=null,araziSecili=null,araziBekleyen=null,etiketSecili=null,etiketSurukle=null,etiketNokta=null,etiketBakId=null,ozelEtiketler=true;
 const fark=()=>JSON.stringify(taslak)!==JSON.stringify(kayitli);
 const onarilanYolVar=()=>h.yollar.some(r=>r.onarilanYama);
 const uyariKimlikleri=()=>new Set((h.duzenlemeUyarilari??[]).map(x=>x.id));
 const ust=eleman('div',null,'yd-map-toolbar'),info=eleman('p',null,'yd-muted');
 info.textContent=[sayi.format(h.yerSayisi)+' önemli yer',sayi.format(h.haneSayisi)+' hane',h.konumsuzHaneler?.length?sayi.format(h.konumsuzHaneler.length)+' konutsuz hane':null,h.gruplu?sayi.format(h.temsiliKonut)+' temsili konut grubu':null,h.bolgeler.length?sayi.format(h.bolgeler.length)+' mahalle ve bölge':null,h.sur?h.sur.ad+' · '+h.sur.kapilar.length+' kapı · '+h.sur.kuleler.length+' sur kulesi':null].filter(Boolean).join(' · ');
 const controls=eleman('div',null,'yd-map-controls'),mapBox=eleman('div',null,'yd-map-viewport'),canvas=eleman('div',null,'yd-map-canvas yd-map-svg');
 canvas.setAttribute('role','img');canvas.setAttribute('aria-label',h.ad+' şematik yerleşim haritası. Mekanları menüden de seçebilirsin.');
 // Keep the HTML select as the keyboard-accessible equivalent of the vector map.
 const label=eleman('label','Mekan seç','yd-map-select-label'),select=eleman('select');select.setAttribute('aria-label','Haritadaki mekanı seç');
 select.append(new Option('Mekan seç…',''));
 for(const b of h.binalar.filter(b=>b.tip==='yer').sort((a,b)=>a.no-b.no))select.append(new Option(b.no+'. '+b.ad+' — '+(yerMap.get(b.id)?.tur??'Yer'),b.id));
 if(!h.yerSayisi)select.disabled=true;
 label.append(select);
 let katman='tumu';
 const katmanLabel=eleman('label','Mekan Filtresi','yd-map-select-label'),katmanSelect=eleman('select');
 katmanSelect.append(...[['tumu','Tümü'],['konut','Konutlar'],['ticaret','Ticaret ve Konaklama'],['uretim','Üretim ve Zanaat'],['dini','İnanç'],['yonetim','Yönetim ve Güvenlik'],['altyapi','Altyapı ve Kamusal Alanlar'],['diger','Diğer']].map(([id,ad])=>new Option(ad,id)));katmanLabel.append(katmanSelect);katmanSelect.setAttribute('aria-label','Mekan Filtresi');
 const katmanDurum=eleman('span',null,'yd-muted');katmanDurum.setAttribute('role','status');katmanDurum.hidden=true;katmanLabel.append(katmanDurum);
 const katmanIds=()=>katman==='tumu'?null:h.binalar.filter(b=>!b.gizli&&haritaKatmanTuru(b,yerMap.get(b.id))===katman).map(b=>b.id);
 katmanSelect.addEventListener('change',()=>{katman=katmanSelect.value;ciz()});
 let secili=null,zoom=1,etiketler=true,mekanIsimleri=false,drag=null,bolgeGoster=true,seciliBolge=null,seciliKapi=null;
 const eksi=dugme('−',()=>yaklastir(zoom/1.4),'yd-map-zoom');eksi.setAttribute('aria-label','Uzaklaştır');
 const arti=dugme('+',()=>yaklastir(zoom*1.4),'yd-map-zoom');arti.setAttribute('aria-label','Yakınlaştır');
 const sigdir=dugme('Sığdır',()=>yaklastir(1)),zoomYazi=eleman('span','%100','yd-map-percent');
 const etiket=eleman('label',null,'yd-map-toggle'),check=eleman('input');check.type='checkbox';check.checked=true;etiket.append(check,document.createTextNode('Mekan numaraları'));
 const isimEtiket=eleman('label',null,'yd-map-toggle'),isimCheck=eleman('input');isimCheck.type='checkbox';isimEtiket.append(isimCheck,document.createTextNode('Mekan isimleri'));
 const secim=eleman('div',null,'yd-map-selection');secim.setAttribute('aria-live','polite');secim.textContent=h.binalar.length?'Bir mekana veya konuta tıklayarak kaydını aç.':'Henüz yer veya hane eklenmemiş. Yerler ve Haneler bölümlerinde kayıt oluşturabilirsin.';
 const lejant=eleman('div',null,'yd-map-legend');
 for(const [renk,ad] of [['#ba9557','Önemli yer'],['#dfbd78','Konut'],['#f8f0dd','Ana yol'],['#fbfaf5','Sokak'],['#f2eee3','Patika'],...(h.sur?[[surTurleri[h.sur.tur].renk,h.sur.ad],[surTurleri[h.sur.tur].dolgu,'Sur kulesi']]:[]),...Object.entries(suLejant).filter(([t])=>h.suAlanlari.some(a=>a.tur===t)).map(([,v])=>v),...(h.yukseltiler.length?[['#a49478','Yükselti']]:[]),...(h.kopruler.length?[['#cfb58c','Köprü']]:[]),...(h.iskeleler?.length?[['#c6a87f','İskele']]:[]),...Object.entries(kirsalLejant).filter(([t])=>h.tarimAlanlari.some(a=>a.tur===t)).map(([,v])=>v),...(h.bitkiler.length?[['#8ba57b','Bitki örtüsü']]:[])]){const parca=eleman('span'),dot=eleman('i');dot.style.backgroundColor=renk;if(h.sur&&(ad===h.sur.ad||ad==='Sur kulesi'))parca.dataset.savunmaLejant='1';if(ad==='Bitki örtüsü')parca.dataset.bitkiLejant='1';if(ad==='Yükselti')parca.dataset.araziLejant='1';if(Object.values(suLejant).some(v=>v[1]===ad))parca.dataset.suLejant='1';if(Object.values(kirsalLejant).some(v=>v[1]===ad))parca.dataset.tarimLejant='1';parca.append(dot,document.createTextNode(ad));lejant.append(parca)}
 function ciz(){
  const cssW=Math.max(1,Math.min(mapBox.clientWidth,mapBox.clientHeight*h.W/h.H))*zoom,cssH=cssW*h.H/h.W;
  canvas.style.width=cssW+'px';canvas.style.height=cssH+'px';canvas.style.marginInline=cssW<=mapBox.clientWidth?'auto':'0';
  const filtreIds=katmanIds();katmanDurum.hidden=filtreIds===null;katmanDurum.textContent=filtreIds===null?'':filtreIds.length?sayi.format(filtreIds.length)+' eşleşen yapı':'Bu kategoride görünür yapı yok.';
  canvas.innerHTML=haritaSVG(h,{renkler:taslak.renkler,secili,etiketler,mekanIsimleri,vurguluIds:filtreIds,bolgeler:bolgeGoster&&!(duzenleme&&editorMod==='renk'),seciliBolge,seciliKapi,seciliYol:duzenleme&&editorMod==='yol'?seciliYol:null,yolKavsaklari:duzenleme&&editorMod==='yol'&&!yolEkleModu,seciliSavunma:duzenleme&&editorMod==='sur'?savunmaSecili:null,seciliBitki:duzenleme&&editorMod==='bitki'?bitkiSecili:null,seciliTarim:duzenleme&&editorMod==='tarim'?tarimSecili:null,seciliSu:duzenleme&&editorMod==='su'?suSecili:null,seciliSuKose:duzenleme&&editorMod==='su'?suKoseIdx:null,araziOnizleme:duzenleme&&editorMod==='arazi'?araziBekleyen:null,ozelEtiketler,seciliEtiket:duzenleme&&editorMod==='etiket'?etiketSecili:etiketBakId,etiketOnizleme:duzenleme&&editorMod==='etiket'&&etiketNokta&&!(h.haritaEtiketleri??[]).some(a=>a.id===etiketSecili&&Math.hypot(a.p[0]-etiketNokta[0],a.p[1]-etiketNokta[1])<.01)?etiketNokta:null});
  const yukseltiDot=lejant.querySelector('[data-arazi-lejant] i');if(yukseltiDot)yukseltiDot.style.backgroundColor=haritaZeminPaleti(h,true,taslak.renkler).yukseltiAna;
  if(duzenleme&&editorMod==='yol'&&yolEkleModu)yolCizimGoster();
  if(duzenleme&&editorMod==='su'&&suCizim?.length)suCizimGoster();
  if(duzenleme&&editorMod==='tarim'&&tarimCizim?.length)tarimHayalet(tarimCizim,true);
  if(duzenleme&&grid.checked){const root=canvas.querySelector('svg'),defs=root?.querySelector('defs');if(root&&defs){const ns='http://www.w3.org/2000/svg',pat=document.createElementNS(ns,'pattern'),path=document.createElementNS(ns,'path'),overlay=document.createElementNS(ns,'rect');pat.setAttribute('id','yd-editor-grid');pat.setAttribute('width','5');pat.setAttribute('height','5');pat.setAttribute('patternUnits','userSpaceOnUse');path.setAttribute('d','M5 0H0V5');path.setAttribute('fill','none');path.setAttribute('stroke','#617180');path.setAttribute('stroke-width','.28');path.setAttribute('opacity','.35');pat.append(path);defs.append(pat);overlay.setAttribute('width',h.W);overlay.setAttribute('height',h.H);overlay.setAttribute('fill','url(#yd-editor-grid)');overlay.setAttribute('pointer-events','none');root.append(overlay)}}

 }
 function yaklastir(v,bina=null){
  const oldW=canvas.clientWidth||1,oldH=canvas.clientHeight||1,x=(mapBox.scrollLeft+mapBox.clientWidth/2)/oldW,y=(mapBox.scrollTop+mapBox.clientHeight/2)/oldH;
  zoom=Math.max(1,Math.min(8,v));zoomYazi.textContent='%'+Math.round(zoom*100);eksi.disabled=zoom<=1;arti.disabled=zoom>=8;ciz();
  mapBox.scrollLeft=(bina?(bina.x+bina.w/2)/h.W:x)*canvas.clientWidth-mapBox.clientWidth/2;
  mapBox.scrollTop=(bina?(bina.y+bina.h/2)/h.H:y)*canvas.clientHeight-mapBox.clientHeight/2;
 }
 haritaTekerlekBagla(mapBox,canvas,f=>yaklastir(zoom*f),()=>!!(drag||binaSurukle||yolSurukle||kuleSurukle||bitkiSurukle||bitkiStroke||tarimSurukle||suSurukle||etiketSurukle));
 const kapiLabel=eleman('label','Sur kapısı','yd-map-select-label'),kapiSelect=eleman('select');
 kapiSelect.setAttribute('aria-label','Haritadaki sur kapısını seç');kapiSelect.append(new Option('Kapı seç…',''),...(h.sur?.kapilar??[]).map(g=>new Option(g.ad,g.id)));kapiLabel.append(kapiSelect);
 function kapiSec(g,odakla=false){
  if(!g)return;etiketBakId=null;etiketBakSelect.value='';secili=null;select.value='';seciliBolge=null;activeDistrict=null;bolgeSelect.value='';bolgePanel.hidden=true;seciliKapi=g.id;kapiSelect.value=g.id;inspectorKapat();ciz();
  secim.replaceChildren(eleman('strong',g.ad),eleman('span',h.sur.ad,'yd-muted'));
  const watch=g.nobetlik?yerMap.get(g.nobetlik):null;if(watch)secim.append(dugme(watch.ad,()=>sec(h.binalar.find(b=>b.id===watch.id),true),'yd-baglanti'));
  if(odakla)requestAnimationFrame(()=>{if(canvas.isConnected)yaklastir(Math.max(zoom,2),{x:g.p[0],y:g.p[1],w:0,h:0})});
 }
 kapiSelect.addEventListener('change',()=>{const g=h.sur?.kapilar.find(g=>g.id===kapiSelect.value);if(g)kapiSec(g,true);else{seciliKapi=null;ciz();secim.textContent='Bir mekana veya konuta tıklayarak kaydını aç.'}});
 function sec(b,odakla=false){
  if(!b)return;etiketBakId=null;etiketBakSelect.value='';if(duzenleme){editorBinaSec(b.id);if(odakla)yaklastir(Math.max(zoom,1.5),b);return;}seciliKapi=null;kapiSelect.value='';secili=b.id;select.value=b.tip==='yer'?b.id:'';ciz();
  secim.replaceChildren(eleman('strong',b.tip==='grup'?sayi.format(b.grup)+' hane · temsili konut grubu':b.ad));
  if(b.tip==='yer'){const y=yerMap.get(b.id);if(y){secim.append(eleman('span',y.tur,'yd-muted'));yerAc(y.id)}}
  else if(b.tip==='hane'){const hane=haneMap.get(b.id);if(hane){secim.append(eleman('span',sayi.format(hane.uyeler.length)+' kişi','yd-muted'));haneAc(hane)}}
  else {inspectorKapat();secim.append(eleman('span','Yoğun yerleşimlerde konutlar grup halinde gösterilir.','yd-muted'));}
  const district=h.bolgeler.find(d=>d.id===b.bolgeId);
  if(district)secim.append(dugme(district.ad,()=>bolgeSec(district,true),'yd-baglanti'));
  if(odakla) requestAnimationFrame(()=>{if(canvas.isConnected)yaklastir(Math.max(zoom,h.binalar.length>80?3:1.5),b);});
 }
 select.addEventListener('change',()=>{if(select.value)sec(h.binalar.find(b=>b.tip==='yer'&&b.id===select.value),true);else{secili=null;inspectorKapat();ciz();secim.textContent='Bir mekana veya konuta tıklayarak kaydını aç.'}});
 check.addEventListener('change',()=>{if(check.checked)isimCheck.checked=false;etiketler=check.checked;mekanIsimleri=isimCheck.checked;ciz()});
 isimCheck.addEventListener('change',()=>{if(isimCheck.checked)check.checked=false;etiketler=check.checked;mekanIsimleri=isimCheck.checked;ciz()});
 function koordinat(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)/r.width*h.W,(e.clientY-r.top)/r.height*h.H]}
 function surukleBitir(){binaSurukle=null;hayalet?.remove();hayalet=null;}
 // Select an existing label by its rotated hit box; blank space still pans/selects a new point.
 function etiketSurukleGoster(e){
  const d=etiketSurukle;if(!d||e.pointerId!==d.pointerId)return;
  const dx=e.clientX-d.x,dy=e.clientY-d.y;
  if(!d.moved&&Math.hypot(dx,dy)<3)return;
  d.moved=true;d.son=etiketSurukleAdimi(h,d.a,d.p,koordinat(e),dx,d.rotate,grid.checked);
  const g=Array.from(canvas.querySelectorAll('[data-harita-etiketi]')).find(el=>el.getAttribute('data-harita-etiketi')===d.a.id);
  if(g)g.outerHTML=haritaEtiketSVG(h,{...d.a,...d.son,...(!d.rotate?{baglanti:null}:{})},true);
  e.preventDefault();
 }
 function etiketSurukleBitir(e){
  const d=etiketSurukle;if(!d||e.pointerId!==d.pointerId)return;
  etiketSurukleGoster(e);etiketSurukle=null;
  if(d.moved&&d.son){
   const original=taslak.etiket.find(a=>a.id===d.a.id);
   const moved=Math.hypot(d.son.p[0]-d.a.p[0],d.son.p[1]-d.a.p[1])>.001,rotated=Math.abs(d.son.aci-(d.a.aci??0))>.001;
   if(original&&(moved||rotated)){
    const patch={...original,...(moved?{x:d.son.p[0],y:d.son.p[1],hedef:null,hedefRef:null}:{}),aci:d.son.aci};
    komut({...taslak,etiket:taslak.etiket.map(a=>a.id===patch.id?patch:a)},patch.id);
   }
  }
  ciz();
 }
 canvas.addEventListener('contextmenu',e=>{if(duzenleme&&editorMod==='etiket')e.preventDefault()});
 canvas.addEventListener('pointerdown',e=>{
  if(etiketSurukle)return;
  if(duzenleme&&editorMod==='etiket'&&ozelEtiketler&&!kaydediliyor&&(e.button===0||e.button===2)){
   const p=koordinat(e),a=haritaEtiketBul(h,...p,Math.max(1,3*h.W/canvas.clientWidth));
   if(a){etiketEditorSec(a.id);etiketSurukle={a,p,x:e.clientX,y:e.clientY,pointerId:e.pointerId,rotate:e.button===2,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();return;}
  }

  if(e.button===1){e.preventDefault();drag={x:e.clientX,y:e.clientY,l:mapBox.scrollLeft,t:mapBox.scrollTop,moved:false,orta:true};canvas.setPointerCapture(e.pointerId);return;}
  if(e.button!==0)return;const p=koordinat(e);
  if(duzenleme&&['arazi','etiket','renk'].includes(editorMod)){drag={x:e.clientX,y:e.clientY,l:mapBox.scrollLeft,t:mapBox.scrollTop,moved:false};canvas.setPointerCapture(e.pointerId);return;}
  if(duzenleme&&editorMod==='su'){
   if(suCizim!==null){drag={x:e.clientX,y:e.clientY,l:mapBox.scrollLeft,t:mapBox.scrollTop,moved:false};canvas.setPointerCapture(e.pointerId);return}
   const active=curSu(),hit=active?suTutamaclari(active,suKoseIdx).map(i=>({i,d:Math.hypot(active.pts[i][0]-p[0],active.pts[i][1]-p[1])})).sort((a,b)=>a.d-b.d)[0]:null;
   const idx=hit&&hit.d<=Math.max(4,8*h.W/canvas.clientWidth)?hit.i:null,a=idx!==null?active:haritaSuBul(h,...p);
   if(a){const move=idx!==null||suBicimi(a)==='kapali';editorSuSec(a.id,idx);if(move){suSurukle={a,p,idx,pts:a.pts,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();}return}
  }
  if(duzenleme&&editorMod==='tarim'){
   if(tarimCizim!==null){drag={x:e.clientX,y:e.clientY,l:mapBox.scrollLeft,t:mapBox.scrollTop,moved:false};canvas.setPointerCapture(e.pointerId);return}
   const active=h.tarimAlanlari.find(a=>a.id===tarimSecili),idx=active?.pts.findIndex(v=>Math.hypot(v[0]-p[0],v[1]-p[1])<Math.max(4,7*h.W/canvas.clientWidth))??-1;
   const a=idx>=0?active:haritaTarimBul(h,...p);if(a){editorTarimSec(a.id);tarimSurukle={a,p,idx,pts:a.pts,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();return}
  }
  if(duzenleme&&editorMod==='bitki'){
   if(bitkiModu==='firca'||bitkiModu==='silgi'){bitkiStroke={pts:[p],yaricap:bitkiFircaBoyut.valueAsNumber};bitkiHayalet(p,bitkiStroke.yaricap,bitkiModu==='silgi');canvas.setPointerCapture(e.pointerId);e.preventDefault();return;}
   if(bitkiModu==='tek'){bitkiStroke={pts:[p],tek:true};canvas.setPointerCapture(e.pointerId);e.preventDefault();return;}
   const t=haritaBitkiBul(h,...p);if(t){editorBitkiSec(t.id);bitkiSurukle={t,p,hedef:t.p,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();return;}
  }
  if(duzenleme&&editorMod==='sur'&&!kuleEkleModu){
   const id=haritaSavunmaBul(h,...p);if(id){editorSavunmaSec(id);const t=h.sur?.kuleler.find(t=>t.id===id);if(t&&!t.kapı){kuleSurukle={t,p,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();}return}
  }
  if(duzenleme&&editorMod==='yol'&&!yolEkleModu){const r=haritaYolBul(h,...p,true);if(r){editorYolSec(r.id);if(r.onarim||r.sinir||r.cizgi)return;yolSurukle={r,p,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();return;}}
  const b=duzenleme&&editorMod==='bina'?haritaBinaBul(h,...p):null;
  if(duzenleme&&b){editorBinaSec(b.id);if(b.kilit)return;binaSurukle={b,p,cx:b.cx,cy:b.cy,moved:false};canvas.setPointerCapture(e.pointerId);e.preventDefault();return;}
  drag={x:e.clientX,y:e.clientY,l:mapBox.scrollLeft,t:mapBox.scrollTop,moved:false};if(e.pointerType==='mouse'||duzenleme)canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(etiketSurukle){etiketSurukleGoster(e);return;}
  if(duzenleme&&editorMod==='yol'&&yolEkleModu&&!drag?.moved){yolCizim.onizleme=yolAdim(koordinat(e));yolCizimGoster();}
  if(suSurukle){const d=suSurukle,p=koordinat(e),delta=[p[0]-d.p[0],p[1]-d.p[1]];if(Math.hypot(...delta)>.5)d.moved=true;if(!d.moved)return;
   if(d.idx!==null){const q=d.a.pts[d.idx].map((v,i)=>v+delta[i]).map(v=>grid.checked?Math.round(v/5)*5:v);d.pts=suKoseTasi(d.a,d.idx,q)}else{const g=suOlculeri(d.a),target=[g.x+delta[0],g.y+delta[1]].map(v=>grid.checked?Math.round(v/5)*5:v);d.pts=d.a.pts.map(v=>[v[0]+target[0]-g.x,v[1]+target[1]-g.y])}
   suHayalet(d.pts);return}
  if(tarimSurukle){const d=tarimSurukle,p=koordinat(e),dx=p[0]-d.p[0],dy=p[1]-d.p[1];if(Math.hypot(dx,dy)>.5)d.moved=true;if(!d.moved)return;d.pts=d.a.pts.map((v,i)=>d.idx>=0&&i!==d.idx?v:[v[0]+dx,v[1]+dy].map(n=>grid.checked?Math.round(n/5)*5:n));tarimHayalet(d.pts);return}
  if(bitkiStroke){const p=koordinat(e),d=bitkiStroke;if(d.tek)return;const last=d.pts.at(-1),delta=Math.hypot(p[0]-last[0],p[1]-last[1]),spacing=Math.max(3,d.yaricap*.45);if(delta>=spacing&&d.pts.length<160){const n=Math.min(160-d.pts.length,Math.floor(delta/spacing));for(let i=1;i<=n;i++)d.pts.push([last[0]+(p[0]-last[0])*i/n,last[1]+(p[1]-last[1])*i/n])}bitkiHayalet(p,d.yaricap,bitkiModu==='silgi');return}
  if(bitkiSurukle){const p=koordinat(e),d=bitkiSurukle;let q=[d.t.p[0]+p[0]-d.p[0],d.t.p[1]+p[1]-d.p[1]];if(grid.checked)q=q.map(v=>Math.round(v/5)*5);d.hedef=q;d.moved=d.moved||Math.hypot(q[0]-d.t.p[0],q[1]-d.t.p[1])>.5;if(d.moved)bitkiHayalet(q,d.t.r,false);return;}
  if(kuleSurukle){const p=koordinat(e),d=kuleSurukle;d.moved=d.moved||Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>1;if(!d.moved)return;d.hedef=haritaSurNoktasi(h.sur,haritaSurOrani(h.sur,p));
   if(!hayalet){hayalet=document.createElementNS('http://www.w3.org/2000/svg','circle');hayalet.setAttribute('fill','#557ea1');hayalet.setAttribute('fill-opacity','.4');hayalet.setAttribute('stroke','#355c78');hayalet.setAttribute('stroke-width','1.5');hayalet.setAttribute('r',d.t.r);canvas.querySelector('svg')?.append(hayalet)}
   hayalet.setAttribute('cx',d.hedef[0]);hayalet.setAttribute('cy',d.hedef[1]);return;}
  if(yolSurukle){const p=koordinat(e),d=yolSurukle;d.moved=d.moved||Math.hypot(p[0]-d.p[0],p[1]-d.p[1])>1;if(!d.moved)return;d.ara=grid.checked?p.map(v=>Math.round(v/5)*5):p;
   if(!hayalet){hayalet=document.createElementNS('http://www.w3.org/2000/svg','polyline');hayalet.setAttribute('fill','none');hayalet.setAttribute('stroke','#355c78');hayalet.setAttribute('stroke-width','3');hayalet.setAttribute('stroke-dasharray','4 2');canvas.querySelector('svg')?.append(hayalet)}
   hayalet.setAttribute('points',[d.r.pts[0],d.ara,d.r.pts.at(-1)].map(p=>p.join(',')).join(' '));return;}
  if(binaSurukle){const q=koordinat(e),d=binaSurukle,b=d.b;let x=b.cx+q[0]-d.p[0],y=b.cy+q[1]-d.p[1];if(grid.checked){x=Math.round(x/5)*5;y=Math.round(y/5)*5}d.cx=x;d.cy=y;d.moved=d.moved||Math.hypot(x-b.cx,y-b.cy)>.5;if(!d.moved)return;
   if(!hayalet){hayalet=document.createElementNS('http://www.w3.org/2000/svg','polygon');hayalet.setAttribute('fill','#557ea1');hayalet.setAttribute('fill-opacity','.35');hayalet.setAttribute('stroke','#355c78');hayalet.setAttribute('stroke-width','1.5');hayalet.setAttribute('stroke-dasharray','3 2');hayalet.setAttribute('pointer-events','none');canvas.querySelector('svg')?.append(hayalet)}
   hayalet.setAttribute('points',b.pts.map(p=>[p[0]+x-b.cx,p[1]+y-b.cy].join(',')).join(' '));return;
  }
  if(drag&&(e.pointerType==='mouse'||duzenleme)){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.hypot(dx,dy)>5){drag.moved=true;mapBox.scrollLeft=drag.l-dx;mapBox.scrollTop=drag.t-dy;}}
 });
 canvas.addEventListener('pointerup',e=>{
  if(etiketSurukle){etiketSurukleBitir(e);return;}
  if(suSurukle){const d=suSurukle;suSurukle=null;surukleBitir();if(d.moved)suUygula(d.a,d.pts,d.a.tur);return}
  if(tarimSurukle){const d=tarimSurukle;tarimSurukle=null;surukleBitir();if(d.moved)tarimUygula(d.a,d.pts,d.a.tur,d.a.urun);return}
  if(bitkiStroke){const d=bitkiStroke;bitkiStroke=null;tarimSurukle=null;surukleBitir();if(d.tek){const p=koordinat(e);bitkiOlustur(grid.checked?p.map(v=>Math.round(v/5)*5):p)}else bitkiFircaUygula(d.pts);return;}
  if(bitkiSurukle){const d=bitkiSurukle;bitkiSurukle=null;surukleBitir();if(d.moved)bitkiUygula(d.t,d.hedef,d.t.r,d.t.tur);return;}
  if(kuleSurukle){const d=kuleSurukle;kuleSurukle=null;surukleBitir();if(d.moved&&h.sur)kuleUygula(d.t,haritaSurOrani(h.sur,d.hedef),d.t.r);return;}
  if(yolSurukle){const d=yolSurukle;yolSurukle=null;surukleBitir();if(d.moved)yolUygula(d.r.id,d.r.tur,d.r.genislik,d.ara);return;}
  if(binaSurukle){const d=binaSurukle;surukleBitir();if(d.moved)geometriUygula(d.b.id,d.cx,d.cy,d.b.w,d.b.h,d.b.aci);return;}
  const d=drag;drag=null;if(d?.moved||d?.orta||e.button!==0)return;const [x,y]=koordinat(e),b=haritaBinaBul(h,x,y);
  if(duzenleme){if(editorMod==='renk')return;if(editorMod==='etiket'){etiketHaritaTikla([x,y]);return;}if(editorMod==='arazi'){araziKonum([x,y].map(v=>grid.checked?Math.round(v/5)*5:v));return;}if(editorMod==='su'){if(suCizim!==null){if(suCizim.length>=40){mesaj('En fazla 40 nokta çizilebilir.',true);return}suCizim.push([x,y].map(v=>grid.checked?Math.round(v/5)*5:v));suKontroller();ciz()}else{const a=haritaSuBul(h,x,y);if(a)editorSuSec(a.id)}return;}if(editorMod==='tarim'){if(tarimCizim!==null){const p=[x,y].map(v=>grid.checked?Math.round(v/5)*5:v);if(tarimCizim.length>=12){mesaj('En fazla 12 köşe çizilebilir.',true);return}tarimCizim.push(p);tarimKontroller();ciz();}else{const a=haritaTarimBul(h,x,y);if(a)editorTarimSec(a.id)}return;}if(editorMod==='bitki'){const t=haritaBitkiBul(h,x,y);if(t)editorBitkiSec(t.id);return;}if(editorMod==='sur'){if(kuleEkleModu&&h.sur){const oran=haritaSurOrani(h.sur,[x,y]),p=haritaSurNoktasi(h.sur,oran);if(Math.hypot(p[0]-x,p[1]-y)>12){mesaj('Kule için sur hattına yakın bir noktaya tıkla.',true);return}kuleOlustur(oran)}else{const id=haritaSavunmaBul(h,x,y);if(id)editorSavunmaSec(id)}return;}if(editorMod==='yol'){if(yolEkleModu){yolCizimTikla([x,y])}else{const r=haritaYolBul(h,x,y,true);if(r)editorYolSec(r.id)}}else if(b)editorBinaSec(b.id);return;}
  const mark=ozelEtiketler?haritaEtiketBul(h,x,y,Math.max(2,3*h.W/canvas.clientWidth)):null;if(mark){etiketBakSec(mark);return;}
  if(b)sec(b);else if(haritaKapiBul(h,x,y))kapiSec(haritaKapiBul(h,x,y));else if(bolgeGoster){const q=haritaBolgeBul(h,x,y);if(q)bolgeSec(q,false)}
 });
 canvas.addEventListener('lostpointercapture',e=>{if(etiketSurukle?.pointerId===e.pointerId){etiketSurukle=null;ciz()}});
 canvas.addEventListener('pointercancel',()=>{if(etiketSurukle){etiketSurukle=null;ciz()}drag=null;yolSurukle=null;kuleSurukle=null;bitkiSurukle=null;bitkiStroke=null;suSurukle=null;tarimSurukle=null;surukleBitir()});
 const ozelCheck=eleman('input');ozelCheck.type='checkbox';ozelCheck.checked=true;const ozelLabel=eleman('label',null,'yd-map-toggle');ozelLabel.append(ozelCheck,document.createTextNode('Özel etiketler'));
 ozelCheck.addEventListener('change',()=>{ozelEtiketler=ozelCheck.checked;if(!ozelEtiketler){etiketBakId=null;etiketBakSelect.value='';secim.textContent='Özel etiketler gizlendi.';}etiketBakListe();ciz()});
 const etiketBakLabel=eleman('label','Özel etiket veya işaret','yd-map-select-label'),etiketBakSelect=eleman('select');etiketBakSelect.setAttribute('aria-label','Haritadaki özel etiketi seç');etiketBakLabel.append(etiketBakSelect);
 function etiketBakListe(){
  const list=ozelEtiketler?(h.haritaEtiketleri??[]):[];etiketBakLabel.hidden=!list.length;etiketBakSelect.disabled=duzenleme||!list.length;
  etiketBakSelect.replaceChildren(new Option('Etiket seç…',''),...list.map(a=>new Option(a.ad+' — '+etiketTurleri[a.tur],a.id)));
  if(list.some(a=>a.id===etiketBakId))etiketBakSelect.value=etiketBakId;else etiketBakId=null;
 }
 function etiketBakSec(a,odakla=false){
  if(!a)return;ozelEtiketler=ozelCheck.checked=true;etiketBakId=a.id;etiketBakSelect.value=a.id;secili=null;select.value='';seciliBolge=null;activeDistrict=null;bolgeSelect.value='';bolgePanel.hidden=true;seciliKapi=null;kapiSelect.value='';inspectorKapat();ciz();
  secim.replaceChildren(eleman('strong',a.ad),eleman('span',etiketTurleri[a.tur]+(!a.disari?' · SVG/PNG’de gizli':''),'yd-muted'));
  if(a.not){const p=eleman('p',a.not,'yd-etiket-notu');secim.append(p)}
  if(odakla)requestAnimationFrame(()=>{if(canvas.isConnected)yaklastir(Math.max(zoom,1.5),{x:a.p[0],y:a.p[1],w:0,h:0})});
 }
 etiketBakSelect.addEventListener('change',()=>{const a=h.haritaEtiketleri?.find(a=>a.id===etiketBakSelect.value);if(a)etiketBakSec(a,true);else{etiketBakId=null;ciz();secim.textContent='Bir mekana veya etikete tıklayarak kaydını aç.'}});
 controls.append(eksi,zoomYazi,arti,sigdir,etiket,isimEtiket,ozelLabel,katmanLabel);
 function indir(blob,uzanti){const url=URL.createObjectURL(blob),a=eleman('a');a.href=url;a.download=dosyaAdi(h.ad)+'-harita.'+uzanti;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 const svgBlob=()=>new Blob([haritaSVG(h,{renkler:kayitli.renkler,etiketler,mekanIsimleri,vurguluIds:katmanIds(),bolgeler:bolgeGoster,ozelEtiketler,etiketDisari:true})],{type:'image/svg+xml;charset=utf-8'});
 const svg=dugme('SVG İndir',()=>indir(svgBlob(),'svg'));
 const png=dugme('PNG İndir',()=>{const url=URL.createObjectURL(svgBlob()),img=new Image();img.onload=()=>{try{const cv=document.createElement('canvas'),s=Math.min(2,4096/h.W,4096/h.H);cv.width=Math.round(h.W*s);cv.height=Math.round(h.H*s);const c=cv.getContext('2d');if(!c)throw new Error();c.drawImage(img,0,0,cv.width,cv.height);cv.toBlob(blob=>{if(blob)indir(blob,'png');else durum('Harita indirilemedi.','hata')},'image/png')}catch(e){durum('Harita indirilemedi.','hata')}finally{URL.revokeObjectURL(url)}};img.onerror=()=>{URL.revokeObjectURL(url);durum('Harita indirilemedi.','hata')};img.src=url});controls.append(svg,png);
 const bolgePanel=eleman('div',null,'yd-bolge-panel'),bolgeLabel=eleman('label','Mahalle veya bölge','yd-map-select-label'),bolgeSelect=eleman('select');
 bolgeSelect.setAttribute('aria-label','Haritadaki bölgeyi seç');bolgeSelect.append(new Option('Bölge seç…',''));for(const d of h.bolgeler)bolgeSelect.append(new Option(d.ad+' — '+bolgeTurleri[d.tur].ad,d.id));bolgeLabel.append(bolgeSelect);
 const showLabel=eleman('label',null,'yd-map-toggle'),showCheck=eleman('input');showCheck.type='checkbox';showCheck.checked=true;showLabel.append(showCheck,document.createTextNode('Bölgeleri göster'));
 showCheck.addEventListener('change',()=>{bolgeGoster=showCheck.checked;ciz()});
 const blockHeader=eleman('div',null,'yd-bolge-baslik'),blockInfo=eleman('p',null,'yd-muted'),switcher=eleman('select'),search=eleman('input'),results=eleman('div',null,'yd-bolge-kayitlar'),pager=eleman('div',null,'yd-bolge-sayfa');
 switcher.setAttribute('aria-label','Bölge kayıt türü');search.type='search';search.placeholder='Bölge kayıtlarında ara';search.setAttribute('aria-label','Bölge kayıtlarında ara');
 let activeDistrict=null,page=0;
 function bolgeListe(){
  if(!activeDistrict)return;
  const ids=activeDistrict[switcher.value]??[],q=search.value.trim().toLocaleLowerCase('tr'),mode=switcher.value;
  function record(id){return mode==='yerler'?yerMap.get(id):mode==='haneler'?haneMap.get(id):kisiler.get(id)}
  const matches=ids.map(record).filter(Boolean).filter(r=>!q||String(r.gosterimAdi??r.ad??'').toLocaleLowerCase('tr').includes(q)||String(r.meslek?.ad??r.tur??'').toLocaleLowerCase('tr').includes(q));
  const max=Math.max(0,Math.ceil(matches.length/12)-1);page=Math.min(page,max);results.replaceChildren();
  for(const r of matches.slice(page*12,page*12+12)){
   const b=dugme(r.gosterimAdi??r.ad,()=>mode==='yerler'?yerAc(r.id):mode==='haneler'?haneAc(r):kisiAc(r),'yd-baglanti');
   const desc=mode==='haneler'?sayi.format(r.uyeler?.length??0)+' kişi':mode==='yerler'?r.tur:r.meslek?.ad??'';
   const row=eleman('div',null,'yd-bolge-kayit');row.append(b,eleman('span',desc,'yd-muted'));results.append(row);
  }
  if(!matches.length)results.append(eleman('p','Bu türde kayıt bulunamadı.','yd-muted'));
  const prev=dugme('Önceki',()=>{page--;bolgeListe()}),next=dugme('Sonraki',()=>{page++;bolgeListe()});prev.disabled=page===0;next.disabled=page===max;
  pager.replaceChildren(prev,eleman('span',sayi.format(matches.length)+' kayıt · '+(page+1)+' / '+(max+1),'yd-muted'),next);pager.hidden=matches.length<=12;
 }
 function bolgeSec(d,odakla=false){
  etiketBakId=null;etiketBakSelect.value='';
  if(!d)return;seciliKapi=null;kapiSelect.value='';activeDistrict=d;seciliBolge=d.id;secili=null;select.value='';bolgeSelect.value=d.id;bolgeGoster=true;showCheck.checked=true;inspectorKapat();
  const title=eleman('h4',d.ad),titleRow=eleman('div',null,'yd-edit-heading yd-bolge-ad');
  const edit=duzenleDugmesi('Bölge adını düzenle: '+d.ad,()=>duzenlemeAc('bolge',d.id,{ad:d.ad,guncelle(ad){
   d.ad=ad;const opt=Array.from(bolgeSelect.options).find(o=>o.value===d.id);if(opt)opt.textContent=ad+' — '+bolgeTurleri[d.tur].ad;
   title.textContent=ad;edit.title='Bölge adını düzenle: '+ad;edit.setAttribute('aria-label',edit.title);
   if(activeDistrict===d){secim.textContent=ad+' · '+bolgeTurleri[d.tur].ad;}
   ciz();
  }}));
  titleRow.append(title,edit);blockHeader.replaceChildren(titleRow,eleman('span',bolgeTurleri[d.tur].ad,'yd-muted'));
  blockInfo.textContent=[d.yerler.length+' yer',d.haneler.length+' hane',d.kisiler.length+' sakin',d.calisanlar.length+' çalışan'].join(' · ');
  switcher.replaceChildren(...[['yerler','Yerler'],['haneler','Haneler'],['kisiler','Sakinler'],['calisanlar','Çalışanlar']].map(([k,t])=>new Option(t+' ('+sayi.format(d[k].length)+')',k)));
  page=0;search.value='';bolgePanel.hidden=false;bolgeListe();ciz();secim.textContent=d.ad+' · '+bolgeTurleri[d.tur].ad;
  if(odakla)requestAnimationFrame(()=>{if(canvas.isConnected)yaklastir(Math.max(zoom,1.5),{x:d.merkez[0],y:d.merkez[1],w:0,h:0})});
 }
 switcher.addEventListener('change',()=>{page=0;bolgeListe()});search.addEventListener('input',()=>{page=0;bolgeListe()});
 bolgeSelect.addEventListener('change',()=>{const d=h.bolgeler.find(d=>d.id===bolgeSelect.value);if(d)bolgeSec(d,true);else{seciliBolge=null;activeDistrict=null;bolgePanel.hidden=true;ciz()}});
 const filters=eleman('div',null,'yd-bolge-filtre');filters.append(switcher,search);bolgePanel.append(blockHeader,blockInfo,filters,results,pager);bolgePanel.hidden=true;
 if(h.bolgeler.length){ust.append(bolgeLabel);controls.append(showLabel)}
 kapiLabel.hidden=!h.sur?.kapilar.length;ust.append(kapiLabel);
 // Separate edit session. Draft commands never touch local storage until Save.
 const mapArea=eleman('div',null,'yd-map-area'),editor=eleman('section',null,'yd-map-editor'),editorHead=eleman('div',null,'yd-map-editor-head'),editorTools=eleman('div',null,'yd-map-editor-actions'),editorFields=eleman('div',null,'yd-map-editor-fields'),editorMessage=eleman('p',null,'yd-map-editor-message'),uyariPanel=eleman('div',null,'yd-map-edit-warning');
 editor.hidden=true;editorMessage.setAttribute('role','status');uyariPanel.setAttribute('aria-live','polite');
 const editToggle=dugme('Haritayı Düzenle',()=>editorAc(),'yd-map-edit-start');
 const undo=dugme('Geri Al',()=>{if(!gecmis.length)return;gelecek.push(taslak);taslak=gecmis.pop();editorYenile()}),redo=dugme('İleri Al',()=>{if(!gelecek.length)return;gecmis.push(taslak);taslak=gelecek.pop();editorYenile()});
 const save=dugme('Kaydet',editorKaydet,'yd-map-save'),cancel=dugme('Vazgeç',()=>{taslak=structuredClone(kayitli);editorKapat()}),reset=dugme('İlk Haritaya Dön',()=>komut({binalar:[],yollar:[],savunma:null,bitkiler:[],tarim:[],su:[],arazi:[],etiket:[],renkler:{}}));
 const grid=eleman('input');grid.type='checkbox';grid.addEventListener('change',ciz);const gridLabel=eleman('label',null,'yd-map-toggle');gridLabel.append(grid,document.createTextNode('Izgaraya hizala'));
 const binaSec=eleman('select');binaSec.setAttribute('aria-label','Düzenlenecek bina');const binaLabel=eleman('label','Bina','yd-map-editor-select');binaLabel.append(binaSec);binaSec.addEventListener('change',()=>editorBinaSec(binaSec.value));
 const fields={};for(const [key,ad,min,max,step] of [['x','X',0,100000,.5],['y','Y',0,100000,.5],['w','Genişlik',6,160,.5],['h','Uzunluk',6,160,.5],['a','Açı (°)',-360,360,1]]){
  const l=eleman('label',ad),i=eleman('input');i.type='number';i.min=min;i.max=max;i.step=step;i.setAttribute('aria-label',ad);l.append(i);fields[key]=i;editorFields.append(l);
 }
 const apply=dugme('Uygula',()=>geometriUygula(editorSecili,...['x','y','w','h'].map(k=>fields[k].valueAsNumber),fields.a.valueAsNumber*Math.PI/180));
 const left=dugme('−15°',()=>dondur(-15)),right=dugme('+15°',()=>dondur(15));
 const lock=dugme('Kilitle',()=>bayrak('kilit')),hide=dugme('Haritadan kaldır',()=>bayrak('gizli')),restore=dugme('Binayı sıfırla',()=>komut({...taslak,binalar:taslak.binalar.filter(d=>d.id!==editorSecili)}));
 const addYer=dugme('Yer Oluştur',()=>{editorKapat();elleFormAc('yer')}),addHane=dugme('Hane Ekle',()=>{editorKapat();elleFormAc('hane')});
 const details=eleman('div',null,'yd-map-editor-actions');details.append(apply,left,right,lock,hide,restore);
 editorHead.append(eleman('strong','Harita Düzenleme'),save,cancel);editorTools.append(undo,redo,gridLabel,reset,addYer,addHane);
 const mode=eleman('select');mode.setAttribute('aria-label','Düzenleme türü');mode.append(new Option('Binalar','bina'),new Option('Yollar','yol'),new Option('Sur ve Kapılar','sur'),new Option('Bitki Örtüsü','bitki'),new Option('Tarım Alanları','tarim'),new Option('Su ve Kıyılar','su'),new Option('Arazi ve Yükselti','arazi'),new Option('Etiketler ve İşaretler','etiket'),new Option('Zemin Renkleri','renk'));
 const modeLabel=eleman('label','Düzenleme türü','yd-map-editor-select');modeLabel.append(mode);
 const yolPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields'),yolActions=eleman('div',null,'yd-map-editor-actions'),yolSec=eleman('select'),yolTur=eleman('select'),yolGenislik=eleman('input'),yolX=eleman('input'),yolY=eleman('input');
 function alanli(label,input){const l=eleman('label',label,'yd-map-editor-select');input.setAttribute('aria-label',label);l.append(input);return l}
 const yolLabel=alanli('Yol',yolSec),turLabel=alanli('Yol türü',yolTur),widthLabel=alanli('Yol genişliği',yolGenislik),xLabel=alanli('Güzergâh X',yolX),yLabel=alanli('Güzergâh Y',yolY);
 yolGenislik.type='number';yolGenislik.min=.25;yolGenislik.max=20;yolGenislik.step=.25;
 for(const i of [yolX,yolY]){i.type='number';i.step=.5;i.min=0;i.max=100000}
 for(const [k,t] of Object.entries(yolTurleri))yolTur.append(new Option(t,k));
 const roadApply=dugme('Yolu Uygula',()=>{const r=curYol();if(!r)return;yolUygula(r.id,yolTur.value,yolGenislik.valueAsNumber,yolPatch(r)?.ara??null)});
 const bendApply=dugme('Güzergâhı Uygula',()=>{const r=curYol();if(r)yolUygula(r.id,yolTur.value,yolGenislik.valueAsNumber,[yolX.valueAsNumber,yolY.valueAsNumber])});
 const roadReset=dugme('Yolu Sıfırla',()=>{if(seciliYol)komut({...taslak,yollar:taslak.yollar.filter(d=>d.id!==seciliYol)})});
 const roadDelete=dugme('Yolu Sil',()=>{if(curOnarilacakYol()){komut({...taslak,yollar:taslak.yollar.filter(d=>d.id!==seciliYol)});return;}const r=curYol();if(!r)return;const p=yolPatch(r);if(p.yeni)komut({...taslak,yollar:taslak.yollar.filter(d=>d.id!==r.id)});else yolKomut({...p,sil:true})});
 const roadAdd=dugme('Yeni Yol',()=>{yolEkleModu=!yolEkleModu;yolCizim=yolEkleModu?{pts:[],bas:null,onizleme:null,id:'elle-yol-'+crypto.randomUUID()}:null;if(yolEkleModu){yolTur.value='sokak';yolGenislik.value=4;}editorKontroller();ciz()});
 const roadCreate=dugme('Yolu Tamamla',()=>yolCizimBitir());
 const roadBack=dugme('Son Noktayı Geri Al',()=>{if(!yolCizim?.pts.length)return;yolCizim.pts.pop();if(!yolCizim.pts.length)yolCizim.bas=null;yolCizim.onizleme=null;editorKontroller();ciz()});
 function yolAdim(p){return haritaYolCizimAdimi(h,yolCizim.pts,p,Math.max(2,Math.min(10,6*h.W/Math.max(1,canvas.clientWidth))),grid.checked?p.map(v=>Math.round(v/5)*5):p)}
 function yolCizimGoster(){
  const root=canvas.querySelector('svg');if(!root||!yolCizim)return;root.querySelector('[data-yol-cizim]')?.remove();
  const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');g.setAttribute('data-yol-cizim','true');g.setAttribute('pointer-events','none');
  const ekle=(tag,attrs)=>{const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);g.append(el)};
  const pts=yolCizim.pts,preview=yolCizim.onizleme,points=preview?.p?[...pts,preview.p]:pts;
  if(points.length>1)ekle('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#286785','stroke-width':Math.max(2,yolGenislik.valueAsNumber||4),'stroke-linejoin':'round','stroke-linecap':'round','stroke-dasharray':'5 3',opacity:'.85'});
  for(const p of pts)ekle('circle',{cx:p[0],cy:p[1],r:2.5,fill:'#fff',stroke:'#286785','stroke-width':1.2});
  if(preview?.p)ekle('circle',{cx:preview.p[0],cy:preview.p[1],r:preview.baglanti?4:2.5,fill:preview.baglanti?'#39804d':'#fff',stroke:'#286785','stroke-width':1});
  root.append(g);
 }
 function yolCizimPatch(pts,bitis=null){return {id:yolCizim.id,noktalar:pts,baslangic:yolCizim.bas,bitis,tur:yolTur.value,genislik:yolGenislik.valueAsNumber,yeni:true,sil:false}}
 function yolCizimTikla(p){
  if(yolCizim.pts.length>=40){mesaj('En fazla 40 nokta çizilebilir. Yolu tamamla veya son noktayı geri al.',true);return}
  const a=yolAdim(p);if(a.hata){mesaj(a.hata,true);return}
  if(!yolCizim.pts.length){yolCizim.bas=a.baglanti;yolCizim.pts=[a.p];}
  else{const pts=[...yolCizim.pts,a.p],d=yolCizimPatch(pts,a.baglanti),test=haritaYolAdayi(h,d);if(test.hata){mesaj(test.hata,true);return}
   if(a.baglanti){yolCizimBitir(pts,a.baglanti);return}yolCizim.pts=pts;}
  yolCizim.onizleme=null;editorKontroller();ciz();
 }
 function yolCizimBitir(pts=yolCizim?.pts,bitis=null){
  if(!pts||pts.length<2)return;
  const d=yolCizimPatch(pts,bitis);if(yolKomut(d)){editorYolSec(d.id);mesaj(bitis?'Yeni yol mevcut yola bağlandı. Haritayı kaydederek onayla.':'Yeni yol tamamlandı. Haritayı kaydederek onayla.');}
 }
 const deleted=eleman('select'),deletedLabel=alanli('Silinen yollar',deleted),undelete=dugme('Yolu Geri Getir',()=>{if(deleted.value)komut({...taslak,yollar:taslak.yollar.filter(d=>d.id!==deleted.value)})});
 yolPanel.append(yolLabel,turLabel,widthLabel,xLabel,yLabel,deletedLabel);yolActions.append(roadApply,bendApply,roadReset,roadDelete,roadAdd,roadBack,roadCreate,undelete);
 mode.addEventListener('change',()=>{editorMod=mode.value;mapArea.classList.toggle('yd-map-area-tarim',['tarim','su','arazi','etiket'].includes(editorMod));yolEkleModu=false;yolCizim=null;kuleEkleModu=false;bitkiModu='sec';bitkiSecili=null;tarimSecili=null;tarimCizim=null;suSecili=null;suKoseIdx=null;suCizim=null;araziSecili=null;araziBekleyen=null;etiketSecili=null;etiketNokta=null;etiketBakId=null;if(editorMod==='etiket')ozelEtiketler=ozelCheck.checked=true;secili=null;secim.textContent=editorMod==='renk'?'Zemin renklerini seç; harita geometrisi değişmez.':editorMod==='etiket'?'Özel bir etiket veya işaret için haritada konum seç.':editorMod==='arazi'?'Arazi değişikliği için haritadan bir merkez seç.':editorMod==='su'?'Su alanını seç, kıyı noktalarını düzenle veya yeni su alanı çiz.':editorMod==='tarim'?'Tarım alanını seç, köşelerini düzenle veya yeni alan çiz.':editorMod==='bitki'?'Bitkiyi seç, sürükle veya fırçayla yeni bitkiler ekle.':editorMod==='sur'?'Sur, kapı veya kuleyi seçerek düzenle.':editorMod==='yol'?'Düzenleme modunda yolu seç veya sürükle; yeni yol için mevcut bir yoldan çizime başla.':'Düzenleme modunda bir binayı seçip sürükleyebilirsin.';editorYenile()});yolSec.addEventListener('change',()=>editorYolSec(yolSec.value));
 function curOnarilacakYol(){return h.onarilacakYollar?.find(r=>r.id===seciliYol)}
 function curYol(){return curOnarilacakYol()?null:h.yollar.find(r=>r.id===seciliYol)}
 function yolPatch(r){return r.onarilanYama??taslak.yollar.find(d=>d.id===r.id)??{id:r.id,a:r.a,b:r.b,ref:[r.pts[0],r.pts.at(-1)],tur:r.tur,genislik:r.genislik,ara:null,yeni:false,sil:false}}
 function yolKomut(d){const n=taslak.yollar.filter(v=>v.id!==d.id),i=taslak.yollar.findIndex(v=>v.id===d.id);n.splice(i<0?n.length:i,0,d);return komut({...taslak,yollar:n},d.id)}
 function yolUygula(id,tur,genislik,ara){const r=h.yollar.find(r=>r.id===id);if(!r)return;if(!Number.isFinite(genislik)||ara&&!ara.every(Number.isFinite)){mesaj('Geçerli yol genişliği ve koordinatlar gir.',true);return}yolKomut(r.cizgi?{...yolPatch(r),tur,genislik}:{...yolPatch(r),tur,genislik,ara})}
 function editorYolSec(id){seciliYol=id||null;yolEkleModu=false;yolCizim=null;editorKontroller();ciz()}
 function yolKontroller(){
  const isRoad=editorMod==='yol',r=curYol(),onarim=curOnarilacakYol(),add=yolEkleModu,disabled=kaydediliyor;
  for(const el of [binaLabel,editorFields,details,addYer,addHane])el.hidden=editorMod!=='bina';
  for(const el of [yolPanel,yolActions])el.hidden=!isRoad;
  if(!isRoad)return;
  yolSec.value=seciliYol??'';yolLabel.hidden=add;for(const el of [xLabel,yLabel])el.hidden=add||!r||r.sinir||r.cizgi;
  roadApply.hidden=roadReset.hidden=add||!!onarim;roadDelete.hidden=add;bendApply.hidden=add||!!onarim||!!r?.cizgi;turLabel.hidden=widthLabel.hidden=!!onarim&&!add;roadCreate.hidden=roadBack.hidden=!add;roadAdd.textContent=add?'Yeni Yoldan Vazgeç':'Yeni Yol';
  const ds=taslak.yollar.filter(d=>d.sil),previous=deleted.value;deleted.replaceChildren(...ds.map((d,i)=>new Option('Silinen yol '+(i+1),d.id)));if(ds.some(d=>d.id===previous))deleted.value=previous;deletedLabel.hidden=undelete.hidden=!ds.length||add;
  if(add){}
  else if(r){yolTur.value=r.tur;yolGenislik.value=String(Math.round(r.genislik*1000)/1000);const p=yolPatch(r).ara??[(r.pts[0][0]+r.pts.at(-1)[0])/2,(r.pts[0][1]+r.pts.at(-1)[1])/2];yolX.value=String(Math.round(p[0]*100)/100);yolY.value=String(Math.round(p[1]*100)/100)}
  for(const el of [yolTur,yolGenislik])el.disabled=disabled||!r&&!add;
  roadApply.disabled=roadReset.disabled=roadDelete.disabled=bendApply.disabled=disabled||!r;if(r){roadReset.disabled=disabled||!taslak.yollar.some(d=>d.id===r.id);roadDelete.disabled=disabled||r.sinir;bendApply.disabled=disabled||r.sinir;}
  if(onarim&&!add)roadDelete.disabled=disabled;
  roadCreate.disabled=disabled||!yolCizim||yolCizim.pts.length<2;roadBack.disabled=disabled||!yolCizim?.pts.length;roadAdd.disabled=undelete.disabled=disabled;
  mesaj(add?(yolCizim?.pts.length?'Haritada tıklayarak güzergâhı çiz. Başka bir yola ulaşırsan otomatik bağlanır; açık uç için Yolu Tamamla.':'Haritada mevcut bir yola tıklayarak başlangıç noktasını seç.'):r?(r.sinir?'Çevre yolunun yalnız türü ve genişliği değiştirilebilir.':r.cizgi?'Yolun türünü ve genişliğini değiştirebilirsin.':'Yolu sürükleyerek güzergâhı değiştir veya yeni ölçüler gir.'):onarim?'Bu eski yolun bağlantısı doğrulanamadı. Yolu Sil ile kayıtlı güzergâhı kaldırıp yeni yol çizebilirsin.':'Haritada bir yol seç veya Yeni Yol ile güzergâh çiz.');
 }
 // Map-only fortification controls: gates follow the actual approach roads.
 const surPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields yd-map-sur-fields'),surActions=eleman('div',null,'yd-map-editor-actions'),savunmaSelect=eleman('select'),surTur=eleman('select'),surOfset=eleman('input'),kapiAd=eleman('input'),kapiGenislik=eleman('input'),kuleOran=eleman('input'),kuleBoyut=eleman('input'),silinenKule=eleman('select');
 const savunmaLabel=alanli('Savunma öğesi',savunmaSelect),surTurLabel=alanli('Sur türü',surTur),surOfsetLabel=alanli('Sur hattı uzaklığı',surOfset),kapiAdLabel=alanli('Kapı adı',kapiAd),kapiGenislikLabel=alanli('Kapı açıklığı',kapiGenislik),kuleOranLabel=alanli('Sur üzerindeki konum (%)',kuleOran),kuleBoyutLabel=alanli('Kule yarıçapı',kuleBoyut),silinenKuleLabel=alanli('Kaldırılan kuleler',silinenKule);
 for(const [k,v] of Object.entries(surTurleri))surTur.append(new Option(v.ad,k));
 function numberInput(el,min,max,step){el.type='number';el.min=min;el.max=max;el.step=step}
 numberInput(surOfset,-5,18,.5);numberInput(kapiGenislik,14,48,.5);numberInput(kuleOran,0,99.99,.1);numberInput(kuleBoyut,2,12,.2);kapiAd.maxLength=80;
 function savunmaTaslak(){return structuredClone(taslak.savunma??haritaSurTaslagi(temelHarita))}
 function savunmaKomut(d){if(!d){mesaj('Yerleşimde henüz sur kurulabilecek yapı veya yol bulunmuyor.',true);return false}return komut({...taslak,savunma:d},'savunma')}
 function patchKule(d,t){return d.kuleler.find(v=>v.id===t.id)??{id:t.id,oran:null,r:null,sil:false,yeni:false}}
 function kuleUygula(t,oran,r){if(!Number.isFinite(r)||r<2||r>12||(!t.kapı&&(!Number.isFinite(oran)||oran<0||oran>=1))){mesaj('Geçerli kule konumu ve 2–12 arasında yarıçap gir.',true);return}
  const d=savunmaTaslak(),p={...patchKule(d,t),oran:t.kapı?null:oran,r};d.kuleler=d.kuleler.filter(v=>v.id!==t.id);d.kuleler.push(p);savunmaKomut(d)}
 function kuleOlustur(oran){const r=kuleBoyut.valueAsNumber;if(!Number.isFinite(oran)||oran<0||oran>=1||!Number.isFinite(r)||r<2||r>12){mesaj('Geçerli sur konumu ve kule yarıçapı gir.',true);return}
  const d=savunmaTaslak(),id='elle-kule-'+crypto.randomUUID();d.kuleler.push({id,oran,r,sil:false,yeni:true});if(savunmaKomut(d)){kuleEkleModu=false;editorSavunmaSec(id)}}
 const surApply=dugme('Sur Hattını Uygula',()=>{const d=savunmaTaslak(),v=surOfset.valueAsNumber;if(!d||!Number.isFinite(v)||v< -5||v>18){mesaj('−5 ile 18 arasında uzaklık gir.',true);return}d.tur=surTur.value;d.ofset=v;savunmaKomut(d)});
 const surToggle=dugme('Sur Oluştur',()=>{const d=savunmaTaslak();if(!d){mesaj('Önce yer veya hane oluştur.',true);return}d.aktif=!h.sur;if(d.aktif&&!taslak.savunma){d.tur=surTur.value;d.ofset=surOfset.valueAsNumber;}savunmaSecili='sur-hatti';savunmaKomut(d)});
 const surReset=dugme('Savunmayı Sıfırla',()=>komut({...taslak,savunma:null}));
 const gateApply=dugme('Kapıyı Uygula',()=>{const g=h.sur?.kapilar.find(g=>g.id===savunmaSecili),ad=kapiAd.value.trim(),w=kapiGenislik.valueAsNumber;if(!g||!ad||ad.length>80||!Number.isFinite(w)||w<14||w>48){mesaj('Geçerli kapı adı ve 14–48 arasında açıklık gir.',true);return}
  const d=savunmaTaslak(),old=d.kapilar.find(v=>v.id===g.id),genislik=Math.abs(w-g.genislik)<.006?old?.genislik??null:w;d.kapilar=d.kapilar.filter(v=>v.id!==g.id);d.kapilar.push({id:g.id,ad,genislik});savunmaKomut(d)});
 const gateReset=dugme('Kapıyı Sıfırla',()=>{const d=savunmaTaslak();d.kapilar=d.kapilar.filter(v=>v.id!==savunmaSecili);savunmaKomut(d)});
 const towerApply=dugme('Kuleyi Uygula',()=>{const t=h.sur?.kuleler.find(t=>t.id===savunmaSecili);if(t)kuleUygula(t,kuleOran.valueAsNumber/100,kuleBoyut.valueAsNumber)});
 const towerRemove=dugme('Kuleyi Kaldır',()=>{const t=h.sur?.kuleler.find(t=>t.id===savunmaSecili);if(!t)return;const d=savunmaTaslak(),p=patchKule(d,t);d.kuleler=d.kuleler.filter(v=>v.id!==t.id);if(!p.yeni)d.kuleler.push({...p,sil:true});if(savunmaKomut(d))editorSavunmaSec('sur-hatti')});
 const towerReset=dugme('Kuleyi Sıfırla',()=>{const d=savunmaTaslak();d.kuleler=d.kuleler.filter(v=>v.id!==savunmaSecili);savunmaKomut(d)});
 const towerRestore=dugme('Kuleyi Geri Getir',()=>{const d=savunmaTaslak();if(!d||!silinenKule.value)return;d.kuleler=d.kuleler.map(v=>v.id===silinenKule.value?{...v,sil:false}:v);savunmaKomut(d)});
 const towerAdd=dugme('Yeni Kule',()=>{kuleEkleModu=!kuleEkleModu;editorKontroller();ciz()});
 const towerCreate=dugme('Kule Ekle',()=>kuleOlustur(kuleOran.valueAsNumber/100));
 surPanel.append(savunmaLabel,surTurLabel,surOfsetLabel,kapiAdLabel,kapiGenislikLabel,kuleOranLabel,kuleBoyutLabel,silinenKuleLabel);
 surActions.append(surApply,surToggle,surReset,gateApply,gateReset,towerApply,towerRemove,towerReset,towerAdd,towerCreate,towerRestore);
 function editorSavunmaSec(id){savunmaSecili=id||'sur-hatti';kuleEkleModu=false;editorKontroller();ciz()}
 savunmaSelect.addEventListener('change',()=>editorSavunmaSec(savunmaSelect.value));
 function savunmaKontroller(){
  const active=editorMod==='sur';surPanel.hidden=surActions.hidden=!active;if(!active)return;
  const s=h.sur,d=taslak.savunma,add=kuleEkleModu,gate=s?.kapilar.find(g=>g.id===savunmaSecili),tower=s?.kuleler.find(t=>t.id===savunmaSecili),whole=!gate&&!tower&&!add;
  savunmaSelect.replaceChildren(new Option('Sur Hattı','sur-hatti'),...(s?.kapilar??[]).map(g=>new Option(g.ad,g.id)),...(s?.kuleler??[]).map((t,i)=>new Option((t.kapı?'Kapı Kulesi ':'Sur Kulesi ')+(i+1),t.id)));savunmaSelect.value=gate||tower?savunmaSecili:'sur-hatti';
  savunmaLabel.hidden=!s||add;surTurLabel.hidden=surOfsetLabel.hidden=!whole||!s&&!!d;surApply.hidden=!s||!whole;
  surToggle.hidden=!whole;surToggle.textContent=s?'Suru Haritadan Kaldır':d?.aktif===false?'Suru Geri Getir':'Sur Oluştur';surReset.disabled=!d||kaydediliyor;
  kapiAdLabel.hidden=kapiGenislikLabel.hidden=gateApply.hidden=gateReset.hidden=!gate||add;
  kuleOranLabel.hidden=!(add||tower&&!tower.kapı);kuleBoyutLabel.hidden=!add&&!tower;towerApply.hidden=towerRemove.hidden=towerReset.hidden=!tower||add;towerCreate.hidden=!add;towerAdd.hidden=!s;towerAdd.textContent=add?'Yeni Kuleden Vazgeç':'Yeni Kule';
  const removed=d?.kuleler.filter(v=>v.sil)??[],prev=silinenKule.value;silinenKule.replaceChildren(...removed.map((v,i)=>new Option('Kule '+(i+1),v.id)));if(removed.some(v=>v.id===prev))silinenKule.value=prev;silinenKuleLabel.hidden=towerRestore.hidden=!removed.length||!s||add;
  if(whole){surTur.value=s?.tur??d?.tur??haritaSurTemeli(temelHarita)?.tur??'tas';surOfset.value=d?.ofset??0}
  if(gate&&!add){kapiAd.value=gate.ad;kapiGenislik.value=String(Math.round(gate.genislik*1000)/1000);gateReset.disabled=kaydediliyor||!d?.kapilar.some(v=>v.id===gate.id)}
  if(tower&&!add){kuleOran.value=String(Math.min(99.99,Math.round(haritaSurOrani(s,tower.p)*10000)/100));kuleBoyut.value=String(tower.r);towerReset.disabled=kaydediliyor||!d?.kuleler.some(v=>v.id===tower.id)}
  if(add){kuleOran.value='50';kuleBoyut.value=String(surTurleri[s.tur].kule)}
  for(const el of [surApply,surToggle,gateApply,towerApply,towerRemove,towerAdd,towerCreate,towerRestore])el.disabled=kaydediliyor;
  mesaj(!s?'Sur oluşturabilir veya kaldırılmış suru geri getirebilirsin. Yeni surda temsili tarla ve bitki konumları yeniden hesaplanır.':add?'Sur üzerine tıkla veya kule konumunu yüzdeyle belirle.':gate?'Kapı yolun kesişimine bağlıdır. Adını ve açıklığını değiştirebilirsin.':tower?(tower.kapı?'Kapı kulesi açılan kapının kenarına bağlıdır.':'Kuleyi sur boyunca sürükle veya konumunu yüzdeyle değiştir.'):'Sur malzemesini ve hattının ilk plana göre uzaklığını düzenle.');
 }
 // Single plant placement and brush strokes share the map's transactional history.
 const bitkiPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields yd-map-bitki-fields'),bitkiActions=eleman('div',null,'yd-map-editor-actions'),bitkiArac=eleman('select'),bitkiSelect=eleman('select'),bitkiTur=eleman('select'),bitkiR=eleman('input'),bitkiX=eleman('input'),bitkiY=eleman('input'),bitkiFircaBoyut=eleman('input'),bitkiYogunluk=eleman('input'),bitkiSilinen=eleman('select');
 const bitkiAracLabel=alanli('Bitki örtüsü aracı',bitkiArac),bitkiSelectLabel=alanli('Bitki',bitkiSelect),bitkiTurLabel=alanli('Bitki türü',bitkiTur),bitkiRLabel=alanli('Bitki yarıçapı',bitkiR),bitkiXLabel=alanli('Bitki X',bitkiX),bitkiYLabel=alanli('Bitki Y',bitkiY),fircaBoyutLabel=alanli('Fırça yarıçapı',bitkiFircaBoyut),yogunlukLabel=alanli('Yoğunluk (%)',bitkiYogunluk),bitkiSilinenLabel=alanli('Kaldırılan bitkiler',bitkiSilinen);
 bitkiArac.append(new Option('Seç ve Düzenle','sec'),new Option('Tek Bitki Ekle','tek'),new Option('Orman Fırçası','firca'),new Option('Silgi','silgi'));
 for(const [k,v] of Object.entries(bitkiTurleri))bitkiTur.append(new Option(v,k));
 numberInput(bitkiR,1.5,18,.5);numberInput(bitkiX,0,100000,.5);numberInput(bitkiY,0,100000,.5);numberInput(bitkiFircaBoyut,8,100,2);numberInput(bitkiYogunluk,5,100,5);bitkiR.value=5;bitkiFircaBoyut.value=30;bitkiYogunluk.value=50;bitkiTur.value='genis';
 const bitkiSayisi=eleman('p',null,'yd-muted yd-bitki-sayisi');
 function bitkiHayalet(p,r,sil=false){
  if(!hayalet){hayalet=document.createElementNS('http://www.w3.org/2000/svg','circle');hayalet.setAttribute('fill-opacity','.20');hayalet.setAttribute('stroke-width','1.4');hayalet.setAttribute('stroke-dasharray','3 2');hayalet.setAttribute('pointer-events','none');canvas.querySelector('svg')?.append(hayalet)}
  hayalet.setAttribute('cx',p[0]);hayalet.setAttribute('cy',p[1]);hayalet.setAttribute('r',r);hayalet.setAttribute('fill',sil?'#ab4e52':'#4e8560');hayalet.setAttribute('stroke',sil?'#9b303b':'#355c78');
 }
 function bitkiPatch(t){return taslak.bitkiler.find(d=>d.id===t.id)??{id:t.id,p:t.p,r:t.r,tur:t.tur,yeni:t.id.startsWith('elle-bitki-'),sil:false}}
 function bitkiKomut(rs,hedef=null){if(rs.length>BITKI_YAMA_SINIRI){mesaj('Bu yerleşimde en fazla '+BITKI_YAMA_SINIRI+' bitki düzenlemesi saklanabilir.',true);return false}return komut({...taslak,bitkiler:rs},hedef)}
 function bitkiPatchDizi(d){const rs=taslak.bitkiler.slice(),i=rs.findIndex(v=>v.id===d.id);if(i<0)rs.push(d);else rs[i]=d;return rs}
 function bitkiUygula(t,p,r,tur){if(!p.every(Number.isFinite)||!Number.isFinite(r)||r<1.5||r>18){mesaj('Geçerli koordinat ve 1,5–18 arasında yarıçap gir.',true);return}
  bitkiKomut(bitkiPatchDizi({...bitkiPatch(t),p,r,tur,sil:false}),t.id)}
 function bitkiOlustur(p){const r=bitkiR.valueAsNumber,tur=bitkiTur.value;if(!p.every(Number.isFinite)||!Number.isFinite(r)||r<1.5||r>18){mesaj('Geçerli koordinat ve bitki yarıçapı gir.',true);return}
  const d={id:'elle-bitki-'+crypto.randomUUID(),p,r,tur,yeni:true,sil:false};if(bitkiKomut([...taslak.bitkiler,d],d.id)){bitkiModu='sec';editorBitkiSec(d.id)}}
 function bitkiSilDizi(hedefler){const ids=new Set(hedefler.map(t=>t.id)),rs=taslak.bitkiler.filter(d=>!ids.has(d.id));for(const t of hedefler){const d=bitkiPatch(t);if(!d.yeni)rs.push({...d,sil:true})}return rs}
 function bitkiFircaUygula(pts){
  const yaricap=bitkiFircaBoyut.valueAsNumber;if(!Number.isFinite(yaricap)||yaricap<8||yaricap>100){mesaj('Fırça yarıçapı 8–100 arasında olmalıdır.',true);return}
  if(bitkiModu==='silgi'){const ts=h.bitkiler.filter(t=>pts.some(p=>Math.hypot(t.p[0]-p[0],t.p[1]-p[1])<=yaricap));if(!ts.length){mesaj('Silgi alanında bitki bulunamadı.');return}if(bitkiKomut(bitkiSilDizi(ts)))mesaj(sayi.format(ts.length)+' bitki kaldırıldı.');return}
  const r=bitkiR.valueAsNumber,yogunluk=bitkiYogunluk.valueAsNumber;if(!Number.isFinite(r)||r<1.5||r>18||r>yaricap||!Number.isFinite(yogunluk)||yogunluk<5||yogunluk>100){mesaj('Geçerli bitki boyutu, fırça yarıçapı ve yoğunluk gir.',true);return}
  const free=BITKI_YAMA_SINIRI-taslak.bitkiler.length;if(free<=0){mesaj('Bitki düzenleme sınırına ulaşıldı.',true);return}
  const result=haritaBitkiFirca(h,pts,{tur:bitkiTur.value,r,yaricap,yogunluk,tohum:crypto.randomUUID(),sinir:free});
  if(!result.eklenen.length){mesaj('Fırça alanında uygun boş yer yok. Su, yollar, yapılar ve diğer bitkiler korunuyor.',true);return}
  if(bitkiKomut([...taslak.bitkiler,...result.eklenen]))mesaj(sayi.format(result.eklenen.length)+' bitki eklendi. Uygun olmayan noktalar atlandı.');
 }
 function editorBitkiSec(id){bitkiSecili=id||null;bitkiModu='sec';bitkiArac.value='sec';editorKontroller();ciz()}
 bitkiArac.addEventListener('change',()=>{bitkiModu=bitkiArac.value;bitkiSecili=null;editorKontroller();ciz()});
 bitkiSelect.addEventListener('change',()=>editorBitkiSec(bitkiSelect.value));
 const bitkiApply=dugme('Bitkiyi Uygula',()=>{const t=h.bitkiler.find(t=>t.id===bitkiSecili);if(t)bitkiUygula(t,[bitkiX.valueAsNumber,bitkiY.valueAsNumber],bitkiR.valueAsNumber,bitkiTur.value)});
 const bitkiAdd=dugme('Bitki Ekle',()=>bitkiOlustur([bitkiX.valueAsNumber,bitkiY.valueAsNumber]));
 const bitkiDelete=dugme('Bitkiyi Kaldır',()=>{const t=h.bitkiler.find(t=>t.id===bitkiSecili);if(t&&bitkiKomut(bitkiSilDizi([t]))){bitkiSecili=null;editorKontroller();ciz()}});
 const bitkiReset=dugme('Bitkiyi Sıfırla',()=>bitkiKomut(taslak.bitkiler.filter(d=>d.id!==bitkiSecili)));
 const bitkiRestore=dugme('Bitkiyi Geri Getir',()=>{const id=bitkiSilinen.value;if(id)bitkiKomut(taslak.bitkiler.map(d=>d.id===id?{...d,sil:false}:d),id)});
 const bitkiResetAll=dugme('Bitki Örtüsünü Sıfırla',()=>bitkiKomut([]));
 bitkiPanel.append(bitkiAracLabel,bitkiSelectLabel,bitkiTurLabel,bitkiRLabel,bitkiXLabel,bitkiYLabel,fircaBoyutLabel,yogunlukLabel,bitkiSilinenLabel,bitkiSayisi);
 bitkiActions.append(bitkiApply,bitkiAdd,bitkiDelete,bitkiReset,bitkiRestore,bitkiResetAll);
 function bitkiKontroller(){
  const active=editorMod==='bitki';bitkiPanel.hidden=bitkiActions.hidden=!active;if(!active)return;
  const t=h.bitkiler.find(t=>t.id===bitkiSecili),sec=bitkiModu==='sec',tek=bitkiModu==='tek',firca=bitkiModu==='firca',silgi=bitkiModu==='silgi';
  bitkiArac.value=bitkiModu;bitkiSelectLabel.hidden=!sec;bitkiTurLabel.hidden=bitkiRLabel.hidden=!(t&&sec||tek||firca);bitkiXLabel.hidden=bitkiYLabel.hidden=!(t&&sec||tek);fircaBoyutLabel.hidden=!(firca||silgi);yogunlukLabel.hidden=!firca;
  if(sec){bitkiSelect.replaceChildren(new Option('Bitki seç…',''),...h.bitkiler.map((v,i)=>new Option((i+1)+'. '+bitkiTurleri[v.tur]+' · '+Math.round(v.p[0])+', '+Math.round(v.p[1]),v.id)));bitkiSelect.value=t?.id??''}
  if(t&&sec){bitkiTur.value=t.tur;bitkiR.value=String(Math.round(t.r*1000)/1000);bitkiX.value=String(Math.round(t.p[0]*1000)/1000);bitkiY.value=String(Math.round(t.p[1]*1000)/1000)}
  if(tek&&!bitkiX.value){bitkiX.value=Math.round(h.cx);bitkiY.value=Math.round(h.cy)}
  const ds=taslak.bitkiler.filter(d=>d.sil),prev=bitkiSilinen.value;bitkiSilinen.replaceChildren(...ds.map((d,i)=>new Option((i+1)+'. '+bitkiTurleri[d.tur]+' · '+Math.round(d.p[0])+', '+Math.round(d.p[1]),d.id)));if(ds.some(d=>d.id===prev))bitkiSilinen.value=prev;bitkiSilinenLabel.hidden=bitkiRestore.hidden=!ds.length||!sec;
  bitkiApply.hidden=bitkiDelete.hidden=bitkiReset.hidden=!sec||!t;bitkiAdd.hidden=!tek;for(const el of [bitkiApply,bitkiDelete,bitkiAdd,bitkiRestore])el.disabled=kaydediliyor;bitkiReset.disabled=kaydediliyor||!taslak.bitkiler.some(d=>d.id===t?.id);bitkiResetAll.disabled=kaydediliyor||!taslak.bitkiler.length;
  bitkiSayisi.textContent=sayi.format(h.bitkiler.length)+' bitki · '+sayi.format(taslak.bitkiler.length)+' düzenleme';
  mesaj(tek?'Haritada bitkinin konumuna tıkla veya koordinat gir.':firca?'Haritada tıkla veya sürükle. Fırça uygun noktalara seçilen türü yerleştirir.':silgi?'Haritada tıkla veya sürükle. Alan içindeki bitkiler kaldırılır.':t?'Bitkiyi sürükle veya türünü, boyutunu ve koordinatını değiştir.':'Haritadan bir bitki seç veya yeni bir bitki eklemek için araç değiştir.');
 }
 // Agricultural parcel editor. Polygon vertices are drawn in order; selected handles resize the true boundary.
 const tarimPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields yd-map-tarim-fields'),tarimActions=eleman('div',null,'yd-map-editor-actions'),tarimSelect=eleman('select'),tarimTur=eleman('select'),tarimUrun=eleman('select'),tarimX=eleman('input'),tarimY=eleman('input'),tarimW=eleman('input'),tarimH=eleman('input'),tarimSilinen=eleman('select');
 const tarimLabel=alanli('Tarım alanı',tarimSelect),tarimTurLabel=alanli('Alan türü',tarimTur),tarimUrunLabel=alanli('Yerel üretim ürünü',tarimUrun),tarimXLabel=alanli('Alan X',tarimX),tarimYLabel=alanli('Alan Y',tarimY),tarimWLabel=alanli('Alan genişliği',tarimW),tarimHLabel=alanli('Alan uzunluğu',tarimH),tarimSilinenLabel=alanli('Kaldırılan alanlar',tarimSilinen);
 for(const [k,v] of Object.entries(kirsalLejant))tarimTur.append(new Option(v[1],k));
 for(const el of [tarimX,tarimY])numberInput(el,0,100000,.5);for(const el of [tarimW,tarimH])numberInput(el,6,240,.5);
 const tarimBilgi=eleman('p',null,'yd-muted yd-tarim-bilgi');tarimPanel.append(tarimLabel,tarimTurLabel,tarimUrunLabel,tarimXLabel,tarimYLabel,tarimWLabel,tarimHLabel,tarimSilinenLabel,tarimBilgi);
 function tarimHayalet(pts,open=false){
  hayalet?.remove();const ns='http://www.w3.org/2000/svg',root=canvas.querySelector('svg');if(!root)return;
  hayalet=document.createElementNS(ns,'g');hayalet.setAttribute('pointer-events','none');const el=document.createElementNS(ns,open?'polyline':'polygon');
  el.setAttribute('points',pts.map(p=>p.join(',')).join(' '));el.setAttribute('fill',open?'none':'#557ea1');el.setAttribute('fill-opacity','.3');el.setAttribute('stroke','#355c78');el.setAttribute('stroke-width','1.7');el.setAttribute('stroke-dasharray','4 2');hayalet.append(el);
  for(const [x,y] of pts){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','3');c.setAttribute('fill','#fff');c.setAttribute('stroke','#355c78');hayalet.append(c)}root.append(hayalet);
 }
 function curTarim(){return h.tarimAlanlari.find(a=>a.id===tarimSecili)}
 function tarimPatch(a){return taslak.tarim.find(d=>d.id===a.id)??{id:a.id,ref:tarimReferans(a),pts:a.pts,tur:a.tur,urun:a.urun??null,yeni:false,sil:false}}
 function tarimKomut(rs,id=null){if(rs.length>TARIM_YAMA_SINIRI){mesaj('En fazla '+TARIM_YAMA_SINIRI+' tarım alanı düzenlemesi saklanabilir.',true);return false;}return komut({...taslak,tarim:rs},id)}
 function tarimUygula(a,pts,tur,urun){if(!tarimGeometri(pts)){mesaj('Köşeleri sırasıyla, dışbükey bir alan oluşturacak şekilde yerleştir. Alan en az 6 birim genişliğinde olmalı.',true);return false}const d={...tarimPatch(a),pts,tur,urun:urun||null,sil:false},rs=taslak.tarim.slice(),i=rs.findIndex(v=>v.id===d.id);if(i<0)rs.push(d);else rs[i]=d;return tarimKomut(rs,d.id)}
 function editorTarimSec(id){tarimSecili=id||null;tarimCizim=null;tarimKontroller();ciz()}
 function tarimOlustur(pts){if(!tarimGeometri(pts)){mesaj('Alan en az 3, en fazla 12 köşeli ve dışbükey olmalıdır.',true);return}const id='elle-tarim-'+crypto.randomUUID(),d={id,ref:null,pts,tur:tarimTur.value,urun:tarimUrun.value||null,yeni:true,sil:false};if(tarimKomut([...taslak.tarim,d],id)){editorTarimSec(id)}}
 const tarimNew=dugme('Yeni Alan Çiz',()=>{tarimSecili=null;tarimCizim=[];tarimTur.value='tarla';tarimUrun.value='';tarimKontroller();ciz()});
 const tarimFinish=dugme('Alanı Tamamla',()=>tarimOlustur(tarimCizim??[])),tarimUndoPoint=dugme('Son Köşeyi Geri Al',()=>{tarimCizim?.pop();tarimKontroller();ciz()}),tarimCancel=dugme('Çizimi İptal Et',()=>editorTarimSec(null));
 const tarimRect=dugme('Dikdörtgen Ekle',()=>{const [x,y,w,l]=[tarimX,tarimY,tarimW,tarimH].map(i=>i.valueAsNumber);tarimOlustur([[x-w/2,y-l/2],[x+w/2,y-l/2],[x+w/2,y+l/2],[x-w/2,y+l/2]])});
 const tarimApply=dugme('Alanı Uygula',()=>{const a=curTarim(),g=a&&tarimGeometri(a.pts);if(!g)return;
  const [x,y,w,l]=[tarimX,tarimY,tarimW,tarimH].map(i=>i.valueAsNumber);if(![x,y,w,l].every(Number.isFinite)||w<6||l<6||w>240||l>240){mesaj('Geçerli konum ve 6–240 birim arasında boyut gir.',true);return}
  const exact=Math.abs(x-g.cx)<.001&&Math.abs(y-g.cy)<.001&&Math.abs(w-g.w)<.001&&Math.abs(l-g.h)<.001;
  tarimUygula(a,exact?a.pts:a.pts.map(p=>[x+(p[0]-g.cx)*w/g.w,y+(p[1]-g.cy)*l/g.h]),tarimTur.value,tarimUrun.value);
 });
 const tarimDelete=dugme('Alanı Kaldır',()=>{const a=curTarim();if(!a)return;const d=tarimPatch(a),rs=taslak.tarim.filter(v=>v.id!==a.id);if(!d.yeni)rs.push({...d,sil:true});if(tarimKomut(rs))editorTarimSec(null)});
 const tarimReset=dugme('Alanı Sıfırla',()=>tarimKomut(taslak.tarim.filter(v=>v.id!==tarimSecili))),tarimRestore=dugme('Alanı Geri Getir',()=>{if(tarimSilinen.value)tarimKomut(taslak.tarim.map(d=>d.id===tarimSilinen.value?{...d,sil:false}:d),tarimSilinen.value)}),tarimResetAll=dugme('Tüm Tarım Alanlarını Sıfırla',()=>{if(tarimKomut([]))editorTarimSec(null)});
 tarimActions.append(tarimNew,tarimFinish,tarimUndoPoint,tarimCancel,tarimRect,tarimApply,tarimDelete,tarimReset,tarimRestore,tarimResetAll);
 tarimSelect.addEventListener('change',()=>editorTarimSec(tarimSelect.value));
 function tarimUrunSecenekleri(chosen=''){
  const options=tarimUrunleri(h,tarimTur.value),all=tarimUrunleri(h);
  tarimUrun.replaceChildren(new Option('Ürün belirtilmedi',''),...options.map(p=>new Option(p,p)));
  if(chosen&&!all.includes(chosen))tarimUrun.append(new Option(chosen+' (artık yerel üretimde yok)',chosen));
  tarimUrun.value=chosen; if(!tarimUrun.value)tarimUrun.value='';
 }
 tarimTur.addEventListener('change',()=>tarimUrunSecenekleri(tarimUrun.value));
 function tarimKontroller(){
  const active=editorMod==='tarim';tarimPanel.hidden=tarimActions.hidden=!active;if(!active)return;
  const drawing=tarimCizim!==null,a=curTarim(),g=a&&tarimGeometri(a.pts),oldUrun=tarimUrun.value;
  tarimSelect.replaceChildren(new Option('Alan seç…',''),...h.tarimAlanlari.map((a,i)=>new Option((i+1)+'. '+kirsalLejant[a.tur][1]+(a.urun?' · '+a.urun:''),a.id)));tarimSelect.value=a?.id??'';
  const products=tarimUrunleri(h),chosen=drawing?oldUrun:a?.urun??'';
  if(!drawing){tarimTur.value=a?.tur??'tarla';[tarimX,tarimY,tarimW,tarimH].forEach((v,i)=>v.value=g?String(Math.round([g.cx,g.cy,g.w,g.h][i]*1000)/1000):'')}
  else if(tarimCizim.length===0){if(!tarimX.value)tarimX.value=Math.round(h.W*.15);if(!tarimY.value)tarimY.value=Math.round(h.H*.15);if(!tarimW.value)tarimW.value=30;if(!tarimH.value)tarimH.value=20;}
  tarimUrunSecenekleri(chosen);
  if(drawing)save.disabled=undo.disabled=redo.disabled=reset.disabled=addYer.disabled=addHane.disabled=true;else{save.disabled=(!fark()&&!onarilanYolVar())||kaydediliyor||yolEkleModu;undo.disabled=!gecmis.length||kaydediliyor||yolEkleModu;redo.disabled=!gelecek.length||kaydediliyor||yolEkleModu;reset.disabled=yolEkleModu||!(taslak.binalar.length||taslak.yollar.length||taslak.savunma||taslak.bitkiler.length||taslak.tarim.length||taslak.su.length||taslak.arazi.length||taslak.etiket.length||Object.keys(taslak.renkler).length)||kaydediliyor;addYer.disabled=addHane.disabled=fark()||kaydediliyor;}
  tarimLabel.hidden=drawing;for(const el of [tarimTurLabel,tarimUrunLabel,tarimXLabel,tarimYLabel,tarimWLabel,tarimHLabel])el.hidden=!drawing&&!a;
  const removed=taslak.tarim.filter(d=>d.sil),prev=tarimSilinen.value;tarimSilinen.replaceChildren(...removed.map(d=>new Option(kirsalLejant[d.tur][1]+' · '+d.id,d.id)));if(removed.some(d=>d.id===prev))tarimSilinen.value=prev;
  tarimSilinenLabel.hidden=tarimRestore.hidden=drawing||!removed.length;tarimNew.hidden=drawing;tarimFinish.hidden=tarimUndoPoint.hidden=tarimCancel.hidden=tarimRect.hidden=!drawing;tarimFinish.disabled=tarimCizim?.length<3;tarimUndoPoint.disabled=!tarimCizim?.length;tarimApply.hidden=tarimDelete.hidden=tarimReset.hidden=drawing||!a;tarimReset.disabled=!taslak.tarim.some(d=>d.id===a?.id);tarimResetAll.disabled=!taslak.tarim.length||drawing;
  tarimBilgi.textContent=h.tarimAlanlari.length+' tarım alanı · '+h.tarimAlanlari.filter(a=>a.urun&&products.includes(a.urun)).length+' yerel ürüne bağlı'+(drawing?' · '+tarimCizim.length+' köşe':'');
  mesaj(drawing?'Köşeleri sırayla tıkla, ardından Alanı Tamamla. Dışbükey 3–12 köşe veya koordinatlarla dikdörtgen.':a?'Alanı taşı veya mavi köşeleri sürükle; boyut ve ürün bağlantısını değiştirebilirsin.':'Haritadan alan seç veya yeni alan çiz. Ürünler Ekonomi bölümündeki yerel üretim listesinden gelir.');
 }
 // Water/coast editor, with separate shoreline handles and width-controlled stream drawing.
 const suPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields yd-map-su-fields'),suActions=eleman('div',null,'yd-map-editor-actions'),suSelect=eleman('select'),suTur=eleman('select'),suKose=eleman('select'),suX=eleman('input'),suY=eleman('input'),suW=eleman('input'),suH=eleman('input'),suGenislik=eleman('input'),suOran=eleman('input'),suSilinen=eleman('select');
 const suLabel=alanli('Su alanı',suSelect),suTurLabel=alanli('Su türü',suTur),suKoseLabel=alanli('Kıyı noktası',suKose),suXLabel=alanli('Su X',suX),suYLabel=alanli('Su Y',suY),suWLabel=alanli('Su alanı genişliği',suW),suHLabel=alanli('Su alanı uzunluğu',suH),suGenislikLabel=alanli('Akarsu genişliği',suGenislik),suOranLabel=alanli('Akarsu genişlik oranı (%)',suOran),suSilinenLabel=alanli('Kaldırılan su alanları',suSilinen);
 for(const el of [suX,suY])numberInput(el,0,100000,.5);for(const el of [suW,suH])numberInput(el,4,100000,.5);numberInput(suGenislik,4,60,1);suGenislik.value=12;numberInput(suOran,40,250,5);suOran.value=100;
 const suBilgi=eleman('p',null,'yd-muted yd-su-bilgi');suPanel.append(suLabel,suTurLabel,suKoseLabel,suXLabel,suYLabel,suWLabel,suHLabel,suGenislikLabel,suOranLabel,suSilinenLabel,suBilgi);
 function curSu(){return h.suAlanlari.find(f=>f.id===suSecili)}
 function suHayalet(pts,open=false){
  hayalet?.remove();const ns='http://www.w3.org/2000/svg',root=canvas.querySelector('svg');if(!root)return;
  hayalet=document.createElementNS(ns,'g');hayalet.setAttribute('pointer-events','none');const el=document.createElementNS(ns,open?'polyline':'polygon');el.setAttribute('points',pts.map(p=>p.join(',')).join(' '));el.setAttribute('fill',open?'none':'#6d9fae');el.setAttribute('fill-opacity','.32');el.setAttribute('stroke','#355c78');el.setAttribute('stroke-width','2');el.setAttribute('stroke-dasharray','4 2');hayalet.append(el);root.append(hayalet);
 }
 function suCizimGoster(){if(!suCizim?.length)return;const stream=suTur.value==='nehir',p=stream?suAkarsuCiz(suCizim,suGenislik.valueAsNumber):null;suHayalet(p??suCizim,stream&&!p);const ns='http://www.w3.org/2000/svg';for(const [x,y] of suCizim){const c=document.createElementNS(ns,'circle');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','3');c.setAttribute('fill','#fff');c.setAttribute('stroke','#355c78');hayalet?.append(c)}}
 function suPatch(a){return taslak.su.find(d=>d.id===a.id)??{id:a.id,ref:suReferans(a),pts:a.pts,tur:a.tur,yeni:false,sil:false}}
 function suKomut(rs,id=null){if(rs.length>SU_YAMA_SINIRI){mesaj('En fazla '+SU_YAMA_SINIRI+' su düzenlemesi saklanabilir.',true);return false}return komut({...taslak,su:rs},id)}
 function suUygula(a,pts,tur){if(!suCokgenGecerli(pts)){mesaj('Su sınırı kendiyle kesişemez. Noktaları birbirinden ayır.',true);return false}const d={...suPatch(a),pts,tur,sil:false},rs=taslak.su.slice(),i=rs.findIndex(v=>v.id===d.id);if(i<0)rs.push(d);else rs[i]=d;return suKomut(rs,d.id)}
 function editorSuSec(id,idx=null){suSecili=id||null;suCizim=null;const a=curSu();suKoseIdx=idx!==null?idx:a&&suBicimi(a)!=='kapali'?suTutamaclari(a)[Math.floor(suTutamaclari(a).length/2)]??0:null;suKontroller();ciz()}
 function suOlustur(pts){if(!suCokgenGecerli(pts)){mesaj('Geçerli, kendiyle kesişmeyen bir su alanı çiz. Akarsu için birbirine çok yakın olmayan merkez noktaları seç.',true);return}const id='elle-su-'+crypto.randomUUID(),d={id,ref:null,pts,tur:suTur.value,yeni:true,sil:false};if(suKomut([...taslak.su,d],id))editorSuSec(id)}
 const suNew=dugme('Yeni Su Alanı Çiz',()=>{suSecili=null;suKoseIdx=null;suCizim=[];suTur.value='golet';suX.value=Math.round(h.W*.15);suY.value=Math.round(h.H*.15);suW.value=30;suH.value=20;suKontroller();ciz()});
 const suFinish=dugme('Su Alanını Tamamla',()=>suOlustur(suTur.value==='nehir'?suAkarsuCiz(suCizim??[],suGenislik.valueAsNumber):suCizim??[])),suUndoPoint=dugme('Son Noktayı Geri Al',()=>{suCizim?.pop();suKontroller();ciz()}),suCancel=dugme('Çizimi İptal Et',()=>editorSuSec(null));
 const suOval=dugme('Oval Alan Ekle',()=>{const [x,y,w,l]=[suX,suY,suW,suH].map(i=>i.valueAsNumber);if(![x,y,w,l].every(Number.isFinite)||w<4||l<4){mesaj('Geçerli koordinat ve en az 4 birim boyut gir.',true);return}suOlustur(Array.from({length:24},(_,i)=>[x+w/2*Math.cos(i*Math.PI/12),y+l/2*Math.sin(i*Math.PI/12)]))});
 const suApply=dugme('Su Alanını Uygula',()=>{const a=curSu();if(!a)return;const x=suX.valueAsNumber,y=suY.valueAsNumber;
  if(![x,y].every(Number.isFinite)){mesaj('Geçerli konum gir.',true);return}
  if(suKoseIdx!==null){const target=[x,y],old=a.pts[suKoseIdx];suUygula(a,Math.hypot(x-old[0],y-old[1])<.001?a.pts:suKoseTasi(a,suKoseIdx,target),suTur.value);return}
  const g=suOlculeri(a),w=suW.valueAsNumber,l=suH.valueAsNumber;if(![w,l].every(Number.isFinite)||w<4||l<4){mesaj('Alan boyutları en az 4 birim olmalıdır.',true);return}
  const exact=Math.abs(x-g.x)<.001&&Math.abs(y-g.y)<.001&&Math.abs(w-g.w)<.001&&Math.abs(l-g.h)<.001;suUygula(a,exact?a.pts:a.pts.map(p=>[x+(p[0]-g.x)*w/g.w,y+(p[1]-g.y)*l/g.h]),suTur.value);
 });
 const suWidthApply=dugme('Akarsu Genişliğini Uygula',()=>{const a=curSu(),pts=a&&suNehirGenislet(a,suOran.valueAsNumber/100);if(!pts){mesaj('Genişlik oranı %40–250 arasında olmalıdır.',true);return}suUygula(a,pts,a.tur)});
 const suDelete=dugme('Su Alanını Kaldır',()=>{const a=curSu();if(!a)return;const d=suPatch(a),rs=taslak.su.filter(v=>v.id!==a.id);if(!d.yeni)rs.push({...d,sil:true});if(suKomut(rs))editorSuSec(null)});
 const suReset=dugme('Su Alanını Sıfırla',()=>suKomut(taslak.su.filter(v=>v.id!==suSecili))),suRestore=dugme('Su Alanını Geri Getir',()=>{if(suSilinen.value)suKomut(taslak.su.map(d=>d.id===suSilinen.value?{...d,sil:false}:d),suSilinen.value)}),suResetAll=dugme('Tüm Su Alanlarını Sıfırla',()=>{if(suKomut([]))editorSuSec(null)});
 suActions.append(suNew,suFinish,suUndoPoint,suCancel,suOval,suApply,suWidthApply,suDelete,suReset,suRestore,suResetAll);
 suSelect.addEventListener('change',()=>editorSuSec(suSelect.value));suKose.addEventListener('change',()=>{suKoseIdx=suKose.value===''?null:Number(suKose.value);suKontroller();ciz()});suTur.addEventListener('change',()=>{if(suCizim!==null){suKontroller();ciz()}});suGenislik.addEventListener('change',()=>{if(suCizim!==null)ciz()});
 function suKontroller(){
  const active=editorMod==='su';suPanel.hidden=suActions.hidden=!active;if(!active)return;
  const drawing=suCizim!==null,a=curSu(),mode=a?suBicimi(a):'kapali',prevTur=suTur.value,stream=drawing&&prevTur==='nehir';
  suSelect.replaceChildren(new Option('Su alanı seç…',''),...h.suAlanlari.map((a,i)=>new Option((i+1)+'. '+suAdi(a),a.id)));suSelect.value=a?.id??'';
  const types=Object.entries(suTurleri).filter(([k])=>k!=='deniz'||a?.tur==='deniz');suTur.replaceChildren(...types.map(([k,v])=>new Option(v,k)));suTur.value=drawing?(types.some(([k])=>k===prevTur)?prevTur:'golet'):a?.tur??'golet';
  suTur.disabled=!drawing&&!!a&&mode!=='kapali';
  suKose.replaceChildren(...(mode==='kapali'?[new Option('Tüm alan','')]:[]),...(a?suDuzenlenebilirKoseler(a).map(i=>new Option('Nokta '+(i+1)+' · '+Math.round(a.pts[i][0])+', '+Math.round(a.pts[i][1]),String(i))):[]));
  if(a&&suKoseIdx!==null&&!suDuzenlenebilirKoseler(a).includes(suKoseIdx))suKoseIdx=mode==='kapali'?null:0;
  suKose.value=suKoseIdx===null?'':String(suKoseIdx);
  if(!drawing){const g=a&&suOlculeri(a),p=a&&suKoseIdx!==null?a.pts[suKoseIdx]:g?[g.x,g.y]:[];[suX,suY,suW,suH].forEach((el,i)=>el.value=Number.isFinite([...p,g?.w,g?.h][i])?String(Math.round([...p,g?.w,g?.h][i]*1000)/1000):'');suOran.value=100}
  suLabel.hidden=drawing;suTurLabel.hidden=!drawing&&!a;suKoseLabel.hidden=drawing||!a;
  suXLabel.hidden=suYLabel.hidden=!(drawing&&!stream||a&&!drawing);suY.disabled=!drawing&&['kiyi','nehir'].includes(mode);
  suWLabel.hidden=suHLabel.hidden=!(drawing&&!stream||a&&!drawing&&suKoseIdx===null&&mode==='kapali');suGenislikLabel.hidden=!stream;suOranLabel.hidden=suWidthApply.hidden=drawing||mode!=='nehir'||!a;
  const removed=taslak.su.filter(d=>d.sil),prev=suSilinen.value;suSilinen.replaceChildren(...removed.map(d=>new Option(suTurleri[d.tur]+' · '+d.id,d.id)));if(removed.some(d=>d.id===prev))suSilinen.value=prev;
  suSilinenLabel.hidden=suRestore.hidden=drawing||!removed.length;suNew.hidden=drawing;suFinish.hidden=suUndoPoint.hidden=suCancel.hidden=!drawing;suOval.hidden=!drawing||stream;
  suFinish.disabled=(suCizim?.length??0)<(stream?2:3);suUndoPoint.disabled=!suCizim?.length;suApply.hidden=suDelete.hidden=suReset.hidden=drawing||!a;suDelete.disabled=!!a&&(a.kara||h.kopruler.some(k=>k.nehir===a.id)||h.iskeleler.some(k=>k.su===a.id));suReset.disabled=!taslak.su.some(d=>d.id===a?.id);suResetAll.disabled=!taslak.su.length||drawing;
  suBilgi.textContent=h.suAlanlari.length+' su alanı'+(drawing?' · '+suCizim.length+' nokta':a?' · '+suDuzenlenebilirKoseler(a).length+' kıyı noktası':'');
  if(drawing)save.disabled=undo.disabled=redo.disabled=reset.disabled=addYer.disabled=addHane.disabled=true;else{save.disabled=(!fark()&&!onarilanYolVar())||kaydediliyor||yolEkleModu;undo.disabled=!gecmis.length||kaydediliyor||yolEkleModu;redo.disabled=!gelecek.length||kaydediliyor||yolEkleModu;reset.disabled=yolEkleModu||!(taslak.binalar.length||taslak.yollar.length||taslak.savunma||taslak.bitkiler.length||taslak.tarim.length||taslak.su.length||taslak.arazi.length||taslak.etiket.length||Object.keys(taslak.renkler).length)||kaydediliyor;addYer.disabled=addHane.disabled=fark()||kaydediliyor;}
  mesaj(drawing?(stream?'Akarsuyun merkez çizgisini sırayla tıkla, genişliğini seç ve tamamla.':'Sınır noktalarını sırayla tıkla ve alanı tamamla; istersen oval alan ekle.'):(a?(mode==='kiyi'||mode==='nehir'?'Mavi kıyı tutamaçlarını yatay sürükle. Harita kenarları ile yol, köprü ve iskele bağlantıları korunur.':'Kıyı tutamaçlarını sürükle veya '+(mode==='kapali'?'tüm alanın konumunu ve boyutunu değiştir.':'bir noktayı koordinatla taşı.')):'Su alanını haritadan veya listeden seç; istersen yeni su alanı çiz.'));
 }
 const araziPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields yd-map-arazi-fields'),araziActions=eleman('div',null,'yd-map-editor-actions'),araziSelect=eleman('select'),araziTur=eleman('select'),araziX=eleman('input'),araziY=eleman('input'),araziRX=eleman('input'),araziRY=eleman('input'),araziDeger=eleman('input');
 const araziLabel=alanli('Arazi alanı',araziSelect),araziTurLabel=alanli('Arazi işlemi',araziTur),araziXLabel=alanli('Arazi X',araziX),araziYLabel=alanli('Arazi Y',araziY),araziRXLabel=alanli('Yatay yarıçap',araziRX),araziRYLabel=alanli('Dikey yarıçap',araziRY),araziDegerLabel=alanli('Yükselti farkı',araziDeger),araziDegerAdi=araziDegerLabel.firstChild;
 araziTur.append(...Object.entries(araziIslemleri).map(([id,ad])=>new Option(ad,id)));
 numberInput(araziX,0,h.W,.5);numberInput(araziY,0,h.H,.5);
 const minR=araziYamacSiniri(h),maxR=Math.max(h.W,h.H)*.65;
 numberInput(araziRX,minR,maxR,1);numberInput(araziRY,minR,maxR,1);numberInput(araziDeger,1,160,1);
 const araziBilgi=eleman('p',null,'yd-muted yd-arazi-bilgi');
 araziPanel.append(araziLabel,araziTurLabel,araziXLabel,araziYLabel,araziRXLabel,araziRYLabel,araziDegerLabel,araziBilgi);
 function araziVarsayilan(){
  const r=Math.max(minR,Math.round(Math.min(h.W,h.H)*.09)),d={id:null,ref:araziReferans(temelHarita),tur:'tepe',x:Math.round(h.W*.08),y:Math.round(h.H*.08),rx:r,ry:r,deger:Math.max(1,Math.min(16,Math.round(r*.13)))};
  // Prefer a dry, admissible quiet corner for the first action; the user can
  // still position the ellipse anywhere and change the numbers.
  for(const [u,v] of [[.08,.08],[.08,.92],[.92,.08],[.92,.92],[.25,.1],[.1,.5],[.5,.1],[.5,.9],[.5,.5]]){
   const q={...d,x:Math.round(h.W*u),y:Math.round(h.H*v)};
   if(!haritaAraziAdayi(h,{...q,id:'elle-arazi-oneri'},temelHarita.terrain).hata)return q;
  }
  return d;
 }
 function araziDegerSinir(t){
  const label=t==='duz'?'Hedef yükselti':'Yükselti farkı';
  araziDegerAdi.textContent=label;araziDeger.setAttribute('aria-label',label);araziDeger.min=t==='duz'?-100000:1;araziDeger.max=t==='duz'?100000:160;
 }
 function araziAlanYaz(d){
  araziTur.value=d.tur;araziDegerSinir(d.tur);for(const [e,k] of [[araziX,'x'],[araziY,'y'],[araziRX,'rx'],[araziRY,'ry'],[araziDeger,'deger']])e.value=String(Math.round(d[k]*1000)/1000);
 }
 function araziOku(){
  return {...(araziBekleyen??araziVarsayilan()),tur:araziTur.value,x:araziX.valueAsNumber,y:araziY.valueAsNumber,rx:araziRX.valueAsNumber,ry:araziRY.valueAsNumber,deger:araziDeger.valueAsNumber};
 }
 function araziBilgilendir(){
  const d=araziBekleyen;if(!d)return;
  const z=araziOrnegi(h.terrain,[d.x,d.y]).yukselti;
  araziBilgi.textContent=Number.isFinite(z)?'Merkez yükseltisi: '+sayi.format(Math.round(z*10)/10)+' birim · '+taslak.arazi.length+'/'+ARAZI_YAMA_SINIRI+' alan. Ölçüler temsilidir.':'Geçerli bir merkez seç.';
 }
 function araziSec(id){
  araziSecili=id||null;araziBekleyen=structuredClone(taslak.arazi.find(d=>d.id===araziSecili)??araziVarsayilan());
  araziKontroller();ciz();
 }
 function araziKonum(p){
  if(!araziBekleyen)araziBekleyen=araziVarsayilan();
  araziBekleyen={...araziOku(),x:Math.max(0,Math.min(h.W,p[0])),y:Math.max(0,Math.min(h.H,p[1]))};
  if(araziBekleyen.tur==='duz'&&!araziSecili)araziBekleyen.deger=Math.round(araziOrnegi(h.terrain,[araziBekleyen.x,araziBekleyen.y]).yukselti*10)/10;
  araziAlanYaz(araziBekleyen);araziBilgilendir();ciz();
 }
 const araziNew=dugme('Yeni Arazi Alanı',()=>araziSec(null));
 const araziApply=dugme('Arazi Alanını Uygula',()=>{
  const d=araziOku(),id=araziSecili??'elle-arazi-'+crypto.randomUUID(),rs=taslak.arazi.slice();
  if(![d.x,d.y,d.rx,d.ry,d.deger].every(Number.isFinite)){mesaj('Tüm arazi ölçülerini geçerli sayılarla doldur.',true);return}
  const next={...d,id,ref:araziReferans(temelHarita)},i=rs.findIndex(d=>d.id===id);
  if(i<0){if(rs.length>=ARAZI_YAMA_SINIRI){mesaj('En fazla '+ARAZI_YAMA_SINIRI+' arazi alanı saklanabilir.',true);return}rs.push(next)}else rs[i]=next;
  if(komut({...taslak,arazi:rs},id))araziSec(id);
 });
 const araziDelete=dugme('Arazi Alanını Kaldır',()=>{if(araziSecili&&komut({...taslak,arazi:taslak.arazi.filter(d=>d.id!==araziSecili)}))araziSec(null)});
 const araziResetAll=dugme('Tüm Arazi Alanlarını Sıfırla',()=>{if(komut({...taslak,arazi:[]}))araziSec(null)});
 araziActions.append(araziNew,araziApply,araziDelete,araziResetAll);
 araziSelect.addEventListener('change',()=>araziSec(araziSelect.value));
 for(const input of [araziX,araziY,araziRX,araziRY,araziDeger])input.addEventListener('input',()=>{araziBekleyen=araziOku();araziBilgilendir();ciz()});
 araziTur.addEventListener('change',()=>{const d=araziOku();if(d.tur==='duz')d.deger=Math.round(araziOrnegi(h.terrain,[d.x,d.y]).yukselti*10)/10;else d.deger=Math.min(24,Math.max(1,Math.round(Math.min(d.rx,d.ry)*.23)));araziBekleyen=d;araziAlanYaz(d);araziBilgilendir();ciz()});
 function araziKontroller(){
  const active=editorMod==='arazi';araziPanel.hidden=araziActions.hidden=!active;if(!active)return;
  const found=taslak.arazi.find(d=>d.id===araziSecili);
  if(araziSecili&&!found)araziSecili=null;
  araziBekleyen=structuredClone(found??araziVarsayilan());
  araziSelect.replaceChildren(new Option('Yeni alan',''),...taslak.arazi.map((d,i)=>new Option((i+1)+'. '+araziIslemleri[d.tur]+' · '+Math.round(d.x)+', '+Math.round(d.y)+(uyariKimlikleri().has(d.id)?' (uygulanamadı)':''),d.id)));
  araziSelect.value=araziSecili??'';araziAlanYaz(araziBekleyen);araziBilgilendir();
  for(const el of [araziSelect,araziTur,araziX,araziY,araziRX,araziRY,araziDeger,araziNew,araziApply])el.disabled=kaydediliyor;
  araziDelete.disabled=!found||kaydediliyor;araziResetAll.disabled=!taslak.arazi.length||kaydediliyor;
  mesaj('Haritaya tıklayarak merkez belirle. Yatay ve dikey yarıçapları ayarla, yükselti farkını veya hedef yüksekliği gir ve uygula. Yol ve bina eğimleri korunur.');
 }
 const etiketPanel=eleman('div',null,'yd-map-editor-fields yd-map-road-fields yd-map-etiket-fields'),etiketActions=eleman('div',null,'yd-map-editor-actions'),etiketSelect=eleman('select'),etiketTur=eleman('select'),etiketAd=eleman('input'),etiketX=eleman('input'),etiketY=eleman('input'),etiketBoyut=eleman('input'),etiketAci=eleman('input'),etiketSimge=eleman('select'),etiketNot=eleman('textarea'),etiketDisari=eleman('input');
 const etiketLabel=alanli('Düzenlenecek etiket',etiketSelect),etiketTurLabel=alanli('Etiket türü',etiketTur),etiketAdLabel=alanli('Etiket adı',etiketAd),etiketXLabel=alanli('Etiket X',etiketX),etiketYLabel=alanli('Etiket Y',etiketY),etiketBoyutLabel=alanli('Yazı boyutu',etiketBoyut),etiketAciLabel=alanli('Açı (°)',etiketAci),etiketSimgeLabel=alanli('İşaret simgesi',etiketSimge),etiketNotLabel=alanli('Not (isteğe bağlı)',etiketNot);
 etiketTur.append(...Object.entries(etiketTurleri).map(([id,ad])=>new Option(ad,id)));
 etiketSimge.append(...Object.entries(etiketSimgeleri).map(([id,v])=>new Option(v.ad,id)));
 etiketAd.type='text';etiketAd.maxLength=80;etiketAd.placeholder='Örn. Gümüş Yolu';etiketNot.maxLength=1000;etiketNot.rows=3;etiketNot.placeholder='ZE notu; harita görselinde yer almaz.';
 numberInput(etiketX,0,h.W,.5);numberInput(etiketY,0,h.H,.5);numberInput(etiketBoyut,12,28,1);numberInput(etiketAci,-180,180,.001);
 etiketDisari.type='checkbox';etiketDisari.checked=true;const etiketDisariLabel=eleman('label',null,'yd-map-toggle yd-map-etiket-export');etiketDisariLabel.append(etiketDisari,document.createTextNode('SVG ve PNG’de göster'));
 const etiketBilgi=eleman('p',null,'yd-muted yd-etiket-bilgi');
 etiketPanel.append(etiketLabel,etiketTurLabel,etiketAdLabel,etiketXLabel,etiketYLabel,etiketBoyutLabel,etiketAciLabel,etiketSimgeLabel,etiketNotLabel,etiketDisariLabel,etiketBilgi);
 function etiketFormTur(){
  etiketSimgeLabel.hidden=etiketTur.value!=='isaret';
  etiketBilgi.textContent='Boş alana tıklayarak konum seç. Etiketi sol tuşla taşı, sağ tuşla sağa/sola sürükleyerek döndür.';
 }
 function etiketKonum(p){
  etiketNokta=p&&p.every(Number.isFinite)?[Math.max(0,Math.min(h.W,p[0])),Math.max(0,Math.min(h.H,p[1]))]:null;
  etiketX.value=etiketNokta?String(Math.round(etiketNokta[0]*1000)/1000):'';etiketY.value=etiketNokta?String(Math.round(etiketNokta[1]*1000)/1000):'';ciz();
 }
 function etiketHaritaTikla(p){
  etiketKonum(p.map(v=>grid.checked?Math.round(v/5)*5:v));
 }
 function etiketEditorSec(id){etiketSecili=id||null;etiketKontroller();ciz();}
 function etiketKontroller(){
  const active=editorMod==='etiket';etiketPanel.hidden=etiketActions.hidden=!active;if(!active)return;
  let a=taslak.etiket.find(d=>d.id===etiketSecili);if(!a)etiketSecili=null;
  etiketSelect.replaceChildren(new Option('Yeni etiket / işaret',''),...taslak.etiket.map(d=>new Option(d.ad+' — '+etiketTurleri[d.tur]+(uyariKimlikleri().has(d.id)?' (uygulanamadı)':''),d.id)));etiketSelect.value=etiketSecili??'';
  etiketTur.value=a?.tur??'isaret';etiketAd.value=a?.ad??'';etiketSimge.value=a?.simge??'konum';etiketBoyut.value=a?.boyut??18;etiketAci.value=a?.aci??0;etiketNot.value=a?.not??'';etiketDisari.checked=a?.disari??true;
  etiketFormTur();const target=a?.hedef?etiketHedefleri(h,a.tur).find(d=>d.id===a.hedef):null,live=h.haritaEtiketleri?.find(d=>d.id===a?.id);
  etiketNokta=live?.p??(target?[target.p[0]+a.x,target.p[1]+a.y]:a&&!a.hedef?[a.x,a.y]:[Math.round(h.W*.5),Math.round(h.H*.5)]);
  etiketX.value=String(Math.round(etiketNokta[0]*1000)/1000);etiketY.value=String(Math.round(etiketNokta[1]*1000)/1000);
  for(const el of [etiketSelect,etiketTur,etiketAd,etiketX,etiketY,etiketBoyut,etiketAci,etiketSimge,etiketNot,etiketDisari,etiketNew,etiketApply])el.disabled=kaydediliyor;
  etiketDelete.disabled=!a||kaydediliyor;etiketResetAll.disabled=!taslak.etiket.length||kaydediliyor;
  mesaj('Etiketi uygula, sonra Kaydet ile değişiklikleri sakla. Notlar yalnızca site içinde görünür.');
 }
 const etiketNew=dugme('Yeni Etiket / İşaret',()=>etiketEditorSec(null));
 const etiketApply=dugme('Etiketi Uygula',()=>{
  const tur=etiketTur.value,id=etiketSecili??'elle-etiket-'+crypto.randomUUID(),x=etiketX.valueAsNumber,y=etiketY.valueAsNumber,ad=etiketAd.value.trim();
  if(!Number.isFinite(etiketAci.valueAsNumber)||Math.abs(etiketAci.valueAsNumber)>180){mesaj('Açı −180 ile 180 derece arasında olmalıdır.',true);return;}
  if(!ad){mesaj('Etikete bir ad gir.',true);etiketAd.focus();return;}
  if(![x,y].every(Number.isFinite)||x<0||x>h.W||y<0||y>h.H){mesaj('Etiket harita sınırları içinde olmalıdır.',true);return}
  // Retain an older object-linked label if only its text/style changes.
  // A new label or deliberately relocated label is always a free map point.
  const previous=taslak.etiket.find(a=>a.id===id),live=h.haritaEtiketleri?.find(a=>a.id===id);
  const target=previous?.hedef&&previous.tur===tur&&live&&Math.hypot(live.p[0]-x,live.p[1]-y)<.002?etiketHedefleri(h,tur).find(a=>a.id===previous.hedef):null;
  const d={id,ref:araziReferans(temelHarita),tur,hedef:target?.id??null,hedefRef:target?etiketHedefRef(h,temelHarita,tur,target.id):null,x:target?x-target.p[0]:x,y:target?y-target.p[1]:y,ad,not:etiketNot.value.trim(),simge:etiketSimge.value,boyut:etiketBoyut.valueAsNumber,aci:etiketAci.valueAsNumber,disari:etiketDisari.checked};
  const next=taslak.etiket.slice(),i=next.findIndex(a=>a.id===id);
  if(i<0){if(next.length>=ETIKET_SINIRI){mesaj('En fazla '+ETIKET_SINIRI+' etiket eklenebilir.',true);return}next.push(d)}else next[i]=d;
  if(komut({...taslak,etiket:next},id))etiketEditorSec(id);
 });
 const etiketDelete=dugme('Etiketi Kaldır',()=>{if(etiketSecili&&komut({...taslak,etiket:taslak.etiket.filter(d=>d.id!==etiketSecili)}))etiketEditorSec(null)});
 const etiketResetAll=dugme('Tüm Etiketleri Sıfırla',()=>{if(komut({...taslak,etiket:[]}))etiketEditorSec(null)});
 etiketSelect.addEventListener('change',()=>etiketEditorSec(etiketSelect.value));
 etiketTur.addEventListener('change',()=>{etiketFormTur();ciz()});
 for(const e of [etiketX,etiketY])e.addEventListener('input',()=>{const p=[etiketX.valueAsNumber,etiketY.valueAsNumber];etiketNokta=p.every(Number.isFinite)?p:null;ciz()});
 etiketActions.append(etiketNew,etiketApply,etiketDelete,etiketResetAll);
 const renkPanel=eleman('div',null,'yd-map-color-panel'),renkActions=eleman('div',null,'yd-map-editor-actions'),renkAlanlari={};
 renkPanel.hidden=renkActions.hidden=true;
 const renkBilgi=eleman('p','Her rengi ayrı ayrı değiştirebilirsin. Renkleri düzenlerken bölge katmanı geçici olarak gizlenir.','yd-muted');
 renkPanel.append(renkBilgi);
 function renkKomut(n){
  if(JSON.stringify(n)===JSON.stringify(taslak.renkler))return;
  gecmis.push(taslak);if(gecmis.length>60)gecmis.shift();gelecek=[];taslak={...taslak,renkler:n};
  editorKontroller();ciz();
 }
 for(const [key,ad] of [['zemin','Doğal Zemin'],['yerlesim','Yerleşim Zemini'],['meydan','Meydan Zemini']]){
  const satir=eleman('div',null,'yd-map-color-row'),l=eleman('label',ad),input=eleman('input'),deger=eleman('small',null,'yd-muted');
  input.type='color';input.setAttribute('aria-label',ad);l.append(input,deger);
  const auto=dugme('Otomatik',()=>{const n={...taslak.renkler};delete n[key];renkKomut(n)});
  auto.setAttribute('aria-label',ad+' otomatik rengine dön');
  input.addEventListener('change',()=>{if(/^#[0-9a-f]{6}$/i.test(input.value))renkKomut({...taslak.renkler,[key]:input.value.toLowerCase()})});
  satir.append(l,auto);renkPanel.append(satir);renkAlanlari[key]={input,deger,auto};
 }
 const renkReset=dugme('Tüm Renkleri Sıfırla',()=>renkKomut({}));renkActions.append(renkReset);
 function renkKontroller(){
  const active=editorMod==='renk';renkPanel.hidden=renkActions.hidden=!active;if(!active)return;
  const p=haritaZeminPaleti(h,true,taslak.renkler);
  for(const [key,{input,deger,auto}] of Object.entries(renkAlanlari)){input.value=p[key];deger.textContent=p[key].toUpperCase()+' · '+(Object.hasOwn(taslak.renkler,key)?'Özel':'Otomatik');input.disabled=kaydediliyor;auto.disabled=kaydediliyor||!Object.hasOwn(taslak.renkler,key)}
  renkReset.disabled=kaydediliyor||!Object.keys(taslak.renkler).length;
  mesaj('Renkleri seç, ardından Kaydet ile değişiklikleri sakla.');
 }
 editor.append(editorHead,editorTools,modeLabel,binaLabel,editorFields,details,yolPanel,yolActions,surPanel,surActions,bitkiPanel,bitkiActions,tarimPanel,tarimActions,suPanel,suActions,araziPanel,araziActions,etiketPanel,etiketActions,renkPanel,renkActions,editorMessage);

 function seciliBina(){return h.binalar.find(b=>b.id===editorSecili)}
 function patch(id){return taslak.binalar.find(d=>d.id===id)??{id,dx:0,dy:0,da:0,sw:1,sh:1,kilit:false,gizli:false}}
 function patchDizi(d){const n=taslak.binalar.filter(v=>v.id!==d.id);if(d.nokta||d.blok!==undefined||d.dx||d.dy||d.da||d.sw!==1||d.sh!==1||d.kilit||d.gizli){const i=taslak.binalar.findIndex(v=>v.id===d.id);n.splice(i<0?n.length:i,0,d)}return {...taslak,binalar:n}}
 function mesaj(t='',hata=false){editorMessage.textContent=t;editorMessage.classList.toggle('yd-map-edit-error',hata)}
 function komut(n,hedef=null){
  if(JSON.stringify(n)===JSON.stringify(taslak))return;
  const aday=haritaDuzenlemeleriUygula(temelHarita,n.binalar,n.yollar,n.savunma,n.bitkiler,n.tarim,n.su,n.arazi,n.etiket),eski=uyariKimlikleri(),yeni=aday.duzenlemeUyarilari.find(u=>u.id===hedef||(!u.etiket&&!eski.has(u.id)));
  if(yeni){mesaj(yeni.hata,true);return false;}
  gecmis.push(taslak);if(gecmis.length>60)gecmis.shift();gelecek=[];taslak=n;editorYenile(aday);return true;
 }
 function geometriUygula(id,x,y,w,uzunluk,a){
  const b=temelHarita.binalar.find(b=>b.id===id),cur=seciliBina();if(!b||!cur||cur.kilit||cur.gizli)return;
  if(![x,y,w,uzunluk,a].every(Number.isFinite)||w<6||uzunluk<6||w>160||uzunluk>160){mesaj('Geçerli koordinat, açı ve 6–160 arasında boyut girin.',true);return;}
  const round=v=>Math.round(v*1e6)/1e6,d={...patch(id),dx:round(x-b.cx),dy:round(y-b.cy),sw:round(w/b.w),sh:round(uzunluk/b.h),da:round(((a-b.aci+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI)};
  if(d.nokta)d.nokta=[round(x),round(y)];if(d.sw<.2||d.sw>5||d.sh<.2||d.sh>5){mesaj('Bu yapı için boyut değişikliği çok büyük.',true);return;}komut(patchDizi(d),id);
 }
 function dondur(n){const b=seciliBina();if(b)geometriUygula(b.id,b.cx,b.cy,b.w,b.h,b.aci+n*Math.PI/180)}
 function bayrak(k){const b=seciliBina();if(!b||k==='gizli'&&b.kilit)return;const d={...patch(b.id)};d[k]=!d[k];komut(patchDizi(d));}
 function editorBinaSec(id){editorSecili=id||null;secili=editorSecili;editorKontroller();ciz()}
 function editorKontroller(){
  const b=seciliBina(),engelli=!b||b.kilit||b.gizli;
  binaSec.value=editorSecili??'';for(const i of Object.values(fields))i.disabled=engelli||kaydediliyor;
  const vals=b?[b.cx,b.cy,b.w,b.h,b.aci*180/Math.PI]:[];Object.values(fields).forEach((i,k)=>i.value=Number.isFinite(vals[k])?String(Math.round(vals[k]*1000)/1000):'');
  apply.disabled=left.disabled=right.disabled=engelli||kaydediliyor;lock.disabled=!b||kaydediliyor;hide.disabled=!b||b.kilit||kaydediliyor;restore.disabled=!b||b.kilit||!taslak.binalar.some(d=>d.id===b.id)||kaydediliyor;
  lock.textContent=b?.kilit?'Kilidi Aç':'Kilitle';hide.textContent=b?.gizli?'Haritaya Geri Al':'Haritadan Kaldır';
  undo.disabled=!gecmis.length||kaydediliyor||yolEkleModu;redo.disabled=!gelecek.length||kaydediliyor||yolEkleModu;reset.disabled=yolEkleModu||!(taslak.binalar.length||taslak.yollar.length||taslak.savunma||taslak.bitkiler.length||taslak.tarim.length||taslak.su.length||taslak.arazi.length||taslak.etiket.length||Object.keys(taslak.renkler).length)||kaydediliyor;save.disabled=(!fark()&&!onarilanYolVar())||kaydediliyor||yolEkleModu;cancel.disabled=kaydediliyor;
  addYer.disabled=addHane.disabled=fark()||kaydediliyor;
  mesaj(b?.gizli?'Bina haritada gizli; yerleşim kaydı korunuyor.':b?.kilit?'Bina kilitli.':fark()?'Kaydedilmemiş değişiklikler var.':b?.tip==='grup'?sayi.format(b.grup)+' haneyi temsil eden grubu sürükleyebilir veya ölçülerini değiştirebilirsin.':'Binayı sürükle veya ölçüleri değiştir. Koordinatlar harita birimidir.');yolKontroller();savunmaKontroller();bitkiKontroller();tarimKontroller();suKontroller();araziKontroller();etiketKontroller();renkKontroller();
 }
 function uyarilariGoster(){
  const u=h.duzenlemeUyarilari??[];uyariPanel.hidden=!u.length;uyariPanel.replaceChildren();
  if(u.length){uyariPanel.append(eleman('strong','Yeniden üretilen haritada uygulanamayan düzenlemeler'),eleman('p','Eski harita geometrisine bağlı bazı düzenlemeler doğrulanamadı. Kayıtlar silinmedi. Bağlanamayan kayıtlı yol güzergâhları kesikli çizgiyle gösterilir.'));for(const v of u.slice(0,8))uyariPanel.append(eleman('p',v.ad+': '+v.hata));}
 }
 function editorYenile(hazir=null){
  h=hazir??haritaDuzenlemeleriUygula(temelHarita,taslak.binalar,taslak.yollar,taslak.savunma,taslak.bitkiler,taslak.tarim,taslak.su,taslak.arazi,taslak.etiket);
  if(duzenleme){binaSec.replaceChildren(new Option('Bina seç…',''),...h.binalar.map(b=>new Option((b.tip==='yer'?b.no+'. ':'')+(b.tip==='grup'?'Konut Grubu '+(Number(b.id.split('-').at(-1))+1)+' · '+sayi.format(b.grup)+' hane':b.ad)+(b.gizli?' (gizli)':'')+(b.kilit?' (kilitli)':''),b.id)));yolSec.replaceChildren(new Option('Yol seç…',''),...h.yollar.filter(r=>!r.giris&&!h.onarilacakYollar?.some(o=>o.id===r.id)).map((r,i)=>new Option((i+1)+'. '+yolTurleri[r.tur]+' · '+Math.round(r.uzunluk)+' birim',r.id)),...(h.onarilacakYollar??[]).map((r,i)=>new Option('Bağlanamayan yol '+(i+1),r.id)));editorKontroller();}
  kapiLabel.hidden=!h.sur?.kapilar.length;const oldKapi=kapiSelect.value;kapiSelect.replaceChildren(new Option('Kapı seç…',''),...(h.sur?.kapilar??[]).map(g=>new Option(g.ad,g.id)));kapiSelect.value=oldKapi;
  info.textContent=[sayi.format(h.yerSayisi)+' önemli yer',sayi.format(h.haneSayisi)+' hane',h.konumsuzHaneler?.length?sayi.format(h.konumsuzHaneler.length)+' konutsuz hane':null,h.gruplu?sayi.format(h.temsiliKonut)+' temsili konut grubu':null,h.bolgeler.length?sayi.format(h.bolgeler.length)+' mahalle ve bölge':null,h.sur?h.sur.ad+' · '+h.sur.kapilar.length+' kapı · '+h.sur.kuleler.length+' sur kulesi':null].filter(Boolean).join(' · ');
  for(const el of lejant.querySelectorAll('[data-savunma-lejant]'))el.remove();if(h.sur)for(const [renk,ad] of [[surTurleri[h.sur.tur].renk,h.sur.ad],[surTurleri[h.sur.tur].dolgu,'Sur kulesi']]){const el=eleman('span'),dot=eleman('i');el.dataset.savunmaLejant='1';dot.style.backgroundColor=renk;el.append(dot,document.createTextNode(ad));lejant.append(el);}
  for(const el of lejant.querySelectorAll('[data-bitki-lejant]'))el.remove();if(h.bitkiler.length){const el=eleman('span'),dot=eleman('i');el.dataset.bitkiLejant='1';dot.style.backgroundColor='#8ba57b';el.append(dot,document.createTextNode('Bitki örtüsü'));lejant.append(el);}
  for(const el of lejant.querySelectorAll('[data-tarim-lejant]'))el.remove();for(const [t,[renk,ad]] of Object.entries(kirsalLejant)){if(!h.tarimAlanlari.some(a=>a.tur===t))continue;const el=eleman('span'),dot=eleman('i');el.dataset.tarimLejant='1';dot.style.backgroundColor=renk;el.append(dot,document.createTextNode(ad));lejant.append(el);}
  for(const el of lejant.querySelectorAll('[data-su-lejant]'))el.remove();for(const [t,[renk,ad]] of Object.entries(suLejant)){if(!h.suAlanlari.some(a=>a.tur===t))continue;const el=eleman('span'),dot=eleman('i');el.dataset.suLejant='1';dot.style.backgroundColor=renk;el.append(dot,document.createTextNode(ad));lejant.append(el);}
  for(const el of lejant.querySelectorAll('[data-arazi-lejant]'))el.remove();if(h.yukseltiler.length){const el=eleman('span'),dot=eleman('i');el.dataset.araziLejant='1';dot.style.backgroundColor='#a49478';el.append(dot,document.createTextNode('Yükselti'));lejant.append(el);}
  etiketBakListe();
  for(const opt of Array.from(select.options)){const b=h.binalar.find(b=>b.id===opt.value);if(b)opt.disabled=!!b.gizli;}
  uyarilariGoster();ciz();
 }
 function editorAc(){
  duzenleme=true;editorMod='bina';mode.value='bina';seciliYol=null;yolEkleModu=false;yolCizim=null;savunmaSecili='sur-hatti';kuleEkleModu=false;bitkiModu='sec';bitkiSecili=null;tarimSecili=null;tarimCizim=null;suSecili=null;suCizim=null;suKoseIdx=null;araziSecili=null;araziBekleyen=null;etiketSecili=null;etiketNokta=null;etiketBakId=null;taslak=structuredClone(kayitli);gecmis=[];gelecek=[];editorSecili=secili;editor.hidden=false;editToggle.hidden=true;mapArea.classList.add('yd-map-area-edit');canvas.classList.add('yd-map-editing');
  inspectorKapat();secim.textContent='Düzenleme modunda bir binayı seçip sürükleyebilirsin.';seciliBolge=null;seciliKapi=null;bolgePanel.hidden=true;select.disabled=bolgeSelect.disabled=kapiSelect.disabled=svg.disabled=png.disabled=true;
  haritaTaslakBekcisi=()=>fark()||!!yolCizim?.pts.length;editorYenile();
 }
 function editorKapat(){
  duzenleme=false;yolEkleModu=false;yolCizim=null;editor.hidden=true;editToggle.hidden=false;mapArea.classList.remove('yd-map-area-edit','yd-map-area-tarim');canvas.classList.remove('yd-map-editing');haritaTaslakBekcisi=null;
  taslak=structuredClone(kayitli);editorSecili=null;secili=null;select.value='';select.disabled=!h.yerSayisi;bolgeSelect.disabled=kapiSelect.disabled=svg.disabled=png.disabled=false;gecmis=[];gelecek=[];editorYenile();secim.textContent='Bir mekana veya konuta tıklayarak kaydını aç.';
 }
 async function editorKaydet(){
  if(kaydediliyor||(!fark()&&!onarilanYolVar())||yolEkleModu)return;const id=acikKayit.id,ver=JSON.stringify(kayitli);kaydediliyor=true;editorKontroller();
  try{await kaydet(rs=>{
   if(!rs.some(k=>k.id===id&&k.tur==='yerlesim'))throw new Error('Yerleşim başka bir sekmede silinmiş. Harita kaydedilemedi.');
   return rs.map(k=>{if(k.id!==id)return k;if(JSON.stringify(orijinal(k))!==ver)throw new Error('Harita başka bir sekmede değişmiş. Değişikliklerini yeniden açarak uygula.');const {renkler:eskiRenkler,...eskiGeometri}=kayitli,{renkler:yeniRenkler,...yeniGeometri}=taslak;
    if(JSON.stringify(eskiGeometri)===JSON.stringify(yeniGeometri)&&!onarilanYolVar())return haritaRenkleriKaydet(k,yeniRenkler);
    const yollar=taslak.yollar.map(d=>h.yollar.find(r=>r.id===d.id)?.onarilanYama??d);const updated=haritaEtiketDuzenlemeleriKaydet(haritaAraziDuzenlemeleriKaydet(haritaSuDuzenlemeleriKaydet(haritaTarimDuzenlemeleriKaydet(haritaBitkiDuzenlemeleriKaydet(haritaSurDuzenlemesiKaydet(haritaYolDuzenlemeleriKaydet(haritaBinaDuzenlemeleriKaydet(k,taslak.binalar),yollar),taslak.savunma),taslak.bitkiler),taslak.tarim),taslak.su),taslak.arazi),taslak.etiket);const sabit=haritaHaneTemeliKaydet(haritaRenkleriKaydet(updated,taslak.renkler),temelHarita,{...veri,kisiler:[...kisiler.values()]});
    const yeniden=elleHaritaUygula(elleHaritaTemel(veri.yerler,sabit),sabit),eski=uyariKimlikleri();
    const hata=yeniden.duzenlemeUyarilari.find(u=>u.ad==='Yol'&&!eski.has(u.id));
    if(hata)throw new Error('Yol yeniden açıldığında doğrulanamadı: '+hata.hata+' Değişiklikler kaydedilmedi.');
    return sabit;});});
   acikKayit=kayitlar.find(k=>k.id===id);kayitli=orijinal(acikKayit);temelHarita=elleHaritaTemel(veri.yerler);editorKapat();durum('Harita kaydedildi.','basari');
  }catch(e){mesaj(e.message||'Harita kaydedilemedi.',true)}finally{kaydediliyor=false;if(duzenleme){const m=editorMessage.textContent;editorKontroller();if(m)mesaj(m,true);}}
 }
 controls.append(editToggle);uyarilariGoster();
 etiketBakListe();ust.prepend(label);ust.append(etiketBakLabel,controls);mapBox.append(canvas);
 mapArea.append(editor,mapBox);alan.append(info,ust,uyariPanel,mapArea,lejant,secim,bolgePanel,eleman('p','Vektörel harita · Yollar coğrafyaya göre hesaplanır. Fiziksel ölçek göstermez. Harita düzenlendikten sonra hane ekleme veya silme mevcut yolları değiştirmez. Boş parsel yoksa Haneler bölümünden bir evle ilişkilendirebilirsin.','yd-muted'));
 eksi.disabled=true;
 // Observe only the active size; release on navigation to avoid retaining old records.
 haritaGozlem=new ResizeObserver(()=>{if(canvas.isConnected)ciz();else haritaGozlemiDurdur()});haritaGozlem.observe(mapBox);
 requestAnimationFrame(()=>{if(canvas.isConnected)ciz()});
}
let haritaTaslakBekcisi=null;
function haritaTaslakBirak(){if(haritaTaslakBekcisi?.()&&!window.confirm('Kaydedilmemiş harita değişiklikleri var. Vazgeçmek istediğine emin misin?'))return false;haritaTaslakBekcisi=null;return true;}
window.addEventListener('beforeunload',e=>{if(haritaTaslakBekcisi?.()){e.preventDefault();e.returnValue='';}});
let haritaGozlem=null;
function haritaGozlemiDurdur(){haritaGozlem?.disconnect();haritaGozlem=null;}

function bolumAc(bolum,odak=true){
 if(!haritaTaslakBirak())return;
 haritaGozlemiDurdur();
 if(silmeBolumu&&silmeBolumu!==bolum)silmeKapat();
 kisiListeIzlemeyiDurdur();
 aktifBolum=bolum;inspectorKapat();
 const alan=icerikAc(bolumAdlari[bolum],bolum,odak);
 if(bolum==='genel'){
  const hero=eleman('div',null,'yd-overview-cover');hero.append(landscape(acikKayit));const caption=eleman('div',null,'yd-cover-caption');caption.append(eleman('span',turler[veri.ayar.tur].ad+' · '+mimariTurleri[mimariTuru(veri.ayar.mimariTuru)].ad),eleman('h4',veri.ad));hero.append(caption,kapakDugmesi(acikKayit.id));
  const istatistik=eleman('div',null,'yd-metric-grid');
  for(const [label,value,icon] of [[elleModu()?'Planlanan Nüfus':'Nüfus',sayi.format(elleModu()?veri.ayar.nufus:kisiler.size),'users'],['Haneler',sayi.format(veri.haneler.length),'house'],['Önemli Yerler',sayi.format(veri.yerler.length),'store'],['Yaşam tarzı',(veri.ekonomiAyar??veri.ayar).ekonomi,'scroll']]){
   const tile=eleman('div',null,'yd-metric');tile.append(simge(icon),eleman('span',label),eleman('strong',value));istatistik.append(tile);
  }
  if(elleModu()){const tile=eleman('div',null,'yd-metric');tile.append(simge('person'),eleman('span','Kayıtlı Kişiler'),eleman('strong',sayi.format(kisiler.size)));istatistik.append(tile)}
  const haritaLink=ikonlu(dugme('Haritayı Aç',()=>bolumAc('harita'),'yd-baglanti'),'map');
  const highlights=kartListesi();highlights.append(...veri.yerler.slice(0,6).map(yerKart));
  alan.append(hero,istatistik,haritaLink,panelBlok('Yerleşim Özeti',eleman('p',veri.tanitim,'yd-ozet-metni'),()=>duzenlemeAc('ozet')),panelBlok('Tür Dağılımı',turOzetGrafik()),panelBlok('Önemli Yerler',highlights));
  if(veri.yerler.length>6)alan.lastChild.append(dugme('Tüm Yerler',()=>bolumAc('yerler'),'yd-baglanti'));
  const a=veri.ekonomiAyar;
  if(a){const govde=eleman('div',null,'yd-ekonomi-summary'),u=yerlesimUretimKaynaklari(a),t=yerlesimTicaretKayitlari(a);
   govde.append(eleman('strong','Başlıca Geçim Kaynakları'),eleman('p',a.gecimKaynaklari.map(k=>gecimKaynaklari[k]).join(' · ')||'Belirtilmedi'),eleman('strong','Ticaret yoğunluğu'),eleman('p',ticaretYogunluklari[a.ticaretYogunlugu]??'Belirtilmedi'));
   const sayilar=eleman('p',[u?.urunler.length+' yerel ürün',t?.ithalat.length+' ithalat malı',t?.ihracat.length+' ihracat malı'].join(' · '),'yd-muted');
   govde.append(sayilar,dugme('Ekonomi Bölümünü Aç',()=>bolumAc('ekonomi'),'yd-baglanti'));
   alan.insertBefore(panelBlok('Ekonomi',govde),alan.lastChild);
  }
  const y=veri.yonetim,c=yonetimSayilari(y),gov=eleman('div',null,'yd-yonetim-info');gov.append(eleman('strong',yonetimBicimleri[y.bicim].ad),eleman('p',guvenlikDurumlari[y.guvenlik]+' · '+sayi.format(c.muhafiz)+' düzenli muhafız · '+sayi.format(c.gonullu)+' gönüllü nöbetçi'),dugme('Yönetim ve Güvenlik Bölümünü Aç',()=>bolumAc('yonetim'),'yd-baglanti'));alan.insertBefore(panelBlok('Yönetim ve Güvenlik',gov),alan.lastChild);
  const olaylar=acikKayit.olaylar??[];
  if(olaylar.length){
   const son=eleman('div',null,'yd-story');
   for(const o of olaylar.slice(0,3))son.append(dugme(o.ad,()=>{bolumAc('olay');olayAc(o.id)},'yd-baglanti'));
   son.append(dugme('Tüm Olaylar',()=>bolumAc('olay'),'yd-baglanti'));
   alan.append(panelBlok('Son Eklenen Olaylar',son));
  }
 }
 if(bolum==='harita')haritaGoster(alan);
 if(bolum==='ekonomi')ekonomiDefteriGoster(alan);
 if(bolum==='yonetim')yonetimDefteriGoster(alan);
 if(['yerler','haneler','kisiler'].includes(bolum)){const [etiket,tip]=({haneler:['Hane Ekle','hane'],kisiler:['Kişi Ekle','kisi'],yerler:['Yer Oluştur','yer']})[bolum];alan.append(silmeCubugu(bolum,etiket,()=>elleFormAc(tip)))}
 if(['yerler','haneler','kisiler'].includes(bolum))filtreCubugu(alan,bolum);
 if(bolum==='olay')olayListesi(alan);
 if(bolum==='notlar'){
  const key=acikKayit.id;const label=eleman('label','Yerleşim Notları');label.htmlFor='yd-note';const note=eleman('textarea');note.id='yd-note';note.placeholder='Oyun notlarını, yeni olayları veya önemli ayrıntıları yaz.';note.value=acikKayit.notlar??'';note.rows=14;
  const save=dugme('Notları Kaydet',async()=>{save.disabled=true;try{const metin=note.value;await kaydet(liste=>liste.map(k=>k.id===key?{...k,notlar:metin}:k));if(acikKayit?.id===key)acikKayit=kayitlar.find(k=>k.id===key);durum('Notlar kaydedildi.','basari')}catch{durum('Notlar kaydedilemedi.','hata')}finally{save.disabled=false}},'yd-birincil');
  const form=eleman('div',null,'yd-note-form');form.append(label,note,save);alan.append(form);
 }
}
function olayEtiketleri(o){
 const row=eleman('div',null,'yd-event-tags');
 for(const [metin,sinif] of [[o.kategori??'Olay','kategori'],[o.tur,'tur'],[o.durum,'durum']])if(metin){
  const span=eleman('span',metin,'yd-event-tag');span.dataset.kind=sinif;span.dataset.value=metin;row.append(span);
 }
 return row;
}
function olaySecenekleri(select,items,empty=null){
 select.replaceChildren(...(empty!==null?[new Option(empty,'')]:[]),...items.map(x=>new Option(x,x)));
}
function olayListesi(alan){
 alan.append(silmeCubugu('olay','Olay Oluştur',()=>olayFormuAc()));
 const olaylar=acikKayit.olaylar??[];
 if(!olaylar.length){
  const bos=eleman('section',null,'yd-event-empty');
  bos.append(simge('scroll'),eleman('h4','Henüz olay yok'),eleman('p','Yerleşimde yaşananları veya planladığın olayları kendi sözlerinle kaydet.'));
  alan.append(bos);return;
 }
 const bar=eleman('div',null,'yd-filter-bar yd-event-filters'),sonuc=eleman('div',null,'yd-results');
 for(const [key,items,label,empty] of [['kategori',olayKategorileri,'Görev kategorisi filtresi','Tüm kategoriler'],['tur',olayTurleri,'Olay türü filtresi','Tüm türler'],['durum',olayDurumlari,'Olay durumu filtresi','Tüm durumlar']]){
  const sel=eleman('select');sel.setAttribute('aria-label',label);olaySecenekleri(sel,items,empty);sel.value=olayFiltreleri[key];sel.addEventListener('change',()=>{olayFiltreleri[key]=sel.value;inspectorKapat();goster()});bar.append(sel);
 }
 function goster(){
  const rs=olaylariFiltrele(olaylar,olayFiltreleri);sonuc.replaceChildren(eleman('p',sayi.format(rs.length)+' olay','yd-result-count'));
  if(!rs.length){sonuc.append(eleman('p','Filtrelere uyan olay yok.','yd-empty-result'));return;}
  const liste=eleman('ul',null,'yd-event-timeline');
  for(const o of rs){
   const li=eleman('li',null,'yd-event-item');
   const btn=dugme('',()=>silmeBolumu?silmeSeciminiDegistir(o.id):olayAc(o.id),'yd-event-open');btn.dataset.detailId=o.id;
   btn.append(olayEtiketleri(o));
   const meta=[o.tarih,veri.yerler.find(y=>y.id===o.yerId)?.ad].filter(Boolean).join(' · ');
   if(meta)btn.append(eleman('span',meta,'yd-muted'));
   btn.append(eleman('strong',o.ad),eleman('span',o.aciklama,'yd-event-preview'));
   li.append(btn,silmeBolumu?silmeKutusu(li,o.id,o.ad):duzenleDugmesi('Olayı düzenle: '+o.ad,()=>olayFormuAc(o.id)));liste.append(li);
  }
  sonuc.append(liste);inspectorSec(inspectorSelected);
 }
 alan.append(bar,sonuc);goster();
}
function olayAc(id){
 const o=(acikKayit.olaylar??[]).find(x=>x.id===id);if(!o)return;
 const alan=inspectorAc(o.ad,id,'Olay');
 const title=alan.querySelector('h3'),row=eleman('div',null,'yd-edit-heading yd-title-edit');title.replaceWith(row);row.append(title,duzenleDugmesi('Olayı düzenle: '+o.ad,()=>olayFormuAc(id)));
 alan.append(olayEtiketleri(o));
 if(o.tarih)alan.append(eleman('p',o.tarih,'yd-muted'));
 const yer=veri.yerler.find(x=>x.id===o.yerId);
 if(yer)alan.append(ikonlu(dugme(yer.ad,()=>yerAc(yer.id),'yd-baglanti'),'store'));
 const ilgili=(o.kisiIdleri??[]).map(id=>kisiler.get(id)).filter(Boolean);
 if(ilgili.length){const liste=eleman('div',null,'yd-event-related');for(const k of ilgili)liste.append(dugme(k.gosterimAdi,()=>kisiAc(k),'yd-baglanti'));alan.append(panelBlok('İlgili Kişiler',liste))}
 alan.append(panelBlok('Açıklama',eleman('p',o.aciklama)));
 if(o.sonuc)alan.append(panelBlok('Sonuçlar',eleman('p',o.sonuc)));
 const sil=ikonlu(dugme('Olayı Sil',()=>{olayHedefi={kayitId:acikKayit.id,id};bul('olay-sil-metin').textContent='“'+o.ad+'” adlı olayı silmek istiyor musun?';hata('olay-sil');bul('olay-sil-dialog').showModal()},'yd-baglanti'),'trash');
 alan.append(sil);
}
function olayKisileriniGoster(){
 const selected=bul('olay-kisi-secili'),results=bul('olay-kisi-sonuc'),q=bul('olay-kisi-ara').value.trim();
 selected.replaceChildren();results.replaceChildren();
 for(const id of olayKisiSecimi){
  const k=kisiler.get(id);if(!k)continue;
  const chip=dugme(k.gosterimAdi+' ×',()=>{olayKisiSecimi.delete(id);olayKisileriniGoster()},'yd-event-chip');
  chip.setAttribute('aria-label',k.gosterimAdi+' kişisini kaldır');chip.title=haneIndex.get(k.haneId)?.ad??'';selected.append(chip);
 }
 if(!q)return;
 const rs=([...kisiler.values()]).filter(k=>!olayKisiSecimi.has(k.id)&&uyuyor(q,k.gosterimAdi,k.ad,haneIndex.get(k.haneId)?.ad)).sort((a,b)=>a.gosterimAdi.localeCompare(b.gosterimAdi,'tr'));
 for(const k of rs.slice(0,20)){
  const btn=dugme('',()=>{olayKisiSecimi.add(k.id);bul('olay-kisi-ara').value='';olayKisileriniGoster();bul('olay-kisi-ara').focus()},'yd-event-person-option');
  btn.append(eleman('strong',k.gosterimAdi),eleman('span',[haneIndex.get(k.haneId)?.ad,k.yas+' yaş'].filter(Boolean).join(' · '),'yd-muted'));results.append(btn);
 }
 if(!rs.length)results.append(eleman('p','Eşleşen kişi yok.','yd-muted'));
 if(rs.length>20)results.append(eleman('p','Daha fazla eşleşme var. Aramayı daralt.','yd-muted'));
}
function olayFormuAc(id=null,loncaId=''){
 const o=(acikKayit.olaylar??[]).find(x=>x.id===id);
 olayHedefi={kayitId:acikKayit.id,id:id??crypto.randomUUID()};
 bul('olay-baslik').textContent=o?'Olayı Düzenle':loncaId?'Görev Oluştur':'Olay Oluştur';
 bul('olay-ad').value=o?.ad??'';bul('olay-tarih').value=o?.tarih??'';bul('olay-aciklama').value=o?.aciklama??'';bul('olay-sonuc').value=o?.sonuc??'';
 for(const [key,options,empty,val] of [['kategori',olayKategorileri,null,o?.kategori??(loncaId?'Yan Görev':'Olay')],['tur',olayTurleri,'Belirtilmedi',o?.tur??''],['durum',olayDurumlari,'Belirtilmedi',o?.durum??(loncaId?'Planlanan':'')]]){
  const sel=bul('olay-'+key);olaySecenekleri(sel,options,empty);sel.value=val;
 }
 olayKisiSecimi=new Set((o?.kisiIdleri??[]).filter(id=>kisiler.has(id)));bul('olay-kisi-ara').value='';olayKisileriniGoster();
 const yer=bul('olay-yer');yer.replaceChildren(new Option('Mekan seçilmedi',''),...veri.yerler.map(y=>new Option(y.ad,y.id)));yer.value=o?.yerId??loncaId;
 hata('olay');bul('olay-dialog').showModal();bul('olay-ad').focus();
}
async function olayDegisikligi(event,sil=false){
 event.preventDefault();const hedef=olayHedefi;if(!hedef)return;
 const e=bul(sil?'olay-sil-onay':'olay-kaydet');e.disabled=true;hata(sil?'olay-sil':'olay');
 try{
  const deger={id:hedef.id,ad:bul('olay-ad').value,tarih:bul('olay-tarih').value,aciklama:bul('olay-aciklama').value,yerId:bul('olay-yer').value,kategori:bul('olay-kategori').value,tur:bul('olay-tur').value,durum:bul('olay-durum').value,sonuc:bul('olay-sonuc').value,kisiIdleri:[...olayKisiSecimi]};
  await kaydet(liste=>{const k=liste.find(x=>x.id===hedef.kayitId);const yeni=sil?olaySil(k,hedef.id):olayKaydet(k,deger);return liste.map(x=>x.id===hedef.kayitId?yeni:x)});
  bul(sil?'olay-sil-dialog':'olay-dialog').close();
  if(acikKayit?.id!==hedef.kayitId)return;
  acikKayit=kayitlar.find(x=>x.id===hedef.kayitId);
  if(!sil&&!olaylariFiltrele([deger],olayFiltreleri).length)for(const k in olayFiltreleri)olayFiltreleri[k]='';
  bolumAc('olay',false);if(!sil)olayAc(hedef.id);durum(sil?'Olay silindi.':'Olay kaydedildi.','basari');
 }catch(err){hata(sil?'olay-sil':'olay',err.message||'Olay kaydedilemedi.')}
 finally{e.disabled=false}
}
function yerListesi(alan){
 const rs=veri.yerler.filter(y=>(!filtreler.yerKategori||yerKategori(y)===filtreler.yerKategori)&&uyuyor(filtreler.yerler,y.ad,y.tur,yerKategori(y),y.konum,kisiler.get(y.kisiId)?.ad));
 const liste=kartListesi();liste.append(...rs.map(yerKart));alan.append(eleman('p',sayi.format(rs.length)+' yer','yd-result-count'),liste);if(!rs.length)alan.append(eleman('p','Aramana uyan yer yok.','yd-empty-result'));
}
function yerAc(id){
 const yer=veri.yerler.find(x=>x.id===id);if(!yer)return;const kisi=kisiler.get(yer.kisiId);const alan=inspectorAc(yer.ad,id,'Yer');
 const icon=eleman('div',null,'yd-inspector-emblem');icon.append(simge(yerIkon(yer)));alan.prepend(icon);
 const title=alan.querySelector('h3'),row=eleman('div',null,'yd-edit-heading yd-title-edit');title.replaceWith(row);row.append(title,duzenleDugmesi('Mekan adını düzenle: '+yer.ad,()=>duzenlemeAc('yer',id)));
 if(yer.tip==='ev'){
  row.after(eleman('p','Ev · '+(yer.haneId?'Dolu':'Boş'),'yd-muted'));
  alan.append(panelBlok('Konum',eleman('p',yer.konum)),panelBlok('Tanım',eleman('p',yer.tarif)));
  evHanePaneli(alan,yer);return;
 }
 alan.append(panelBlok('Konum',eleman('p',yer.konum)),panelBlok('Tanım',eleman('p',yer.tarif)),panelBlok(yer.tip==='macera-loncasi'?'Lonca Müdürü':'Mekan Sorumlusu',kartListesi()));
 if(kisi)alan.lastChild.lastChild.append(kart(kisi.gosterimAdi,kisi.meslek?.ad??'',()=>kisiAc(kisi),'person',kisi.id));
 else {alan.lastChild.lastChild.append(eleman('li','Henüz sorumlu atanmadı.','yd-muted'));const islemler=eleman('div',null,'yd-islemler');islemler.append(dugme('Kişi Seç',()=>sorumluSecAc(yer.id),'yd-baglanti'),dugme('Kişi Oluştur',()=>elleFormAc('kisi',null,'',yer.id),'yd-birincil'));alan.lastChild.append(islemler);}
 const calisanlar=kartListesi();
 for(const kid of yer.calisanIdleri??[]){const k=kisiler.get(kid);if(!k)continue;const li=kart(k.gosterimAdi,k.meslek?.ad??'',()=>kisiAc(k),'person',k.id);const sil=dugme('Ayır',()=>calisanDegistir(k.id,'',undefined,yer.id),'yd-baglanti');sil.title='Çalışanı işyerinden ayır';li.append(sil);calisanlar.append(li);}
 if(!calisanlar.children.length)calisanlar.append(eleman('li','Henüz çalışan atanmadı.','yd-muted'));
 const calisanPanel=panelBlok('Çalışanlar',calisanlar);
 calisanPanel.append(dugme('Çalışan Ekle',()=>sorumluSecAc(yer.id,true),'yd-baglanti'));alan.append(calisanPanel);
 if(yer.tip==='macera-loncasi'){
  const gorevler=kartListesi();
  for(const o of (acikKayit.olaylar??[]).filter(o=>o.yerId===yer.id&&['Ana Görev','Yan Görev'].includes(o.kategori)))gorevler.append(kart(o.ad,[o.kategori,o.durum].filter(Boolean).join(' · '),()=>olayAc(o.id),'scroll',o.id));
  if(!gorevler.children.length)gorevler.append(eleman('li','Henüz loncaya bağlı görev yok.','yd-muted'));
  const panel=panelBlok('Görevler',gorevler);panel.append(dugme('Görev Oluştur',()=>olayFormuAc(null,yer.id),'yd-birincil'));alan.append(panel);
 }
 if((veri.ekonomiAyar??veri.ayar).ekonomiEntegrasyonSurumu===1){const u=mekanEkonomiUrunleri(veri.ekonomiAyar??veri.ayar,yer),tedarik=eleman('div');
 for(const [ad,rs] of [['Yerel ürünler',u.yerel],['İthal ürünler',u.ithal]])if(rs.length){tedarik.append(eleman('h5',ad),eleman('p',rs.map(x=>x.ad).join(', ')));}
 if(tedarik.children.length)alan.append(panelBlok('Ekonomik Bağlantılar',tedarik));}
 if(yer.tur)row.after(eleman('p',[yer.tur,yerKategori(yer)].join(' · '),'yd-muted'));
 const eskiArac={hanci:['han-taverna','Han / Taverna'],demirci:['demirci','Demirci']}[yer.meslek];
 const urunYeri=yer.arac?yer:(!yer.tip&&eskiArac?{...yer,arac:eskiArac[0],tur:eskiArac[1]}:null);
 if(urunYeri)mekanUrUnleriGoster(alan,urunYeri,veri.ekonomiAyar??veri.ayar);
}
function evHanePaneli(alan,yer){
 const hane=haneIndex.get(yer.haneId),panel=panelBlok('Hane',eleman('div'));
 const body=panel.lastChild;
 if(hane){
  const liste=kartListesi();liste.append(kart(hane.ad,hane.uyeler.length+' kişi',()=>haneAc(hane),'house',hane.id));body.append(liste,dugme('Haneyi Ayır',()=>evHaneDegistir(yer.id,''),'yd-baglanti'));
 }else{
  body.append(eleman('p','Bu ev boş.','yd-muted'));
  const f=eleman('form',null,'yd-islemler'),ara=eleman('input');ara.type='search';ara.placeholder='Hane ara';ara.setAttribute('aria-label','Hane ara');
  const select=eleman('select');select.setAttribute('aria-label','Hane Seç');const save=eleman('button','Haneyi Yerleştir','yd-birincil');save.type='submit';save.disabled=true;
  const note=eleman('p',null,'yd-muted');
  const goster=()=>{const rs=veri.haneler.filter(h=>!h.evId&&uyuyor(ara.value,h.ad)).sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));select.replaceChildren(new Option('Hane Seç',''),...rs.slice(0,100).map(h=>new Option(h.ad+' · '+h.uyeler.length+' kişi',h.id)));save.disabled=true;note.textContent=rs.length>100?'İlk 100 hane gösteriliyor. İsim yazarak ara.':rs.length?'':'Uygun hane yok. Haneler bölümünden yeni hane ekleyebilirsin.';};
  ara.addEventListener('input',goster);select.addEventListener('change',()=>save.disabled=!select.value);
  f.addEventListener('submit',async e=>{e.preventDefault();if(!select.value)return;save.disabled=true;await evHaneDegistir(yer.id,select.value);if(save.isConnected)save.disabled=!select.value;});
  f.append(ara,select,save);body.append(f,note);goster();
 }
 alan.append(panel);
}
async function evHaneDegistir(evId,haneId){
 const id=acikKayit.id,bolum=aktifBolum;
 try{
  await kaydet(rs=>rs.map(k=>{
   if(k.id!==id)return k;
   if(JSON.stringify(k)!==JSON.stringify(acikKayit))throw new Error('Yerleşim değişti. Yeniden açıp dene.');
   const yeni=evHaneAta(k,evId,haneId);
   const temel=elleHaritaTemel(veri.yerler),once=elleHaritaUygula(temel,k);
   const aday=elleHaritaUygula(elleHaritaTemel(veri.yerler.map(y=>y.id===evId?{...y,haneId:haneId||undefined}:y)),yeni);
   const eski=new Set(once.duzenlemeUyarilari.map(u=>u.id));
   if(aday.duzenlemeUyarilari.some(u=>!eski.has(u.id)))throw new Error('Bu değişiklik bir harita düzenlemesiyle çakışıyor. Önce haritayı kontrol et.');
   return yeni;
  }));
  await yerlesimAc(kayitlar.find(k=>k.id===id));bolumAc(bolum,false);yerAc(evId);
  durum(haneId?'Hane eve yerleştirildi.':'Hane evden ayrıldı.','basari');
 }catch(e){durum(e.message||'Hane bağlantısı kaydedilemedi.','hata');}
}
async function mekanUrUnleriGoster(alan,yer,ayar){
 const yuk=eleman('p','Mekan içeriği hazırlanıyor…','yd-muted');alan.append(yuk);
 try{
  const d=await dukkanVerisiYukle(),sonuc=mekanUrunleri(ayar,yer,d.motor,d);
  if(!yuk.isConnected)return;if(!sonuc){yuk.textContent='Bu mekan için stok veya menü bulunmuyor.';return;}
  const kapsa=eleman('div',null,'yd-mekan-urunleri');
  function tablo(urunler,stok){
   const table=eleman('table',null,'yd-mekan-tablo'),head=table.createTHead().insertRow();
   for(const h of [stok?'Eşya':'Ürün', 'Fiyat']){const th=eleman('th',h);th.scope='col';head.append(th)}
   const body=table.createTBody();
   for(const u of urunler){const tr=body.insertRow(),ad=tr.insertCell();if(stok){const link=eleman('a',u.name,'magic-item-name');link.href=u.url;link.dataset.rarity=u.rarity;ad.append(link)}else ad.textContent=u.ad;tr.insertCell().textContent=stok?u.price:u.fiyat;}
   return table;
  }
  if(sonuc.tip==='stok'){
   if(sonuc.urunler.length)kapsa.append(tablo(sonuc.urunler,true));
   else kapsa.append(eleman('p','Bu yerleşim düzeyi için uygun stok bulunamadı.','yd-muted'));
  }else for(const g of sonuc.gruplar){if(g.urunler.length)kapsa.append(eleman('h4',g.ad),tablo(g.urunler,false))}
  const link=eleman('a','Dükkanlar aracını aç','yd-baglanti');link.href='../dukkanlar/'+yer.arac+'/';link.target='_blank';link.rel='noopener';kapsa.append(link);
  yuk.replaceWith(panelBlok(sonuc.tip==='stok'?'Dükkan Stoku':'Menü',kapsa));
 }catch(err){if(yuk.isConnected)yuk.textContent='Mekan içeriği yüklenemedi.';console.error(err)}

}
function haneTuru(hane){return hane.aile?'Aile hanesi':hane.uyeler.length===0?'Boş hane':hane.uyeler.length===1?'Tek kişilik hane':'Paylaşılan hane'}
function kisiKart(kisi,hane){
 const baglar=kisi.baglar.filter(r=>['eş','anne','baba','üvey anne','üvey baba','çocuk','üvey çocuk','ev arkadaşı'].includes(r.rol)).map(r=>bagEtiketleri[r.rol]+': '+r.gosterimAdi);
 const bilgi=[kisi.yas+' yaş',kisi.meslek?.ad,...(hane.uyeler.length===1?['Tek yaşıyor']:baglar)].filter(Boolean).join(' · ');
 return kart(kisi.gosterimAdi,bilgi,()=>kisiAc(kisi,hane),'person',kisi.id);
}
function kisiListesi(hane){const liste=kartListesi();for(const kisi of hane.uyeler)liste.append(kisiKart(kisi,hane));return liste}
function haneListesiniGoster(alan,bolum){
 const isPeople=bolum==='kisiler', limit=isPeople?kisiSayfaLimit:24, q=filtreler[bolum];
 const rs=isPeople?kisileriFiltrele([...kisiler.values()],haneIndex,filtreler):veri.haneler.filter(h=>uyuyor(q,h.ad,...h.uyeler.map(k=>k.ad)));
 const toplam=Math.ceil(rs.length/limit);sayfalar[bolum]=Math.min(sayfalar[bolum],Math.max(0,toplam-1));const sayfa=sayfalar[bolum];const liste=isPeople?eleman('ul',null,'yd-person-list'):kartListesi();
 for(const item of rs.slice(sayfa*limit,(sayfa+1)*limit)){
  if(isPeople){const li=eleman('li');const button=dugme(item.gosterimAdi,()=>silmeBolumu?silmeSeciminiDegistir(item.id):kisiAc(item),'yd-person-name');button.dataset.detailId=item.id;button.title=haneIndex.get(item.haneId)?.ad??'';li.append(button);if(silmeBolumu)li.append(silmeKutusu(li,item.id,item.gosterimAdi));liste.append(li)}
  else{const h=item;const ilk=haneAdSayilari.get(h.ad)>1?h.uyeler[0]?.ad:null;liste.append(kart(h.ad,[haneTuru(h),ilk,h.uyeler.length+' kişi'].filter(Boolean).join(' · '),()=>haneAc(h),'house',h.id))}
 }
 alan.append(eleman('p',sayi.format(rs.length)+(isPeople?' kişi':' hane'),'yd-result-count'),liste);
 if(!rs.length)alan.append(eleman('p',elleModu()&&!q?(isPeople?'Henüz kişi eklenmedi.':'Henüz hane eklenmedi.'):'Aramana uyan kayıt yok.','yd-empty-result'));
 if(toplam>1){
  const sayfalama=eleman('div',null,'yd-sayfalama');const degis=n=>{sayfalar[bolum]+=n;alan.replaceChildren();haneListesiniGoster(alan,bolum);if(isPeople){if(arac.classList.contains('yd-full'))arac.scrollTop=0;else bul('defter').scrollIntoView({block:'start'});bul('icerik-baslik').focus({preventScroll:true});}};
  const onceki=dugme('Önceki',()=>degis(-1));const sonraki=dugme('Sonraki',()=>degis(1));onceki.disabled=sayfa===0;sonraki.disabled=sayfa+1===toplam;sayfalama.append(onceki,eleman('span',(sayfa+1)+' / '+toplam),sonraki);alan.append(sayfalama);
 }
 inspectorSec(inspectorSelected);
}
function haneAc(hane){
 const alan=inspectorAc(hane.ad,hane.id,'Hane');alan.append(eleman('p',haneTuru(hane)+' · '+hane.uyeler.length+' kişi','yd-muted'),panelBlok('Hane Sakinleri',kisiListesi(hane)));
 if(hane.evId){const ev=veri.yerler.find(y=>y.id===hane.evId);if(ev)alan.append(panelBlok('Ev',dugme(ev.ad,()=>yerAc(ev.id),'yd-baglanti')));}
 if(hane.elle)alan.append(dugme('Haneyi Düzenle',()=>elleFormAc('hane',hane),'yd-baglanti'));
 alan.append(dugme('Kişi Ekle',()=>elleFormAc('kisi',null,hane.id),'yd-birincil'));
}
function tamEkran(on){arac.classList.toggle('yd-full',on);document.body.classList.toggle('yd-scroll-lock',on);bul('tam-ekran').setAttribute('aria-pressed',String(on));bul('tam-ekran').replaceChildren(simge('expand'),document.createTextNode(on?'Tam Ekrandan Çık':'Tam Ekran'));requestAnimationFrame(()=>kisiListeYenile?.())}
function kisiAyrintiDugmesi(kisi,profil){
 const b=dugme(profil?'Varlık Profili Oluştur':'ODK Oluştur',async()=>{
   const id=acikKayit?.id;if(!id)return;
   b.disabled=true;
   try{
     await kaydet(liste=>{
       if(!liste.some(k=>k.id===id))throw new Error('Yerleşim bulunamadı.');
       return liste.map(k=>k.id===id?kisiAyrintisiKaydet(k,kisi,profil):k);
     });
     if(acikKayit?.id===id){
       acikKayit=kayitlar.find(k=>k.id===id);
       if(inspectorSelected===kisi.id)kisiAc(kisi);
     }
     durum(profil?'Varlık profili oluşturuldu.':'ODK kağıdı oluşturuldu.','basari');
   }catch(err){console.error(err);durum('ODK bilgileri kaydedilemedi.','hata');}
   finally{b.disabled=false;}
 },'yd-birincil');
 return b;
}
function kisiAc(kisi, hane = haneIndex.get(kisi.haneId)) {
  if(!kisi)return;
  const alan=inspectorAc(kisi.gosterimAdi,kisi.id,'ODK');
  const baglar = eleman('div', null, 'yd-islemler');
  if(hane)baglar.append(dugme('Evi · ' + hane.ad, () => haneAc(hane), 'yd-baglanti'));
  if (kisi.isYeri) baglar.append(dugme('İşyeri · ' + kisi.isYeri.ad, () => yerAc(kisi.isYeri.id), 'yd-baglanti'));
  if(kisi.calismaYeri)baglar.append(dugme('İşyeri · '+kisi.calismaYeri.ad,()=>yerAc(kisi.calismaYeri.id),'yd-baglanti'));
  const gorev=veri.yonetim?.gorevler.find(g=>g.kisiId===kisi.id);if(gorev)baglar.append(dugme(yonetimGorevAdi(veri.yonetim,gorev.rol,kisi),()=>bolumAc('yonetim'),'yd-baglanti'));
  if(baglar.childElementCount)alan.append(baglar);
  if(kisi.elle)alan.append(dugme('Kişiyi Düzenle',()=>elleFormAc('kisi',kisi),'yd-baglanti'));
  const ayrinti=kisiAyrintilari(veri,kisi,acikKayit);
  const profil=profiller[ayrinti.profilId];
  if(!ayrinti.tamKagit){
    bul('workspace').classList.remove('yd-inspector-wide');bul('inspector-expand').setAttribute('aria-pressed','false');
    alan.append(eleman('p',[sakinTurleri.find(t=>t.id===(kisi.turId??'insan'))?.ad,kisi.yas+' yaş',kisi.cinsiyet,kisi.meslek?.ad].filter(Boolean).join(' · '),'yd-muted'));
    if(kisi.baglar.length){
      const liste=eleman('ul',null,'yd-person-list');
      for(const bag of kisi.baglar){
        const li=eleman('li');li.append(dugme((bagEtiketleri[bag.rol]??bag.rol)+' · '+bag.gosterimAdi,()=>kisiAc(kisiler.get(bag.id)),'yd-person-name'));liste.append(li);
      }
      alan.append(panelBlok('Hane Bağları',liste));
    }
    const islemler=eleman('div',null,'yd-profil-islem');
    islemler.append(kisiAyrintiDugmesi(kisi,false));
    if(uygunProfil(kisi))islemler.append(kisiAyrintiDugmesi(kisi,true));
    alan.append(islemler);
    return;
  }
  alan.querySelector('h3').classList.add('yd-sr-only');
  let odk;
  try { odk=kisiOdkOlustur(veri,kisi,yerlesimMotoru); }
  catch(err) { alan.append(eleman('p','ODK kağıdı oluşturulamadı. Yeniden dene.')); console.error(err);return; }
  const kapsayici=eleman('div',null,'odk-araci yd-odk-kagit');
  const toolbar=eleman('div',null,'toolbar');
  const tabs=eleman('div',null,'tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','ODK görünümü');
  const actions=eleman('div',null,'actions');
  const sheet=eleman('div',null,'sheet');sheet.setAttribute('aria-live','polite');
  const aile=eleman('div',null,'yd-odk-baglar');
  if (profil) {
    const blok = eleman('div', null, 'yd-panel yd-profil');
    blok.append(eleman('h4', 'Varlık Profili · ' + profil.ad),
      eleman('p', 'Zırh Sınıfı ' + profil.zirhSinifi + ' · Sağlık Puanı ' + profil.saglikPuani),
      eleman('p', profil.kabiliyetler.map(([ad, deger]) => ad + ' ' + deger).join(' · ')));
    const baglanti = eleman('a', 'Varlık Kağıdını Aç');
    baglanti.href = '../../varliklar/' + ayrinti.profilId + '/';
    blok.append(baglanti);
    aile.append(blok);
  } else if(uygunProfil(kisi)) {
    const blok=eleman('div',null,'yd-profil-islem');
    blok.append(kisiAyrintiDugmesi(kisi,true));
    aile.append(blok);
  }
  let player=false;
  const zeTab=dugme('ZE Görünümü',()=>gorunum(false));
  const oyuncuTab=dugme('Oyuncu Görünümü',()=>gorunum(true));
  for(const t of [zeTab,oyuncuTab]) t.setAttribute('role','tab');
  function gorunum(oyuncu){
    player=oyuncu;
    zeTab.setAttribute('aria-selected',String(!player));
    oyuncuTab.setAttribute('aria-selected',String(player));
    aile.hidden=player;
    renderOdk(sheet,{current:odk,engine:yerlesimMotoru,player,bagAc:id=>kisiAc(kisiler.get(id))});
  }
  const kopyala=dugme('Kopyala',async()=>{
    const metin=odkMetni(sheet);
    try{await navigator.clipboard.writeText(metin);durum('Kopyalandı.','basari');}
    catch{const t=eleman('textarea');t.value=metin;document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();durum(ok?'Kopyalandı.':'Kopyalanamadı.',ok?'basari':'hata');}
  },'secondary');
  const indir=dugme('JSON İndir',()=>{
    const payload=player?yerlesimMotoru.oyuncuGorunumu(odk):odk;
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}));
    const a=eleman('a');a.href=url;a.download=(player?'odk-oyuncu-':'odk-ze-')+odk.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  },'secondary');
  tabs.append(zeTab,oyuncuTab);actions.append(kopyala,indir);toolbar.append(tabs,actions);
  kapsayici.append(toolbar,sheet);alan.append(aile,kapsayici);
  gorunum(false);
  bul('workspace').classList.add('yd-inspector-wide');bul('inspector-expand').setAttribute('aria-pressed','true');
}

let sorumluHedef=null;
function sorumluSecAc(yerId,calisan=false){
 sorumluHedef={yerId,kayitId:acikKayit.id,calisan};
 bul('sorumlu-baslik').textContent=calisan?'Çalışan Ekle':'Kişi Seç';bul('sorumlu-kaydet').textContent=calisan?'Çalışan Ata':'Sorumlu Ata';bul('sorumlu-etiket').textContent=calisan?'Çalışan':'Mekan sorumlusu';
 bul('sorumlu-ara').value='';hata('sorumlu');
 sorumluSecenekleri();bul('sorumlu-dialog').showModal();bul('sorumlu-ara').focus();
}
function sorumluSecenekleri(){
 const q=bul('sorumlu-ara').value.trim().toLocaleLowerCase('tr');
 const uygun=[...kisiler.values()].filter(k=>k.yas>=18&&!k.isYeri&&(!k.yonetimTamZamanli||((k.yonetimGorev==='yonetici'?['Yönetim']:['Güvenlik']).includes(veri.yerler.find(y=>y.id===sorumluHedef?.yerId)?.kategori)||veri.yerler.find(y=>y.id===sorumluHedef?.yerId)?.tip==='kale'))&&(!sorumluHedef?.calisan||(k.yas>=18&&!k.calismaYeri))&&(!q||[k.ad,k.meslek?.ad,haneIndex.get(k.haneId)?.ad].some(x=>String(x??'').toLocaleLowerCase('tr').includes(q)))).sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
 const sel=bul('sorumlu-secim');
 sel.replaceChildren(new Option('Kişi seç',''),...uygun.slice(0,100).map(k=>new Option([k.gosterimAdi,k.meslek?.ad,haneIndex.get(k.haneId)?.ad].filter(Boolean).join(' · '),k.id)));
 bul('sorumlu-sonuc').textContent=uygun.length?uygun.length>100?'İlk 100 kişi gösteriliyor. İsim yazarak arayabilirsin.':sayi.format(uygun.length)+' uygun kişi':'Uygun kişi bulunamadı. Yeni kişi oluşturabilirsin.';
 bul('sorumlu-kaydet').disabled=true;
}
async function sorumluKaydet(event){
 event.preventDefault();const hedef=sorumluHedef,kisiId=bul('sorumlu-secim').value;if(!hedef||!kisiId)return;
 const save=bul('sorumlu-kaydet');save.disabled=true;hata('sorumlu');
 try{
  await kaydet(liste=>liste.map(k=>k.id===hedef.kayitId?(hedef.calisan?calisanKaydet(!k.yonetimDefteri?yonetimDefteriKaydet(k,veri.yonetim):k,kisiId,hedef.yerId):mekanSorumlusuAta(!k.yonetimDefteri?yonetimDefteriKaydet(k,veri.yonetim):k,hedef.yerId,kisiId)):k));
  bul('sorumlu-dialog').close();
  if(acikKayit?.id!==hedef.kayitId)return;
  const bolum=aktifBolum;await yerlesimAc(kayitlar.find(k=>k.id===hedef.kayitId));bolumAc(bolum,false);yerAc(hedef.yerId);
  durum(hedef.calisan?'Çalışan atandı.':'Mekan sorumlusu atandı.','basari');
 }catch(err){hata('sorumlu',err.message||'Sorumlu atanamadı.')}
 finally{save.disabled=!bul('sorumlu-secim').value}
}
async function calisanDegistir(kisiId,yerId,meslek,donusYer){
 const id=acikKayit.id,bolum=aktifBolum;
 try{await kaydet(rs=>rs.map(k=>k.id===id?calisanKaydet(k,kisiId,yerId,meslek):k));await yerlesimAc(kayitlar.find(k=>k.id===id));bolumAc(bolum,false);if(donusYer)yerAc(donusYer);else kisiAc(kisiler.get(kisiId));durum('Değişiklik kaydedildi.','basari');}
 catch(err){durum(err.message||'Değişiklik kaydedilemedi.','hata');}
}
let elleHedef=null;
let elleKonum=null;
function elleKonumTemizle(){
 elleKonum=null;const b=bul('elle-konum-sec');
 if(b)b.textContent='Konum Seç';
 bul('elle-konum-sil').hidden=true;
}
function elleYerGirdi(e,hedef){return {id:hedef.id,ad:e.ad.value,tip:e.mekanTipi.value,konum:'',tarif:e.tarif.value}}
function haritaHaneTemeliKoru(k){
 if(k.duzenlemeler?.haritaHaneTemeli||!haritaDuzenlemeVar(k.duzenlemeler))return k;
 if(JSON.stringify(k)!==JSON.stringify(acikKayit))throw new Error('Yerleşim başka bir sekmede değişti. Yeniden açıp dene.');
 const temel=elleHaritaTemel(veri.yerler);
 return {...k,duzenlemeler:{...k.duzenlemeler,haritaHaneTemeli:temel.hanePlanTemeli??haritaHanePlani({...veri,kisiler:[...kisiler.values()]})}};
}
function elleHaritaTemel(yerler,kayit=acikKayit){
 return haritaKayitTemeli({...veri,yerler,kisiler:[...kisiler.values()],ayar:{...veri.ayar,...(veri.ekonomiAyar??{}),uretimKaynaklari:yerlesimUretimKaynaklari(veri.ekonomiAyar??veri.ayar)}},kayit);
}
function elleHaritaUygula(temel,kayit,patch=null,bitkiler=null){
 const d=kayit.duzenlemeler??{},bs=d.haritaBinalari??[];
 return haritaDuzenlemeleriUygula(temel,patch?[...bs.filter(x=>x.id!==patch.id),patch]:bs,d.haritaYollari??[],d.haritaSavunma??null,bitkiler??d.haritaBitkileri??[],d.haritaTarimAlanlari??[],d.haritaSuAlanlari??[],d.haritaAraziAlanlari??[],d.haritaEtiketleri??[]);
}
function elleKonumAc(){
 const hedef=elleHedef,e=bul('elle-form').elements;if(!hedef||hedef.tip!=='yer'||!acikKayit)return;
 if(!e.ad.reportValidity())return;
 let temel,h;
 try{
  const k=elleYerKaydet(acikKayit,elleYerGirdi(e,hedef)),y=k.elleYerler.find(v=>v.id===hedef.id);
  temel=elleHaritaTemel([...veri.yerler.filter(v=>v.id!==y.id),y]);h=elleHaritaUygula(temel,k);
 }catch(err){hata('elle',err.message||'Harita hazırlanamadı.');return}
 const dlg=eleman('dialog',null,'yd-konum-dialog');dlg.setAttribute('aria-labelledby','yd-konum-baslik');
 const title=eleman('h2','Konum Seç');title.id='yd-konum-baslik';
 const desc=eleman('p','Binayı yerleştirmek için tıkla. Sol tuşla sürükle, sağ tuş basılıyken fareyi sağa veya sola hareket ettirerek döndür.','yd-muted');
 const status=eleman('p','Yola yakın boş bir konum seç. Yerleşim dışında da yapı oluşturabilirsin.','yd-muted');status.setAttribute('role','status');
 const viewport=eleman('div',null,'yd-konum-viewport'),map=eleman('div',null,'yd-konum-map');
 const controls=eleman('div',null,'yd-map-controls'),footer=eleman('div',null,'yd-dialog-islem');
 let zoom=1,selected=null,preview=h,agaclar=[],gesture=null,frame=0,pending=null;
 const base=temel.binalar.find(b=>b.id===hedef.id),bitkiYamalari=acikKayit.duzenlemeler?.haritaBitkileri??[];
 const apply=dugme('Konumu Onayla',()=>{
  if(!selected)return;elleKonum={patch:selected,agaclar,ad:e.ad.value,tip:e.mekanTipi.value,kayitId:hedef.kayitId};
  bul('elle-konum-sec').textContent='Konumu Değiştir';bul('elle-konum-sil').hidden=false;dlg.close();
 },'yd-birincil');apply.disabled=true;
 function draw(ghost=null){
  const model=ghost?{...preview,binalar:preview.binalar.map(b=>b.id===hedef.id?ghost:b),baglantilar:preview.baglantilar.filter(e=>e.bina!==hedef.id),iskeleler:(preview.iskeleler??[]).filter(e=>e.bina!==hedef.id)}:preview;
  const w=Math.min(viewport.clientWidth,viewport.clientHeight*temel.W/temel.H)*zoom;map.style.width=w+'px';map.style.marginInline=w<=viewport.clientWidth?'auto':'0';map.innerHTML=haritaSVG(model,{renkler:acikKayit.duzenlemeler?.haritaRenkleri,secili:selected?hedef.id:null,etiketler:false,ozelEtiketler:false,gizliTaslak:selected?null:hedef.id});
  const b=selected?model.binalar.find(b=>b.id===hedef.id):null;
  if(b){const el=Array.from(map.querySelectorAll('[data-bina]')).find(el=>el.dataset.bina===hedef.id);if(el){el.style.cursor=gesture?(gesture.rotate?'ew-resize':'grabbing'):'grab';el.style.touchAction='none';if(ghost)el.style.opacity='.65';}}
  if(ghost){const ns='http://www.w3.org/2000/svg',outline=document.createElementNS(ns,'polygon');outline.setAttribute('points',ghost.pts.map(p=>p.join(',')).join(' '));outline.setAttribute('fill','#ab3c42');outline.setAttribute('fill-opacity','.18');outline.setAttribute('stroke','#a52c35');outline.setAttribute('stroke-width','2');outline.setAttribute('pointer-events','none');map.querySelector('svg').append(outline);}
  if(b){const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g'),p=document.createElementNS(ns,'path');g.setAttribute('transform','translate('+b.cx+' '+b.cy+')');g.setAttribute('data-konum-pini','true');g.setAttribute('pointer-events','none');p.setAttribute('d','M0 0C-3 -5 -10 -10 -10 -17A10 10 0 0 1 10 -17C10 -10 3 -5 0 0Z');p.setAttribute('fill','#8a2d38');p.setAttribute('stroke','#fff');p.setAttribute('stroke-width','1.6');const dot=document.createElementNS(ns,'circle');dot.setAttribute('cy','-17');dot.setAttribute('r','3.3');dot.setAttribute('fill','#fff');g.append(p,dot);map.querySelector('svg').append(g)}
 }
 function choose(p,aci=null,dragging=false){
  const fail=msg=>{status.textContent=msg+(selected?' Önceki geçerli konum korunuyor.':'');status.classList.add('yd-map-edit-error');
   if(dragging&&base&&selected){draw(haritaBinaDonusumu(base,{nokta:p,da:(aci??base.aci)-base.aci}));apply.disabled=true;}return false};
  const r=haritaYerKonumuSec(h,temel,hedef.id,p,{aci,agacTemizle:true});
  if(r.hata)return fail(r.hata);
  const trees=r.agaclar??[],edits=haritaAgacTemizlemeYamalari(bitkiYamalari,trees);
  if(edits.length>BITKI_YAMA_SINIRI)return fail('Bitki düzenleme sınırı aşıldı.');
  const candidate=elleHaritaUygula(temel,acikKayit,r.duzenleme,edits),old=new Set(h.duzenlemeUyarilari.map(x=>x.id)),err=candidate.duzenlemeUyarilari.find(x=>x.id===hedef.id||!old.has(x.id)),b=candidate.binalar.find(x=>x.id===hedef.id);
  if(err||!b||Math.hypot(b.cx-p[0],b.cy-p[1])>.01)return fail(err?.hata??'Bu konum uygulanamadı.');
  selected=r.duzenleme;agaclar=trees;preview=candidate;apply.disabled=false;
  status.textContent='Konum seçildi.'+(trees.length?' Kaydettiğinde '+trees.length+' ağaç kaldırılacak.':'')+' Onayladığında bu nokta kullanılacak.';status.classList.remove('yd-map-edit-error');draw();return true;
 }
 function point(ev){const r=map.querySelector('svg').getBoundingClientRect();return [(ev.clientX-r.left)*temel.W/r.width,(ev.clientY-r.top)*temel.H/r.height]}
 function dragStep(ev){
  if(!gesture)return;const g=gesture,q=point(ev),delta=ev.clientX-g.x;
  if(!g.moved&&Math.hypot(delta,ev.clientY-g.y)<3)return;
  g.moved=true;const p=g.rotate?g.center:[g.center[0]+q[0]-g.p[0],g.center[1]+q[1]-g.p[1]],a=g.rotate?g.aci+delta*Math.PI/180:g.aci;
  g.valid=choose(p,a,true);
 }
 map.addEventListener('contextmenu',ev=>ev.preventDefault());
 map.addEventListener('pointerdown',ev=>{
  if(gesture||![0,1,2].includes(ev.button))return;
  const p=point(ev),b=selected&&preview.binalar.find(b=>b.id===hedef.id),hit=b&&haritaBinaBul(preview,...p)?.id===hedef.id;
  if(ev.button===2&&!hit)return;
  gesture={id:ev.pointerId,button:ev.button,hit:ev.button!==1&&hit,rotate:ev.button===2,l:viewport.scrollLeft,t:viewport.scrollTop,p,x:ev.clientX,y:ev.clientY,center:b?[b.cx,b.cy]:p,aci:b?.aci??base?.aci,moved:false,valid:true,initial:{selected,agaclar,preview}};
  map.setPointerCapture(ev.pointerId);if(hit||ev.button===1)ev.preventDefault();
 });
 map.addEventListener('pointermove',ev=>{
  if(!gesture||gesture.id!==ev.pointerId)return;
  if(!gesture.hit){const dx=ev.clientX-gesture.x,dy=ev.clientY-gesture.y;if(Math.hypot(dx,dy)>5||gesture.moved){gesture.moved=true;viewport.scrollLeft=gesture.l-dx;viewport.scrollTop=gesture.t-dy;ev.preventDefault();}return;}
  pending={clientX:ev.clientX,clientY:ev.clientY};
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;const data=pending;pending=null;if(data)dragStep(data)});
 });
 function finish(ev,cancel=false){
  if(!gesture||gesture.id!==ev.pointerId)return;
  if(frame){cancelAnimationFrame(frame);frame=0;}pending=null;
  const g=gesture;
  if(cancel){({selected,agaclar,preview}=g.initial);status.textContent=selected?'Önceki konum korunuyor.':'Yola yakın boş bir konum seç.';status.classList.remove('yd-map-edit-error');}
  else if(g.hit){dragStep(ev);}
  else if(g.button===0&&!g.moved&&Math.hypot(ev.clientX-g.x,ev.clientY-g.y)<5)choose(point(ev));
  gesture=null;if(map.hasPointerCapture(ev.pointerId))map.releasePointerCapture(ev.pointerId);apply.disabled=!selected;draw();
 }
 map.addEventListener('pointerup',ev=>finish(ev));
 map.addEventListener('pointercancel',ev=>finish(ev,true));
 map.addEventListener('lostpointercapture',ev=>finish(ev,true));
 const zoomAyari=n=>{zoom=Math.min(5,Math.max(1,n));draw()};
 haritaTekerlekBagla(viewport,map,f=>zoomAyari(zoom*f),()=>!!gesture);
 controls.append(dugme('−',()=>zoomAyari(zoom/1.4)),dugme('+',()=>zoomAyari(zoom*1.4)),dugme('Sığdır',()=>zoomAyari(1)));
 const cancel=dugme('Vazgeç',()=>dlg.close());footer.append(cancel,apply);viewport.append(map);dlg.append(title,desc,controls,viewport,status,footer);arac.append(dlg);
 dlg.addEventListener('close',()=>{if(frame)cancelAnimationFrame(frame);gesture=null;dlg.remove();bul('elle-konum-sec').focus()},{once:true});
 dlg.showModal();draw();
 if(elleKonum?.patch){const b=temel.binalar.find(b=>b.id===hedef.id);if(b)choose(elleKonum.patch.nokta??[b.cx+elleKonum.patch.dx,b.cy+elleKonum.patch.dy],b.aci+elleKonum.patch.da)}
}
function elleFormAc(tip,mevcut=null,haneId='',yerId=''){
 if(!acikKayit)return;
 const f=bul('elle-form'),kisi=tip==='kisi',yer=tip==='yer',e=f.elements;
 elleHedef={tip,id:mevcut?.id??crypto.randomUUID(),kayitId:acikKayit.id,bolum:aktifBolum};
 f.reset();elleKonumTemizle();bul('elle-baslik').textContent=yer?'Yer Oluştur':(kisi?'Kişi':'Hane')+(mevcut?' Düzenle':' Ekle');
 bul('elle-kisi').hidden=!kisi;bul('elle-kisi').disabled=!kisi;bul('elle-hane').hidden=kisi||yer;bul('elle-hane').disabled=kisi||yer;bul('elle-yer').hidden=!yer;bul('elle-yer').disabled=!yer;
 e.ad.value=mevcut?.ad??'';
 if(kisi){
  e.turId.replaceChildren(...sakinTurleri.map(t=>new Option(t.ad,t.id)));
  e.haneId.replaceChildren(new Option('Bağımsız (hane yok)',''),...veri.haneler.map(h=>new Option(h.ad,h.id)));
  e.yerId.replaceChildren(new Option('Sorumlu değil',''),...veri.yerler.filter(y=>y.tip!=='ev'&&(!y.kisiId||y.kisiId===mevcut?.id)).map(y=>new Option(y.ad,y.id)));
  e.turId.value=mevcut?.turId??'insan';e.cinsiyet.value=mevcut?.cinsiyet??'Erkek';e.yas.value=mevcut?.yas??'';e.meslek.value=mevcut?.meslek?.ad??(veri.yerler.find(y=>y.id===yerId)?.tip==='macera-loncasi'?'Lonca Müdürü':'');
  e.haneId.value=mevcut?.haneId??haneId;e.yerId.value=mevcut?.yerId??yerId; e.meslek.disabled=!!mevcut?.yonetimTamZamanli;e.yerId.disabled=!!mevcut?.yonetimTamZamanli;
  elleYasSiniri();
 }else if(yer){
  e.mekanTipi.replaceChildren(...elleMekanTipleri.map(t=>new Option(t.ad,t.id)));e.mekanTipi.value='diger';
  e.mekanTipi.onchange=elleKonumTemizle;
 }else e.aile.checked=mevcut?.aile??true;
 hata('elle');bul('elle-dialog').showModal();e.ad.focus();
}
function elleYasSiniri(){
 const e=bul('elle-form').elements;e.yas.max=sakinTurleri.find(t=>t.id===e.turId.value)?.max??80;
 const b=bul('elle-meslek-zar'),yas=e.yas.value;
 b.disabled=e.meslek.disabled||yas!==''&&(!Number.isInteger(Number(yas))||Number(yas)<18||Number(yas)>Number(e.yas.max));
 b.title=e.meslek.disabled?'Tam zamanlı görev nedeniyle meslek değiştirilemez.':b.disabled?'Meslek için 18 yaş ve üzeri, türe uygun bir yaş seç.':'Rastgele meslek seç';
}
function elleYasZari(){
 const e=bul('elle-form').elements;
 e.yas.value=elleRastgeleYas(e.turId.value,!!(e.meslek.value.trim()||e.yerId.value||e.meslek.disabled));
 elleYasSiniri();hata('elle');
}
function elleMeslekZari(){
 const e=bul('elle-form').elements;if(bul('elle-meslek-zar').disabled)return;
 try{e.meslek.value=elleRastgeleMeslek(veri,yerlesimMotoru,{turId:e.turId.value,cinsiyet:e.cinsiyet.value,yas:e.yas.value,yerId:e.yerId.value,onceki:e.meslek.value});hata('elle');}
 catch(err){hata('elle',err.message||'Meslek seçilemedi.');}
}
function elleYerKonumuylaKaydet(k,girdi){
 const secim=elleKonum,yeni=elleYerKaydet(k,{...girdi,konum:girdi.konum|| (secim?'Haritada seçilen konum.':'')});
 if(!secim)return yeni;
 if(JSON.stringify(k)!==JSON.stringify(acikKayit))throw new Error('Yerleşim başka bir sekmede değişti. Konumu yeniden seçmek için yerleşimi yeniden aç.');
 if(secim.ad!==girdi.ad||secim.tip!==girdi.tip)throw new Error('Yer adı veya türü değişti. Konumu yeniden seç.');
 const y=yeni.elleYerler.find(v=>v.id===girdi.id),temel=elleHaritaTemel([...veri.yerler.filter(v=>v.id!==y.id),y]),bitkiler=haritaAgacTemizlemeYamalari(yeni.duzenlemeler?.haritaBitkileri??[],secim.agaclar??[]),h=elleHaritaUygula(temel,yeni,secim.patch,bitkiler);
 const b=h.binalar.find(v=>v.id===y.id),base=temel.binalar.find(v=>v.id===y.id);
 const once=elleHaritaUygula(elleHaritaTemel(veri.yerler),k),old=new Set(once.duzenlemeUyarilari.map(v=>v.id));
 if(h.duzenlemeUyarilari.some(v=>!old.has(v.id)))throw new Error('Bu yer eklenirse mevcut harita düzenlemelerinden biri uygulanamayacak. Yerleşimin harita düzenlemelerini kontrol et.');
 if(!b||!base||h.duzenlemeUyarilari.some(v=>v.id===y.id)||Math.hypot(b.cx-secim.patch.nokta[0],b.cy-secim.patch.nokta[1])>.01)throw new Error('Seçilen konum artık uygun değil. Yeniden konum seç.');
 const rs=yeni.duzenlemeler?.haritaBinalari??[];
 return haritaBitkiDuzenlemeleriKaydet(haritaBinaDuzenlemeleriKaydet(yeni,[...rs.filter(v=>v.id!==y.id),secim.patch]),bitkiler);
}
async function elleFormKaydet(event){
 event.preventDefault();const hedef=elleHedef;if(!hedef)return;
 const f=event.currentTarget,e=f.elements,save=bul('elle-kaydet');save.disabled=true;hata('elle');
 try{
  const girdi={id:hedef.id,ad:e.ad.value,aile:e.aile.checked,yas:e.yas.value,turId:e.turId.value,cinsiyet:e.cinsiyet.value,meslek:e.meslek.value,haneId:e.haneId.value,yerId:e.yerId.value,tip:e.mekanTipi.value,konum:'',tarif:e.tarif.value};
  await kaydet(liste=>liste.map(raw=>{const k=raw.id===hedef.kayitId&&hedef.tip==='hane'?haritaHaneTemeliKoru(raw):raw;return k.id===hedef.kayitId?(hedef.tip==='yer'?elleYerKonumuylaKaydet(k,girdi):elleHaneKisiKaydet((kisiler.get(hedef.id)?.yonetimTamZamanli||hedef.tip==='kisi'&&girdi.yerId&&veri.yonetim.gorevler.some(g=>yonetimTamZamanli(veri.yonetim,g.rol)))&&!k.yonetimDefteri?yonetimDefteriKaydet(k,veri.yonetim):k,hedef.tip,girdi)):k}));
  bul('elle-dialog').close();
  if(acikKayit?.id!==hedef.kayitId)return;
  await yerlesimAc(kayitlar.find(k=>k.id===hedef.kayitId));
  bolumAc(hedef.bolum,false);
  if(hedef.tip==='hane'&&haneIndex.has(hedef.id))haneAc(haneIndex.get(hedef.id));
  if(hedef.tip==='kisi'&&kisiler.has(hedef.id))kisiAc(kisiler.get(hedef.id));
  if(hedef.tip==='yer')yerAc(hedef.id);
  durum('Kayıt kaydedildi.','basari');
 }catch(err){hata('elle',err.message||'Kayıt kaydedilemedi.')}
 finally{save.disabled=false}
}

let turOranlari=varsayilanTurDagilimi();
const turKontrolleri=new Map();
function turGrafik(miktarlar,toplam){
 const grafik=eleman('div',null,'yd-tur-grafik');grafik.setAttribute('role','img');
 grafik.setAttribute('aria-label',sakinTurleri.filter(t=>miktarlar[t.id]>0).map(t=>t.ad+' %'+(miktarlar[t.id]*100/toplam).toLocaleString('tr-TR',{maximumFractionDigits:2})).join(', '));
 for(const t of sakinTurleri){if(!miktarlar[t.id])continue;const parca=eleman('span');parca.style.background=t.renk;parca.style.flexGrow=miktarlar[t.id];parca.title=t.ad+' · %'+(miktarlar[t.id]*100/toplam).toLocaleString('tr-TR',{maximumFractionDigits:2});grafik.append(parca)}
 return grafik;
}
function turOzetGrafik(){
 const miktarlar=gercekTurSayilari(kisiler.values()),toplam=kisiler.size;
 if(!toplam)return eleman('p','Tür dağılımı, eklediğin kişilere göre oluşacak.','yd-muted');
 const alan=eleman('div',null,'yd-tur-ozet');alan.append(turGrafik(miktarlar,toplam));
 const liste=eleman('div',null,'yd-tur-legend');
 for(const t of sakinTurleri.filter(t=>miktarlar[t.id]).sort((a,b)=>miktarlar[b.id]-miktarlar[a.id])){
  const btn=dugme('',()=>{filtreler.tur=t.id;filtreler.kisiler='';filtreler.meslek='';filtreler.yas='';filtreler.hane='';sayfalar.kisiler=0;bolumAc('kisiler')},'yd-tur-legend-item');
  const renk=eleman('span',null,'yd-tur-renk');renk.style.background=t.renk;
  btn.append(renk,eleman('span',t.ad),eleman('strong','%'+(miktarlar[t.id]*100/toplam).toLocaleString('tr-TR',{maximumFractionDigits:2})),eleman('span',sayi.format(miktarlar[t.id])+' kişi','yd-muted'));liste.append(btn);
 }
 alan.append(liste);return alan;
}
function turDagiliminiGoster(){
 const n=form.elements.nufus.valueAsNumber;
 if(!Number.isSafeInteger(n)||n<0)return;
 const adet=turSayilari(n,turOranlari);
 for(const t of sakinTurleri){
  const {slider,yuzde,metin}=turKontrolleri.get(t.id);
  slider.value=turOranlari[t.id];slider.style.setProperty('--yd-oran',turOranlari[t.id]+'%');
  slider.setAttribute('aria-valuetext','%'+turOranlari[t.id]);yuzde.value=turOranlari[t.id];metin.textContent=sayi.format(adet[t.id])+' kişi';
 }
 bul('tur-grafik').replaceChildren(turGrafik(turOranlari,100));
 bul('tur-toplam').textContent='%100 · '+sayi.format(n)+' kişi';
}
function turDagiliminiKur(){
 const liste=bul('tur-kontroller');
 for(const t of sakinTurleri){
  const row=eleman('div',null,'yd-tur-satir'),label=eleman('label',null,'yd-tur-ad');label.htmlFor='yd-tur-slider-'+t.id;
  const renk=eleman('span',null,'yd-tur-renk');renk.style.background=t.renk;label.append(renk,eleman('span',t.ad));
  const slider=eleman('input');slider.type='range';slider.min=0;slider.max=100;slider.step=1;slider.id=label.htmlFor;slider.style.setProperty('--yd-tur-renk',t.renk);
  const yuzde=eleman('input');yuzde.type='number';yuzde.min=0;yuzde.max=100;yuzde.step=1;yuzde.setAttribute('aria-label',t.ad+' yüzdesi');
  const kutu=eleman('div',null,'yd-tur-yuzde');kutu.append(yuzde,eleman('span','%'));
  const metin=eleman('span',null,'yd-tur-adet');
  const degistir=v=>{turOranlari=turOraniDegistir(turOranlari,t.id,v);turDagiliminiGoster()};
  slider.addEventListener('input',()=>degistir(slider.value));yuzde.addEventListener('change',()=>degistir(yuzde.value));yuzde.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();degistir(yuzde.value)}});
  row.append(label,metin,slider,kutu);liste.append(row);turKontrolleri.set(t.id,{slider,yuzde,metin});
 }
 for(const [id,get] of [['tur-insan',varsayilanTurDagilimi],['tur-esit',()=>Object.fromEntries(sakinTurleri.map(t=>[t.id,10]))],['tur-karisik',()=>({insan:60,elf:10,cuce:10,bucukluk:5,gnom:5,asimar:2,ejderdogan:2,golyat:2,ork:2,tifling:2})]]){
  bul(id).addEventListener('click',()=>{turOranlari=get();turDagiliminiGoster()});
 }
 turDagiliminiGoster();
}

function seciliAraziler(){return [...form.querySelectorAll('[name="arazi"]:checked')].map(e=>e.value);}
let yogunlukElle=false;
function seciliOzellikler(){
 return [...form.querySelectorAll('[name=ozellik]:checked:not(:disabled)')].map(e=>e.value);
}
function ozellikleriKur(){
 const fantastik=['buyu','lanet','harabe','kutsal','macera'];
 for(const [id,[ad,aciklama]] of Object.entries(yerlesimOzellikleri)){
  const label=eleman('label',null,'yd-geo-option'),input=eleman('input'),span=eleman('span',ad);
  input.type='checkbox';input.name='ozellik';input.value=id;input.setAttribute('aria-label',ad);
  label.title=aciklama+'.';span.append(eleman('small'));label.append(input,span);
  bul(fantastik.includes(id)?'fantastik':'ozellikler').append(label);
  input.addEventListener('change',()=>{
   if(input.checked&&['yeni','antik'].includes(id)){
    const diger=form.querySelector('[name=ozellik][value='+(id==='yeni'?'antik':'yeni')+']');
    diger.checked=false;
   }
   ekonomiGuncelle();
  });
 }
 form.elements.ticaretYogunlugu.addEventListener('change',()=>{yogunlukElle=true});
}
function ozellikleriGuncelle(araziler){
 const oneriler=ozellikOnerileri(araziler,form.elements.nufus.valueAsNumber);
 for(const e of form.querySelectorAll('[name=ozellik]')){
  const not=e.closest('label').querySelector('small');
  e.disabled=e.value==='liman'&&!oneriler.includes('liman');
  if(e.disabled)e.checked=false;
  not.textContent=e.disabled?'Deniz kıyısı veya ada gerekir':oneriler.includes(e.value)?'Önerilen':'';
  not.hidden=!not.textContent;
 }
}
let gecimElle={};
function ekonomiGuncelle(){
 const iklim=form.elements.iklim.value,araziler=seciliAraziler();
 ozellikleriGuncelle(araziler);
 const etki=ozellikEkonomisi(seciliOzellikler());
 const onerilen=new Set([...gecimOnerileri(iklim,araziler),...etki.kaynaklar]);
 const secili=new Set([...onerilen].filter(k=>gecimElle[k]!==false));
 for(const [k,v] of Object.entries(gecimElle))if(v)secili.add(k);
 if(!yogunlukElle)form.elements.ticaretYogunlugu.value=etki.yogunluk;
 bul('ekonomi-cografya').textContent=[iklimTurleri[iklim]?.ad,...cografyaEtiketleri({araziler}).araziler].filter(Boolean).join(' · ');
 for(const e of form.querySelectorAll('[name=gecim]')){e.checked=secili.has(e.value);e.closest('label').querySelector('small').hidden=!onerilen.has(e.value)}
}
function ekonomiKur(){
 const grid=bul('ekonomi-secenekler');
 for(const [id,ad] of Object.entries(gecimKaynaklari)){
  const label=eleman('label',null,'yd-geo-option');const input=eleman('input');input.type='checkbox';input.name='gecim';input.value=id;input.setAttribute('aria-label',ad);
  const metin=eleman('span',ad),etiket=eleman('small','Önerilen');etiket.hidden=true;metin.append(etiket);label.append(input,metin);grid.append(label);
  input.addEventListener('change',()=>{gecimElle[id]=input.checked;ekonomiGuncelle()});
 }
 bul('ekonomi-varsayilan').addEventListener('click',()=>{gecimElle={};yogunlukElle=false;ekonomiGuncelle()});
}
function araziVarsayilanlariniUygula(){
 const oneriler=new Set(araziOnerileri(form.elements.iklim.value));
 for(const e of form.querySelectorAll('[name="arazi"]'))e.checked=oneriler.has(e.value);
 cografyaGuncelle();
}
function cografyaGuncelle(){
 const iklim=iklimTurleri[form.elements.iklim.value];
 bul('iklim-aciklama').textContent=iklim ? iklim.tanitim+' Örnek: '+iklim.ornek+'.' : '';
 const ilk=form.querySelector('[name="arazi"]');
 ilk.setCustomValidity(seciliAraziler().length?'':'En az bir arazi türü seç.');
 ekonomiGuncelle();
}
let sonZarAdi='',sonZarSecimi='';
function adZariAyari(){
 const f=form.elements;
 return {havuz:f.havuz.value,mimariTuru:mimariTuru(f.mimariTuru.value),tur:f.tur.value,tohum:crypto.randomUUID()};
}
function adZariSecim(ayar){return yerlesimAdKulturu(ayar)+'|'+ayar.tur}
function formOzetiGuncelle(){
 const f=form.elements;
 bul('form-summary').textContent=[f.ad.value.trim()||'Rastgele isim',turler[f.tur.value].ad,sayi.format(f.nufus.valueAsNumber)+' kişi',iklimTurleri[f.iklim.value].ad,...cografyaEtiketleri({araziler:seciliAraziler()}).araziler].join(' · ');
}
function yerlesimAdZari(ayar=adZariAyari()){
 const alan=form.elements.ad;
 sonZarAdi=yerlesimKulturAdiUret(ayar,alan.value.trim());
 sonZarSecimi=adZariSecim(ayar);
 alan.value=sonZarAdi;
 if(adim===2)formOzetiGuncelle();
}
function adZariSecimiGuncelle(){
 const ayar=adZariAyari();
 // Elle yazılmış isimler değişmez; yalnızca zarla verilmiş ad güncellenir.
 if(sonZarAdi&&form.elements.ad.value===sonZarAdi&&sonZarSecimi!==adZariSecim(ayar))yerlesimAdZari(ayar);
 if(adim===2)formOzetiGuncelle();
}
function formAyarlari() {
  const f = form.elements;
  return {
    ad: f.ad.value.trim(), tur: f.tur.value, mimariTuru:mimariTuru(f.mimariTuru.value), nufus: f.nufus.valueAsNumber,
    ...cografyaAyarlari(f.iklim.value,seciliAraziler()), havuz: f.havuz.value, ekonomi: f.ekonomi.value,
    ...ekonomiAyarlari([...form.querySelectorAll('[name=gecim]:checked')].map(e=>e.value),f.ticaretYogunlugu.value), sur: f.sur.checked, ozellikler:seciliOzellikler(),
    mekanSurumu:1, altyapiSurumu:1, balikciKulubesiSurumu:1, dinMekanSurumu:1, maceraLoncasiSurumu:1, yerUretme:f.odkModu.value!=='elle', ozetSurumu:1, turDagilimi:{...turOranlari}, odkModu: f.odkModu.value, soyadiModu: f.soyadiModu.value, tohum: crypto.randomUUID()
  };
}

function adimAc(n){
 adim=n;for(const e of form.querySelectorAll('[data-step]'))e.hidden=Number(e.dataset.step)!==n;
 for(const e of form.querySelectorAll('[data-step-label]')){if(Number(e.dataset.stepLabel)===n)e.setAttribute('aria-current','step');else e.removeAttribute('aria-current')}
 bul('step-back').hidden=n===0;bul('step-next').hidden=n===4;bul('uret').hidden=n!==4;
 if(n===3)ekonomiGuncelle();
 if(n===4){const elle=form.elements.odkModu.value==='elle';bul('tur-elle-not').hidden=!elle;bul('tur-otomatik').hidden=elle;if(!elle)turDagiliminiGoster()}
 if(n===1)ozellikleriGuncelle(seciliAraziler());
 if(n===2)formOzetiGuncelle();
}
function adimGecerli(n=adim){
 const alan=form.querySelector('[data-step="'+n+'"]');
 for(const e of alan.querySelectorAll('input,select'))if(!e.checkValidity()){if(adim!==n)adimAc(n);e.reportValidity();return false}
 return true;
}
function adimaGit(n){
 if(n>adim)for(let i=0;i<n;i++)if(!adimGecerli(i))return;
 adimAc(n);
}
function isimKulturleriniDoldur(){
 const sec=form.elements.havuz;
 for(const grup of isimKulturleri){
  const opt=document.createElement('optgroup');opt.label=grup.ad;
  for(const k of grup.secenekler)opt.append(new Option(k.ad,k.anahtar));
  sec.append(opt);
 }
 const not=bul('kultur-aciklama');
 const guncelle=()=>{
  const k=sec.value;
  not.textContent=k==='karisik'?'İnsan dışındaki türler kendi isim kültürlerini kullanır. İnsan haneleri için ayrı kültürler seçilir.':k==='ortacag/turki-karisik'?'Her hane için ayrı bir Türki topluluğu seçilir.':['ortacag/turki/kirgiz','ortacag/turki/pecenek'].includes(k)?'Kadın adı eksikse diğer Türki havuzlarından tamamlanır.':'';
  not.hidden=!not.textContent;
 };
 sec.addEventListener('change',guncelle);form.addEventListener('reset',()=>queueMicrotask(guncelle));guncelle();
}
function nufusAyarla(){
 const t=turler[form.elements.tur.value],n=form.elements.nufus;
 n.min=t.min;n.max=t.max;n.value=t.nufus;
 bul('nufus-araligi').textContent=form.elements.tur.value==='metropol'?'25.001 ve üzeri kişi · Tarayıcıda üretim sınırı: '+sayi.format(t.max):sayi.format(t.min)+'–'+sayi.format(t.max)+' kişi';
 turDagiliminiGoster();
}
let aktarimKayitlari=null;
let aktarimHedef=null;
function dosyaAdi(ad){return (ad??'yerlesimler').trim().replace(/[^\p{L}\p{N} _-]+/gu,'').replace(/\s+/g,'-').slice(0,70)||'yerlesimler'}
let yedekUrl=null;
function yedekTemizle(){
 const link=bul('yedek-indir');
 link.removeAttribute('href');link.hidden=true;
 if(yedekUrl){
  const eski=yedekUrl;
  // Bağlantı tıklanır tıklanmaz pencere kapatılırsa indirmeye süre tanı.
  setTimeout(()=>URL.revokeObjectURL(eski),30000);yedekUrl=null;
 }
 bul('yedek-alternatif').open=false;bul('yedek-alternatif').hidden=true;
 bul('yedek-metin').value='';bul('yedek-durum').hidden=true;
 bul('yedek-bilgi').textContent='';
}
function yedekDurum(metin){
 const el=bul('yedek-durum');el.textContent=metin;el.hidden=false;
}
function yedekHazirla(){
 yedekTemizle();
 try{
  const id=bul('dis-aktar-secim').value||null;
  const yedek=yerlesimYedegiOlustur(depodanOku(),id);
  const ad=id?yedek.kayitlar.find(k=>k.id===id)?.ad:'maceracilar-loncasi-yerlesimler';
  const metin=JSON.stringify(yedek),dosya=new Blob([metin],{type:'application/json'});
  if(dosya.size>5*1024*1024)throw new Error('Yedek 5 MB sınırını aşıyor. Yerleşimleri ayrı ayrı dışa aktar.');
  const isim=dosyaAdi(ad)+'.json',link=bul('yedek-indir');
  bul('yedek-bilgi').textContent=isim+' · '+sayi.format(dosya.size)+' bayt';
  bul('yedek-ad').textContent=isim;bul('yedek-metin').value=metin;
  bul('yedek-alternatif').hidden=false;
  yedekUrl=URL.createObjectURL(dosya);
  link.href=yedekUrl;link.download=isim;link.hidden=false;
 }catch(err){yedekDurum(err.message||'Yedek hazırlanamadı.')}
}
async function yedekKopyala(){
 const alan=bul('yedek-metin'),url=yedekUrl;
 alan.focus();alan.select();
 try{
  await navigator.clipboard.writeText(alan.value);
  if(url===yedekUrl)yedekDurum('JSON metni panoya kopyalandı.');
 }catch{
  if(url===yedekUrl)yedekDurum('Metin seçildi. Kopyalamak için Ctrl+C veya ⌘+C tuşlarına bas.');
 }
}
function disAktarmaAc(tek=false){
 if(!kayitlar.length)return;
 const sec=bul('dis-aktar-secim');
 const k=tek?acikKayit:kayitlar.find(x=>x.id===secili);
 if(tek&&!k)return;
 const secenekler=tek?[]:[new Option('Tüm yerleşimler ve klasörler','')];
 if(k)secenekler.push(new Option(k.ad+(k.tur==='klasor'?' (klasör ve içindekiler)':' (seçili yerleşim)'),k.id));
 sec.replaceChildren(...secenekler);sec.value=k?.id??'';sec.disabled=tek;
 yedekHazirla();bul('dis-aktar-dialog').showModal();
}
function icAktarmaAc(){
 aktarimHedef=klasor;aktarimKayitlari=null;
 const f=bul('ic-aktar-dosya');f.value='';f.click();
}
async function icAktarmaHazirla(){
 const f=bul('ic-aktar-dosya'),dosya=f.files?.[0];if(!dosya)return;
 try{
  if(dosya.size>5*1024*1024)throw new Error('Yedek dosyası 5 MB sınırını aşıyor.');
  aktarimKayitlari=yerlesimYedegiOku(await dosya.text());
  bul('ic-aktar-ozet').textContent=sayi.format(aktarimKayitlari.filter(k=>k.tur==='yerlesim').length)+' yerleşim, '+sayi.format(aktarimKayitlari.filter(k=>k.tur==='klasor').length)+' klasör aktarılacak.';
  bul('ic-aktar-adlar').replaceChildren(...aktarimKayitlari.filter(k=>k.tur==='yerlesim').slice(0,8).map(k=>eleman('li',k.ad)));
  hata('ic-aktar');bul('ic-aktar-dialog').showModal();
 }catch(err){durum(err.message||'Yedek okunamadı.','hata')}
}
async function icAktarmayiKaydet(event){
 event.preventDefault();if(!aktarimKayitlari)return;
 const b=bul('ic-aktar-onay');b.disabled=true;hata('ic-aktar');
 const onceki=new Set(kayitlar.map(k=>k.id));
 try{
  await kaydet(liste=>yerlesimYedeginiEkle(liste,aktarimKayitlari,aktarimHedef));
  const yeni=kayitlar.filter(k=>!onceki.has(k.id));
  aktarimKayitlari=null;bul('ic-aktar-dialog').close();listeyiGoster();
  // Tek yerleşim açılır; çoklu arşiv için listeye dönülür.
  if(yeni.length===1&&yeni[0].tur==='yerlesim')await yerlesimAc(yeni[0]);else klasorAc(aktarimHedef);
  durum('Yerleşim yedeği içe aktarıldı.','basari');
 }catch(err){hata('ic-aktar','Yedek kaydedilemedi. Tarayıcı depolama alanını kontrol et.')}
 finally{b.disabled=false}
}

function olaylariBagla() {
  isimKulturleriniDoldur();turDagiliminiKur();
  bul('ic-aktar').addEventListener('click',icAktarmaAc);bul('side-ic-aktar').addEventListener('click',icAktarmaAc);
  bul('ic-aktar-dosya').addEventListener('change',icAktarmaHazirla);
  bul('ic-aktar-form').addEventListener('submit',icAktarmayiKaydet);
  bul('dis-aktar').addEventListener('click',()=>disAktarmaAc());
  bul('side-dis-aktar').addEventListener('click',()=>disAktarmaAc(true));
  bul('dis-aktar-secim').addEventListener('change',yedekHazirla);
  bul('dis-aktar-dialog').addEventListener('close',()=>{if(!bul('dis-aktar-dialog').open)yedekTemizle()});
  bul('yedek-kopyala').addEventListener('click',yedekKopyala);
  bul('yedek-indir').addEventListener('click',()=>yedekDurum('İndirme isteği tarayıcıya gönderildi. Dosya görünmüyorsa “İndirme başlamadı mı?” bölümünü aç.'));
  const elleAyar=()=>{form.querySelector('.yd-soyadi-ayarlar').disabled=form.elements.odkModu.value==='elle'};
  for(const el of form.querySelectorAll('[name=odkModu]'))el.addEventListener('change',elleAyar);
  form.addEventListener('reset',()=>queueMicrotask(elleAyar));
  bul('elle-form').addEventListener('submit',elleFormKaydet);
  bul('elle-konum-sec').addEventListener('click',elleKonumAc);bul('elle-konum-sil').addEventListener('click',elleKonumTemizle);bul('elle-form').elements.ad.addEventListener('input',()=>{if(elleKonum)elleKonumTemizle()});
  bul('toplu-sil-form').addEventListener('submit',topluSilKaydet);
  bul('toplu-sil-kisiler').addEventListener('change',e=>{bul('toplu-sil-kisi-uyari').hidden=!e.target.checked});
  bul('sorumlu-form').addEventListener('submit',sorumluKaydet);
  bul('sorumlu-ara').addEventListener('input',sorumluSecenekleri);
  bul('sorumlu-secim').addEventListener('change',()=>{bul('sorumlu-kaydet').disabled=!bul('sorumlu-secim').value});
  bul('elle-form').elements.turId.addEventListener('change',elleYasSiniri);
  bul('elle-form').elements.yas.addEventListener('input',elleYasSiniri);
  for(const [id,fn] of [['elle-yas-zar',elleYasZari],['elle-meslek-zar',elleMeslekZari]]){const b=bul(id);b.append(simge('dice'));b.addEventListener('click',fn);}
  for(const e of form.querySelectorAll('[name=iklim]'))e.addEventListener('change',araziVarsayilanlariniUygula);
  for(const e of form.querySelectorAll('[name=arazi]'))e.addEventListener('change',cografyaGuncelle);
  bul('arazi-varsayilan').addEventListener('click',araziVarsayilanlariniUygula);
  ozellikleriKur();ekonomiKur();araziVarsayilanlariniUygula();
  window.addEventListener('resize',()=>kisiListeYenile?.());
  for(const e of arac.querySelectorAll('[data-icon]'))ikonlu(e,e.dataset.icon);
  bul('ad-duzenle').addEventListener('click',()=>duzenlemeAc('ad'));
  bul('duzenle-form').addEventListener('submit',duzenlemeyiKaydet);
  bul('olay-form').addEventListener('submit',e=>olayDegisikligi(e));
  bul('olay-kisi-ara').addEventListener('input',olayKisileriniGoster);
  bul('olay-kisi-ara').addEventListener('keydown',e=>{if(e.key==='Enter')e.preventDefault()});
  bul('olay-sil-form').addEventListener('submit',e=>olayDegisikligi(e,true));
  bul('ilk-yeni').addEventListener('click',()=>bul('yeni').click());
  bul('kayit-ara').addEventListener('input',listeyiGoster);
  for(const [id,mod] of [['kart-gorunum','kart'],['tablo-gorunum','liste']])bul(id).addEventListener('click',()=>{listeModu=mod;listeyiGoster()});
  bul('inspector-close').addEventListener('click',inspectorKapat);
  bul('inspector-expand').addEventListener('click',()=>{const on=bul('workspace').classList.toggle('yd-inspector-wide');bul('inspector-expand').setAttribute('aria-pressed',String(on))});
  bul('tam-ekran').addEventListener('click',()=>tamEkran(!arac.classList.contains('yd-full')));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!arac.querySelector('dialog[open]')){if(arac.classList.contains('yd-full'))tamEkran(false);else inspectorKapat()}});
  for(const button of form.querySelectorAll('button[data-step-label]'))button.addEventListener('click',()=>adimaGit(Number(button.dataset.stepLabel)));
  bul('step-next').addEventListener('click',()=>adimaGit(adim+1));
  bul('step-back').addEventListener('click',()=>adimaGit(adim-1));
  arac.querySelectorAll('[data-kapat]').forEach(e => e.addEventListener('click', () => e.closest('dialog').close()));
  bul('yeni').addEventListener('click', () => {
    form.reset();sonZarAdi=sonZarSecimi='';gecimElle={};yogunlukElle=false;araziVarsayilanlariniUygula();turOranlari=varsayilanTurDagilimi();nufusAyarla();adimAc(0);
    form.querySelector('details').open = false;
    hata('uret');
    bul('uret-dialog').showModal();
  });
  for(const el of form.querySelectorAll('[name=tur]'))el.addEventListener('change',nufusAyarla);
  const adZar=bul('yerlesim-ad-zar');adZar.append(simge('dice'));adZar.addEventListener('click',()=>yerlesimAdZari());
  form.elements.ad.addEventListener('input',()=>{sonZarAdi='';sonZarSecimi=''});
  for(const el of form.querySelectorAll('[name=mimariTuru],[name=tur],[name=havuz]'))el.addEventListener('change',adZariSecimiGuncelle);
  form.addEventListener('submit', async olay => {
    olay.preventDefault();
    hata('uret');
    if(adim<4){adimaGit(adim+1);return}
    if(!nufusGecerli(form.elements.tur.value,form.elements.nufus.valueAsNumber)||!form.elements.nufus.checkValidity()){adimAc(0);form.elements.nufus.reportValidity();return}
    if(!adimGecerli(1)||!adimGecerli(3)||!adimGecerli(4))return;
    const ayar = formAyarlari();
    if(!ayar.ad)ayar.ad=yerlesimKulturAdiUret(ayar);
    ayar.uretimKaynaklari=uretimKaynaklariOlustur(ayar);
    ayar.ticaretKayitlari=ticaretKayitlariOlustur(ayar);
    ayar.ekonomiEntegrasyonSurumu=1;
    ayar.ekonomiOzetSurumu=1;
    const yeni = { id: crypto.randomUUID(), tur: 'yerlesim', ad: yerlesimAdiOlustur(ayar), ayar, klasor };
    bul('uret').disabled = true;
    try {
      await kaydet(liste => [...liste, { ...yeni, klasor: klasorVar(yeni.klasor, liste) ? yeni.klasor : null }]);
      bul('uret-dialog').close();
      listeyiGoster();
      await yerlesimAc(kayitlar.find(k => k.id === yeni.id));
      if(acikKayit?.id===yeni.id)durum('Yerleşim oluşturuldu.','basari');
    } catch (err) {
      hata('uret', 'Yerleşim kaydedilemedi. Bu tarayıcıda depolamanın kullanılabilir olduğunu kontrol et.');
      console.error(err);
    } finally {
      bul('uret').disabled = false;
    }
  });
  bul('klasor-ac').addEventListener('click', () => {
    bul('klasor-form').reset();
    hata('klasor');
    bul('klasor-dialog').showModal();
  });
  bul('klasor-form').addEventListener('submit', async olay => {
    olay.preventDefault();
    const f = olay.currentTarget;
    const ad = f.elements.ad.value.trim();
    if (!ad) { hata('klasor', 'Bir klasör adı yaz.'); return; }
    const eklenecek = { id: crypto.randomUUID(), tur: 'klasor', ad, klasor };
    const gonder = f.querySelector('[type="submit"]');
    gonder.disabled = true;
    try {
      await kaydet(liste => {
        eklenecek.klasor = klasorVar(eklenecek.klasor, liste) ? eklenecek.klasor : null;
        if (liste.some(k => k.tur === 'klasor' && k.klasor === eklenecek.klasor &&
          k.ad.localeCompare(ad, 'tr', { sensitivity: 'base' }) === 0)) throw new Error('Bu adda bir klasör zaten var.');
        return [...liste, eklenecek];
      });
      bul('klasor-dialog').close();
      klasorAc(eklenecek.id);
      durum('Klasör oluşturuldu.','basari');
    } catch (err) {
      hata('klasor', err.message.startsWith('Bu adda') ? err.message : 'Klasör kaydedilemedi.');
    } finally {
      gonder.disabled = false;
    }
  });
  bul('sil').addEventListener('click', () => {
    const kayit = kayitlar.find(k => k.id === secili);
    if (!kayit) return;
    bul('sil-form').dataset.id = kayit.id;
    bul('sil-metin').textContent = '“' + kayit.ad + '” silinsin mi?' +
      (kayit.tur === 'klasor' ? ' İçindekiler bir üst klasöre taşınacak.' : '');
    bul('sil-dialog').showModal();
  });
  bul('sil-form').addEventListener('submit', async olay => {
    olay.preventDefault();
    const { id } = olay.currentTarget.dataset;
    bul('sil-onay').disabled = true;
    try {
      await kaydet(liste => {
        const kayit = liste.find(x => x.id === id);
        return kayit ? liste.filter(x => x.id !== id).map(x =>
          x.klasor === id ? { ...x, klasor: kayit.klasor } : x) : liste;
      });
      bul('sil-dialog').close();
      listeyiGoster();
      durum('Kayıt silindi.','basari');
    } catch {
      bul('sil-dialog').close();
      durum('Kayıt silinemedi.','hata');
    } finally {
      bul('sil-onay').disabled = false;
      bul('yeni').focus();
    }
  });
  bul('listeye-don').addEventListener('click', () => {
    klasorAc(klasor);
    bul('yeni').focus();
  });
  bul('bolumler').addEventListener('click', olay => {
    const bolum = olay.target.closest('button')?.dataset.bolum;
    if (bolum) bolumAc(bolum);
  });
  window.addEventListener('storage', olay => {
    if (olay.key !== depolama && olay.key !== null) return;
    try {
      kayitlar = depodanOku();
      if (acikKayit && !kayitlar.some(x => x.id === acikKayit.id)) {
        klasorAc(klasor);
        durum('Açık yerleşim başka bir sekmede silindi.');
      } else listeyiGoster();
    } catch { durum('Yerleşim kayıtları okunamadı.','hata'); }
  });
}

const parametreler = new URLSearchParams(location.search);
const eskiHarita = parametreler.get('gorunum') === 'harita' || parametreler.has('kod');
if (eskiHarita) {
  const template = bul('eski-harita');
  const stil = eleman('link');
  stil.rel = 'stylesheet';
  stil.href = new URL('./gorunum.css', import.meta.url);
  document.head.append(stil);
  arac.replaceWith(template.content.cloneNode(true));
  await import('./uygulama.js');
} else {
  try { kayitlar = depodanOku(); } catch { durum('Yerleşim kayıtları okunamadı.','hata'); }
  olaylariBagla();
  const kayit = kayitlar.find(x => x.tur === 'yerlesim' && x.id === parametreler.get('kayit'));
  klasor = kayit?.klasor ?? parametreler.get('klasor');
  listeyiGoster();
  if (kayit) yerlesimAc(kayit);
}
