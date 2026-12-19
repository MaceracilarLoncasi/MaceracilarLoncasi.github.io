(()=>{
const el=id=>document.getElementById(id)
const tiers=['Sıradan','Sıra Dışı','Nadir','Çok Nadir','Efsanevi']
const presets={
 'Köy':['1z2-1',0,0,0,0],
 'Küçük Kasaba':['1z2','1z4-1',0,0,0],
 'Büyük Kasaba':['1z8','1z6','1z2-1',0,0],
 'Küçük Şehir':['1z10','2z4','1z4','1z4-3',0],
 'Büyük Şehir':['3z4','1z8+4','1z8+2','1z4-2','1z20-19']
}
const shop=document.querySelector('.dukkan-araci h1').textContent
function shopCatalog(items,shop){
 return items.filter(item=>(item.selectable||item.selectableIn?.includes(shop))&&item.shops.includes(shop)).map(item=>item.shopTypes?.[shop]?{...item,type:item.shopTypes[shop]}:item)
}
const catalog=shopCatalog(window.dukkanAraci?.esyalar||[],shop)
const defaults=tiers.map(()=>0)
const settlements=Object.keys(presets)
let settlement=-1
const available=()=>catalog.filter(item=>settlement<0||item.minSettlement<=settlement)
const selected=new Map()
const key=item=>item.url+'|'+item.name
const sortStates={stock:{column:'name',direction:1},'catalog-rows':{column:'name',direction:1}}
const collator=new Intl.Collator('tr',{numeric:true,sensitivity:'base'})
function parsePrice(price){
 const match=/^([\d.,]+) (AS|GS|BS)$/.exec(price)
 return match?Number(match[1].replaceAll('.','').replace(',','.'))*({AS:100,GS:10,BS:1}[match[2]]):null
}
function orderValue(item,column,multipliers,priceMode){
 if(column==='rarity')return tiers.indexOf(item.rarity)
 if(column==='weight'){
  const match=/^([\d.,]+) kg(?: |$)/.exec(item.weight)
  return match?Number(match[1].replaceAll('.','').replace(',','.')):null
 }
 if(['price','low','normal','high'].includes(column)){
  const p=parsePrice(item.price)
  return p===null?null:Math.max(1,Math.round(p*multipliers[column==='price'?priceMode:column]))
 }
 return item[column]??null
}
function sorted(items,state,multipliers,priceMode='normal'){
 return [...items].sort((a,b)=>{
  const av=orderValue(a,state.column,multipliers,priceMode),bv=orderValue(b,state.column,multipliers,priceMode)
  if(av===null||bv===null)return (av===null?1:0)-(bv===null?1:0)||collator.compare(a.name,b.name)
  const delta=typeof av==='number'&&typeof bv==='number'?av-bv:collator.compare(String(av),String(bv))
  return state.direction*delta||collator.compare(a.name,b.name)
 })
}
function setupSorting(id){
 const headers=[...el(id).closest('table').querySelectorAll('th[data-sirala]')]
 const state=sortStates[id]
 function update(){
  for(const header of headers){
   const active=header.dataset.sirala===state.column
   if(active)header.setAttribute('aria-sort',state.direction===1?'ascending':'descending')
   else header.removeAttribute('aria-sort')
   header.querySelector('.dukkan-sira-simgesi').textContent=active?(state.direction===1?'▲':'▼'):'↕'
  }
 }
 for(const header of headers)header.querySelector('button').onclick=()=>{
  const column=header.dataset.sirala
  state.direction=state.column===column?-state.direction:1
  state.column=column
  update();refreshAll()
 }
 update()
}
const money=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:0})
function adjusted(price,multiplier){
 const m=/^([\d.,]+) (AS|GS|BS)$/.exec(price)
 if(!m)return multiplier===1?price:price+' × '+multiplier.toLocaleString('tr-TR')
 if(multiplier===1)return price
 let n=Math.max(1,Math.round(Number(m[1].replaceAll('.','').replace(',','.'))*({AS:100,GS:10,BS:1}[m[2]])*multiplier))
 const parts=[]
 for(const [unit,divisor] of [['AS',100],['GS',10],['BS',1]]){
  const q=Math.floor(n/divisor);if(q)parts.push(money.format(q)+' '+unit);n%=divisor
 }
 return parts.join(' ')
}
function factors(){
 for(const id of ['low','high'])if(!el(id).checkValidity()||!el(id).value)throw Error('Geçerli fiyat çarpanları girin.')
 return {low:Number(el('low').value),normal:1,high:Number(el('high').value)}
}
function linkCell(row,item){
 const cell=row.insertCell(),link=document.createElement('a')
 link.href=(location.pathname.startsWith('/kilavuz/')?'/kilavuz':'')+item.url
 // Büyülü Eşyalar sayfasıyla aynı tema ve nadirlik renkleri.
 link.className='magic-item-name';link.dataset.rarity=item.rarity
 link.textContent=item.name;cell.append(link)
}
function refreshStock(){
 const f=factors(),mode=el('price-mode').value,multiplier=f[mode]
 el('stock').replaceChildren()
 for(const item of sorted(selected.values(),sortStates.stock,f,mode)){
  const row=el('stock').insertRow();linkCell(row,item)
  for(const v of [item.type,item.category,item.rarity,item.weight,adjusted(item.price,multiplier)])row.insertCell().textContent=v
  const b=document.createElement('button');b.textContent='Çıkar';b.setAttribute('aria-label',item.name+' stoktan çıkar')
  b.onclick=()=>{selected.delete(key(item));el('rolls').textContent='';el('notice').textContent='';refreshAll()};row.insertCell().append(b)
 }
}
function showCatalog(show){
 el('catalog-panel').hidden=!show;el('stock-controls').hidden=show
 el('show-catalog').setAttribute('aria-pressed',show);el('show-stock').setAttribute('aria-pressed',!show)
 if(show)refreshAll()
}
function catalogTypes(items){
 return [...new Set(items.map(item=>item.type).filter(Boolean))].sort(collator.compare)
}
function filterCatalog(items,{needle='',type='',rarity='',source=''}={}){
 const query=needle.trim().toLocaleLowerCase('tr')
 return items.filter(x=>(!query||x.name.toLocaleLowerCase('tr').includes(query))&&(!type||x.type===type)&&(!rarity||x.rarity===rarity)&&(!source||x.source===source))
}
function refreshCatalog(){
 const f=factors()
 const pool=sorted(filterCatalog(catalog,{needle:el('catalog-search').value,type:el('catalog-type').value,rarity:el('catalog-rarity').value,source:el('catalog-source').value}),sortStates['catalog-rows'],f)
 el('catalog-count').textContent=pool.length+' eşya'
 el('catalog-rows').replaceChildren()
 for(const item of pool){
  const row=el('catalog-rows').insertRow();linkCell(row,item)
  for(const v of [item.type,item.rarity,item.weight,adjusted(item.price,f.low),item.price,adjusted(item.price,f.high),settlements[item.minSettlement]+' ve üzeri'])row.insertCell().textContent=v
  const b=document.createElement('button');b.textContent=selected.has(key(item))?'Eklendi':'Ekle';b.disabled=selected.has(key(item));b.setAttribute('aria-label',item.name+' stok listesine ekle')
  b.onclick=()=>{selected.set(key(item),item);el('heading').textContent=shop;el('notice').textContent='';el('rolls').textContent='';el('result').hidden=false;refreshAll()};row.insertCell().append(b)
 }
}
function refreshAll(){
 try{refreshStock();if(!el('catalog-panel').hidden)refreshCatalog();el('error').textContent=''}
 catch(err){el('error').textContent=err.message}
}
for(const name of catalogTypes(catalog)){const o=document.createElement('option');o.textContent=name;el('catalog-type').append(o)}
for(const name of tiers.filter(t=>!['Derici','Genel Mağaza','Pazar Malları','Terzi','Yaycı / Okçu'].includes(shop)||t==='Sıradan')){const o=document.createElement('option');o.textContent=name;el('catalog-rarity').append(o)}
el('show-stock').onclick=()=>showCatalog(false);el('show-catalog').onclick=()=>showCatalog(true)
for(const id of ['low','high','price-mode','catalog-search','catalog-type','catalog-rarity','catalog-source'])el(id).addEventListener('input',refreshAll)
setupSorting('stock');setupSorting('catalog-rows')

tiers.forEach((name,i)=>{
 const row=document.createElement('div')
 row.className='tier'
 if(['Derici','Genel Mağaza','Pazar Malları','Terzi','Yaycı / Okçu'].includes(shop)&&i!==0)row.hidden=true
 row.innerHTML='<label for="tier'+i+'">'+name+' Eşyalar</label><input id="tier'+i+'" aria-describedby="hint'+i+'"><small id="hint'+i+'"></small>'
 el('tiers').append(row)
 el('tier'+i).oninput=()=>{settlement=-1;markPreset('');tiers.forEach((_,i)=>describe(i))}
})
function describe(i){
 const value=el('tier'+i).value.trim()
 const summary=value==='0'?'Yok.':/^\d+$/.test(value)?value+' eşya.':value
 el('hint'+i).textContent=tiers[i]+' eşya sayısı: '+summary+' Katalogda '+available().filter(item=>item.rarity===tiers[i]).length+' eşya var.'
}
function markPreset(name){
 for(const b of el('presets').children)b.setAttribute('aria-pressed',b.textContent===name)
}
function setCounts(values,name=''){
 values.forEach((v,i)=>{el('tier'+i).value=v;describe(i)})
 markPreset(name)
 el('error').textContent=''
}
for(const [name,values] of Object.entries(presets)){
 const b=document.createElement('button')
 b.textContent=name;b.onclick=()=>{settlement=settlements.indexOf(name);setCounts(values.map((v,i)=>available().some(item=>item.rarity===tiers[i])?v:0),name);refreshAll()};el('presets').append(b)
}
setCounts(defaults)
const ownerDetails=window.dukkanSahibiKur()
function roll(value){
 if(/^\d{1,4}$/.test(value))return Number(value)
 const match=/^(\d{1,2})z([1-9]\d{0,3})([+-]\d{1,4})?$/i.exec(value)
 if(!match||!Number(match[1]))throw Error('Eşya sayısı olarak 0, 5 veya 1z8-7 gibi bir değer girin.')
 let total=Number(match[3]||0)
 for(let i=0;i<Number(match[1]);i++)total+=1+Math.floor(Math.random()*Number(match[2]))
 return Math.max(0,total)
}
el('generate').onclick=()=>{
 el('error').textContent=''
 try{
 factors()
 const counts=tiers.map((_,i)=>roll(el('tier'+i).value.trim()))
 const details=ownerDetails()
 selected.clear()
 const missing=[]
 const eligible=available()
 counts.forEach((count,i)=>{
 const pool=eligible.filter(item=>item.rarity===tiers[i])
 for(let n=0;n<count;n++){
  if(!pool.length){missing.push(tiers[i]+': '+(count-n));break}
  const [item]=pool.splice(Math.floor(Math.random()*pool.length),1)
  selected.set(key(item),item)
 }
 })
 refreshAll()
 el('heading').textContent=shop
 el('owner').textContent='Dükkan sahibi · '+details.join(' · ')
 el('rolls').textContent=tiers.map((t,i)=>({t,i})).filter(({i})=>!['Derici','Genel Mağaza','Pazar Malları','Terzi','Yaycı / Okçu'].includes(shop)||i===0).map(({t,i})=>t+' '+counts[i]).join(' · ')
 el('notice').textContent=!counts.some(Boolean)?'Eşya sayıları sıfır. Eşya oluşturmak için en az bir nadirlik alanına sayı veya zar ifadesi gir.':!eligible.length?'Bu yerleşimde dükkana uygun eşya bulunamadı.':missing.length?'Katalogda yeterli eşya olmayan seçimler — '+missing.join(', ')+'.':''
 el('result').hidden=false;el('result').focus()
 }catch(err){el('error').textContent=err.message}
}

})();
