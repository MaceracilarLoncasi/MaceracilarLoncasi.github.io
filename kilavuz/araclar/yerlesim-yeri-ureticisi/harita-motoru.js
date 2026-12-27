// Maceracılar Loncası özgün topografik yerleşim motoru, v3.
// Hazır görsel veya başka bir harita üreticisinin kodu kullanılmaz.
export const HARITA_SURUMU=3;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0;}
function rng(s){let h=hash(s);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296}}
const name=s=>String(s??'').toLocaleLowerCase('tr');
export const mekanBicimi=y=>{
 const t=y.tip,ad=name(y.tur)+' '+name(y.ad);
 if(t==='kale'||t==='garnizon'||/\bkale\b|hisar/.test(ad))return 'kale';
 if(t==='tapinak'||y.kategori==='İnanç')return 'tapinak';
 if(t==='nobet')return 'kule';
 if(t==='pazar')return 'pazar';
 if(['iskele','liman','gemi'].includes(t))return 'liman';
 if(t==='degirmen')return 'degirmen';
 if(['ciftlik','mandira','maden','tasocagi'].includes(t))return 'uretim';
 if(['yonetim','akademi','lonca','kutuphane','hamam','sifaci'].includes(t))return 'kamusal';
 return 'dukkan';
};
function tercih(y,slot,w,h){
 const b=mekanBicimi(y), cx=w/2,cy=h/2;
 const merkez=Math.hypot((slot.x-cx)/w,(slot.y-cy)/h);
 const kenar=Math.min(slot.x/w,1-slot.x/w,slot.y/h,1-slot.y/h);
 const konum=name(y.konum);
 if(b==='liman')return -slot.x/w*4+merkez*.1;
 if(b==='kale'||b==='kule'||b==='uretim'||konum.includes('dışına')||konum.includes('orman')||konum.includes('tarım'))return kenar*3;
 if(b==='kamusal'||b==='tapinak'||b==='pazar'||konum.includes('merkez'))return merkez*3;
 if(konum.includes('ana yol'))return Math.min(Math.abs(slot.x-cx)/w,Math.abs(slot.y-cy)/h)*3;
 return .3*merkez;
}
export function haritaOlustur(veri){
 const a=veri.ayar??{},seed=String(a.tohum??'lonca')+'/harita-v1',r=rng(seed);
 const yerler=veri.yerler??[],haneler=veri.haneler??[];
 const konutAdet=Math.min(haneler.length,320),gruplu=haneler.length>konutAdet;
 const toplam=yerler.length+konutAdet,plaza=toplam>=12;
 const blokSayisi=Math.max(1,Math.ceil(toplam/4)+(plaza?1:0)+(toplam>8&&toplam<100?Math.ceil(toplam/16):0));
 const sutun=Math.max(1,Math.ceil(Math.sqrt(blokSayisi*1.3))),satir=Math.max(1,Math.ceil(blokSayisi/sutun));
 const bw=112,bh=90, yol=18,ana=30,margin=120;
 const xmid=Math.floor(sutun/2),ymid=Math.floor(satir/2);
 const xs=[margin],ys=[margin];
 for(let i=1;i<sutun;i++)xs.push(xs[i-1]+bw+(i===xmid?ana:yol));
 for(let i=1;i<satir;i++)ys.push(ys[i-1]+bh+(i===ymid?ana:yol));
 const sol=xs[0],ust=ys[0],sag=xs.at(-1)+bw,alt=ys.at(-1)+bh;
 const W=sag+margin+50,H=alt+margin;
 const merkezX=sutun>1?xs[xmid]-(xmid===0?0:ana/2):sol+bw/2;
 const merkezY=satir>1?ys[ymid]-(ymid===0?0:ana/2):ust+bh/2;
 const cografya=new Set(a.araziler??[]);
 const ada=a.kiyi==='ada'||cografya.has('ada'),su=ada||a.kiyi==='deniz'||a.nehir||a.gol||['deniz-kiyisi','akarsu-kiyisi','gol-kiyisi','vaha','bataklik'].some(x=>cografya.has(x));
 const deniz=ada||a.kiyi==='deniz'||cografya.has('deniz-kiyisi');
 const nehir=!deniz&&(a.nehir||cografya.has('akarsu-kiyisi'));
 const palette=a.iklim==='col'||a.iklim==='kurak'||cografya.has('col')?'kurak':['kutup','tundra','subarktik','soguk'].includes(a.iklim)?'soguk':cografya.has('yeralti')?'yeralti':a.iklim==='ekvatoral'||a.iklim==='muson'?'nemli':'iliman';
 const bloklar=[],slots=[],roads=[],kirsal=toplam<100&&!a.sur;
 const plazaX=Math.floor((sutun-1)/2),plazaY=Math.floor((satir-1)/2);
 for(let j=0;j<satir;j++)for(let i=0;i<sutun;i++){
  const x=xs[i],y=ys[j],p=plaza&&i===plazaX&&j===plazaY;
  bloklar.push({x,y,w:bw,h:bh,plaza:p});
  if(!p)for(let row=0;row<2;row++)for(let col=0;col<2;col++){
   const cx=x+28+col*56+(r()-.5)*(kirsal?14:4),cy=y+22.5+row*45+(r()-.5)*(kirsal?10:3);
   slots.push({x:cx,y:cy,blok:j*sutun+i,row,col,index:slots.length});
  }
 }
 // Reserve only existing places, then fill with actual household records/groups.
 const binalar=[],bos=slots.slice(),sec=(item,tip,i)=>{
  let idx=0,min=Infinity;
  for(let j=0;j<bos.length;j++){
   const s=bos[j],p=tip==='yer'?tercih(item,s,W,H):Math.hypot((s.x-W/2)/W,(s.y-H/2)/H)*.3;
   const score=p+rng(seed+'/'+item.id+'/'+s.index)()*.65;
   if(score<min){min=score;idx=j}
  }
  const s=bos.splice(idx,1)[0];if(!s)throw new Error('Harita parseli bulunamadı.');
  const b=tip==='yer'?mekanBicimi(item):'konut',rr=rng(seed+'/bina/'+item.id),buyuk=['kale','tapinak','kamusal','pazar','liman'].includes(b);
  const w=buyuk?42+rr()*4:tip==='yer'?34+rr()*8:27+rr()*13,h=buyuk?32+rr()*3:tip==='yer'?26+rr()*7:22+rr()*9;
  const olcek=kirsal?.76:.84;
  binalar.push({id:item.id,tip,bicim:b,ad:item.ad,x:s.x-w*olcek/2,y:s.y-h*olcek/2,w:w*olcek,h:h*olcek,blok:s.blok,no:tip==='yer'?i+1:null,grup:item.grup??null,renk:Math.floor(rr()*4),yon:rr()<.78?'yatay':'dikey',row:s.row,col:s.col});
 };
 const sirali=yerler.map((y,i)=>({y,i})).sort((a,b)=>Number(['liman','kale','tapinak','kamusal'].includes(mekanBicimi(b.y)))-Number(['liman','kale','tapinak','kamusal'].includes(mekanBicimi(a.y)))||a.i-b.i);
 for(const {y,i} of sirali)sec(y,'yer',i);
 if(gruplu){for(let i=0;i<konutAdet;i++){const bas=Math.floor(i*haneler.length/konutAdet),son=Math.floor((i+1)*haneler.length/konutAdet);sec({id:'konut-grup-'+i,ad:'Konut grubu',grup:son-bas},'grup',i);}}
 else for(let i=0;i<haneler.length;i++)sec(haneler[i],'hane',i);
 // Connected roads run along block boundaries. Main entries remain free of buildings.
 for(let i=1;i<sutun;i++){const x=(xs[i-1]+bw+xs[i])/2;roads.push({x1:x,y1:ust-12,x2:x,y2:alt+12,w:i===xmid?ana-6:yol-5,ana:i===xmid})}
 for(let i=1;i<satir;i++){if(kirsal&&i!==ymid)continue;const y=(ys[i-1]+bh+ys[i])/2;roads.push({x1:sol-12,y1:y,x2:sag+12,y2:y,w:i===ymid?ana-6:yol-5,ana:i===ymid})}
 // Tiny settlements use perimeter paths rather than an avenue through a house.
 const rx=sutun>1?merkezX:sol-12,ry=satir>1?merkezY:ust-12;
 const road=(x1,y1,x2,y2,w=11)=>roads.push({x1,y1,x2,y2,w,ana:true});
 if(!kirsal||satir===1){road(sol-12,ust-12,sag+12,ust-12);road(sol-12,alt+12,sag+12,alt+12);}
 road(sol-12,ust-12,sol-12,alt+12,kirsal?8:11);road(sag+12,ust-12,sag+12,alt+12,kirsal?8:11);
 if(!ada||a.sur){road(rx,0,rx,ust-12,16);road(rx,alt+12,rx,H,16);}else if(kirsal){road(rx,42,rx,ust-12,10);}
 road(ada?40:0,ry,sol-12,ry,16);road(sag+12,ry,su&&!nehir?sag+54:W,ry,16);
 const sur=!!a.sur?{x:sol-28,y:ust-28,w:sag-sol+56,h:alt-ust+56,gates:[{x:rx,y:ust-28,yon:'yatay'},{x:rx,y:alt+28,yon:'yatay'},{x:sol-28,y:ry,yon:'dikey'},{x:sag+28,y:ry,yon:'dikey'}]}:null;
 // Natural decoration stays outside the land parcels and entry roads.
 const doga=[],orman=a.orman||cografya.has('orman'),dag=cografya.has('dag')||cografya.has('tepe')||cografya.has('kanyon')||a.iklim==='dag';
 const tarim=a.tarim||(a.gecimKaynaklari??[]).includes('tarim');
 const sinir={sol:sol-40,ust:ust-40,sag:sag+40,alt:alt+40};
 const dis=(x,y)=>x<sinir.sol||x>sinir.sag||y<sinir.ust||y>sinir.alt;
 const yolaYakin=(x,y)=>Math.abs(x-rx)<19||Math.abs(y-ry)<19;
 for(let i=0;i<Math.min(500,Math.max(36,Math.round((W+H)*.17)));i++){
  const x=14+r()*(W-28),y=14+r()*(H-28);
  if(!dis(x,y)||yolaYakin(x,y)||su&&x>sag+49||ada&&(x<37||y<37||y>H-37))continue;
  const t=dag&&r()<.3?'tepe':orman&&palette!=='soguk'&&r()<.83?'agac':palette==='kurak'||palette==='soguk'||palette==='yeralti'?'tas':r()<.18?'agac':'ot';
  doga.push({x,y,t,s:3+r()*(t==='tepe'?11:5)});
 }
 const tarlalar=[];
 if(tarim&&!['soguk','yeralti'].includes(palette)&&toplam){for(let j=0;j<Math.min(6,satir+1);j++){const y=ust+j*53;if(y+42<alt+30&&Math.abs(y+21-ry)>35)tarlalar.push({x:43,y,w:47,h:42});}}
 // Only the streets bend. Buildings, cultivated plots and walls have their own
 // rigid geometry; shared crossings are fixed, so the map cannot look stretched.
 const faz=r()*Math.PI*2, faz2=r()*Math.PI*2;
 function duzNoktalar(x1,y1,x2,y2){const n=Math.max(1,Math.ceil(Math.hypot(x2-x1,y2-y1)/10));return Array.from({length:n+1},(_,i)=>[x1+(x2-x1)*i/n,y1+(y2-y1)*i/n])}
 for(const [i,l] of roads.entries()){
  const dikey=l.x1===l.x2,bas=dikey?l.y1:l.x1,son=dikey?l.y2:l.x2,sabit=dikey?l.x1:l.y1;
  const kesimler=new Set([bas,son]);
  for(const k of roads){
   if(k===l)continue;
   if((k.x1===k.x2)!==dikey){
    const z=dikey?k.y1:k.x1,lo=dikey?Math.min(k.x1,k.x2):Math.min(k.y1,k.y2),hi=dikey?Math.max(k.x1,k.x2):Math.max(k.y1,k.y2);
    if(sabit>=lo&&sabit<=hi&&z>bas&&z<son)kesimler.add(z);
   }else if((dikey?k.x1:k.y1)===sabit){for(const z of dikey?[k.y1,k.y2]:[k.x1,k.x2])if(z>bas&&z<son)kesimler.add(z)}
  }
  const rr=rng(seed+'/yol/'+i),duraklar=[...kesimler].sort((a,b)=>a-b);l.pts=[];
  for(let j=1;j<duraklar.length;j++){
   const a1=duraklar[j-1],a2=duraklar[j],uzunluk=a2-a1,n=Math.max(1,Math.ceil(uzunluk/7));
   const genlik=Math.min(kirsal?7:1.5,uzunluk*.045)*(rr()<.5?-1:1)*(.75+.25*rr());
   for(let k=j===1?0:1;k<=n;k++){const t=k/n,z=a1+uzunluk*t,offset=genlik*Math.sin(Math.PI*t)**2;l.pts.push(dikey?[sabit+offset,z]:[z,sabit+offset])}
  }
 }
 // Building dimensions remain immutable. Rotation is personal, never a shear.
 for(const b of binalar){
  const rr=rng(seed+'/rotation/'+b.id);
  b.aci=(rr()-.5)*(kirsal?.23:.10);
  if(kirsal&&rr()<.48){const cx=b.x+b.w/2,cy=b.y+b.h/2,old=b.w;b.w=b.h;b.h=old*.86;b.x=cx-b.w/2;b.y=cy-b.h/2;b.yon='dikey'}
 }
 for(const d of doga)if(d.t==='tepe')d.t='ot';
 function parsel(x,y,w,h){return [[x,y],[x+w,y],[x+w,y+h],[x,y+h]]}
 for(const b of bloklar)b.pts=parsel(b.x+4,b.y+4,b.w-8,b.h-8);
 const occupied=new Set(binalar.map(b=>b.blok));
 if(tarim&&!['soguk','yeralti'].includes(palette))for(const [i,b] of bloklar.entries())if(!occupied.has(i)&&!b.plaza)tarlalar.push({x:b.x+10,y:b.y+10,w:b.w-20,h:b.h-20});
 if(tarim&&kirsal&&toplam&&!['soguk','yeralti'].includes(palette)&&!ada){
  for(let x=sol+15;x+72<sag;x+=100){if(Math.abs(x+36-rx)>70)tarlalar.push({x,y:45,w:72,h:43});if(Math.abs(x+36-rx)>70)tarlalar.push({x,y:alt+37,w:72,h:42})}
 }
 for(const [index,f] of tarlalar.entries()){
  const rr=rng(seed+'/tarla/'+index),a=(rr()-.5)*.16,cx=f.x+f.w/2,cy=f.y+f.h/2,rot=([x,y])=>[cx+(x-cx)*Math.cos(a)-(y-cy)*Math.sin(a),cy+(x-cx)*Math.sin(a)+(y-cy)*Math.cos(a)];
  f.pts=parsel(f.x,f.y,f.w,f.h).map(rot);f.siralar=[];for(let i=5;i<f.w-2;i+=7)f.siralar.push([[f.x+i,f.y+4],[f.x+i,f.y+f.h-4]].map(rot));
 }
 // An irregular rounded island, or a naturally meandering shore.
 let shore=null, bank=null;
 if(ada){const mx=W/2,my=H/2,rad=Math.min(150,mx*.45,my*.45);shore=[];
  for(let q=0;q<4;q++){const a=q*Math.PI/2,cs=Math.cos(a+Math.PI/4),sn=Math.sin(a+Math.PI/4),cx=mx+Math.sign(cs)*(mx-rad-20),cy=my+Math.sign(sn)*(my-rad-20);
   for(let i=0;i<=20;i++){const t=a+i/20*Math.PI/2,j=rad+5*Math.sin(t*5+faz);shore.push([cx+j*Math.cos(t),cy+j*Math.sin(t)])}
  }
  // Densify and slightly meander the long coastal stretches.
  shore=shore.flatMap((a,i)=>{const b=shore[(i+1)%shore.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/12));return Array.from({length:n},(_,j)=>{const u=j/n,x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u;return [x+Math.sin(y/85+faz)*5*Math.sin(Math.PI*u),y+(Math.sin(x/110+faz2)*6+Math.sin(x/180+faz)*7)*Math.sin(Math.PI*u)]})}).map(([x,y])=>[clamp(x,9,W-9),clamp(y,9,H-9)]);
 }
 else if(su){shore=Array.from({length:Math.ceil(H/8)+1},(_,i)=>{const y=i*8;return [sag+65+12*Math.sin(y/85+faz)+6*Math.sin(y/39+faz2),y]});if(nehir)bank=shore.map(([x,y])=>[x+46+5*Math.sin(y/57),y]);}
 if((orman||kirsal)&&!['soguk','kurak','yeralti'].includes(palette)){
  const safe=(x,y)=>!binalar.some(b=>Math.hypot(x-b.x-b.w/2,y-b.y-b.h/2)<Math.hypot(b.w,b.h)/2+11)&&!roads.some(l=>l.pts.some(([a,b])=>Math.hypot(a-x,b-y)<l.w/2+10))&&!tarlalar.some(f=>x>=Math.min(...f.pts.map(p=>p[0]))-7&&x<=Math.max(...f.pts.map(p=>p[0]))+7&&y>=Math.min(...f.pts.map(p=>p[1]))-7&&y<=Math.max(...f.pts.map(p=>p[1]))+7);
  for(let i=0;i<Math.min(24,Math.ceil((W+H)/65));i++){const cx=30+r()*(W-60),cy=30+r()*(H-60);
   for(let j=0;j<(orman?8:4);j++){const ang=r()*6.28,rad=6+r()*25,x=cx+Math.cos(ang)*rad,y=cy+Math.sin(ang)*rad;if(safe(x,y))doga.push({x,y,t:'agac',s:4+r()*5});}
  }
 }
 if(sur){const x=sur.x,y=sur.y,X=x+sur.w,Y=y+sur.h,g=13;
  const seg=[[x,y,rx-g,y],[rx+g,y,X,y],[x,Y,rx-g,Y],[rx+g,Y,X,Y],[x,y,x,ry-g],[x,ry+g,x,Y],[X,y,X,ry-g],[X,ry+g,X,Y]];
  sur.pts=seg.map(s=>duzNoktalar(...s));sur.kuleler=[[x,y],[X,y],[x,Y],[X,Y],...sur.gates.flatMap(a=>a.yon==='yatay'?[[a.x-g,a.y],[a.x+g,a.y]]:[[a.x,a.y-g],[a.x,a.y+g]])];
 }
 const tepeler=[];
 if(dag){const hedef=Math.min(6,Math.max(2,Math.ceil((W+H)/600)));
  for(let i=0;i<100&&tepeler.length<hedef;i++){const x=W*(.12+r()*.76),y=H*(.13+r()*.74),rx=Math.min(W*.24,80+r()*70),ry=Math.min(H*.25,65+r()*45);
   if(tepeler.some(t=>Math.hypot((t.x-x)/(t.rx+rx),(t.y-y)/(t.ry+ry))<1.05))continue;
   tepeler.push({x,y,rx,ry,phase:r()*6.28,levels:5});
  }
 }
 return {surum:HARITA_SURUMU,seed,W,H,sol,ust,sag,alt,rx,ry,palette,su,ada,deniz,nehir,shore,bank,tepeler,bloklar,binalar,roads,sur,doga,tarlalar,yerSayisi:yerler.length,haneSayisi:haneler.length,gruplu,temsiliKonut:konutAdet,ad:veri.ad??a.ad??'Yerleşim'};
}

export function haritaBinaBul(h,x,y){for(let i=h.binalar.length-1;i>=0;i--){const b=h.binalar[i],dx=x-b.x-b.w/2,dy=y-b.y-b.h/2,a=b.aci??0;
 const u=dx*Math.cos(a)+dy*Math.sin(a),v=-dx*Math.sin(a)+dy*Math.cos(a);
 if(Math.abs(u)<=b.w/2+2&&Math.abs(v)<=b.h/2+2)return b}return null;}

const paletler={
 iliman:{zemin:'#cdd8ae',parsel:'#d4d5af',ot:'#9fae7e',agac:'#768964',su:'#86b0b9',kiyi:'#c3c6a3',cati:['#ad7961','#b68f74','#8e9a8c','#9b8874']},
 kurak:{zemin:'#ebd8ae',parsel:'#e9cfa0',ot:'#b0a16b',agac:'#92915e',su:'#9ebfc5',kiyi:'#d6c598',cati:['#ba8e71','#c7a884','#a88d71','#ae795d']},
 soguk:{zemin:'#e7eceb',parsel:'#dce4e0',ot:'#a9b5b0',agac:'#74918d',su:'#a6bec7',kiyi:'#c3d0cd',cati:['#ac8580','#82949c','#9b9694','#b8a398']},
 nemli:{zemin:'#d8e1b9',parsel:'#ccd5ad',ot:'#8fa570',agac:'#66885d',su:'#87b9b7',kiyi:'#bccaa2',cati:['#aa755b','#c1966c','#7b9580','#a18769']},
 yeralti:{zemin:'#c9c3b8',parsel:'#bfb6aa',ot:'#a59a8a',agac:'#9a9383',su:'#8aafb8',kiyi:'#a9a295',cati:['#99847b','#b49f89','#82918f','#a39385']}
};
function poly(c,pts,fill,stroke=null,width=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function line(c,pts,col,w=1){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
function box(c,x,y,w,h,fill,stroke='#675641',lw=.75){c.fillStyle=fill;c.fillRect(x,y,w,h);if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.strokeRect(x,y,w,h)}}
function circle(c,x,y,r,fill,stroke=null){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.75;c.stroke()}}
function catili(c,x,y,w,h,renk,yon='yatay'){
 const pts=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],horizontal=yon==='yatay';
 box(c,x+3,y+4,w,h,'#473d3255',null);
 poly(c,pts,renk,'#594c40',.95);
 const ridge=horizontal?[[x+w*.17,y+h/2],[x+w*.83,y+h/2]]:[[x+w/2,y+h*.17],[x+w/2,y+h*.83]];
 if(horizontal){
  poly(c,[[x,y+h],[x+w,y+h],ridge[1],ridge[0]],'#47332635');
  poly(c,[[x,y],[x+w,y],ridge[1],ridge[0]],'#fff1d31d');
  poly(c,[[x+w,y],[x+w,y+h],ridge[1]],'#49372825');
  for(let i=3;i<w-2;i+=3.8){const q=Math.min(h/2,(i/(w*.17))*h/2,((w-i)/(w*.17))*h/2);line(c,[[x+i,y+1],[x+i,y+q-1]],'#513e3046',.5);line(c,[[x+i,y+h-1],[x+i,y+h-q+1]],'#513e305e',.55)}
 }else{
  poly(c,[[x+w,y],[x+w,y+h],ridge[1],ridge[0]],'#47332635');
  poly(c,[[x,y],[x,y+h],ridge[1],ridge[0]],'#fff1d31d');
  for(let i=3;i<h-2;i+=3.8){const q=Math.min(w/2,(i/(h*.17))*w/2,((h-i)/(h*.17))*w/2);line(c,[[x+1,y+i],[x+q-1,y+i]],'#513e3046',.5);line(c,[[x+w-1,y+i],[x+w-q+1,y+i]],'#513e305e',.55)}
 }
 line(c,ridge,'#594638',1.1);line(c,[pts[0],ridge[0],pts[3]],'#66503e80',.6);line(c,[pts[1],ridge[1],pts[2]],'#66503e80',.6);
}
function binaCiz(c,b,p,secili,etiketler){
 const {x,y,w,h,bicim:t}=b,renk=p.cati[b.renk],cx=x+w/2,cy=y+h/2;
 c.save();c.translate(cx,cy);c.rotate(b.aci??0);c.translate(-cx,-cy);
 if(t==='kale'){
  box(c,x,y,w,h,'#c7bda5','#655746',2);box(c,x+7,y+6,w-14,h-12,'#b3ac98','#6b5f4b');
  for(const [xx,yy] of [[x+3,y+3],[x+w-3,y+3],[x+3,y+h-3],[x+w-3,y+h-3]]){box(c,xx-4,yy-4,8,8,'#a29989','#574c3f',1);line(c,[[xx-2,yy],[xx+2,yy]],'#665a4d',.65)}
  catili(c,cx-8,cy-8,16,16,'#8e9290','dikey');
 }else if(t==='tapinak'){
  const k=w*.43;catili(c,cx-k/2,y,k,h,'#a39aaf','dikey');catili(c,x,cy-5,w,10,'#a39aaf');circle(c,cx,cy,4,'#e5d4a3','#685b4c');
 }else if(t==='pazar'){
  box(c,x,y,w,h,'#d2bf9b','#84745d');for(let j=0;j<2;j++)for(let i=0;i<3;i++){const xx=x+3+i*w/3,yy=y+3+j*h/2;box(c,xx,yy,8,8,['#b16f58','#96a2a9','#b89a63'][(i+j)%3]);line(c,[[xx+4,yy],[xx+4,yy+8]],'#fff4d3',1.4)}
 }else if(t==='liman'){
  box(c,x,y,w,h,'#b3c2bb','#756b55');for(let i=0;i<4;i++)box(c,x+w*.55,y+3+i*(h-6)/4,w*.37,3,'#a88f67','#76664b',.5);
  catili(c,x+2,y+2,w*.45,h-4,'#a08d72','dikey');
 }else if(t==='degirmen'){
  catili(c,x+6,y+4,w-12,h-8,renk);circle(c,cx,cy,6,'#c7b596','#6d5942');line(c,[[cx-10,cy],[cx+10,cy]],'#6d5942',2);line(c,[[cx,cy-10],[cx,cy+10]],'#6d5942',2);
 }else if(t==='kule'){
  circle(c,cx+2,cy+3,Math.min(w,h)*.4,'#493b3027');circle(c,cx,cy,Math.min(w,h)*.4,'#aaa394','#605344');circle(c,cx,cy,Math.min(w,h)*.23,'#b9a891','#605344');
 }else if(t==='uretim'){
  box(c,x,y,w,h,'#d3c5a2','#8e7a5e');for(let j=1;j<4;j++)line(c,[[x+3,y+j*h/4],[x+w-3,y+j*h/4]],'#a79b74',1);catili(c,x+2,y+2,w*.43,h*.55,renk);
 }else if(t==='kamusal'){
  catili(c,x,y,w,h,'#a29386',b.yon);box(c,cx-4,y+2,8,h-4,'#b9ad99','#756350');
 }else{
  catili(c,x,y,w,h,renk,b.yon);
  if(b.tip==='yer')box(c,x+w-5,y+3,3,4,'#695445','#695445',.5);
 }
 if(secili){c.strokeStyle='#285b78';c.lineWidth=2.5;c.strokeRect(x-4,y-4,w+8,h+8)}
 c.restore();
 if(b.tip==='yer'&&etiketler){
  circle(c,cx,y-3,7,secili?'#285b78':'#713c31','#fff8df');
  c.fillStyle='#fffaf0';c.font='bold 8px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(b.no),cx,y-2.5);
 }
}
function path(c,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()}
function hillRing(t,k){return Array.from({length:100},(_,i)=>{const a=i/100*Math.PI*2,j=1+.13*Math.sin(a*3+t.phase)+.065*Math.cos(a*5+t.phase);return [t.x+Math.cos(a)*t.rx*k*j,t.y+Math.sin(a)*t.ry*k*j]})}
function tree(c,d,p,r){
 const {x,y,s}=d;const lobes=9,pts=Array.from({length:lobes*2},(_,i)=>{const a=i/(lobes*2)*Math.PI*2,k=s*(i%2?.81:1)*(.93+r()*.17);return [x+Math.cos(a)*k,y+Math.sin(a)*k]});
 poly(c,pts.map(([a,b])=>[a+2.5,b+3.5]),'#323c3050');poly(c,pts,p.agac,'#4e6350',.75);
 const inner=pts.map(([a,b])=>[x+(a-x)*.60-1,y+(b-y)*.60-1]);poly(c,inner,'#d2e0ab2a','#4d694436',.6);
}
export function haritaCiz(c,h,{secili=null,etiketler=true}={}){
 const p=paletler[h.palette],{W,H,sag}=h,r=rng(h.seed+'/zemin');
 const land=h.ada?h.shore:h.su?[[-10,-10],...h.shore,[-10,H+10]]:[[-10,-10],[W+10,-10],[W+10,H+10],[-10,H+10]];
 box(c,0,0,W,H,h.su?p.su:p.zemin,null);
 if(h.su){
  if(h.ada){poly(c,h.shore,'#ffffff30','#ffffff45',30);poly(c,h.shore,'#ffffff28','#fff9db8a',15)}
  else{line(c,h.shore,'#e9f0da55',18);if(h.bank){poly(c,[...h.bank,[W+10,H+10],[W+10,-10]],p.zemin);line(c,h.bank,'#f4e8be',5)}}
  for(let i=0;i<Math.min(1100,W*H/900);i++){const x=r()*W,y=r()*H;line(c,[[x,y],[x+5+r()*9,y+.4]],'#eef6ea28',.75)}
 }
 c.save();path(c,land);c.clip();box(c,0,0,W,H,p.zemin,null);
 // Shaded elevation bands and slope hachures follow actual contour curves.
 for(const t of h.tepeler){
  for(let k=0;k<t.levels;k++){const v=1-k/(t.levels+1),pts=hillRing(t,v);
   poly(c,pts,'#657e4a10','#6c79523d',.65);
   const next=hillRing(t,v-.065);
   for(let i=0;i<pts.length;i+=2)line(c,[pts[i],next[i]],'#53674735',.55);
  }
 }
 for(let i=0;i<Math.min(7500,W*H/75);i++){
  const x=r()*W,y=r()*H;
  if(r()<.42)line(c,[[x,y],[x+.8,y-1.7-r()*1.8]],'#73845430',.6);
  else box(c,x,y,1+r()*1.4,.65,'#655b3920',null);
 }
 if(h.su)line(c,h.shore,'#f2dfb6',7);

 for(const f of h.tarlalar){poly(c,f.pts,'#b9aa80','#82795c',.9);for(const pts of f.siralar)line(c,pts,'#79694c80',1);}
 for(const b of h.bloklar)if(b.plaza){poly(c,b.pts,'#d4c4a6','#b5a17e',1);const cx=b.pts.reduce((n,a)=>n+a[0],0)/b.pts.length,cy=b.pts.reduce((n,a)=>n+a[1],0)/b.pts.length;circle(c,cx,cy,10,'#b6b4a3','#7d7764');circle(c,cx,cy,6,p.su)}
 for(const d of h.doga){
  const inside=p=>{let ok=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [x,y]=p[i],[a,b]=p[j];if((y>d.y)!==(b>d.y)&&d.x<(a-x)*(d.y-y)/(b-y)+x)ok=!ok}return ok};
  if(h.tarlalar.some(f=>inside(f.pts))||h.bloklar.some(b=>b.plaza&&inside(b.pts)))continue;
  if(d.t==='agac')tree(c,d,p,r);
  else if(d.t==='tas')poly(c,[[d.x-d.s*.6,d.y+2],[d.x-2,d.y-3],[d.x+d.s*.6,d.y+1],[d.x+1,d.y+4]],'#b1a99a','#938a78',.5);
  else line(c,[[d.x-2,d.y+2],[d.x,d.y],[d.x+1,d.y+2]],p.ot,.8);
 }
 if(h.binalar.length){
  for(const l of h.roads)line(c,l.pts,'#a99a78',l.w*.65+1.5);
  for(const l of h.roads)line(c,l.pts,l.ana?'#e6d5b1':'#e9dfbf',l.w*.65);
 }
 if(h.sur){
  for(const pts of h.sur.pts){line(c,pts.map(([x,y])=>[x+2,y+3]),'#403d3544',10);line(c,pts,'#625c50',9);line(c,pts,'#b6ad99',6);line(c,pts,'#ded2b9',1.1)}
  for(const [x,y] of h.sur.kuleler){circle(c,x+2,y+3,6,'#463d3155');circle(c,x,y,6,'#a6a092','#5d554b');circle(c,x,y,3,'#d1c7ae','#766d5b')}
 }
 for(const b of h.binalar)binaCiz(c,b,p,secili===b.id,etiketler);
 c.restore();
 if(h.nehir&&h.binalar.length){const l=h.roads.at(-1),pts=l.pts.filter(([x,y])=>x>sag+48);if(pts.length>1) {line(c,pts,'#695a46',13);line(c,pts,'#b8a07b',10);for(let i=1;i<pts.length;i++){const [x,y]=pts[i];line(c,[[x,y-5],[x,y+5]],'#7f6b50',.65)}}}
 const nx=35,ny=34;
 circle(c,nx,ny,14,'#f6efdc','#8e826b');poly(c,[[nx,ny-11],[nx-4,ny+5],[nx,ny+2],[nx+4,ny+5]],'#6a4637');
 c.font='bold 8px sans-serif';c.fillStyle='#5b4b3e';c.textAlign='center';c.textBaseline='middle';c.fillText('K',nx,ny-19);
}
