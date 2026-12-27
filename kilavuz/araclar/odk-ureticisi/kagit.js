const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const groupLabels={kimlik:'Fiziksel Görünüm',kisilik:'Kişilik',canlandirma:'Canlandırma',gecmis:'Geçmiş',sosyal:'Sosyal İlişkiler',gunluk:'Günlük Yaşam',ze:"ZE'ye Özel Bilgiler"};
const core=[['tur','Tür'],['soy','Soy'],['cinsiyet','Cinsiyet'],['yas','Yaş'],['yasGrubu','Yaş Grubu'],['boyut','Boyut'],['yerlesim','Yerleşim'],['ekonomikDurum','Ekonomik Durum'],['ahlakiYonelim','Ahlaki Yönelim'],['tutum','Tutum'],['meslek','Meslek'],['yasamDurumu','Yaşam Durumu'],['toplumsalKonum','Toplumsal Konum'],['dovusDeneyimi','Dövüş Deneyimi']];
export function renderOdk(root,{current,engine,options=engine.secenekler(),player=false,lockButton=null,reroll=null,bagAc=null}){
function section(title,g,container){let s=el('section','section'+(g==='ze'?' ze':'')),h=el('div','odk-section-title'),b=el('div','section-body');h.append(el('h3','',title));if(!player&&reroll&&['kimlik','kisilik','canlandirma','gecmis','sosyal','gunluk','ze'].includes(g)){let r=el('button','reroll','↻ Yenile');r.type='button';r.disabled=!current;r.setAttribute('aria-label',title+' bölümünü yeniden üret');r.onclick=()=>reroll(g);h.append(r)}s.append(h);if(g==='ze')s.append(el('p','private-note','Yalnızca Zindan Efendisi içindir. Bu bilgiler doğrulanana kadar kurgu önerisidir.'));s.append(b);container.append(s);return b}
function datum(parent,title,values,path=null){values=(Array.isArray(values)?values:[values]).filter(x=>x!=null&&x!=='');if(!values.length)return;const pairedTrait=['kisilik.Olumlu Kişilik Özellikleri','kisilik.Olumsuz Kişilik Özellikleri'].includes(path);let d=el('div','datum'+(!pairedTrait&&(values.some(v=>String(v).length>110)||values.length>2)?' long':''));d.append(el('div','datum-title',title));if(values.length>1){let list=el('ul');for(let v of values)list.append(el('li','',v));d.append(list)}else d.append(el('p','',values[0]));if(path&&!player&&lockButton)d.append(lockButton(path));parent.append(d)}
function formatRow(r){let main=r.metin??r.ad??r.baslik??'';let details=[];for(let [k,t] of Object.entries({baslangic_ipucu:'Başlangıç',engel_veya_belirsizlik:'Engel veya belirsizlik',olasi_sonuc:'Olası sonuç',dogruluk_durumu:'Doğruluk durumu',gunluk_gider:'Günlük gider'}))if(r[k])details.push(t+': '+r[k]);return [main,...details].filter(Boolean).join(' — ')}
const coreValue=(k,key)=>key==='meslek'?k.meslek?.ad:key==='yas'?k.yas+' yaş':k[key];
function renderEmpty(root){
 const head=el('div','identity-head');
 head.append(el('div','datum-title','İsim'),el('h2','','-'));
 root.append(head);
 const fill=(body,labels)=>labels.forEach(label=>datum(body,label,'-'));
 const physical=options.alanlar.kimlik.filter(c=>!['Tür','Soy','Cinsiyet','Yaş Grubu'].includes(c));
 const identity=section('Kimlik','identity',root);
 if(player){
  fill(identity,['Tür','Soy','Cinsiyet','Yaş','Boy','Boyut','Meslek']);
  fill(section('Fiziksel Görünüm','kimlik',root),physical);
  return;
 }
 fill(identity,[...core.map(([,label])=>label),'İsim Okunuşu','Çalışma Yeri','Hizmeti','Eski Meslek']);
 for(const [g,title] of Object.entries(groupLabels)){
  const body=section(title,g,root);
  let labels=options.alanlar[g];
  if(g==='kimlik')labels=['Boy','Ağırlık','Anatomi',...physical];
  if(g==='gunluk')labels=['Meslek Deneyimi',...labels.filter(c=>c!=='Mesleğindeki Deneyimi')];
  if(g==='ze')labels=['Hikayedeki Rolü',...labels.filter(c=>!['Hikayedeki Rolü','Görev ve Macera Kancaları'].includes(c)),'Bağlantı Önerisi'];
  fill(body,labels);
 }
}
root.replaceChildren();if(!current){renderEmpty(root);return;}const k=current.kimlik,p=engine.oyuncuGorunumu(current),head=el('div','identity-head'),line=el('div','name-line');line.append(el('h2','',player?p.kimlik.ad:k.isim.tamAd));if(!player&&lockButton)line.append(lockButton('kimlik.isim'));head.append(line);head.append(el('p','subtitle',[k.tur,k.soy,k.cinsiyet,k.yas+' yaş',k.meslek?.ad??(player?null:k.yasamDurumu)].filter(Boolean).join(' · ')));if(!player&&k.isim.anlam)head.append(el('p','meaning',k.isim.anlam));if(!player){let chips=el('div','chips');for(const txt of [current.ze.rol,k.tutum,k.yerlesim])if(txt)chips.append(el('span','chip',txt));head.append(chips)}root.append(head);
if(player){let b=section('Kimlik','identity',root);for(let [key,name] of [['tur','Tür'],['soy','Soy'],['cinsiyet','Cinsiyet'],['yas','Yaş'],['boyCm','Boy'],['boyut','Boyut'],['meslek','Meslek']])datum(b,name,key==='boyCm'&&p.kimlik[key]!=null?p.kimlik[key]+' cm':p.kimlik[key]);let g=section('Fiziksel Görünüm','kimlik',root);for(let [c,vs] of Object.entries(p.gorunum))datum(g,c,vs);return}
let b=section('Kimlik','identity',root);for(let [key,name] of core)datum(b,name,coreValue(k,key),'kimlik.'+key);datum(b,'İsim Okunuşu',k.isim.okunus);if(k.meslek){datum(b,'Çalışma Yeri',k.meslek.calismaYeri);datum(b,'Hizmeti',k.meslek.hizmet)}datum(b,'Eski Meslek',k.eskiMeslek?.ad);
for(let g of ['kimlik','kisilik','canlandirma','gecmis','sosyal','gunluk','ze']){let rows=Object.entries(current.alanlar).filter(([path,rs])=>path.startsWith(g+'.')&&rs.length&&!['ze.Hikayedeki Rolü','ze.Görev ve Macera Kancaları'].includes(path));if(!rows.length&&g!=='kimlik'&&g!=='ze')continue;let sec=section(groupLabels[g],g,root);if(g==='kimlik'){datum(sec,'Boy',k.boyCm==null?null:k.boyCm+' cm','kimlik.boyCm');datum(sec,'Ağırlık',k.agirlikKg==null?null:k.agirlikKg+' kg','kimlik.agirlikKg');datum(sec,'Anatomi',k.anatomi)}if(g==='ze')datum(sec,'Hikayedeki Rolü',current.ze.rol,'ze.rol');if(g==='gunluk'&&k.meslekDeneyimYili!=null)datum(sec,'Meslek Deneyimi',k.meslekDeneyimYili+' yıl','gunluk.Mesleğindeki Deneyimi');for(let [path,rs] of rows){let c=path.split('.').slice(1).join('.');if(g==='gunluk'&&c==='Mesleğindeki Deneyimi')continue;if(path==='sosyal.Hane Bağları'&&bagAc){const d=el('div','datum long'),ul=el('ul');d.append(el('div','datum-title',c));for(const r of rs){const li=el('li'),b=el('button','odk-bag',r.metin);b.type='button';b.onclick=()=>bagAc(r.id);li.append(b);ul.append(li)}d.append(ul);sec.append(d)}else datum(sec,c,rs.map(formatRow),path)}if(g==='ze'&&current.ze.oruntu)datum(sec,'Bağlantı Önerisi',[current.ze.oruntu.baslik,current.ze.oruntu.kurguBaglami]);}
if(current.denetim.uyarilar.length){let warn=el('div','warning');warn.append(el('strong','','ZE doğrulaması'));let ul=el('ul');for(let w of current.denetim.uyarilar)ul.append(el('li','',w));warn.append(ul);root.append(warn)}}

export function odkMetni(root){return [...root.querySelectorAll('h2,h3,.subtitle,.meaning,.datum-title,.datum p,.datum li,.private-note,.warning')].map(e=>e.textContent.trim()).join('\n')}
