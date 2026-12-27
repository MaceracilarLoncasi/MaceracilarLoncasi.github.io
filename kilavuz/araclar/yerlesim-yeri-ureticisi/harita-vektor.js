// Maceracılar Loncası — bağımsız vektörel şehir planı.
// Voronoi hücreleri yarı-düzlem kesişimiyle hesaplanır; dış kütüphane/harita varlığı yoktur.
export const HARITA_SURUMU=29;
const TAU=Math.PI*2;
function rng(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^h>>>15,1|h);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296}}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],norm=a=>Math.hypot(...a);
const area=p=>p.reduce((s,a,i)=>s+cross(a,p[(i+1)%p.length]),0)/2;
function center(p){let x=0,y=0,k=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=cross(a,b);x+=(a[0]+b[0])*c;y+=(a[1]+b[1])*c;k+=c}return Math.abs(k)>1e-6?[x/(3*k),y/(3*k)]:p[0]}
function clip(p,n,d){const out=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],u=dot(a,n)-d,v=dot(b,n)-d,ia=u<=1e-7,ib=v<=1e-7;if(ia)out.push(a);if(ia!==ib)out.push(mix(a,b,u/(u-v)))}return out}
function hull(p){const sorted=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),walk=s=>{const h=[];for(const a of s){while(h.length>=2&&cross(sub(h.at(-1),h.at(-2)),sub(a,h.at(-1)))<=0)h.pop();h.push(a)}return h.slice(0,-1)};return [...walk(sorted),...walk(sorted.slice().reverse())]}
function inset(p,m){let q=p;for(let i=0;i<p.length&&q.length>=3;i++){const a=p[i],v=sub(p[(i+1)%p.length],a),l=norm(v);if(l<1e-6)continue;const n=[v[1]/l,-v[0]/l];q=clip(q,n,dot(a,n)-m)}return q.length>=3&&area(q)>5?q:[]}
function inside(p,v,tol=1e-6){return p.length>=3&&p.every((a,i)=>cross(sub(p[(i+1)%p.length],a),sub(v,a))>=-tol)}
function cells(seeds,bound){return seeds.map((s,i)=>{let p=bound;for(let j=0;j<seeds.length&&p.length>=3;j++){if(j===i)continue;const t=seeds[j],n=sub(t,s);p=clip(p,n,(dot(t,t)-dot(s,s))/2)}return p})}
function rect(x,y,w,h,a){const c=Math.cos(a),s=Math.sin(a);return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([u,v])=>[x+u*c-v*s,y+u*s+v*c])}
export function haritaCakisma(a,b){for(const p of [a,b])for(let i=0;i<p.length;i++){const e=sub(p[(i+1)%p.length],p[i]),n=[-e[1],e[0]],A=a.map(v=>dot(v,n)),B=b.map(v=>dot(v,n));if(Math.max(...A)<=Math.min(...B)+1e-7||Math.max(...B)<=Math.min(...A)+1e-7)return false}return true}
export function mekanBicimi(y){const t=y.tip,ad=String(y.tur??'')+' '+String(y.ad??'');if(t==='ev')return 'konut';if(['kuyu','cesme','sarnic','mezarlik','anit','halk-bahcesi','meydan','talim-alani','hapishane'].includes(t))return t;if(['mabet','katedral','han','ahir'].includes(t))return t;if(t==='kale'||t==='garnizon'||/kale|hisar/i.test(ad))return 'kale';if(t==='tapinak'||y.kategori==='İnanç')return 'tapinak';if(t==='nobet')return 'kule';if(t==='pazar')return 'pazar';if(['iskele','liman','gemi'].includes(t))return 'liman';if(t==='degirmen')return 'degirmen';if(['ciftlik','mandira','maden','tasocagi'].includes(t))return 'uretim';if(['yonetim','akademi','lonca','macera-loncasi','kutuphane','hamam','sifaci'].includes(t))return 'kamusal';return 'dukkan'}
function coastalProfile(ayar){
 const a=new Set(ayar.araziler??[]),ada=ayar.kiyi==='ada'||a.has('ada'),sea=!ada&&(ayar.kiyi==='deniz'||a.has('deniz-kiyisi')),lake=!ada&&(ayar.gol||a.has('gol-kiyisi')),river=!ada&&(ayar.nehir||a.has('akarsu-kiyisi'));
 return {east:sea||lake&&!river,sea,lake,river,topLake:lake&&(sea||river)};
}
function layout(total,seed,scale=1,coast={},katedraller=0){
 const count=Math.max(1,Math.ceil(total/7)+(total>=35?1:0),katedraller+(total>=35?1:0)),r=rng(seed+'/plan'),A=Math.max(9600,count*8100)*scale,rx=Math.sqrt(A/Math.PI)*(coast.east?.91:1.14),ry=Math.sqrt(A/Math.PI)/(coast.east?.91:1.14),margin=95,waterWidth=coast.east?Math.max(105,rx*(coast.sea?1.03:1.15)):0,topMargin=coast.topLake?Math.max(115,ry*.86):0,W=Math.ceil(2*rx+2*margin+waterWidth),H=Math.ceil(2*ry+2*margin+topMargin),cx=coast.east?rx+margin:W/2,cy=coast.topLake?ry+margin+topMargin:H/2;
 const phase=r()*TAU;let outer=hull(Array.from({length:Math.max(12,Math.min(32,count+10))},(_,i)=>{const t=phase+i/Math.max(12,Math.min(32,count+10))*TAU,q=.94+r()*.10;return [cx+Math.cos(t)*rx*q,cy+Math.sin(t)*ry*q]}));
 // Coastal settlements grow along a long waterfront, not a circular town far inland.
 if(coast.east)outer=clip(outer,[1,0],cx+rx*.69);
 let seeds=Array.from({length:count},(_,i)=>{if(i===0)return[cx,cy];const a=phase+i*2.399963+(r()-.5)*.18,k=Math.sqrt((i+.15)/count)*.90;return[Math.min(cx+Math.cos(a)*rx*k,coast.east?cx+rx*.66:Infinity),cy+Math.sin(a)*ry*k]});
 for(let j=0;j<2;j++)seeds=cells(seeds,outer).map((p,i)=>p.length>=3?mix(seeds[i],center(p),.72):seeds[i]);
 const polys=cells(seeds,outer),blocks=[],slots=[];
 for(const [index,p] of polys.entries()){
  if(p.length<3)continue;
  const plot=inset(p,6.5),rr=rng(seed+'/blok/'+index),s=[];
  if(plot.length<3)continue;
  const centroid=center(plot),plaza=total>=35&&index===0;
  // Rectangular foundations placed independently; reserve a small yard between buildings.
  function add(x,y,w,h,a,front){
   const padding=rect(x,y,w+3.4,h+3.4,a),door=[x+front[0]*h/2,y+front[1]*h/2],far=[door[0]+front[0]*36,door[1]+front[1]*36];
   // Reserve a clear 4-unit access corridor before accepting any building lot.
   const access=rect((door[0]+far[0])/2,(door[1]+far[1])/2,5,36,a);
   if(!padding.every(v=>inside(plot,v))||s.some(b=>haritaCakisma(padding,b.padding)||haritaCakisma(padding,b.access)||haritaCakisma(access,b.padding)))return false;
   const b={x:x-w/2,y:y-h/2,cx:x,cy:y,w,h,aci:a,pts:rect(x,y,w,h,a),padding,access,cephe:front,blok:index,index:slots.length};s.push(b);slots.push(b);return true
  }
  if(plaza){blocks.push({id:index,poly:p,plot,centroid,slotCount:0,plaza:true});continue}
  const edges=plot.map((a,i)=>({a,b:plot[(i+1)%plot.length],l:dist(a,plot[(i+1)%plot.length])})).sort((a,b)=>b.l-a.l);
  // Monumental lots reserved before ordinary street frontage.
  if(katedraller>slots.filter(b=>b.ozel==='katedral').length){
   for(const e of edges){if(e.l<58)continue;
    const v=sub(e.b,e.a),u=[v[0]/e.l,v[1]/e.l],n=[-u[1],u[0]],angle=Math.atan2(u[1],u[0]),w=52,h=34,d=h/2+4;
    if(add(e.a[0]+u[0]*e.l/2+n[0]*d,e.a[1]+u[1]*e.l/2+n[1]*d,w,h,angle,[-n[0],-n[1]])){slots.at(-1).ozel='katedral';break;}
   }
  }
  // Continuous street frontage, with an irregular setback at each corner.
  for(const e of edges){if(e.l<25)continue;const v=sub(e.b,e.a),u=[v[0]/e.l,v[1]/e.l],n=[-u[1],u[0]],angle=Math.atan2(u[1],u[0]);let t=16+rr()*5;while(t<e.l-13){const w=24+rr()*9,h=16+rr()*7,d=h/2+3+rr()*2;const x=e.a[0]+u[0]*t+n[0]*d,y=e.a[1]+u[1]*t+n[1]*d;add(x,y,w,h,angle,[-n[0],-n[1]]);t+=w+5+rr()*3}}
  // Never place spare buildings inside a block without a street frontage.
  // If the available frontage is insufficient, the plan expands deterministically.
  blocks.push({id:index,poly:p,plot,centroid,slotCount:s.length});
 }
 return{W,H,cx,cy,outer,blocks,slots,rx,ry};
}
const balikciKulubesi=y=>y.tip==='balikhane'&&y.tur==='Balıkçı Kulübesi';
function score(item,s,plan,seed,water){const r=rng(seed+'/yer/'+item.id+'/'+s.index)(),p=mekanBicimi(item),d=dist([s.cx,s.cy],[plan.cx,plan.cy])/Math.max(plan.rx,plan.ry),size=s.w*s.h;
 if(p==='liman'||balikciKulubesi(item)){
  const shores=water.suAlanlari.filter(f=>f.tur==='deniz'||f.tur==='gol'||f.tur==='nehir').flatMap(f=>f.kiyilar??[[...f.pts,f.pts[0]]]);
  const dd=shores.length?Math.min(...shores.flatMap(e=>segments(e).map(([a,b])=>pointSeg([s.cx,s.cy],a,b)))):Infinity;
  if(balikciKulubesi(item)&&Number.isFinite(dd))return dd/4+r*.1;
  const approach=water.limanGirisleri?.length?Math.min(...water.limanGirisleri.map(g=>dist([s.cx,s.cy],g.p))):dd;
  return Number.isFinite(dd)?(dd*2+approach*9)/Math.max(30,Math.min(plan.rx,plan.ry))+r*.13:-s.cx/plan.W*4+r*.3;
 }
 if(['kale','kule','uretim'].includes(p))return -d+.35*r-size/1200;
 if(['tapinak','katedral','mabet','pazar','kamusal'].includes(p))return d*2+.4*r-size/1300;
 return .32*d+r*.6;
}
function gatePlan(plan,riverSide=0,az=false){const {outer,cx,cy,W,H,blocks}=plan;const contacts=[];
 for(const b of blocks)for(const v of b.poly)for(let i=0;i<outer.length;i++){const a=outer[i],z=outer[(i+1)%outer.length],e=sub(z,a),len=norm(e),t=dot(sub(v,a),e)/(len*len);if(t>.12&&t<.88&&Math.abs(cross(e,sub(v,a)))/len<.01)contacts.push({p:v,i,t})}
 const gates=[];
 const directions=az?(riverSide<0?[Math.PI,0]:[0,Math.PI]):riverSide<0?[Math.PI,0,Math.PI/2,Math.PI*1.5]:[0,Math.PI/2,Math.PI,Math.PI*1.5];
 for(const ang of directions){
  const dir=[Math.cos(ang),Math.sin(ang)],all=contacts.filter(q=>!gates.some(g=>g.i===q.i));
  const candidates=all.length?all:outer.map((a,i)=>({p:mix(a,outer[(i+1)%outer.length],.5),i,t:.5})).filter(q=>!gates.some(g=>g.i===q.i));
  if(!candidates.length)continue;
  let g=candidates.sort((a,b)=>{const f=q=>{const d=sub(q.p,[cx,cy]);return dot(d,dir)/norm(d)};return f(b)-f(a)})[0];
  const riverGate=!!riverSide&&!gates.length;
  if(riverGate){
   const hits=outer.flatMap((a,i)=>{const b=outer[(i+1)%outer.length],dy=b[1]-a[1];if(Math.abs(dy)<1e-7)return[];const t=(cy-a[1])/dy;if(t<0||t>1)return[];const u=Math.max(.12,Math.min(.88,t));return [{p:mix(a,b,u),i,t:u}]});
   if(hits.length)g=hits.sort((a,b)=>riverSide*(b.p[0]-a.p[0]))[0];
  }
  const a=outer[g.i],b=outer[(g.i+1)%outer.length],len=dist(a,b),gap=Math.max(.25,Math.min(9.5,len*.24,Math.min(g.t,1-g.t)*len-1));g.a=mix(a,b,Math.max(.04,g.t-gap/len));g.b=mix(a,b,Math.min(.96,g.t+gap/len));const d=sub(g.p,[cx,cy]),l=norm(d);g.end=[Math.max(13,Math.min(W-13,g.p[0]+d[0]/l*65)),Math.max(13,Math.min(H-13,g.p[1]+d[1]/l*65))];if(riverGate)g.end=[g.p[0]+riverSide*65,g.p[1]];gates.push(g);
 }
 return gates;
}
// Real road graph: each Voronoi edge exists exactly once, with shared junctions.
const key=p=>p.map(x=>Math.round(x*10000)).join(':');
function onSegment(p,a,b,tol=.01){const e=sub(b,a),l=norm(e);if(l<1e-7)return dist(p,a)<tol;const t=dot(sub(p,a),e)/(l*l);return t>=-1e-6&&t<=1+1e-6&&Math.abs(cross(e,sub(p,a)))/l<=tol}
function boundaryIndex(p,outer){return outer.findIndex((a,i)=>onSegment(p,a,outer[(i+1)%outer.length]))}
function pointSeg(p,a,b){const e=sub(b,a),d=dot(e,e);return d<1e-12?dist(p,a):dist(p,mix(a,b,Math.max(0,Math.min(1,dot(sub(p,a),e)/d))))}
function segIntersects(a,b,c,d){const v=sub(b,a),w=sub(d,c),det=cross(v,w);if(Math.abs(det)<1e-9)return false;const e=sub(c,a),t=cross(e,w)/det,u=cross(e,v)/det;return t>=0&&t<=1&&u>=0&&u<=1}
export function yolBinaMesafesi(a,b,pts){if(inside(pts,a)||inside(pts,b))return 0;let min=Infinity;for(let i=0;i<pts.length;i++){const c=pts[i],d=pts[(i+1)%pts.length];if(segIntersects(a,b,c,d))return 0;min=Math.min(min,pointSeg(c,a,b),pointSeg(a,c,d),pointSeg(b,c,d))}return min}
// Deterministic elevation/ground model, shared by road routing and future relief rendering.
// Values are relative map units, not surveyed altitude or physical distances.
export function araziModeli(plan,ayar,seed){
 const a=new Set(ayar.araziler??[]),has=(...xs)=>xs.some(x=>a.has(x)),r=rng(seed+'/arazi'),angle=r()*TAU;
 const rough=has('dag','kanyon','volkanik-arazi')?1:has('tepe','vadi','plato')?.57:has('col')?.28:has('orman')||ayar.orman?.18:.07;
 const scale=Math.min(plan.W,plan.H),hill=Array.from({length:5},()=>({x:(.12+r()*.76)*plan.W,y:(.12+r()*.76)*plan.H,r:scale*(.12+r()*.15),h:(.48+r()*.52)*(r()<.25?-1:1)}));
 return {rough,angle,scale,cx:plan.cx,cy:plan.cy,hill,araziler:[...a].sort(),vadi:has('vadi','kanyon'),plato:has('plato'),bataklik:has('bataklik'),orman:has('orman')||!!ayar.orman,col:has('col'),yeralti:has('yeralti'),kurak:['col','bozkir'].includes(ayar.iklim),soguk:['subarktik','tundra','kutup','dag'].includes(ayar.iklim)};
}
export function araziOrnegi(m,p){
 const x=p[0]-m.cx,y=p[1]-m.cy,c=Math.cos(m.angle),s=Math.sin(m.angle),u=(x*c+y*s)/m.scale,v=(-x*s+y*c)/m.scale;
 let z=0;for(const h of m.hill)z+=h.h*Math.exp(-((p[0]-h.x)**2+(p[1]-h.y)**2)/(2*h.r*h.r));
 z+=.18*Math.sin(u*11+v*3)*Math.cos(v*7);
 if(m.vadi)z+=1.2*(1-Math.exp(-v*v*20));
 if(m.plato)z+=.5*Math.tanh((v+.22)*9);
 if(m.col)z+=.14*Math.sin(v*25+u*4);
 const wet=m.bataklik?Math.max(0,Math.min(1,.60-.85*z+.23*Math.sin(u*13+v*7))):0;
 const cover=m.orman?(.5+.5*Math.sin(u*17+Math.cos(v*13)))*(.5+.5*Math.cos(v*11)):0;
 const rock=m.yeralti?.5+.5*Math.sin(u*19+Math.cos(v*12)):0;
 let yukselti=z*m.rough*m.scale*.22;
 for(const d of m.duzenlemeler??[]){
  const w=araziEtki(d,p);if(w<=0)continue;
  yukselti=d.tur==='duz' ? yukselti+(d.deger-yukselti)*w : yukselti+(d.tur==='tepe'?1:-1)*d.deger*w;
 }
 return {yukselti,islaklik:wet,engel:cover*.32+rock*.60};
}
export const araziIslemleri={tepe:'Tepe',vadi:'Vadi / Çukur',duz:'Düzleştirme'};
export const ARAZI_YAMA_SINIRI=32;
export function araziReferans(h){
 let hash=2166136261;
 for(const c of JSON.stringify([h.seed,h.W,h.H,h.terrain.rough,h.terrain.angle,h.terrain.hill,h.terrain.araziler])){hash^=c.charCodeAt(0);hash=Math.imul(hash,16777619)}
 return (hash>>>0).toString(16).padStart(8,'0');
}
export function araziEtki(d,p){
 const q=Math.hypot((p[0]-d.x)/d.rx,(p[1]-d.y)/d.ry);
 if(q>=1)return 0;
 const u=d.tur==='duz'?Math.max(0,(q-.35)/.65):q;
 return (1-u*u)**2;
}
export function araziYamacSiniri(h){return Math.max(30,Math.ceil(Math.max(h.W,h.H)/70))}
export function haritaAraziAdayi(h,d,base=h.terrain){
 const minR=araziYamacSiniri(h),maxR=Math.min(100000,Math.max(h.W,h.H)*.65);
 if(!d||typeof d.id!=='string'||!Object.hasOwn(araziIslemleri,d.tur)||![d.x,d.y,d.rx,d.ry,d.deger].every(Number.isFinite)||d.x<0||d.x>h.W||d.y<0||d.y>h.H||d.rx<minR||d.ry<minR||d.rx>maxR||d.ry>maxR||d.tur==='duz'&&Math.abs(d.deger)>100000||d.tur!=='duz'&&(d.deger<1||d.deger>Math.min(160,Math.min(d.rx,d.ry)*.6)))return {hata:'Geçerli konum, yarıçap ve yükselti gir. Dar alanlarda daha küçük yükselti farkı kullan.'};
 if(d.tur==='duz'&&Math.abs(d.deger-araziOrnegi(h.terrain,[d.x,d.y]).yukselti)>Math.min(160,Math.min(d.rx,d.ry)*.6))return {hata:'Hedef yükselti bu alan için çok uzak. Daha geniş alan veya yakın bir hedef seç.'};
 if(suIcerir(h,[d.x,d.y]))return {hata:'Arazi alanının merkezi kuru karada olmalıdır. Su ve kıyılar ayrı düzenlenir.'};
 const terrain={...h.terrain,duzenlemeler:[...(h.terrain.duzenlemeler??[]),d]};
 const z=(m,p)=>araziOrnegi(m,p).yukselti,zBase=p=>z(base,p),zNew=p=>z(terrain,p);
 const near=p=>Math.abs(p[0]-d.x)<=d.rx+6&&Math.abs(p[1]-d.y)<=d.ry+6;
 const bounds=(pts,pad=6)=>Math.min(...pts.map(p=>p[0]))<=d.x+d.rx+pad&&Math.max(...pts.map(p=>p[0]))>=d.x-d.rx-pad&&Math.min(...pts.map(p=>p[1]))<=d.y+d.ry+pad&&Math.max(...pts.map(p=>p[1]))>=d.y-d.ry-pad;
 // Compare each local slope to the untouched terrain, not the previous edit:
 // repeated small stamps cannot cumulatively bypass the limit.
 const grade=(p,q)=>{const l=dist(p,q);return l>1e-7&&Math.abs(zNew(p)-zNew(q))/l>Math.max(.23,Math.abs(zBase(p)-zBase(q))/l+.035)+1e-7};
 function pathTooSteep(pts){if(!pts?.length||!bounds(pts))return false;for(const [a,b] of segments(pts)){
  const n=Math.max(1,Math.ceil(dist(a,b)/5));let p=a;
  for(let i=1;i<=n;i++){const q=mix(a,b,i/n);if((near(p)||near(q))&&grade(p,q))return true;p=q}
 }return false}
 function surfaceTooSteep(pts){if(!pts.length||!bounds(pts))return false;
  const c=[pts.reduce((t,p)=>t+p[0],0)/pts.length,pts.reduce((t,p)=>t+p[1],0)/pts.length];
  if(pathTooSteep([...pts,pts[0]]))return true;
  return pts.some(p=>pathTooSteep([c,p]));
 }
 if(h.binalar.some(b=>bounds(b.pts)&&(
  parselArazi(terrain,b).egim>Math.max(.18,parselArazi(base,b).egim+.025)+1e-7||surfaceTooSteep(b.pts)
  )))return {hata:'Yükselti mevcut bina temellerini fazla eğimli yapıyor. Daha geniş veya daha alçak bir alan dene.'};
 if([...h.yollar,...h.disYollar,...h.baglantilar,...h.tarimYollari,...(h.sur?.duvarlar??[]),...h.kopruler,...h.iskeleler].some(e=>pathTooSteep(e.pts)))return {hata:'Yükselti yol, köprü, iskele veya sur eğimini fazla artırıyor. Daha yumuşak bir değişiklik dene.'};
 if(h.tarimAlanlari.some(a=>surfaceTooSteep(a.pts)))return {hata:'Yükselti tarım alanını fazla eğimli yapıyor.'};
 if(h.sur?.kuleler.some(t=>near(t.p)&&[0,Math.PI/2,Math.PI,Math.PI*1.5].some(a=>grade(t.p,[t.p[0]+Math.cos(a)*t.r,t.p[1]+Math.sin(a)*t.r]))))return {hata:'Yükselti sur kulesinin temelini fazla eğimli yapıyor.'};
 return {terrain};
}

// Measure the grade across each foundation, using the same elevation field as roads.
export function parselArazi(m,s){
 const p=[s.cx,s.cy],d=4,z=araziOrnegi(m,p).yukselti,dx=(araziOrnegi(m,[p[0]+d,p[1]]).yukselti-araziOrnegi(m,[p[0]-d,p[1]]).yukselti)/(2*d),dy=(araziOrnegi(m,[p[0],p[1]+d]).yukselti-araziOrnegi(m,[p[0],p[1]-d]).yukselti)/(2*d);
 const heights=s.pts.map(p=>araziOrnegi(m,p).yukselti),span=Math.max(...heights)-Math.min(...heights);
 return {yukselti:z,egim:Math.max(Math.hypot(dx,dy),span/Math.hypot(s.w,s.h))};
}
// Marching triangles: each drawn contour is an isovalue of the same deterministic
// elevation field used for the route and placement scores. Stitch shared endpoints.
export function yukseltiCizgileri(plan,terrain){
 if(terrain.rough<.3&&!terrain.duzenlemeler?.length)return [];
 const {W,H}=plan,N=terrain.duzenlemeler?.length?Math.min(180,Math.max(96,Math.ceil(Math.max(W,H)/Math.min(...terrain.duzenlemeler.map(d=>Math.min(d.rx,d.ry)))*5))):72,nx=Math.max(36,Math.round(N*W/Math.max(W,H))),ny=Math.max(36,Math.round(N*H/Math.max(W,H)));
 const grid=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>{const p=[W*i/nx,H*j/ny];return {p,z:araziOrnegi(terrain,p).yukselti}}));
 const zs=grid.flat().map(v=>v.z),min=Math.min(...zs),max=Math.max(...zs),count=terrain.duzenlemeler?.length?16:terrain.rough>=.9?14:9;
 if(max-min<1e-8)return [];
 const step=(max-min)/(count+1),result=[];
 for(let k=1;k<=count;k++){
  const z=min+k*step,parts=[];
  function tri(a,b,c){const vs=[a,b,c],pts=[];for(let i=0;i<3;i++){const u=vs[i],v=vs[(i+1)%3];if((u.z<z)===(v.z<z))continue;pts.push(mix(u.p,v.p,(z-u.z)/(v.z-u.z)))}if(pts.length===2&&dist(...pts)>.00001)parts.push(pts)}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=grid[j][i],b=grid[j][i+1],c=grid[j+1][i+1],d=grid[j+1][i];tri(a,b,c);tri(a,c,d)}
  const graph=new Map(),seen=new Set();
  for(let i=0;i<parts.length;i++)for(const p of parts[i]){const id=key(p);if(!graph.has(id))graph.set(id,[]);graph.get(id).push(i)}
  function walk(i,start){const pts=[start];let at=key(start);while(i!==undefined&&!seen.has(i)){seen.add(i);const [a,b]=parts[i],p=key(a)===at?b:a;pts.push(p);at=key(p);i=graph.get(at)?.find(j=>!seen.has(j))}return pts}
  for(const [id,edges] of graph)if(edges.length===1&&!seen.has(edges[0])){const i=edges[0],p=parts[i].find(p=>key(p)===id);result.push({z,ana:k%4===0,pts:walk(i,p)})}
  for(let i=0;i<parts.length;i++)if(!seen.has(i))result.push({z,ana:k%4===0,pts:walk(i,parts[i][0])});
 }
 return result.filter(e=>e.pts.length>2);
}
export function araziYolMaliyeti(m,pts){
 let cost=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],n=Math.max(1,Math.ceil(dist(a,b)/8));let prev=araziOrnegi(m,a);
  for(let j=1;j<=n;j++){const p=mix(a,b,j/n),q=araziOrnegi(m,p),step=dist(a,b)/n;if(step<1e-8)continue;
   const slope=Math.abs(q.yukselti-prev.yukselti)/step,wet=(q.islaklik+prev.islaklik)/2,obstacle=(q.engel+prev.engel)/2;
   cost+=step*(1+(m.soguk?1.2:1)*(2.4*slope+16*slope*slope)+wet*2.8+obstacle);prev=q;
  }
 }return cost;
}
function curved(a,b,offset,steps=6){
 const len=dist(a,b);if(len<1e-7||!offset)return[a,b];const n=[-(b[1]-a[1])/len,(b[0]-a[0])/len];
 return Array.from({length:steps+1},(_,i)=>{if(i===0)return a;if(i===steps)return b;const t=i/steps,p=mix(a,b,t),k=Math.sin(Math.PI*t)**2*offset;return[p[0]+n[0]*k,p[1]+n[1]*k]});
}
const segments=pts=>pts.slice(1).map((b,i)=>[pts[i],b]);
function pathClearance(pts,binalar,limit){
 let min=limit;const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),minX=Math.min(...xs),maxX=Math.max(...xs),minY=Math.min(...ys),maxY=Math.max(...ys);
 for(const v of binalar){const d=min+v.w+v.h;if(v.cx<minX-d||v.cx>maxX+d||v.cy<minY-d||v.cy>maxY+d)continue;for(const [a,b] of segments(pts))min=Math.min(min,yolBinaMesafesi(a,b,v.pts));if(min<.4)break}
 return min;
}
function pathsCross(a,b){
 for(const [p,q] of segments(a))for(const [r,s] of segments(b)){
  if([p,q].some(x=>[r,s].some(y=>dist(x,y)<.001)))continue;
  if(segIntersects(p,q,r,s))return true;
 }return false;
}
function roadNetwork(plan,gates,binalar,total,seed,terrain){
 if(!total)return {dugumler:[],yollar:[],hedefler:[],girisler:[]};
 const {outer,cx,cy,blocks}=plan,ns=new Map(),es=new Map(),edge=(a,b,block,sinir)=>{
  if(dist(a,b)<.015)return;
  const u=node(a),v=node(b),id=[u.id,v.id].sort().join('|');
  if(!es.has(id))es.set(id,{id,a:u.id,b:v.id,sinir,bloklar:[]});
  const e=es.get(id);if(!e.bloklar.includes(block))e.bloklar.push(block);
 };
 function node(p){const id=key(p);if(!ns.has(id)){const sinir=boundaryIndex(p,outer)>=0,d=sub([cx,cy],p),len=norm(d);ns.set(id,{id,orijinal:p,pts:sinir?[p[0]+d[0]/len*3.5,p[1]+d[1]/len*3.5]:p,sinir})}return ns.get(id)}
 for(const block of blocks)for(let i=0;i<block.poly.length;i++){
  const a=block.poly[i],b=block.poly[(i+1)%block.poly.length],sinir=outer.some((p,j)=>onSegment(a,p,outer[(j+1)%outer.length])&&onSegment(b,p,outer[(j+1)%outer.length]));
  const cuts=[a,...(sinir?gates.map(g=>g.p).filter(p=>onSegment(p,a,b)&&dist(p,a)>.015&&dist(p,b)>.015):[]),b].sort((p,q)=>dist(a,p)-dist(a,q));
  for(let j=1;j<cuts.length;j++)edge(cuts[j-1],cuts[j],block.id,sinir);
 }
 // Rare rounding coincidences can leave a boundary gate in an unsplit edge: use its true nearest junction.
 const girisler=gates.map(g=>{const n=ns.get(key(g.p))??[...ns.values()].filter(n=>n.sinir).sort((a,b)=>dist(a.orijinal,g.p)-dist(b.orijinal,g.p))[0];return{...g,dugum:n.id}});
 const graph=new Map([...ns.keys()].map(id=>[id,[]]));
 for(const e of es.values()){const a=ns.get(e.a),b=ns.get(e.b);e.pts=[a.pts,b.pts];e.uzunluk=dist(a.pts,b.pts);graph.get(e.a).push({id:e.b,e});graph.get(e.b).push({id:e.a,e})}
 const plaza=blocks.find(b=>b.plaza),central=[...ns.values()].filter(n=>!n.sinir).sort((a,b)=>dist(a.pts,[cx,cy])-dist(b.pts,[cx,cy]));
 // Only bend inside the existing street corridor, never displace a junction,
 // the plaza edge, wall, building or an adjacent street.
 const edges=[...es.values()];
 for(const e of edges){
  const baseline=e.pts;let best=araziYolMaliyeti(terrain,baseline);
  const max=Math.min(4.5,e.uzunluk*.10)*(terrain.rough>.2?1:terrain.orman||terrain.bataklik||terrain.yeralti?.75:0);
  if(!e.sinir&&!(plaza&&e.bloklar.includes(plaza.id))&&max>.7){
   for(const k of [-1,-.5,.5,1]){
    const pts=curved(...baseline,k*max),cost=araziYolMaliyeti(terrain,pts)+Math.abs(k*max)*.12;
    if(cost>=best||!pts.every(p=>inside(outer,p))||pathClearance(pts,binalar,7)<5||edges.some(other=>other!==e&&pathsCross(pts,other.pts)))continue;
    e.pts=pts;best=cost;
   }
  }
  e.uzunluk=segments(e.pts).reduce((sum,[a,b])=>sum+dist(a,b),0);
  e.araziMaliyeti=araziYolMaliyeti(terrain,e.pts);
 }
 const hedefler=plaza?plaza.poly.map(p=>key(p)).filter(id=>ns.has(id)):central.length?[central[0].id]:[girisler[0]?.dugum??[...ns.keys()][0]];
 // Multi-source shortest paths from the plaza (or village's central junction).
 // Perimeter paths receive a higher cost, so main routes prefer internal streets.
 const D=new Map([...ns.keys()].map(id=>[id,Infinity])),prev=new Map(),open=new Set(ns.keys());
 for(const id of hedefler)D.set(id,0);
 while(open.size){let u=null,min=Infinity;for(const id of open)if(D.get(id)<min){min=D.get(id);u=id}if(u===null)break;open.delete(u);for(const x of graph.get(u)){if(!open.has(x.id))continue;const candidate=min+x.e.araziMaliyeti*(x.e.sinir?2.8:1);if(candidate<D.get(x.id)){D.set(x.id,candidate);prev.set(x.id,{next:u,e:x.e})}}}
 const mains=new Set();for(const g of girisler){let id=g.dugum;for(let i=0;i<ns.size&&prev.has(id);i++){const p=prev.get(id);mains.add(p.e.id);id=p.next}}
 if(plaza)for(const e of es.values())if(e.bloklar.includes(plaza.id))mains.add(e.id);
 // For tiny villages with only boundary junctions, the links between entrances
 // are still main routes. Keep the perimeter close to the wall where necessary.
 const roads=[];
 const count=new Map();for(const b of binalar)count.set(b.blok,(count.get(b.blok)??0)+1);
 function safeWidth(pts,w){return Math.min(w,Math.max(.25,2*(pathClearance(pts,binalar,w/2+.9)-.75)))}
 for(const e of es.values()){
  const ana=mains.has(e.id),minor=e.sinir||e.uzunluk<22||e.bloklar.reduce((sum,i)=>sum+(count.get(i)??0),0)<5||rng(seed+'/patika/'+e.id)()<.18;
  const tur=ana?'ana':minor?'patika':'sokak',width=e.sinir?(ana?7.0:4.3):tur==='ana'?14.5:tur==='sokak'?8.8:4.8;
  roads.push({...e,tur,genislik:safeWidth(e.pts,width)});
 }
 for(const g of girisler){const n=ns.get(g.dugum),pts=[g.p,n.pts],width=Math.min(12.5,Math.max(3,dist(g.a,g.b)-5));roads.push({id:'giris-'+g.i,a:null,b:g.dugum,pts,sinir:false,bloklar:[],tur:'ana',genislik:safeWidth(pts,width),giris:true})}
 return{dugumler:[...ns.values()],yollar:roads,hedefler,girisler};
}
// Attach each street-facing building to the actual road centerline, not a nearby
// decorative polygon. A connector belongs to a specific road and has a clear facade endpoint.
function binaBaglantilari(binalar,yollar,harita=null){
 const byBlock=new Map();
 for(const e of yollar)for(const id of e.bloklar){if(!byBlock.has(id))byBlock.set(id,[]);byBlock.get(id).push(e)}
 const result=[];
 const kirsalYollar=harita&&binalar.some(b=>b.kirsal)?yolCizimAgi({...harita,yollar}):[];
 for(const b of binalar){
  const n=b.cephe,door=[b.cx+n[0]*b.h/2,b.cy+n[1]*b.h/2],far=[door[0]+n[0]*55,door[1]+n[1]*55],options=[];
  const nearby=binalar.filter(v=>v!==b&&dist([b.cx,b.cy],[v.cx,v.cy])<100);
  for(const e of b.kirsal?kirsalYollar:(byBlock.get(b.blok)??[]))for(const [a,z] of segments(e.pts)){
   const v=sub(far,door),w=sub(z,a),det=cross(v,w),q=sub(a,door);
   if(Math.abs(det)>1e-9){const t=cross(q,w)/det,u=cross(q,v)/det;if(t>=0&&t<=1&&u>=-1e-7&&u<=1+1e-7)options.push({e,p:mix(door,far,t),direct:true})}
   // When a street corner lies within the setback, try the visible closest point.
   const d=dot(w,w),u=d>1e-9?Math.max(0,Math.min(1,dot(sub(door,a),w)/d)):0,p=mix(a,z,u);
   if(dot(sub(p,door),n)>0&&dist(door,p)<35)options.push({e,p,direct:false});
  }
  options.sort((a,z)=>Number(z.direct)-Number(a.direct)||dist(door,a.p)-dist(door,z.p)||a.e.id.localeCompare(z.e.id));
  const hit=options.find(c=>dot(sub(c.p,door),n)>0&&dist(door,c.p)<38&&pathClearance([door,c.p],nearby,3)>=2.4&&(!b.kirsal||kirsalGecisAcik(harita,door,c.p)));
  // Keep the original visible facade whenever it works. An explicitly placed
  // building may use a different wall; its angle and exact centre stay fixed.
  let access=hit?{...hit,door,n,depth:b.h/2}:null;
  if(!access&&harita&&(b.kirsal||b.elleKonum)){
   const roads=b.kirsal?kirsalYollar:(byBlock.get(b.blok)??[]),center=[b.cx,b.cy],alts=[];
   const closest=(p,a,z)=>{const v=sub(z,a),d=dot(v,v);return d>1e-9?mix(a,z,Math.max(0,Math.min(1,dot(sub(p,a),v)/d))):a;};
   for(let i=0;i<b.pts.length;i++){
    const l=b.pts[i],r=b.pts[(i+1)%b.pts.length],mid=mix(l,r,.5),axis=sub(mid,center),depth=norm(axis),out=axis.map(v=>v/depth);
    // Inset the entrance slightly from corners, but permit access along the wall.
    const edgeA=mix(l,r,.12),edgeB=mix(l,r,.88);
    for(const e of roads)for(const [a,z] of segments(e.pts)){
     if(pointSeg(mid,a,z)>38+dist(l,r)/2)continue;
     for(const p of [closest(mid,a,z),closest(edgeA,a,z),closest(edgeB,a,z),a,z]){
      const from=closest(p,edgeA,edgeB);
      if(dot(sub(p,from),out)<=1e-7||dist(from,p)>=38)continue;
      alts.push({e,p,door:from,n:out,depth,d:dist(from,p)});
     }
    }
   }
   alts.sort((a,z)=>a.d-z.d||a.e.id.localeCompare(z.e.id));
   access=alts.find(c=>pathClearance([c.door,c.p],nearby,3)>=2.4&&kirsalGecisAcik(harita,c.door,c.p));
  }
  if(!access)return null;
  const visibleRadius=['degirmen','kule'].includes(b.bicim)?Math.min(b.w,b.h)*.45:access.depth;
  const entrance=visibleRadius===access.depth?access.door:[b.cx+access.n[0]*visibleRadius,b.cy+access.n[1]*visibleRadius];
  result.push({id:b.id,bina:b.id,yol:access.e.id,pts:[entrance,access.door,access.p],genislik:b.tip==='yer'?3.8:3.2});
 }
 return result;
}
// Each water feature uses its own closed outline; sea/river may touch the map edge.
// The land of an island is represented as the inverse of its coastline.
function waterPlan(plan,ayar,seed){
 const {W,H,cx,cy,outer}=plan,a=new Set(ayar.araziler??[]),r=rng(seed+'/su-v2');
 const ada=ayar.kiyi==='ada'||a.has('ada'),deniz=ada||ayar.kiyi==='deniz'||a.has('deniz-kiyisi'),nehir=!!(ayar.nehir||a.has('akarsu-kiyisi')),gol=!!(ayar.gol||a.has('gol-kiyisi'));
 const minX=Math.min(...outer.map(p=>p[0])),maxX=Math.max(...outer.map(p=>p[0])),minY=Math.min(...outer.map(p=>p[1])),maxY=Math.max(...outer.map(p=>p[1]));
 const suAlanlari=[];let shore=null,bank=null;
 if(ada){const base=outer.map(p=>{const d=sub(p,[cx,cy]),l=norm(d),k=32+r()*13;return[p[0]+d[0]/l*k,p[1]+d[1]/l*k]});shore=hull(base);suAlanlari.push({id:'ada',tur:'deniz',pts:shore,kara:true})}
 else if(deniz){
  const phase=r()*TAU,amp=Math.max(16,Math.min(68,plan.ry*.23)),pts=Array.from({length:97},(_,i)=>{
   const y=H*i/96,t=(y-cy)/Math.max(1,plan.ry),outside=Math.max(0,Math.abs(t)-.57),wave=amp*(.65*Math.sin(t*2.7+phase)+.23*Math.sin(t*6.2+phase));
   const land=outer.flatMap((a,j)=>{const b=outer[(j+1)%outer.length];return (a[1]<=y&&b[1]>y||b[1]<=y&&a[1]>y)?[mix(a,b,(y-a[1])/(b[1]-a[1]))[0]]:[]});
   const limit=land.length?Math.max(...land)+16:cx+plan.rx*.22;
   // Keep a separate northern lake on land when both water types are selected.
   return [Math.max(limit,gol?maxX+14-Math.max(0,y-minY)*.9+Math.max(0,Math.sin(y/H*TAU*1.7+phase))*amp*.35:0,Math.min(W-40,maxX+26+wave-outside*amp*1.45)),y];
  });
  shore=pts;suAlanlari.push({id:'deniz',tur:'deniz',pts:[...pts,[W,H],[W,0]],kiyilar:[pts]});
 }
 if(nehir&&!ada){
  const west=deniz,phase=r()*TAU,center=Array.from({length:49},(_,i)=>{const y=H*i/48,x=(west?minX-43:maxX+43)+9*Math.sin(y/H*TAU*1.6+phase)+4*Math.sin(y/H*TAU*3.2+phase);return[x,y]});
  const left=center.map(([x,y])=>[x-12-3*Math.sin(y/H*TAU+phase),y]),right=center.map(([x,y])=>[x+12+3*Math.sin(y/H*TAU+phase),y]);
  if(!shore){shore=left;bank=right}suAlanlari.push({id:'nehir',tur:'nehir',pts:[...left,...right.slice().reverse()],kiyilar:[left,right]});
 }
 // A finite lake or oasis is not an ocean. Fit pools in the free margin rather than over buildings.
 function pool(id,tur,side,position,size){
  const inward=side==='right'?maxX:side==='left'?minX:side==='top'?minY:maxY,vertical=side==='right'||side==='left';
  const width=vertical?(side==='right'?W-maxX:minX):(side==='top'?minY:H-maxY),radius=Math.min(size,width*.29),anchor=inward+(side==='right'||side==='bottom'?1:-1)*width*.55;
  const px=vertical?anchor:W*position,py=vertical?H*position:anchor,rx=vertical?radius:Math.min(size*1.7,W*.15),ry=vertical?Math.min(size*1.8,H*.20):radius,phase=r()*TAU;
  const pts=Array.from({length:40},(_,i)=>{const t=i*TAU/40,q=1+.09*Math.sin(3*t+phase)+.05*Math.sin(5*t+phase);return[px+rx*q*Math.cos(t),py+ry*q*Math.sin(t)]});
  if(pts.every(p=>p[0]>2&&p[0]<W-2&&p[1]>2&&p[1]<H-2&&!inside(outer,p)&&!suAlanlari.some(f=>featureContains(f,p))))suAlanlari.push({id,tur,pts});
 }
 if(!ada){if(gol){
  // Broad closed lake: the landward bank is close to the settlement; the opposite bank is visible.
  const top=deniz||nehir,phase=r()*TAU;
  const near=top?minY-14:maxX+14,far=top?12:W-15,along=top?cx:cy;
  const normal=(near+far)/2,depth=Math.abs(far-near)/2,span=top?Math.min(plan.rx*(deniz?.61:.83),cx-18,W-cx-18):Math.min(plan.ry*.99,cy-18,H-cy-18);
  const pts=Array.from({length:112},(_,i)=>{
   const t=i*TAU/112,q=.91+.06*Math.sin(t*3+phase)+.025*Math.sin(t*7+phase),sin=Math.sin(t),cos=Math.cos(t),u=along+span*q*Math.sign(sin)*Math.abs(sin)**.84,v=normal+depth*q*Math.sign(cos)*Math.abs(cos)**.76;
   return top?[u,v]:[v,u];
  });
  suAlanlari.push({id:'gol',tur:'gol',pts,kiyilar:[[...pts,pts[0]]]});
 }if(a.has('vaha'))pool('vaha','vaha',gol?'bottom':deniz||nehir?'top':'right',.43,16);
  if(a.has('bataklik')){pool('bataklik-1','bataklik','bottom',.29,21);pool('bataklik-2','bataklik','bottom',.65,16)}}
 return {ada,deniz,nehir:suAlanlari.some(f=>f.tur==='nehir'),su:suAlanlari.length>0,shore,bank,suAlanlari};
}
function pointInPolygon(pts,p){
 let inside=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[j],b=pts[i];if(onSegment(p,a,b,.000001))return true;if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside;
}
function featureContains(f,p){const hit=pointInPolygon(f.pts,p);return f.kara?!hit:hit}
export function suIcerir(h,p){return h.suAlanlari.some(f=>featureContains(f,p))}
function wetIntervals(water,a,b){
 const v=sub(b,a),cuts=[0,1];for(const f of water.suAlanlari)for(let i=0;i<f.pts.length;i++){const c=f.pts[i],d=f.pts[(i+1)%f.pts.length],w=sub(d,c),det=cross(v,w);if(Math.abs(det)<1e-9)continue;const e=sub(c,a),t=cross(e,w)/det,u=cross(e,v)/det;if(t>1e-8&&t<1-1e-8&&u>=-1e-8&&u<=1+1e-8)cuts.push(t)}
 cuts.sort((a,b)=>a-b);const wet=[];
 for(let i=1;i<cuts.length;i++){const lo=cuts[i-1],hi=cuts[i];if(hi-lo<1e-8)continue;const f=water.suAlanlari.find(f=>featureContains(f,mix(a,b,(lo+hi)/2)));if(!f)continue;const last=wet.at(-1);if(last&&last.f===f&&Math.abs(last.hi-lo)<1e-7)last.hi=hi;else wet.push({lo,hi,f})}return wet;
}
function disYolAgi(plan,ag,terrain,water,binalar){
 const {W,H,outer}=plan,disYollar=[],kopruler=[],iskeleler=[];
 const dryPath=pts=>pts.every(p=>p[0]>=-.001&&p[0]<=W+.001&&p[1]>=-.001&&p[1]<=H+.001&&!suIcerir(water,p))&&segments(pts).every(([a,b])=>!wetIntervals(water,a,b).length&&Array.from({length:9},(_,j)=>mix(a,b,j/8)).every(p=>!inside(outer,p,-.01)));
 function route(a,b){
  let pts=[a,b],best=araziYolMaliyeti(terrain,pts);
  const len=dist(a,b),max=Math.min(35,len*.34)*(terrain.rough>.22?1:terrain.orman||terrain.bataklik||terrain.yeralti?.8:0);
  for(const k of [-1,-.66,-.33,.33,.66,1]){
   const cand=curved(a,b,k*max,8),cost=araziYolMaliyeti(terrain,cand)+Math.abs(k*max)*.04;
   if(cost<best&&dryPath(cand)&&!disYollar.some(x=>pathsCross(cand,x.pts))){pts=cand;best=cost}
  }
  return pts;
 }
 function add(g,asama,pts,w){if(dist(pts[0],pts.at(-1))<.001)return;disYollar.push({id:'dis-'+g.i+'-'+asama,giris:g.i,asama,pts,genislik:w,araziMaliyeti:araziYolMaliyeti(terrain,pts)})}
 for(const g of ag.girisler){
  const d=sub(g.end,g.p),l=norm(d);if(l<.1)continue;
  const dir=[d[0]/l,d[1]/l],ts=[dir[0]>0?(W-g.p[0])/dir[0]:dir[0]<0?-g.p[0]/dir[0]:Infinity,dir[1]>0?(H-g.p[1])/dir[1]:dir[1]<0?-g.p[1]/dir[1]:Infinity],t=Math.min(...ts);
  const far=[Math.max(0,Math.min(W,g.p[0]+dir[0]*t)),Math.max(0,Math.min(H,g.p[1]+dir[1]*t))],w=ag.yollar.find(e=>e.id==='giris-'+g.i)?.genislik??9;
  const wet=wetIntervals(water,g.p,far),first=wet[0];
  if(!first){add(g,'yaklasim',route(g.p,far),w);continue}
  // Only a complete river crossing can become a bridge. No roads across open sea, lakes or ponds.
  const len=dist(g.p,far),pad=(w/2+3)/len;
  if(first.f.tur==='nehir'&&first.hi<1-pad&&first.lo>pad&&first.hi-first.lo<.6){
   const a=mix(g.p,far,first.lo-pad),b=mix(g.p,far,first.hi+pad),end=wet.length>1?mix(g.p,far,Math.max(first.hi+pad,wet[1].lo-pad)):far;
   if(!suIcerir(water,a)&&!suIcerir(water,b)&&dryPath([g.p,a])&&dryPath([b,end])&&dist(b,end)>1){
    add(g,'yaklasim',route(g.p,a),w);kopruler.push({id:'kopru-'+g.i,giris:g.i,pts:[a,b],genislik:w,nehir:first.f.id});add(g,'devam',route(b,end),w);continue;
   }
  }
  // Waterbody on the way: end safely on land, never draw an unsupported water crossing.
  const end=mix(g.p,far,Math.max(0,first.lo-pad));add(g,'yaklasim',route(g.p,end),w);
  // A pier is a distinct waterfront structure, connected to the exterior approach.
  // No new record is invented; it belongs to a nearby existing harbor/iskele.
  if(['deniz','gol'].includes(first.f.tur)&&!first.f.kara&&first.hi-first.lo>.025){
   const harbor=binalar.filter(b=>b.bicim==='liman'&&!iskeleler.some(k=>k.bina===b.id)).sort((a,b)=>dist([a.cx,a.cy],end)-dist([b.cx,b.cy],end))[0];
   const tip=mix(g.p,far,Math.min(first.hi-.004,first.lo+Math.min(28,len*.17)/len));
   if(harbor&&dist(g.p,end)>1&&dist(end,tip)>6&&suIcerir(water,tip))iskeleler.push({id:'iskele-'+g.i,bina:harbor.id,giris:g.i,su:first.f.id,pts:[end,tip],genislik:Math.min(9,w)});
  }
 }
 return {disYollar,kopruler,iskeleler};
}

// Fortifications sit just outside the existing perimeter road. Their openings
// are cut at intersections with actual exterior approaches, not at arbitrary points.
export const surTurleri={
 ahsap:{ad:'Ahşap Sur',renk:'#8f6743',dolgu:'#bd956a',genislik:3.6,kule:3.4,aralik:112},
 tas:{ad:'Taş Sur',renk:'#514f4a',dolgu:'#bbb8af',genislik:5.1,kule:4.2,aralik:91},
 tahkim:{ad:'Tahkim Edilmiş Taş Sur',renk:'#403e3a',dolgu:'#a9a69c',genislik:6.8,kule:5.0,aralik:70}
};
function surTuru(ayar,yonetim){
 const n=Number(ayar.nufus??0),r=({'Yoksul':0,'Mütevazı':1,'Rahat':2,'Zengin':3})[ayar.ekonomi]??1;
 const risk=yonetim?.guvenlik==='tehlikeli'||yonetim?.guvenlik==='gergin'||yonetim?.tehditler?.includes('sinir');
 const rock=(ayar.araziler??[]).some(x=>['dag','plato','kanyon','yeralti','tepe'].includes(x));
 const forest=(ayar.araziler??[]).includes('orman')||ayar.orman;
 const strength=(n>=12001?4:n>=5001?3:n>=2001?2:n>=401?1:0)+r+(rock?1:0)-(forest?1:0)+(risk?1:0);
 return strength>=6&&n>=2001&&r>=1?'tahkim':strength>=3?'tas':'ahsap';
}
function disSinir(outer,offset){
 return outer.map((p,i)=>{
  const a=outer[(i+outer.length-1)%outer.length],b=outer[(i+1)%outer.length],u=sub(p,a),v=sub(b,p),l=norm(u),m=norm(v),n=[u[1]/l,-u[0]/l],q=[v[1]/m,-v[0]/m],den=1+dot(n,q);
  return [p[0]+offset*(n[0]+q[0])/Math.max(.15,den),p[1]+offset*(n[1]+q[1])/Math.max(.15,den)];
 });
}
function crossing(a,b,c,d){
 const u=sub(b,a),v=sub(d,c),den=cross(u,v);if(Math.abs(den)<1e-8)return null;
 const e=sub(c,a),t=cross(e,v)/den,z=cross(e,u)/den;
 return t>=-1e-7&&t<=1+1e-7&&z>=-1e-7&&z<=1+1e-7?{t:Math.max(0,Math.min(1,t)),z:Math.max(0,Math.min(1,z))}:null;
}
function savunmaPlani(plan,ayar,yonetim,water,ag,dis,binalar){
 if(!ayar.sur||!binalar.length)return null;
 const tur=surTuru(ayar,yonetim),style=surTurleri[tur],{outer,W,H}=plan;
 // Leave dry ground for the wall even on a coast, island or river bank.
 let outline=outer;
 for(const offset of [7,5,3,1]){
  const q=disSinir(outer,offset);
  if(q.every((p,i)=>p[0]>5&&p[0]<W-5&&p[1]>5&&p[1]<H-5&&!suIcerir(water,p)&&!wetIntervals(water,p,q[(i+1)%q.length]).length)){outline=q;break}
 }
 const edges=outline.map((p,i)=>({a:p,b:outline[(i+1)%outline.length],i,len:dist(p,outline[(i+1)%outline.length])}));
 let perimeter=0;for(const e of edges){e.start=perimeter;perimeter+=e.len}
 const at=t=>{t=((t%perimeter)+perimeter)%perimeter;const e=edges.find(e=>t<e.start+e.len)??edges.at(-1);return mix(e.a,e.b,(t-e.start)/e.len)};
 const delta=(a,b)=>Math.min(Math.abs(a-b),perimeter-Math.abs(a-b));
 const roads=[...ag.yollar,...dis.disYollar,...dis.kopruler,...dis.iskeleler];
 const gateRecords=[];
 for(const g of ag.girisler){
  const road=dis.disYollar.find(r=>r.giris===g.i&&r.asama==='yaklasim'),actual=road?.pts??[g.p,g.end],extended=[...actual];
  if(extended.length<2)extended.push(g.end);
  // A short landing may stop before the wall setback; keep an opening facing it.
  const end=extended.at(-1),last=extended.at(-2),dir=sub(end,last),len=norm(dir);
  if(len>.01)extended.push([end[0]+dir[0]/len*18,end[1]+dir[1]/len*18]);
  let hit=null;
  for(let j=1;j<extended.length&&!hit;j++)for(const e of edges){const h=crossing(e.a,e.b,extended[j-1],extended[j]);if(h){const rv=sub(extended[j],extended[j-1]),wv=sub(e.b,e.a),angle=Math.abs(cross(rv,wv))/(Math.max(.001,norm(rv)*e.len));hit={s:e.start+e.len*h.t,angle};break}}
  if(!hit){const e=edges[g.i];hit={s:e.start+e.len*g.t,angle:1}}
  const w=road?.genislik??ag.yollar.find(r=>r.id==='giris-'+g.i)?.genislik??5;
  const gap=Math.min(24,Math.max(7,(w/2+style.kule+1.6)/Math.max(.5,hit.angle)));
  const p=at(hit.s),dx=p[0]-plan.cx,dy=p[1]-plan.cy;
  const yön=Math.abs(dx/plan.rx)>Math.abs(dy/plan.ry)?(dx>0?'Doğu':'Batı'):(dy>0?'Güney':'Kuzey');
  const waterfront=dis.iskeleler.some(k=>k.giris===g.i);
  gateRecords.push({id:'sur-kapi-'+g.i,giris:g.i,s:hit.s,p,genislik:gap*2,ad:(waterfront?'Liman':yön)+' Kapısı',aralik:gap,pts:[at(hit.s-gap),at(hit.s+gap)]});
 }
 // Split every wall edge at all openings; arc-length cuts also cover corners.
 const duvarlar=[];
 for(const e of edges){
  const cuts=[e.start,e.start+e.len];
  for(const g of gateRecords)for(const x of [g.s-g.aralik,g.s+g.aralik])for(const t of [x-perimeter,x,x+perimeter])if(t>e.start+1e-6&&t<e.start+e.len-1e-6)cuts.push(t);
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i],mid=(a+b)/2;if(b-a<.01||gateRecords.some(g=>delta(mid,g.s)<g.aralik))continue;const pts=[mix(e.a,e.b,(a-e.start)/e.len),mix(e.a,e.b,(b-e.start)/e.len)];if(!wetIntervals(water,...pts).length)duvarlar.push({pts,genislik:style.genislik})}
 }
 const kuleler=[];
 function tower(p,gate=null){
  const r=style.kule;if(suIcerir(water,p)||Array.from({length:8},(_,i)=>[p[0]+r*Math.cos(i*TAU/8),p[1]+r*Math.sin(i*TAU/8)]).some(q=>suIcerir(water,q)))return;
  if(roads.some(e=>segments(e.pts).some(([a,b])=>pointSeg(p,a,b)<r+e.genislik/2+.7)))return;
  if(kuleler.some(t=>dist(t.p,p)<r*3)||binalar.some(b=>inside(b.pts,p)||b.pts.some((a,i)=>pointSeg(p,a,b.pts[(i+1)%b.pts.length])<r+1)))return;
  kuleler.push({id:'sur-kule-'+kuleler.length,p,r,kapı:gate?.id??null});
 }
 for(const g of gateRecords)for(const p of g.pts)tower(p,g);
 const n=Number(ayar.nufus??0),cap=n<=400?2:n<=900?4:n<=2000?6:n<=5000?10:n<=12000?16:n<=25000?22:36;
 const count=Math.min(cap,Math.max(2,Math.ceil(perimeter/style.aralik)));
 for(let i=0;i<count;i++){
  const s=perimeter*(i+.5)/count;
  if(!gateRecords.some(g=>delta(s,g.s)<g.aralik+style.kule*2))tower(at(s));
 }
 // Actual watch posts remain independently selectable from the settlement record.
 const watch=binalar.filter(b=>b.bicim==='kule');
 for(const g of gateRecords){const near=watch.slice().sort((a,b)=>dist([a.cx,a.cy],g.p)-dist([b.cx,b.cy],g.p))[0];if(near&&dist([near.cx,near.cy],g.p)<75)g.nobetlik=near.id}
 return {tur,ad:style.ad,gates:ag.girisler,kapilar:gateRecords,duvarlar,kuleler,disSinir:outline};
}

// Land use is derived solely from the current settlement economy and geography.
// Parcels are fitted against the real dry-land outline and existing approach roads.
const meraUrunu=ad=>!/tavuk|yumurta|ördek|kaz eti|hindi|bıldırcın|kümes|arı |bal$|balmumu|ipek|böcek|balık/i.test(ad.toLocaleLowerCase('tr'));
function tarimUrunTuru(ad){
 const name=ad.toLocaleLowerCase('tr');
 const orchard=/^(elma|armut|incir|nar|badem|erik|vişne|zeytin|hurma|limon|portakal|narenciye|dut|papaya|muz|kakao|hindistan cevizi|demirhindi|keçiboynuzu|trabzon hurması|ekmek ağacı meyvesi)$/i;
 return /sera|kapalı|mantar|korunaklı/.test(name)?'sera':/üzüm/.test(name)?'bag':orchard.test(name)?'bahce':/^(domates|biber|patlıcan|salatalık|kabak|lahana|marul|havuç|soğan|sarımsak|pırasa|turp|şalgam|ıspanak|pancar|bezelye|fasulye|patates)$/.test(name)?'sebze':'tarla';
}
export function kirsalAlanlar(plan,ayar,terrain,water,dis,total,seed){
 const {W,H,outer}=plan,r=rng(seed+'/kirsal-v1'),ar=new Set(ayar.araziler??[]),g=new Set(ayar.gecimKaynaklari??(ayar.tarim?['tarim']:[])),iklim=ayar.iklim??'okyanusal';
 const cold=['tundra','kutup'].includes(iklim),underground=ar.size===1&&ar.has('yeralti'),desert=iklim==='col'||ar.has('col'),steppe=iklim==='bozkir'||ar.has('bozkir')||ar.has('savan'),warm=['ekvatoral','savan','muson','nemli-subtropikal'].includes(iklim);
 const products=(ayar.uretimKaynaklari?.urunler??[]).filter(x=>x.gecim==='tarim'&&typeof x.ad==='string');
 const cropType=ad=>cold||underground?'sera':tarimUrunTuru(ad);
 const animalProducts=(ayar.uretimKaynaklari?.urunler??[]).filter(x=>x.gecim==='hayvancilik'&&typeof x.ad==='string'&&meraUrunu(x.ad));
 const tarim=g.has('tarim'),hayvan=g.has('hayvancilik'),fields=[],paths=[],plants=[];
 const roads=[...dis.disYollar,...dis.kopruler,...dis.iskeleler];
 const roadSegments=roads.flatMap(e=>segments(e.pts).map(([a,b])=>({a,b,e})));
 const good=p=>p[0]>4&&p[0]<W-4&&p[1]>4&&p[1]<H-4&&!suIcerir(water,p);
 const pDist=(p,shape)=>Math.min(...shape.map((a,i)=>pointSeg(p,a,shape[(i+1)%shape.length])));
 const roadDist=p=>roadSegments.reduce((m,{a,b,e})=>Math.min(m,pointSeg(p,a,b)-(e.genislik??4)/2),Infinity);
 const clearPoly=pts=>pts.every(good)&&!haritaCakisma(outer,pts)&&!water.suAlanlari.some(f=>!f.kara&&f.pts.some(p=>inside(pts,p)))&&pts.every((a,i)=>!wetIntervals(water,a,pts[(i+1)%pts.length]).length)&&!roadSegments.some(({a,b,e})=>yolBinaMesafesi(a,b,pts)<(e.genislik??4)/2+4);
 const variants=tarim&&products.length?products.map(x=>({tur:cropType(x.ad),urun:x.ad})):tarim?[{tur:cold||underground?'sera':'tarla',urun:null}]:[];
 if(hayvan&&!cold&&!underground)variants.push({tur:'mera',urun:null});
 const candidates=[];
 if(total&&variants.length)for(const e of dis.disYollar){
  // Sample the actual polyline at intervals; align the field frontage to the local tangent.
  let traversed=0,next=18;
  for(const [a,b] of segments(e.pts)){
   const length=dist(a,b);if(length<1e-6)continue;const u=sub(b,a).map(v=>v/length),n=[-u[1],u[0]];
   while(next<traversed+length){const p=mix(a,b,(next-traversed)/length);for(const sign of [-1,1]){
    const d=n.map(v=>v*sign),adir=Math.atan2(u[1],u[0]);candidates.push({p,d,adir,e,rank:r()});
   }next+=24;}traversed+=length;
  }
 }
 // First allocate different actual products and a pasture, then repeat where capacity allows.
 const target=Math.min(28,Math.max(variants.length,Math.ceil(Math.sqrt(total)*.95)));
 for(let i=0;i<target&&variants.length;i++){
  const kind=variants[i%variants.length],covered=kind.tur==='sera';
  const eligible=candidates.slice().sort((a,b)=>a.rank-b.rank);
  let done=false;
  for(const c of eligible){
   for(const shrink of [1,.72,.48]){
    const w=(kind.tur==='mera'?66:kind.tur==='bahce'?49:54)*shrink,h=(kind.tur==='mera'?45:kind.tur==='sera'?20:36)*shrink;
    const setback=c.e.genislik/2+8,front=[c.p[0]+c.d[0]*setback,c.p[1]+c.d[1]*setback],cx=front[0]+c.d[0]*h/2,cy=front[1]+c.d[1]*h/2,pts=rect(cx,cy,w,h,c.adir);
    if(!clearPoly(pts)||fields.some(f=>haritaCakisma(f.pts,rect(cx,cy,w+5,h+5,c.adir)))||paths.some(p=>yolBinaMesafesi(p.pts[0],p.pts[1],pts)<3))continue;
    if(!good(front)||!good(c.p)||wetIntervals(water,front,c.p).length||fields.some(f=>yolBinaMesafesi(front,c.p,f.pts)<2)||inside(outer,front)||inside(outer,c.p))continue;
    const grade=parselArazi(terrain,{cx,cy,w,h,pts}).egim;
    if(!covered&&grade>(kind.tur==='mera'?.46:.30))continue;
    const fresh=water.suAlanlari.filter(f=>['nehir','gol','vaha'].includes(f.tur));
    if(desert&&!covered&&(!fresh.length||Math.min(...fresh.map(f=>pDist([cx,cy],f.pts)))>125))continue;
    const id='kirsal-'+fields.length;
    fields.push({id,...kind,...(kind.tur==='mera'&&animalProducts.length?{urun:animalProducts[fields.filter(f=>f.tur==='mera').length%animalProducts.length].ad}:{}),cx,cy,w,h,aci:c.adir,pts,egim:grade});paths.push({id,yol:c.e.id,pts:[front,c.p],genislik:2.5});candidates.splice(candidates.indexOf(c),1);done=true;break;
   }
   if(done)break;
  }
 }
 // No exterior woodland in caves or on polar ice; tundra gets low ground cover.
 if(underground||iklim==='kutup')return {tarimAlanlari:fields,tarimYollari:paths,bitkiler:plants};
 // Only genuinely wooded terrain gets groves. Forestry as a livelihood alone
 // may increase the number of trees, but does not turn open land into forest.
 const forest=!cold&&(ar.has('orman')||ayar.orman===true);
 const density=forest?1:desert?.11:steppe?.22:cold?.27:warm?.62:g.has('ormancilik')?.54:.36;
 const kind=cold?'yosun':desert?'cali':steppe?'cali':warm?'genis':['subarktik','dag'].includes(iklim)||ar.has('dag')?'igne':iklim==='akdeniz'?'karisik':'genis';
 const cap=Math.min(300,Math.round((45+Math.sqrt(Math.max(1,total))*14)*density));
 const centers=forest?Array.from({length:Math.max(5,Math.ceil(cap/13))},()=>[W*r(),H*r()]):[];
 const spread=Math.max(24,Math.min(95,Math.min(W,H)*.12));
 for(let attempt=0;attempt<cap*40&&plants.length<cap;attempt++){
  // Open land samples the entire map, not the surroundings of cluster centers.
  // Variable-radius spacing prevents adjacent tree crowns forming accidental groves.
  const p0=forest?centers[attempt%centers.length]:null,p=p0?[p0[0]+(r()-.5)*spread,p0[1]+(r()-.5)*spread]:[W*r(),H*r()];
  const tur=kind==='karisik'?(r()<.52?'igne':'genis'):kind,rad=tur==='cali'||tur==='yosun'?2.6+r()*1.9:3.8+r()*3;
  if(!good(p)||inside(outer,p)||pDist(p,outer)<rad+5||roadDist(p)<rad+4||fields.some(f=>inside(f.pts,p)||pDist(p,f.pts)<rad+3)||paths.some(e=>pointSeg(p,...e.pts)<rad+3)||plants.some(b=>dist(b.p,p)<(forest?(b.r+rad)*.83:Math.max(19,(b.r+rad)*2.7))))continue;
  if(water.suAlanlari.some(f=>pDist(p,f.pts)<rad+3))continue;
  plants.push({id:"bitki-"+key(p),p,r:rad,tur});
 }
 return {tarimAlanlari:fields,tarimYollari:paths,bitkiler:plants};
}

// Districts are a view/placement layer over real plots, not persistent invented records.
export const bolgeTurleri={
 konut:{ad:'Konut Mahallesi',renk:'#d8dcbf',adlar:['Çınar Mahallesi','Eski Mahalle','Sedir Mahallesi','Yeşil Yamaç','Güneş Mahallesi','Kuzey Mahallesi','Meşe Mahallesi']},
 ticaret:{ad:'Ticaret Bölgesi',renk:'#e4cd9d',adlar:['Büyük Çarşı','Kandil Pazarı','Gümüş Çarşı','Kuzey Pazarı','Tüccarlar Mahallesi']},
 zanaat:{ad:'Zanaat Bölgesi',renk:'#dbc3b3',adlar:['Ustalar Mahallesi','Demir Ocağı','Bakır Sokakları','Zanaatkârlar Mahallesi']},
 yonetim:{ad:'Yönetim Bölgesi',renk:'#c6cdd9',adlar:['Yönetim Meydanı','Hükümet Mahallesi','Konaklar Bölgesi']},
 dini:{ad:'Dinî Bölge',renk:'#d5c8df',adlar:['Tapınaklar Mahallesi','Kutsal Meydan','Kandil Mahallesi']},
 liman:{ad:'Liman Bölgesi',renk:'#b9d8d8',adlar:['Eski Liman','Kıyı Mahallesi','İskeleler','Denizkapı']},
 askeri:{ad:'Askerî Bölge',renk:'#d4cbc1',adlar:['Nöbetçiler Mahallesi','Kışlalar Bölgesi','Hisar Mahallesi']},
 soylu:{ad:'Soylu Mahallesi',renk:'#d9c6d0',adlar:['Gümüştepe','Altın Konaklar','Akasya Mahallesi']}
};
export function mekanBolgeTuru(y,water=true){
 const t=y.tip,k=y.kategori,b=mekanBicimi(y);
 if(b==='liman')return water?'liman':'ticaret';
 if(t==='balikhane'&&water)return 'liman';
 if(k==='Yönetim'||t==='yonetim'||t==='kale')return 'yonetim';
 if(k==='Güvenlik'||['nobet','garnizon'].includes(t))return 'askeri';
 if(k==='İnanç'||t==='tapinak')return 'dini';
 if(k==='Zanaat'||['demirci','derici','terzi','yayci','kuyumcu','marangoz','dokuma','kereste','degirmen','firin','peynirhane','saraphane','maden','tasocagi'].includes(t))return 'zanaat';
 if(['Ticaret','Konaklama','Yiyecek ve İçecek'].includes(k)||['han','magaza','pazar','ambar','kervan','baharat','simyaci','maceraci','karaborsa'].includes(t))return 'ticaret';
 return 'konut';
}
function isNoble(k){return ['soylu','asil','aristokrat'].includes(String(k.toplumsalKonum??'').toLocaleLowerCase('tr'))}
function bolgePlani(plan,ayar,yerler,haneler,actualPeople,water,terrain,seed,total){
 const n=Number(ayar.nufus??0);
 // Small settlements and sparsely populated manual records do not get artificial quarters.
 if(n<401||total<35||plan.blocks.length<5)return null;
 const count=Math.min(n<=900?3:n<=2000?4:n<=5000?6:n<=12000?8:n<=25000?10:13,Math.max(2,Math.floor(plan.blocks.length/3)));
 const hasWater=water.suAlanlari.some(f=>['deniz','gol','nehir'].includes(f.tur)),nobles=new Set(actualPeople.filter(isNoble).map(k=>k.haneId).filter(Boolean));
 for(const h of haneler)if(h.uyeler?.some(isNoble))nobles.add(h.id);
 const counts=new Map();
 for(const y of yerler){const t=mekanBolgeTuru(y,hasWater);if(t!=='konut')counts.set(t,(counts.get(t)??0)+1)}
 if(n>=2001&&nobles.size>=2)counts.set('soylu',nobles.size);
 // Keep a waterfront if it really exists, then favor districts with several establishments.
 const roles=['konut',...[...counts].sort((a,b)=>Number(b[0]==='liman')-Number(a[0]==='liman')||b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,count-1).map(([t])=>t)];
 while(roles.length<count)roles.push('konut');
 const blocks=plan.blocks,byId=new Map(blocks.map(b=>[b.id,b])),adj=new Map(blocks.map(b=>[b.id,new Set()])),edgeMap=new Map();
 // Shared polygon edges are the physical street boundaries between building blocks.
 for(const b of blocks)for(const [a,z] of segments([...b.poly,b.poly[0]])){
  const k=[key(a),key(z)].sort().join('|'),old=edgeMap.get(k);
  if(old!==undefined&&old!==b.id){adj.get(old).add(b.id);adj.get(b.id).add(old)}else edgeMap.set(k,b.id);
 }
 // Rounded shared vertices cover the occasional split collinear Voronoi boundary.
 for(let i=0;i<blocks.length;i++)for(let j=i+1;j<blocks.length;j++){
  const a=blocks[i],b=blocks[j];if(adj.get(a.id).has(b.id))continue;
  if(a.poly.filter(p=>b.poly.some(q=>dist(p,q)<.001)).length>=2){adj.get(a.id).add(b.id);adj.get(b.id).add(a.id)}
 }
 const scale=Math.max(plan.rx,plan.ry,1),rnd=rng(seed+'/bolge-v1'),claimed=new Map(),districts=[];
 const shore=water.limanGirisleri??[];
 const roleOrder=roles.map((t,i)=>({t,i})).sort((a,b)=>Number(b.t==='liman')-Number(a.t==='liman')||Number(a.t==='konut')-Number(b.t==='konut')||a.i-b.i);
 for(const {t,i} of roleOrder){
  let best=null,score=-Infinity;
  for(const b of blocks){if(claimed.has(b.id)||b.plaza||!b.slotCount)continue;
   const p=b.centroid,rad=dist(p,[plan.cx,plan.cy])/scale,sep=districts.length?Math.min(...districts.map(d=>dist(p,byId.get(d.seed).centroid)))/scale:1;
   const h=araziOrnegi(terrain,p).yukselti/scale;
   const near=shore.length?Math.min(...shore.map(g=>dist(p,g.p)))/scale:1-p[0]/plan.W;
   const fit=t==='liman'?-near*4:t==='ticaret'||t==='yonetim'?-rad*1.9:t==='askeri'||t==='zanaat'?rad*1.4:t==='soylu'?h*2.5-rad*.3:t==='dini'?-rad*.75:rad*.2;
   const q=fit+sep*(t==='liman'?.35:1.8)+rnd()*.035;if(q>score){score=q;best=b}
  }
  if(!best)continue;
  const d={id:'bolge-'+i,tur:t,seed:best.id,bloklar:[best.id],weight:t==='konut'?2.5:1+Math.min(2,(counts.get(t)??0)/12)};
  districts.push(d);claimed.set(best.id,d.id);
 }
 if(!districts.length)return null;
 // Flood outward through adjacent blocks. Every new block retains a physical
 // connection to its own seed, so a district cannot acquire isolated islands.
 while(claimed.size<blocks.length){
  let pick=null,best=Infinity;
  for(const d of districts)for(const id of d.bloklar)for(const next of adj.get(id)){
   if(claimed.has(next))continue;
   const q=dist(byId.get(next).centroid,byId.get(d.seed).centroid)/scale/d.weight+d.bloklar.length*.075/d.weight;
   if(q<best){best=q;pick={d,next}}
  }
  if(!pick)return null; // No disconnected labels if the underlying topology is incomplete.
  pick.d.bloklar.push(pick.next);claimed.set(pick.next,pick.d.id);
 }
 const names=new Set();for(const d of districts){
  const list=bolgeTurleri[d.tur].adlar,first=Math.floor(rnd()*list.length);let name=Array.from({length:list.length},(_,i)=>list[(i+first)%list.length]).find(x=>!names.has(x));
  if(!name)name=bolgeTurleri[d.tur].ad+' '+(names.size+1);
  names.add(name);d.ad=name;d.renk=bolgeTurleri[d.tur].renk;
 }
 const byDistrict=new Map(districts.map(d=>[d.id,d]));
 return {districts,claimed,byDistrict,adj,nobles,hasWater};
}
function bolgeKayitlari(z,plan,binalar,yerler,people){
 if(!z)return [];
 const home=new Map(),work=new Map(),byBlock=z.claimed;
 const result=z.districts.map(({weight,...d})=>({...d,yerler:[],haneler:[],kisiler:[],calisanlar:[],merkez:plan.blocks.find(b=>b.id===d.seed).centroid}));
 const index=new Map(result.map(d=>[d.id,d]));
 for(const b of binalar){const d=index.get(byBlock.get(b.blok));b.bolgeId=d.id;
  if(b.tip==='yer'){d.yerler.push(b.id);work.set(b.id,d.id);for(const id of b.haneIds??[]){d.haneler.push(id);home.set(id,d.id)}}
  else if(b.tip==='hane'){d.haneler.push(b.id);home.set(b.id,d.id)}
  else for(const id of b.haneIds??[]){d.haneler.push(id);home.set(id,d.id)}
 }
 // A person belongs to a residential quarter through their actual household;
 // workplace membership is independent and can be in another district.
 const peopleIds=new Set(people.map(k=>k.id)),workers=new Map(result.map(d=>[d.id,new Set()]));
 for(const k of people){const h=index.get(home.get(k.haneId)),w=work.get(k.isYeri?.id??k.yerId);if(h)h.kisiler.push(k.id);if(w)workers.get(w).add(k.id)}
 for(const y of yerler){const w=work.get(y.id);if(w)for(const id of [y.kisiId,...(y.calisanIdleri??[])])if(peopleIds.has(id))workers.get(w).add(id)}
 for(const d of result)d.calisanlar=[...workers.get(d.id)];
 // Rename specialized districts if no matching establishment could be placed.
 const placeById=new Map(binalar.filter(b=>b.tip==='yer').map(b=>[b.id,b]));
 const used=new Set(result.map(d=>d.ad));
 for(const d of result)if(d.tur!=='konut'&&(d.tur==='soylu'?!d.haneler.some(id=>z.nobles.has(id)):!d.yerler.some(id=>placeById.get(id)?.islev===d.tur))){
  d.tur='konut';d.renk=bolgeTurleri.konut.renk;d.ad=bolgeTurleri.konut.adlar.find(n=>!used.has(n))??('Konut Mahallesi '+(used.size+1));used.add(d.ad);
 }
 return result.sort((a,b)=>Number(a.id.split('-')[1])-Number(b.id.split('-')[1]));
}
export function haritaBolgeBul(h,x,y){const b=h.bloklar.find(b=>inside(b.poly,[x,y],.01));return b?h.bolgeler?.find(d=>d.bloklar.includes(b.id))??null:null}

export function haritaOlustur(veri,deneme=0){
 const ayar=veri.ayar??{},seed=String(ayar.tohum??'lonca')+'/vektor-v1',yerler=veri.yerler??[],haneler=veri.haneler??[],temsiliKonut=Math.min(haneler.length,320),gruplu=haneler.length>temsiliKonut,total=yerler.length+temsiliKonut;
 const coast=coastalProfile(ayar),katedraller=yerler.filter(y=>mekanBicimi(y)==='katedral').length;
 let plan=layout(total,seed,Math.pow(1.32,deneme),coast,katedraller);const yeter=p=>p.slots.length>=total&&p.slots.filter(s=>s.ozel==='katedral').length===katedraller;let scale=deneme;for(;!yeter(plan)&&scale<14;)plan=layout(total,seed,Math.pow(1.32,++scale),coast,katedraller);
 if(!yeter(plan))throw new Error('Yeterli harita parseli oluşturulamadı.');
 const {W,H,cx,cy,blocks,outer}=plan,available=plan.slots.slice(),binalar=[],terrain=araziModeli(plan,ayar,seed),water=waterPlan(plan,ayar,seed),
 kavsak=ayar.ozellikler?.includes('kavsak'),
 gates=total?gatePlan(plan,water.nehir?(water.deniz?-1:1):0,!kavsak&&!!ayar.sur&&Number(ayar.nufus??0)<=400).slice(0,!kavsak&&total<15&&!ayar.sur?2:4):[];
 water.limanGirisleri=gates.filter(g=>{
  const d=sub(g.end,g.p),l=norm(d);if(l<.1)return false;
  const u=[d[0]/l,d[1]/l],t=Math.min(u[0]>0?(W-g.p[0])/u[0]:u[0]<0?-g.p[0]/u[0]:Infinity,u[1]>0?(H-g.p[1])/u[1]:u[1]<0?-g.p[1]/u[1]:Infinity);
  const first=wetIntervals(water,g.p,[g.p[0]+u[0]*t,g.p[1]+u[1]*t])[0];return first&&['deniz','gol','nehir'].includes(first.f.tur);
 });
 const ikamet=new Map(yerler.filter(y=>y.tip==='ev'&&y.haneId).map(y=>[y.haneId,y.id]));
 const actualPeople=Array.isArray(veri.kisiler)?veri.kisiler:haneler.flatMap(h=>(h.uyeler??[]).map(k=>({...k,haneId:k.haneId??h.id})));
 const zoning=bolgePlani(plan,ayar,yerler,haneler,actualPeople,water,terrain,seed,total);
 const relief=terrain.rough>=.3,metrics=new Map(available.map(s=>[s.index,parselArazi(terrain,s)])),heights=[...metrics.values()].map(m=>m.yukselti),lo=Math.min(...heights),hi=Math.max(...heights),range=Math.max(1,hi-lo);
 function terrainScore(s,bicim){
  if(!relief)return 0;
  const m=metrics.get(s.index),alt=(m.yukselti-lo)/range,grade=m.egim;
  if(['kale','kule'].includes(bicim))return grade*2.7-alt*3.1;
  if(bicim==='pazar'||bicim==='kamusal')return grade*6.5;
  if(['tapinak','katedral','mabet'].includes(bicim))return grade*4.1-alt*.25;
  if(bicim==='liman')return grade*3;
  return grade*4.4+(terrain.vadi?alt*.55:0);
 }
 function take(item,tip,no=null,grup=null){
  let idx=0,best=Infinity;const shape=tip==='yer'?mekanBicimi(item):'konut';
  const role=tip==='yer'?mekanBolgeTuru(item,zoning?.hasWater):zoning?.nobles.has(item.id)||item.haneIds?.some(id=>zoning?.nobles.has(id))?'soylu':'konut';
  const hasRole=zoning?.districts.some(d=>d.tur===role);
  const penalty=s=>{if(!hasRole)return 0;const t=zoning.byDistrict.get(zoning.claimed.get(s.blok))?.tur;return t===role?0:role==='konut'?.9:role==='liman'?2:4;};
  for(let j=0;j<available.length;j++){const s=available[j];if((s.ozel==='katedral')!==(shape==='katedral'))continue;const q=(tip==='yer'?score(item,s,plan,seed,water):dist([s.cx,s.cy],[cx,cy])/Math.max(W,H)*.35+rng(seed+'/hane/'+item.id+'/'+s.index)()*.7)+terrainScore(s,shape)+penalty(s)+(shape==='kule'&&gates.length?Math.min(...gates.map(g=>dist([s.cx,s.cy],g.p)))/Math.max(30,Math.min(plan.rx,plan.ry))*2.8:0);if(q<best){idx=j;best=q}}
  const s=available.splice(idx,1)[0],rr=rng(seed+'/bina/'+item.id),bicim=tip==='yer'?mekanBicimi(item):'konut',factor=tip==='yer'?((bicim==='mabet'||balikciKulubesi(item)) ? .72 : .99):.83+rr()*.15,w=s.w*factor,h=s.h*factor;
  const mimari=bicim==='han'?(rr()<.5?'L':'U'):bicim==='ahir'?'cift-kanat':bicim==='kamusal'&&item.tip==='yonetim'?'simetrik':null;
  binalar.push({...(mimari?{mimari}:{}),id:item.id,ad:item.ad??'Konut',tip,bicim,no,grup,...(tip==='yer'&&item.tip==='garnizon'?{garnizon:true}:{}),...(zoning?{islev:role}:{}),...((zoning||ikamet.size)&&item.haneIds?{haneIds:item.haneIds}:{}),cx:s.cx,cy:s.cy,x:s.cx-w/2,y:s.cy-h/2,w,h,aci:s.aci,pts:rect(s.cx,s.cy,w,h,s.aci),cephe:s.cephe,blok:s.blok,arazi:parselArazi(terrain,{cx:s.cx,cy:s.cy,w,h,pts:rect(s.cx,s.cy,w,h,s.aci)})});
 }
 const sirali=yerler.map((y,i)=>({y,i})).sort((a,b)=>Number(['kale','tapinak','pazar','liman','kamusal','katedral','mabet'].includes(mekanBicimi(b.y)))-Number(['kale','tapinak','pazar','liman','kamusal','katedral','mabet'].includes(mekanBicimi(a.y)))||a.i-b.i);
 for(const {y,i} of sirali)take(y,'yer',i+1);
 if(gruplu)for(let i=0;i<temsiliKonut;i++){const start=Math.floor(i*haneler.length/temsiliKonut),end=Math.floor((i+1)*haneler.length/temsiliKonut);take({id:'konut-grup-'+i,ad:'Konut grubu',...((zoning||ikamet.size)?{haneIds:haneler.slice(start,end).map(h=>h.id)}:{})},'grup',null,end-start)}
 else for(const h of haneler)take(h,'hane');
 const ag=roadNetwork(plan,gates,binalar,total,seed,terrain),dis=disYolAgi(plan,ag,terrain,water,binalar);
 const baglantilar=binaBaglantilari(binalar,ag.yollar);if(!baglantilar){if(scale<14)return haritaOlustur(veri,scale+1);throw new Error("Yola bağlı bina parseli oluşturulamadı.")}
 const sur=savunmaPlani(plan,ayar,veri.yonetim,water,ag,dis,binalar);
 const ikametDisiBinalar=[];
 if(ikamet.size){
  const evHaneleri=new Map([...ikamet].map(([h,e])=>[e,h]));
  for(let i=binalar.length-1;i>=0;i--){
   const b=binalar[i];
   if(b.tip==='yer'&&evHaneleri.has(b.id))b.haneIds=[evHaneleri.get(b.id)];
   else if(b.tip==='hane'&&ikamet.has(b.id)){ikametDisiBinalar.push(b.id);binalar.splice(i,1);}
   else if(b.tip==='grup'&&b.haneIds){b.haneIds=b.haneIds.filter(id=>!ikamet.has(id));b.grup=b.haneIds.length;if(!b.grup){ikametDisiBinalar.push(b.id);binalar.splice(i,1);}}
  }
 }
 const kirsal=kirsalAlanlar(sur?{...plan,outer:disSinir(sur.disSinir,5)}:plan,ayar,terrain,water,dis,total,seed),bolgeler=bolgeKayitlari(zoning,plan,binalar,yerler,actualPeople);
 for(const d of bolgeler){const ad=veri.bolgeAdlari?.[d.id];if(typeof ad==='string'&&ad.trim()&&ad.length<=80)d.ad=ad.trim()}
 const yerCalisanlari=Object.fromEntries(yerler.map(y=>[y.id,[]])),kisiIds=new Set(actualPeople.map(k=>k.id));
 for(const k of actualPeople){const id=k.isYeri?.id??k.yerId;if(Object.hasOwn(yerCalisanlari,id))yerCalisanlari[id].push(k.id)}
 for(const y of yerler)for(const id of [y.kisiId,...(y.calisanIdleri??[])])if(id&&kisiIds.has(id)&&!yerCalisanlari[y.id].includes(id))yerCalisanlari[y.id].push(id);
 return{surum:HARITA_SURUMU,...(mimariTuru(ayar.mimariTuru)!=='standart'?{mimariTuru:mimariTuru(ayar.mimariTuru)}:{}),bosParseller:available,yerCalisanlari,bolgeler,...(ikamet.size?{ikametDisiBinalar,ikametKisileri:Object.fromEntries(actualPeople.filter(k=>ikamet.has(k.haneId)).map(k=>[k.id,k.haneId]))}:{}),...kirsal,seed,W,H,cx,cy,rx:plan.rx,ry:plan.ry,savunmaAyar:{nufus:ayar.nufus,ekonomi:ayar.ekonomi,araziler:ayar.araziler,orman:ayar.orman},savunmaYonetim:veri.yonetim??null,kirsalAyar:{araziler:ayar.araziler,gecimKaynaklari:ayar.gecimKaynaklari,tarim:ayar.tarim,iklim:ayar.iklim,orman:ayar.orman,uretimKaynaklari:ayar.uretimKaynaklari},outer,bloklar:blocks,binalar,gates,sur,...water,terrain,yukseltiler:yukseltiCizgileri(plan,terrain),...dis,...ag,baglantilar:ikamet.size?baglantilar.filter(e=>!ikametDisiBinalar.includes(e.bina)):baglantilar,yerSayisi:yerler.length,haneSayisi:haneler.length,temsiliKonut:ikamet.size?binalar.filter(b=>b.tip==='grup'||b.tip==='hane').length:temsiliKonut,gruplu,ad:veri.ad??ayar.ad??'Yerleşim'};
}
// Personal labels are a separate annotation layer. They never alter the linked geometry.
export const etiketTurleri={yol:'Yol adı',su:'Su alanı adı',meydan:'Meydan adı',yukselti:'Yükselti adı',metin:'Serbest etiket',isaret:'Özel işaret'};
export const etiketSimgeleri={konum:{ad:'Konum',renk:'#536c80'},yildiz:{ad:'Önemli nokta',renk:'#a17934'},bayrak:{ad:'Görev',renk:'#537e68'},tehlike:{ad:'Tehlike',renk:'#a45144'}};
export const ETIKET_SINIRI=120;
export const etiketBagli=t=>['yol','su','meydan'].includes(t);
function etiketHash(o){let h=2166136261;for(const c of JSON.stringify(o)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0).toString(16).padStart(8,'0')}
function yolOrta(pts){
 const seg=segments(pts),len=seg.reduce((n,[a,b])=>n+dist(a,b),0);let remaining=len/2;
 for(const [a,b] of seg){const l=dist(a,b);if(remaining<=l&&l>0)return mix(a,b,remaining/l);remaining-=l}
 return pts[0];
}
function suEtiketNoktasi(h,a){
 if(a.kara){
  const candidates=[[.85,.15],[.85,.85],[.15,.85],[.15,.15],[.95,.5],[.05,.5]].map(([x,y])=>[x*h.W,y*h.H]);
  return candidates.find(p=>featureContains(a,p))??[h.W*.95,h.H*.5];
 }
 const c=center(a.pts);if(featureContains(a,c))return c;
 const xs=a.pts.map(p=>p[0]),ys=a.pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 let best=null,score=-1;for(let i=1;i<16;i++)for(let j=1;j<16;j++){
  const p=[x0+(x1-x0)*i/16,y0+(y1-y0)*j/16];if(!featureContains(a,p))continue;
  const d=Math.min(...segments([...a.pts,a.pts[0]]).map(([u,v])=>pointSeg(p,u,v)));if(d>score){score=d;best=p}
 }return best??a.pts[0];
}
export function etiketHedefleri(h,tur){
 if(tur==='yol')return [...h.yollar,...h.disYollar].map((r,i)=>({id:r.id,ad:(i+1)+'. '+(r.giris!==undefined&&r.giris!==false?'Bağlantı yolu':yolTurleri[r.tur]??'Yol'),p:yolOrta(r.pts),imza:etiketHash([r.id,r.pts.map(key)])}));
 if(tur==='su')return h.suAlanlari.map((a,i)=>({id:a.id,ad:(i+1)+'. '+suAdi(a),p:suEtiketNoktasi(h,a),imza:suReferans(a)}));
 if(tur==='meydan')return h.bloklar.filter(b=>b.plaza&&h.binalar.length).map((b,i)=>({id:String(b.id),ad:(i+1)+'. Meydan',p:b.centroid,imza:etiketHash([b.id,b.plot.map(key)])}));
 return [];
}
export function etiketHedefBul(h,tur,p,tol=12){
 if(tur==='yol'){
  let best=null,score=Infinity;
  for(const r of [...h.yollar,...h.disYollar])for(const [a,b] of segments(r.pts)){const d=pointSeg(p,a,b);if(d<=Math.max(tol,(r.genislik??0)/2)&&d<score){score=d;best=r.id}}
  return best;
 }
 if(tur==='su')return h.suAlanlari.find(a=>featureContains(a,p))?.id??null;
 if(tur==='meydan'){const b=h.bloklar.find(b=>b.plaza&&h.binalar.length&&inside(b.plot,p));return b?String(b.id):null}
 return null;
}
export function etiketHedefRef(h,temel,tur,id){
 const orig=etiketHedefleri(temel,tur).find(a=>a.id===id);
 return orig?.imza??(etiketHedefleri(h,tur).some(a=>a.id===id)?etiketHash(['elle',tur,id]):null);
}
export function haritaEtiketCoz(h,d,temel=h,cache=null){
 const bagli=etiketBagli(d?.tur);
 if(!d||typeof d.id!=='string'||!d.id.startsWith('elle-etiket-')||!Object.hasOwn(etiketTurleri,d.tur)||!Object.hasOwn(etiketSimgeleri,d.simge)||typeof d.ad!=='string'||d.ad.trim().length<1||d.ad.length>80||typeof d.not!=='string'||d.not.length>1000||typeof d.disari!=='boolean'||![d.x,d.y,d.boyut].every(Number.isFinite)||Math.abs(d.x)>100000||Math.abs(d.y)>100000||d.boyut<12||d.boyut>28||(d.aci!==undefined&&(!Number.isFinite(d.aci)||Math.abs(d.aci)>180)))return {hata:'Geçerli ad, konum, simge, açı ve yazı boyutu gir.'};
 if(d.ref!==araziReferans(temel))return {hata:'Haritanın temel konumu değişmiş. Etiketi yeniden konumlandır.'};
 let hedef=null;
 if(bagli&&d.hedef!==null){
  if(cache&&!cache[d.tur])cache[d.tur]={aktif:new Map(etiketHedefleri(h,d.tur).map(a=>[a.id,a])),temel:new Map(etiketHedefleri(temel,d.tur).map(a=>[a.id,a]))};
  hedef=cache?cache[d.tur].aktif.get(d.hedef):etiketHedefleri(h,d.tur).find(a=>a.id===d.hedef);
  const targetRef=cache?(cache[d.tur].temel.get(d.hedef)?.imza??(hedef?etiketHash(['elle',d.tur,d.hedef]):null)):etiketHedefRef(h,temel,d.tur,d.hedef);
  if(!hedef||d.hedefRef!==targetRef)return {hata:'Adlandırılan öğe değişmiş veya kaldırılmış. Yeni bir öğe seç.'};
 }else if(d.hedef!==null||d.hedefRef!==null)return {hata:'Serbest etiket bir harita öğesine bağlı olmamalıdır.'};
 const p=hedef?[hedef.p[0]+d.x,hedef.p[1]+d.y]:[d.x,d.y];
 if(p[0]<0||p[0]>h.W||p[1]<0||p[1]>h.H)return {hata:'Etiket haritanın sınırları içinde kalmalıdır.'};
 return {etiket:{...d,ad:d.ad.trim(),p,baglanti:hedef?.p??null}};
}
// Stable line wrap, bounded labels and predictable hit boxes at map scale.
function etiketSatirlari(ad,n){
 const rows=[];let row='';
 for(const word of ad.trim().split(/\s+/u)){
  const chars=Array.from(word);while(chars.length>n){if(row){rows.push(row);row=''}rows.push(chars.splice(0,n).join(''))}
  const w=chars.join('');if(!w)continue;if(row&&Array.from(row).length+1+chars.length>n){rows.push(row);row=w}else row+=(row?' ':'')+w;
 }if(row)rows.push(row);return rows;
}
export function etiketYerlesimi(h,a){
 const fs=a.boyut,marker=a.tur==='isaret',rows=etiketSatirlari(a.ad,Math.max(8,Math.min(32,Math.floor((h.W-12)/(fs*.72))))),w=Math.min(h.W-8,Math.max(...rows.map(r=>Array.from(r).length)) * fs*.68+10),ht=rows.length*fs*1.2+7;
 const margin=fs*.62+2,pin=marker?[Math.max(margin,Math.min(h.W-margin,a.p[0])),Math.max(margin,Math.min(h.H-margin,a.p[1]))]:a.p;
 const x=Math.max(w/2+4,Math.min(h.W-w/2-4,pin[0])),rawY=marker?pin[1]+fs*.85+8:pin[1]-ht/2,y=Math.max(4,Math.min(h.H-ht-4,marker&&rawY+ht>h.H?pin[1]-ht-fs*.85-8:rawY));
 return {rows,fs,x,y,w,ht,marker,pin,merkez:marker?pin:[x,y+ht/2]};
}
export function haritaEtiketBul(h,x,y,tol=0){
 const a=h.haritaEtiketleri??[];
 for(let i=a.length-1;i>=0;i--){const d=a[i],q=etiketYerlesimi(h,d);
  const [cx,cy]=q.merkez,rad=-(d.aci??0)*Math.PI/180,dx=x-cx,dy=y-cy,xx=cx+dx*Math.cos(rad)-dy*Math.sin(rad),yy=cy+dx*Math.sin(rad)+dy*Math.cos(rad);
  if(xx>=q.x-q.w/2-tol&&xx<=q.x+q.w/2+tol&&yy>=q.y-tol&&yy<=q.y+q.ht+tol||dist([xx,yy],q.pin)<=Math.max(5,d.tur==='isaret'?d.boyut*.65:3)+tol)return d}
 return null;
}

// Gesture coordinates are map units; rotation follows horizontal mouse movement in screen pixels.
export function etiketSurukleAdimi(h,a,baslangic,nokta,dx,rotate,izgara=false){
 const round=v=>Math.round(v*1000)/1000;
 if(rotate)return {p:a.p.slice(),aci:round((((a.aci??0)+dx+180)%360+360)%360-180)};
 const p=a.p.map((v,i)=>{const n=v+nokta[i]-baslangic[i];return round(Math.max(0,Math.min(i?h.H:h.W,izgara?Math.round(n/5)*5:n)))});
 return {p,aci:a.aci??0};
}
// User transforms are relative to the record's generated footprint; the old procedural map stays intact.
// Reapply after a regeneration, but never silently force an invalid placement.
// Rural buildings keep their exact pin and use a short, unobstructed connection to the actual road network.
function kirsalGecisAcik(h,a,b){
 return !!h&&!wetIntervals(h,a,b).length&&![a,b].some(p=>suIcerir(h,p))&&
 !(h.sur?.duvarlar??[]).some(w=>segments(w.pts).some(([c,d])=>segIntersects(a,b,c,d)||pointSeg(c,a,b)<w.genislik/2+2||pointSeg(d,a,b)<w.genislik/2+2||pointSeg(a,c,d)<w.genislik/2+2||pointSeg(b,c,d)<w.genislik/2+2))&&
 !(h.sur?.kuleler??[]).some(t=>pointSeg(t.p,a,b)<t.r+2)&&
 !(h.tarimAlanlari??[]).some(f=>yolBinaMesafesi(a,b,f.pts)<2)&&
 !(h.bitkiler??[]).some(t=>pointSeg(t.p,a,b)<t.r+2);
}
export function haritaBinaDonusumu(b,d={}){
 const a=b.aci+(d.da??0),cx=d.nokta?.[0]??b.cx+(d.dx??0),cy=d.nokta?.[1]??b.cy+(d.dy??0),w=b.w*(d.sw??1),h=b.h*(d.sh??1);
 return {...b,...(d.nokta?{elleKonum:true}:{}),...(d.kirsal?{blok:null,kirsal:true,bolgeId:null}:d.blok!==undefined?{blok:d.blok}:{}),cx,cy,w,h,x:cx-w/2,y:cy-h/2,aci:a,cephe:[Math.sin(a),-Math.cos(a)],pts:rect(cx,cy,w,h,a),kilit:!!d.kilit,gizli:!!d.gizli};
}
export function haritaBinaAdayi(h,binalar,onceki,b){
 if(![b.cx,b.cy,b.w,b.h,b.aci].every(Number.isFinite)||b.w<6||b.h<6||b.w>160||b.h>160)return {hata:'Bina boyutları 6–160 harita birimi arasında olmalıdır.'};
 const blok=h.bloklar.find(q=>q.id===b.blok&&(!q.plaza||q.id===onceki.blok));
 if(b.kirsal){
  if(!b.pts.every(p=>yolHaritaIcinde(h,p)))return {hata:'Bina haritanın dışına taşmamalıdır.'};
  if(haritaCakisma(h.outer,b.pts))return {hata:'Yerleşim dışında, çevre sınırına taşmayan bir konum seç.'};
  if((h.tarimAlanlari??[]).some(f=>haritaCakisma(f.pts,b.pts)))return {hata:'Bina tarım alanına taşıyor.'};
  if((h.bitkiler??[]).some(t=>inside(b.pts,t.p)||segments([...b.pts,b.pts[0]]).some(([a,z])=>pointSeg(t.p,a,z)<t.r)))return {hata:'Bina bitki örtüsüyle çakışıyor. Önce alanı temizle.'};
  if((h.sur?.kuleler??[]).some(t=>inside(b.pts,t.p)||segments([...b.pts,b.pts[0]]).some(([a,z])=>pointSeg(t.p,a,z)<t.r))||(h.sur?.duvarlar??[]).some(w=>segments(w.pts).some(([a,z])=>yolBinaMesafesi(a,z,b.pts)<w.genislik/2+.6)))return {hata:'Bina sur veya kuleyle çakışıyor.'};
 }else if(!blok||!b.pts.every(p=>inside(blok.plot,p)))return {hata:'Bina kendi yapı adasının sınırları içinde kalmalıdır.'};
 if(b.pts.some(p=>suIcerir(h,p))||b.kirsal&&h.suAlanlari.some(f=>suAlanIslatir(f,b.pts)))return {hata:'Bina su üzerine yerleştirilemez.'};
 const diger=binalar.filter(v=>v.id!==b.id);
 // Manual placements may share a wall; only overlapping footprints are invalid.
 if(diger.some(v=>haritaCakisma(b.pts,v.pts)))return {hata:'Bina başka bir bina ile çakışıyor.'};
 if((b.kirsal?[...yolCizimAgi(h),...(h.tarimYollari??[]),...(h.iskeleler??[])]:h.yollar).some(e=>segments(e.pts).some(([a,z])=>yolBinaMesafesi(a,z,b.pts)<e.genislik/2+.6)))return {hata:'Bina yolun üzerine taşıyor.'};
 const yeni=binalar.map(v=>v.id===b.id?{...b,arazi:parselArazi(h.terrain,b)}:v);
 const baglantilar=binaBaglantilari(yeni,h.yollar,h);
 if(!baglantilar)return {hata:'Bu konumda bir binanın yola açık bağlantısı bulunamadı. Yol yakınında engelsiz bir konum seç.'};
 return {binalar:yeni,baglantilar};
}
// New place placement uses the clicked point as its centre. Try street-facing
// orientations at the same size; do not silently snap or move the pin.
export function haritaYerKonumuSec(h,temel,id,p,{aci=null,agacTemizle=false}={}){
 const b=temel.binalar.find(v=>v.id===id&&v.tip==='yer');
 if(!b||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return {hata:'Geçerli bir konum seç.'};
 const blok=h.bloklar.find(q=>!q.plaza&&inside(q.plot,p));
 const kirsal=!blok&&!inside(h.outer,p);
 if(!blok&&!kirsal)return {hata:'Yapı adası içinde veya yerleşim dışında, yola yakın bir konum seç.'};
 if(!yolHaritaIcinde(h,p))return {hata:'Harita içinde bir konum seç.'};
 if(suIcerir(h,p))return {hata:'Bina su üzerine yerleştirilemez.'};
 const acilar=Number.isFinite(aci)?[aci]:[b.aci];
 if(!Number.isFinite(aci))for(const e of kirsal?yolCizimAgi(h):h.yollar.filter(e=>e.bloklar.includes(blok.id)))for(const [a,z] of segments(e.pts)){
  if(kirsal&&pointSeg(p,a,z)>Math.max(b.w,b.h)/2+40)continue;
  const d=sub(z,a),ang=Math.atan2(d[1],d[0]);acilar.push(ang,ang+Math.PI);
 }
 if(!Number.isFinite(aci))for(let k=1;k<8;k++)acilar.push(b.aci+k*Math.PI/4);
 let hata='Bu konuma bina yerleştirilemiyor.';
 for(const a of acilar){
  const da=((a-b.aci+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;
  const d={id,dx:p[0]-b.cx,dy:p[1]-b.cy,da,sw:1,sh:1,kilit:false,gizli:false,...(kirsal?{kirsal:true}:{blok:blok.id}),nokta:p.slice()};
  const aday=haritaBinaDonusumu(b,d);
  const agaclar=agacTemizle?(h.bitkiler??[]).filter(t=>['genis','igne','palmiye'].includes(t.tur)&&(inside(aday.pts,t.p)||segments([...aday.pts,aday.pts[0]]).some(([a,z])=>pointSeg(t.p,a,z)<t.r))):[];
  const ids=new Set(agaclar.map(t=>t.id)),harita=ids.size?{...h,bitkiler:h.bitkiler.filter(t=>!ids.has(t.id))}:h;
  const r=haritaBinaAdayi(harita,h.binalar,b,aday);
  if(!r.hata)return {duzenleme:d,agaclar};
  hata=r.hata;
 }
 return {hata};
}
export function haritaDuzenlemeleriUygula(temel,duzenlemeler=[],yolDuzenlemeleri=[],surDuzenlemesi=null,bitkiDuzenlemeleri=[],tarimDuzenlemeleri=[],suDuzenlemeleri=[],araziDuzenlemeleri=[],etiketDuzenlemeleri=[],yolOnarim=true){
 let binalar=temel.binalar,baglantilar=temel.baglantilar;const uyarilar=[];
 const byId=new Map(temel.binalar.map(b=>[b.id,b]));
 for(const d of duzenlemeler.filter(d=>!d.kirsal)){
  const b=byId.get(d.id);if(!b&&temel.ikametDisiBinalar?.includes(d.id))continue;if(!b){uyarilar.push({id:d.id,ad:b?.ad??d.id,hata:'Bu kaydın ayrı bir yapı oturumu şu anda bulunmuyor.'});continue;}
  const hedefBlok=d.nokta&&temel.bloklar.find(q=>!q.plaza&&inside(q.plot,d.nokta));
  const aday=haritaBinaDonusumu(b,hedefBlok?{...d,blok:hedefBlok.id}:d);
  if(!d.dx&&!d.dy&&!d.da&&d.blok===undefined&&!d.nokta&&(d.sw??1)===1&&(d.sh??1)===1){binalar=binalar.map(v=>v.id===b.id?{...v,kilit:aday.kilit,gizli:aday.gizli}:v);continue;}
  const r=haritaBinaAdayi(temel,binalar,b,aday);
  if(r.hata){uyarilar.push({id:d.id,ad:b.ad,hata:r.hata});binalar=binalar.map(v=>v.id===b.id?{...v,kilit:aday.kilit,gizli:aday.gizli}:v);continue;}
  binalar=r.binalar;baglantilar=r.baglantilar;
 }
 let bolgeler=temel.bolgeler;
 const gizli=new Set(binalar.filter(b=>b.gizli).map(b=>b.id));
 let yollar=temel.yollar;const onarilacakYollar=[],silinenYolIds=new Set(yolDuzenlemeleri.filter(d=>d.sil).map(d=>d.id));
 for(const d of [...yolDuzenlemeleri.filter(d=>!d.noktalar),...yolDuzenlemeleri.filter(d=>d.noktalar)]){
  const world={...temel,binalar,yollar};
  let result=haritaYolAdayi(world,d);
  if(result.baglantiHatasi&&yolOnarim&&d.noktalar)result=cizgiYolOnar(world,d,silinenYolIds)??result;
  if(result.hata){uyarilar.push({id:d.id,ad:'Yol',hata:result.hata});const pts=d.noktalar??(!d.sil&&d.ref?[d.ref[0],...(d.ara?[d.ara]:[]),d.ref[1]]:null);if(pts?.length>=2&&pts.every(p=>p.length===2&&p.every(Number.isFinite)))onarilacakYollar.push({id:d.id,pts,genislik:d.genislik});continue}
  yollar=result.yollar;baglantilar=result.baglantilar;
 }
 let sonuc={...temel,bolgeler,binalar,yollar,onarilacakYollar,baglantilar:baglantilar.filter(e=>!gizli.has(e.bina)),duzenlemeUyarilari:uyarilar};
 if(surDuzenlemesi){const degisen=new Set(bitkiDuzenlemeleri.filter(d=>!d.yeni).map(d=>d.id));const surKontrol=degisen.size?{...sonuc,bitkiler:sonuc.bitkiler.filter(t=>!degisen.has(t.id))}:sonuc;const r=haritaSurAdayi(surKontrol,surDuzenlemesi,temel);if(r.hata)uyarilar.push({id:'savunma',ad:'Sur ve kapılar',hata:r.hata});else{sonuc.sur=r.sur;if(r.kirsal)sonuc={...sonuc,...r.kirsal};}}
 if(tarimDuzenlemeleri.length){
  const refs=new Map(sonuc.tarimAlanlari.map(a=>[a.id,a])),changedPlants=new Set(bitkiDuzenlemeleri.filter(d=>!d.yeni).map(d=>d.id));
  let fields=sonuc.tarimAlanlari.slice(),paths=sonuc.tarimYollari.slice();
  for(const d of [...tarimDuzenlemeleri.filter(d=>d.sil),...tarimDuzenlemeleri.filter(d=>!d.sil)]){
   const orig=refs.get(d.id);
   if(!d.yeni&&(!orig||tarimReferans(orig)!==d.ref)||d.yeni&&orig){uyarilar.push({id:d.id,ad:'Tarım alanı',hata:'Otomatik alanın konumu yeniden üretimde değişmiş.'});continue}
   if(d.sil){fields=fields.filter(f=>f.id!==d.id);paths=paths.filter(f=>f.id!==d.id);continue}
   const result=haritaTarimAdayi({...sonuc,tarimAlanlari:fields,tarimYollari:paths,bitkiler:sonuc.bitkiler.filter(t=>!changedPlants.has(t.id))},d,orig);
   if(result.hata){uyarilar.push({id:d.id,ad:'Tarım alanı',hata:result.hata});continue}
   const i=fields.findIndex(f=>f.id===d.id);if(i<0)fields.push(result.alan);else fields[i]=result.alan;
   const yi=paths.findIndex(f=>f.id===d.id);if(result.yol){if(yi<0)paths.push(result.yol);else paths[yi]=result.yol}else if(yi>=0)paths.splice(yi,1);
  }
  sonuc.tarimAlanlari=fields;sonuc.tarimYollari=paths;
 }
 if(bitkiDuzenlemeleri.length){
  const original=sonuc.bitkiler,byId=new Map(original.map(t=>[t.id,t])),engeller=bitkiEngeller(sonuc);let bitkiler=original.slice();
  // Removals are applied first so a cleared spot can be reused.
  for(const d of bitkiDuzenlemeleri.filter(d=>d.sil)){
   if(!byId.has(d.id)){uyarilar.push({id:d.id,ad:'Bitki',hata:'Otomatik bitki artık bu haritada bulunmuyor.'});continue}
   bitkiler=bitkiler.filter(t=>t.id!==d.id);
  }
  for(const d of bitkiDuzenlemeleri.filter(d=>!d.sil)){
   const old=byId.get(d.id);
   if(!d.yeni&&!old||d.yeni&&old){uyarilar.push({id:d.id,ad:'Bitki',hata:'Otomatik bitkinin konumu yeniden üretimde değişmiş.'});continue}
   const b={id:d.id,p:d.p,r:d.r,tur:d.tur},same=old&&dist(old.p,b.p)<1e-6&&Math.abs(old.r-b.r)<1e-6;
   const hata=bitkiHatasi(sonuc,bitkiler,b,engeller,same);
   if(hata){uyarilar.push({id:d.id,ad:'Bitki',hata});if(old&&bitkiHatasi(sonuc,bitkiler,old,engeller,true))bitkiler=bitkiler.filter(t=>t.id!==old.id);continue}
   const i=bitkiler.findIndex(t=>t.id===d.id);if(i<0)bitkiler.push(b);else bitkiler[i]=b;
  }
  sonuc.bitkiler=bitkiler;
 }
 if(suDuzenlemeleri.length){
  const refs=new Map(temel.suAlanlari.map(f=>[f.id,f]));
  for(const d of [...suDuzenlemeleri.filter(d=>d.sil),...suDuzenlemeleri.filter(d=>!d.sil)]){
   const orig=refs.get(d.id);
   if(!d.yeni&&(!orig||suReferans(orig)!==d.ref)||d.yeni&&orig){uyarilar.push({id:d.id,ad:'Su alanı',hata:'Otomatik kıyı yeniden üretimde değişmiş.'});continue}
   const result=haritaSuAdayi(sonuc,d,orig);
   if(result.hata){uyarilar.push({id:d.id,ad:'Su alanı',hata:result.hata});continue}
   sonuc={...sonuc,...result.su};
  }
 }
 if(araziDuzenlemeleri.length){
  let terrain=sonuc.terrain;const applied=[],ref=araziReferans(temel);
  for(const d of araziDuzenlemeleri){
   if(applied.length>=ARAZI_YAMA_SINIRI||applied.some(x=>x.id===d.id)||d.ref!==ref){uyarilar.push({id:d.id,ad:'Arazi',hata:'Temel haritanın boyutu veya arazi modeli değişmiş.'});continue}
   const r=haritaAraziAdayi({...sonuc,terrain},d,temel.terrain);
   if(r.hata){uyarilar.push({id:d.id,ad:'Arazi',hata:r.hata});continue}
   terrain=r.terrain;applied.push(d);
  }
  if(applied.length){
   const yol=e=>({...e,araziMaliyeti:araziYolMaliyeti(terrain,e.pts)});
   sonuc={...sonuc,terrain,araziAlanlari:applied,yukseltiler:yukseltiCizgileri(sonuc,terrain),binalar:sonuc.binalar.map(b=>({...b,arazi:parselArazi(terrain,b)})),yollar:sonuc.yollar.map(yol),disYollar:sonuc.disYollar.map(yol)};
  }
 }
 // Exterior placements depend on the final road and terrain edits, so replay them last.
 for(const d of duzenlemeler.filter(d=>d.kirsal)){
  const b=sonuc.binalar.find(v=>v.id===d.id);
  if(!b){if(!temel.ikametDisiBinalar?.includes(d.id))uyarilar.push({id:d.id,ad:d.id,hata:'Bu kaydın ayrı bir yapı oturumu şu anda bulunmuyor.'});continue;}
  const aday=haritaBinaDonusumu(byId.get(d.id)??b,d),r=haritaBinaAdayi(sonuc,sonuc.binalar,b,aday);
  if(r.hata){uyarilar.push({id:d.id,ad:b.ad,hata:r.hata});continue;}
  sonuc.binalar=r.binalar;sonuc.baglantilar=r.baglantilar.filter(e=>!sonuc.binalar.find(b=>b.id===e.bina)?.gizli);
 }
 // A place selected across blocks belongs to its destination district.
 binalar=sonuc.binalar;bolgeler=sonuc.bolgeler;
 if(bolgeler?.length&&binalar.some(b=>b.tip==='yer'&&byId.get(b.id)?.blok!==b.blok)){
  const byBlock=new Map(bolgeler.flatMap(d=>d.bloklar.map(id=>[id,d.id])));
  binalar=binalar.map(b=>b.tip==='yer'?{...b,bolgeId:b.kirsal?null:byBlock.get(b.blok)??b.bolgeId}:b);
  const knownWorkers=new Set(Object.values(temel.yerCalisanlari??{}).flat());
  bolgeler=bolgeler.map(d=>{
   const yerler=binalar.filter(b=>b.tip==='yer'&&b.bolgeId===d.id).map(b=>b.id);
   const linked=binalar.filter(b=>b.tip==='yer'&&b.haneIds?.length),linkedIds=new Set([...linked,...binalar.filter(b=>b.kirsal&&b.haneIds?.length)].flatMap(b=>b.haneIds)),haneler=[...d.haneler.filter(id=>!linkedIds.has(id)),...linked.filter(b=>b.bolgeId===d.id).flatMap(b=>b.haneIds)],hs=new Set(haneler),ikametKisileri=temel.ikametKisileri??{};
   const kisiler=[...d.kisiler.filter(id=>!Object.hasOwn(ikametKisileri,id)),...Object.entries(ikametKisileri).filter(([,hid])=>hs.has(hid)).map(([id])=>id)];
   return {...d,yerler,haneler,kisiler,calisanlar:[...new Set([...d.calisanlar.filter(id=>!knownWorkers.has(id)),...yerler.flatMap(id=>temel.yerCalisanlari?.[id]??[])])]};
  });
 }
 sonuc={...sonuc,binalar,bolgeler};
 if(etiketDuzenlemeleri.length){
  const etiketler=[],seen=new Set(),targets=new Set(),cache=Object.create(null);
  for(const d of etiketDuzenlemeleri){
   const a=haritaEtiketCoz(sonuc,d,temel,cache),target=d?.hedef?d.tur+'|'+d.hedef:null;
   if(a.hata||seen.has(d?.id)||target&&targets.has(target)||etiketler.length>=ETIKET_SINIRI){uyarilar.push({id:d?.id??'etiket',ad:'Harita etiketi',hata:a.hata??'Bu öğenin adı zaten kayıtlı veya etiket sınırı aşılmış.',etiket:true});continue}
   etiketler.push(a.etiket);seen.add(d.id);if(target)targets.add(target);
  }
  sonuc={...sonuc,haritaEtiketleri:etiketler};
 }
 return sonuc;
}
// The household roster used to generate a manually edited map is permanent.
// Additions reuse free lots, never move the road network to fit another house.
export function haritaHanePlani(veri){
 const nobles=new Set((veri.kisiler??[]).filter(isNoble).map(k=>k.haneId));
 return (veri.haneler??[]).map(h=>({id:h.id,soylu:(h.uyeler??[]).some(isNoble)||nobles.has(h.id)}));
}
// Even if the last road/edit is deleted, the visible base must not change
// between the delete transaction and the next drawing transaction.
export function haritaHaneTemeliKaydet(kayit,temel,veri){
 return {...kayit,duzenlemeler:{...kayit.duzenlemeler,haritaHaneTemeli:structuredClone(temel.hanePlanTemeli??haritaHanePlani(veri))}};
}
function kayitHaritaUygula(h,d,yolOnarim=true){
 return haritaDuzenlemeleriUygula(h,d.haritaBinalari??[],d.haritaYollari??[],d.haritaSavunma??null,d.haritaBitkileri??[],d.haritaTarimAlanlari??[],d.haritaSuAlanlari??[],d.haritaAraziAlanlari??[],d.haritaEtiketleri??[],yolOnarim);
}
export function haritaDuzenlemeVar(d={}){
 return ['haritaBinalari','haritaYollari','haritaBitkileri','haritaTarimAlanlari','haritaSuAlanlari','haritaAraziAlanlari','haritaEtiketleri'].some(k=>d[k]?.length)||!!d.haritaSavunma;
}
function sabitHaneTabani(veri,plan){
 const live=new Map((veri.haneler??[]).map(h=>[h.id,h])),ids=new Set(plan.map(h=>h.id));
 // Freeze the aristocratic zoning input as well as the roster; people/worker labels are refreshed below.
 const people=veri.kisiler??(veri.haneler??[]).flatMap(h=>(h.uyeler??[]).map(k=>({...k,haneId:k.haneId??h.id}))),historic=plan.filter(h=>h.soylu).map(h=>({id:'harita-soylu-'+h.id,haneId:h.id,toplumsalKonum:'soylu'}));
 const h=haritaOlustur({...veri,haneler:plan.map(x=>({id:x.id,ad:live.get(x.id)?.ad??'Konut',uyeler:[]})),kisiler:[...people.map(k=>({...k,toplumsalKonum:isNoble(k)?null:k.toplumsalKonum})),...historic]});
 const linked=new Set((veri.yerler??[]).filter(y=>y.tip==='ev'&&y.haneId).map(y=>y.haneId));
 h.binalar=h.binalar.filter(b=>b.tip!=='hane'||live.has(b.id));
 if(h.gruplu){
  const groups=h.binalar.filter(b=>b.tip==='grup');
  for(const b of groups){
   const i=Number(b.id.split('-').at(-1)),start=Math.floor(i*plan.length/320),end=Math.floor((i+1)*plan.length/320);
   b.haneIds=(b.haneIds??plan.slice(start,end).map(v=>v.id)).filter(id=>live.has(id)&&!linked.has(id));b.grup=b.haneIds.length;
  }
  h.binalar=h.binalar.filter(b=>b.tip!=='grup'||b.grup);
 }
 const keep=new Set(h.binalar.map(b=>b.id));
 h.baglantilar=h.baglantilar.filter(b=>keep.has(b.bina));
 h.haneSayisi=live.size;h.ikametDisiBinalar=[...new Set([...(h.ikametDisiBinalar??[]),...plan.filter(x=>!live.has(x.id)).map(x=>x.id)])];
 return {h,live,ids,linked,people};
}
function sabitHaneEkle(veri,plan,d,base=null){
 const {h,live,ids,linked,people}=base??sabitHaneTabani(veri,plan);
 let current=h;
 const extras=[...live.values()].filter(x=>!ids.has(x.id)&&!linked.has(x.id)),unplaced=[];
 const oldWarnings=new Set(kayitHaritaUygula(current,d).duzenlemeUyarilari.map(v=>v.id));
 // The new household can exist independently of a home. Only use a free parcel
 // if both the original topology and every saved edit still validate.
 for(const x of extras){
  if(current.gruplu){
   const group=current.binalar.filter(v=>v.tip==='grup').sort((a,b)=>a.grup-b.grup||a.id.localeCompare(b.id))[0];
   if(group){group.haneIds.push(x.id);group.grup++;continue}
  }
  let placed=false;
  for(const s of current.bosParseller.filter(s=>!s.ozel)){
   const factor=.83+rng(current.seed+'/bina/'+x.id)()*.15,w=s.w*factor,hh=s.h*factor;
   const b={id:x.id,ad:x.ad,tip:'hane',bicim:'konut',no:null,grup:null,cx:s.cx,cy:s.cy,x:s.cx-w/2,y:s.cy-hh/2,w,h:hh,aci:s.aci,pts:rect(s.cx,s.cy,w,hh,s.aci),cephe:s.cephe,blok:s.blok,bolgeId:current.bolgeler.find(v=>v.bloklar.includes(s.blok))?.id??null,arazi:parselArazi(current.terrain,{cx:s.cx,cy:s.cy,w,h:hh,pts:rect(s.cx,s.cy,w,hh,s.aci)})};
   const check=haritaBinaAdayi(current,[...current.binalar,b],b,b);
   if(check.hata)continue;
   const next={...current,binalar:check.binalar,baglantilar:check.baglantilar,bosParseller:current.bosParseller.filter(q=>q.index!==s.index)};
   if(kayitHaritaUygula(next,d).duzenlemeUyarilari.some(v=>v.id===x.id||!oldWarnings.has(v.id)))continue;
   current=next;placed=true;break;
  }
  if(!placed)unplaced.push(x.id);
 }
 const hid=new Map();
 for(const b of current.binalar){
  const region=current.bolgeler.find(v=>v.bloklar.includes(b.blok));
  if(region)for(const id of b.tip==='hane'?[b.id]:b.haneIds??[])hid.set(id,region.id);
 }
 const actualIds=new Set(people.map(k=>k.id));
 current.bolgeler=current.bolgeler.map(v=>({...v,haneler:[...hid.entries()].filter(([,id])=>id===v.id).map(([id])=>id),kisiler:people.filter(k=>hid.get(k.haneId)===v.id).map(k=>k.id),calisanlar:v.calisanlar.filter(id=>actualIds.has(id))}));
 return {...current,temsiliKonut:current.binalar.filter(b=>['hane','grup'].includes(b.tip)).length,konumsuzHaneler:unplaced,hanePlanTemeli:plan};
}
export function haritaKayitTemeli(veri,kayit={}){
 const d=kayit.duzenlemeler??{},saved=d.haritaHaneTemeli;
 if(saved)return sabitHaneEkle(veri,saved,d);
 const current=haritaOlustur(veri);
 if(!haritaDuzenlemeVar(d))return current;
 let plan=haritaHanePlani(veri);const initialWarnings=kayitHaritaUygula(current,d,false).duzenlemeUyarilari,initialIds=new Set(initialWarnings.map(v=>v.id));let best=initialWarnings.length;
 if(!best)return {...current,hanePlanTemeli:plan};
 // Legacy backups may have already lost the original road geometry when an
 // appended manual household changed the generated count. Try earlier prefixes
 // and only accept an improvement in the exact saved edit replays.
 const manual=new Set((kayit.elleHaneler??[]).map(h=>h.id)),suffix=plan.filter(h=>manual.has(h.id));
 let recovered=null;
 for(let n=1;n<=Math.min(suffix.length,20)&&best;n++){
  const remove=new Set(suffix.slice(-n).map(h=>h.id)),prior=plan.filter(h=>!remove.has(h.id)),base=sabitHaneTabani(veri,prior),warnings=kayitHaritaUygula(base.h,d,false).duzenlemeUyarilari;
  if(warnings.length<best&&warnings.every(v=>initialIds.has(v.id))){best=warnings.length;recovered={prior,base}}
 }
 return recovered?sabitHaneEkle(veri,recovered.prior,d,recovered.base):{...current,hanePlanTemeli:plan};
}
// Junctions are kept stable; every accepted road patch is checked against the entire network.
export const yolTurleri={ana:'Ana yol',sokak:'Sokak',patika:'Patika'};
export function haritaYolBul(h,x,y,onarimDahil=false){
 let hit=null,min=Infinity;for(const e of onarimDahil?[...h.yollar,...(h.onarilacakYollar??[]).map(r=>({...r,onarim:true}))]:h.yollar){if(e.giris)continue;for(const [a,b] of segments(e.pts)){const d=pointSeg([x,y],a,b);if(d<=Math.max(4,e.genislik/2+2)&&d<min){hit=e;min=d}}}return hit;
}
function yolAgBagli(dugumler,yollar){
 if(!dugumler.length)return true;const ag=new Map(dugumler.map(n=>[n.id,[]]));
 for(const e of yollar)if(e.a&&e.b&&ag.has(e.a)&&ag.has(e.b)){ag.get(e.a).push(e.b);ag.get(e.b).push(e.a)}
 const seen=new Set(),queue=[dugumler[0].id];while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);for(const n of ag.get(id))if(!seen.has(n))queue.push(n)}return seen.size===dugumler.length;
}
// Freehand roads attach to the exact centreline, without replacing existing road IDs.
function yolProj(p,a,b){
 const u=sub(b,a),l=dot(u,u);return l<1e-10?a:mix(a,b,Math.max(0,Math.min(1,dot(sub(p,a),u)/l)));
}
// Elle çizilen yollar yerleşim çevre çizgisiyle değil, harita tuvaliyle sınırlanır.
const yolHaritaIcinde=(h,p)=>p.every(Number.isFinite)&&p[0]>=-1e-6&&p[0]<=h.W+1e-6&&p[1]>=-1e-6&&p[1]<=h.H+1e-6;
const yolCizimAgi=h=>[...h.yollar,...(h.disYollar??[]),...(h.kopruler??[])];
function yolTemas(h,p,tol=0.02,id=null){
 let best=null;
 for(const e of yolCizimAgi(h)){if(id!==null&&e.id!==id)continue;
  for(const [a,b] of segments(e.pts)){if(dist(a,b)<.001)continue;const q=yolProj(p,a,b),d=dist(p,q);
   if(d<=Math.max(tol,tol>.02?e.genislik/2:0)&&(!best||d<best.d)&&yolHaritaIcinde(h,q))best={id:e.id,p:q,hat:[a,b],d};
  }
 }return best;
}
export function haritaYolCizimAdimi(h,pts,p,tol=4,serbest=p){
 const yakin=yolTemas(h,p,tol);
 if(!pts.length)return yakin?{p:yakin.p,baglanti:{id:yakin.id,p:yakin.p}}:{hata:'Başlangıç için mevcut bir yola tıkla.'};
 const a=pts.at(-1),b=yakin?.p??serbest;
 if(dist(a,b)<.1)return {hata:'Bir sonraki noktayı daha uzağa seç.'};
 let hit=null;
 for(const e of yolCizimAgi(h))for(const [c,d] of segments(e.pts)){
  const k=crossing(a,b,c,d);
  if(k&&k.t>1e-5&&(!hit||k.t<hit.t))hit={t:k.t,id:e.id,p:mix(a,b,k.t)};
 }
 const q=hit?.p??b,baglanti=hit?{id:hit.id,p:q}:yakin?{id:yakin.id,p:q}:null;
 if(!yolHaritaIcinde(h,q))return {hata:'Yol haritanın dışına taşmamalı.'};
 if(dist(a,q)<.1)return {hata:'Bir sonraki noktayı daha uzağa seç.'};
 return {p:q,baglanti};
}
function cizgiYolAdayi(h,d){
 const pts=d.noktalar,yollar=h.yollar.filter(e=>e.id!==d.id),world={...h,yollar};
 if(!Array.isArray(pts)||pts.length<2||pts.length>40||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!d.baslangic||!d.yeni||d.sil||!['ana','sokak','patika'].includes(d.tur)||!Number.isFinite(d.genislik)||d.genislik<.25||d.genislik>20)return {hata:'Geçersiz yol çizimi veya genişliği.'};
 const bas=yolTemas(world,pts[0],.02,d.baslangic.id),son=d.bitis?yolTemas(world,pts.at(-1),.02,d.bitis.id):null;
 if(!bas||dist(pts[0],d.baslangic.p)>.001)return {hata:'Başlangıç noktasının bağlı olduğu yol değişmiş veya kaldırılmış.',baglantiHatasi:true};
 if(d.bitis&&(!son||dist(pts.at(-1),d.bitis.p)>.001))return {hata:'Bitiş noktasının bağlı olduğu yol değişmiş veya kaldırılmış.',baglantiHatasi:true};
 const legs=segments(pts),allowed=p=>dist(p,pts[0])<.001||!!son&&dist(p,pts.at(-1))<.001;
 for(let i=0;i<legs.length;i++){
  const [a,b]=legs[i];
  if(!yolHaritaIcinde(h,a)||!yolHaritaIcinde(h,b))return {hata:'Yol haritanın dışına taşmamalıdır.'};
  if(dist(a,b)<.1||wetIntervals(h,a,b).length)return {hata:'Yol kuru arazi üzerinde kalmalıdır.'};
  for(const e of yolCizimAgi(world))for(const [c,z] of segments(e.pts)){
   const k=crossing(a,b,c,z);
   if(k&&!allowed(mix(a,b,k.t)))return {hata:'Yol başka bir yolu yalnızca başlangıçta veya bitişte bağlayabilir.'};
   if([a,b].some(p=>onSegment(p,c,z,.02)&&!allowed(p))||[c,z].some(p=>onSegment(p,a,b,.02)&&!allowed(p))||(!k&&onSegment(mix(a,b,.5),c,z,.02)))return {hata:'Yol mevcut bir yolun üzerine çizilemez.'};
  }
  for(let j=0;j<i;j++){const [c,z]=legs[j];if(j===i-1){if(onSegment(b,c,z,.02)||onSegment(c,a,b,.02))return {hata:'Yol kendi üzerine dönemez.'};}else if(segIntersects(a,b,c,z)||[a,b].some(p=>onSegment(p,c,z,.02))||[c,z].some(p=>onSegment(p,a,b,.02)))return {hata:'Yol kendi güzergâhını kesemez.'};}
 }
 if(h.sur?.kuleler.some(t=>legs.some(([a,b])=>pointSeg(t.p,a,b)<t.r+d.genislik/2+.7)))return {hata:'Yol bir sur kulesine fazla yaklaşıyor.'};
 if(pathClearance(pts,h.binalar,d.genislik/2+.7)<d.genislik/2+.6)return {hata:'Yol bir binaya fazla yaklaşıyor. Genişliği azalt veya güzergâhı değiştir.'};
 const e={id:d.id,a:null,b:null,pts,bloklar:h.bloklar.filter(bl=>legs.some(([a,b])=>inside(bl.poly,a)||inside(bl.poly,b)||inside(bl.poly,mix(a,b,.5))||segments([...bl.poly,bl.poly[0]]).some(([c,z])=>crossing(a,b,c,z)))).map(bl=>bl.id),sinir:false,tur:d.tur,genislik:d.genislik,uzunluk:legs.reduce((t,[p,q])=>t+dist(p,q),0),araziMaliyeti:araziYolMaliyeti(h.terrain,pts),cizgi:true,bagliUclar:[bas.hat,son?.hat??null]};
 yollar.push(e);
 const baglantilar=binaBaglantilari(h.binalar,yollar,h);if(!baglantilar)return {hata:'Bu düzenleme bir binanın yol bağlantısını kesiyor.'};
 return {yollar,baglantilar};
}
// Resolve old endpoint references against the current geometry. A short trim
// at an actual crossing is preferred; only then try a nearby centreline.
// Never invent a new long connector or silently reconnect a deleted manual road.
function cizgiYolOnar(h,d,silinen){
 const pts=d.noktalar,world={...h,yollar:h.yollar.filter(r=>r.id!==d.id)},limit=Math.max(8,Math.min(40,Math.min(h.W,h.H)*.06));
 function sec(uc,ters=false){
  const p=ters?pts.at(-1):pts[0],next=ters?pts.at(-2):pts[1];
  if(!uc)return [{p,baglanti:null}];
  const exact=yolTemas(world,p,.02,uc.id);
  if(exact)return [{p,baglanti:uc}];
  if(silinen.has(uc.id)||uc.id.startsWith('elle-yol-'))return ters?[{p,baglanti:null}]:[];
  const candidates=[];
  for(const e of yolCizimAgi(world))for(const [a,b] of segments(e.pts)){
   if(silinen.has(e.id))continue;
   const k=crossing(p,next,a,b),q=k?mix(p,next,k.t):null;
   if(q&&dist(p,q)<=limit&&dist(q,next)>=.1)candidates.push({p:q,baglanti:{id:e.id,p:q},oncelik:0,d:dist(p,q)});
   const n=yolProj(p,a,b),ds=dist(p,n);
   if(ds<=limit&&dist(n,next)>=.1&&yolHaritaIcinde(h,n))candidates.push({p:n,baglanti:{id:e.id,p:n},oncelik:ds<.02?0:1,d:ds});
  }
  candidates.sort((a,b)=>a.oncelik-b.oncelik||a.d-b.d);
  const result=candidates.slice(0,12);
  // An old bound destination can safely become an open end when that road is gone.
  if(ters)result.push({p,baglanti:null});
  return result;
 }
 const starts=sec(d.baslangic),ends=sec(d.bitis,true);
 for(const a of starts)for(const b of ends){
  const noktalar=pts.slice();noktalar[0]=a.p;noktalar[noktalar.length-1]=b.p;
  const patch={...d,noktalar,baslangic:a.baglanti,bitis:b.baglanti},r=cizgiYolAdayi(world,patch);
  if(!r.hata){
   const road=r.yollar.find(e=>e.id===d.id);road.onarilanYama=patch;
   return r;
  }
 }
 return null;
}
export function haritaYolAdayi(h,d){
 if(d.noktalar)return cizgiYolAdayi(h,d);
 const old=h.yollar.find(e=>e.id===d.id),nodes=new Map(h.dugumler.map(n=>[n.id,n])),a=nodes.get(d.a),b=nodes.get(d.b);
 if(!a||!b||a===b||!Array.isArray(d.ref)||d.ref.length!==2||dist(a.pts,d.ref[0])>.01||dist(b.pts,d.ref[1])>.01)return {hata:'Yolun kavşakları değişmiş; düzenleme uygulanamadı.'};
 if(old&&(old.giris||old.a!==d.a||old.b!==d.b)||!old&&!d.yeni)return {hata:'Bu yol artık düzenlenebilir değil.'};
 if(!['ana','sokak','patika'].includes(d.tur)||!Number.isFinite(d.genislik)||d.genislik<.25||d.genislik>20)return {hata:'Yol genişliği 0,25–20 harita birimi arasında olmalıdır.'};
 let yollar=h.yollar.filter(e=>e.id!==d.id);
 if(d.sil){if(!old||old.sinir)return {hata:'Çevre ve giriş yolları kaldırılamaz.'};}
 else{
  if(!old&&yollar.some(e=>e.a===d.a&&e.b===d.b||e.a===d.b&&e.b===d.a))return {hata:'Bu iki kavşak zaten birbirine bağlı.'};
  if(old?.sinir&&d.ara)return {hata:'Çevre yolu güzergâhı sabittir.'};
  const pts=d.ara?[a.pts,d.ara,b.pts]:old?old.pts:[a.pts,b.pts],change=!old||!!d.ara;
  if(pts.some(p=>!p.every(Number.isFinite)||!inside(h.outer,p))||segments(pts).some(([p,q])=>dist(p,q)<.1||wetIntervals(h,p,q).length))return {hata:'Yol kuru yerleşim sınırları içinde kalmalıdır.'};
  const bloklar=old?.bloklar??h.bloklar.filter(bl=>!bl.plaza&&pts.every(p=>inside(bl.poly,p, .01))||(!bl.plaza&&[a.orijinal,b.orijinal].every(p=>inside(bl.poly,p,.01))&&(!d.ara||inside(bl.poly,d.ara)))).map(bl=>bl.id);
  if(!bloklar.length)return {hata:'Yeni yol aynı yapı adasının iki kavşağını bağlamalıdır.'};
  if(change){
   for(const e of yollar){
    if(pathsCross(pts,e.pts))return {hata:'Yol başka bir yolu kavşak dışında kesiyor.'};
    // Also reject collinear overlaps and non-junction contacts.
    for(const [p,q] of segments(pts))for(const [r,t] of segments(e.pts)){
     const shared=v=>[a.pts,b.pts].some(n=>dist(n,v)<.001)&&[e.pts[0],e.pts.at(-1)].some(n=>dist(n,v)<.001);
     if([p,q].some(v=>!shared(v)&&onSegment(v,r,t,.02))||[r,t].some(v=>!shared(v)&&onSegment(v,p,q,.02)))return {hata:'Yol başka bir yol ile çakışıyor.'};
    }
   }
  }
  if(h.sur?.kuleler.some(t=>segments(pts).some(([a,b])=>pointSeg(t.p,a,b)<t.r+d.genislik/2+.7)))return {hata:'Yol bir sur kulesine fazla yaklaşıyor.'};
  if(pathClearance(pts,h.binalar,d.genislik/2+.7)<d.genislik/2+.6)return {hata:'Yol bir binaya fazla yaklaşıyor. Genişliği azalt veya güzergâhı değiştir.'};
  const e={...old,id:d.id,a:d.a,b:d.b,pts,bloklar,sinir:old?.sinir??false,tur:d.tur,genislik:d.genislik,uzunluk:segments(pts).reduce((t,[p,q])=>t+dist(p,q),0),araziMaliyeti:araziYolMaliyeti(h.terrain,pts)};
  const index=h.yollar.findIndex(q=>q.id===d.id);yollar.splice(index<0?yollar.length:index,0,e);
 }
 if(!yolAgBagli(h.dugumler,yollar))return {hata:'Bu düzenleme yol ağını birbirinden ayırıyor.'};
 const baglantilar=binaBaglantilari(h.binalar,yollar,h);if(!baglantilar)return {hata:'Bu düzenleme bir binanın yol bağlantısını kesiyor.'};
 return {yollar,baglantilar};
}
// A manual fortification is derived from the same perimeter and actual gateways.
function surHat(outline){
 let length=0;const edges=outline.map((a,i)=>{const b=outline[(i+1)%outline.length],len=dist(a,b),e={a,b,len,start:length};length+=len;return e});
 const wrap=t=>((t%length)+length)%length;
 return {edges,length,at(t){t=wrap(t);const e=edges.find(e=>t<e.start+e.len)??edges.at(-1);return mix(e.a,e.b,(t-e.start)/e.len)},delta(a,b){const d=Math.abs(wrap(a)-wrap(b));return Math.min(d,length-d)},project(p){let best=null,min=Infinity;for(const e of edges){const v=sub(e.b,e.a),t=Math.max(0,Math.min(1,dot(sub(p,e.a),v)/(e.len*e.len))),q=mix(e.a,e.b,t),d=dist(p,q);if(d<min){min=d;best={s:wrap(e.start+t*e.len),p:q,d}}}return best}};
}
export function haritaSurOrani(sur,p){const hat=surHat(sur.disSinir);return hat.project(p).s/hat.length}
export function haritaSurNoktasi(sur,oran){const hat=surHat(sur.disSinir);return hat.at(oran*hat.length)}
export function haritaSurTemeli(h){return h.sur??savunmaPlani(h,{...h.savunmaAyar,sur:true},h.savunmaYonetim,h,h,h,h.binalar)}
export function haritaSurTaslagi(h){
 const s=haritaSurTemeli(h);if(!s)return null;
 return {ref:h.outer.map(key).join('|'),aktif:true,tur:s.tur,ofset:0,kapilar:[],kuleler:[]};
}
function surKesisimleri(h,hat,g){
 const road=h.disYollar.find(r=>r.giris===g.giris&&r.asama==='yaklasim'),base=h.girisler.find(x=>x.i===g.giris);
 if(!base)return [];
 const pts=[...(road?.pts??[base.p,base.end])],end=pts.at(-1),v=sub(end,pts.at(-2)),l=norm(v);if(l>.01)pts.push([end[0]+v[0]/l*18,end[1]+v[1]/l*18]);
 const w=road?.genislik??h.yollar.find(r=>r.id==='giris-'+g.giris)?.genislik??5,found=[];
 for(const [a,b] of segments(pts))for(const e of hat.edges){const hit=crossing(e.a,e.b,a,b);if(hit){const angle=Math.abs(cross(sub(b,a),sub(e.b,e.a)))/(Math.max(.001,dist(a,b)*e.len));const s=e.start+hit.t*e.len;found.push({s,p:hat.at(s),angle,w})}}
 return found;
}
export function haritaSurAdayi(h,d,temel=h){
 const orig=haritaSurTemeli(temel);
 if(!orig||d.ref!==temel.outer.map(key).join('|'))return {hata:'Surun dayandığı yerleşim planı değişmiş. Düzenlemeyi sıfırlayarak yeniden oluştur.'};
 if(!d.aktif)return {sur:null};
 const style=surTurleri[d.tur];if(!style||!Number.isFinite(d.ofset)||d.ofset< -5||d.ofset>18)return {hata:'Sur konumu −5 ile 18 birim arasında olmalıdır.'};
 const sameOutline=d.ofset===0,outline=sameOutline?orig.disSinir:disSinir(orig.disSinir,d.ofset),hat=surHat(outline),oldHat=surHat(orig.disSinir);
 // Adding a wall to an originally unwalled map reserves its surrounding land
 // before allocating the purely illustrative fields and vegetation; records stay intact.
 const kirsal=!temel.sur?kirsalAlanlar({...h,outer:disSinir(outline,5)},h.kirsalAyar,h.terrain,h,h,h.binalar.length,h.seed):null;
 if(kirsal)h={...h,...kirsal};
 const roads=[...h.yollar,...h.disYollar,...h.kopruler,...h.iskeleler,...(h.tarimYollari??[])];
 const kapPatches=new Map(d.kapilar.map(v=>[v.id,v])),towerPatches=new Map(d.kuleler.map(v=>[v.id,v]));
 if(d.kapilar.some(v=>!orig.kapilar.some(g=>g.id===v.id))||d.kuleler.some(v=>!v.yeni&&!orig.kuleler.some(t=>t.id===v.id)))return {hata:'Bir kapı veya kule artık mevcut değil. Düzenlemeyi sıfırla.'};
 const rebuild=!temel.sur||!sameOutline||d.tur!==orig.tur||d.kapilar.some(v=>v.genislik!==null);
 // Changing names alone never modifies the geometry.
 if(!rebuild&&!d.kuleler.length&&h.yollar===temel.yollar)return {sur:{...orig,kapilar:orig.kapilar.map(g=>({...g,ad:kapPatches.get(g.id)?.ad??g.ad}))}};
 if(!sameOutline&&(outline.some((p,i)=>p[0]<5||p[0]>h.W-5||p[1]<5||p[1]>h.H-5||suIcerir(h,p)||wetIntervals(h,p,outline[(i+1)%outline.length]).length)||!h.outer.every(p=>inside(outline,p,.05))))return {hata:'Sur, yerleşimi çevreleyen kuru alan içinde kalmalıdır.'};
 const kapilar=[];
 for(const g of orig.kapilar){
  const patch=kapPatches.get(g.id),found=surKesisimleri(h,hat,g).sort((a,b)=>dist(a.p,g.p)-dist(b.p,g.p)),hit=found[0];
  if(rebuild&&!hit)return {hata:g.ad+' yaklaşım yoluna bağlanamıyor.'};
  const s=rebuild?hit.s:g.s,p=hat.at(s);
  const min=hit?Math.max(7,(hit.w/2+style.kule+1.6)/Math.max(.5,hit.angle)):g.aralik;
  const gap=patch?.genislik!=null?patch.genislik/2:rebuild?Math.max(g.aralik,Math.min(24,min)):g.aralik;
  if(!Number.isFinite(gap)||gap<7||gap>24||patch?.genislik!=null&&gap+1e-6<Math.min(24,min))return {hata:g.ad+' için yolun güvenli geçiş genişliği en az '+Math.ceil(Math.min(48,min*2))+' birim olmalıdır.'};
  kapilar.push({...g,ad:patch?.ad??g.ad,s,p,aralik:gap,genislik:gap*2,pts:[hat.at(s-gap),hat.at(s+gap)]});
 }
 if(rebuild&&kapilar.some((g,i)=>kapilar.slice(i+1).some(k=>hat.delta(g.s,k.s)<g.aralik+k.aralik+2)))return {hata:'Kapı açıklıkları birbirine fazla yaklaşıyor.'};
 let duvarlar=orig.duvarlar;
 if(rebuild){
  duvarlar=[];
  for(const e of hat.edges){const cuts=[e.start,e.start+e.len];for(const g of kapilar)for(const x of [g.s-g.aralik,g.s+g.aralik])for(const t of [x-hat.length,x,x+hat.length])if(t>e.start+1e-6&&t<e.start+e.len-1e-6)cuts.push(t);cuts.sort((a,b)=>a-b);
   for(let i=1;i<cuts.length;i++){const a=cuts[i-1],b=cuts[i];if(b-a<.01||kapilar.some(g=>hat.delta((a+b)/2,g.s)<g.aralik))continue;
    const pts=[mix(e.a,e.b,(a-e.start)/e.len),mix(e.a,e.b,(b-e.start)/e.len)];
    if(wetIntervals(h,...pts).length)return {hata:'Sur hattı suyun üzerine taşıyor.'};
    if(roads.some(r=>segments(r.pts).some(([a,b])=>segIntersects(...pts,a,b))))return {hata:'Sur bir yolu kapatıyor. Kapıyı genişlet veya hattı değiştir.'};
    if(pathClearance(pts,h.binalar,style.genislik/2+.7)<style.genislik/2+.6)return {hata:'Sur bir binaya fazla yaklaşıyor.'};
    if(h.tarimAlanlari.some(f=>yolBinaMesafesi(...pts,f.pts)<style.genislik/2)||h.bitkiler.some(t=>pointSeg(t.p,...pts)<t.r+style.genislik/2))return {hata:'Sur tarım alanına veya bitki örtüsüne taşıyor. Daha yakın bir hat seç.'};
    duvarlar.push({pts,genislik:style.genislik});
   }
  }
 }
 const kuleler=[];
 const towerCandidates=[...orig.kuleler,...d.kuleler.filter(v=>v.yeni).map(v=>({id:v.id,p:hat.at(v.oran*hat.length),r:style.kule,kapı:null}))];
 for(const t of towerCandidates){
  const patch=towerPatches.get(t.id);if(patch?.sil)continue;
  const gate=kapilar.find(g=>g.id===t.kapı),baseGate=orig.kapilar.find(g=>g.id===t.kapı);
  const side=baseGate&&dist(t.p,baseGate.pts[0])<=dist(t.p,baseGate.pts[1])?0:1;
  const p=gate?gate.pts[side]:patch?.oran!=null?hat.at(patch.oran*hat.length):sameOutline?t.p:hat.at(oldHat.project(t.p).s/oldHat.length*hat.length);
  const r=patch?.r??(d.tur===orig.tur?t.r:style.kule);
  if(!Number.isFinite(r)||r<2||r>12)return {hata:'Kule yarıçapı 2–12 birim arasında olmalıdır.'};
  const changed=rebuild||!!patch||h.yollar!==temel.yollar;
  let hata=null;
  if(changed){
   const radius=r*(d.tur==='ahsap'?Math.SQRT2:1);
   if(p[0]<radius||p[0]>h.W-radius||p[1]<radius||p[1]>h.H-radius||suIcerir(h,p)||Array.from({length:16},(_,i)=>[p[0]+radius*Math.cos(i*TAU/16),p[1]+radius*Math.sin(i*TAU/16)]).some(q=>suIcerir(h,q)))hata='Kule kuru ve uygun bir sur noktasında olmalıdır.';
   else if(roads.some(e=>segments(e.pts).some(([a,b])=>pointSeg(p,a,b)<r+e.genislik/2+.7)))hata='Kule bir yolun geçişini kapatıyor.';
   else if(h.binalar.some(b=>inside(b.pts,p)||b.pts.some((a,i)=>pointSeg(p,a,b.pts[(i+1)%b.pts.length])<r+1)))hata='Kule bir binaya fazla yaklaşıyor.';
   else if(!gate&&kapilar.some(g=>hat.delta(hat.project(p).s,g.s)<g.aralik+r))hata='Kule kapı açıklığına yerleştirilemez.';
   else if(h.tarimAlanlari.some(f=>inside(f.pts,p)||f.pts.some((a,i)=>pointSeg(p,a,f.pts[(i+1)%f.pts.length])<r))||h.bitkiler.some(t=>dist(t.p,p)<r+t.r))hata='Kule tarım alanı veya bitki örtüsüyle çakışıyor.';
  }
  if(kuleler.some(k=>dist(k.p,p)<k.r+r+.5)&&(changed||kuleler.some(k=>towerPatches.has(k.id))))hata='Kuleler birbirine fazla yaklaşıyor.';
  // A newly built wall may have fewer automatic towers where terrain is tight;
  // never silently discard a user-edited tower or a previously existing one.
  if(hata){if(!temel.sur&&!patch)continue;return {hata};}
  kuleler.push({...t,p,r});
 }
 return {sur:{...orig,tur:d.tur,ad:style.ad,disSinir:outline,kapilar,duvarlar,kuleler},kirsal};
}
export function haritaSavunmaBul(h,x,y){
 const s=h.sur;if(!s)return null;const p=[x,y];
 const t=s.kuleler.find(t=>dist(t.p,p)<t.r+3);if(t)return t.id;
 const g=haritaKapiBul(h,x,y);if(g)return g.id;
 return s.duvarlar.some(w=>pointSeg(p,...w.pts)<Math.max(5,w.genislik/2+2))?'sur-hatti':null;
}
// Water is the final map layer: no geometry edit may disconnect a bridge/pier or flood a saved feature.
export const SU_YAMA_SINIRI=48;
export const suTurleri={deniz:'Deniz',nehir:'Akarsu',gol:'Göl',golet:'Gölet',vaha:'Vaha',bataklik:'Bataklık'};
export const suLejant={deniz:['#8cb9c4','Deniz'],nehir:['#b9d2d5','Akarsu'],gol:['#a8cbd0','Göl'],golet:['#a5c7ca','Gölet'],vaha:['#b9d2d5','Vaha'],bataklik:['#b9c6ad','Bataklık']};
export const suAdi=f=>f.kara?'Ada Kıyısı':suTurleri[f.tur]??'Su alanı';
export function suReferans(f){let hash=2166136261;for(const c of f.id+'|'+f.tur+'|'+f.pts.map(key).join(';')){hash^=c.charCodeAt(0);hash=Math.imul(hash,16777619)}return (hash>>>0).toString(16).padStart(8,'0')}
export function suBicimi(f){return f.kara?'ada':f.id==='deniz'?'kiyi':f.id==='nehir'?'nehir':'kapali'}
export function suDuzenlenebilirKoseler(f){return Array.from({length:suBicimi(f)==='kiyi'?f.pts.length-2:f.pts.length},(_,i)=>i)}
export function suTutamaclari(f,selected=null){const inds=suDuzenlenebilirKoseler(f),stride=Math.max(1,Math.ceil(inds.length/22));return inds.filter(i=>i===selected||i%stride===0||i===inds.at(-1)||(suBicimi(f)==='nehir'&&(i===inds.length/2-1||i===inds.length/2)))}
export function haritaSuBul(h,x,y){const p=[x,y];return h.suAlanlari.find(f=>!f.kara&&featureContains(f,p))??h.suAlanlari.find(f=>f.kara&&featureContains(f,p))??null}
export function suOlculeri(f){const x=f.pts.map(p=>p[0]),y=f.pts.map(p=>p[1]),x0=Math.min(...x),x1=Math.max(...x),y0=Math.min(...y),y1=Math.max(...y);return {x:(x0+x1)/2,y:(y0+y1)/2,w:x1-x0,h:y1-y0}}
export function suKoseTasi(f,i,target){
 const indices=suDuzenlenebilirKoseler(f);if(!indices.includes(i)||!target.every(Number.isFinite))return f.pts;
 const mode=suBicimi(f),n=indices.length,delta=sub(target,f.pts[i]),dense=n>24,span=dense?3:0;
 return f.pts.map((p,j)=>{
  if(!indices.includes(j))return p;
  let step=Math.abs(i-j);if(mode==='kiyi'){}else if(mode==='nehir'){if((i<n/2)!==(j<n/2))return p}else step=Math.min(step,n-step);
  if(step>span)return p;const k=step===0?1:(1-step/(span+1))**2;
  return [p[0]+delta[0]*k,p[1]+(['kiyi','nehir'].includes(mode)?0:delta[1]*k)];
 });
}
export function suNehirGenislet(f,oran){
 if(suBicimi(f)!=='nehir'||!Number.isFinite(oran)||oran<.4||oran>2.5)return null;
 const n=f.pts.length;return f.pts.map((p,i)=>{const q=f.pts[n-1-i],mid=(p[0]+q[0])/2;return [mid+(p[0]-mid)*oran,p[1]]});
}
function suKenarlar(pts){return pts.map((p,i)=>[p,pts[(i+1)%pts.length]])}
function suKenarCakis(a,b,c,d){
 if(Math.max(a[0],b[0])<Math.min(c[0],d[0])-1e-7||Math.max(c[0],d[0])<Math.min(a[0],b[0])-1e-7||Math.max(a[1],b[1])<Math.min(c[1],d[1])-1e-7||Math.max(c[1],d[1])<Math.min(a[1],b[1])-1e-7)return false;
 return segIntersects(a,b,c,d)||onSegment(c,a,b,1e-7)||onSegment(d,a,b,1e-7)||onSegment(a,c,d,1e-7)||onSegment(b,c,d,1e-7);
}
export function suCokgenGecerli(p){
 if(!Array.isArray(p)||p.length<3||p.length>256||!p.every(v=>Array.isArray(v)&&v.length===2&&v.every(Number.isFinite))||Math.abs(area(p))<16)return false;
 const es=suKenarlar(p);if(es.some(([a,b])=>dist(a,b)<.25))return false;
 for(let i=0;i<es.length;i++)for(let j=i+2;j<es.length;j++){if(i===0&&j===es.length-1)continue;if(suKenarCakis(...es[i],...es[j]))return false}
 return true;
}
// A drawn stream is a finite-width ribbon, not a filled arbitrary lake polygon.
export function suAkarsuCiz(axis,width){
 if(!Array.isArray(axis)||axis.length<2||axis.length>40||!axis.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!Number.isFinite(width)||width<4||width>60)return null;
 const dirs=segments(axis).map(([a,b])=>{const d=sub(b,a),l=norm(d);return l>=Math.max(1,width*.15)?[-d[1]/l,d[0]/l]:null});if(dirs.some(d=>!d))return null;
 const sides=axis.map((p,i)=>{const a=dirs[Math.max(0,i-1)],b=dirs[Math.min(i,dirs.length-1)],n=[a[0]+b[0],a[1]+b[1]],l=norm(n);if(l<.35)return null;const u=n.map(v=>v/l),k=Math.min(width,width/2/Math.max(.5,dot(u,b)));return [p.map((v,j)=>v+u[j]*k),p.map((v,j)=>v-u[j]*k)]});
 if(sides.some(v=>!v))return null;const p=[...sides.map(v=>v[0]),...sides.slice().reverse().map(v=>v[1])];return suCokgenGecerli(p)?p:null;
}
function suAlanIslatir(f,pts){
 if(pts.some(p=>featureContains(f,p)))return true;
 const es=suKenarlar(f.pts);if(!f.kara&&f.pts.some(p=>pointInPolygon(pts,p)))return true;
 return suKenarlar(pts).some(([a,b])=>es.some(([c,d])=>suKenarCakis(a,b,c,d)));
}
function suYeniParca(f,old,a,b){
 const next=wetIntervals({suAlanlari:[f]},a,b),prev=old?wetIntervals({suAlanlari:[old]},a,b):[];
 return next.some(n=>{let covered=0;for(const p of prev)covered+=Math.max(0,Math.min(n.hi,p.hi)-Math.max(n.lo,p.lo));return n.hi-n.lo-covered>1e-6});
}
function suYeniAlanIslatir(f,old,pts){
 if(!suAlanIslatir(f,pts))return false;
 if(!old||!suAlanIslatir(old,pts))return true;
 if(pts.some(p=>featureContains(f,p)&&!featureContains(old,p)))return true;
 if(suKenarlar(pts).some(([a,b])=>suYeniParca(f,old,a,b)))return true;
 if(!f.kara&&f.pts.some(p=>pointInPolygon(pts,p)&&!featureContains(old,p)))return true;
 // Sample the interior as well when the original water already touched this protected area.
 const c=center(pts);return [c,...pts.map(p=>mix(p,c,.5))].some(p=>featureContains(f,p)&&!featureContains(old,p));
}
function suYeniYolIslatir(f,old,e){
 const w=Math.max(.1,(e.genislik??2.5)/2);
 return segments(e.pts).some(([a,b])=>{const l=dist(a,b);if(l<1e-7)return false;const c=mix(a,b,.5);return suYeniAlanIslatir(f,old,rect(c[0],c[1],l,w*2,Math.atan2(b[1]-a[1],b[0]-a[0])))||suYeniParca(f,old,a,b)});
}
function suDaireIslatir(f,p,r){return featureContains(f,p)||suKenarlar(f.pts).some(([a,b])=>pointSeg(p,a,b)<r)}
function suYolIslatir(f,e){
 const w=(e.genislik??2.5)/2;
 for(const [a,b] of segments(e.pts)){if(dist(a,b)<1e-7)continue;const c=mix(a,b,.5),p=rect(c[0],c[1],dist(a,b),Math.max(.2,w*2),Math.atan2(b[1]-a[1],b[0]-a[0]));if(suAlanIslatir(f,p))return true}
 return e.pts.some(p=>featureContains(f,p));
}
function suDurum(fields){const island=fields.find(f=>f.kara),sea=fields.find(f=>f.tur==='deniz'&&!f.kara),river=fields.find(f=>f.tur==='nehir');return {suAlanlari:fields,su:!!fields.length,ada:!!island,deniz:!!(island||sea),nehir:!!river,shore:island?.pts??sea?.kiyilar?.[0]??river?.kiyilar?.[0]??null,bank:!sea?river?.kiyilar?.[1]??null:null}}
export function haritaSuAdayi(h,d,orig=null){
 const old=h.suAlanlari.find(f=>f.id===d.id),existing=h.suAlanlari.filter(f=>f.id!==d.id),mode=orig?suBicimi(orig):'kapali';
 const depend=[...h.kopruler.filter(k=>k.nehir===d.id),...h.iskeleler.filter(k=>k.su===d.id)];
 if(d.sil){if(!old||!orig||depend.length||orig.kara)return {hata:'Ada kıyısı veya bağlı köprü/iskele bulunan su alanı kaldırılamaz.'};return {su:suDurum(existing)}}
 if(!Object.hasOwn(suTurleri,d.tur)||!suCokgenGecerli(d.pts)||d.pts.some(p=>p[0]<-.0001||p[1]<-.0001||p[0]>h.W+.0001||p[1]>h.H+.0001))return {hata:'Su alanı harita içinde kalan, kendiyle kesişmeyen kapalı bir sınır olmalıdır.'};
 if(!orig&&d.tur==='deniz'||orig&&(orig.kara||['kiyi','nehir'].includes(mode))&&d.tur!==orig.tur)return {hata:'Deniz, ada ve otomatik akarsu türü değiştirilmez.'};
 if(mode==='kiyi'||mode==='nehir'){
  if(d.pts.length!==orig.pts.length||d.pts.some((p,i)=>Math.abs(p[1]-orig.pts[i][1])>.0001))return {hata:'Otomatik kıyı ve akarsu harita kenarına bağlı kalmalıdır.'};
  if(mode==='kiyi'&&d.pts.slice(-2).some((p,i)=>dist(p,orig.pts.at(-2+i))>.0001))return {hata:'Denizin dış harita sınırı sabittir.'};
  if(mode==='nehir'&&d.pts.slice(0,d.pts.length/2).some((p,i)=>d.pts.at(-1-i)[0]-p[0]<4))return {hata:'Akarsu iki kıyısı arasında en az 4 birim bırakılmalıdır.'};
 }
 const f={id:d.id,tur:d.tur,pts:d.pts,...(orig?.kara?{kara:true}:{})};
 if(mode==='kiyi')f.kiyilar=[f.pts.slice(0,-2)];
 else if(mode==='nehir'){const n=f.pts.length/2;f.kiyilar=[f.pts.slice(0,n),f.pts.slice(n).reverse()]}
 else if(!f.kara)f.kiyilar=[[...f.pts,f.pts[0]]];
 const unchanged=old&&JSON.stringify(old.pts)===JSON.stringify(f.pts)&&old.tur===f.tur;
 if(unchanged)return {su:suDurum(h.suAlanlari)};
 // Existing coastal contacts can have a tiny baseline overlap. Never allow a new inundation.
 const yeniIslak=(test)=>test(f)&&(!old||!test(old));
 if(suYeniAlanIslatir(f,old,h.outer)||h.binalar.some(b=>suYeniAlanIslatir(f,old,b.pts)))return {hata:'Su yerleşim alanı veya binaların üzerine taşamaz.'};
 if(h.tarimAlanlari.some(a=>suYeniAlanIslatir(f,old,a.pts)))return {hata:'Su tarım alanına taşıyor. Önce tarım alanını taşı veya kaldır.'};
 if(h.bitkiler.some(t=>yeniIslak(x=>suDaireIslatir(x,t.p,t.r))))return {hata:'Su bitki örtüsüyle çakışıyor. Önce bitkileri taşı veya kaldır.'};
 if(h.sur?.disSinir&&suYeniAlanIslatir(f,old,h.sur.disSinir)||h.sur?.kuleler.some(t=>yeniIslak(x=>suDaireIslatir(x,t.p,t.r))))return {hata:'Su sur veya kulelerle çakışıyor.'};
 const dryRoads=[...h.yollar,...h.disYollar,...h.baglantilar,...h.tarimYollari,...(h.sur?.duvarlar??[])];
 if(dryRoads.some(e=>suYeniYolIslatir(f,old,e)))return {hata:'Su mevcut yol, bina girişi veya tarım yolunun üzerine taşıyor.'};
 for(const other of existing){
  const overlap=x=>other.kara?suAlanIslatir(other,x.pts):suAlanIslatir(x,other.pts);
  if(yeniIslak(overlap))return {hata:'Su alanları kesişemez; farklı alanları ayrı tut.'};
 }
 const fields=h.suAlanlari.slice(),at=fields.findIndex(v=>v.id===d.id);if(at<0)fields.push(f);else fields[at]=f;
 const water=suDurum(fields);
 for(const k of h.kopruler){
  const q=fields.find(x=>x.id===k.nehir),a=k.pts[0],b=k.pts.at(-1);
  if(k.nehir!==d.id&&!suYolIslatir(f,k))continue;
  const wet=wetIntervals(water,a,b);if(!q||q.tur!=='nehir'||suIcerir(water,a)||suIcerir(water,b)||wet.length!==1||wet[0].f.id!==q.id||wet[0].lo<=0||wet[0].hi>=1)return {hata:'Bu değişiklik mevcut köprünün iki kıyıyla bağlantısını bozar.'};
 }
 for(const k of h.iskeleler){
  if(k.su!==d.id&&!suYolIslatir(f,k))continue;
  const q=fields.find(x=>x.id===k.su),a=k.pts[0],b=k.pts.at(-1),wet=wetIntervals(water,a,b);
  if(!q||!['deniz','gol','golet'].includes(q.tur)||suIcerir(water,a)||!featureContains(q,b)||wet.length!==1||wet[0].f.id!==q.id||wet[0].lo<=0||wet[0].hi<.99999)return {hata:'Bu değişiklik mevcut iskelenin kıyı bağlantısını bozar.'};
 }
 return {su:water};
}
// Convex editable agricultural parcels use true polygon boundaries and reconnect to the exterior road graph.
export const TARIM_YAMA_SINIRI=160;
export const tarimReferans=a=>key([a.cx,a.cy]);
export function haritaTarimBul(h,x,y){return h.tarimAlanlari.find(a=>inside(a.pts,[x,y],1e-6))??null}
export function tarimUrunleri(h,tur=null){return [...new Set((h.kirsalAyar?.uretimKaynaklari?.urunler??[]).filter(x=>(tur===null?['tarim','hayvancilik'].includes(x.gecim):x.gecim===(tur==='mera'?'hayvancilik':'tarim'))&&typeof x.ad==='string'&&(tur===null||tur==='mera'&&meraUrunu(x.ad)||tur==='sera'||tur!=='mera'&&tarimUrunTuru(x.ad)===tur)).map(x=>x.ad))].sort((a,b)=>a.localeCompare(b,'tr'))}
export function tarimGeometri(pts){
 if(!Array.isArray(pts)||pts.length<3||pts.length>12||!pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)))return null;
 const q=area(pts)<0?pts.slice().reverse():pts.slice(),boundary=hull(q);
 // All supplied vertices must lie on a strictly convex ordered boundary.
 if(boundary.length!==q.length||q.some((a,i)=>cross(sub(q[(i+1)%q.length],a),sub(q[(i+2)%q.length],q[(i+1)%q.length]))<=1e-6)||Math.abs(area(boundary)-area(q))>1e-5)return null;
 const [cx,cy]=center(q),w=Math.max(...q.map(p=>p[0]))-Math.min(...q.map(p=>p[0])),h=Math.max(...q.map(p=>p[1]))-Math.min(...q.map(p=>p[1]));
 if(w<6||h<6||w>240||h>240||area(q)<40||q.some((p,i)=>dist(p,q[(i+1)%q.length])<3))return null;
 return {pts:q,cx,cy,w,h,aci:0};
}
export function haritaTarimAdayi(h,d,orig=null){
 const g=tarimGeometri(d.pts);if(!g||!Object.hasOwn(kirsalLejant,d.tur))return {hata:'Alan 3–12 köşeli, dışbükey ve en az 6 birim genişliğinde olmalıdır.'};
 const p=g.pts,edges=p.map((a,i)=>[a,p[(i+1)%p.length]]),same=orig&&JSON.stringify(orig.pts)===JSON.stringify(d.pts);
 if(d.urun&&tarimUrunleri(h).includes(d.urun)&&!tarimUrunleri(h,d.tur).includes(d.urun))return {hata:'Ürün seçilen tarım alanı türüne uygun değil.'};
 const alan={...g,id:d.id,tur:d.tur,urun:d.urun??null,egim:parselArazi(h.terrain,g).egim};
 if(same)return {alan:{...orig,tur:d.tur,urun:d.urun??null},yol:h.tarimYollari.find(v=>v.id===d.id)};
 if(p.some(v=>v[0]<2||v[0]>h.W-2||v[1]<2||v[1]>h.H-2))return {hata:'Tarım alanı harita sınırları içinde kalmalıdır.'};
 if(p.some(v=>suIcerir(h,v))||edges.some(([a,b])=>wetIntervals(h,a,b).length)||h.suAlanlari.some(f=>!f.kara&&f.pts.some(v=>inside(p,v))))return {hata:'Tarım alanı suya veya bataklığa taşamaz.'};
 if(haritaCakisma(h.outer,p)||h.binalar.some(b=>haritaCakisma(b.pts,p)))return {hata:'Tarım alanı yerleşimin yapı alanı dışında kalmalıdır.'};
 if(h.tarimAlanlari.some(f=>f.id!==d.id&&haritaCakisma(f.pts,p)))return {hata:'Tarım alanı başka bir tarım alanıyla çakışıyor.'};
 const roads=[...h.yollar,...h.disYollar,...h.kopruler,...h.iskeleler,...h.baglantilar,...h.tarimYollari.filter(v=>v.id!==d.id)];
 const walls=[...(h.sur?.duvarlar??[]),...(h.sur?.kapilar??[]).map(g=>({...g,genislik:3}))];
 if([...roads,...walls].some(e=>segments(e.pts).some(([a,b])=>yolBinaMesafesi(a,b,p)<(e.genislik??3)/2+.5)))return {hata:'Tarım alanı yol, bina girişi veya sur ile çakışıyor.'};
 if(h.sur?.disSinir&&haritaCakisma(h.sur.disSinir,p))return {hata:'Tarım alanı sur dışında kalmalıdır.'};
 const touches=(v,r)=>inside(p,v)||edges.some(([a,b])=>pointSeg(v,a,b)<r+.5);
 if(h.bitkiler.some(t=>touches(t.p,t.r))||h.sur?.kuleler.some(t=>touches(t.p,t.r)))return {hata:'Alan bitki örtüsü veya kuleyle çakışıyor. Önce engeli kaldır veya başka konum seç.'};
 const project=(v,a,b)=>{const e=sub(b,a),l=dot(e,e);return l<1e-9?a:mix(a,b,Math.max(0,Math.min(1,dot(sub(v,a),e)/l)))};
 const candidates=[];
 for(const road of h.disYollar)for(const [a,b] of segments(road.pts))for(const [c,z] of edges){
  const front=mix(c,z,.5),q=project(front,a,b),length=dist(q,front);
  if(length<=160)candidates.push({road,front,q,length});
 }
 candidates.sort((a,b)=>a.length-b.length);
 for(const {road,front,q,length} of candidates){
  if(length<1||suIcerir(h,q)||wetIntervals(h,front,q).length)continue;
  if(inside(p,mix(front,q,.01),-1e-6)||yolBinaMesafesi(front,q,h.outer)<1||h.sur?.disSinir&&yolBinaMesafesi(front,q,h.sur.disSinir)<1)continue;
  if(h.tarimAlanlari.some(f=>f.id!==d.id&&yolBinaMesafesi(front,q,f.pts)<1.5)||h.bitkiler.some(t=>pointSeg(t.p,front,q)<t.r+1.5)||h.sur?.kuleler.some(t=>pointSeg(t.p,front,q)<t.r+1.5))continue;
  if(roads.filter(e=>e!==road).some(e=>segments(e.pts).some(([a,b])=>segIntersects(front,q,a,b)&&pointSeg(q,a,b)>.01)))continue;
  return {alan,yol:{id:d.id,yol:road.id,pts:[front,q],genislik:2.5}};
 }
 return {hata:'Yakında engelleri aşmadan bağlanabilecek bir dış yol yok. Alanı yola yaklaştır.'};
}
export const bitkiTurleri={genis:'Yaprak Döken Ağaç',igne:'İğne Yapraklı Ağaç',palmiye:'Palmiye',cali:'Çalı',yosun:'Yosun ve Yer Örtüsü'};
export const BITKI_YAMA_SINIRI=1500;
function bitkiEngeller(h){
 const roads=[...h.yollar,...h.disYollar,...h.kopruler,...h.iskeleler,...h.baglantilar,...h.tarimYollari];
 const cizgiler=roads.flatMap(e=>segments(e.pts).map(([a,b])=>({a,b,r:e.genislik/2+.8})));
 for(const w of h.sur?.duvarlar??[])cizgiler.push({a:w.pts[0],b:w.pts[1],r:w.genislik/2+1});
 for(const g of h.sur?.kapilar??[])cizgiler.push({a:g.pts[0],b:g.pts[1],r:1.5});
 const poly=h.binalar.map(b=>b.pts).concat(h.tarimAlanlari.map(f=>f.pts));
 const alanlar=poly.map(pts=>({pts,x0:Math.min(...pts.map(p=>p[0])),x1:Math.max(...pts.map(p=>p[0])),y0:Math.min(...pts.map(p=>p[1])),y1:Math.max(...pts.map(p=>p[1]))}));
 return {cizgiler,alanlar,su:h.suAlanlari.flatMap(f=>f.pts.map((p,i)=>[p,f.pts[(i+1)%f.pts.length]])),kuleler:h.sur?.kuleler??[],meydanlar:h.bloklar.filter(b=>b.plaza).map(b=>b.centroid)};
}
function bitkiHatasi(h,bitkiler,b,e,ayni=false){
 const p=b.p,r=b.r;
 if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||!Number.isFinite(r)||r<1.5||r>18||!Object.hasOwn(bitkiTurleri,b.tur))return 'Geçerli bitki türü, konum ve 1,5–18 arasında yarıçap gir.';
 const [x,y]=p,margin=r+.5;
 if(x<margin||y<margin||x>h.W-margin||y>h.H-margin)return 'Bitki harita sınırları içinde kalmalıdır.';
 if(suIcerir(h,p)||e.su.some(([a,c])=>pointSeg(p,a,c)<margin))return 'Bitki suyun üzerine veya kıyıya fazla yakın yerleştirilemez.';
 if(e.cizgiler.some(({a,b:c,r:w})=>pointSeg(p,a,c)<r+w))return 'Bitki yol, bina girişi veya sur üzerine yerleştirilemez.';
 if(e.alanlar.some(({pts,x0,x1,y0,y1})=>x>=x0-margin&&x<=x1+margin&&y>=y0-margin&&y<=y1+margin&&(inside(pts,p)||pts.some((a,i)=>pointSeg(p,a,pts[(i+1)%pts.length])<margin))))return 'Bitki bir bina veya tarım alanıyla çakışıyor.';
 if(e.kuleler.some(t=>dist(t.p,p)<r+t.r+1)||e.meydanlar.some(c=>dist(c,p)<r+7))return 'Bitki savunma yapısı veya meydan merkezi üzerine yerleştirilemez.';
 if(!ayni&&bitkiler.some(t=>t.id!==b.id&&dist(t.p,p)<.83*(r+t.r)))return 'Bitki diğer bitkilere fazla yakın.';
 return null;
}
export function haritaBitkiAdayi(h,b){return bitkiHatasi(h,h.bitkiler,b,bitkiEngeller(h))}
export function haritaBitkiBul(h,x,y){let best=null,near=Infinity;for(const b of h.bitkiler){const d=dist(b.p,[x,y]);if(d<=Math.max(3,b.r+2)&&d<near){best=b;near=d}}return best}
export function haritaBitkiFirca(h,merkezler,{tur='genis',r=5,yaricap=30,yogunluk=50,tohum='bitki-firca',sinir=180}={}){
 if(!Object.hasOwn(bitkiTurleri,tur)||!Number.isFinite(r)||r<1.5||r>18||!Number.isFinite(yaricap)||yaricap<8||yaricap>100||!Number.isFinite(yogunluk)||yogunluk<5||yogunluk>100)return {eklenen:[],atlanan:0};
 const random=rng(tohum),engeller=bitkiEngeller(h),bitkiler=h.bitkiler.slice(),eklenen=[];let atlanan=0,attempt=0;
 const limit=Math.min(180,Math.max(0,Math.floor(sinir))),spacing=Math.max(3,r*1.7),count=Math.max(1,Math.min(65,Math.round((yaricap/spacing)**2*yogunluk/100*1.8)));
 for(const m of merkezler.slice(0,160)){
  if(!m?.every(Number.isFinite))continue;
  let accepted=0;
  for(let i=0;i<count*4&&accepted<count&&eklenen.length<limit&&attempt<3500;i++,attempt++){
   const a=random()*TAU,rad=Math.max(1.5,Math.min(18,yaricap,r*(.82+random()*.36))),d=Math.sqrt(random())*Math.max(0,yaricap-rad),p=[m[0]+Math.cos(a)*d,m[1]+Math.sin(a)*d],b={id:'elle-bitki-'+tohum+'-'+eklenen.length,p,r:rad,tur,yeni:true,sil:false};
   if(bitkiHatasi(h,bitkiler,b,engeller)){atlanan++;continue}
   bitkiler.push(b);eklenen.push(b);accepted++;
  }
  if(eklenen.length>=limit||attempt>=3500)break;
 }
 return {eklenen,atlanan};
}
export function haritaKapiBul(h,x,y){return h.sur?.kapilar.find(g=>dist(g.p,[x,y])<=Math.min(12,g.aralik))??null}
export function haritaBinaBul(h,x,y){for(let i=h.binalar.length-1;i>=0;i--){const b=h.binalar[i];if(!b.gizli&&inside(b.pts,[x,y],2))return b}return null}
const f=n=>Number(n.toFixed(2)),pt=p=>p.map(a=>a.map(f).join(',')).join(' '),esc=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF\uFFFE\uFFFF]/gu,'�').replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[a]));
const poly=(p,attr='')=>'<polygon points="'+pt(p)+'" '+attr+'/>';
const line=(p,attr='')=>'<polyline points="'+pt(p)+'" fill="none" '+attr+'/>';
const circle=(x,y,r,a='')=>'<circle cx="'+f(x)+'" cy="'+f(y)+'" r="'+f(r)+'" '+a+'/>';
const box=(x,y,w,h,a='')=>'<rect x="'+f(x)+'" y="'+f(y)+'" width="'+f(w)+'" height="'+f(h)+'" '+a+'/>';
export function haritaKatmanTuru(b,y){
 if(b.tip!=='yer'||b.bicim==='konut'||y?.tip==='ev')return 'konut';
 if(['Altyapı','Kamusal Alan'].includes(y?.kategori))return 'altyapi';
 if(['Yönetim','Güvenlik'].includes(y?.kategori))return 'yonetim';
 if(y?.kategori==='İnanç')return 'dini';
 if(['Zanaat','Üretim','Tarım','Hayvancılık'].includes(y?.kategori)||b.bicim==='uretim'||b.bicim==='degirmen'||y?.tip==='balikhane')return 'uretim';
 if(['Ticaret','Konaklama','Yiyecek ve İçecek'].includes(y?.kategori)||b.bicim==='liman')return 'ticaret';
 return 'diger';
}
export const mimariTurleri=Object.freeze({"standart":{"ad":"Standart","bicim":"duz","cati":"#dfbd78","onemli":"#ba9557","tas":"#d2cec5","avlu":"#e7e4dc","aciklama":"Mevcut sade harita görünümü."},"antik-roma":{"ad":"Antik Roma","bicim":"kirik","cati":"#b76b4c","onemli":"#a95b44","tas":"#d9c9ae","avlu":"#e8dac0","aciklama":"Kiremit çatılar, sütunlu salonlar ve avlular."},"antik-yunan":{"ad":"Antik Yunan","bicim":"besik","cati":"#bc8361","onemli":"#c19870","tas":"#e0d9c5","avlu":"#e9e1cd","aciklama":"Açık taş, sütunlu tapınaklar ve beşik çatılar."},"antik-misir":{"ad":"Antik Mısır","bicim":"teras","cati":"#d9b87e","onemli":"#b89762","tas":"#d2ae71","avlu":"#eddbb2","aciklama":"Düz toprak çatılar, taş anıtlar ve basamaklı yapılar."},"mezopotamya":{"ad":"Mezopotamya","bicim":"teras","cati":"#ba936c","onemli":"#8c7357","tas":"#bd9a74","avlu":"#d9bd93","aciklama":"Kerpiç avlular ve basamaklı çatılar."},"anglosakson":{"ad":"Anglosakson","bicim":"saz","cati":"#bba371","onemli":"#a78a55","tas":"#9f8e72","avlu":"#d6c5a5","aciklama":"Ahşap konutlar ve saz çatılar."},"iskandinav":{"ad":"İskandinav","bicim":"uzun","cati":"#8a7657","onemli":"#6f7762","tas":"#9b8c75","avlu":"#cbbca0","aciklama":"Uzun ahşap salonlar, koyu çatılar ve ortak avlular."},"bati-avrupa":{"ad":"Batı Avrupa","bicim":"kirik","cati":"#ac7965","onemli":"#856a65","tas":"#bcb5a5","avlu":"#d7cbb6","aciklama":"Kiremitli çatılar, taş kaleler ve kuleler."},"bizans":{"ad":"Bizans","bicim":"kirik","cati":"#ad775e","onemli":"#9a6958","tas":"#d8c8ae","avlu":"#e6d7c0","aciklama":"Kiremit çatılar, kubbeler ve açık avlular."},"turk-selcuklu":{"ad":"Türk","bicim":"teras","cati":"#b6a084","onemli":"#4d989b","tas":"#b8b3a4","avlu":"#d6c9b0","aciklama":"Taş, düz çatılar, taç kapılar ve türkuaz kümbetler."},"arap":{"ad":"Arap","bicim":"teras","cati":"#ccb18b","onemli":"#ad9877","tas":"#d4b893","avlu":"#e3cb9f","aciklama":"Avlulu evler, düz çatılar ve gölgeli geçitler."},"pers":{"ad":"Pers","bicim":"teras","cati":"#bc9172","onemli":"#447b99","tas":"#d2b090","avlu":"#e3ccb0","aciklama":"Kerpiç avlular, mavi kubbeler ve bahçeler."},"cin":{"ad":"Çin","bicim":"cin","cati":"#777f80","onemli":"#c5a15a","tas":"#b7a49a","avlu":"#dcd1b5","aciklama":"Kıvrımlı kiremit çatılar ve simetrik avlular."},"japon":{"ad":"Japon","bicim":"japon","cati":"#4e565c","onemli":"#626d71","tas":"#eee9dc","avlu":"#d5cbb5","aciklama":"Koyu çatılar, ahşap yapı ve beyaz sıva."},"elf":{"ad":"Elf","bicim":"yaprak","cati":"#688a82","onemli":"#4e7d93","tas":"#dcddd4","avlu":"#b9c9aa","aciklama":"Yaprak çatılar, açık taş ve zarif kuleler."},"cuce":{"ad":"Cüce","bicim":"sekizgen","cati":"#777b80","onemli":"#ae925c","tas":"#a6a29b","avlu":"#d6d0c2","aciklama":"Kesik köşeler, taş ve metal katmanlar."},"bucukluk":{"ad":"Buçukluk","bicim":"yuvarlak","cati":"#839b65","onemli":"#b17a5b","tas":"#b4aea0","avlu":"#a8b982","aciklama":"Çim çatılar, yuvarlak evler ve bahçeler."},"ork":{"ad":"Ork","bicim":"agir","cati":"#927457","onemli":"#9e5142","tas":"#77736a","avlu":"#c5b59a","aciklama":"Kalın kirişli ahşap, taş ve deri çatılar."},"kelt":{"ad":"Kelt","bicim":"kelt","cati":"#b9a06b","onemli":"#947b48","tas":"#8d8269","avlu":"#d5c5a1","aciklama":"Yuvarlak, saz çatılı yapılar ve ahşap çevirmeler."},"modern":{"ad":"Modern","bicim":"modern","cati":"#a8adb0","onemli":"#74868e","tas":"#c6c7c2","avlu":"#d4d5ce","aciklama":"Düz çatılar, beton ve geometrik yapı planları."}});

export function mimariTuru(id){return typeof id==='string'&&Object.hasOwn(mimariTurleri,id)?id:'standart'}
/* Görsel katman: 100×60 birimlik yerel parselin içinde kalır. Yol/çakışma geometrisini değiştirmez. */
function mimariBinaSVG(b,id,terrain){
 id=mimariTuru(id);const a=mimariTurleri[id];if(id==='standart'||!a||['kuyu','cesme','sarnic','mezarlik','halk-bahcesi','meydan','talim-alani','anit','hapishane','liman'].includes(b.bicim))return null;
 const type=b.bicim,accent=a.onemli,roof=a.cati,wall=a.tas,court=a.avlu,ink='#514b40';
 const stroke=' stroke="'+ink+'" stroke-width=".95" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
 const R=(x,y,w,h,c,rx=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+c+'"'+stroke+'/>';
 const P=(d,c)=>'<path d="'+d+'" fill="'+c+'"'+stroke+'/>';
 const E=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"'+stroke+'/>';
 const L=d=>'<path d="'+d+'" fill="none" stroke="'+ink+'" stroke-width=".75" opacity=".7" vector-effect="non-scaling-stroke"/>';
 let variant=a.bicim;
 if(id==='bucukluk'&&(terrain?.kurak||terrain?.soguk))variant='saz';
 if(id==='elf'&&terrain?.kurak)variant='kirik';
 function roofAt(x,y,w,h,col=roof,style=variant){
  let q='';
  if(style==='teras'||style==='duz')q=R(1,1,98,58,col)+R(8,8,84,44,col)+L('M8 16H92');
  else if(style==='kelt')q=E(50,30,48,28,col)+E(50,30,36,21,col)+E(50,30,3,2,wall)+L('M50 3V28M50 32V57M3 30H47M53 30H97M16 10L48 28M52 32L84 50M84 10L52 28M48 32L16 50');
  else if(style==='modern')q=R(1,1,98,58,wall)+R(5,5,90,50,col)+R(59,10,29,21,accent)+R(17,37,19,10,wall)+L('M64 14V27M70 14V27M76 14V27M82 14V27');
  else if(style==='yuvarlak')q=E(50,30,48,28,col)+E(50,26,33,19,col)+R(39,49,22,9,wall,3);
  else if(style==='yaprak')q=P('M1 30Q25 0 50 4Q75 0 99 30Q75 60 50 56Q25 60 1 30Z',col)+L('M1 30H99M25 30L43 9M25 30L43 51M55 30L68 9M55 30L68 51');
  else if(style==='sekizgen')q=P('M12 1H88L99 12V48L88 59H12L1 48V12Z',col)+P('M25 12H75L86 22V38L75 48H25L14 38V22Z',wall)+L('M12 1L25 12M88 1L75 12M12 59L25 48M88 59L75 48');
  else if(style==='cin')q=P('M1 2Q50 13 99 2Q88 30 99 58Q50 47 1 58Q12 30 1 2Z',col)+L('M1 2L24 30L1 58M99 2L76 30L99 58M24 30H76');
  else if(style==='japon')q=P('M1 3H99L96 30L99 57H1L4 30Z',col)+L('M1 3L24 30L1 57M99 3L76 30L99 57M24 30H76');
  else if(style==='uzun')q=P('M2 8Q50 -3 98 8V52Q50 63 2 52Z',col)+L('M2 30H98M20 5L20 55M80 5L80 55');
  else if(style==='agir')q=P('M10 1H90L99 12V48L90 59H10L1 48V12Z',col)+L('M1 30H99M20 2V58M40 2V58M60 2V58M80 2V58');
  else if(style==='kirik')q=R(1,1,98,58,col)+L('M1 1L23 30L1 59M99 1L77 30L99 59M23 30H77');
  else q=R(1,1,98,58,col,style==='saz'?5:0)+L('M1 30H99'+(style==='saz'?'M15 4V56M32 4V56M50 4V56M68 4V56M85 4V56':'M15 4V28M85 32V56'));
  return '<g transform="translate('+x+' '+y+') scale('+(w/100)+' '+(h/60)+')">'+q+'</g>';
 }
 let shape='';
 const flat=['antik-misir','mezopotamya','turk-selcuklu','arap','pers'].includes(id);
 if(type==='konut'){
  const courtyard=['antik-roma','arap','pers','cin','mezopotamya'].includes(id)&&b.tip==='yer';
  shape=courtyard?R(1,1,98,58,court)+roofAt(1,1,98,21)+roofAt(1,23,24,35)+roofAt(75,23,24,35):roofAt(1,1,98,58);
 }else if(type==='han'||type==='ahir'||type==='kamusal'||b.garnizon){
  shape=R(1,1,98,58,court)+roofAt(1,1,98,23,type==='kamusal'?accent:roof)+roofAt(1,24,25,35)+roofAt(74,24,25,35);
  if(id==='kelt')shape=R(1,1,98,58,court,8)+roofAt(2,3,57,54,type==='kamusal'?accent:roof)+roofAt(60,3,38,26)+roofAt(60,31,38,26);
  if(type==='han'&&id==='elf')shape=P('M2 58Q-1 1 50 1Q101 1 98 58L75 47Q81 23 50 23Q19 23 25 47Z',roof)+E(50,47,8,6,'#91b5bc');
  if(type==='kamusal'&&['pers','turk-selcuklu','arap'].includes(id))shape+=R(42,46,16,13,accent);
 }else if(type==='kale'){
  shape=R(1,1,98,58,wall,variant==='yuvarlak'?8:0)+R(12,12,76,36,court)+roofAt(29,17,42,26,accent);
  for(const x of [10,90])for(const y of [10,50])shape+=variant==='sekizgen'||variant==='agir'?R(x-8,y-8,16,16,accent,2):E(x,y,8,8,accent);
  if(id==='kelt')shape=E(50,30,49,29,wall)+E(50,30,41,21,court)+roofAt(28,12,44,36,accent)+R(45,49,10,10,roof)+L('M8 30H3M92 30H97M50 1V8M24 9L28 14M76 9L72 14M24 51L28 46M76 51L72 46');
 }else if(['mabet','tapinak','katedral','kule'].includes(type)){
  const major=type==='katedral';
  if(id==='kelt'){
   shape=E(50,30,48,28,wall)+roofAt(major?10:16,major?5:8,major?80:68,major?50:44,accent);
   if(major)for(const x of [10,90])shape+=E(x,30,4,4,roof);
  }else if(['antik-roma','antik-yunan'].includes(id)){
   shape=R(1,1,98,58,wall)+roofAt(17,7,66,46,accent,'besik');
   for(const x of [7,93])for(const y of [8,22,38,52])shape+=E(x,y,3.3,3.3,wall);
  }else if(['antik-misir','mezopotamya','cuce'].includes(id)){
   shape=R(1,1,98,58,wall)+R(10,7,80,46,roof)+R(24,14,52,32,accent)+R(35,23,30,14,wall);
  }else if(['bizans','turk-selcuklu','arap','pers','elf'].includes(id)){
   shape=R(1,1,98,58,court)+roofAt(1,1,98,58,roof,flat?'teras':variant)+E(50,30,major?32:23,major?26:20,accent)+E(50,30,major?22:14,major?18:12,accent);
   if(major)for(const x of [9,91])for(const y of [8,52])shape+=E(x,y,6,6,wall);
  }else if(['cin','japon'].includes(id)){
   shape=R(1,1,98,58,wall)+roofAt(4,3,92,54,id==='cin'&&!major?roof:accent);
   if(major||type==='kule')shape+=roofAt(22,14,56,32,accent)+roofAt(37,23,26,14,roof);
  }else shape=roofAt(1,1,98,58,accent);
 }else if(type==='pazar'){
  shape=R(1,1,98,58,court);
  for(const x of [4,37,70])for(const y of [3,42])shape+=roofAt(x,y,26,14,roof);
 }else if(type==='degirmen'){
  shape=E(50,30,28,24,wall)+E(50,30,19,17,roof)+P('M50 30L44 1H53ZM50 30L98 25V34ZM50 30L56 59H47ZM50 30L2 35V26Z',accent);
 }else if(type==='uretim'){
  shape=R(1,1,98,58,court)+roofAt(1,1,60,58)+R(67,12,26,36,wall);
 }else shape=roofAt(1,1,98,58);
 return '<g data-mimari-turu="'+id+'" transform="translate('+f(-b.w/2)+' '+f(-b.h/2)+') scale('+(b.w/100)+' '+(b.h/60)+')">'+shape+'</g>';
}
export function mimariOnizlemeSVG(id){
 const types=['konut','han','tapinak','kale'];return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 68" role="img" aria-label="Mimari örnekleri">'+types.map((bicim,i)=>binaSVG({id:'ornek-'+i,ad:['Konut','Han','Tapınak','Kale'][i],tip:'yer',bicim,w:64,h:46,cx:40+80*i,cy:34,aci:0,no:i+1},null,false,mimariTuru(id))).join('')+'</svg>';
}

function binaSVG(b,secili,etiketler,mimariId="standart",terrain=null){
 const w=b.w,h=b.h,x=-w/2,y=-h/2,fill=b.tip==='yer'&&b.bicim!=='konut'?'#ba9557':'#dfbd78',ink='#725b38',base='fill="'+fill+'" stroke="'+ink+'" stroke-width="1.25" stroke-linejoin="miter"';
 let shape='';
 if(['kuyu','cesme','sarnic'].includes(b.bicim)){const r=Math.min(w,h)*.42;shape=circle(0,0,r,'fill="#c7c4b9" stroke="#777269" stroke-width="1.1"')+circle(0,0,r*.66,'fill="#7ca7b0" stroke="#527f87" stroke-width=".8"');if(b.bicim==='cesme')shape+=circle(0,0,r*.22,'fill="#e4e0d3" stroke="#777269" stroke-width=".6"')}
 else if(['mezarlik','halk-bahcesi','meydan','talim-alani'].includes(b.bicim)){shape=box(x,y,w,h,'fill="'+(b.bicim==='halk-bahcesi'||b.bicim==='mezarlik'?'#b9c6a7':'#dbd5c4')+'" stroke="#8b897c" stroke-width=".9"');if(b.bicim==='mezarlik')for(const xx of [-w*.23,w*.23])for(const yy of [-h*.25,h*.25])shape+=box(xx-1.1,yy-2,2.2,4,'fill="#8b8983"');if(b.bicim==='halk-bahcesi')for(const xx of [-w*.25,w*.25])for(const yy of [-h*.25,h*.25])shape+=circle(xx,yy,Math.min(w,h)*.13,'fill="#6e956d" stroke="#577453" stroke-width=".5"')}
 else if(b.bicim==='anit'){shape=box(x,y,w,h,'fill="#d7d0be" stroke="#807b6e"')+box(-w*.22,-h*.22,w*.44,h*.44,'fill="#8c877d" stroke="#655f54"')}
 else if(b.bicim==='hapishane'){shape=box(x,y,w,h,'fill="#bdbdb5" stroke="#6c6a65"')+box(-w*.24,-h*.24,w*.48,h*.48,'fill="#8d8b84" stroke="#55534f"')}
 else if(b.garnizon){shape=box(x,y,w,h,'fill="#d7d1c5" stroke="#514f4a" stroke-width="1.2"')+box(x+2,y+2,w*.38,h-4,base)+box(w*.08,y+2,w*.38,h-4,base)}
 else if(b.bicim==='kale'){shape=box(x,y,w,h,'fill="#d2cec5" stroke="#3b3a37" stroke-width="1.5"')+box(x+4,y+3,w-8,h*.28,base)+box(x+4,-h*.02,w*.27,h*.40,base);for(const xx of [x+3.4,x+w-3.4])for(const yy of [y+3.4,y+h-3.4])shape+=circle(xx,yy,3.4,'fill="#77736b" stroke="#302f2c" stroke-width=".7"')}
 else if(b.bicim==='mabet'){shape=box(-w*.33,y,w*.66,h,base)+box(-w*.17,y,w*.34,h*.18,'fill="#d5c49c" stroke="'+ink+'" stroke-width=".7"')}
 else if(b.bicim==='tapinak'){const k=w*.39,round=Math.min(k,h*.30),rear=h/2-round;shape=poly([[-k,y],[k,y],[k,rear],...Array.from({length:9},(_,i)=>[k*Math.cos(i*Math.PI/8),rear+round*Math.sin(i*Math.PI/8)]),[-k,rear]],base)+box(-w*.19,y,w*.38,h*.15,'fill="#ded0af" stroke="'+ink+'" stroke-width=".75"')}
 else if(b.bicim==='katedral'){const stone='fill="#c5b79c" stroke="#625846" stroke-width="1.1"',r=h*.135;shape=box(x+2,y+2,w-4,h-4,stone)+box(-w*.23,y,w*.46,h*.19,base);for(const xx of [x+r,x+w-r])for(const yy of [y+r,y+h-r])shape+=circle(xx,yy,r,stone);shape+=circle(0,0,h*.34,'fill="#a99d87" stroke="#625846" stroke-width="1.5"')+circle(0,0,h*.26,'fill="#c6bba6" stroke="#766b5a" stroke-width=".85"')+circle(0,0,h*.065,'fill="#e2d7c0" stroke="#766b5a" stroke-width=".8"')}
 else if(b.bicim==='han'){shape=box(x,y,w,h*.42,base)+box(x,y+h*.42,w*.35,h*.58,base);if(b.mimari==='U')shape+=box(w*.15,y+h*.42,w*.35,h*.58,base)}
 else if(b.bicim==='ahir'){shape=box(x,y,w*.33,h,base)+box(w*.17,y,w*.33,h,base)+box(-w*.17,y,w*.34,h*.23,base)+box(-w*.17,y+h*.23,w*.34,h*.77,'fill="#d9c8a6" stroke="#8e7959" stroke-width=".6" stroke-dasharray="2 1"')}
 else if(b.mimari==='simetrik'){shape=box(x,y+h*.17,w,h*.83,base)+box(-w*.24,y,w*.48,h,base)+box(-w*.12,y,w*.24,h*.14,'fill="#e2d0a4" stroke="'+ink+'" stroke-width=".7"')}
 else if(b.bicim==='pazar'){shape=box(x,y,w,h,'fill="url(#pazarTarama)" stroke="#655f55" stroke-width=".9"');for(const yy of [y+2,y+h-6])for(let i=0;i<3;i++)shape+=box(x+2+i*(w-4)/3,yy,(w-7)/3,4,'fill="#77736b" stroke="#494640" stroke-width=".65"')}
 else if(b.bicim==='kule'){shape=circle(0,0,Math.min(w,h)*.45,base)+circle(0,0,Math.min(w,h)*.26,'fill="#b5b0a6" stroke="#373633" stroke-width=".7"')}
 else if(b.bicim==='degirmen'){shape=circle(0,0,Math.min(w,h)*.45,base)+circle(0,0,Math.min(w,h)*.18,'fill="#dfbd78" stroke="'+ink+'" stroke-width=".75"')+box(-w*.10,y,w*.20,h*.15,base)}
 else {shape=box(x,y,w,h,base)}
 shape=mimariBinaSVG(b,mimariId,terrain)??shape;
 // Coordinate hit testing retains the entire footprint, including open courtyards.
 const highlight=secili===b.id?box(x-2,y-2,w+4,h+4,'fill="none" stroke="#355c78" stroke-width="2"'):'';
 const offset=b.bicim==='katedral'?w*.32:0,lx=b.cx+Math.cos(b.aci)*offset,ly=b.cy+Math.sin(b.aci)*offset;
 const label=b.tip==='yer'&&etiketler?'<g data-mekan-numarasi="'+esc(b.id)+'" pointer-events="none">'+circle(lx,ly,6.5,'fill="#fcfbf7" stroke="#252522" stroke-width=".85"')+'<text x="'+f(lx)+'" y="'+f(ly+.25)+'" text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="'+(b.no>99?6:7.4)+'" font-weight="700" fill="#262624">'+b.no+'</text></g>':'';
 return '<g data-bina="'+esc(b.id)+'"><title>'+esc(b.ad)+'</title><g transform="translate('+f(b.cx)+' '+f(b.cy)+') rotate('+f(b.aci*180/Math.PI)+')">'+shape+highlight+'</g>'+label+'</g>';
}
// Keep names horizontal and centered on the current building; wrap rather than truncate.
function mekanIsmiSVG(b){
 const ad=String(b.ad??''),fs=8.5,longest=Math.max(0,...ad.split(/\s+/u).map(w=>Array.from(w).length)),cap=Math.min(24,Math.max(longest,12,Math.min(18,Math.round(Math.max(b.w,b.h)/3.8)))),rows=etiketSatirlari(ad,cap);
 if(!rows.length)return '';
 const step=fs*1.12;
 return '<g data-mekan-ismi="'+esc(b.id)+'" pointer-events="none"><text text-anchor="middle" dominant-baseline="central" font-family="sans-serif" font-size="'+fs+'" font-weight="700" stroke="#fcfbf7" stroke-width="2.8" stroke-linejoin="round" paint-order="stroke" fill="#262624">'+rows.map((r,i)=>'<tspan x="'+f(b.cx)+'" y="'+f(b.cy+(i-(rows.length-1)/2)*step)+'">'+esc(r)+'</tspan>').join('')+'</text></g>';
}
export const kirsalLejant={tarla:['#cdbb8b','Tahıl Tarlası'],sebze:['#b5c78c','Sebze Bahçesi'],bahce:['#b9c19a','Meyve bahçesi'],bag:['#abb98d','Bağ'],mera:['#cdd5ae','Mera'],sera:['#c8d6c8','Korunaklı ekim']};
function bitkiSVG(t){
 const [x,y]=t.p,z=t.r;
 if(t.tur==='cali'||t.tur==='yosun')return circle(x,y,z*.8,'fill="#a2ad82" stroke="#75815d" stroke-width=".45"')+circle(x+z*.65,y-z*.25,z*.45,'fill="#bdc39a"');
 if(t.tur==='palmiye'){let out=circle(x,y,z*.25,'fill="#b19a6d" stroke="#7e7950" stroke-width=".5"');for(let i=0;i<7;i++){const a=i*TAU/7,b=a+.34;const p=[[x,y],[x+Math.cos(a-.36)*z*.63,y+Math.sin(a-.36)*z*.63],[x+Math.cos(a)*z,y+Math.sin(a)*z],[x+Math.cos(b)*z*.65,y+Math.sin(b)*z*.65]];out+=poly(p,'fill="#77975d" stroke="#526f48" stroke-width=".5"')}return out+circle(x,y,z*.17,'fill="#a3b67a"')}
 if(t.tur==='igne'){const pts=Array.from({length:12},(_,i)=>{const a=i*TAU/12,k=i%2?z*.66:z;return[x+Math.cos(a)*k,y+Math.sin(a)*k]});return poly(pts,'fill="#688269" stroke="#536653" stroke-width=".7"')+circle(x,y,z*.23,'fill="#8da183"')}
 return circle(x+1,y+1,z,'fill="#919c83" opacity=".38"')+circle(x,y,z,'fill="#8ba57b" stroke="#5e7859" stroke-width=".8"')+circle(x-z*.22,y-z*.22,z*.52,'fill="#a9ba92"');
}
function tarimSVG(a,selected){
 const [fill,name]=kirsalLejant[a.tur],patterns={tarla:'<path d="M0 2H10 M0 7H10" stroke="#aa9161" stroke-width=".8"/>',sebze:'<path d="M0 2H10 M0 7H10" stroke="#8a9b63" stroke-width="1"/><circle cx="3" cy="4.5" r="1.1" fill="#638753"/><circle cx="8" cy="9.5" r="1.1" fill="#638753"/>',bahce:'<circle cx="5" cy="5" r="2.7" fill="#718a60" stroke="#516d4b" stroke-width=".5"/>',bag:'<path d="M0 3H10 M0 8H10" stroke="#6c865c" stroke-width="1.5" stroke-dasharray="3 1"/>',mera:'<path d="M3 7L5 4 7 7" fill="none" stroke="#8c9d6c" stroke-width=".8"/>',sera:'<path d="M0 0H10V10 M5 0V10" fill="none" stroke="#879c92" stroke-width=".8"/>'};
 const id='tarim-desen-'+esc(a.id),pattern='<defs><pattern id="'+id+'" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate('+f((a.aci??0)*180/Math.PI)+')">'+patterns[a.tur]+'</pattern></defs>';
 return '<g data-tarim-alani="'+esc(a.id)+'" data-tarim-turu="'+a.tur+'"><title>'+esc(name+(a.urun?' · '+a.urun:''))+'</title>'+pattern+poly(a.pts,'fill="'+fill+'" stroke="#949176" stroke-width=".85"')+poly(a.pts,'fill="url(#'+id+')"')+(selected?poly(a.pts,'fill="none" stroke="#355c78" stroke-width="2"')+a.pts.map(p=>circle(...p,2.7,'fill="#fff" stroke="#355c78" stroke-width="1.2"')).join(''):'')+'</g>';
}
export function haritaEtiketSVG(h,a,selected){
 const q=etiketYerlesimi(h,a),[px,py]=q.pin,fs=q.fs,color=a.tur==='su'?'#315a68':a.tur==='yukselti'?'#705941':a.tur==='isaret'?etiketSimgeleri[a.simge].renk:'#413d35',stroke=selected?'#355c78':'#fdfbf5';
 let s='<g data-harita-etiketi="'+esc(a.id)+'" data-etiket-turu="'+a.tur+'" pointer-events="none"><title>'+esc(a.ad)+'</title>';
 if(a.baglanti&&dist(a.baglanti,a.p)>18)s+=line([a.baglanti,a.p],'stroke="'+color+'" stroke-width="1.2" stroke-dasharray="3 2" opacity=".85"')+circle(...a.baglanti,2.4,'fill="'+color+'"');
 if(q.marker&&dist(a.p,q.pin)>2)s+=line([a.p,q.pin],'stroke="'+color+'" stroke-width="1"');
 const aci=a.aci??0;if(aci)s+='<g transform="rotate('+f(aci)+' '+f(q.merkez[0])+' '+f(q.merkez[1])+')">';
 if(q.marker){
  const r=fs*.62,ink='fill="'+color+'" stroke="#faf9f5" stroke-width="2" stroke-linejoin="round"';
  s+='<g transform="translate('+f(px)+' '+f(py)+')">';
  if(a.simge==='konum')s+=poly([[0,-r],[r*.7,-r*.25],[r*.55,r*.4],[0,r],[-r*.55,r*.4],[-r*.7,-r*.25]],ink)+circle(0,-r*.26,r*.25,'fill="#fff"');
  else if(a.simge==='yildiz')s+=poly(Array.from({length:10},(_,i)=>{const ang=-Math.PI/2+i*Math.PI/5,l=i%2?r*.43:r;return [Math.cos(ang)*l,Math.sin(ang)*l]}),ink);
  else if(a.simge==='bayrak')s+=line([[-r*.62,r],[-r*.62,-r]],'stroke="'+color+'" stroke-width="3"')+poly([[-r*.62,-r],[r,-r*.65],[r*.4,-r*.2],[-r*.62,r*.05]],ink);
  else s+=poly([[0,-r],[r,r*.78],[-r,r*.78]],ink)+line([[0,-r*.35],[0,r*.25]],'stroke="#fff" stroke-width="2.2" stroke-linecap="round"')+circle(0,r*.49,1.25,'fill="#fff"');
  s+='</g>';
 }
 if(selected)s+=box(q.x-q.w/2,q.y,q.w,q.ht,'fill="#fdfbf5" fill-opacity=".82" rx="3" stroke="#355c78" stroke-width="1.8" stroke-dasharray="4 2"');
 s+='<text text-anchor="middle" font-family="Georgia,serif" font-size="'+fs+'" font-weight="'+(a.tur==='yol'?'normal':'bold')+'"'+(a.tur==='su'||a.tur==='yukselti'?' font-style="italic"':'')+' stroke="'+(selected?'#fdfbf5':stroke)+'" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke" fill="'+color+'">'+q.rows.map((r,i)=>'<tspan x="'+f(q.x)+'" y="'+f(q.y+fs+2+i*fs*1.2)+'">'+esc(r)+'</tspan>').join('')+'</text>'+(aci?'</g>':'')+'</g>';
 return s;
}
// Düzenleyicide parçaları koru. Çizimde ortak kavşaktan itibaren tek hat kullan.
export function girisGuzergahlari(h){
 return h.girisler.map(g=>{
  const e=h.yollar.find(y=>y.id==='giris-'+g.i),pts=e.pts.slice().reverse();
  const yollar=h.disYollar.filter(y=>y.giris===g.i),kopru=h.kopruler.find(k=>k.giris===g.i);
  for(const parca of [yollar.find(y=>y.asama==='yaklasim'),kopru,kopru&&yollar.find(y=>y.asama==='devam')]){
   if(parca)pts.push(...parca.pts.slice(1));
  }
  return {...e,a:g.dugum,b:null,pts};
 });
}
// Her yolun genişliğini kapalı yüzeye dönüştür. Bütün alt yollar aynı
// sarım yönünde olduğu için SVG nonzero kuralı bunların geometrik birleşimidir.
export function yolYuzeyYolu(yollar,pay=0){
 const parcalar=[];
 const nokta=p=>p.map(f).join(',');
 function halka(p,r){
  const [x,y]=p,a=nokta([x+r,y]),b=nokta([x-r,y]),rr=f(r);
  parcalar.push('M'+a+'A'+rr+','+rr+' 0 1 1 '+b+'A'+rr+','+rr+' 0 1 1 '+a+'Z');
 }
 for(const e of yollar){
  const r=(e.genislik+pay)/2,pts=e.pts;
  if(!(r>0)||pts.length<2)continue;
  for(const [[a,b],i] of segments(pts).map((v,i)=>[v,i])){
   const d=sub(b,a),l=norm(d);if(l<.001)continue;
   const n=[-d[1]*r/l,d[0]*r/l];
   let v=[[a[0]+n[0],a[1]+n[1]],[a[0]-n[0],a[1]-n[1]],[b[0]-n[0],b[1]-n[1]],[b[0]+n[0],b[1]+n[1]]];
   function kes(hat,ic){if(!hat)return;const [p,q]=hat,u=sub(q,p),sign=Math.sign(cross(u,sub(ic,p)))||1,side=x=>sign*cross(u,sub(x,p)),out=[];
    for(let j=0;j<v.length;j++){const x=v[j],y=v[(j+1)%v.length],sx=side(x),sy=side(y);if(sx>=-1e-8)out.push(x);if((sx<0)!==(sy<0))out.push(mix(x,y,sx/(sx-sy)));}v=out;
   }
   if(i===0)kes(e.bagliUclar?.[0],b);if(i===pts.length-2)kes(e.bagliUclar?.[1],a);
   if(v.length>=3)parcalar.push('M'+v.map(nokta).join('L')+'Z');
  }
  // Köşelerde boşluk bırakma, terminal giriş/bina uçlarını şişirme.
  for(let i=0;i<pts.length;i++)if((i>0&&i<pts.length-1)||e.yuvarlak&&!(i===0&&e.bagliUclar?.[0])&&!(i===pts.length-1&&e.bagliUclar?.[1]))halka(pts[i],r);
 }
 return parcalar.join('');
}
function yolAgiSVG(h){
 const yollar=[],refs=[];
 function ekle(e,attr,yuvarlak=false){
  yollar.push({...e,yuvarlak});
  refs.push(line(e.pts,attr+' stroke="none" pointer-events="none"'));
 }
 for(const p of h.tarimYollari??[])ekle({...p,genislik:2.5},'data-tarim-yolu="'+esc(p.id)+'"');
 for(const e of h.baglantilar)ekle(e,'data-bina-yolu="'+esc(e.bina)+'"');
 for(const e of h.yollar)if(!e.giris)ekle(e,'data-yol-tur="'+e.tur+'"',true);
 for(const e of girisGuzergahlari(h))ekle(e,'data-yol-tur="ana" data-dis-yol="true" data-giris-yolu="'+esc(e.id)+'"');
 // İki birleşik dolgu: genişletilmiş dış sınır ve tek renkli yol yüzeyi.
 // Kavşak içinde ayrı bir kontur, uç çizgisi veya renk farkı yoktur.
 const dis=yolYuzeyYolu(yollar,1.05),ic=yolYuzeyYolu(yollar);
 return '<g data-yol-agi="true" pointer-events="none"><path data-yol-kenari="true" d="'+dis+'" fill="#bfb39d" fill-rule="nonzero"/><path data-yol-yuzeyi="true" d="'+ic+'" fill="#f5f0e4" fill-rule="nonzero"/>'+refs.join('')+'</g>';
}
// Yalnız SVG görünümü: iklim, arazi ve nüfus renkleri. Geometri/yerleşim tohumu değişmez.
export const iklimZeminRenkleri=Object.freeze({
 ekvatoral:'#78985f',savan:'#c2b77d',muson:'#91ad79',col:'#dfc49a',bozkir:'#beb58c',
 akdeniz:'#c2ca96','nemli-subtropikal':'#a2bc83',okyanusal:'#a9bf9b',karasal:'#b7c39b',
 subarktik:'#b1bdb2',tundra:'#c5c4b4',kutup:'#e8eff0',dag:'#b8b4a9'
});
const araziZeminRenkleri=Object.freeze({
 orman:['#72916b',.23],ova:['#a9bf9b',0],vadi:['#92b083',.16],
 col:['#e2c59a',.3],bozkir:['#c9bd8e',.23],savan:['#c9b97c',.22],
 tepe:['#b9ae8b',.14],dag:['#b4b1a9',.28],bataklik:['#91a38a',.26],
 'deniz-kiyisi':['#ddd1ad',.16],ada:['#c8d1a6',.1],plato:['#bfb39d',.18],
 kanyon:['#d1b08b',.23],'akarsu-kiyisi':['#a7c39f',.12],
 'gol-kiyisi':['#a9c2a2',.12],vaha:['#a6b982',.24],
 'volkanik-arazi':['#9e9790',.28],yeralti:['#9e9b94',.35]
});
const klasikZeminPaleti=Object.freeze({zemin:'#faf9f5',yerlesim:'#e7e4dc',meydan:'#f1eee7',kenar:'#c8c3b9',yukseltiAna:'#a49478',yukselti:'#b9ab91'});
function renkKaristir(a,b,t){
 const kanal=(c,i)=>parseInt(c.slice(i,i+2),16);
 return '#'+[1,3,5].map(i=>Math.round(kanal(a,i)*(1-t)+kanal(b,i)*t).toString(16).padStart(2,'0')).join('');
}
export function haritaZeminPaleti(h,renkli=true,ozel=null){
 if(!renkli)return {...klasikZeminPaleti};
 const iklim=h.kirsalAyar?.iklim;
 const legacy={iliman:'okyanusal',soguk:'subarktik',kurak:'bozkir'};
 const key=Object.hasOwn(iklimZeminRenkleri,iklim)?iklim:(Object.hasOwn(legacy,iklim)?legacy[iklim]:'okyanusal');
 const baz=iklimZeminRenkleri[key],araziler=[...new Set(h.kirsalAyar?.araziler??h.terrain?.araziler??[])].sort();
 let zemin=baz;
 if(araziler.length===1&&araziler[0]==='yeralti')zemin='#a9a59d';
 else{
  // Birden çok arazi renk etkisini eşit biçimde birleştir; seçilme sırası sonucu değiştirmez.
  const tonlar=araziler.filter(a=>Object.hasOwn(araziZeminRenkleri,a)).map(a=>{
   const [renk,agirlik]=araziZeminRenkleri[a];
   // Kutup ve tundrada yeşil arazi seçilse bile kar/soğuk karakteri korunur.
   const soguk=key==='kutup'?.18:key==='tundra'?.45:1;
   return renkKaristir(baz,renk,agirlik*soguk);
  });
  if(tonlar.length)zemin='#'+[1,3,5].map(i=>Math.round(tonlar.reduce((sum,c)=>sum+parseInt(c.slice(i,i+2),16),0)/tonlar.length).toString(16).padStart(2,'0')).join('');
 }
 const n=Number(h.savunmaAyar?.nufus)||0;
 const tas=n>=5001,malzeme=tas?'#dedbd3':n>=901?'#e2d5bb':'#e0d2b1';
 let yerlesim=renkKaristir(zemin,malzeme,tas?.86:n>=901?.73:.59);
 let meydan=renkKaristir(yerlesim,tas?'#efede6':'#eee2c9',.58);
 const renk=(k,varsayilan)=>typeof ozel?.[k]==='string'&&/^#[0-9a-f]{6}$/i.test(ozel[k])?ozel[k].toLowerCase():varsayilan;
 zemin=renk('zemin',zemin);yerlesim=renk('yerlesim',yerlesim);meydan=renk('meydan',meydan);
 return {zemin,yerlesim,meydan,kenar:renkKaristir(yerlesim,'#817966',.32),yukseltiAna:renkKaristir(zemin,'#645d4f',.65),yukselti:renkKaristir(zemin,'#716b59',.4)};
}
export function haritaSVG(h,{secili=null,etiketler=true,mekanIsimleri=false,vurguluIds=null,bolgeler=true,seciliBolge=null,seciliKapi=null,seciliYol=null,yolKavsaklari=false,seciliSavunma=null,seciliBitki=null,seciliTarim=null,seciliSu=null,seciliSuKose=null,araziOnizleme=null,ozelEtiketler=true,seciliEtiket=null,etiketOnizleme=null,etiketDisari=false,gizliTaslak=null,iklimRenkleri=true,renkler=null}={}){
 // Konum seçimi öncesinde taslak yapıyı ve ona ait yolları çizme; hesaplama modeli değişmez.
 if(gizliTaslak)h={...h,binalar:h.binalar.map(b=>b.id===gizliTaslak?{...b,gizli:true}:b),baglantilar:h.baglantilar.filter(e=>e.bina!==gizliTaslak),iskeleler:(h.iskeleler??[]).filter(e=>e.bina!==gizliTaslak)};
 const vurgulu=vurguluIds===null?null:new Set(vurguluIds);const gorunur=b=>!vurgulu||vurgulu.has(b.id)||secili===b.id;
 const {W,H,outer}=h,ada=h.suAlanlari.find(f=>f.kara);
 const reliefMask='<mask id="karaYukselti" maskUnits="userSpaceOnUse" x="0" y="0" width="'+W+'" height="'+H+'">'+box(0,0,W,H,'fill="'+(ada?'black':'white')+'"')+(ada?poly(ada.pts,'fill="white"'):'')+h.suAlanlari.filter(f=>!f.kara).map(f=>poly(f.pts,'fill="black"')).join('')+h.bloklar.filter(b=>b.plaza&&h.binalar.length).map(b=>poly(b.plot,'fill="black"')).join('')+'</mask>';
 const waterClips=h.suAlanlari.filter(f=>!f.kara).map(f=>'<clipPath id="su-'+esc(f.id)+'">'+poly(f.pts)+'</clipPath>').join('');
 const palet=haritaZeminPaleti(h,iklimRenkleri,renkler),bg=palet.zemin,block=palet.yerlesim;let s='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+esc(h.ad)+' yerleşim haritası"><defs><pattern id="pazarTarama" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#a6a299" stroke-width=".65"/></pattern><pattern id="suTarama" width="14" height="10" patternUnits="userSpaceOnUse"><path d="M2 4h6" stroke="#8aafb5" stroke-width=".55"/></pattern>'+reliefMask+waterClips+'</defs>';
 s+=box(0,0,W,H,'fill="'+bg+'"'+(iklimRenkleri?' data-harita-zemin="true"':''));
 for(const f of h.suAlanlari){
  const fill=suLejant[f.tur]?.[0]??'#b9d2d5',stroke=f.tur==='bataklik'?'#8e9b7c':'#638d95';
  if(f.kara){s+=box(0,0,W,H,'fill="'+fill+'"')+box(0,0,W,H,'fill="url(#suTarama)"')+poly(f.pts,'data-su-id="'+esc(f.id)+'" fill="'+bg+'" stroke="'+stroke+'" stroke-width="1.6" stroke-linejoin="round"')}
  else{s+=poly(f.pts,'data-su-id="'+esc(f.id)+'" data-su-turu="'+f.tur+'" fill="'+fill+'" stroke="none"')+poly(f.pts,'fill="url(#suTarama)"');for(const edge of f.kiyilar??[[...f.pts,f.pts[0]]]){if(['deniz','gol','golet'].includes(f.tur))s+='<g clip-path="url(#su-'+esc(f.id)+')">'+line(edge,'stroke="#c1dce0" stroke-width="25" stroke-linejoin="round" opacity=".86"')+line(edge,'stroke="#e2edef" stroke-width="3" stroke-linejoin="round"')+'</g>';s+=line(edge,'stroke="'+stroke+'" stroke-width="1.5" stroke-linejoin="round"')}}
 }

 if(h.binalar.length){
  s+=poly(outer,'fill="'+block+'" stroke="none"'+(iklimRenkleri?' data-yerlesim-zemin="true"':''));
  // Streets are the actual space between independently inset Voronoi blocks.
  for(const b of h.bloklar){
   const d=bolgeler?h.bolgeler?.find(d=>d.bloklar.includes(b.id)):null;
   s+=poly(b.plot,'fill="'+(b.plaza?palet.meydan:d?.renk??block)+'" stroke="'+(d?.id===seciliBolge?'#536b85':palet.kenar)+'" stroke-width="'+(d?.id===seciliBolge?'2.2':'.45')+'" stroke-linejoin="round"'+(d?' data-bolge="'+d.id+'"':'')+(b.plaza&&iklimRenkleri?' data-meydan-zemin="true"':''));

   if(b.plaza){s+=circle(b.centroid[0],b.centroid[1],6.2,'fill="#d6d2c9" stroke="#77736c" stroke-width=".85"')+circle(b.centroid[0],b.centroid[1],3.5,'fill="#f7f5ef" stroke="#99948a" stroke-width=".65"')}
  }
 }
 for(const a of h.tarimAlanlari??[])s+=tarimSVG(a,a.id===seciliTarim);
 if(h.yukseltiler.length){
  s+='<g data-yukselti="true" mask="url(#karaYukselti)" pointer-events="none">';
  for(const e of h.yukseltiler)s+=line(e.pts,'data-yukselti-cizgisi="true" stroke="'+(e.ana?palet.yukseltiAna:palet.yukselti)+'" stroke-width="'+(h.araziAlanlari?.length?(e.ana?'1.7':'1.15'):(e.ana?'1.35':'.9'))+'" stroke-opacity="'+(h.araziAlanlari?.length?(e.ana?'.84':'.78'):(e.ana?'.74':'.65'))+'" stroke-linejoin="round" stroke-linecap="round"');
  s+='</g>';
 }
 for(const t of h.bitkiler??[])s+='<g data-bitki="'+t.tur+'" data-bitki-id="'+esc(t.id)+'" pointer-events="none"><title>'+esc(bitkiTurleri[t.tur]??'Bitki')+'</title>'+bitkiSVG(t)+(t.id===seciliBitki?circle(t.p[0],t.p[1],t.r+2,'fill="none" stroke="#355c78" stroke-width="1.7"'):'')+'</g>';
 if(h.binalar.length||h.yollar.some(e=>e.cizgi)){
  s+=yolAgiSVG(h);
  for(const k of h.iskeleler??[]){
   s+='<g data-iskele="'+esc(k.bina)+'"><title>İskele</title>'+line(k.pts,'stroke="#645542" stroke-width="'+f(k.genislik+2.5)+'" stroke-linecap="butt"')+line(k.pts,'stroke="#c6a87f" stroke-width="'+f(k.genislik)+'" stroke-linecap="butt"')+'</g>';
  }
  for(const k of h.kopruler){
   const [a,b]=k.pts,d=sub(b,a),len=norm(d),n=[-d[1]/len,d[0]/len],w=k.genislik;
   s+='<g data-kopru="'+esc(k.id)+'"><title>Köprü</title>'+line(k.pts,'stroke="#695c4c" stroke-width="'+f(w+4)+'" stroke-linecap="butt"')+line(k.pts,'stroke="#cfb58c" stroke-width="'+f(w)+'" stroke-linecap="butt"');
   for(const p of [a,b])s+=line([[p[0]+n[0]*(w/2+2),p[1]+n[1]*(w/2+2)],[p[0]-n[0]*(w/2+2),p[1]-n[1]*(w/2+2)]],'stroke="#695c4c" stroke-width="1.6"');
   s+='</g>';
  }
  if(seciliYol){const e=h.yollar.find(e=>e.id===seciliYol);if(e)s+=line(e.pts,'data-secili-yol="true" stroke="#355c78" stroke-width="'+f(Math.max(3,e.genislik*.62))+'" stroke-linecap="round" stroke-linejoin="round"');}
  if(yolKavsaklari)for(const n of h.dugumler)s+=circle(n.pts[0],n.pts[1],2.5,'fill="#355c78" stroke="#fff" stroke-width=".8"');
  if(h.sur){
   const style=surTurleri[h.sur.tur];
   s+='<g data-sur-turu="'+h.sur.tur+'"><title>'+esc(style.ad)+'</title>';
   for(const wall of h.sur.duvarlar){s+=line(wall.pts,'data-sur-duvari="true" stroke="'+(seciliSavunma==='sur-hatti'?'#355c78':style.renk)+'" stroke-width="'+style.genislik+'" stroke-linecap="butt"')+line(wall.pts,'stroke="'+style.dolgu+'" stroke-width="'+f(style.genislik*.43)+'" stroke-linecap="butt"')}
   for(const g of h.sur.kapilar){const [x,y]=g.p,[a,b]=g.pts;const v=sub(b,a),len=norm(v),n=[-v[1]/len,v[0]/len];s+='<g data-sur-kapisi="'+g.id+'"><title>'+esc(g.ad)+'</title>'+((g.id===seciliKapi||g.id===seciliSavunma)?circle(x,y,8,'fill="none" stroke="#355c78" stroke-width="2"'):'')+line([[x-n[0]*3,y-n[1]*3],[x+n[0]*3,y+n[1]*3]],'stroke="#a28f71" stroke-width="1.35"')+'</g>'}
   for(const t of h.sur.kuleler){const [x,y]=t.p,r=t.r,attr='fill="'+style.dolgu+'" stroke="'+style.renk+'" stroke-width="1.5"';s+='<g data-sur-kulesi="'+esc(t.id)+'"><title>'+(t.kapı?'Kapı kulesi':'Sur kulesi')+'</title>'+(h.sur.tur==='ahsap'?box(x-r,y-r,2*r,2*r,attr):circle(x,y,r,attr)+circle(x,y,r*.55,'fill="#e6e1d6" stroke="'+style.renk+'" stroke-width=".8"'))+(t.id===seciliSavunma?circle(x,y,r+3,'fill="none" stroke="#355c78" stroke-width="2"'):'')+'</g>'}
   s+='</g>';
  }
  for(const b of h.binalar)if(!b.gizli){const aktif=gorunur(b);s+=(aktif?'':'<g opacity="0.22" data-katman-soluk="true">')+binaSVG(b,secili,aktif&&etiketler&&!mekanIsimleri,h.mimariTuru,h.terrain)+(aktif?'':'</g>');}
 }
 for(const e of h.onarilacakYollar??[])s+='<g data-onarilacak-yol="'+esc(e.id)+'" pointer-events="none"><title>Bağlantısı doğrulanamayan kayıtlı yol</title>'+line(e.pts,'stroke="'+(seciliYol===e.id?'#355c78':'#a46232')+'" stroke-width="'+f(Math.max(2,e.genislik??4))+'" stroke-dasharray="7 4" stroke-linecap="round"')+'</g>';
 if(bolgeler&&h.bolgeler?.length){
  for(const d of h.bolgeler){const [x,y]=d.merkez,fs=12;s+='<g pointer-events="none" data-bolge-etiketi="'+d.id+'"><text x="'+f(x)+'" y="'+f(y)+'" text-anchor="middle" dominant-baseline="central" font-family="Georgia,serif" font-size="'+fs+'" font-weight="bold" stroke="#faf9f5" stroke-width="3" stroke-linejoin="round" paint-order="stroke" fill="#454440">'+esc(d.ad)+'</text></g>'}
 }
 if(mekanIsimleri)for(const b of h.binalar)if(b.tip==='yer'&&!b.gizli&&gorunur(b))s+=mekanIsmiSVG(b);
 if(ozelEtiketler){
  for(const a of h.haritaEtiketleri??[])if(!etiketDisari||a.disari)s+=haritaEtiketSVG(h,a,a.id===seciliEtiket);
 }
 if(etiketOnizleme&&etiketOnizleme.every(Number.isFinite)){
  const [x,y]=etiketOnizleme;s+='<g data-etiket-onizleme="true" pointer-events="none">'+circle(x,y,8,'fill="#fff" fill-opacity=".55" stroke="#355c78" stroke-dasharray="3 2" stroke-width="2"')+line([[x-12,y],[x+12,y]],'stroke="#355c78" stroke-width="1.4"')+line([[x,y-12],[x,y+12]],'stroke="#355c78" stroke-width="1.4"')+'</g>';
 }
 if(araziOnizleme){
  const d=araziOnizleme;
  if([d.x,d.y,d.rx,d.ry].every(Number.isFinite)&&d.rx>0&&d.ry>0){
   const color=d.tur==='vadi'?'#487e9b':d.tur==='duz'?'#4d8273':'#9c6842';
   s+='<g data-arazi-onizleme="true" pointer-events="none"><ellipse cx="'+f(d.x)+'" cy="'+f(d.y)+'" rx="'+f(d.rx)+'" ry="'+f(d.ry)+'" fill="'+color+'" fill-opacity=".09" stroke="'+color+'" stroke-width="2" stroke-dasharray="7 4"/>'+circle(d.x,d.y,5,'fill="#fff" stroke="'+color+'" stroke-width="2"')+line([[d.x-10,d.y],[d.x+10,d.y]],'stroke="'+color+'" stroke-width="1.5"')+line([[d.x,d.y-10],[d.x,d.y+10]],'stroke="'+color+'" stroke-width="1.5"')+'</g>';
  }
 }
 if(seciliSu){const water=h.suAlanlari.find(v=>v.id===seciliSu);if(water){const edges=['kiyi','nehir'].includes(suBicimi(water))?water.kiyilar:[[...water.pts,water.pts[0]]];s+='<g data-su-secili="'+esc(water.id)+'" pointer-events="none">'+edges.map(e=>line(e,'stroke="#355c78" stroke-width="2.5" stroke-linejoin="round"')).join('')+suTutamaclari(water,seciliSuKose).map(i=>circle(...water.pts[i],i===seciliSuKose?4.2:2.8,'fill="'+(i===seciliSuKose?'#355c78':'#fff')+'" stroke="#355c78" stroke-width="1.3" data-su-kose="'+i+'"')).join('')+'</g>';}}
 s+='<g transform="translate(29 32)" fill="#393936"><path d="M0 -13L-4 5L0 2L4 5Z"/><text y="-17" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="700">K</text></g></svg>';return s;
}
