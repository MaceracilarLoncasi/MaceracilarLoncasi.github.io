(()=>{
'use strict';
const basliklar=['Ayışığı Kodeksi','Kayıp Yıldızlar Divanı','Alacakaranlık Sayfaları','Gümüş Hilal Güncesi','Sisler Kitabı','Gece Bahçesi'];
const sirala=new Intl.Collator('tr');
const azami=seviye=>Math.min(9,Math.ceil(seviye/2));
const sec=(havuz,zar)=>havuz[Math.floor(zar()*havuz.length)];
function kitapOlustur(kaynak,seviye,okul,ad,zar=Math.random){
 const secilen=new Set();
 for(let adim=1;adim<=seviye;adim++){
  const ust=azami(adim);
  for(let n=0;n<(adim===1?6:2);n++){
   let havuz=kaynak.filter(s=>s.seviye<=ust&&!secilen.has(s.kimlik));
   const enYuksek=havuz.filter(s=>s.seviye===ust);
   if(n===0&&enYuksek.length)havuz=enYuksek;
   const tercih=havuz.filter(s=>s.okul===okul);
   if(tercih.length&&zar()<.8)havuz=tercih;
   if(havuz.length)secilen.add(sec(havuz,zar).kimlik);
  }
 }
 return {ad:ad.trim()||sec(basliklar,zar),seviye,okul,kimlikler:[...secilen]};
}
if(typeof module!=='undefined'&&module.exports){module.exports={kitapOlustur,azami};return}
const el=id=>document.getElementById('bk-'+id);
if(!el('ayarlar'))return;
const kaynak=buyuKitabiBuyuleri;
const dizin=new Map(kaynak.map(s=>[s.kimlik,s]));
const okullar=[...new Set(kaynak.map(s=>s.okul))].sort(sirala.compare);
const anahtar='maceracilar-buyu-kitapligi-v1';
let kitap=null,kayitlar=[];
function gecerli(b){return b&&typeof b.id==='string'&&typeof b.ad==='string'&&Number.isInteger(b.seviye)&&b.seviye>=1&&b.seviye<=20&&(!b.okul||okullar.includes(b.okul))&&Array.isArray(b.kimlikler)&&b.kimlikler.length>0&&b.kimlikler.every(k=>dizin.has(k))}
try{const kayit=JSON.parse(localStorage.getItem(anahtar)||'[]');if(Array.isArray(kayit))kayitlar=kayit.filter(gecerli)}catch{}
for(let i=1;i<=20;i++)el('seviye').add(new Option(i+'. Seviye',i));
el('seviye').value='3';
for(const okul of okullar)el('okul').add(new Option(okul,okul));
function tahmin(){const seviye=Number(el('seviye').value);el('tahmin').textContent=(4+2*seviye)+' büyü · En fazla '+azami(seviye)+'. seviye'}
function oge(tag,yazi,sinif){const e=document.createElement(tag);if(yazi!==undefined)e.textContent=yazi;if(sinif)e.className=sinif;return e}
function buyuAciklamasi(s){
 const dugme=oge('button','Büyü Açıklaması','bk-aciklama-dugme');
 dugme.type='button';
 const kimlik='bk-aciklama-'+s.kimlik;
 dugme.setAttribute('aria-expanded','false');
 dugme.setAttribute('aria-controls',kimlik);
 const alan=oge('div',undefined,'bk-aciklama-alan kapali');
 alan.id=kimlik;alan.inert=true;
 const ic=oge('div',undefined,'bk-aciklama-ic');
 const metin=oge('div',undefined,'bk-aciklama-metin');
 ic.append(metin);alan.append(ic);
 let hazir=false;
 dugme.addEventListener('click',()=>{
  const acik=dugme.getAttribute('aria-expanded')!=='true';
  if(acik&&!hazir){
   for(const b of s.aciklama){
    if(b.kind==='table'){
     const tablo=oge('table'),sarma=oge('div',undefined,'bk-aciklama-tablo');
     if(b.caption)tablo.append(oge('caption',b.caption));
     const baslik=oge('thead'),govde=oge('tbody');
     b.rows.forEach((r,i)=>{
      const satir=oge('tr');
      for(const hucre of r){const h=oge(i===0?'th':'td',hucre);if(i===0)h.scope='col';satir.append(h)}
      (i===0?baslik:govde).append(satir);
     });
     tablo.append(baslik,govde);sarma.append(tablo);metin.append(sarma);
    }else{
     const p=oge('p');
     if(b.label)p.append(oge('strong',b.label+' '));
     p.append(document.createTextNode(b.text));metin.append(p);
    }
   }
   hazir=true;
  }
  dugme.setAttribute('aria-expanded',String(acik));alan.classList.toggle('kapali',!acik);alan.inert=!acik;
 });
 return [dugme,alan];
}
function satir(s){
 const detay=oge('details',undefined,'bk-buyu');
 const bas=oge('summary');
 bas.append(oge('span',s.ad),oge('span',s.okul,'bk-okul'));
 const aciklama=oge('div',undefined,'bk-detay');
 const liste=oge('dl');
 for(const [etiket,deger] of [['Yapma Süresi',s.yapmaSuresi],['Menzil',s.menzil],['Bileşenler',s.bilesenler],['Süre',s.sure],['Ritüel',s.rituel?'Evet':'Hayır'],['Konsantrasyon',s.konsantrasyon?'Evet':'Hayır']]){
  liste.append(oge('dt',etiket),oge('dd',deger));
 }
 aciklama.append(liste,...buyuAciklamasi(s));detay.append(bas,aciklama);return detay;
}
function goster(){
 const alan=el('kitap');alan.replaceChildren();
 el('kayit-sayisi').textContent=kayitlar.length;
 if(!kitap){el('kaydet').disabled=true;el('yazdir').disabled=true;return}
 alan.append(oge('h3',kitap.ad,'bk-kitap-adi'),oge('p',kitap.seviye+'. seviye Büyücü · '+kitap.kimlikler.length+' büyü','bk-bilgi'));
 const gruplar=new Map();
 for(const s of kitap.kimlikler.map(k=>dizin.get(k)).filter(Boolean).sort((a,b)=>a.seviye-b.seviye||sirala.compare(a.ad,b.ad))){
  if(!gruplar.has(s.seviye))gruplar.set(s.seviye,[]);
  gruplar.get(s.seviye).push(s);
 }
 for(const [seviye,buyuler] of gruplar){
  const bolum=oge('section',undefined,'bk-grup'),bas=oge('h4',seviye+'. Seviye Büyüler');
  bas.append(oge('span',buyuler.length+' büyü','bk-sayac'));bolum.append(bas,...buyuler.map(satir));alan.append(bolum);
 }
 const kayitli=kayitlar.some(b=>b.id===kitap.id);
 el('kaydet').disabled=kayitli;el('kaydet').textContent=kayitli?'Kaydedildi':'Kaydet';el('yazdir').disabled=false;
}
function bildir(metin,tur='basari'){if(globalThis.LoncaBildirim){el('bildirim').hidden=true;globalThis.LoncaBildirim.goster(metin,tur)}else{el('bildirim').textContent=metin;el('bildirim').hidden=false}}
function olustur(){kitap={id:crypto.randomUUID(),...kitapOlustur(kaynak,Number(el('seviye').value),el('okul').value,el('ad').value)};el('bildirim').hidden=true;goster()}
el('seviye').addEventListener('change',tahmin);
el('ayarlar').addEventListener('submit',e=>{e.preventDefault();olustur()});
el('kaydet').addEventListener('click',()=>{
 if(!kitap||kayitlar.some(b=>b.id===kitap.id))return;
 try{const yeni=[kitap,...kayitlar];localStorage.setItem(anahtar,JSON.stringify(yeni));kayitlar=yeni;goster();bildir('Kitap bu tarayıcıya kaydedildi.')}
 catch{bildir('Kitap kaydedilemedi.','hata')}
});
el('yazdir').addEventListener('click',()=>window.print());
let silmeModu=false;
const silinecekler=new Set();
function kitaplikGoster(){
 const liste=el('kayit-listesi');liste.replaceChildren();
 el('sil').disabled=!kayitlar.length||silmeModu;
 el('silme-islemleri').hidden=!silmeModu;
 el('silme-onayla').disabled=!silinecekler.size;
 el('silme-hata').hidden=true;
 if(!kayitlar.length)liste.append(oge('p','Kitaplığın boş.'));
 for(const b of kayitlar){
  const ad=b.ad+' · '+b.seviye+'. Seviye';
  if(silmeModu){
   const satir=oge('label',undefined,'bk-silme-satir');
   const tik=oge('input');tik.type='checkbox';tik.checked=silinecekler.has(b.id);
   tik.addEventListener('change',()=>{
    if(tik.checked)silinecekler.add(b.id);else silinecekler.delete(b.id);
    el('silme-onayla').disabled=!silinecekler.size;
   });
   satir.append(tik,oge('span',ad));liste.append(satir);
  }else{
   const dugme=oge('button',ad,'bk-dugme bk-kayit');dugme.type='button';
   dugme.addEventListener('click',()=>{kitap=b;el('seviye').value=b.seviye;el('okul').value=b.okul;el('ad').value=b.ad;tahmin();goster();el('bildirim').hidden=true;el('kayitlar').close()});
   liste.append(dugme);
  }
 }
}
function silmeIptal(){silmeModu=false;silinecekler.clear();kitaplikGoster()}
el('kitaplik').addEventListener('click',()=>{silmeIptal();el('kayitlar').showModal()});
el('sil').addEventListener('click',()=>{if(!kayitlar.length)return;silmeModu=true;silinecekler.clear();kitaplikGoster()});
el('silme-iptal').addEventListener('click',silmeIptal);
el('silme-onayla').addEventListener('click',()=>{
 if(!silmeModu||!silinecekler.size)return;
 try{
  const yeni=kayitlar.filter(b=>!silinecekler.has(b.id));
  localStorage.setItem(anahtar,JSON.stringify(yeni));kayitlar=yeni;
  goster();silmeIptal();
 }catch{
  el('silme-hata').textContent='Seçilen kitaplar silinemedi.';
  el('silme-hata').hidden=false;
 }
});
el('kapat').addEventListener('click',()=>el('kayitlar').close());
el('kayitlar').addEventListener('close',silmeIptal);

tahmin();goster();
})();
