window.dukkanSahibiKur=()=>{
const el=id=>document.getElementById(id)
const pick=list=>list[Math.floor(Math.random()*list.length)]
const ownerData=window.dukkanAraci.sahipVerileri
const species=Object.keys(ownerData)
const traits=['Pazarlığı bilmeceyle açar','Her alışverişi defterine işler','Eski yol hikayeleri anlatır','Konuşurken parmaklarıyla ritim tutar','Sabırlı ve titizdir','Müşterilerini isimleriyle hatırlar','Sözünü sakınmaz','Her sabah tezgahını aynı sırayla dizer']
const genders=['Kadın','Erkek','İkili cinsiyet dışında','Belirtilmemiş']
function randomName(tur,gender=''){
 const records=ownerData[tur].isimler
 const g=gender.trim().toLocaleLowerCase('tr')
 const code=g==='erkek'?'e':g==='kadın'?'k':g==='ikili cinsiyet dışında'?'b':null
 const pool=code?records.filter(([,c])=>c===code||c==='b'):records
 const [name,kind]=pick(pool)
 return {name,gender:gender.trim()||(kind==='b'?pick(['Kadın','Erkek']):kind==='e'?'Erkek':'Kadın')}
}
function age(tur){
 const {enAz,enCok}=ownerData[tur]
 return enAz+Math.floor(Math.random()*(enCok-enAz+1))
}
function randomOwner(){
 const tur=pick(species),person=randomName(tur)
 return [person.name,tur,age(tur)+' yaşında',person.gender,pick(traits)]
}
// Elle girilen alanları sakla. Yalnızca zarla üretilmiş alanlar tür veya cinsiyet değişince uyarlanır.
const rolled={name:false,age:false}
function rollName(){
 const person=randomName(el('species').value,el('gender').value)
 el('name').value=person.name
 if(!el('gender').value.trim())el('gender').value=person.gender
 rolled.name=true
}
function rollAge(){el('age').value=age(el('species').value);rolled.age=true}
function updateSpecies(){
 if(rolled.name)rollName()
 if(rolled.age)rollAge()
}
const generators={name:rollName,age:rollAge,species:()=>{const next=pick(species);if(next!==el('species').value){el('species').value=next;updateSpecies()}},gender:()=>{el('gender').value=pick(genders);if(rolled.name)rollName()},trait:()=>el('trait').value=pick(traits)}
for(const [id,label] of Object.entries({species:'Tür',name:'İsim',age:'Yaş',gender:'Cinsiyet',trait:'Karakteristik özellik'})){
 const wrapper=document.createElement('div')
 const options=id==='species'?species:null
 wrapper.innerHTML='<label for="'+id+'">'+label+'</label><div class="field">'+(options?'<select id="'+id+'">'+options.map(s=>'<option>'+s+'</option>').join('')+'</select>':'<input id="'+id+'" '+(id==='age'?'type="number" min="1" step="1"':'')+'>')+'<button aria-label="'+label+' için zar at">⚄</button></div>'
 wrapper.querySelector('button').onclick=generators[id]
 el('fields').append(wrapper)
}
el('species').value='İnsan'
el('species').addEventListener('change',updateSpecies)
for(const id of ['name','age'])el(id).addEventListener('input',()=>rolled[id]=false)
el('gender').addEventListener('change',()=>{if(rolled.name)rollName()})
updateSpecies()
function mode(manual){
 el('fields').hidden=!manual
 el('custom').setAttribute('aria-pressed',manual)
 el('auto').setAttribute('aria-pressed',!manual)
}
el('auto').onclick=()=>mode(false);el('custom').onclick=()=>mode(true);mode(false)
return ()=>{
 let details
 if(el('fields').hidden){details=randomOwner()}
 else{
 for(const id of Object.keys(generators)){if(!el(id).value.trim()||!el(id).checkValidity()){el(id).focus();throw Error('Dükkan sahibinin tüm alanlarını doldurun veya yanlarındaki zarı kullanın.')}}
 details=['name','species','age','gender','trait'].map(id=>el(id).value+(id==='age'?' yaşında':''))
 }
 return details
}
}
