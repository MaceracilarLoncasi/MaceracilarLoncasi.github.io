(()=>{
'use strict';
const adlar=['Önemsiz','Kolay','Orta','Zor','Ölümcül'];
const butce=(grup,tablo)=>[0,1,2].map(i=>grup.reduce((a,[n,l])=>a+n*tablo[l-1][i],0));
const ortalama=grup=>grup.reduce((a,[n,l])=>a+n*l,0)/grup.reduce((a,[n])=>a+n,0);
const ortalamaButce=(grup,tablo)=>{
    const o=ortalama(grup), n=grup.reduce((a,[n])=>a+n,0), alt=Math.floor(o), ust=Math.ceil(o);
    return tablo[alt-1].map((v,i)=>n*(v+(tablo[ust-1][i]-v)*(o-alt)));
};
const tdAralik=(td,alt,ust)=>(alt===''&&ust==='')||(td!==null&&(alt===''||td>=Number(alt))&&(ust===''||td<=Number(ust)));
const cevreyeUygun=(v,c,d='',gruplar={})=>{
    if(c==='Düzlem'){
        const kayitlar=v.duzlemler||[];
        return d ? kayitlar.includes(d)||(gruplar[d]||[]).some(a=>kayitlar.includes(a)):kayitlar.length>0;
    }
    return !c||v.cevreler.includes(c)||v.cevreler.includes('Her Çevre');
};
function duzlemDurumu(cevre,alan,secim){
    const acik=cevre==='Düzlem';
    alan.hidden=!acik;
    secim.disabled=!acik;
    if(!acik)secim.value='';
}
// SRB'nin üç TP bütçesini değiştirmeden alt ve üst aralığı ayır.
const sinirlar=b=>[b[0]/2,b[0],b[1],b[2]];
const zorlukSeviyesi=(tp,b)=>{const i=sinirlar(b).findIndex(s=>tp<=s);return i<0?4:i};
const hedefButce=(b,t)=>t===4?Math.floor(b[2]*1.25):Math.floor(sinirlar(b)[t]);
const tekZorluk=(v,b)=>v.td===null?-1:zorlukSeviyesi(v.tp,b);
const boyutSirasi=['Ufacık','Küçük','Orta veya Küçük','Orta','Büyük','Kocaman','Devasa'];
function sirala(ids,varliklar,alan,yon,b){
    const collator=new Intl.Collator('tr');
    const deger=v=>alan==='zorluk'?(v.td===null?null:tekZorluk(v,b)):alan==='boyut'?(boyutSirasi.includes(v.boyut)?boyutSirasi.indexOf(v.boyut):null):v[alan];
    return [...ids].sort((i,j)=>{
        const a=varliklar[i],c=varliklar[j],x=deger(a),y=deger(c);
        if(x==null||y==null){if(x==null&&y!=null)return 1;if(y==null&&x!=null)return -1}
        const fark=x==null?0:typeof x==='number'?x-y:collator.compare(x,y);
        return fark*yon||collator.compare(a.ad,c.ad);
    });
}
const karakterSeviyeleri=grup=>grup.flatMap(([n,l])=>Array(n).fill(l));
const seviyeGruplari=seviyeler=>[...seviyeler.reduce((m,l)=>m.set(l,(m.get(l)||0)+1),new Map())].map(([l,n])=>[n,l]);
const hazirGrupDegeri=seviyeler=>seviyeler.length>=1&&seviyeler.length<=8&&seviyeler.every(l=>l===seviyeler[0])?seviyeler.length+':'+seviyeler[0]:'';
const toplam=(secim,varliklar)=>Object.entries(secim).reduce((a,[i,n])=>a+n*varliklar[i].tp,0);
const zorluk=(tp,b,adet)=>!adet?'—':adlar[zorlukSeviyesi(tp,b)];
function olustur(havuz,varliklar,cap,rastgele=Math.random){
    const pool=havuz.filter(i=>varliklar[i].tp>0&&varliklar[i].tp<=cap);
    let kalan=cap,secim={};
    while(kalan>0){
        const uygun=pool.filter(i=>varliklar[i].tp<=kalan);
        if(!uygun.length)break;
        const i=uygun[Math.floor(rastgele()*uygun.length)];
        // Aynı seçim tekrar kullanılabilir. Sıfır TP'li varlıklar döngüye girmez.
        secim[i]=(secim[i]||0)+1;kalan-=varliklar[i].tp;
    }
    return secim;
}
if(typeof module!=='undefined'&&module.exports){module.exports={butce,ortalama,ortalamaButce,tdAralik,cevreyeUygun,duzlemDurumu,tekZorluk,toplam,zorluk,olustur,sinirlar,zorlukSeviyesi,hedefButce,sirala,karakterSeviyeleri,seviyeGruplari,hazirGrupDegeri};return}
const $=id=>document.getElementById('dk-'+id);
if(!$('arac'))return;
const {varliklar,butceler,cevreler,duzlemler,duzlemGruplari}=dovusVerileri;
varliklar.sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
const fmt=n=>n.toLocaleString('tr-TR',{maximumFractionDigits:2});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const onek=location.pathname.startsWith('/kilavuz/')?'/kilavuz':'';
const bag=v=>'<a href="'+onek+esc(v.adres)+'">'+esc(v.ad)+'</a>';
let grup=[[4,5]],secim={},siralanan='ad',sirayon=1;
const alanlar=[['tur','tur'],['boyut','boyut'],['yonelim','yonelim']];
const secenek=(id,degerler)=>{$(id).add(new Option('Tümü',''));degerler.forEach(v=>$(id).add(new Option(v,v)));$(id).onchange=listele};
for(const [id,k] of alanlar)secenek(id,[...new Set(varliklar.map(v=>v[k]))].sort((a,b)=>a.localeCompare(b,'tr')));
secenek('cevre',cevreler.slice().sort((a,b)=>a.localeCompare(b,'tr')));
secenek('duzlem',duzlemler.slice().sort((a,b)=>a.localeCompare(b,'tr')));
const duzlemiGuncelle=()=>duzlemDurumu($('cevre').value,$('duzlem-alani'),$('duzlem'));
$('cevre').onchange=()=>{duzlemiGuncelle();listele()};
duzlemiGuncelle();
const tdler=[0,.125,.25,.5,...Array.from({length:30},(_,i)=>i+1)];
const tdYazi=v=>({0.125:'1/8',0.25:'1/4',0.5:'1/2'}[v]||String(v));
for(const id of ['td-min','td-max']){
    $(id).add(new Option('Tümü',''));tdler.forEach(v=>$(id).add(new Option(tdYazi(v),String(v))));
    $(id).onchange=()=>{
        const alt=$('td-min'),ust=$('td-max');
        if(alt.value!==''&&ust.value!==''&&Number(alt.value)>Number(ust.value)){
            if(id==='td-min')ust.value=alt.value;else alt.value=ust.value;
        }
        listele();
    };
}
const adaylar=()=>varliklar.map((v,i)=>i).filter(i=>{const v=varliklar[i];return v.ad.toLocaleLowerCase('tr').includes($('ara').value.trim().toLocaleLowerCase('tr'))&&alanlar.every(([id,k])=>!$(id).value||$(id).value===v[k])&&cevreyeUygun(v,$('cevre').value,$('duzlem').value,duzlemGruplari)&&tdAralik(v.td,$('td-min').value,$('td-max').value)});
function zorlukRozeti(z){
    if(z<0)return '—';
    return '<span class="dk-zorluk-rozeti dk-z'+z+'"><span class="dk-seviye" aria-hidden="true">'+[0,1,2,3,4].map(n=>'<i'+(n<=z?' class="dolu"':'')+'></i>').join('')+'</span><span>'+adlar[z]+'</span></span>';
}
function zorlukHTML(v,b){return zorlukRozeti(tekZorluk(v,b))}

const kagitlar=new Map();
async function kagitGetir(i){
    if(!kagitlar.has(i)){
        const p=fetch(onek+varliklar[i].adres,{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Varlık kağıdı yüklenemedi');return r.text()}).then(html=>{
            const doc=new DOMParser().parseFromString(html,'text/html'),el=doc.querySelector('article.creature-sheet');
            if(!el)throw Error('Varlık kağıdı bulunamadı');
            el.classList.remove('compact');
            return el.outerHTML;
        }).catch(e=>{kagitlar.delete(i);throw e});
        kagitlar.set(i,p);
    }
    return kagitlar.get(i);
}
async function kagitAc(button){
    const i=Number(button.dataset.kagit),panel=document.getElementById('dk-kagit-'+i);
    const ac=button.getAttribute('aria-expanded')!=='true';
    button.setAttribute('aria-expanded',String(ac));panel.hidden=!ac;
    if(!ac||panel.dataset.hazir)return;
    panel.textContent='Varlık kağıdı yükleniyor…';
    try{
        const html=await kagitGetir(i);
        if(!panel.isConnected)return;
        panel.innerHTML=html+'<a class="dk-kagit-bag" href="'+onek+esc(varliklar[i].adres)+'">Varlık Sayfasına Git</a>';
        panel.dataset.hazir='true';
    }catch{
        if(panel.isConnected)panel.innerHTML='<p>Varlık kağıdı yüklenemedi. Kapatıp yeniden açabilir veya '+bag(varliklar[i])+' sayfasına gidebilirsin.</p>';
    }
}
function listele(){
    const b=ortalamaButce(grup,butceler),ids=sirala(adaylar(),varliklar,siralanan,sirayon,b);$('sayac').textContent=ids.length+' varlık';
    $('liste').innerHTML=ids.map(i=>{const v=varliklar[i];return '<div class="dk-kayit" data-kayit="'+i+'"><div class="dk-varlik dk-sutunlar">'+
       '<button type="button" class="dk-ad-dugme" data-kagit="'+i+'" aria-expanded="false" aria-controls="dk-kagit-'+i+'">'+esc(v.ad)+'</button>'+
       '<span>'+esc(v.tur)+'</span><span>'+esc(v.boyut)+'</span><span title="'+fmt(v.tp)+' TP">'+esc(v.tdMetni)+'</span>'+
       '<span class="dk-zorluk" data-zorluk="'+i+'">'+zorlukHTML(v,b)+'</span><button type="button" aria-label="'+esc(v.ad)+' ekle" data-i="'+i+'">+ Ekle</button></div>'+
       '<div class="dk-kagit" id="dk-kagit-'+i+'" hidden></div></div>';
    }).join('')||'<p>Bu filtrelerle eşleşen varlık yok.</p>';
}
const siralamaDugmeleri=[...$('arac').querySelectorAll('[data-sirala]')];
function siralamaBasliklari(){
    siralamaDugmeleri.forEach(el=>{
        const etkin=el.dataset.sirala===siralanan;
        el.classList.toggle('dk-sirali',etkin);
        el.querySelector('span').textContent=etkin?(sirayon===1?'↑':'↓'):'↕';
        el.setAttribute('aria-label',el.dataset.baslik+(etkin?(sirayon===1?', artan sıralı, azalan sırala':', azalan sıralı, artan sırala'):', artan sırala'));
    });
}
function mevcutSirala(){
    const kayitlar=new Map([...$('liste').querySelectorAll('[data-kayit]')].map(el=>[Number(el.dataset.kayit),el]));
    const ids=sirala([...kayitlar.keys()],varliklar,siralanan,sirayon,ortalamaButce(grup,butceler));
    ids.forEach(i=>$('liste').append(kayitlar.get(i)));
    $('liste').scrollTop=0;
}
siralamaDugmeleri.forEach(el=>el.onclick=()=>{
    if(siralanan===el.dataset.sirala)sirayon*=-1;else{siralanan=el.dataset.sirala;sirayon=1}
    siralamaBasliklari();mevcutSirala();
});
function zorluklariGuncelle(){
    const b=ortalamaButce(grup,butceler);
    $('liste').querySelectorAll('[data-zorluk]').forEach(el=>{el.innerHTML=zorlukHTML(varliklar[Number(el.dataset.zorluk)],b)});
    if(siralanan==='zorluk')mevcutSirala();
}
function bildir(m=''){$('bildirim').textContent=m;$('bildirim').hidden=!m}
function goster(){
    const b=butce(grup,butceler),n=grup.reduce((a,[n])=>a+n,0),entries=Object.entries(secim),tp=toplam(secim,varliklar),z=entries.length?zorlukSeviyesi(tp,b):-1;
    $('grup-metni').textContent=n+' karakter · Ortalama Seviye: '+fmt(ortalama(grup));
    $('ozet').innerHTML='<div class="dk-etiket">Toplam Tecrübe Puanı</div><div class="dk-toplam">'+fmt(tp)+' TP</div><div class="dk-satir-ozet"><span>Karakter Başına</span><b>'+fmt(tp/n)+' TP</b></div><div class="dk-satir-ozet"><span>Zorluk</span><b>'+zorlukRozeti(z)+'</b></div><div class="dk-cubuk" aria-hidden="true"><i class="dk-z'+z+'" style="width:'+Math.min(100,100*tp/b[2])+'%"></i></div><div class="dk-etiket">Seçilen Varlıklar</div>'+(entries.map(([i,n])=>'<div class="dk-secili">'+bag(varliklar[i])+'<span class="dk-adet"><button type="button" data-i="'+i+'" data-d="-1" aria-label="'+esc(varliklar[i].ad)+' azalt">−</button>'+n+'<button type="button" data-i="'+i+'" data-d="1" aria-label="'+esc(varliklar[i].ad)+' artır">+</button></span></div>').join('')||'<p>—</p>');
    $('sifirla').disabled=!entries.length;
}
$('arac').addEventListener('click',e=>{const k=e.target.closest('button[data-kagit]');if(k){kagitAc(k);return}const t=e.target.closest('button[data-i]');if(!t)return;const i=t.dataset.i;secim[i]=Math.max(0,(secim[i]||0)+Number(t.dataset.d||1));if(!secim[i])delete secim[i];bildir();goster();if(t.dataset.d)$('ozet').querySelector('button[data-i="'+i+'"][data-d="'+t.dataset.d+'"]')?.focus()});
$('ara').oninput=listele;
$('temizle').onclick=()=>{[...alanlar.map(([id])=>id),'cevre','duzlem','td-min','td-max'].forEach(id=>$(id).value='');duzlemiGuncelle();$('ara').value='';listele()};
$('sifirla').onclick=()=>{secim={};bildir();goster()};
$('uret').onclick=()=>{const t=$('hedef').selectedIndex,b=butce(grup,butceler),yeni=olustur(adaylar(),varliklar,hedefButce(b,t));if(!Object.keys(yeni).length){bildir('Bu filtrelerde bütçeye uygun varlık yok.');return}secim=yeni;goster();bildir(zorlukSeviyesi(toplam(secim,varliklar),b)!==t?'Bu filtrelerle hedef zorluğa ulaşılamadı.':'')};
for(let n=1;n<=8;n++){
    const grupSecenek=document.createElement('optgroup');grupSecenek.label=n+' Karakter';
    for(let l=1;l<=20;l++)grupSecenek.append(new Option(n+' adet '+l+'. seviye karakter',n+':'+l));
    $('hazir-grup').append(grupSecenek);
}
let taslakSeviyeler=[];
const seviyeler=Array.from({length:20},(_,i)=>i+1);
function grupIstatistik(){
    $('karakter-sayisi').textContent=taslakSeviyeler.length;
    $('ortalama-seviye').textContent=fmt(ortalama(seviyeGruplari(taslakSeviyeler)));
    $('hazir-grup').value=hazirGrupDegeri(taslakSeviyeler);
    $('grup-ekle').disabled=taslakSeviyeler.length>=99;
}
function kartlariGoster(){
    $('gruplar').replaceChildren();
    taslakSeviyeler.forEach((l,i)=>{
        const kart=document.createElement('div');kart.className='dk-karakter-karti';
        const label=document.createElement('label');label.textContent='Seviye';label.htmlFor='dk-seviye-'+i;
        const sec=document.createElement('select');sec.id=label.htmlFor;sec.setAttribute('aria-label',(i+1)+'. karakterin seviyesi');
        seviyeler.forEach(s=>sec.add(new Option(s,s)));sec.value=String(l);
        sec.onchange=()=>{taslakSeviyeler[i]=Number(sec.value);grupIstatistik()};
        const sil=document.createElement('button');sil.type='button';sil.className='dk-karakter-sil';sil.textContent='×';sil.setAttribute('aria-label',(i+1)+'. karakteri kaldır');sil.title='Karakteri kaldır';sil.disabled=taslakSeviyeler.length===1;
        sil.onclick=()=>{if(taslakSeviyeler.length<=1)return;taslakSeviyeler.splice(i,1);kartlariGoster();$('gruplar').querySelectorAll('select')[Math.min(i,taslakSeviyeler.length-1)]?.focus()};
        label.append(sec);kart.append(label,sil);$('gruplar').append(kart);
    });
    grupIstatistik();
}
$('hazir-grup').onchange=()=>{
    if(!$('hazir-grup').value)return
    const [n,l]=$('hazir-grup').value.split(':').map(Number);taslakSeviyeler=Array(n).fill(l);kartlariGoster();
};
$('duzenle').onclick=()=>{taslakSeviyeler=karakterSeviyeleri(grup);kartlariGoster();$('dialog').showModal()};
$('grup-ekle').onclick=()=>{if(taslakSeviyeler.length>=99)return;taslakSeviyeler.push(Math.round(ortalama(seviyeGruplari(taslakSeviyeler))));kartlariGoster();$('gruplar').lastElementChild.querySelector('select').focus()};
$('iptal').onclick=()=>$('dialog').close();
$('form').onsubmit=()=>{grup=seviyeGruplari(taslakSeviyeler);bildir();goster();zorluklariGuncelle()};
siralamaBasliklari();listele();goster();
})();
