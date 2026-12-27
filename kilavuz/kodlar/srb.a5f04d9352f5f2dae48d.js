function srbBase(){return document.querySelector('[data-srb-home]').getAttribute('href')}
function srbSiteURL(url){return srbBase().slice(0,-'sistem-referans-belgesi/'.length)+url.replace(/^\//,'')}
function srbChapterURL(chapter){return srbBase()+chapter.id+'/'}
function srbReference(id){
 const chapter=SRB.chapters.find(c=>c.id===id);if(chapter)return srbChapterURL(chapter);
 for(const c of SRB.chapters){if(c.sections.some(s=>s.id===id))return srbChapterURL(c)+'#'+id}
 const ref=SRB.references[id];return ref?.url?srbSiteURL(ref.url):null;
}
function srbInline(text){
 const plain=t=>t.split(/(\*\*[^*]+\*\*|~~[^~]+~~)/g).map(part=>part.startsWith('**')?'<strong>'+linked(part.slice(2,-2),'',false,true,true)+'</strong>':part.startsWith('~~')?'<s>'+linked(part.slice(2,-2),'',false,true,true)+'</s>':linked(part,'',false,true,true)).join('');let html='',last=0;
 for(const m of text.matchAll(/\[\[([^|]+)\|([^\]]+)\]\]/g)){
  html+=plain(text.slice(last,m.index));const href=srbReference(m[1]);
  const target=SRB.chapters.flatMap(c=>c.sections).find(s=>s.id===m[1]);const entry=href?(ENTRIES.find(e=>e.url===href)||ENTRIES.find(e=>e.slug===m[1].replace(/^entry-/,''))||(target&&ENTRIES.find(e=>e.name===target.title&&(e.category==='ekipman'||(m[1].startsWith('srb-ustalik-')&&e.type==='Ustalık Özelliği'))))):null;
  const preview=entry?` class="term" data-term="${esc(entry.slug)}"`:'';
  html+=href?`<a${preview} href="${esc(href)}">${esc(m[2])}</a>`:`<span data-srb-reference="${esc(m[1])}">${esc(m[2])}</span>`;
  last=m.index+m[0].length;
 }
 return contentLinkPolicy(html+plain(text.slice(last)));
}
function srbBlocks(blocks){
 let result='',ordered=false;
 for(const b of blocks){
  const cellHTML=cell=>srbUnlink(srbInline(cell),b.unlink);
  if(b.kind!=='step'&&ordered){result+='</ol>';ordered=false}
  if(b.kind==='pdf'){result+=`<figure class="srb-pdf"><img src="${esc(srbSiteURL(b.preview))}" alt="${esc(b.title)} önizlemesi" width="${b.width}" height="${b.height}" loading="lazy"><figcaption><a class="srb-pdf-download" href="${esc(srbSiteURL(b.url))}" download aria-label="${esc(b.title)} — PDF İndir">PDF İndir</a></figcaption></figure>`;continue}
  if(b.kind==='callout'){result+='<aside class="srb-callout"><p>'+srbInline(b.text)+'</p></aside>';continue}
  if(b.kind==='list'){result+='<ul>'+b.items.map(item=>'<li>'+srbInline(item)+'</li>').join('')+'</ul>';continue}
  if(b.kind==='table'){
   if(b.layout==='spell-progression'){
    const slotCount=b.slotCount===5?5:9;const fixedCount=b.headers.length-slotCount;const fixed=b.headers.slice(0,fixedCount).map(h=>`<th scope="col" rowspan="2">${esc(h)}</th>`).join('');
    result+=`<div class="srb-table-wrap" tabindex="0" role="region" aria-label="Sınıf özellikleri ve büyü yuvaları"><table class="srb-table srb-spell-progression${fixedCount===6?' srb-druid-progression':''}"><thead><tr>${fixed}<th colspan="${slotCount}" scope="colgroup">Büyü Seviyesine Göre Büyü Yuvaları</th></tr><tr>${b.headers.slice(fixedCount).map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((row,rowIndex)=>(b.spacerBeforeRows?.includes(rowIndex)?`<tr class="srb-table-spacer" aria-hidden="true"><td colspan="${b.headers.length}"></td></tr>`:'')+`<tr>${row.map((cell,i)=>i===0?`<th scope="row">${cellHTML(cell)}</th>`:`<td>${cellHTML(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;continue;
   }
   result+=`<div class="srb-table-wrap" tabindex="0" role="region" aria-label="${esc(b.headers.join(', '))}"><table class="srb-table${b.layout==='xp-budget'?' srb-xp-budget':''}">${b.caption?`<caption>${esc(b.caption)}</caption>`:''}<thead><tr>${b.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map((row,rowIndex)=>(b.spacerBeforeRows?.includes(rowIndex)?`<tr class="srb-table-spacer" aria-hidden="true"><td colspan="${b.headers.length}"></td></tr>`:'')+`<tr>${row.map((cell,i)=>i===0?`<th scope="row">${cellHTML(cell)}</th>`:`<td>${cellHTML(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;continue;
  }
  if(b.kind==='step'&&!ordered){result+=Number.isInteger(b.start)&&b.start>1?`<ol start="${b.start}">`:'<ol>';ordered=true}
  const content=(b.label?`<strong>${esc(b.label)}</strong> `:'')+srbInline(b.text);
  result+=b.kind==='step'?`<li>${content}</li>`:`<p${b.align==='center'?' class="srb-formula"':''}>${content}</p>`;
 }
 return contentLinkPolicy(result+(ordered?'</ol>':''));
}
function srbTOC(sections){
 const render=s=>{const children=sections.filter(x=>x.parent===s.id);const link=`<a class="srb-toc-link" href="#${s.id}">${esc(s.title)}</a>`;
 if(s.navGroups){const groups=s.navGroups.map(g=>{const target=sections.find(x=>x.id===g.id);return target?render(target):`<span class="srb-toc-pending" aria-disabled="true" title="Bu kısım henüz aktarılmadı">${esc(g.title)}</span>`}).join('');return `<details class="srb-class-nav"><summary>${link}</summary><div>${groups}</div></details>`}
 return children.length?`<details class="srb-branch"><summary>${link}</summary><div>${children.map(render).join('')}</div></details>`:link};
 const roots=sections.filter(s=>!s.parent&&(s.kind!=='intro'||s.toc)&&s.kind!=='callout');if(roots.some(s=>s.navGroups))roots.sort((a,b)=>a.title.localeCompare(b.title,'tr'));return roots.map(render).join('');
}
function srbSelectBranch(menus,link){
 for(const menu of menus)menu.open=!!link&&menu.contains(link);
}
function srbToggleBranch(menus,menu){
 const opening=!menu.open;
 for(const other of menus){
  if(menu.contains(other)||(opening&&other.parentElement===menu.parentElement)){
   other.open=false;for(const nested of other.querySelectorAll('details'))nested.open=false;
  }
 }
 menu.open=opening;
}
function srbUnlink(html,rule,keepLinks=[],terms=[]){
 if(!rule&&!terms.length)return html;
 return html.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g,(anchor,label,index)=>{
  if(rule==='all')return label;
  if(keepLinks.some(id=>anchor.includes('href="'+esc(srbReference(id))+'"')))return anchor;
  const text=label.replace(/<[^>]*>/g,'').toLocaleLowerCase('tr');
  if(Array.isArray(rule)&&rule.some(term=>text.startsWith(term)))return label;
  if(linkProtected(html,index))return anchor;
  const slug=anchor.match(/data-term="([^"]+)"/)?.[1];
  return rule===true||terms.includes(slug)?label:anchor;
 });
}
// Keep the first reference to each destination within one heading's content.
// Inflected glossary labels share a destination, so they are counted together.
function srbUniqueLinks(html,repeat=false){
 if(repeat)return html;
 const seen=new Set();
 return html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/g,(anchor,attrs,label,index)=>{
  const href=attrs.match(/\bhref="([^"]*)"/);if(!href)return anchor;
  if(seen.has(href[1])&&!linkProtected(html,index))return label;
  seen.add(href[1]);return anchor;
 });
}
function srbSection(s){const inherited=SRB.chapters.find(c=>c.sections.some(x=>x.id===s.id))?.unlinkTerms||[];const level=s.kind==='minorheading'?4:s.kind==='subheading'?3:2;return `<section id="${s.id}" class="srb-section srb-${s.kind}">${s.kind==='intro'?'':`<h${level}>${esc(s.title)}</h${level}>`}${srbUniqueLinks(srbUnlink(srbBlocks(s.blocks),s.unlink,s.keepLinks,[...inherited,...(s.unlinkTerms||[])]),s.repeatLinks)}</section>`}
function srbIndex(){

 const a=(name,url)=>`<a href="${esc(url)}">${esc(name)}</a>`;
 const pending=name=>`<span class="srb-pending" title="Bu bölüm henüz eklenmedi">${esc(name)}</span>`;
 const group=(name,url,items)=>`<section class="srb-index-group"><h3>${url?a(name,url):pending(name)}</h3><ul>${items.map(item=>`<li>${item}</li>`).join('')}</ul></section>`;
 const category=(name,key)=>group(name,srbSiteURL('/'+key+'/'),ENTRIES.filter(e=>e.category===key).sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(e=>a(e.name,e.url)));
 const dmChapter=c=>group(c.title,srbChapterURL(c),c.sections.filter(s=>s.kind==='heading').map(s=>a(s.title,srbChapterURL(c)+'#'+s.id)));
 const dmMainIds=['ze-temel-bilgiler','srb-ze-kurallar-ve-tasarim','srb-ze-buyulu-esyalar'];
 const dmColumns=dmMainIds.map(id=>`<div>${dmChapter(SRB.chapters.find(c=>c.id===id))}</div>`).join('')+`<div>${SRB.chapters.filter(c=>c.audience==='ze'&&!dmMainIds.includes(c.id)).map(dmChapter).join('')}${group('Kurallar Sözlüğü',srbSiteURL('/kurallar-sozlugu/'),[])}${group("A’dan Z’ye Büyülü Eşyalar",srbSiteURL('/buyulu-esyalar/'),[])}</div>`;
 const first=SRB.chapters[0];
 if(!main.firstElementChild) main.innerHTML=crumb('Sistem Referans Belgesi')+`<h1 class="page-title">Sistem Referans Belgesi</h1><section class="srb-index-band"><h2>Oyuncular</h2><div class="srb-index-columns"><div>${SRB.chapters.filter(c=>c.audience!=='ze'&&!['karakter-olusturma','karakter-siniflari','karakter-kokenleri','marifetler','ekipman','srb-buyu'].includes(c.id)).map(c=>group(c.title,srbChapterURL(c),c.sections.filter(s=>s.kind==='heading').map(s=>a(s.title,srbChapterURL(c)+'#'+s.id)))).join('')}${group('Karakter Oluşturma',srbReference('karakter-olusturma'),SRB.chapters.find(c=>c.id==='karakter-olusturma').sections.filter(s=>s.kind==='heading'||['sinif-secimi','kokenini-belirle','dil-secimi','kabiliyet-puanlarini-belirle','ahlaki-yonelim-secimi','ayrintilari-tamamla'].includes(s.id)).map(s=>a(s.title,srbReference(s.id))))}</div><div>${group('Karakter Sınıfları',srbReference('karakter-siniflari'),SRB.chapters.find(c=>c.id==='karakter-siniflari').sections.filter(s=>s.toc).sort((a,b)=>a.title.localeCompare(b.title,'tr')).map(s=>a(s.title,srbReference(s.id))))}</div><div>${group('Karakter Kökenleri',srbReference('karakter-kokenleri'),[a('Köken Bileşenleri',srbReference('koken-bilesenleri')),a('Karakter Geçmişleri',srbReference('karakter-gecmisleri')),a('Karakter Türleri',srbReference('karakter-turleri')),a('Geçmiş Açıklamaları',srbReference('gecmis-aciklamalari')),a('Tür Açıklamaları',srbReference('tur-aciklamalari'))])}${group('Marifetler',srbReference('marifetler'),['koken-marifetleri','genel-marifetler','dovus-stili-marifetleri','destansi-lutuf-marifetleri'].map(id=>a(SRB.chapters.find(c=>c.id==='marifetler').sections.find(s=>s.id===id).title,srbReference(id))))}</div><div>${group('Ekipman',srbReference('ekipman'),['sikkeler','srb-silahlar','srb-silah-ozellikleri','srb-ustalik-ozellikleri','srb-zirhlar','srb-aletler','srb-macera-ekipmanlari','srb-binekler-ve-tasitlar','srb-buyuk-tasitlar','srb-hizmetler','buyulu-esyalar','srb-ekipman-uretimi'].map(id=>a(SRB.chapters.find(c=>c.id==='ekipman').sections.find(s=>s.id===id).title,srbReference(id))))}${group('Büyü',srbReference('srb-buyu'),[...['srb-buyu-kazanmak','srb-buyu-yapmak'].map(id=>a(SRB.chapters.find(c=>c.id==='srb-buyu').sections.find(s=>s.id===id).title,srbReference(id))),a('Büyü Açıklamaları',srbSiteURL('/buyu/'))])}${group('Kurallar Sözlüğü',srbSiteURL('/kurallar-sozlugu/'),[])}</div></div></section><section class="srb-index-band"><h2>Zindan Efendileri</h2><div class="srb-index-columns srb-dm-columns">${dmColumns}</div></section>`;
}
function srbPage(id){
 if(!id){srbIndex();return}
 const c=SRB.chapters.find(c=>c.id===id);if(!c){if(!main.firstElementChild) main.innerHTML=crumb('Sistem Referans Belgesi')+`<h1 class="page-title">Bölüm bulunamadı</h1><a href="${srbBase()}">İçindekilere dön</a>`;return}

 const position=SRB.chapters.indexOf(c),previous=SRB.chapters[position-1],next=SRB.chapters[position+1];
 const pager=()=>`<div class="srb-pager">${previous?`<a href="${srbChapterURL(previous)}">← ${esc(previous.title)}</a>`:'<span></span>'}<a href="${srbBase()}">İçindekiler</a>${next?`<a href="${srbChapterURL(next)}">${esc(next.title)} →</a>`:'<span></span>'}</div>`;
 const toc=srbTOC(c.sections);
 const classChapter=c.id==='karakter-siniflari';
 const sidePager=classChapter?`<nav class="srb-side-pager" aria-label="Bölüm geçişi">${previous?`<a href="${srbChapterURL(previous)}">‹ Önceki Bölüm</a>`:''}<a href="${srbBase()}" aria-label="SRB İçindekiler">İçindekiler</a>${next?`<a href="${srbChapterURL(next)}">Sonraki Bölüm ›</a>`:''}</nav>`:'';
 const sideTOC=classChapter?`<nav class="srb-toc srb-class-toc" aria-label="Sınıflar">${toc}</nav>`:`<details class="srb-toc" open><summary class="srb-toc-toggle">Bölüm İçindekiler</summary><div>${toc}</div></details>`;
 if(!main.firstElementChild) main.innerHTML=crumb(`<a href="${srbBase()}">Sistem Referans Belgesi</a> / ${esc(c.title)}`)+`<div class="srb-reader"><aside class="srb-sidebar">${sidePager}<a class="srb-chapter-name" href="#srb-chapter-top">${esc(c.title)}</a>${sideTOC}</aside><article class="srb-article">${pager()}<h1 id="srb-chapter-top">${esc(c.title)}</h1>${c.sections.map(srbSection).join('')}${id==='srb-ze-buyulu-esyalar'?'<p><a href="/buyulu-esyalar/">A’dan Z’ye Büyülü Eşyalar</a></p>':''}${pager()}</article></div>`;
 const links=[...main.querySelectorAll('.srb-toc-link')],sections=[...main.querySelectorAll('.srb-section')];
 const classMenus=[...main.querySelectorAll('.srb-class-nav')];
 let selectedClass=null;
 function selectClass(menu){
  if(menu===selectedClass)return;
  for(const other of classMenus){other.open=false;for(const nested of other.querySelectorAll('details'))nested.open=false}
  selectedClass=menu;if(menu)menu.open=true;
 }
 for(const menu of classMenus)menu.querySelector('summary').addEventListener('click',e=>{
  if(e.target.closest('a'))return;
  e.preventDefault();if(menu.open){menu.open=false;for(const nested of menu.querySelectorAll('details'))nested.open=false}else{selectClass(menu);menu.open=true}
 });
 const branchMenus=classChapter?[]:[...main.querySelectorAll('.srb-branch')];
 let markedId=null;
 for(const menu of branchMenus)menu.querySelector('summary').addEventListener('click',e=>{
  if(e.target.closest('a'))return;
  e.preventDefault();e.stopPropagation();srbToggleBranch(branchMenus,menu);
 });
 const sidebar=main.querySelector('.srb-sidebar'),chapterTop=main.querySelector('.srb-chapter-name');
 const targets=new Map(links.map(link=>[gezinmeHash(link.hash),link]));
 const source=new Map(c.sections.map(s=>[s.id,s]));
 function visibleId(id){
  let current=id;
  while(current&&current!=='srb-chapter-top'){
   if(targets.has(current))return current;
   current=source.get(current)?.parent;
  }
  const index=sections.findIndex(s=>s.id===id);
  for(let i=index-1;i>=0;i--)if(targets.has(sections[i].id))return sections[i].id;
  return 'srb-chapter-top';
 }
 function mark(id,force=false){
  id=visibleId(id);
  if(!force&&markedId===id)return;
  const activeLink=targets.get(id);
  selectClass(activeLink?.closest('.srb-class-nav')||null);
  if(!classChapter)srbSelectBranch(branchMenus,activeLink);
  markedId=id;
  for(const link of [chapterTop,...links]){
   const active=gezinmeHash(link.hash)===id;
   link.classList.toggle('active',active);
   if(active){
    link.setAttribute('aria-current','location');
    for(let parent=link.parentElement;parent&&parent!==main;parent=parent.parentElement)if(parent.tagName==='DETAILS'&&(classChapter||force))parent.open=true;
   }else link.removeAttribute('aria-current');
  }
  let visible=activeLink||chapterTop;
  for(let parent=visible.parentElement;parent&&parent!==sidebar;parent=parent.parentElement)if(parent.tagName==='DETAILS'&&!parent.open)visible=parent.querySelector('summary');
  gezinmeSatiriniGoster(sidebar,visible);
 }
 history.scrollRestoration='manual';
 let queued=false,navigatingTo=null,hedefZamani=0;
 function track(){
  queued=false;if(navigatingTo)return;
  if(scrollY<40){mark('srb-chapter-top');return}
  const current=gezinmeBolumu(sections,innerHeight*.25,innerHeight,innerHeight+scrollY>=document.documentElement.scrollHeight-4);
  mark(current?.id||'srb-chapter-top');
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(track)}}
 function cancelTarget(){navigatingTo=null;clearTimeout(hedefZamani);schedule()}
 window.addEventListener('scroll',schedule,{passive:true});
 window.addEventListener('scrollend',()=>{navigatingTo=null;clearTimeout(hedefZamani)});
 window.addEventListener('wheel',cancelTarget,{passive:true});
 window.addEventListener('touchstart',cancelTarget,{passive:true});
 window.addEventListener('keydown',event=>{if(['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '].includes(event.key)&&!event.target.closest('input,select,textarea,button,summary'))cancelTarget()});
 window.addEventListener('resize',cancelTarget);
 new ResizeObserver(schedule).observe(main.querySelector('.srb-article'));schedule();
 function jump(id,record=false){
  clearTimeout(hedefZamani);
  if(id==='srb-chapter-top'){navigatingTo=null;selectClass(null);mark(id,true);if(record&&location.hash!=='#'+id)history.pushState(null,'','#'+id);window.scrollTo({top:0,behavior:'instant'});return true}
  const section=sections.find(s=>s.id===id);if(!section)return false;
  navigatingTo=id;
  mark(id,true);if(record&&location.hash!=='#'+id)history.pushState(null,'','#'+id);
  window.scrollTo({top:Math.max(0,window.scrollY+section.getBoundingClientRect().top-(parseFloat(getComputedStyle(section).scrollMarginTop)||0)),behavior:'instant'});
  hedefZamani=setTimeout(()=>{navigatingTo=null},150);return true;
 }
 main.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||!normalTiklama(e))return;const url=new URL(a.href,location.href);if(url.origin!==location.origin||url.pathname!==location.pathname||!url.hash)return;const id=gezinmeHash(url.hash);if(!jump(id,true))return;e.preventDefault()});
 window.addEventListener('popstate',()=>requestAnimationFrame(()=>jump(gezinmeHash(location.hash)||'srb-chapter-top')));
 requestAnimationFrame(()=>jump(gezinmeHash(location.hash)||'srb-chapter-top'));
}
