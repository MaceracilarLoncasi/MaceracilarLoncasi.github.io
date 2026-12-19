(()=>{
const el=id=>document.getElementById(id)
const data=window.firinMenusu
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
const yer=el('firin-yerlesim')
const gruplar=[["Ekmekler", "firin-ekmek"], ["Tuzlu Hamur İşleri", "firin-tuzlu"], ["Tatlı Hamur İşleri", "firin-tatli"], ["Dayanıklı Yiyecekler", "firin-dayanikli"]]
const sayilar=gruplar.map(([,id])=>el(id+'-sayi'))
let menu=data[yer.value],rastgele=false
function goster(){
 const tur=el('firin-tur').value,arama=el('firin-ara').value,sira=el('firin-sirala').value
 let toplam=0
 for(const [tip,id] of gruplar){
  const satirlar=el(id+'-satirlari'),sonuc=filtrele(menu[tip],arama,sira)
  el(id).hidden=Boolean(tur&&tur!==tip)
  satirlar.replaceChildren()
  if(el(id).hidden)continue
  toplam+=sonuc.length
  for(const x of sonuc){const r=satirlar.insertRow();r.insertCell().textContent=x.ad;r.insertCell().textContent=x.fiyat}
 }
 el('firin-menu-baslik').textContent=yer.value+' Menüsü'
 el('firin-sayac').textContent=toplam+' menü kaydı'+(rastgele?' · Rastgele menü':'')
 el('firin-tumu').setAttribute('aria-pressed',!rastgele)
 el('firin-rastgele').setAttribute('aria-pressed',rastgele)
}
function tumu(){
 menu=data[yer.value];rastgele=false;el('firin-hata').textContent='';goster()
}
function sinirlar(){
 gruplar.forEach(([tip],i)=>{sayilar[i].max=data[yer.value][tip].length})
 for(const input of sayilar)if(Number(input.value)>Number(input.max))input.value=input.max
 tumu()
}
yer.addEventListener('change',sinirlar)
el('firin-tumu').onclick=tumu
el('firin-rastgele').onclick=()=>{
 if(sayilar.some(x=>!x.value||!x.checkValidity())){el('firin-hata').textContent='Ürün sayılarını menüde bulunan kayıt sayılarını aşmayacak şekilde gir.';return}
 menu=Object.fromEntries(gruplar.map(([tip],i)=>[tip,rastgeleSec(data[yer.value][tip],Number(sayilar[i].value))]))
 rastgele=true;el('firin-hata').textContent='';goster()
}
for(const id of ['firin-ara','firin-tur','firin-sirala'])el(id).addEventListener('input',goster)
el('firin-sahip-olustur').onclick=()=>{
 try{el('firin-sahip').textContent=ownerDetails().join(' · ');el('firin-sahip').hidden=false;el('firin-hata').textContent=''}
 catch(err){el('firin-hata').textContent=err.message.replace('Dükkan sahibinin','Fırın sahibinin')}
}
sinirlar()
})();
