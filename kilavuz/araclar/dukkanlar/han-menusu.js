(()=>{
const el=id=>document.getElementById(id)
const data=window.hanMenusu
const collator=new Intl.Collator('tr',{sensitivity:'base'})
function fiyatDegeri(fiyat){
 if(fiyat==='Ücretsiz')return 0
 // Aralıklarda en düşük değeri sıralama için kullan; metin değişmez.
 return [...fiyat.replace(/(\d+)–\d+/g,'$1').matchAll(/(\d+) (AS|GS|BS)/g)].reduce((sum,m)=>sum+Number(m[1])*({AS:100,GS:10,BS:1}[m[2]]),0)
}
function rastgeleSec(liste,sayi,rng=Math.random){
 const havuz=[...liste],sonuc=[]
 while(sonuc.length<sayi&&havuz.length)sonuc.push(havuz.splice(Math.floor(rng()*havuz.length),1)[0])
 return sonuc
}
function filtrele(liste,arama,sira){
 const q=arama.trim().toLocaleLowerCase('tr'),sonuc=liste.filter(x=>x.ad.toLocaleLowerCase('tr').includes(q))
 if(sira==='liste')return sonuc
 return sonuc.sort((a,b)=>{
  const ad=collator.compare(a.ad,b.ad)
  if(sira==='ad'||sira==='ters')return (sira==='ad'?1:-1)*ad
  return (sira==='ucuz'?1:-1)*(fiyatDegeri(a.fiyat)-fiyatDegeri(b.fiyat))||ad
 })
}
const ownerDetails=window.dukkanSahibiKur()
const yer=el('han-yerlesim'),yemek=el('yemek-sayisi'),icecek=el('icecek-sayisi')
let menu=data[yer.value],rastgele=false
function goster(){
 const tur=el('han-tur').value,arama=el('han-ara').value,sira=el('han-sirala').value
 let toplam=0
 for(const [tip,id] of [['Yemek','han-yemek'],['İçecek','han-icecek']]){
  const satirlar=el(id+'-satirlari'),sonuc=filtrele(menu[tip],arama,sira)
  el(id).hidden=Boolean(tur&&tur!==tip)
  satirlar.replaceChildren()
  if(el(id).hidden)continue
  toplam+=sonuc.length
  for(const x of sonuc){const r=satirlar.insertRow();r.insertCell().textContent=x.ad;r.insertCell().textContent=x.fiyat}
 }
 el('han-menu-baslik').textContent=yer.value+' Menüsü'
 el('han-sayac').textContent=toplam+' menü kaydı'+(rastgele?' · Rastgele menü':'')
 el('han-koy-notu').hidden=yer.value!=='Köy'
 el('han-tumu').setAttribute('aria-pressed',!rastgele)
 el('han-rastgele').setAttribute('aria-pressed',rastgele)
}
function tumu(){
 menu=data[yer.value];rastgele=false;el('han-hata').textContent='';goster()
}
function sinirlar(){
 yemek.max=data[yer.value].Yemek.length;icecek.max=data[yer.value].İçecek.length
 for(const input of [yemek,icecek])if(Number(input.value)>Number(input.max))input.value=input.max
 tumu()
}
yer.addEventListener('change',sinirlar)
el('han-tumu').onclick=tumu
el('han-rastgele').onclick=()=>{
 if([yemek,icecek].some(x=>!x.value||!x.checkValidity())){el('han-hata').textContent='Yemek ve içecek sayılarını menüde bulunan kayıt sayılarını aşmayacak şekilde gir.';return}
 menu={Yemek:rastgeleSec(data[yer.value].Yemek,Number(yemek.value)),İçecek:rastgeleSec(data[yer.value].İçecek,Number(icecek.value))}
 rastgele=true;el('han-hata').textContent='';goster()
}
for(const id of ['han-ara','han-tur','han-sirala'])el(id).addEventListener('input',goster)
el('han-sahip-olustur').onclick=()=>{
 try{el('han-sahip').textContent=ownerDetails().join(' · ');el('han-sahip').hidden=false;el('han-hata').textContent=''}
 catch(err){el('han-hata').textContent=err.message.replace('Dükkan sahibinin','Han sahibinin')}
}
const konaklamaDugme=el('han-konaklama-dugme')
const konaklamaIcerik=el('han-konaklama-icerik')
konaklamaDugme.addEventListener('click',()=>{
 const acik=konaklamaDugme.getAttribute('aria-expanded')!=='true'
 konaklamaDugme.setAttribute('aria-expanded',String(acik))
 konaklamaIcerik.classList.toggle('kapali',!acik)
 konaklamaIcerik.inert=!acik
})
sinirlar()
})();
