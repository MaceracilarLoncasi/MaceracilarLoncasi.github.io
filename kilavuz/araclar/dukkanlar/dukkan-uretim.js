// Dükkanlar ve Yerleşim Yeri Üreticisi aynı stok ve menü motorunu kullanır.
(()=>{
 const tiers=['Sıradan','Sıra Dışı','Nadir','Çok Nadir','Efsanevi'];
 const presets={'Köy':['1z2-1',0,0,0,0],'Küçük Kasaba':['1z2','1z4-1',0,0,0],'Büyük Kasaba':['1z8','1z6','1z2-1',0,0],'Küçük Şehir':['1z10','2z4','1z4','1z4-3',0],'Büyük Şehir':['3z4','1z8+4','1z8+2','1z4-2','1z20-19']};
 function shopCatalog(items,shop){
  return items.filter(item=>(item.selectable||item.selectableIn?.includes(shop))&&item.shops.includes(shop)).map(item=>item.shopTypes?.[shop]?{...item,type:item.shopTypes[shop]}:item);
 }
 function roll(value,rng=Math.random){
  value=String(value);
  if(/^\d{1,4}$/.test(value))return Number(value);
  const match=/^(\d{1,2})z([1-9]\d{0,3})([+-]\d{1,4})?$/i.exec(value);
  if(!match||!Number(match[1]))throw Error('Eşya sayısı olarak 0, 5 veya 1z8-7 gibi bir değer girin.');
  let total=Number(match[3]||0);
  for(let i=0;i<Number(match[1]);i++)total+=1+Math.floor(rng()*Number(match[2]));
  return Math.max(0,total);
 }
 function rastgeleSec(liste,sayi,rng=Math.random){
  const havuz=[...liste],sonuc=[];
  while(sonuc.length<sayi&&havuz.length)sonuc.push(havuz.splice(Math.floor(rng()*havuz.length),1)[0]);
  return sonuc;
 }
 function stok(eligible,counts,rng=Math.random){
  const items=[],missing=[];
  counts.forEach((count,i)=>{
   const pool=eligible.filter(item=>item.rarity===tiers[i]);
   const chosen=rastgeleSec(pool,count,rng);
   items.push(...chosen);
   if(chosen.length<count)missing.push(tiers[i]+': '+(count-chosen.length));
  });
  return {items,missing};
 }
 window.dukkanUretim={tiers,presets,shopCatalog,roll,rastgeleSec,stok};
})();
