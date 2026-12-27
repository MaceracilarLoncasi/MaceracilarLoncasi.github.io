// Eski kasaba/şehir kimlikleri, önceden kaydedilen yerleşimler için korunur.
export const metropolUretimSiniri = 100000;
export const turler = {
  mezra: { ad: 'Mezra', nufus: 50, min: 20, max: 80, odk: 'Kırsal', dukkan: 'Köy' },
  'kucuk-koy': { ad: 'Küçük Köy', nufus: 240, min: 81, max: 400, odk: 'Köy', dukkan: 'Köy' },
  koy: { ad: 'Köy', nufus: 650, min: 401, max: 900, odk: 'Köy', dukkan: 'Köy' },
  'kucuk-kasaba': { ad: 'Küçük Kasaba', nufus: 1450, min: 901, max: 2000, odk: 'Kasaba', dukkan: 'Küçük Kasaba' },
  'buyuk-kasaba': { ad: 'Büyük Kasaba', nufus: 3500, min: 2001, max: 5000, odk: 'Kasaba', dukkan: 'Büyük Kasaba' },
  'kucuk-sehir': { ad: 'Küçük Şehir', nufus: 8500, min: 5001, max: 12000, odk: 'Şehir', dukkan: 'Küçük Şehir' },
  'buyuk-sehir': { ad: 'Büyük Şehir', nufus: 18500, min: 12001, max: 25000, odk: 'Şehir', dukkan: 'Büyük Şehir' },
  metropol: { ad: 'Metropol', nufus: 50000, min: 25001, max: metropolUretimSiniri, odk: 'Metropol', dukkan: 'Büyük Şehir' },
  kasaba: { ad: 'Kasaba', nufus: 1800, odk: 'Kasaba' },
  sehir: { ad: 'Şehir', nufus: 8000, odk: 'Şehir' }
};
export function nufusGecerli(tur,nufus){
 const t=turler[tur];return !!t&&Number.isSafeInteger(nufus)&&nufus>=t.min&&nufus<=t.max;
}
// SRB türleri ve ODK üreticisinin yaş sınırları.
export const sakinTurleri=[
 ['asimar','Asimar',160,'#ae8540'],['bucukluk','Buçukluk',150,'#8e9a52'],
 ['cuce','Cüce',350,'#a26345'],['ejderdogan','Ejderdoğan',80,'#ac4c56'],
 ['elf','Elf',750,'#548769'],['gnom','Gnom',425,'#8b70a4'],
 ['golyat','Golyat',80,'#697b8a'],['insan','İnsan',80,'#356e91'],
 ['ork','Ork',80,'#547a41'],['tifling','Tifling',80,'#a05f88']
].map(([id,ad,max,renk])=>({id,ad,max,renk}));
export const varsayilanTurDagilimi=()=>Object.fromEntries(sakinTurleri.map(t=>[t.id,t.id==='insan'?100:0]));
// En büyük kalan yöntemi: toplam her zaman tam olarak hedefe eşittir.
function paylastir(toplam,agirliklar){
 const sum=agirliklar.reduce((a,b)=>a+b,0);
 if(!sum)return paylastir(toplam,agirliklar.map(()=>1));
 const pay=agirliklar.map((w,i)=>({i,n:Math.floor(toplam*w/sum),kalan:toplam*w%sum}));
 const eksik=toplam-pay.reduce((a,b)=>a+b.n,0);
 [...pay].sort((a,b)=>b.kalan-a.kalan||a.i-b.i).slice(0,eksik).forEach(x=>x.n++);
 return pay.map(x=>x.n);
}
export function turSayilari(n,oranlar){
 const rs=sakinTurleri.map(t=>oranlar?.[t.id]??0);
 if(!Number.isSafeInteger(n)||n<0||rs.some(x=>!Number.isInteger(x)||x<0||x>100)||rs.reduce((a,b)=>a+b,0)!==100)throw new Error('Tür dağılımı toplamı %100 olmalı.');
 const pay=paylastir(n,rs);
 return Object.fromEntries(sakinTurleri.map((t,i)=>[t.id,pay[i]]));
}
export function turOraniDegistir(oranlar,id,deger){
 const kalan=sakinTurleri.filter(t=>t.id!==id);
 if(kalan.length===sakinTurleri.length)throw new Error('Bilinmeyen tür.');
 const n=Math.max(0,Math.min(100,Math.round(Number(deger)||0)));
 const pay=paylastir(100-n,kalan.map(t=>oranlar[t.id]??0));
 return {...Object.fromEntries(kalan.map((t,i)=>[t.id,pay[i]])),[id]:n};
}
export function gercekTurSayilari(kisiler){
 const rs=Object.fromEntries(sakinTurleri.map(t=>[t.id,0]));
 for(const k of kisiler)rs[k.turId??'insan']++;
 return rs;
}
export const iklimTurleri = {
  "ekvatoral": {ad:"Ekvatoral",tanitim:"Yıl boyunca sıcak ve yağışlı iklim, nemli ormanların ve sürekli büyüme mevsiminin oluşmasını destekler.",ornek:"Singapur (Singapur), Kuching (Malezya)"},
  "savan": {ad:"Savan",tanitim:"Sıcak geçen yılda yağışlı ve kurak mevsimler birbirini izler.",ornek:"Bangkok (Tayland), Kinşasa (Kongo Demokratik Cumhuriyeti)"},
  "muson": {ad:"Muson",tanitim:"Mevsimsel rüzgârların getirdiği yoğun yağışlar su kaynaklarını ve hasat zamanını etkiler.",ornek:"Mangaluru (Hindistan), Yangon (Myanmar)"},
  "col": {ad:"Çöl",tanitim:"Yağış azdır; su kaynakları ve gölgelik özellikle değerlidir.",ornek:"Kahire (Mısır), Dubai (Birleşik Arap Emirlikleri)"},
  "bozkir": {ad:"Bozkır",tanitim:"Yarı kurak koşullarda otlaklar, tahıl tarımı ve hayvancılık önem kazanır.",ornek:"Konya (Türkiye), Garissa (Kenya)"},
  "akdeniz": {ad:"Akdeniz",tanitim:"Yazlar sıcak ve kurak, kışlar ılıman ve yağışlıdır.",ornek:"Antalya (Türkiye), Atina (Yunanistan)"},
  "nemli-subtropikal": {ad:"Nemli Subtropikal",tanitim:"Yazlar sıcak ve nemli, kışlar görece ılımandır.",ornek:"Buenos Aires (Arjantin), Şanghay (Çin)"},
  "okyanusal": {ad:"Okyanusal",tanitim:"Yıl boyunca yağış görülür ve mevsimler arasındaki sıcaklık farkı genellikle azdır.",ornek:"Londra (Birleşik Krallık), Paris (Fransa)"},
  "karasal": {ad:"Karasal",tanitim:"Yaz ve kış sıcaklıkları belirgin biçimde farklıdır; kışlık erzak hazırlığı önemlidir.",ornek:"Moskova (Rusya), Sapporo (Japonya)"},
  "subarktik": {ad:"Subarktik",tanitim:"Kışlar uzun ve soğuk, yazlar kısa ve serindir.",ornek:"Yakutsk (Rusya), Yellowknife (Kanada)"},
  "tundra": {ad:"Tundra",tanitim:"Kısa ve serin yazlar ile uzun, sert kışlar yaşanır.",ornek:"Utqiaġvik (ABD), Longyearbyen (Norveç)"},
  "kutup": {ad:"Kutup",tanitim:"Yılın büyük bölümünde dondurucu soğuklar görülür.",ornek:"Grönland’ın iç kesimleri (Danimarka Krallığı), Antarktika’nın iç kesimleri"},
  "dag": {ad:"Dağ",tanitim:"Yükseltiye bağlı olarak sıcaklık ve yağış kısa mesafelerde bile değişebilir.",ornek:"Cusco (Peru), La Paz (Bolivya)"}
};
export const araziTurleri = {
  "orman": "Orman",
  "ova": "Ova",
  "vadi": "Vadi",
  "col": "Çöl",
  "bozkir": "Bozkır",
  "savan": "Savan",
  "tepe": "Tepe",
  "dag": "Dağ",
  "bataklik": "Bataklık",
  "deniz-kiyisi": "Deniz Kıyısı",
  "ada": "Ada",
  "plato": "Plato",
  "kanyon": "Kanyon",
  "akarsu-kiyisi": "Akarsu Kıyısı",
  "gol-kiyisi": "Göl Kıyısı",
  "vaha": "Vaha",
  "volkanik-arazi": "Volkanik Arazi",
  "yeralti": "Yeraltı"
};
// İklim, yer şekillerini kesin olarak belirlemez. Bunlar yerleşim için
// biyom ve su kaynaklarından esinlenen, değiştirilebilir başlangıç önerileridir.
const iklimAraziOnerileri={
 ekvatoral:['orman','akarsu-kiyisi'],
 savan:['savan','ova'],
 muson:['ova','akarsu-kiyisi'],
 col:['col','vaha'],
 bozkir:['bozkir','ova'],
 akdeniz:['tepe','ova'],
 'nemli-subtropikal':['orman','ova'],
 okyanusal:['ova','akarsu-kiyisi'],
 karasal:['ova','orman'],
 subarktik:['orman'],
 tundra:['ova','plato'],
 kutup:['ova'],
 dag:['dag','vadi']
};
export function araziOnerileri(iklim){
 return Object.hasOwn(iklimAraziOnerileri,iklim)?[...iklimAraziOnerileri[iklim]]:[];
}
// Fantastik yerleşimler için öneri ağırlıkları; hiçbir faaliyet yasaklanmaz.
export const gecimKaynaklari={tarim:'Tarım',hayvancilik:'Hayvancılık',balikcilik:'Balıkçılık',ormancilik:'Ormancılık',madencilik:'Madencilik',zanaat:'Zanaatkârlık',ticaret:'Ticaret',denizcilik:'Denizcilik',turizm:'Turizm',buyu:'Büyülü Hizmetler'};
export const ticaretYogunluklari={dusuk:'Düşük',orta:'Orta',yuksek:'Yüksek'};
const iklimGecim={
 ekvatoral:{tarim:1,ormancilik:1},savan:{tarim:1,hayvancilik:1},muson:{tarim:1,balikcilik:1},col:{tarim:-2,ormancilik:-3,hayvancilik:0,ticaret:1},bozkir:{tarim:-1,hayvancilik:2,ormancilik:-2},akdeniz:{tarim:1,hayvancilik:1},'nemli-subtropikal':{tarim:1,ormancilik:1},okyanusal:{tarim:1,hayvancilik:1},karasal:{tarim:0,hayvancilik:1},subarktik:{tarim:-2,ormancilik:1},tundra:{tarim:-4,ormancilik:-4,hayvancilik:1},kutup:{tarim:-5,ormancilik:-5,hayvancilik:-2},dag:{tarim:-1,madencilik:1,hayvancilik:1}
};
const araziGecim={
 orman:{ormancilik:4,tarim:1},ova:{tarim:4,hayvancilik:3},vadi:{tarim:4,hayvancilik:2},col:{ticaret:4,hayvancilik:2,madencilik:2},bozkir:{hayvancilik:4,tarim:2},savan:{hayvancilik:4,tarim:3},tepe:{hayvancilik:3,tarim:3},dag:{madencilik:4,hayvancilik:3},bataklik:{balikcilik:3,tarim:1},'deniz-kiyisi':{balikcilik:4,denizcilik:4,ticaret:3},ada:{balikcilik:4,denizcilik:4,ticaret:3},plato:{hayvancilik:4,tarim:2,madencilik:2},kanyon:{madencilik:3,hayvancilik:1},'akarsu-kiyisi':{balikcilik:3,tarim:3,ticaret:2},'gol-kiyisi':{balikcilik:4,tarim:2},vaha:{tarim:5,ticaret:4,hayvancilik:2},'volkanik-arazi':{madencilik:4,tarim:3},yeralti:{madencilik:4,zanaat:3,tarim:0}
};
export function gecimOnerileri(iklim,araziler){
 if(!Object.hasOwn(iklimGecim,iklim)||!Array.isArray(araziler))return [];
 return Object.keys(gecimKaynaklari).filter(k=>{
  // En elverişli seçili arazi esas alınır; arazi sayısının artması puanı şişirmez.
  const taban=Math.max(0,...araziler.map(a=>araziGecim[a]?.[k]??0));
  return taban>0&&taban+(iklimGecim[iklim][k]??0)>=3;
 });
}
export function gecimSecimleri(iklim,araziler,elle={}){
 const onerilen=new Set(gecimOnerileri(iklim,araziler));
 return Object.keys(gecimKaynaklari).filter(k=>Object.hasOwn(elle,k)?elle[k]===true:onerilen.has(k));
}
export function ekonomiAyarlari(kaynaklar,yogunluk){
 if(!Array.isArray(kaynaklar)||kaynaklar.some(k=>!Object.hasOwn(gecimKaynaklari,k))||new Set(kaynaklar).size!==kaynaklar.length||!Object.hasOwn(ticaretYogunluklari,yogunluk))throw new Error('Geçersiz ekonomi seçimi.');
 return {gecimKaynaklari:[...kaynaklar],ticaretYogunlugu:yogunluk,tarim:kaynaklar.includes('tarim')};
}
// Ekonomi v1: bu katalog yerel üretim çeşitliliği içindir, gerçek tarım verimi
// veya bir jeoloji haritası değildir. Başlıca seçenekler daha yüksek ağırlıktadır.
const uretimHavuzu=(metin,agirlik=1)=>metin.split(';').filter(Boolean).map(ad=>({ad,agirlik}));
const uretimDengeli=(ana,ek='')=>[...uretimHavuzu(ana,4),...uretimHavuzu(ek,1)];
const tarimUrunleri={
 ekvatoral:uretimDengeli('Muz;Manyok;Yam;Kakao;Yer elması;Taro','Hindistan cevizi;Papaya;Ananas;Şeker kamışı;Karabiber;Zencefil;Vanilya;Ekmek ağacı meyvesi'),
 savan:uretimDengeli('Darı;Sorgum;Börülce;Yer fıstığı;Susam','Pamuk;Mısır;Bamya;Tatlı patates;Karpuz;Fasulye;Demirhindi;Kabak'),
 muson:uretimDengeli('Pirinç;Şeker kamışı;Çay;Mercimek;Taro;Mung fasulyesi','Zerdeçal;Zencefil;Kakule;Muz;Patlıcan;Hindistan cevizi;Pamuk;Biber;Susam'),
 col:uretimDengeli('Hurma;Arpa;Soğan;Kavun','İncir;Nar;Nohut;Kimyon;Susam;Sarımsak;Kişniş'),
 bozkir:uretimDengeli('Buğday;Arpa;Darı;Nohut;Mercimek','Çavdar;Yulaf;Keten;Soğan;Sarımsak;Kimyon;Fasulye;Bezelye'),
 akdeniz:uretimDengeli('Zeytin;Üzüm;İncir;Buğday;Arpa','Nar;Badem;Keçiboynuzu;Nohut;Mercimek;Susam;Kekik;Lavanta;Limon;Portakal;Enginar;Sarımsak'),
 'nemli-subtropikal':uretimDengeli('Pirinç;Çay;Mısır;Soya fasulyesi;Tatlı patates','Şeker kamışı;Pamuk;Dut;Trabzon hurması;Narenciye;Yer fıstığı;Kabak;Zencefil;Bambu filizi'),
 okyanusal:uretimDengeli('Yulaf;Arpa;Buğday;Patates;Elma','Şalgam;Pırasa;Lahana;Bezelye;Havuç;Keten;Frenk üzümü;Armut;Bakla;Çavdar'),
 karasal:uretimDengeli('Buğday;Çavdar;Arpa;Patates;Lahana','Yulaf;Karabuğday;Keten;Elma;Erik;Pancar;Havuç;Soğan;Bezelye;Kenevir;Vişne;Darı'),
 subarktik:uretimDengeli('Arpa;Çavdar;Şalgam;Patates','Yulaf;Lahana;Turp;Bezelye;Havuç;Frenk üzümü'),
 tundra:uretimDengeli('Sera yeşillikleri;Korunaklı kök sebzeleri;Kültür mantarı','Sera turpu;Sera arpası;Kapalı alanda ot yetiştiriciliği'),
 kutup:uretimDengeli('Sera yeşillikleri;Kültür mantarı;Kapalı alanda kök sebzeleri','Kapalı alanda filiz;Sera turpu;Sera otları'),
 dag:uretimDengeli('Arpa;Karabuğday;Patates;Çavdar;Fasulye','Yulaf;Bezelye;Şalgam;Elma;Erik;Mercimek;Keten;Yamaç üzümü')
};
const tarimAraziAgirlik={
 ova:['Buğday','Arpa','Mısır','Darı','Sorgum','Yulaf','Çavdar','Keten','Pamuk'],vadi:['Elma','Armut','Üzüm','Yamaç üzümü','İncir','Erik','Nar','Badem'],tepe:['Zeytin','Üzüm','Yamaç üzümü','Kekik','Lavanta','Keçiboynuzu','Badem'],dag:['Arpa','Karabuğday','Patates','Çavdar','Yamaç üzümü'],plato:['Arpa','Darı','Karabuğday','Patates','Çavdar'],'akarsu-kiyisi':['Pirinç','Şeker kamışı','Taro','Hurma','Soğan','Kabak'],'gol-kiyisi':['Pirinç','Taro','Lahana','Soğan'],bataklik:['Pirinç','Taro'],vaha:['Hurma','Nar','İncir','Kavun','Soğan'],'volkanik-arazi':['Üzüm','Zeytin','Patates','Biber'],orman:['Kakao','Vanilya','Çay','Zencefil','Kültür mantarı'],savan:['Darı','Sorgum','Börülce'],bozkir:['Buğday','Arpa','Darı','Nohut','Mercimek'],col:['Hurma','Arpa','Kimyon']
};
const hayvanUrunleri={
 sicak:uretimDengeli('Keçi sütü;Keçi eti;Tavuk yumurtası;Sığır eti','Sığır sütü;Ördek yumurtası;Manda sütü;Manda derisi;Bal;Balmumu;İpek kozası;Keçi derisi'),
 kurak:uretimDengeli('Keçi sütü;Koyun yünü;Koyun eti;Deve sütü','Deve kılı;Keçi derisi;Kurutulmuş peynir;Koyun derisi;Deve derisi;Bal;At yetiştiriciliği'),
 iliman:uretimDengeli('Sığır sütü;Koyun yünü;Tavuk yumurtası;Tereyağı;Peynir','Koyun eti;Sığır eti;Domuz eti;Keçi sütü;Sığır derisi;Kaz tüyü;Ördek yumurtası;Bal;Balmumu;At yetiştiriciliği'),
 soguk:uretimDengeli('Ren geyiği derisi;Ren geyiği eti;Koyun yünü','Kurutulmuş et;Keçi kılı;Ren geyiği sütü;Kürk;Korunaklı ahır yumurtası'),
 kutup:uretimDengeli('Korunaklı ahır yumurtası;Soğuğa uyumlu sürü eti;Soğuğa uyumlu sürü derisi','Kapalı ahır sütü;Kurutulmuş et'),
 dag:uretimDengeli('Keçi sütü;Koyun yünü;Keçi peyniri;Koyun eti','Yak yünü;Yak sütü;Keçi kılı;Koyun derisi;Dağ balı;Katır yetiştiriciliği')
};
const iklimUretimGrubu={ekvatoral:'sicak',savan:'sicak',muson:'sicak',col:'kurak',bozkir:'kurak',akdeniz:'iliman','nemli-subtropikal':'sicak',okyanusal:'iliman',karasal:'iliman',subarktik:'soguk',tundra:'soguk',kutup:'kutup',dag:'dag'};
const tatliSuUrunleri={
 sicak:uretimDengeli('Tatlı su yayın balığı;Tilapya;Sazan;Tatlı su karidesi','Tatlı su yılan balığı;Nehir kabukluları;Kerevit;Tatlı su salyangozu'),
 iliman:uretimDengeli('Sazan;Alabalık;Turna balığı;Levrek','Tatlı su yılan balığı;Kerevit;Tatlı su midyesi;Kızılkanat;Yayın balığı;Sudak'),
 soguk:uretimDengeli('Alabalık;Arktik alabalığı;Beyaz balık','Tatlı su levreği;Turna balığı;Tatlı su kabukluları')
};
const denizUrunleri={
 sicak:uretimDengeli('Orfoz;Ton balığı;Karides;Kalamar','Ahtapot;İstiridye;Deniz tarağı;Sardalya;Deniz yosunu;İnci istiridyesi;Yengeç'),
 iliman:uretimDengeli('Hamsi;Sardalya;Uskumru;Deniz levreği','Kalkan balığı;Palamut;Kalamar;Midye;İstiridye;Yengeç;Ahtapot;Deniz yosunu;Kefal'),
 soguk:uretimDengeli('Morina;Ringa balığı;Pisi balığı;Deniz alabalığı','Mezgit;Soğuk su karidesi;Deniz yosunu;Yengeç;Deniz tarağı')
};
const ormanUrunleri={
 sicak:uretimDengeli('Bambu;Tropikal sert ağaç kerestesi;Doğal lateks;Palmiye lifi','Maun kerestesi;Abanoz kerestesi;Rattan;Reçine;Tropikal şifalı bitkiler;Ağaç kabuğu boyası;Orman meyveleri'),
 kurak:uretimDengeli('Akasya odunu;Arap zamkı;Kuru dal odunu','Ağaç reçinesi;Ağaç kabuğu taneni;Dut odunu;Şifalı çalılar'),
 iliman:uretimDengeli('Meşe kerestesi;Kayın kerestesi;Çam kerestesi;Yakacak odun','Kestane kerestesi;Dişbudak kerestesi;Fındık;Yabani mantar;Meşe palamudu;Orman balı;Reçine;Mantar meşesi kabuğu;Söğüt dalları'),
 soguk:uretimDengeli('Ladin kerestesi;Çam kerestesi;Huş odunu;Reçine','Karaçam kerestesi;Huş kabuğu;Yabani yaban mersini;Yabani mantar;Kozalak;Yakacak odun'),
 kutup:uretimDengeli('Korunaklı koru odunu;Soğuğa dayanıklı ağaç reçinesi','Kapalı koru fidanı;Korunaklı mantar kültürü'),
 dag:uretimDengeli('Karaçam kerestesi;Ladin kerestesi;Köknar kerestesi;Reçine','Ardıç odunu;Yabani dağ otları;Huş odunu;Yakacak odun;Kozalak')
};
const dogalAraziHavuzu={
 orman:uretimDengeli('Yabani mantarlar;Orman meyveleri;Reçineli ağaçlar;Yabani şifalı bitkiler','Bal arısı kolonileri;Ağaç kabuğu;Yaprak çürüntüsü;Yaban hayvanları'),
 ova:uretimDengeli('Alüvyonlu toprak;Yabani otlaklar;Kil birikintileri','Yeraltı suyu;Çakıl yatakları;Yabani çiçekler;Killi toprak'),
 vadi:uretimDengeli('Yamaç kaynakları;Verimli vadi toprağı;Yabani meyve çalıları','Çakıl birikintileri;Yabani şifalı otlar;Doğal kil'),
 col:uretimDengeli('Kum yatakları;Kaya tuzu;Kumtaşı','Jips yatakları;Tuzlu göletler;Kuru çalılar;Mineralli kayaçlar'),
 bozkir:uretimDengeli('Yabani otlaklar;Yabani tahıllar;Killi toprak','Şifalı bozkır otları;Doğal tuz birikintileri;Yabani baklagiller'),
 savan:uretimDengeli('Geniş otlaklar;Yabani akasya ağaçları;Yabani tohumlar','Mevsimlik su birikintileri;Yabani meyveler;Bal arısı kolonileri'),
 tepe:uretimDengeli('Kireçtaşı;Yamaç otlakları;Taş yatakları','Yabani aromatik otlar;Kil birikintileri;Kaya kaynakları'),
 dag:uretimDengeli('Dağ kaynakları;Granit;Kayaç damarları;Yamaç otlakları','Mermer damarları;Kuvars kristalleri;Arduvaz yatakları;Yabani dağ bitkileri'),
 bataklik:uretimDengeli('Sazlıklar;Turba birikintileri;Su bitkileri','Bataklık kili;Yabani su kabukluları;Yabani su otları;Doğal lifler'),
 'deniz-kiyisi':uretimDengeli('Deniz balığı sürüleri;Deniz kabukluları;Tuzlu kıyı suları','Deniz yosunları;Deniz kabukları;Kıyı kumu;Kıyı kayalıkları'),
 ada:uretimDengeli('Deniz balığı sürüleri;Deniz kabukluları;Kıyı kayalıkları','Tuzlu kıyı suları;Deniz yosunları;Kıyı kumu;Yağmur suyu havzaları'),
 plato:uretimDengeli('Taş yatakları;Yüksek ova otlakları;Killi toprak','Mineralli kayaçlar;Yamaç kaynakları;Yabani tahıllar'),
 kanyon:uretimDengeli('Kumtaşı;Kireçtaşı;Açığa çıkmış kaya damarları','Çakıl yatakları;Kaya kaynakları;Killi tortullar'),
 'akarsu-kiyisi':uretimDengeli('Tatlı su kaynağı;Nehir balıkları;Alüvyonlu toprak','Nehir kili;Sazlıklar;Çakıl yatakları;Tatlı su kabukluları'),
 'gol-kiyisi':uretimDengeli('Göl balıkları;Tatlı su kaynağı;Göl kili','Sazlıklar;Tatlı su kabukluları;Göl kıyısı kumu;Su bitkileri'),
 vaha:uretimDengeli('Doğal su kaynağı;Yeraltı suyu;Vaha bitkileri','Kum yatakları;Tuz birikintileri;Mineralli su'),
 'volkanik-arazi':uretimDengeli('Bazalt;Volkanik tüf;Obsidyen yatakları','Ponza taşı;Kükürt yatakları;Sıcak su kaynakları;Volkanik kül'),
 yeralti:uretimDengeli('Kayaç damarları;Yeraltı suyu;Mağara mineralleri','Yabani mağara mantarları;Sarkıt ve dikitler;Kuvars kristalleri;Kaya tuzu')
};
// Jeolojik oluşumları iklimden bağımsız, araziye göre ağırlıklandır.
const madenUrunleri=[
 ['Demir cevheri',4,'dag tepe plato yeralti volkanik-arazi kanyon'],['Bakır cevheri',4,'dag volkanik-arazi yeralti tepe kanyon'],['Kalay cevheri',2,'dag yeralti plato'],['Kurşun cevheri',2,'dag yeralti kanyon'],['Çinko cevheri',2,'dag yeralti kanyon'],['Gümüş cevheri',1,'dag volkanik-arazi yeralti'],['Altın cevheri',1,'dag volkanik-arazi yeralti kanyon akarsu-kiyisi'],['Kaya tuzu',4,'col vaha yeralti plato'],['Kükürt',2,'volkanik-arazi yeralti'],['Kömür',3,'dag tepe plato yeralti'],['Mermer',3,'dag tepe kanyon'],['Granit',4,'dag plato tepe'],['Kireçtaşı',4,'dag tepe kanyon yeralti'],['Kumtaşı',4,'col kanyon plato'],['Bazalt',4,'volkanik-arazi dag'],['Obsidyen',3,'volkanik-arazi'],['Ponza taşı',3,'volkanik-arazi'],['Arduvaz',3,'dag tepe kanyon'],['Jips',3,'col vaha kanyon'],['Kil',4,'ova vadi akarsu-kiyisi gol-kiyisi bataklik tepe'],['Kuvars',3,'dag yeralti plato'],['Ametist',1,'volkanik-arazi yeralti dag'],['Akik',1,'volkanik-arazi kanyon'],['Lal taşı',1,'dag yeralti'],['Turkuaz',1,'col dag'],['Yeşim taşı',1,'dag yeralti'],['Safir',1,'dag volkanik-arazi'],['Kehribar',1,'deniz-kiyisi ada'],['Demirli kum',2,'deniz-kiyisi volkanik-arazi'],['Çakmak taşı',3,'tepe kanyon plato'],['Tebeşir',3,'tepe ova kanyon'],['Çakıl',4,'akarsu-kiyisi gol-kiyisi ova'],['Kaolin',2,'tepe dag ova'],['Mika',2,'dag yeralti']
].map(([ad,agirlik,araziler])=>({ad,agirlik,araziler:araziler.split(' ')}));
const zanaatUrunleri={ortak:uretimDengeli('Çömlek;Sepet;Ahşap gereçler;Basit el aletleri;Mum;Sabun','Fener;Hasır;Çini;Cam kap;Mürekkep;Mühür;Seramik testi;Dokuma tezgâhı;Kağıt;Parşömen;Kilit;Takı;Oyun zarları;Müzik aleti;Koşum takımı'),tarim:uretimDengeli('Un;Ekmek;Kurutulmuş meyve;Bitkisel yağ','Sirke;Meyve ezmesi;Turşu;Reçel;Dokuma kumaş'),hayvancilik:uretimDengeli('Deri giysi;Yün kumaş;Peynir;Keçe','Deri çanta;Debbağlanmış deri;Yün iplik;Eyer;Tüylü yatak'),balikcilik:uretimDengeli('Tuzlanmış balık;Kurutulmuş balık;Balık ağı','Balık yağı;Olta;Kabuk süsleri'),ormancilik:uretimDengeli('Ahşap mobilya;Fıçı;Sepet;Ahşap kiriş','Odun kömürü;Ok mili;Ahşap oyma;Ahşap tabak;Reçine cilası'),madencilik:uretimDengeli('Metal el aletleri;Metal bağlantı parçaları;Yontma taş','Metal takı;Taş döşeme;Metal mutfak gereçleri;Çivi;Taş heykel;Maden işleme gereçleri')};
const buyuUrunleri=uretimDengeli('Büyülü mürekkep;Ritüel mumları;Şifalı merhem;Tılsımlar','Rün taşları;Simya özleri;Büyülü boya;Işıldayan kristaller;Koruyucu muskalar;Büyü kağıtları;Kehanet taşları;Büyülü esans;İksir malzemeleri');
const denizcilikUrunleri=uretimDengeli('Halat;Yelken bezi;Ahşap kürek;Gemi donanımı','Makara;Gemi kalafatı;Şamandıra;Çapa;Balıkçı teknesi');
const kaynakId=ad=>ad.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function havuzBirlestir(...havuzlar){
 const map=new Map();for(const h of havuzlar)for(const x of h){const k=kaynakId(x.ad),onceki=map.get(k);if(!onceki||x.agirlik>onceki.agirlik)map.set(k,x)}return [...map.values()];
}
function agirlikliKaynakSec(havuz,adet,rng){
 const kalan=havuzBirlestir(havuz),sonuc=[];while(kalan.length&&sonuc.length<adet){let zar=rng()*kalan.reduce((n,x)=>n+x.agirlik,0),i=0;while(i<kalan.length-1&&(zar-=kalan[i].agirlik)>=0)i++;sonuc.push(kalan.splice(i,1)[0].ad)}return sonuc;
}
function uretimOlcegi(nufus){return nufus<=80?1:nufus<=400?2:nufus<=900?3:nufus<=2000?4:nufus<=5000?5:nufus<=12000?6:nufus<=25000?7:8;}
function madenHavuzu(araziler){return madenUrunleri.filter(x=>x.araziler.some(a=>araziler.includes(a)));}
function faaliyetHavuzu(k,iklim,araziler,gecim){
 const grup=iklimUretimGrubu[iklim]??'iliman',suGrup=grup==='sicak'?'sicak':['soguk','kutup','dag'].includes(grup)?'soguk':'iliman';
 const sadeceYeraltinda=araziler.length===1&&araziler[0]==='yeralti';
 if(k==='tarim'){
  if(sadeceYeraltinda)return uretimDengeli('Kültür mantarı;Mağara mantarı;Kapalı alanda filiz','Büyüyle yetiştirilen otlar');
  if(iklim==='col'&&!araziler.some(a=>['vaha','akarsu-kiyisi','gol-kiyisi','vadi','bataklik'].includes(a)))return uretimDengeli('Sulamalı sebzeler;Korunaklı tahıl;Sera otları','Kapalı alanda kök sebzeleri');
  const tercih=new Set(araziler.flatMap(a=>tarimAraziAgirlik[a]??[]));return (tarimUrunleri[iklim]??tarimUrunleri.okyanusal).map(x=>({...x,agirlik:x.agirlik*(tercih.has(x.ad)?3:1)}));
 }
 if(k==='hayvancilik')return hayvanUrunleri[grup];
 if(k==='balikcilik'){
  const tatli=araziler.some(a=>['akarsu-kiyisi','gol-kiyisi','bataklik'].includes(a)),deniz=araziler.some(a=>['deniz-kiyisi','ada'].includes(a));
  return havuzBirlestir(tatli?tatliSuUrunleri[suGrup]:[],deniz?denizUrunleri[suGrup]:[],!tatli&&!deniz?uretimDengeli('Havuz balığı;Yetiştirme havuzu kabukluları','Mağara balığı'):[]);
 }
 if(k==='ormancilik')return ormanUrunleri[grup];
 if(k==='madencilik'){const h=madenHavuzu(araziler);return h.length?h:uretimDengeli('Kil;Demir cevheri;Taş blokları','Kaya tuzu;Kuvars');}
 if(k==='zanaat')return havuzBirlestir(zanaatUrunleri.ortak,...gecim.filter(g=>g!=='zanaat'&&zanaatUrunleri[g]).map(g=>zanaatUrunleri[g]));
 if(k==='buyu')return buyuUrunleri;
 // Ticaret ve turizm bir hizmettir; mal üretimi sayılmaz. Denizcilik için donanım üretimi yalnız bir olasılıktır.
 if(k==='denizcilik')return denizcilikUrunleri;
 return [];
}
export function uretimHavuzuSayisi(){
 const butun=[...Object.values(tarimUrunleri),...Object.values(hayvanUrunleri),...Object.values(tatliSuUrunleri),...Object.values(denizUrunleri),...Object.values(ormanUrunleri),...Object.values(dogalAraziHavuzu),madenUrunleri,...Object.values(zanaatUrunleri),buyuUrunleri,denizcilikUrunleri];return havuzBirlestir(...butun).length;
}
export function uretimKaynaklariOlustur(ayar){
 const iklim=ayar.iklim,araziler=(ayar.araziler??[]).filter(a=>Object.hasOwn(araziTurleri,a)),gecim=Object.keys(gecimKaynaklari).filter(g=>Array.isArray(ayar.gecimKaynaklari)&&ayar.gecimKaynaklari.includes(g));
 const olcek=uretimOlcegi(ayar.nufus),refah=ayar.ekonomi==='Zengin'?1:ayar.ekonomi==='Yoksul'?-1:0;
 const tohum=String(ayar.tohum)+':uretim-v1:',urunler=[],dogalKaynaklar=[];
 const dogal=havuzBirlestir(...araziler.map(a=>dogalAraziHavuzu[a]??[]));
 // Kutup/tundra ağaçsız düzlüklere ve buzlu alanlara uygun kaynaklarla temsil edilir.
 const soguk=['kutup','tundra'].includes(iklim),uygunDogal=soguk?dogal.filter(x=>!/(otlak|tahıl|çiçek|meyve|arı|mantar|akasya|verimli|alüvyon|killi toprak|bitkiler)/i.test(x.ad)):dogal;
 const dogalHavuz=soguk?havuzBirlestir(uygunDogal,uretimDengeli('Buz birikintileri;Buzul erime suyu;Kayaç yüzeyleri',iklim==='tundra'?'Yosunlar;Likenler;Mevsimlik erime suları':'')):uygunDogal;
 for(const ad of agirlikliKaynakSec(dogalHavuz,Math.min(9,2+Math.floor(olcek/2)+Math.min(2,araziler.length-1)),rastgele(tohum+'dogal')))dogalKaynaklar.push({id:kaynakId(ad),ad});
 const kullanilan=new Set();
 for(const k of gecim){
  const h=faaliyetHavuzu(k,iklim,araziler,gecim).filter(x=>!kullanilan.has(kaynakId(x.ad)));
  const rng=rastgele(tohum+k),adet=Math.max(1,Math.min(7,1+Math.floor((olcek-1)/2)+refah+Math.floor(rng()*2)));
  for(const ad of agirlikliKaynakSec(h,adet,rng)){
   const id=kaynakId(ad);kullanilan.add(id);urunler.push({id,ad,gecim:k});
   if(k==='madencilik'){
    const kaynak=ad.endsWith(' cevheri')?ad+' yatağı':ad+' birikintileri',kid=kaynakId(kaynak);
    if(!dogalKaynaklar.some(x=>x.id===kid))dogalKaynaklar.push({id:kid,ad:kaynak});
   }
  }
 }
 return {surum:1,dogalKaynaklar,urunler};
}
// Kayıt önceden oluşturulmuşsa saklanan sonuç önceliklidir; ekonomi ayarı olan
// eski yerleşimler için aynı tohumlu katalog gösterimi, kayıt değişikliği gerektirmez.
export function yerlesimUretimKaynaklari(ayar){return ayar.uretimKaynaklari??(Array.isArray(ayar.gecimKaynaklari)?uretimKaynaklariOlustur(ayar):null);}
// Ticaret v1: arz ve ihtiyaç endeksleri gerçek miktar, fiyat veya bilanço değildir.
// Yerel ihtiyacın payı ayrıldıktan sonra yalnızca mevcut üretimden ihracat seçilir.
export const ticaretMalGruplari={
 tahil:'Temel gıdalar',sebze:'Sebze ve baklagiller',meyve:'Meyveler',protein:'Et, balık ve süt ürünleri',tuz:'Tuz',kereste:'Kereste ve yakacak',kumas:'Tekstil ve deri',metal:'Metal hammaddeleri',alet:'El aletleri',yapi:'Yapı malzemeleri',ev:'Ev gereçleri',baharat:'Baharat ve aromatik ürünler',luks:'Lüks ürünler',buyu:'Büyülü malzemeler',deniz:'Denizcilik donanımı',hammadde:'Diğer zanaat hammaddeleri'
};
const ticaretTemelGruplar=new Set(['tahil','sebze','meyve','protein','tuz','kereste','kumas','alet','ev','yapi']);
const ithalatHavuzlari={
 tahil:uretimDengeli('Buğday;Arpa;Çavdar;Un','Yulaf;Darı;Pirinç;Patates;Kurutulmuş tahıl;Kurutulmuş manyok'),
 sebze:uretimDengeli('Nohut;Mercimek;Kuru fasulye;Soğan','Sarımsak;Lahana;Bezelye;Şalgam;Kurutulmuş sebze;Havuç'),
 meyve:uretimDengeli('Kurutulmuş meyve;Elma;Üzüm','Hurma;İncir;Nar;Armut;Badem;Narenciye'),
 protein:uretimDengeli('Kurutulmuş et;Tuzlanmış balık;Peynir','Tavuk yumurtası;Tereyağı;Sığır eti;Koyun eti;Füme balık'),
 tuz:uretimDengeli('Tuz;Kaya tuzu'),
 kereste:uretimDengeli('Kereste;Yakacak odun;Ahşap kiriş','Çam kerestesi;Meşe kerestesi;Ladin kerestesi;Odun kömürü'),
 kumas:uretimDengeli('Yün kumaş;Keten kumaşı;Deri','Keçe;Pamuklu kumaş;Yün iplik;Debbağlanmış deri;Keten ipliği'),
 metal:uretimDengeli('Demir;Bakır;Demir cevheri','Kalay;Kömür;Bakır cevheri;Kalay cevheri;Metal külçeleri'),
 alet:uretimDengeli('Metal el aletleri;Metal bağlantı parçaları;Çivi','Basit el aletleri;Kilit;Metal mutfak gereçleri;Maden işleme gereçleri;Tarım aletleri'),
 yapi:uretimDengeli('Yontma taş;Kil;Kireçtaşı;Tuğla','Arduvaz;Kumtaşı;Granit;Taş döşeme;Mermer'),
 ev:uretimDengeli('Çömlek;Mum;Sabun;Sepet','Ahşap gereçler;Seramik testi;Cam kap;Hasır;Fener;Fıçı'),
 baharat:uretimDengeli('Karabiber;Kimyon;Kekik;Tarçın','Kakule;Zencefil;Zerdeçal;Karanfil;Safran;Kişniş;Kakao'),
 luks:uretimDengeli('İpek kumaş;İnce şarap;Mücevher;İnce dokuma halı','İnci;Altın işçiliği;Gümüş süslemeler;Geçme ahşap kakma;Parfüm;Buhur;İnce cam işçiliği;Değerli taşlar'),
 buyu:uretimDengeli('Büyülü mürekkep;İksir malzemeleri;Ritüel mumları','Simya özleri;Rün taşları;Tılsımlar;Işıldayan kristaller;Büyü kağıtları;Büyülü esans'),
 deniz:uretimDengeli('Halat;Yelken bezi;Gemi donanımı','Gemi kalafatı;Çapa;Makara;Ahşap kürek;Balık ağı'),
 hammadde:uretimDengeli('Balmumu;Reçine;Ham yün;Ham deri','Doğal boyalar;Keten lifi;Cam kumu;Ağaç kabuğu taneni;Kağıt;Kömür')
};
// Sektör bilgisi ve özgün mal adı birlikte kullanılır. Hizmetler mal sayılmaz.
export function ticaretMalGrubu(urun){
 const n=kaynakId(urun.ad),k=urun.gecim;
 if(k==='buyu')return 'buyu';
 if(k==='denizcilik')return 'deniz';
 if(/^(kaya-tuzu|tuz)$/.test(n))return 'tuz';
 if(k==='tarim'){
  if(/^(bugday|arpa|cavdar|yulaf|dari|sorgum|pirinc|misir|karabugday|patates|tatli-patates|manyok|yam|yer-elmasi|taro|korunakli-tahil|sera-arpasi|ekmek-agaci-meyvesi)$/.test(n))return 'tahil';
  if(/^(pamuk|keten|kenevir)$/.test(n))return 'kumas';
  if(/^(cay|kakao|karabiber|zencefil|vanilya|zerdecal|kakule|kimyon|kisnis|kekik|lavanta)$/.test(n))return 'baharat';
  if(/^(muz|papaya|ananas|hindistan-cevizi|demirhindi|hurma|incir|nar|kavun|karpuz|zeytin|uzum|yamac-uzumu|badem|keciboynuzu|limon|portakal|narenciye|elma|armut|erik|trabzon-hurmasi|frenk-uzumu|visne|dut|yer-fistigi)$/.test(n))return 'meyve';
  return 'sebze';
 }
 if(k==='hayvancilik')return /(yun|deri|kili|kurk|iplik|koza|tuyu)/.test(n)?'kumas':/(balmumu|yetistiriciligi)$/.test(n)?'hammadde':'protein';
 if(k==='balikcilik')return /inci/.test(n)?'luks':'protein';
 if(k==='ormancilik')return /(kereste|odun|bambu|rattan|sogut-dal|fidan)/.test(n)?'kereste':/(findik|orman-meyve|mantar|yaban-mersin|orman-bali)/.test(n)?'meyve': 'hammadde';
 if(k==='madencilik')return /(cevheri|komur|demirli-kum)/.test(n)?'metal':/(ametist|akik|lal-tasi|turkuaz|yesim|safir|kehribar)/.test(n)?'luks':/(kuvars|kukurt|mika)/.test(n)?'hammadde':'yapi';
 if(k==='zanaat'){
  if(/^(un|ekmek)$/.test(n))return 'tahil';
  if(/(balik-agi|olta)/.test(n))return 'deniz';
  if(/(peynir|kurutulmus-balik|tuzlanmis-balik|balik-yagi)/.test(n))return 'protein';
  if(/(meyve|recel)/.test(n))return 'meyve';
  if(/(tursu|bitkisel-yag|sirke)/.test(n))return 'sebze';
  if(/(deri|yun|kece|kumas|eyer|iplik|kosum)/.test(n))return 'kumas';
  if(/(el-alet|baglanti-parca|civi|kilit|isleme-gerec)/.test(n))return 'alet';
  if(/(taki|tas-heykel|muzik-alet|kabuk-sus)/.test(n))return 'luks';
  if(/(tas-doseme|yontma-tas|ahsap-kiris)/.test(n))return 'yapi';
  if(/(odun-komuru)/.test(n))return 'kereste';
  if(/(murekkep|parsomen|kagit|recine-cila)/.test(n))return 'hammadde';
  return 'ev';
 }
 return 'hammadde';
}
function yerelTicaretTalebi(ayar){
 const olcek=uretimOlcegi(ayar.nufus),buyuk=olcek>=5,bol=Math.floor(olcek/3),g=new Set(ayar.gecimKaynaklari??[]),soguk=['karasal','subarktik','tundra','kutup','dag'].includes(ayar.iklim),kiyi=araziVar(ayar,'deniz-kiyisi','ada');
 const refah=({Yoksul:0,Mütevazı:1,Rahat:2,Zengin:3})[ayar.ekonomi]??1;
 return {tahil:4+bol,sebze:3+bol,meyve:1+bol+(refah>=2?1:0),protein:3+bol,tuz:3,kereste:2+bol+(soguk?2:0),kumas:2+bol+(soguk?1:0),metal:g.has('zanaat')?3+bol:buyuk?2:0,alet:3+bol,yapi:1+bol,ev:2+bol,baharat:refah>=2?2+refah:refah===1&&buyuk?1:0,luks:refah===3?4+bol:refah===2&&buyuk?2:0,buyu:g.has('buyu')?4:refah===3&&buyuk?2:0,deniz:g.has('denizcilik')||g.has('balikcilik')&&kiyi?4:0,hammadde:g.has('zanaat')?3:buyuk?1:0};
}
function kaynakRastlantisi(ayar,ek){return rastgele(String(ayar.tohum)+':ticaret-v1:'+ek);}
export function ticaretKayitlariOlustur(ayar){
 const uretim=yerlesimUretimKaynaklari(ayar);if(!uretim)return null;
 const olcek=uretimOlcegi(ayar.nufus),g=new Set(ayar.gecimKaynaklari??[]),refah=({Yoksul:0,Mütevazı:1,Rahat:2,Zengin:3})[ayar.ekonomi]??1;
 const yogunluk=ayar.ticaretYogunlugu??'orta',onerilen=new Set(gecimOnerileri(ayar.iklim,ayar.araziler??[]));
 // Küçük ve ticareti düşük yerleşimler daha az dış ticaret kalemi seçer.
 const ulasim=araziVar(ayar,'deniz-kiyisi','ada','akarsu-kiyisi','vaha','vadi');
 const ekBaglanti=yogunluk!=='dusuk'?(g.has('ticaret')?1:0)+(ulasim&&g.has('ticaret')?1:0):0;
 const sinir=({dusuk:1+Math.floor(olcek/3),orta:3+Math.floor(olcek/2),yuksek:5+olcek})[yogunluk]+ekBaglanti;
 const talep=yerelTicaretTalebi(ayar),malGruplari=new Map(Object.keys(ticaretMalGruplari).map(k=>[k,[]])),local=new Set();
 for(const u of uretim.urunler){
  const grup=ticaretMalGrubu(u),rng=kaynakRastlantisi(ayar,'arz:'+u.id);
  // Yaklaşık göreli üretim elverişliliği, hiçbir gerçek miktar birimine sahip değil.
  const arz=Math.max(1,2+Number(onerilen.has(u.gecim))+Number(olcek>=4)+Number(olcek>=7)+Number(refah>=2)-Number(refah===0)+Math.floor(rng()*3));
  malGruplari.get(grup).push({...u,grup,arz});local.add(kaynakId(u.ad));
 }
 const ihtiyaclar=[],ihracAdaylari=[],ithalGruplari=[];
 for(const [grup,urunler] of malGruplari){
  const toplam=urunler.reduce((n,u)=>n+u.arz,0),ihtiyac=talep[grup]??0,eksik=Math.max(0,ihtiyac-toplam);
  if(ihtiyac)ihtiyaclar.push({id:grup,ad:ticaretMalGruplari[grup],durum:eksik?'eksik':'yerel'});
  if(eksik)ithalGruplari.push({grup,eksik,agirlik:eksik*(ticaretTemelGruplar.has(grup)?3:2)+(grup==='tahil'?3:0)+(grup==='luks'&&refah===3?4:0)});
  // Yerel talep önce ayrılır; karşılanmamış kategoriden hiçbir ürün ihraç edilemez.
  if(toplam<=ihtiyac)continue;
  if(olcek<=2&&ticaretTemelGruplar.has(grup)&&urunler.length===1)continue;
  let kalan=ihtiyac;
  for(const u of [...urunler].sort((a,b)=>a.arz-b.arz||a.id.localeCompare(b.id))){
   const ayrilan=Math.min(kalan,u.arz);kalan-=ayrilan;const fazla=u.arz-ayrilan;
   if(fazla>0)ihracAdaylari.push({id:u.id,ad:u.ad,grup,agirlik:fazla*(grup==='luks'?2:1)});
  }
 }
 const ihracRng=kaynakRastlantisi(ayar,'ihracat'),ihracat=[];
 while(ihracAdaylari.length&&ihracat.length<sinir){let zar=ihracRng()*ihracAdaylari.reduce((n,u)=>n+u.agirlik,0),i=0;while(i<ihracAdaylari.length-1&&(zar-=ihracAdaylari[i].agirlik)>=0)i++;const {agirlik,...urun}=ihracAdaylari.splice(i,1)[0];ihracat.push(urun);}
 const ithalRng=kaynakRastlantisi(ayar,'ithalat'),ithalat=[],alinan=new Set(local);
 // En yüksek eksikler önde; benzer ihtiyaçlarda tohumlu çeşitlilik. Her turda farklı ihtiyaç grubu öncelikli.
 const sirali=ithalGruplari.map(x=>({...x,oncelik:x.agirlik+ithalRng()*2})).sort((a,b)=>b.oncelik-a.oncelik);
 for(let tur=0;tur<(olcek>=5&&yogunluk==='yuksek'?2:1)&&ithalat.length<sinir;tur++)for(const x of sirali){
  if(ithalat.length>=sinir)break;
  const h=ithalatHavuzlari[x.grup].filter(u=>!alinan.has(kaynakId(u.ad)));
  const [ad]=agirlikliKaynakSec(h,1,ithalRng);if(!ad)continue;
  const id=kaynakId(ad);alinan.add(id);ithalat.push({id,ad,grup:x.grup});
 }
 return {surum:1,ihtiyaclar,ithalat,ihracat};
}
export function yerlesimTicaretKayitlari(ayar){return ayar.ticaretKayitlari??ticaretKayitlariOlustur(ayar);}
// Ekonomi defteri değişiklikleri üretim tohumundan ayrıdır: yer, kişi ve hane
// kimlikleri önce özgün ayarla üretilir; güncel ekonomi yalnızca görünüm ve tedariki etkiler.
export function ekonomiDefteriTaslagi(kayit){
 if(kayit.ekonomiDefteri)return JSON.parse(JSON.stringify(kayit.ekonomiDefteri));
 const a=kayit.ayar;
 const varsayilan=a.araziler?gecimOnerileri(a.iklim,a.araziler):[...(a.tarim?['tarim']:[]),...(a.orman?['ormancilik']:[]),...(a.kiyi!=='yok'?['balikcilik','denizcilik']:[]),...(a.nehir||a.gol?['balikcilik']:[])];
 const e=ekonomiAyarlari(a.gecimKaynaklari??[...new Set(varsayilan)],a.ticaretYogunlugu??'orta');
 const ayar={...a,...e},u=yerlesimUretimKaynaklari(ayar),t=yerlesimTicaretKayitlari(ayar);
 return JSON.parse(JSON.stringify({surum:1,ekonomi:a.ekonomi,gecimKaynaklari:e.gecimKaynaklari,ticaretYogunlugu:e.ticaretYogunlugu,dogalKaynaklar:u.dogalKaynaklar,urunler:u.urunler,ithalat:t?.ithalat??[],ihracat:t?.ihracat??[]}));
}
function ekonomiDefteriDogrula(g){
 const hata=mesaj=>{throw new Error(mesaj)};
 if(!g||g.surum!==1||!['Yoksul','Mütevazı','Rahat','Zengin'].includes(g.ekonomi))hata('Geçerli bir yaşam tarzı seç.');
 const e=ekonomiAyarlari(g.gecimKaynaklari,g.ticaretYogunlugu);
 function liste(rs,ad,ek){
  if(!Array.isArray(rs)||rs.length>100)hata(ad+' en fazla 100 kayıt içerebilir.');
  const ids=new Set();return rs.map(x=>{
   if(!x||typeof x.ad!=='string'||!x.ad.trim()||x.ad.trim().length>120)hata(ad+' için 1–120 karakterli bir ad yaz.');
   const adMetni=x.ad.trim(),id=kaynakId(adMetni);if(!id||ids.has(id))hata(ad+' listesinde aynı adlı veya geçersiz bir kayıt var: '+adMetni);
   ids.add(id);return {id,ad:adMetni,...ek(x)};
  });
 }
 const dogalKaynaklar=liste(g.dogalKaynaklar,'Doğal kaynaklar',()=>({}));
 const urunler=liste(g.urunler,'Yerel üretim',x=>{if(!e.gecimKaynaklari.includes(x.gecim))hata(x.ad+' için ilgili geçim kaynağını seç.');return {gecim:x.gecim}});
 const yerel=new Map(urunler.map(x=>[x.id,x]));
 const ithalat=liste(g.ithalat,'İthalat',x=>{if(!Object.hasOwn(ticaretMalGruplari,x.grup))hata('İthalat mal grubunu seç.');if(yerel.has(kaynakId(x.ad)))hata(x.ad+' zaten yerel olarak üretiliyor.');return {grup:x.grup}});
 const ihracat=liste(g.ihracat,'İhracat',x=>{const u=yerel.get(kaynakId(x.ad));if(!u)hata(x.ad+' yerel üretimde bulunmuyor. Önce yerel ürün ekle.');return {grup:ticaretMalGrubu(u)}}).map(x=>({...x,ad:yerel.get(x.id).ad}));
 return {surum:1,ekonomi:g.ekonomi,gecimKaynaklari:e.gecimKaynaklari,ticaretYogunlugu:e.ticaretYogunlugu,dogalKaynaklar,urunler,ithalat,ihracat};
}
export function ekonomiDefteriKaydet(kayit,g){
 if(kayit?.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 return {...kayit,ekonomiDefteri:ekonomiDefteriDogrula(g)};
}
export function ekonomiDefteriOnerileri(kayit,g){
 // İthalat/ihracat taslağı yalnızca açıkça istenirse yeniden hesaplanır.
 const d=ekonomiDefteriDogrula({...g,ithalat:[],ihracat:[]}),a=ekonomiDefteriAyar({ ...kayit,ekonomiDefteri:d });
 const t=ticaretKayitlariOlustur(a);
 return {...d,ithalat:t.ithalat,ihracat:t.ihracat};
}
export function ekonomiDefteriAyar(kayit){
 const a=kayit.ayar,d=kayit.ekonomiDefteri;
 if(!d&&!Array.isArray(a.gecimKaynaklari))return null;
 if(!d)return {...a,ekonomiOzetSurumu:1};
 const e=ekonomiAyarlari(d.gecimKaynaklari,d.ticaretYogunlugu),u={surum:1,dogalKaynaklar:d.dogalKaynaklar,urunler:d.urunler};
 const yeni={...a,...e,ekonomi:d.ekonomi,uretimKaynaklari:u,ekonomiOzetSurumu:1,ekonomiEntegrasyonSurumu:1};
 const t=ticaretKayitlariOlustur(yeni);
 return {...yeni,ticaretKayitlari:{surum:1,ihtiyaclar:t.ihtiyaclar,ithalat:d.ithalat,ihracat:d.ihracat}};
}
export function ekonomiOzetMetni(ayar){
 const faaliyet=(ayar.gecimKaynaklari??[]).map(k=>gecimKaynaklari[k]?.toLocaleLowerCase('tr')).filter(Boolean);
 const u=yerlesimUretimKaynaklari(ayar),t=yerlesimTicaretKayitlari(ayar);
 const adlar=rs=>birlestir(rs.slice(0,4).map(x=>x.ad.toLocaleLowerCase('tr')))+(rs.length>4?' gibi ürünler':'');
 return [
  faaliyet.length?'Yerel geçimin temelini '+birlestir(faaliyet)+' oluşturur': 'Belirlenmiş bir başlıca geçim kaynağı yoktur',
  u?.dogalKaynaklar.length?'Çevrenin doğal kaynakları arasında '+birlestir(u.dogalKaynaklar.slice(0,4).map(x=>x.ad.toLocaleLowerCase('tr')))+(u.dogalKaynaklar.length>4?' gibi kaynaklar':'')+' bulunur':'',
  u?.urunler.length?'Yerel üretimde '+adlar(u.urunler)+' öne çıkar':'Yerel mal üretimi kaydedilmemiştir',
  t?.ithalat.length?'Dışarıdan '+adlar(t.ithalat)+' temin edilir':'Başlıca ithalat malı kaydedilmemiştir',
  t?.ihracat.length?'Dışarıya '+adlar(t.ihracat)+' satılır':'İhracat malı kaydedilmemiştir',
  'Ticaret yoğunluğu '+(ticaretYogunluklari[ayar.ticaretYogunlugu]??'Orta').toLocaleLowerCase('tr')+' düzeydedir'
 ].filter(Boolean).map(cumle).join(' ');
}
const iklimler = {
  iliman: 'Mevsimler ılıman geçiyor.',
  soguk: 'Uzun kışlar için erzak ve odun ayrılıyor.',
  kurak: 'Su ve gölgelik yazın özellikle değerli.'
};
// Yeni seçimleri mevcut mekan/ODK modelinin kullandığı alanlarla eşleştir.
// Eski kayıtlarda araziler alanı bulunmaz; eski davranış aynen korunur.
export function cografyaAyarlari(iklim,araziler){
 if(!Object.hasOwn(iklimTurleri,iklim)||!Array.isArray(araziler)||!araziler.length||araziler.some(a=>!Object.hasOwn(araziTurleri,a)))throw new Error('Geçersiz coğrafya seçimi.');
 const sec=[...new Set(araziler)];
 return {iklim,araziler:sec,kiyi:sec.includes('ada')?'ada':sec.includes('deniz-kiyisi')?'deniz':'yok',nehir:sec.includes('akarsu-kiyisi'),gol:sec.includes('gol-kiyisi'),orman:sec.includes('orman')};
}
const araziVar=(a,...id)=>Array.isArray(a.araziler)&&id.some(x=>a.araziler.includes(x));
const suVar=a=>a.nehir||a.kiyi!=='yok'||a.gol;
const kiyiKonumu=a=>a.kiyi!=='yok'?'Deniz kıyısında.':a.nehir?'Nehir kıyısında.':'Göl kıyısında.';
export function cografyaEtiketleri(ayar){
 return {iklim:iklimTurleri[ayar.iklim]?.ad??({iliman:'Ilıman',soguk:'Soğuk',kurak:'Kurak'})[ayar.iklim]??'',araziler:(ayar.araziler??[]).map(a=>araziTurleri[a]).filter(Boolean)};
}
// Yeni coğrafyalar mevcut mekan kataloğunun ağırlıklarını değiştirir; zorunlu
// bir meslek, iklim veya arazi kısıtlaması yaratılmaz.
function cografyaAgirligi(a,t){
 let w=1;
 if(t==='ambar'&&['karasal','subarktik','tundra','kutup','col','muson'].includes(a.iklim))w+=2;
 if(['ahir','derici'].includes(t)&&araziVar(a,'bozkir','savan','ova','plato'))w+=2;
 if(['kereste','marangoz','yayci'].includes(t)&&a.orman)w+=2;
 if(t==='iskele'&&suVar(a))w+=2;
 if(t==='liman'&&a.kiyi!=='yok')w+=2;
 if(['demirci','kuyumcu'].includes(t)&&araziVar(a,'dag','tepe','kanyon','volkanik-arazi','yeralti'))w+=1;
 if(['pazar','han'].includes(t)&&araziVar(a,'vaha','vadi','kanyon'))w+=1;
 return w;
}

function rastgele(tohum) {
  let durum = 2166136261;
  for (const harf of tohum) durum = Math.imul(durum ^ harf.codePointAt(0), 16777619);
  return () => {
    durum = (durum + 0x6d2b79f5) | 0;
    let sonuc = Math.imul(durum ^ (durum >>> 15), 1 | durum);
    sonuc ^= sonuc + Math.imul(sonuc ^ (sonuc >>> 7), 61 | sonuc);
    return ((sonuc ^ (sonuc >>> 14)) >>> 0) / 4294967296;
  };
}

// Kültürlerin dil ve yer adı biçimlerinden esinlenen KURGUSAL adlar.
 // 10 kök × 6 biçim = 60 ad; ikişer biçim kırsal, kasaba, şehir ölçeğine ayrılır.
const yerlesimAdKokleri=Object.freeze({
 "antikcag/antikcin":[["Qing","Ling","Yun","He","Xuan","Song","Shan","Luo","An","Yu"],["@cun","@li","@zhen","@yi","@cheng","@du"]],
 "antikcag/antikhindistan":[["Chandra","Surya","Padma","Aruna","Vana","Shaila","Nila","Amara","Kumuda","Ratna"],["@grama","@palli","@pura","@kota","@nagara","@puram"]],
 "antikcag/antikmisir":[["Ipet","Nefer","Men","Kheper","Sekh","Ankh","Hemu","Mer","Djet","Heset"],["Per-@","Hut-@","Dje-@","Ta-@","Was-@","Niwt-@"]],
 "antikcag/antikroma":[["Aurelii","Valerii","Silvani","Marcelli","Flavii","Lucani","Severi","Claudii","Cassii","Albini"],["Vicus @","Villa @","Forum @","Castrum @","Colonia @","Municipium @"]],
 "antikcag/antikyunan":[["Aster","Chryso","Leuko","Melano","Pyro","Argyro","Thalasso","Helio","Kallio","Drys"],["@kome","@chora","@limen","@pyrgos","@polis","@polis Nea"]],
 "antikcag/babil":[["Nabu","Bel","Shamash","Ninurta","Sin","Adad","Marduk","Ishtar","Enlil","Ea"],["Bit-@","Dur-@","Kar-@","Al-@","Ekal-@","Til-@"]],
 "antikcag/hitit":[["Arinna","Hapara","Tarhuna","Zalpa","Tuwana","Washu","Hulla","Kummiya","Ankuwa","Tiwata"],["@ssa","@wanda","@nna","@hara","@tassa","@hattusa"]],
 "antikcag/kelt":[["Aedu","Bitu","Catu","Dervo","Brigo","Verno","Argo","Litu","Sego","Albio"],["@ialon","@briga","@dunum","@bona","@durum","@magos"]],
 "antikcag/pers":[["Arta","Mithra","Baga","Vohu","Asha","Spenta","Atar","Farana","Hvata","Ratha"],["@kat","@dara","@vara","@garda","@shahr","@stana"]],
 "antikcag/sumer":[["An","Enki","Inanna","Utu","Nanna","Nin","Erra","Nisaba","Enkiya","Dumuzi"],["E-@","Ki-@","Ur-@","Kar-@","Iri-@","Bad-@"]],
 "ortacag/anglosakson":[["Aelfen","Beorn","Ceol","Deor","Eadric","Fearn","Heorot","Leof","Stane","Wulf"],["@ham","@thorpe","@tun","@ford","@burh","@ceaster"]],
 "ortacag/arap":[["Safa","Nur","Rihab","Waha","Zahra","Qamar","Badr","Hajar","Rihan","Sahra"],["Qaryat al-@","Ayn al-@","Wadi al-@","Suq al-@","Madinat al-@","Dar al-@"]],
 "ortacag/bizans":[["Akrio","Alethio","Anastasio","Chalkeo","Daphnio","Eirenio","Galeno","Isido","Theodo","Trapezo"],["@chorion","@kome","@limen","@kastron","@polis","@polis Megale"]],
 "ortacag/cin":[["Ming","Heng","Shou","Lian","Rong","Fu","Wei","Chang","Zhen","Tong"],["@cun","@xiang","@zhen","@xian","@zhou","@jing"]],
 "ortacag/frank":[["Auberi","Childe","Bertran","Clodo","Gerwin","Hilde","Landri","Odri","Ragin","Theuder"],["@court","@ville","@heim","@pont","@bourg","@château"]],
 "ortacag/gael":[["Ailbe","Bréan","Caerán","Doire","Fionn","Glas","Lusán","Maol","Rónán","Seabh"],["Baile @","Cill @","Cluain @","Dún @","Ráth @","Droichead @"]],
 "ortacag/germen":[["Adal","Bergan","Eber","Falk","Gerhard","Harten","Linden","Rein","Waldemar","Wolfram"],["@dorf","@hain","@bach","@furt","@burg","@stadt"]],
 "ortacag/japon":[["Aki","Hoshi","Kiri","Matsu","Mizu","Sugi","Taka","Tsuki","Yuki","Kaede"],["@mura","@sato","@machi","@shuku","@jō","@kyō"]],
 "ortacag/mogol":[["Altan","Khara","Tsagaan","Khokh","Khulan","Bayan","Erdene","Temur","Saran","Orkhon"],["@ Bulag","@ Gol","@ Nuur","@ Davaa","@ Khot","@ Ordo"]],
 "ortacag/norman":[["Auber","Ansel","Berold","Enger","Fauvel","Gautier","Raoul","Robert","Turstin","Vauquel"],["@ville","@mesnil","@bec","@tot","@fort","@bourg"]],
 "ortacag/nors":[["Alf","Aske","Bjarn","Eik","Fjell","Grim","Hrafn","Orm","Skald","Ulv"],["@by","@thorp","@vik","@havn","@borg","@stad"]],
 "ortacag/slav":[["Bel","Bran","Cherno","Dobro","Drag","Grom","Mil","Miro","Svet","Zlat"],["@selo","@polje","@brod","@torzhok","@grad","@gorod"]],
 "ortacag/turki-karisik":[["Aybars","Bay","Börü","Demirhan","Göksu","Gün","Kara","Kutay","Sarı","Yelhan"],["@oba","@yurt","@bent","@geçit","@balık","@kent"]],
 "ortacag/turki/bolgar":[["Akh","Bilär","Börte","Chul","Elbar","Itil","Kutlu","Saban","Tengri","Turan"],["@avıl","@yort","@su","@yar","@balık","@kala"]],
 "ortacag/turki/gokturk":[["Alp","Asena","Bilge","Böri","Erkin","Işbara","Kök","Kut","Ötü","Törü"],["@oba","@yurt","@su","@geçit","@balık","@ordu"]],
 "ortacag/turki/hazar":[["Atil","Baran","Belen","Çor","Tarkhan","İlter","Kabar","Karas","Saral","Tun"],["@oba","@yurt","@kıyı","@geçit","@kala","@balık"]],
 "ortacag/turki/karluk":[["Akçıl","Arslan","Ayaz","Barsbek","Çigil","Karaç","Kuş","Suğ","Tamga","Yağma"],["@oba","@yurt","@su","@bent","@kent","@balık"]],
 "ortacag/turki/kipcak":[["Aksu","Barak","Boz","Burç","Çolpan","Karabulak","Kökçe","Kum","Sarık","Tarhan"],["@avul","@yurt","@köl","@ötkel","@qala","@kent"]],
 "ortacag/turki/kirgiz":[["Ak","Bugu","Çon","Işık","Jeti","Kara","Kızıl","Kök","Sarı","Tor"],["@ayıl","@bulak","@suu","@bel","@ordo","@şaar"]],
 "ortacag/turki/oguz":[["Akça","Ay","Bozkurt","Çınar","Demir","Doğan","Gökçe","Kızıl","Tuğ","Yıldız"],["@oba","@yurt","@pınar","@hisar","@kent","@şehir"]],
 "ortacag/turki/pecenek":[["Alpagu","Baykut","Boran","Çavdur","İlek","Kargı","Küç","Salur","Tolun","Yazır"],["@oba","@yurt","@su","@geçit","@balık","@ordu"]],
 "ortacag/turki/uygur":[["Aruk","Ayhan","Barsun","Edgü","Er","Idikut","Köktem","On","Kutlug","Yaruk"],["@oba","@yurt","@su","@tam","@balık","@kent"]],
 "gunumuz/alman":[["Birken","Eichen","Erlen","Falken","Felsen","Hirsch","Kiesel","Morgen","Rosen","Tannen"],["@dorf","@tal","@bach","@brück","@burg","@stadt"]],
 "gunumuz/arap":[["Amal","Bahja","Fayhaa","Hilal","Jadid","Layl","Manar","Nasim","Rimal","Ward"],["Qaryat @","Ayn @","Wadi @","Suq @","Madinat @","Hai @"]],
 "gunumuz/cinli":[["Bai","Hai","Hong","Hua","Jin","Mei","Nan","Xin","Yang","Zi"],["@cun","@xiang","@zhen","@gang","@shi","@cheng"]],
 "gunumuz/fransiz":[["Aubépine","Bellefont","Boisclair","Chêneval","Clairmont","Fleuri","Montrose","Rochelune","Valdor","Vernelle"],["Les @s","@-le-Petit","@-sur-Rive","@-les-Bois","@-la-Ville","Grand-@"]],
 "gunumuz/hintli":[["Anand","Deep","Harit","Jyoti","Kamal","Kiran","Mani","Nava","Neel","Sundar"],["@gaon","@gram","@pur","@ganj","@nagar","@abad"]],
 "gunumuz/ingiliz":[["Amber","Ashbrook","Blackthorn","Briar","Copper","Elmwood","Fallow","Hazel","Silver","Willow"],["@ham","@field","@ford","@market","@bridge","@borough"]],
 "gunumuz/iranli":[["Aftab","Bahar","Darya","Gol","Mahnaz","Narenj","Parvin","Roshan","Shirin","Zarin"],["@deh","@rud","@abad","@kand","@shahr","@an"]],
 "gunumuz/irlandali":[["Aislinn","Bríde","Ciarán","Cluain","Darragh","Eoin","Fearnóg","Líath","Niamh","Orla"],["Bally@","Kil@","Glen@","Drum@","Dun@","Rath@"]],
 "gunumuz/iskoc":[["Ailsa","Brae","Calder","Craig","Dalri","Eildon","Finlay","Lennox","Moray","Rannoch"],["@ton","@glenn","@kirk","@bridge","@burgh","@haven"]],
 "gunumuz/ispanyol":[["Alba","Azul","Castaño","Estrella","Fresno","Luna","Olivo","Piedra","Rosa","Sierra"],["Aldea de @","Rincón de @","Villa de @","Puente de @","Puerto de @","Ciudad de @"]],
 "gunumuz/isvecli":[["Alm","Björk","Eken","Fjärd","Gryning","Hassel","Lind","Myr","Sol","Varg"],["@by","@torp","@holm","@sund","@borg","@stad"]],
 "gunumuz/italyan":[["Aurora","Bellafonte","Cedro","Dorale","Fioralba","Lunaria","Mirtillo","Oliva","Selvaria","Valdoro"],["Casa @","Borgo @","Ponte @","Monte @","Castel @","Città @"]],
 "gunumuz/japon":[["Aoba","Asahi","Haruno","Izumi","Kazami","Koharu","Minori","Nagisa","Sakura","Shizuku"],["@mura","@sato","@chō","@machi","@shi","@to"]],
 "gunumuz/koreli":[["Boram","Cheongha","Daon","Eunha","Haenul","Hanbit","Mirinae","Narae","Solbi","Yunseul"],["@-ri","@-maeul","@-myeon","@-eup","@-si","@-gu"]],
 "gunumuz/norvecli":[["Bjørn","Dal","Einer","Furu","Gull","Hjort","Lauv","Måne","Ravn","Sølv"],["@tun","@gard","@vik","@nes","@havn","@stad"]],
 "gunumuz/polonyali":[["Biała","Brzoza","Dąb","Gwiazda","Jarzębina","Kwiat","Lipa","Srebrna","Wierzba","Złota"],["@wka","@owo","@ice","@in","Nowa @","@gród"]],
 "gunumuz/portekizli":[["Alvorada","Amendoeira","Brisa","Carvalho","Estrela","Figueira","Laranjeira","Luar","Pedra","Vale"],["Aldeia de @","Quinta de @","Vila de @","Ponte de @","Porto de @","Cidade de @"]],
 "gunumuz/rus":[["Berezo","Chisto","Iskro","Kleno","Lazur","Moroz","Orlo","Serebro","Solnech","Volno"],["@vo","@ka","@sk","@polye","@gorod","@grad"]],
 "gunumuz/turk":[["Akarsu","Ayışığı","Bozçam","Çamlı","Elvan","Güzelce","Ihlamur","Karanfil","Kutlu","Yıldırım"],["@köy","@pınar","@ova","@dere","@kent","@şehir"]],
 "gunumuz/yunan":[["Anemo","Aspra","Dafni","Foteino","Galazio","Irida","Kedro","Lefko","Myrto","Petra"],["@chori","@kato","@limani","@kastro","Nea @","@poli"]],
 "fantastik/asimar":[["Aelior","Altheon","Aurion","Celest","Elion","Halion","Lumera","Solara","Seraph","Thelion"],["@vale","@rest","@haven","@spire","@aurea","@sanctum"]],
 "fantastik/bucukluk":[["Bal","Çilek","Elma","Fındık","Gün","Kiraz","Kuş","Menekşe","Papatya","Yonca"],["@yuva","@çayır","@değirmen","@bağ","@pazar","@tepe"]],
 "fantastik/cin":[["Azhar","Azim","Barq","Fayr","Jahra","Miraj","Najm","Qadim","Ruq","Zephyr"],["@rüzgâr","@vaha","@geçit","@saray","@burç","@divan"]],
 "fantastik/cuce":[["Balg","Barund","Dorn","Durm","Grom","Kaz","Borun","Tharn","Thord","Zund"],["@grun","@delve","@kar","@dor","@dum","@khar"]],
 "fantastik/dev":[["Bront","Crag","Dorg","Fjarn","Gor","Grav","Hruk","Jot","Thrum","Urgh"],["@hollow","@shelf","@ridge","@pass","@hold","@peak"]],
 "fantastik/ejderdogan":[["Akraz","Balzor","Drakhar","Emberax","Karvash","Kezhor","Rhazak","Sarvex","Tharox","Vezrak"],["@esh","@ath","@dar","@kar","@zhar","@vyr"]],
 "fantastik/ejderha":[["Azhur","Draxel","Faerax","Kharoz","Morvyr","Nirax","Orzath","Rhaevor","Vaelth","Zhyr"],["@aerie","@crag","@reach","@spire","@throne","@drath"]],
 "fantastik/elf":[["Ael","Ari","Calen","Elen","Fae","Gal","Leth","Liraen","Nym","Thal"],["@lith","@riel","@wyn","@dell","@thalas","@nora"]],
 "fantastik/firbolg":[["Bram","Brann","Deor","Fern","Fionn","Hazel","Moss","Rowan","Thorn","Verd"],["@grove","@glen","@wood","@rise","@hall","@hallow"]],
 "fantastik/genasi":[["Aeral","Ashan","Cinder","Dunair","Embrin","Gaian","Marlis","Nereon","Sylph","Torran"],["@spring","@vale","@reach","@ridge","@spire","@haven"]],
 "fantastik/gnom":[["Bakır","Ceviz","Çark","Çınçın","Kıvılcım","Misket","Pirinç","Tıkır","Vida","Zemberek"],["@yuva","@oyuk","@atölye","@çarkı","@pazar","@kule"]],
 "fantastik/golyat":[["Anak","Baruk","Dran","Grond","Kavrak","Korga","Orun","Thogal","Vorun","Zagar"],["@taş","@sırt","@yamaç","@geçit","@kale","@zirve"]],
 "fantastik/iblis":[["Ashrak","Baleth","Drazul","Grash","Kharun","Mazr","Nyxar","Ravash","Thazr","Zhul"],["@pit","@rift","@scar","@reach","@citadel","@maw"]],
 "fantastik/melek":[["Aeth","Azarel","Eliora","Galad","Haniel","Isarel","Liora","Mirael","Rapha","Uriora"],["@iel","@rest","@garden","@gate","@spire","@sanctum"]],
 "fantastik/ork":[["Brag","Drog","Ghar","Grom","Hark","Karg","Mog","Rug","Thok","Urg"],["@nak","@gash","@gruk","@dar","@krog","@garh"]],
 "fantastik/peri":[["Ayçanı","Balçiçeği","Çiy","Geceotu","Gümüştoz","Işıltı","Kelebek","Leylak","Sisçiçeği","Yıldıztozu"],[" @ Yurdu","@ Çayırı","@ Korusu","@ Geçidi","@ Bahçesi","@ Sarayı"]],
 "fantastik/seytan":[["Akrath","Belzar","Caerix","Damnor","Erzeth","Inferak","Malzeth","Orvex","Sarzek","Valth"],["@hold","@vault","@gate","@court","@spire","@bastion"]],
 "fantastik/tifling":[["Averis","Cindrel","Emberil","Ignar","Malver","Nerith","Noctis","Raviel","Velris","Zariv"],["@rest","@shade","@ford","@gate","@haven","@spire"]],
 "fantastik/vampir":[["Avern","Crimson","Dusk","Ebon","Graven","Luneth","Mourn","Nox","Raven","Vesper"],["@moor","@vale","@hollow","@bridge","@keep","@court"]],
 "standart":[["Ak","Bozardıç","Gürgen","Gümüş","Kurt","Kavak","Saz","Sis","Söğüt","Yel"],["@köy","@yurt","@bent","@geçit","@hisar","@kent"]],
 "mimari/mezopotamya":[["Ashur","Adapa","Dagan","Tishpak","Ishkur","Nanshe","Erish","Ningal","Nungal","Ninazu"],["Bit-@","E-@","Kar-@","Dur-@","Iri-@","Ekal-@"]],
 "mimari/bati-avrupa":[["Alder","Bellen","Cadrel","Dorn","Elmen","Falke","Gerwen","Lindor","Roseval","Valmont"],["@heim","@ville","@ford","@pont","@burg","@bourg"]],
 "mimari/modern":[["Ahenk","Akasya","Bahar","Deniz","Ekin","Esen","Işık","Lale","Ufuk","Yeniçağ"],["@köy","@yurt","@ova","@tepe","@kent","@şehir"]],
});
export const yerlesimAdHavuzlari=Object.freeze(Object.fromEntries(Object.entries(yerlesimAdKokleri).map(([k,[kokler,bicimler]])=>[k,Object.freeze(bicimler.flatMap(b=>kokler.map(a=>b.replace('@',a).trim())))])));
export const mimariYerlesimAdKulturu=Object.freeze({
 standart:'standart','antik-roma':'antikcag/antikroma','antik-yunan':'antikcag/antikyunan','antik-misir':'antikcag/antikmisir',
 mezopotamya:'mimari/mezopotamya',kelt:'antikcag/kelt',anglosakson:'ortacag/anglosakson',iskandinav:'ortacag/nors',
 'bati-avrupa':'mimari/bati-avrupa',bizans:'ortacag/bizans','turk-selcuklu':'ortacag/turki/oguz',arap:'ortacag/arap',
 pers:'antikcag/pers',cin:'ortacag/cin',japon:'ortacag/japon',modern:'mimari/modern',
 elf:'fantastik/elf',cuce:'fantastik/cuce',bucukluk:'fantastik/bucukluk',ork:'fantastik/ork'
});
export function yerlesimAdKulturu(ayar){
 const kultur=ayar.havuz;
 if(kultur&&kultur!=='karisik'&&Object.hasOwn(yerlesimAdHavuzlari,kultur))return kultur;
 return Object.hasOwn(mimariYerlesimAdKulturu,ayar.mimariTuru)?mimariYerlesimAdKulturu[ayar.mimariTuru]:'standart';
}
export function yerlesimKulturAdiUret(ayar,onceki=''){
 const havuz=yerlesimAdHavuzlari[yerlesimAdKulturu(ayar)];
 const bas=['mezra','kucuk-koy','koy'].includes(ayar.tur)?0:['kucuk-kasaba','buyuk-kasaba','kasaba'].includes(ayar.tur)?20:40;
 const adaylar=havuz.slice(bas,bas+20).filter(ad=>ad!==onceki);
 return adaylar[Math.floor(rastgele(String(ayar.tohum))()*adaylar.length)];
}

export function yerlesimAdiOlustur(ayar){return ayar.ad || adOlustur(rastgele(ayar.tohum),ayar);}
function adOlustur(rng, ayar) {
  const baslar = ['Ak', 'Çınar', 'Demir', 'Gümüş', 'Kızıl', 'Kurt', 'Saz', 'Sis', 'Yel'];
  const sonlar = ayar.kiyi !== 'yok' ? ['koy', 'burun', 'yalı'] : (ayar.nehir || ayar.gol) ? ['bent', 'geçit', 'kıyı'] : ['bağ', 'bel', 'tepe', 'yurt'];
  return baslar[Math.floor(rng() * baslar.length)] + sonlar[Math.floor(rng() * sonlar.length)];
}

function eskiYerleriOlustur(ayar) {
  const denizde = ayar.kiyi !== 'yok';
  const gecit = denizde ? 'Balıkçı İskelesi' : ayar.nehir ? 'Nehir İskelesi' : 'Erzak Ambarı';
  const meydan = ayar.sur ? 'Kapı Pazarı' : 'Pazar Meydanı';
  return [
    { ad: 'Üç Kandil Hanı', meslek: 'hanci', tarif: 'Yolcular burada konaklar, yerel haberleri hancıdan öğrenir.', konum: 'Pazarın yanındaki sokağın başında.' },
    { ad: meydan, meslek: 'ciftci', tarif: ayar.tarim ? 'Çevredeki haneler burada ürünlerini tartıp takas eder.' : 'Çevre yerleşimlerden gelen gezgin satıcılar burada tezgah açar.', konum: ayar.sur ? 'Ana kapının hemen iç tarafında.' : 'Ana yolların birleştiği yerde.', ...(ayar.tarim ? {} : { meslek: 'tuccar' }) },
    { ad: gecit, meslek: denizde || ayar.nehir ? 'balikci' : 'tuccar', tarif: denizde || ayar.nehir ? 'Kayıklar buraya yanaşır ve gelen yükler deftere işlenir.' : 'Gelen yükler kayda geçirilip kuru depolara alınır.', konum: denizde || ayar.nehir ? 'Pazardan kıyıya inen yolun sonunda.' : 'Pazarın dışa açılan yolunun üzerinde.' },
    { ad: 'Ocak Avlusu', meslek: 'demirci', tarif: 'Burada aletler, arabalar ve kapı menteşeleri onarılır.', konum: 'Hanın arka sokağında, taş duvarlı avluda.' },
    { ad: ayar.sur ? 'Kapı Nöbetliği' : 'Nöbet Kulübesi', meslek: 'muhafiz', profil: 'muhafiz', tarif: 'Nöbetçiler gelenleri kayda geçirir ve kayıp yükleri araştırır.', konum: ayar.sur ? 'Ana sur kapısının yanında.' : 'Yerleşime giren ana yolun başında.' }
  ].map((yer, i) => ({ ...yer, id: 'yer-' + (i + 1), kisiId: 'hane-' + (i + 1) + '-1' }));
}

// Yeni kayıtların mekan modeli, eski kayıtların kimlik ve olay bağlantılarını değiştirmez.
const mekanTipleri=[
 ['han','Han / Taverna','Konaklama','hanci','han-taverna',12,5,'Yolculara yemek, içecek ve konaklama sunar.'],
 ['demirci','Demirci','Zanaat','demirci','demirci',30,5,'Metal aletler, silahlar ve donanım işlenir.'],
 ['magaza','Genel Mağaza','Ticaret','genel-magaza-isletmecisi','genel-magaza',45,5,'Günlük ihtiyaçlar ve macera ekipmanları satılır.'],
 ['firin','Fırın','Yiyecek ve İçecek','firinci','firin',60,4,'Ekmek ve hamur işleri hazırlanır.'],
 ['pazar','Pazar Malları','Ticaret','pazarci','pazar-mallari',80,5,'Yerel üreticiler ve tüccarlar mallarını satar.'],
 ['ahir','Ahır','Ulaşım','ahir-gorevlisi','ahir',100,3,'Bineklerin bakımı ve barınması sağlanır.'],
 ['derici','Derici','Zanaat','derici','derici',120,3,'Deri giysiler, çantalar ve koşum takımları hazırlanır.'],
 ['terzi','Terzi','Zanaat','terzi','terzi',150,3,'Giysiler dikilir ve onarılır.'],
 ['yayci','Yaycı / Okçu','Zanaat','yay-ustasi','yayci-okcu',180,2,'Yay ve ok üretimi yapılır.'],
 ['tapinak','Tapınak','İnanç','rahip','tapinak',100,3,'İbadet ve dini hizmetler için kullanılan bir mekandır.'],
 ['kutuphane','Kütüphane','Eğitim','kutuphaneci','kutuphane',700,1,'Kitaplar ve yazılı kayıtlar saklanır.'],
 ['kuyumcu','Kuyumcu','Zanaat','kuyumcu','kuyumcu',600,2,'Mücevher ve değerli nesneler satılır.'],
 ['simyaci','Simyacı / İksir Dükkanı','Ticaret','simyaci','simyaci-iksir-dukkani',500,2,'İksirler ve simya malzemeleri bulunur.'],
 ['maceraci','Maceracılar Dükkanı','Ticaret','buyulu-esya-tuccari','maceracilar-dukkani',900,2,'Maceracılara yönelik ekipman ve eşyalar sunar.'],
 ['karaborsa','Şüpheli/Yasa Dışı Mallar','Ticaret','karaborsaci','supheli-yasa-disi-mallar',1200,1,'Gizli alışveriş yapanların uğradığı bir yerdir.'],
 ['degirmen','Değirmen','Üretim','degirmenci',null,70,3,'Yerel tahıllar öğütülür.',a=>a.tarim],
 ['iskele','İskele','Ulaşım','iskele-gorevlisi',null,40,4,'Tekneler ve yükler burada karşılanır.',a=>suVar(a)],
 ['liman','Liman','Ulaşım','liman-gorevlisi',null,500,3,'Ticaret gemileri ve yükler kabul edilir.',a=>a.kiyi!=='yok'],
 ['kereste','Kereste Atölyesi','Üretim','keresteci',null,90,3,'Ormandan gelen odun ve kereste işlenir.',a=>a.orman],
 ['nobet','Nöbetlik','Güvenlik','muhafiz',null,45,3,'Yerleşimin girişleri ve yolları gözetlenir.'],
 ['garnizon','Garnizon','Güvenlik','garnizon-komutani',null,700,2,'Askeri birlikler burada barınır ve eğitim görür.'],
 ['ambar','Erzak Ambarı','Üretim','hububat-tuccari',null,80,3,'Erzak depolanır ve dağıtılır.'],
 ['marangoz','Marangoz Atölyesi','Zanaat','marangoz',null,150,3,'Ahşap eşya ve yapı parçaları üretilir.'],
 ['sifaci','Şifahane','Hizmet','sifaci',null,300,2,'Yaralı ve hasta sakinlere bakım sağlanır.'],
 ['hamam','Hamam','Hizmet','hamam-gorevlisi',null,500,1,'Yıkanma ve bakım hizmetleri verilir.'],
 ['lonca','Lonca Merkezi','Hizmet','lonca-yoneticisi',null,900,1,'Meslek sahipleri burada bir araya gelir.'],
 ['akademi','Akademi','Eğitim','muderris',null,3500,1,'Eğitim ve araştırma yapılır.'],
 ['yonetim','Yönetim Binası','Yönetim','sehir-yoneticisi',null,600,1,'Yerleşimin idari işleri yürütülür.']
];
const ekonomiMekanlari=[
 ['ciftlik','Çiftlik','Üretim','ciftci',null,20,5,'Tarım ürünleri yetiştirilir.'],
 ['mandira','Mandıra','Üretim','sutcu',null,20,4,'Süt ve hayvansal ürünler hazırlanır.'],
 ['balikhane','Balıkçı Evi','Üretim','balikci',null,20,5,'Balıkçılar avlarını toplar ve işler.'],
 ['maden','Maden Ocağı','Üretim','madenci',null,20,5,'Maden ve taş çıkarılır.'],
 ['dokuma','Dokuma Atölyesi','Zanaat','dokumaci',null,40,4,'Lif ve iplik kumaşa dönüştürülür.'],
 ['tasocagi','Taş Ocağı','Üretim','tas-ocagi-iscisi',null,40,3,'Yapı taşı çıkarılır.'],
 ['peynirhane','Peynirhane','Üretim','peynirci',null,40,3,'Süt ürünleri işlenir.'],
 ['saraphane','Şaraphane','Üretim','sarap-ureticisi',null,40,3,'Üzümden şarap üretilir.'],
 ['baharat','Baharatçı','Ticaret','baharatci',null,40,3,'Baharat ve aromatik ürünlerin ticareti yapılır.'],
 ['gemi','Tersane','Üretim','gemi-ustasi',null,100,3,'Tekne ve gemiler yapılır veya onarılır.'],
 ['buyu','Büyülü Atölye','Zanaat','buyulu-esya-ustasi',null,100,3,'Büyülü nesneler ve araçlar hazırlanır.'],
 ['kervan','Kervansaray','Ticaret','kervan-basi',null,80,3,'Kervanlar ağırlanır ve ticari yükler karşılanır.'],
 ['comlek','Çömlek Atölyesi','Zanaat','comlekci',null,40,3,'Kil kap ve ev gereçleri hazırlanır.'],
 ['kasap','Kasap','Yiyecek ve İçecek','kasap',null,30,3,'Et ürünleri hazırlanır.']
];
const sektorMekan={tarim:['ciftlik','degirmen','firin','ambar'],hayvancilik:['mandira','peynirhane','kasap','ahir','derici'],balikcilik:['balikhane','iskele'],ormancilik:['kereste','marangoz','yayci'],madencilik:['maden','tasocagi','demirci'],zanaat:['dokuma','comlek','demirci','terzi','marangoz'],ticaret:['pazar','magaza','kervan','ambar'],denizcilik:['iskele','liman','gemi'],turizm:['han','hamam','tapinak'],buyu:['buyu','simyaci','maceraci']};
const malMekan={tahil:['degirmen','firin','ciftlik','ambar'],sebze:['ciftlik','pazar'],meyve:['ciftlik','pazar'],protein:['kasap','mandira','peynirhane','balikhane'],kereste:['kereste','marangoz'],kumas:['dokuma','derici','terzi'],metal:['maden','demirci'],alet:['demirci'],yapi:['tasocagi','maden','marangoz'],ev:['comlek','marangoz'],baharat:['baharat','pazar'],luks:['kuyumcu'],buyu:['buyu','simyaci'],deniz:['gemi','iskele']};
function ekonomiMekanIhtiyaci(ayar){
 const puan=new Map(),ekle=(kod,n)=>puan.set(kod,(puan.get(kod)??0)+n);
 for(const k of ayar.gecimKaynaklari??[])for(const m of sektorMekan[k]??[])ekle(m,m===sektorMekan[k][0]?6:2);
 for(const u of yerlesimUretimKaynaklari(ayar)?.urunler??[]){
  const g=ticaretMalGrubu(u);
  for(const m of malMekan[g]??[])if(!['maden','balikhane','mandira','ciftlik'].includes(m)||(sektorMekan[u.gecim]??[]).includes(m))ekle(m,1);
  if(/uzum|sarap/.test(kaynakId(u.ad)))ekle('saraphane',5);
  if(/peynir|sut/.test(kaynakId(u.ad)))ekle('peynirhane',4);
 }
 for(const u of yerlesimTicaretKayitlari(ayar)?.ithalat??[])for(const m of ['pazar','magaza','ambar'])ekle(m,.5);
 return puan;
}
export function mekanEkonomiUrunleri(ayar,yer){
 const u=yerlesimUretimKaynaklari(ayar)?.urunler??[],t=yerlesimTicaretKayitlari(ayar);
 const uygun=x=>(malMekan[x.grup??ticaretMalGrubu(x)]??[]).includes(yer.tip)||['pazar','magaza','ambar','kervan','liman'].includes(yer.tip)||(yer.tip==='saraphane'&&/uzum|sarap/.test(kaynakId(x.ad)))||(['han','firin'].includes(yer.tip)&&['tahil','sebze','meyve','protein','baharat','tuz'].includes(x.grup??ticaretMalGrubu(x)));
 return {yerel:u.filter(uygun),ithal:(t?.ithalat??[]).filter(uygun)};
}
const dinMekanlari=[
 ['mabet','Mabet','İnanç','rahip',null,20,2,'Küçük bir topluluğun ibadet ve adak yeri.'],
 ['katedral','Katedral','İnanç','basrahip',null,12001,1,'Geniş bir bölgenin dini merkezi olan görkemli, kubbeli ibadet yapısı.']
];
const maceraLoncaMekani=['macera-loncasi','Maceracılar Loncası','Hizmet','lonca-yoneticisi',null,901,1,'Maceracı grupları görev ilanlarını inceler ve görevleri burada üstlenir. Lonca müdürü ile çalışanları başvuruları, görev kayıtlarını ve ödülleri yönetir. Büyülü eşya satılmaz.'];
const altyapiMekanlari=[
 ['kuyu','Kuyu','Altyapı',null,null,0,0,'Halkın içme ve günlük kullanım suyu aldığı ortak kuyu.'],
 ['cesme','Çeşme','Altyapı',null,null,0,0,'Halkın su ihtiyacı için kullanılan kamusal çeşme.'],
 ['sarnic','Sarnıç','Altyapı',null,null,0,0,'Yağmur ve kaynak suyunun depolandığı yapı.'],
 ['mezarlik','Mezarlık','Kamusal Alan',null,null,0,0,'Yerleşim halkının ölülerini defnettiği alan.'],
 ['anit','Anıt','Kamusal Alan',null,null,0,0,'Bir kişi, olay veya geçmiş zaferi anmak için yapılan yapı.'],
 ['halk-bahcesi','Halk Bahçesi','Kamusal Alan',null,null,0,0,'Halkın dinlendiği ve bir araya geldiği bahçe.'],
 ['meydan','Meydan','Kamusal Alan',null,null,0,0,'Toplantı, duyuru ve törenler için kullanılan ortak açık alan.'],
 ['talim-alani','Talim Alanı','Kamusal Alan',null,null,0,0,'Muhafızların ve gönüllülerin talim yaptığı açık alan.'],
 ['hapishane','Hapishane','Güvenlik','muhafiz',null,0,0,'Tutukluların gözetim altında tutulduğu yapı.']
];
const elleOzelMekanlar=[...altyapiMekanlari,...dinMekanlari,maceraLoncaMekani,['ev','Ev','Konut',null,null,0,0,'Bir hanenin yerleştirilebileceği konut.'],['kale','Kale','Güvenlik','garnizon-komutani',null,0,0,'Savunma ve yönetim amacıyla kullanılan tahkim edilmiş yapı.']];
const kulubeAdi='Balıkçı Kulübesi';
const kulubeTarifi='Balıkçılar burada ağlarını onarır, avlarını ayıklar ve satışa hazırlar.';
export function balikciKonumu(a){
 if(a.kiyi==='ada'||a.kiyi==='deniz')return 'Deniz kıyısında.';
 if(a.nehir&&a.gol)return 'Su kıyısında.';
 if(a.nehir)return 'Akarsu kıyısında.';
 return a.gol?'Göl kıyısında.':'';
}
export const elleMekanTipleri=[...mekanTipleri,...ekonomiMekanlari,...elleOzelMekanlar].map(([id,ad])=>({id,ad:id==='balikhane'?kulubeAdi:ad})).concat({id:'diger',ad:'Diğer'}).sort((a,b)=>a.ad.localeCompare(b.ad,'tr'));
const mekanOnEkleri=['Ak','Gümüş','Kızıl','Altın','Demir','Yedi','Üç','Mavi','Kara','Yeşil','Yıldız','Ay','Çınar','Sis','Kurt','Yel','Sedir','Bakır','Mercan','Saz','Meşe','Işık','Kuzgun','Kandil','Kırlangıç','Güneş'];
const hanAdlari=['Kandil','Kupa','Kazan','At','Kuzgun','Fener','Ardıç','Çınar','Yolcu','Geyik'];
// Eski kayıtlarda ozellikler bulunmaz. Boş dizi yeni üretimde bilinçli boş seçimdir.
export const yerlesimOzellikleri={
 yol:['Ticaret Yolu Üzerinde','Kervanların yolculuk takvimi yerel pazardaki hareketliliği belirler',['kervan','pazar','han'],['ticaret']],
 sinir:['Sınır Yerleşimi','Sınırdan gelen haberler nöbet düzenini sık sık değiştirir',['nobet','ahir']],
 liman:['Liman Yerleşimi','Gemi yüklerinin boşaltıldığı günlerde kıyı boyunca ticaret canlanır',['liman','gemi','iskele'],['denizcilik','ticaret']],
 garnizon:['Garnizon Yerleşimi','Askerlerin erzak ve teçhizat ihtiyacı yerel ustalara iş sağlar',['garnizon','demirci','nobet'],['zanaat']],
 din:['Dini Merkez','Çevreden gelen hacılar tören günlerinde yerli ailelerin evlerinde ağırlanır',['katedral','tapinak','mabet','han'],['turizm']],
 egitim:['Eğitim Merkezi','Uzak yörelerden öğrenciler burada eğitim görmek için gelir',['akademi','kutuphane']],
 idare:['Yönetim Merkezi','Çevredeki yerleşimlerin temsilcileri anlaşmazlıkları görüşmek üzere burada toplanır',['yonetim','nobet']],
 maden:['Madencilik Yerleşimi','Vardiya değişimlerinde sokaklar ocaklardan dönen madencilerle dolar',['maden','demirci'],['madencilik']],
 kavsak:['Yol Kavşağı','Farklı yönlerden gelen yolcular burada binek değiştirip yollarına devam eder',['ahir','han','kervan'],['ticaret']],
 izole:['İzole Yerleşim','Dışarıdan gelen mal seyrek olduğundan aileler erzaklarını uzun süre saklar',['ambar','marangoz']],
 yeni:['Yeni Kurulmuş Yerleşim','İlk sakinler kalıcı evleri tamamlanana kadar geçici barınaklarda kalır',['marangoz','ambar']],
 antik:['Antik Yerleşim','En eski sokaklarda kuşaklar boyunca onarılmış taş yapılar sıralanır',['kutuphane','tasocagi']],
 buyu:['Büyü Merkezi','Büyü ustaları yeni çıraklar seçmek için düzenli sınavlar yapar',['buyu','simyaci','akademi'],['buyu']],
 lanet:['Lanetli Yerleşim','Geceleri boş evlerden yükselen sesler yüzünden halk gün batınca kepenklerini kapatır',['sifaci','simyaci']],
 harabe:['Kadim Harabeler Üzerine Kurulmuş','Kazı yapanlar zaman zaman eski bir uygarlıktan kalma yeraltı geçitlerine rastlar',['maceraci','kutuphane']],
 kutsal:['Kutsal Topraklar','Halk kutsal saydığı alanlara girerken ziyaretçilerin de yerel törelere uymasını bekler',['mabet','tapinak','sifaci']],
 macera:['Maceracı Merkezi','Yolcular yeni işler bulmak için meydandaki ilanları her sabah kontrol eder',['maceraci','lonca','han'],['zanaat','ticaret']]
};
export function ozellikOnerileri(araziler,n){
 const varMi=(...ids)=>ids.some(id=>araziler.includes(id));
 return [
  ...(varMi('ada','deniz-kiyisi')?['liman']:[]),
  ...(varMi('dag','kanyon','volkanik-arazi','yeralti')?['maden']:[]),
  ...(varMi('vadi','vaha','akarsu-kiyisi')?['yol']:[]),
  ...(varMi('ova','plato')&&n>900?['kavsak']:[]),
  ...(varMi('ada','yeralti','bataklik')?['izole']:[]),
  ...(n>=5001?['idare','egitim']:[])
 ];
}
export function ozellikEkonomisi(ids){
 return {kaynaklar:ids.flatMap(id=>yerlesimOzellikleri[id][3]??[]),
  yogunluk:ids.includes('izole')?'dusuk':ids.some(k=>['yol','liman','kavsak'].includes(k))?'yuksek':'orta'};
}
export function yerleriOlustur(ayar){
 if(ayar.yerUretme===false)return [];
 if(ayar.mekanSurumu!==1)return eskiYerleriOlustur(ayar);
 const rng=rastgele(ayar.tohum+'/mekan-v1'),n=ayar.nufus;
 const pick=rs=>rs[Math.floor(rng()*rs.length)];
 const yeni=ayar.ekonomiEntegrasyonSurumu===1,puan=yeni?ekonomiMekanIhtiyaci(ayar):new Map();
 const kulube=ayar.balikciKulubesiSurumu===1;
 const balikcilik=kulube&&!!balikciKonumu(ayar)&&ayar.gecimKaynaklari?.includes('balikcilik');
 const ids=ayar.ozellikler??[],maceraYeni=ayar.maceraLoncasiSurumu===1,oncelik=ids.map(id=>id==='macera'&&maceraYeni?['macera-loncasi',...yerlesimOzellikleri[id][2]]:yerlesimOzellikleri[id][2]);
 for(const grup of oncelik)for(const kod of grup)puan.set(kod,(puan.get(kod)??0)+8);
 const dinYeni=ayar.dinMekanSurumu===1;
 const katedralUygun=n>=12001&&(ids.includes('din')||(n>=25001?ayar.ekonomi!=='Yoksul':['Rahat','Zengin'].includes(ayar.ekonomi)));
 const adaylar=(yeni?[...mekanTipleri,...ekonomiMekanlari.filter(t=>puan.has(t[0]))]:mekanTipleri).concat(maceraYeni?[maceraLoncaMekani]:[]).concat(dinYeni?dinMekanlari.filter(t=>t[0]==='mabet'?n<=2000:katedralUygun):[]).filter(t=>
  (!kulube||t[0]!=='balikhane'||balikcilik)&&
  (ayar.ozellikler===undefined||!['liman','gemi'].includes(t[0])||ids.includes('liman')&&ayar.kiyi!=='yok')&&
  (n>=t[5]||t[0]==='macera-loncasi'&&ids.includes('macera')||t[0]==='liman'&&ids.includes('liman')||t[0]==='garnizon'&&ids.includes('garnizon')&&n>=81)&&(!t[8]||t[8](ayar))&&(!dinYeni||t[0]!=='tapinak'||n>=401));
 const katsayi=({Yoksul:.8,Mütevazı:1,Rahat:1.1,Zengin:1.25})[ayar.ekonomi]??1;
 const hedef=Math.max(1,Math.min(Math.floor(n/2),Math.max(1,Math.floor(n/12)),ayar.tur==='metropol'?250:100,Math.round((Math.sqrt(n)*.6*katsayi+2)*(yeni?({dusuk:.9,orta:1,yuksek:1.22}[ayar.ticaretYogunlugu]??1):1))));
 const secilen=[];
 const ekle=kod=>{const t=adaylar.find(x=>x[0]===kod);if(t&&secilen.length<hedef&&!secilen.includes(t))secilen.push(t)};
 // Önce her özellik için nüfusa uygun ilk mekanı ayır.
 for(const grup of oncelik)ekle(grup.find(k=>adaylar.some(t=>t[0]===k)));
 if(balikcilik)ekle('balikhane');
 if(dinYeni){if(n<=400)ekle('mabet');else if(katedralUygun)ekle('katedral');else ekle('tapinak');}
 for(const grup of oncelik)for(const k of grup)if(!['mabet','tapinak','katedral'].includes(k))ekle(k);
 if(yeni){ekle('han');for(const k of ayar.gecimKaynaklari??[])ekle(sektorMekan[k]?.[0]);for(const [kod] of [...puan].sort((a,b)=>b[1]-a[1]).slice(0,Math.max(2,Math.ceil(hedef*.35))))ekle(kod);}
 for(const kod of ['han','demirci','magaza',...(ayar.araziler?[...(suVar(ayar)?['iskele']:[]),...(ayar.kiyi!=='yok'?['liman']:[]),...(ayar.orman?['kereste']:[])]:[]),'firin','pazar','tapinak',...(ayar.tarim?['degirmen']:[]),...(suVar(ayar)?['iskele']:[]),...(ayar.kiyi!=='yok'?['liman']:[]),...(ayar.orman?['kereste']:[]),...(ayar.sur?['nobet']:[]),'yonetim'])ekle(kod);
 // Her uygun kategoriye şans tanı, tekrarların miktarını nüfus ve tür ağırlığı belirlesin.
 const kalan=adaylar.filter(t=>!secilen.includes(t));
 while(secilen.length<hedef&&kalan.length){const t=pick(ayar.araziler?kalan.flatMap(t=>Array(cografyaAgirligi(ayar,t[0])).fill(t)):kalan);secilen.push(t);kalan.splice(kalan.indexOf(t),1);}
 const agirlik=adaylar.flatMap(t=>Array(t[6]*(ayar.araziler?cografyaAgirligi(ayar,t[0]):1)+(yeni?Math.min(30,Math.round(puan.get(t[0])??0)):0)).fill(t));
 const tekrar=agirlik.filter(t=>!['yonetim','akademi','lonca','macera-loncasi','karaborsa','katedral'].includes(t[0]));
 while(secilen.length<hedef&&tekrar.length)secilen.push(pick(tekrar));
 const adlar=new Set();
 const yerler=secilen.map((t,i)=>{
  const [tip,tur,kategori,meslek,arac,,,tarif]=t;
  const kulubeMi=kulube&&tip==='balikhane';
  const sorumlu=tip==='yonetim'?(['Şehir','Metropol'].includes(turler[ayar.tur].odk)?'sehir-yoneticisi':turler[ayar.tur].odk==='Köy'?'koy-yoneticisi':'katip'):meslek;
  const sonlar={han:'Hanı',demirci:'Ocağı',magaza:'Ticaret Evi',firin:'Fırını',pazar:'Pazarı',ahir:'Ahırı',derici:'Deri Atölyesi',terzi:'Terzihanesi',yayci:'Yay Atölyesi',mabet:'Mabeti',katedral:'Katedrali',tapinak:'Tapınağı',kutuphane:'Kütüphanesi',kuyumcu:'Mücevherleri',simyaci:'İksir Dükkanı',maceraci:'Macera Dükkanı',karaborsa:'Ticarethanesi',degirmen:'Değirmeni',iskele:'İskelesi',liman:'Limanı',kereste:'Kereste Atölyesi',nobet:'Nöbetliği',garnizon:'Garnizonu',ambar:'Erzak Ambarı',marangoz:'Marangoz Atölyesi',sifaci:'Şifahanesi',hamam:'Hamamı',lonca:'Lonca Evi','macera-loncasi':'Maceracılar Loncası',akademi:'Akademisi',yonetim:'Yönetim Konağı'};
  let ad=pick(mekanOnEkleri)+' '+(tip==='han'?pick(hanAdlari)+' ':'')+(kulubeMi?kulubeAdi:sonlar[tip]??tur);
  if(adlar.has(ad)){let k=2;const ilk=ad;while(adlar.has(ad))ad=ilk+' '+k++;}
  adlar.add(ad);
  const konum=kulubeMi?balikciKonumu(ayar):['iskele','liman'].includes(tip)?kiyiKonumu(ayar):tip==='degirmen'?'Tarım alanlarının yakınında.':tip==='kereste'?'Ormana açılan yol üzerinde.':tip==='yonetim'?'Yerleşimin merkezinde.':tip==='karaborsa'?'Gözden uzak bir ara sokakta.':tip==='nobet'?(ayar.sur?'Sur girişine yakın.':'Ana yolun girişinde.'):pick(['Ana yol üzerinde.','Yerleşimin merkezinde.','Yerleşimin dışına yakın bir sokakta.','Konutların arasındaki bir sokakta.']);
  return {id:'yer-'+(i+1),kisiId:'hane-'+(i+1)+'-1',ad,tip,tur:kulubeMi?kulubeAdi:tur,kategori,meslek:sorumlu,arac,tarif:kulubeMi?kulubeTarifi:tarif,konum,...(tip==='nobet'?{profil:'muhafiz'}:{})};
 });
 if(ayar.altyapiSurumu===1){
  const ids=['kuyu',...(n>=81?['mezarlik']:[]),...(['col','bozkir','akdeniz'].includes(ayar.iklim)?['sarnic']:[]),...(n>=401?['meydan']:[]),...(n>=901?['cesme','talim-alani']:[]),...(n>=5001?['halk-bahcesi','anit','hapishane']:[])];
  for(const tip of ids){const [kod,ad,kategori,meslek,arac,,,tarif]=altyapiMekanlari.find(t=>t[0]===tip);yerler.push({id:'altyapi-'+kod,ad,tip:kod,tur:ad,kategori,meslek,arac,tarif,konum:'Yerleşimin ortak kullanım alanında.',kisiId:null});}
 }
 return yerler;
}
export function dukkanYerlesimDuzeyi(ayar){
 return turler[ayar.tur].dukkan??(ayar.tur==='kasaba'?(ayar.nufus<1500?'Küçük Kasaba':'Büyük Kasaba'):(ayar.nufus<7000?'Küçük Şehir':'Büyük Şehir'));
}
function tedarikSec(liste,sayi,rng,ayar,yer){
 const kaynak=mekanEkonomiUrunleri(ayar,yer),grup=new Set(),kelime=new Map();
 for(const [rs,w] of [[kaynak.yerel,4],[kaynak.ithal,2]])for(const u of rs){
  grup.add(u.grup??ticaretMalGrubu(u));
  for(const k of kaynakId(u.ad).split('-'))if(k.length>=3)kelime.set(k,Math.max(w,kelime.get(k)??0));
 }
 const esit={tahil:/ekmek|un|arpa|bugday|hamur|pilav|corek|borek/,protein:/et|balik|peynir|sut|kuzu|tavuk|yumurta/,sebze:/sebze|mercimek|fasulye|sogan|corba/,meyve:/meyve|elma|uzum|sarap|armut/,metal:/demir|celik|metal|kilic|zirh|balta/,alet:/alet|cekic|kilit|civi/,kumas:/deri|kumas|yun|keten|canta|pelerin/,kereste:/ahsap|tahta|yay|asa|odun/,deniz:/halat|ag|yelken/,buyu:/buyu|iksir|run|tirilsim/};
 const havuz=liste.map(u=>{const ad=kaynakId(u.ad??u.name??'');let w=1;for(const [k,v] of kelime)if(ad.includes(k))w+=v;for(const g of grup)if(esit[g]?.test(ad))w+=2;return {u,w};}),sonuc=[];
 while(sonuc.length<sayi&&havuz.length){let r=rng()*havuz.reduce((n,x)=>n+x.w,0);const i=havuz.findIndex(x=>(r-=x.w)<0);sonuc.push(havuz.splice(Math.max(0,i),1)[0].u)}
 return sonuc;
}
export function mekanUrunleri(ayar,yer,motor,veriler){
 const rng=rastgele(ayar.tohum+'/'+yer.id+'/dukkan-v1');
 const duzey=dukkanYerlesimDuzeyi(ayar);
 if(yer.arac==='han-taverna'||yer.arac==='firin'){
  const kaynak=(yer.arac==='han-taverna'?veriler.han:veriler.firin)[duzey];
  const sayilar=yer.arac==='han-taverna'?[8,5]:[6,5,4,3];
  return {tip:'menu',gruplar:Object.entries(kaynak).map(([ad,liste],i)=>({ad,urunler:ayar.ekonomiEntegrasyonSurumu===1?tedarikSec(liste,sayilar[i],rng,ayar,yer):motor.rastgeleSec(liste,sayilar[i],rng)}))};
 }
 if(!yer.arac)return null;
 const seviye=Object.keys(motor.presets).indexOf(duzey);
 const katalog=motor.shopCatalog(veriler.esyalar,yer.tur).filter(x=>x.minSettlement<=seviye);
 const counts=motor.presets[duzey].map((v,i)=>katalog.some(x=>x.rarity===motor.tiers[i])?Math.max(i===0?1:0,motor.roll(v,rng)):0);
 return {tip:'stok',urunler:ayar.ekonomiEntegrasyonSurumu===1?counts.flatMap((n,i)=>tedarikSec(katalog.filter(x=>x.rarity===motor.tiers[i]),n,rng,ayar,yer)):motor.stok(katalog,counts,rng).items};
}
function haneleriOlustur(nufus, sorumlular, rng) {
  const sayi = (alt, ust) => alt + Math.floor(rng() * (ust - alt + 1));
  const haneler = [];
  let kalan = nufus;
  while (kalan) {
    const sira = haneler.length + 1;
    const isYeri = sorumlular[sira - 1];
    const ayrilacak = Math.max(0, sorumlular.length - sira) * 2;
    const enCok = Math.min(kalan - ayrilacak, 6);
    const aile = enCok > 1 && (Boolean(isYeri) || rng() < 0.87);
    const adet = aile ? sayi(2, enCok) : Math.min(enCok, rng() < 0.72 ? 1 : 2);
    const id = 'hane-' + sira;
    const yetiskinYasi = sayi(adet >= 5 ? 33 : 24, 44);
    const uyeler = Array.from({ length: adet }, (_, i) => {
      const ilkKisi = i === 0;
      const es = aile && i === 1 && adet >= 3;
      const ebeveyn = aile && i === adet - 1 && adet >= 5;
      const cocuk = aile && !ilkKisi && !es && !ebeveyn;
      const yas = ilkKisi ? yetiskinYasi : es ? sayi(yetiskinYasi - 4, yetiskinYasi + 5)
        : ebeveyn ? sayi(yetiskinYasi + 19, 78) : cocuk ? sayi(2, Math.min(17, yetiskinYasi - 18)) : sayi(22, 72);
      return {
        id: id + '-' + (i + 1),
        haneId: id,
        yas,
        cinsiyet: rng() < 0.5 ? 'Kadın' : 'Erkek',
        haneRolu: ilkKisi ? 'ilk' : es ? 'es' : ebeveyn ? 'ebeveyn' : cocuk ? 'cocuk' : 'arkadas',
        yerId: ilkKisi ? isYeri?.id : undefined
      };
    });
    haneler.push({ id, aile, uyeler });
    kalan -= adet;
  }
  return haneler;
}

function turHaneleriOlustur(ayar,sorumlular){
 const rng=rastgele(ayar.tohum+'/tur-haneleri-v1'),sayi=(a,b)=>a+Math.floor(rng()*(b-a+1));
 const kota=turSayilari(ayar.nufus,ayar.turDagilimi),haneler=[];
 let kalan=ayar.nufus;
 while(kalan){
  const sira=haneler.length+1,isYeri=sorumlular[sira-1];
  let sec=rng()*kalan;
  const tur=sakinTurleri.find(t=>(sec-=kota[t.id])<0);
  const enCok=Math.min(6,kota[tur.id],kalan-Math.max(0,sorumlular.length-sira));
  const aile=enCok>1&&(Boolean(isYeri)||rng()<.87);
  const adet=aile?sayi(2,enCok):Math.min(enCok,rng()<.72?1:2);
  const id='hane-'+sira,ust=tur.max;
  const yas=sayi(adet>=5?33:24,Math.min(ust-20,Math.max(44,Math.round(ust*.45))));
  const esYasi=Math.min(ust,Math.max(20,yas+sayi(-4,5)));
  const uyeler=Array.from({length:adet},(_,i)=>{
   const ilk=i===0,es=aile&&i===1&&adet>=3,ebeveyn=aile&&i===adet-1&&adet>=5,cocuk=aile&&!ilk&&!es&&!ebeveyn;
   return {id:id+'-'+(i+1),haneId:id,turId:tur.id,yas:ilk?yas:es?esYasi:ebeveyn?sayi(yas+19,ust):cocuk?sayi(2,Math.min(17,yas-18,adet>=3?esYasi-18:17)):sayi(22,Math.round(ust*.9)),
    cinsiyet:rng()<.5?'Kadın':'Erkek',haneRolu:ilk?'ilk':es?'es':ebeveyn?'ebeveyn':cocuk?'cocuk':'arkadas',yerId:ilk?isYeri?.id:undefined};
  });
  haneler.push({id,aile,turId:tur.id,uyeler});
  kota[tur.id]-=adet;kalan-=adet;
 }
 return haneler;
}

// Özet v1: özgün, birbiriyle birleştirilebilen anlatım havuzları.
// Her sınıfta beş özgün ana betimleme, bağlı grupta altı ikinci betimleme.
// Kayıtların tohumları, mekanları, kimlikleri ve eski özet sürümleri korunur.
const ozetIklim = {
 ekvatoral:['nemli',[
  'Sıcak ve nemli hava yıl boyunca etkisini korur','Yağmurlar çoğu zaman günün sıcak saatlerinden sonra bastırır','Mevsimler sıcaklık farkından çok yağışın yoğunluğuyla ayırt edilir','Havada hissedilen nem, günlük işleri ve yolculukları etkiler','Sıcaklık yılın tamamına yayıldığından belirgin bir soğuk mevsim yaşanmaz']],
 savan:['mevsimlik',[
  'Yağmurlu ve kurak dönemler yılın düzenini belirler','Uzun kurak haftaların ardından gelen yağmurlar büyük değişim yaratır','Sıcak günlerin arasında belirgin yağış mevsimleri yaşanır','Halk yağmurların başlangıcını dikkatle takip eder','Sıcak mevsimlerde suyun bolluğu ve azlığı birbirini izler']],
 muson:['nemli',[
  'Mevsimlik rüzgârlar kimi zaman günlerce süren sağanaklar getirir','Yılın belirli aylarında yağmurlar günlük hayatın temposunu değiştirir','Kurak haftaları yoğun yağışların bastırdığı dönemler takip eder','Yağış mevsimi yaklaştığında haneler hazırlığa başlar','Yılın hareketli dönemlerini değişen rüzgârlar ve yağmur belirler']],
 col:['kurak',[
  'Seyrek yağışlar ve uzun kurak dönemler suyu değerli kılar','Günlük işler çoğu zaman serin saatlere bırakılır','Açık havada güneşin etkisi güçlü, yağmurun gelişi seyrektir','Uzun süre yağış görülmediğinde suyun dikkatle kullanılması gerekir','Kuraklık günlük yaşamın en belirgin koşullarından biridir']],
 bozkir:['kurak',[
  'Yağışların sınırlı oluşu kurak dönemlere karşı hazırlık gerektirir','Rüzgârın etkili olduğu açık günler sık yaşanır','Yarı kurak mevsimler su tüketiminin düzenlenmesini gerektirir','Kurak geçen haftaların ardından gelen yağmurlar önem taşır','Mevsimlerin değişimi sıcaklık kadar yağışın seyrekliğiyle hissedilir']],
 akdeniz:['mevsimlik',[
  'Sıcak ve kurak yazları daha serin, yağışlı kışlar izler','Yaz aylarında güneş baskınken kışın yağmurlar sıklaşır','Yağışların daha serin aylarda toplanması yılın ritmini belirler','Uzun güneşli yaz günleri ve ılıman kışlar belirgin bir düzen oluşturur','Kış yağmurları ile yazın kuruyan hava arasında keskin bir geçiş yaşanır']],
 'nemli-subtropikal':['nemli',[
  'Sıcak ve nemli yazlar, görece ılıman kışlarla birbirini izler','Yazın ağırlaşan nem ve yağmurlar çalışma saatlerini etkiler','Yılın sıcak bölümünde sağanaklar ve bunaltıcı günler görülür','Ilıman geçen kışların ardından sıcak ve nemli bir dönem başlar','Nemli hava ve sık yağışlı günler mevsimlerin ayırt edici özelliğidir']],
 okyanusal:['nemli',[
  'Sık yağışlar ve değişken bulut örtüsü yılın çoğuna yayılır','Mevsimler arasındaki sıcaklık farkı görece azdır; yağmurlu günler olağandır','Serin esintiler ve aralıklı sağanaklar günlük yaşamın parçasıdır','Güneşli günler yerini kısa sürede bulutlara ve hafif yağmura bırakabilir','Ilıman hava ile uzun nemli dönemler yerleşimin alıştığı hava düzenidir']],
 karasal:['soguk',[
  'Yaz sıcakları ile kış soğuğu arasında belirgin bir fark vardır','Sert kışlar ve sıcak yazlar yıl içinde iki farklı yaşam ritmi doğurur','İlkbahar ve sonbaharda hava kısa sürede değişebilir','Kışın soğuğuna karşı hazırlık, yaz aylarında ise sıcaklık önem kazanır','Mevsimlerin keskin geçişi hanelerin hazırlıklarını yıl içine yaymasına yol açar']],
 subarktik:['soguk',[
  'Uzun soğuk kışlar ve kısa serin yazlar yaşamı şekillendirir','Yılın dar bir bölümünde hava açık alanlarda rahat çalışmaya elverişlidir','Soğuk mevsim uzun sürdüğünden kısa yazlar hazırlıkla değerlendirilir','Hava ısınsa bile serin günler sık görüldüğünden kışa hazırlık ertelenmez','Yazın kısa sürmesi işleri belli aylara sıkıştırır']],
 tundra:['soguk',[
  'Kısa serin yazlar ve uzun kışlar yaşamı sınırlar','Yıl boyunca soğuk baskındır, yalnızca kısa bir dönem belirgin biçimde ılımanlaşır','Kış rüzgârları ve düşük sıcaklıklar günlük işlerin zamanını belirler','Isınan kısa yaz döneminin ardından yeniden uzun soğuklar başlar','Açık alanda geçirilen zaman sıcaklığın elverdiği günlere göre düzenlenir']],
 kutup:['soguk',[
  'Dondurucu soğuk yılın en belirgin koşuludur','Çok düşük sıcaklıklar uzun süre devam eder','Hava, uzun süre açıkta kalmayı zorlaştıracak kadar soğuktur','Yılın büyük bölümünde soğuğa karşı hazırlık zorunludur','Sert hava koşulları hanelerin ısı ve erzak ihtiyacını artırır']],
 dag:['dag',[
  'Yükselti ve bakı nedeniyle kısa mesafelerde hava belirgin biçimde değişebilir','Yüksek ve alçak noktalar arasında sıcaklık farkı hissedilir','Değişken rüzgârlar ve yerel yağışlar yolculukları etkiler','Hava koşulları yükseltiye göre değiştiğinden yakın çevrede bile farklı mevsim özellikleri görülür','Günün farklı saatlerinde yükseklik ve gölge hava sıcaklığını belirgin biçimde değiştirir']]
};
const iklimEtkileri={
 nemli:['Yağmurdan korunmak günlük işlerin önemli bir parçasıdır','Haneler eşyalarını kuru tutmak için önlem alır','Düzenli bakım, nemin yapılara verdiği zararı azaltır','Hava açtığında dışarıdaki işler hızla tamamlanır','Giysilerin kurutulması ve saklanması önem taşır','Yolculuk planları yağışın durumuna göre değişebilir'],
 mevsimlik:['Hane işleri mevsim geçişlerine göre düzenlenir','Su ve erzak hazırlığı yılın farklı dönemlerinde değişir','Yolculuklar elverişli hava koşullarına göre planlanır','Halk yeni mevsim gelmeden bakım işlerini bitirmeye çalışır','Açık alan etkinlikleri mevsimin koşullarına göre zamanlanır','Yağış ve sıcaklığın değişimi hanelerin alışkanlıklarına yön verir'],
 kurak:['Haneler suyun boşa kullanılmamasına özen gösterir','Su kaplarının temizliği ve korunması önemlidir','Yolculuğa çıkmadan önce su hazırlığı yapılır','Serin ve korunaklı alanlar dinlenmek için tercih edilir','Su temininde aksama yaşanmaması için önceden hazırlık yapılır','Sıcak saatlerde yorucu işleri erteleme alışkanlığı vardır'],
 soguk:['Kış hazırlığı haneler için önemli bir uğraştır','Sıcak tutan giysiler ve korunaklı yaşam alanları değer görür','Yolculuk öncesinde ısınma ve erzak hazırlığı yapılır','Soğuk hava nedeniyle bakım işleri elverişli zamanlara bırakılır','Haneler ısı kaybını azaltmak için önlem alır','Güvenli barınma sert hava günlerinde önem kazanır'],
 dag:['Halk hava değişimlerini izlemeye alışmıştır','Yolculuklar yerel hava durumuna göre planlanır','Korunaklı alanlar kötü hava sırasında değer kazanır','Gölge ile güneş arasındaki sıcaklık farkına göre işler düzenlenir','Haneler ani hava değişimlerine karşı hazırlıklı olmaya çalışır','Ulaşım koşulları yakın çevrede bile farklılık gösterebilir']
};
const ozetArazi={
 orman:['dogal', ['Yerleşimin çevresinde ağaçlık alanlar uzanır','Orman açıklıkları yapıların bulunduğu alanlarla iç içedir','Ağaçların oluşturduğu sınırlar yerleşimin görünümünü belirler','Ağaçlık çevre yerleşime korunaklı bir görünüm kazandırır','Yakın çevredeki orman örtüsü yerleşimin doğal sınırlarından biridir']],
 ova:['acik',['Açık düzlükler yerleşime geniş bir görüş alanı sağlar','Yerleşimin çevresindeki düzlükler ufka doğru uzanır','Yapılar, geniş ve görece düz bir arazide yer alır','Çevredeki açıklık uzaklardan gelenleri görmeyi kolaylaştırır','Düz arazi yerleşimin çevresine yayılan yollar için elverişlidir']],
 vadi:['engebe',['Yerleşim, yüksek araziler arasında uzanan bir vadide konumlanır','Vadi yamaçları yerleşimin doğal sınırlarını çizer','Yapılar vadinin elverişli bölümlerine yayılmıştır','Vadi boyunca uzanan geçişler çevreyle bağlantıyı şekillendirir','Yüksek yamaçlar ve vadi tabanı manzaraya hâkimdir']],
 col:['acik',['Çevrede seyrek bitki örtüsüyle kesilen açık ve kurak arazi uzanır','Kurak düzlükler ve çıplak toprak yerleşimin görünümünü belirler','Yerleşimin çevresinde uzun mesafeler boyunca az bitkili alanlar görülür','Çöl dokusu yapılar arasındaki yerleşim düzenini etkiler','Açık kurak arazide korunaklı noktalar ayrı önem taşır']],
 bozkir:['acik',['Kısa otlarla örtülü geniş düzlükler çevreyi belirler','Seyrek ağaçlı otlaklar yerleşimin etrafına yayılır','Çevrede geniş, açık ve yarı kuru arazi görülür','Bozkırın kesintisiz ufku yerleşimi uzaktan görünür kılar','Alçak bitki örtüsü ve açık alanlar yerleşimin çevresine hâkimdir']],
 savan:['acik',['Geniş çayırlar ve aralıklı ağaçlar çevreyi şekillendirir','Seyrek ağaçların arasından uzanan otlaklar açık bir manzara oluşturur','Ağaç kümeleri geniş çayırlık alanlarla birbirinden ayrılır','Yerleşimin çevresinde açık otlaklar ile seyrek ağaçlıklar bulunur','Çimenlik açıklıklar ve tek tük ağaçlar çevrenin ayırt edici unsurudur']],
 tepe:['engebe',['Yumuşak yükseltiler ve alçak noktalar yerleşimin çevresini oluşturur','Yapılar yer yer yükselen arazinin elverişli kesimlerine yayılmıştır','Tepeler çevrede birbirini izler ve manzarayı böler','Yükseltiler arasındaki geçişler yol düzenini etkiler','Yerleşim hafif eğimli arazinin biçimine uyum sağlamıştır']],
 dag:['engebe',['Yüksek yamaçlar ve sarp sırtlar yakın çevreye hâkimdir','Yerleşim dağlık arazinin yapılaşmaya elverişli bölümlerinde kurulmuştur','Dağ sırtları yerleşimin ufkunu belirler','Eğimli arazi ulaşım güzergâhlarını şekillendirir','Yüksek kayalıklar ile dar açıklıklar yerleşime belirgin bir görünüm verir']],
 bataklik:['sulu',['Yumuşak, suya doygun zemin çevrede kesintilere yol açar','Yerleşimin çevresinde sazlık ve bataklık alanlar görülür','Sulu alanlarla daha sağlam zeminler yan yana bulunur','Islak toprak ve sığ su birikintileri çevrenin görünümünü belirler','Bataklık arazide sağlam geçiş noktaları önem taşır']],
 'deniz-kiyisi':['sulu',['Denizle karanın birleştiği kıyı şeridi yerleşimin doğal sınırıdır','Açık deniz manzarası yerleşimin bulunduğu çevreyi tanımlar','Kıyı çizgisinin biçimi yerleşimin yayılabileceği alanı etkiler','Denize yakın konumu yerleşimin çevreyle ilişkisini şekillendirir','Kara ile su arasındaki geçiş bölgesi manzaraya hâkimdir']],
 ada:['sulu',['Su ile çevrili arazi yerleşime doğal bir sınır çizer','Adanın kıyıları ve iç kesimleri farklı manzaralar oluşturur','Yerleşimin bulunduğu kara parçası çevresindeki sulardan ayrı bir görünüm taşır','Adanın şekli ulaşım ve yapılaşma seçeneklerini etkiler','Kıyı şeridi ile iç alanlar yerleşimin doğal çevresini belirler']],
 plato:['acik',['Yüksek ve görece düz arazi geniş bir manzara sunar','Yerleşim, çevresindeki alçak bölgelere göre yüksek bir düzlükte bulunur','Yükseltili açık alan yerleşimin çevresini belirler','Düzlüklerin yüksek bir seviyede olması çevreye ayrı bir görünüm kazandırır','Açık plato arazisi yerleşimin yayılma biçimini etkiler']],
 kanyon:['engebe',['Derin yarıntı ve dik kaya yüzeyleri çevreye hâkimdir','Kanyonun kenarındaki elverişli alanlar yerleşimin konumunu belirler','Dar ve derin doğal geçişler yerleşimin çevresinde dikkat çeker','Yüksek kaya duvarları çevrenin ufkunu sınırlar','Kanyonun biçimi ulaşım güzergâhlarını belirgin biçimde etkiler']],
 'akarsu-kiyisi':['sulu',['Akarsu, yerleşimin doğal çevresinin belirgin bir parçasıdır','Akarsuyun izlediği hat yerleşimin yayılma biçimini etkiler','Su boyunca uzanan kıyı kesimleri çevrenin görünümünü belirler','Yerleşim akan suya yakın kurulmuştur','Akarsuyun kıvrımları yerleşimin çevresine biçim verir']],
 'gol-kiyisi':['sulu',['Durgun suyun kıyısı yerleşimin doğal sınırlarından biridir','Gölün açık yüzeyi yerleşime geniş bir manzara sunar','Göl kıyısındaki elverişli alanlar yapılaşmayı şekillendirir','Yerleşim, gölün çevresindeki doğal geçiş bölgesinde bulunur','Kıyı çizgisi ile iç kesimler arasında belirgin bir geçiş görülür']],
 vaha:['dogal',['Çevredeki daha kuru arazinin arasında su bulunan bir alan yer alır','Suyun bulunduğu nokta yerleşimin doğal merkezlerinden biridir','Vahanın çevresindeki açıklıklar ile suya yakın alanlar karşıtlık oluşturur','Su kaynağına yakınlık yerleşimin konumunu belirleyen unsurlardandır','Yerleşim, kurak çevresinde su bulunan korunaklı bir noktaya kurulmuştur']],
 'volkanik-arazi':['engebe',['Volkanik kaya ve farklı renklerdeki taşlar çevreye belirgin bir görünüm verir','Eski volkanik oluşumların bıraktığı kaya dokusu manzarayı şekillendirir','Koyu renkli taşlar ve düzensiz yükseltiler yerleşimin çevresinde görülür','Volkanik arazi, yapıların kurulabileceği alanların biçimini etkiler','Kaya yüzeyleri ve volkanik oluşumlar çevrede dikkat çeker']],
 yeralti:['yeraltı',['Yerleşim kaya kütlelerinin içindeki boşluklara yayılır','Kaya duvarları ve kapalı geçitler yerleşimin çevresini belirler','Doğal veya açılmış yeraltı alanları yapıların sınırlarını oluşturur','Yerleşimin karakterini taş tavanlar ve korunaklı geçişler belirler','Kapalı boşluklar ve onları birbirine bağlayan geçitler yerleşimin temelini oluşturur']]
};
const araziEtkileri={
 dogal:['Doğal çevrenin korunması hanelerin günlük kararlarını etkiler','Yer seçimi çevredeki doğal olanaklar düşünülerek yapılmıştır','Çevreyi tanıyanlar geçişler konusunda deneyimlidir','Yerleşim büyüdükçe doğal sınırlar dikkate alınır','Yakın çevredeki farklı zeminler ulaşımı etkiler','Elverişli alanlar günlük işlerde daha çok kullanılır'],
 acik:['Açık alanlarda rüzgâr ve hava koşulları kolay hissedilir','Dışarıdan yaklaşanlar genellikle uzak mesafeden fark edilebilir','Yerleşimin büyümesi doğal engeller kadar ulaşım hatlarına da bağlıdır','Arazinin açıklığı çevrenin geniş görünmesini sağlar','Korunaklı alanlar kötü havalarda önem kazanır','Yerleşim çevresindeki açık alanların kullanımını haneler kendi ihtiyaçlarına göre düzenler'],
 engebe:['Geçişlerin ve eğimlerin elverişliliği yol seçimini belirler','Yapılaşma sırasında düz ve sağlam zeminler önem kazanır','Çevreyi iyi tanıyanlar daha kolay geçişleri bilir','Arazinin farklı seviyeleri yerleşim düzenini etkiler','Yük taşıma ve yolculukta arazinin eğimi hesaba katılır','Yerleşimin yayılabileceği alanlar doğal engellerle sınırlanabilir'],
 sulu:['Suya yakın zeminlerin durumu yer seçiminde önem taşır','Kıyı ve iç kesimler arasındaki geçişler ulaşımı etkiler','Su seviyesindeki değişimler dikkatle takip edilir','Sağlam geçiş noktaları çevreyi kullananlar için değerlidir','Yapıların suya yakınlığı kullanım biçimlerini etkiler','Kıyıya ulaşımın elverişli olduğu noktalar önem kazanır'],
 yeraltı:['Hava dolaşımı ve aydınlatma günlük hayat için önemlidir','Kapalı alanlarda ulaşım geçitlerin elverişliliğine bağlıdır','Kaya duvarlarının sağlamlığı yapılaşmada gözetilir','Aydınlatma ihtiyaçları geçişlerin kullanımını belirler','Yapılaşma boşlukların büyüklüğüne ve bağlantılarına göre şekillenir','Geçitlerin bakımı yerleşimin güvenliği açısından önem taşır']
};
const ozetOlcek={
 mezra:['Bir avuç hanenin oluşturduğu küçük yerleşim','Az sayıda hanenin bir araya geldiği mezra','Birkaç hane etrafında şekillenen yerleşim','Küçük ve birbirine yakın hanelerden oluşan mezra','Yalın bir hane topluluğu olarak gelişen mezra'],
 'kucuk-koy':['Birbirine yakın hanelerden oluşan küçük köy','Az sayıda hanenin yaşadığı kırsal yerleşim','Küçük bir topluluğun şekillendirdiği köy','Hanelerin çevreyle yakın ilişki içinde olduğu küçük köy','Kırsal yaşamın belirgin olduğu küçük yerleşim'],
 koy:['Haneler ve temel hizmetler etrafında şekillenen köy','Kırsal bir yaşam düzenine sahip köy','Yerel ihtiyaçların etrafında gelişen köy','Küçük üreticiler ve hanelerin oluşturduğu köy','Çevresiyle yakın bağ kuran köy'],
 'kucuk-kasaba':['Çevresindeki yerleşimlerle ilişkili küçük kasaba','Hanelerle işyerlerinin bir arada bulunduğu küçük kasaba','Yerel hizmetlerin toplandığı küçük kasaba','Çevre yollarıyla bağlantı kuran küçük kasaba','Kırsal ve kentsel yaşamın buluştuğu küçük kasaba'],
 'buyuk-kasaba':['Çeşitli iş alanlarının bir araya geldiği büyük kasaba','Nüfusu ve işyerleriyle çevresinde öne çıkan kasaba','Hanelerin ve ticari yaşamın iç içe olduğu büyük kasaba','Yerel hizmetlerin çeşitlendiği büyük kasaba','Farklı uğraşlara sahip halkın yaşadığı kasaba'],
 'kucuk-sehir':['Farklı mahalle ve iş alanlarına yayılan küçük şehir','Konutlarla hizmet alanlarını bir araya getiren küçük şehir','Çevresi için önemli bir merkez olan küçük şehir','Kentsel yaşamın belirgin olduğu küçük şehir','Çeşitli mesleklerin bir arada bulunduğu küçük şehir'],
 'buyuk-sehir':['Geniş bir nüfusu barındıran büyük şehir','Çok sayıda farklı uğraşın buluştuğu büyük şehir','Konut ve iş alanlarının genişlediği büyük şehir','Farklı toplulukların yan yana yaşadığı büyük şehir','Kalabalık nüfusuyla çevresinde öne çıkan şehir'],
 metropol:['Geniş bir nüfusa sahip metropol','Çok sayıda farklı yaşam çevresini bir araya getiren metropol','Konut ve iş alanlarının geniş bir alana yayıldığı metropol','Kalabalık halkıyla çok çeşitli ihtiyaçların bir arada bulunduğu metropol','Farklı toplulukların oluşturduğu büyük kentsel merkez']
};
const olcekEtkileri={
 kucuk:['Haneler arasındaki yakın ilişkiler günlük yaşamı şekillendirir','Yerleşimde ortak işler çoğu zaman haneler arasında paylaşılır','Hanelerin birbirinden haberdar olması toplumsal yaşamda önem taşır','Gündelik ihtiyaçlar yerel ilişkilerin temelini oluşturur','Yeni gelenler küçük toplulukta kolayca fark edilir','Komşular arasındaki yardımlaşma günlük yaşamda değer taşır'],
 orta:['Yerel üreticiler ile hizmet sunanların ilişkileri önemlidir','Günlük hayat konutlar ve çalışma alanları arasında geçer','Yerleşimin büyüklüğü farklı uğraşların yan yana gelişmesini sağlar','Yakın çevreyle kurulan ilişkiler halkın gündelik yaşamına yansır','Hanelerin farklı ihtiyaçları yerel iş alanlarını çeşitlendirir','Gün boyunca yerleşimin farklı noktalarında hareketlilik görülür'],
 buyuk:['Farklı mahallelerin kendilerine özgü alışkanlıkları gelişir','Kalabalık nedeniyle yerel topluluklar kendi çevrelerinde daha sık bir araya gelir','Ulaşım ve günlük hizmetlerin düzenlenmesi önem taşır','Hanelerin ve iş alanlarının çeşitliliği günlük yaşamın ritmini belirler','Yerleşimin çeşitli kesimleri günün farklı saatlerinde hareketlenir','Gündelik yaşam mahalleler arasındaki bağlantılara bağlıdır']
};
const ozetMimari={
 'yeraltı':['Kaya içine açılmış hacimler ve sağlamlaştırılmış geçitler yapıları belirler','Kapalı mekânlar taş yüzeylerle bütünleşir','Aydınlatma için korunaklı noktalar ayrılır','Geçitlerin genişliği yapıların kullanım biçimini etkiler','Haneler ısıyı ve havalandırmayı gözeten düzenler kurar','Yapıların yerleşiminde kaya boşluklarının biçimi esas alınır'],
 soguk:['Yapılar ısı kaybını azaltan dar açıklık ve korunaklı girişlerle tasarlanmıştır','Kalın duvarlar ve sıkı kapanan kapılar tercih edilir','Günlük yaşamın büyük bölümü korunaklı iç mekânlarda geçer','Haneler soğuğa karşı yalıtımlı yaşam alanları kullanır','Rüzgârı kesen giriş düzenleri yerleşimin yapılarına yansır','Korunaklı ortak alanlar sert havalarda kullanılır'],
 kurak:['Yapılarda gölge sağlayan girişler ve küçük açıklıklar tercih edilir','Güneşten korunmak için yapılar korunaklı dinlenme alanları barındırır','Haneler sıcak saatlerde serin kalabilecek bölümler oluşturur','Dış mekânların bir bölümünde gölge sağlayan düzenler vardır','Su kapları korunaklı alanlarda muhafaza edilir','Yapılar doğrudan güneşin etkisini azaltacak şekilde düzenlenir'],
 nemli:['Yağmura karşı korunaklı girişler ve suyu uzaklaştıran çatı biçimleri tercih edilir','Yapıların çevresinde suyun uzaklaştırılması için önlemler alınır','Yağışa karşı koruma sağlayan saçaklar yapılarda sıkça görülür','Nemden korunmak için eşyalar kuru alanlarda tutulur','Dış yüzeylerin bakımı ve yağmur suyu tahliyesi önem taşır','Korunaklı girişler günlük yaşamın yağışlı günlerde sürmesini kolaylaştırır'],
 genel:['Yapılar arazinin elverişli bölümlerinde bir araya gelmiştir','Girişler hava ve ulaşım koşulları düşünülerek düzenlenir','Konutların biçimi yerel ihtiyaçlara göre farklılaşır','Yapılar günlük işlerle barınma ihtiyaçlarını birleştirir','Yerleşimin farklı kesimlerinde yapı biçimi değişebilir','Haneler kullanım alanlarını ihtiyaçlarına göre düzenler']
};
const mimariAyrinti={
 'yeraltı':['taş yüzeylerin korunması','geçitlerde yön bulmayı kolaylaştıran işaretler','aydınlatma noktalarının bakımı','kapalı alanlarda hava akışının sağlanması'],
 soguk:['rüzgârdan korunan girişler','ısıyı içeride tutan kapılar','soğuktan etkilenen yapıların bakımı','korunaklı yaşam alanları'],
 kurak:['gün ortasında gölge sağlayan bölümler','su kaplarının korunduğu alanlar','güneşe karşı korunaklı girişler','serin kalabilen iç mekânlar'],
 nemli:['yağmur suyunun uzaklaştırılması','girişlerin kuru tutulması','nemli yüzeylerin bakımı','kapalı eşya saklama alanları'],
 genel:['sağlam zeminlerin kullanımı','günlük işlere ayrılan küçük alanlar','geçişlerin açık tutulması','yapıların düzenli bakımı']
};
const ozetGecmis=[
 'İlk hanelerin ortak bir barınma alanı kurmasıyla başlayan yerleşim zaman içinde bugünkü biçimine ulaşmıştır',
 'Yerel olanakların değerlendirilmesiyle başlayan iskân, yeni hanelerin katılımıyla gelişmiştir',
 'İlk sakinler birlikte yaşamaya uygun bir noktada kalıcı bir topluluk kurmuştur',
 'Yerleşimin kuruluşunda güvenli barınma ve ortak işlerin paylaşılması önemli rol oynamıştır',
 'İlk yapıların çevresinde zamanla yeni yaşam alanları gelişmiştir',
 'Yerleşim tek bir kuruluştan çok birbirini takip eden iskân dönemlerinin ürünüdür',
 'Geçici bir konaklama noktasının kalıcı hanelere dönüşmesiyle yerleşim ortaya çıkmıştır',
 'İlk sakinlerin ortak ihtiyaçlarını karşılamak üzere bir araya gelmesi yerleşimin temelini atmıştır',
 'Küçük yaşam alanlarının birbirine yaklaşması zamanla yerleşimi oluşturmuştur',
 'Yerleşim, çevrenin elverişli koşullarını değerlendiren ilk topluluğun çevresinde büyümüştür'
];
const gecmisIzleri=[
 'bu geçmiş aileler arasında anlatılan hatıralarda yaşatılır','eski yerleşim düzeni bugün dahi yerel anlatılarda anılır','kuruluş dönemine ilişkin farklı aile anlatıları vardır','ilk sakinlerin deneyimleri nesilden nesle aktarılır','bu başlangıç yerleşimin kendine özgü kimliğinin bir parçası olmuştur','yerleşimin gelişimine ilişkin hikâyeler halk arasında anlatılır','ilk dönemden kalan alışkanlıklar yerel hafızada önem taşır','bu gelişim süreci halkın geçmişe bakışını şekillendirir','yerleşimin ilk günleri hakkındaki anlatılar zaman içinde çeşitlenmiştir','kuruluşu hatırlatan hikâyeler topluluğun ortak hafızasında yer alır'
];
const ozetGelenek=[
 'Yeni bir hanenin kurulması komşuların yardımıyla kutlanır','Mevsim değişimlerinde ortak bakım işleri yapılması gelenektir','Misafirlere sıcak bir içecek veya yiyecek sunmak önemsenir','Halk arasında eski hikâyelerin genç kuşaklara anlatılması yaygındır','Özel günlerde komşular arasında küçük armağanlar değiştirilir','Ortak ihtiyaçlar için gönüllü iş paylaşımı yapılır','Haneler belirli günlerde ortak yemekler düzenlemeyi önemser','Bir işe başlarken yakınlardan iyi dilek almak âdettir','Uzun yolculuktan dönenleri karşılamak için aileler bir araya gelir','Gündelik anlaşmazlıkların karşılıklı konuşmayla çözülmesi değer görür'
];
const gelenekNedenleri=[
 'topluluk bağlarını güçlendirmek için','geçmişten gelen alışkanlıkları sürdürmek için','komşuluğu canlı tutmak için','günlük ihtiyaçlarda birbirine destek olmak için','yerel yaşam düzenini sürdürmek için','farklı haneleri bir araya getirmek için','ortak deneyimleri paylaşmak için','yerel kimliği korumak için','yeni kuşaklarla bağı sürdürmek için','haneler arasındaki ilişkileri güçlendirmek için'
];
const ozetKimlik=[
 'Haneler girişlerine kendilerine özgü işaretler yerleştirir','Yerel anlatılarda kuruluş günlerine ilişkin bilmeceler bulunur','Halk, önemli günlerde evlerinin girişlerine renkli bezler asar','Esnaf ve haneler yaptıkları küçük el işlerinde benzer geometrik desenler kullanır','Yolculara anlatılan yerel hikâyelerin farklı sürümleri vardır','Aileler geçmişten kalan küçük nesneleri kuşaktan kuşağa aktarır','Haneler günlük işlerin başlangıcını bildiren kendilerine özgü çağrılar kullanır','Misafirlerin ayrılışında iyi dilekler söylemek yerel bir âdettir','Önemli günlerde ortak yemeklerin farklı haneler tarafından hazırlanması dikkat çeker','Halk arasında çevredeki konumlara verilmiş özgün lakaplar kullanılır'
];
const cografyaGecmisi={
 orman:['İlk sakinler ormanla çevrili korunaklı bir açıklıkta bir araya gelmiştir','Ağaçlık alana yakın yaşamaya başlayan haneler zaman içinde kalıcı bir topluluk oluşturmuştur'],
 ova:['İlk haneler açık arazide elverişli bir noktayı seçerek yerleşimin temelini atmıştır','Düz araziye yerleşen ilk aileler ortak ihtiyaçlarını karşılamak için bir araya gelmiştir'],
 vadi:['Vadideki elverişli geçişlerden yararlanan ilk haneler burada kalıcı bir topluluk kurmuştur'],
 dag:['Dağlık arazide barınmaya uygun bir alan bulan ilk sakinler buraya yerleşmiştir'],
 tepe:['İlk sakinler yükseltiler arasında yaşamaya uygun bir konum seçmiştir'],
 kanyon:['Kanyon çevresindeki elverişli geçişleri bilen ilk sakinler burada haneler kurmuştur'],
 'deniz-kiyisi':['İlk sakinler denize yakın korunaklı bir alanı barınma ve ulaşım için tercih etmiştir'],
 ada:['Adada barınmaya elverişli bir alan bulan ilk topluluk burada kalıcı yerleşime geçmiştir'],
 'akarsu-kiyisi':['İlk haneler akarsuya yakın bir konum seçerek yerleşimin temelini atmıştır'],
 'gol-kiyisi':['Göl çevresinde barınmaya elverişli bir alan bulan haneler zamanla kalıcı bir topluluğa dönüşmüştür'],
 vaha:['Suya erişim sağlayan vaha ilk hanelerin yer seçmesinde belirleyici olmuştur'],
 yeralti:['İlk sakinler kaya içindeki korunaklı alanları barınmak için kullanmış ve zamanla kalıcı bir yerleşim kurmuştur'],
 bozkir:['Açık bozkırda birlikte yaşamaya uygun bir nokta seçen ilk haneler burada kalıcı olmuştur'],
 savan:['Seyrek ağaçlık ve açıklıkların arasındaki elverişli nokta ilk haneleri bir araya getirmiştir'],
 bataklik:['İlk haneler bataklık çevresinde daha sağlam ve güvenli bir zemine yerleşmiştir'],
 plato:['Yüksek düzlükte elverişli bir alan bulan ilk sakinler burada yaşamaya başlamıştır'],
 col:['Kurak çevrede barınmaya uygun bir nokta ilk sakinleri bir araya getirmiştir'],
 'volkanik-arazi':['İlk haneler volkanik kaya oluşumları arasında sağlam bir konum seçmiştir']
};
const ozetSorunlar={
 genel:['ulaşımın aksaması','temel ihtiyaçların gecikmesi','haneler arasında kaynakların paylaşımı','yapıların bakım masrafları','beklenmedik erzak ihtiyacı','yolculukların gecikmesi','alışverişte anlaşmazlıklar','yerleşim çevresindeki geçişlerin bakımı','yeni haneler için uygun alan bulunması','ortak işlerin zamanında tamamlanması'],
 nemli:['nemin yapılara zarar vermesi','uzun yağışların ulaşımı aksatması','eşya ve erzağı kuru tutma ihtiyacı'],
 kurak:['su temininin aksaması','kurak dönemlerin uzaması','su kaynaklarının paylaşımı'],
 mevsimlik:['mevsim geçişine hazırlıksız yakalanmak','yağışın beklenenden erken veya geç gelmesi','mevsimlik işlerin gecikmesi'],
 soguk:['kışlık erzak hazırlığı','sert havada ulaşım','ısıtma kaynaklarının temini'],
 dag:['havanın beklenmedik biçimde değişmesi','yüksek alanlarda ulaşımın aksaması','yerel geçişlerin bakımı'],
 'yeraltı':['geçitlerin bakımı','hava dolaşımını sağlamak','aydınlatma kaynaklarının temini']
};
const ozetEkonomi={
 Yoksul:['Hanelerin alım gücü sınırlıdır ve temel ihtiyaçlar öncelik taşır','Elverişli kaynaklardan tasarruflu biçimde yararlanmak önemlidir','Günlük harcamalar çoğunlukla zorunlu ihtiyaçlara yönelik yapılır'],
 'Mütevazı':['Halk temel ihtiyaçlarını karşılamaya odaklanan mütevazı bir yaşam sürer','Gündelik ekonomi, temel hizmetler ve ölçülü harcamalar çevresinde şekillenir','Haneler ihtiyaçlarını karşılamakla birlikte harcamalarında ölçülü davranır'],
 Rahat:['Hanelerin yaşam koşulları görece rahattır ve zorunlu olmayan ihtiyaçlara da bütçe ayrılabilir','Yerel ekonomi temel ihtiyaçların ötesinde hizmetlere talep oluşturur','Halkın önemli bir bölümü gündelik ihtiyaçlarını görece rahat karşılayabilir'],
 Zengin:['Yerleşimin ekonomik olanakları daha nitelikli hizmetlere ve varlıklara talep yaratır','Ekonomik gücün yüksek oluşu haneler için geniş harcama seçenekleri sunar','Varlıklı yaşam tarzı temel ihtiyaçların ötesinde mal ve hizmetlere olan ilgiyi artırır']
};
const ozetMekan={
 han:'konaklama ve yolcuların ihtiyaçları',demirci:'metal işçiliği',magaza:'gündelik malların temini',firin:'fırıncılık',pazar:'yerel ürünlerin alım satımı',ahir:'bineklerin bakımı',derici:'deri işçiliği',terzi:'terzilik',yayci:'yay ve ok yapımı',mabet:'yerel ibadet',katedral:'bölgesel dini hizmetler',tapinak:'dini hizmetler',kutuphane:'yazılı kayıtların saklanması',kuyumcu:'mücevher işçiliği',simyaci:'simya malzemelerinin ticareti',maceraci:'macera ekipmanlarının temini',karaborsa:'gizli ticaret',degirmen:'değirmencilik',iskele:'su yoluyla ulaşım',liman:'deniz ticareti',kereste:'kereste işçiliği',nobet:'yerel güvenlik',garnizon:'askeri güvenlik',ambar:'erzak depolama',marangoz:'ahşap işçiliği',sifaci:'şifa ve bakım hizmetleri',hamam:'yıkanma ve bakım hizmetleri',lonca:'meslek sahiplerinin örgütlenmesi',akademi:'eğitim ve araştırma',yonetim:'yerel idari hizmetler'
};
const ozetMekanKategorileri=new Set(['Ticaret','Üretim','Zanaat','Konaklama','Yiyecek ve İçecek','Ulaşım']);
const cumle=s=>s.trim().replace(/[.!?]+$/,'')+'.';
const birlestir=rs=>rs.length<2?(rs[0]??''):rs.slice(0,-1).join(', ')+' ve '+rs.at(-1);
export function ozetHavuzSayilari(){
 return {iklim:Object.keys(ozetIklim).length,arazi:Object.keys(ozetArazi).length,tur:Object.keys(ozetOlcek).length,
  iklimVaryant:Object.values(ozetIklim).reduce((n,[g,l])=>n+l.length*iklimEtkileri[g].length,0),
  araziVaryant:Object.values(ozetArazi).reduce((n,[g,l])=>n+l.length*araziEtkileri[g].length,0),
  turVaryant:Object.values(ozetOlcek).reduce((n,l)=>n+l.length*6,0),
  mimariVaryant:Object.entries(ozetMimari).reduce((n,[g,l])=>n+l.length*mimariAyrinti[g].length,0),
  tarihceVaryant:ozetGecmis.length*gecmisIzleri.length,
  gelenekVaryant:ozetGelenek.length*gelenekNedenleri.length};
}
export function yerlesimOzetiOlustur(ayar,yerler){
 // Ayrı tohum: anlatım seçiminin sakinlere veya mekan üretimine yan etkisi yoktur.
 const rng=rastgele(ayar.tohum+'/ozet-v1'),sec=l=>l[Math.floor(rng()*l.length)];
 const tur=ozetOlcek[ayar.tur]??ozetOlcek.koy, olcek=ayar.nufus<=900?'kucuk':ayar.nufus<=5000?'orta':'buyuk';
 const araziler=(ayar.araziler??[]).filter(a=>ozetArazi[a]);
 const ana=sec(araziler.length?araziler:['ova']),[araziGrup,araziCumleleri]=ozetArazi[ana];
 const [iklimGrup,iklimCumleleri]=ozetIklim[ayar.iklim]??ozetIklim.okyanusal;
 const yeraltinda=araziler.includes('yeralti');
 const iklimMetni=yeraltinda?'Yeryüzünde '+sec(iklimCumleleri).replace(/^./,c=>c.toLocaleLowerCase('tr')):sec(iklimCumleleri);
 const giris=sec(tur)+', '+new Intl.NumberFormat('tr-TR').format(ayar.nufus)+' kişiye ev sahipliği yapar';
 const cevre=sec(araziCumleleri);
 const diger=araziler.filter(a=>a!==ana);
 const digerMetin=diger.length?'Coğrafyanın diğer unsurları arasında '+birlestir(diger.map(a=>araziTurleri[a].toLocaleLowerCase('tr')))+' bulunur':'';
 const mimariGrup=yeraltinda?'yeraltı':(ozetMimari[iklimGrup]?iklimGrup:'genel');
 const mimari=sec(ozetMimari[mimariGrup])+'; özellikle '+sec(mimariAyrinti[mimariGrup])+' önemsenir';
 const tipler=[...new Set(yerler.filter(y=>ozetMekanKategorileri.has(y.kategori)&&ozetMekan[y.tip]&&y.tip!=='karaborsa').map(y=>y.tip))];
 const yerelTipler=tipler.filter(t=>['iskele','liman','kereste','degirmen','ahir','derici','marangoz'].includes(t));
 // Geçim unsuru yalnızca ayara veya gerçekten üretilen mekana dayanır.
 // İki farklı tip seçilir; özel isim yazılmaz ki sonradan ad düzenlemesi özeti bozmasın.
 const secilen=[];while(tipler.length&&secilen.length<2){const yerel=yerelTipler.filter(t=>tipler.includes(t));const tip=sec(secilen.length===0&&yerel.length?yerel:tipler);secilen.push(ozetMekan[tip]);tipler.splice(tipler.indexOf(tip),1)}
 if(ayar.tarim)secilen.unshift('tarım');
 const gecim=secilen.length?sec([
  'Yerleşimde '+birlestir(secilen)+' günlük ekonomide yer tutar',
  'Yerel geçimde '+birlestir(secilen)+' öne çıkar',
  'Halkın uğraşları arasında '+birlestir(secilen)+' bulunur'
 ]):'Haneler gündelik ihtiyaçlarını kendi olanakları ve karşılıklı yardımlaşma ile karşılar';
 const ekonomik=sec(ozetEkonomi[ayar.ekonomi]??ozetEkonomi['Mütevazı']);
 const savunma=ayar.sur?'Yerleşim surlarla çevrilidir':'';
 const gelenekTemel=sec(ozetGelenek);
 const gelenek=gelenekTemel+'; halk bunu '+sec(gelenekNedenleri)+' yaşatır';
 const sorun=sec([...ozetSorunlar.genel,...ozetSorunlar[yeraltinda?'yeraltı':iklimGrup]]);
 const motifler=[/yemek|yiyecek/,/hikâye|anlatı/,/misafir|yolculuktan/,/armağan|nesne/,/bakım|ortak iş/,/iyi dilek/];
 const kimlik=sec(ozetKimlik.filter(k=>!motifler.some(m=>m.test(gelenekTemel.toLocaleLowerCase('tr'))&&m.test(k.toLocaleLowerCase('tr')))));
 const tarih=sec([...ozetGecmis,...(cografyaGecmisi[ana]??[]),...(cografyaGecmisi[ana]??[])])+'; '+sec(gecmisIzleri);
 // Üç okunabilir paragraf. Tarihçe ve sorunlar anlatı kancasıdır, olay kaydı değildir.
 return [[giris,cevre,digerMetin,sec(araziEtkileri[araziGrup]),iklimMetni,yeraltinda?'Yeraltında günlük yaşam daha çok barınma, hava dolaşımı ve aydınlatmaya bağlıdır':sec(iklimEtkileri[iklimGrup])],
 [mimari,savunma,...(ayar.ozellikler??[]).map(k=>yerlesimOzellikleri[k][1]),ayar.ekonomiOzetSurumu===1&&Array.isArray(ayar.gecimKaynaklari)?ekonomiOzetMetni(ayar):gecim,ekonomik],
 [tarih,sec(olcekEtkileri[olcek]),gelenek,kimlik,'Halkın kaygıları arasında '+sorun+' bulunur']]
 .map(p=>p.filter(Boolean).map(cumle).join(' ')).join('\n\n');
}

const sektorMeslek={tarim:['ciftci','tarim-iscisi','bahcivan','harmanci'],hayvancilik:['besici','coban','sutcu','arici'],balikcilik:['balikci','balik-isleyicisi','balik-saticisi'],ormancilik:['oduncu','keresteci','recine-toplayicisi'],madencilik:['madenci','cevher-ayirici','tas-ocagi-iscisi'],zanaat:['demirci','dokumaci','marangoz','comlekci'],ticaret:['pazarci','tuccar','hamal'],denizcilik:['denizci','liman-iscisi','halatci'],turizm:['hanci','rehber','asci'],buyu:['simyaci','buyulu-esya-ustasi','iksir-ustasi']};
const mekanIsleri={'macera-loncasi':['katip','lonca-yoneticisi'],han:['asci','oda-gorevlisi','mutfak-gorevlisi','tavernaci'],firin:['firinci','pastaci'],liman:['liman-iscisi','hamal','denizci'],iskele:['hamal','kayikci'],maden:['madenci','cevher-ayirici'],ciftlik:['tarim-iscisi','ciftci'],mandira:['besici','sutcu'],balikhane:['balikci','balik-isleyicisi'],garnizon:['asker','muhafiz'],tapinak:['tapinak-gorevlisi','rahip'],yonetim:['katip','belediye-gorevlisi'],kervan:['kervan-gorevlisi','hamal'],gemi:['gemi-ustasi','kalafatci'],pazar:['pazarci','hamal'],magaza:['tuccar','hamal'],ambar:['hamal','hububat-tuccari']};
function ekonomiIsleriAta(ayar,yerler,haneler){
 const rng=rastgele(ayar.tohum+'/ekonomi-isleri-v1'),sec=rs=>rs[Math.floor(rng()*rs.length)];
 const uygun=haneler.flatMap(h=>h.uyeler).filter(k=>k.yas>=18&&!k.yerId);
 const bos=new Set(uygun);
 for(const y of yerler){
  const adet=Math.min(12,Math.max(1,Math.round((['liman','maden','garnizon','ciftlik','gemi','kervan'].includes(y.tip)?3:1)*Math.sqrt(ayar.nufus/400+1)*(ayar.ticaretYogunlugu==='yuksek'?1.25:1))));
  const aile=haneler[Number(y.id.slice(4))-1]?.uyeler??[];
  for(let i=0;i<adet&&bos.size;i++){
   let k=aile.find(k=>bos.has(k)&&rng()<.45);
   if(!k){while(uygun.length&&!bos.has(uygun[uygun.length-1]))uygun.pop();if(!uygun.length)break;const j=Math.floor(rng()*uygun.length);k=uygun[j];uygun[j]=uygun[uygun.length-1];uygun.pop();if(!bos.has(k)){i--;continue}}
   bos.delete(k);k.calismaYeriId=y.id;k.ekonomiMeslek=sec(mekanIsleri[y.tip]??[y.meslek]);
  }
 }
 const meslekler=(ayar.gecimKaynaklari??[]).flatMap(k=>sektorMeslek[k]??[]);
 if(meslekler.length)for(const k of bos)if(rng()<.7)k.ekonomiMeslek=sec(meslekler);
}
export function yerlesimOlustur(ayar) {
  const rng = rastgele(ayar.tohum);
  const yerler = yerleriOlustur(ayar);
  const elle = ayar.odkModu==='elle';
  if(elle)for(const yer of yerler)yer.kisiId=null;
  const sorumlular=yerler.filter(y=>!y.id.startsWith('altyapi-'));
  const haneler = elle ? [] : ayar.turDagilimi ? turHaneleriOlustur(ayar,sorumlular) : haneleriOlustur(ayar.nufus, sorumlular, rng);
  if(!elle&&ayar.ekonomiEntegrasyonSurumu===1)ekonomiIsleriAta(ayar,sorumlular,haneler);
  const gecim = [
    ayar.tarim && 'tarım',
    ayar.kiyi !== 'yok' && 'balıkçılık ve kıyı ticareti',
    ayar.nehir && 'nehir taşımacılığı',
    ayar.orman && 'ormancılık',
    ayar.gol && 'göl balıkçılığı',
    araziVar(ayar,'bozkir','savan','plato') && 'hayvancılık'
  ].filter(Boolean);
  const cevre = ayar.araziler ? [...cografyaEtiketleri(ayar).araziler, ...(ayar.sur?['Sur']:[]),...(ayar.ozellikler??[]).map(k=>yerlesimOzellikleri[k][0])] : [
    ayar.kiyi === 'ada' ? 'ada' : ayar.kiyi !== 'yok' && 'deniz kıyısı',
    ayar.nehir && 'nehir', ayar.orman && 'orman', ayar.sur && 'sur'
  ].filter(Boolean);
  return {
    ad: ayar.ad || adOlustur(rng, ayar),
    ayar, yerler, haneler,
    aileSayisi: haneler.reduce((sayi, hane) => sayi + Number(hane.aile), 0),
    cevre: cevre.join(', '),
    tanitim: ayar.ozetSurumu===1 ? yerlesimOzetiOlustur(ayar,yerler) : [
      gecim.length ? 'Başlıca geçim kaynakları ' + gecim.join(', ') + '.' : 'Yerleşim, esnaflık ve yoldan geçenlerle yapılan ticaret sayesinde geçiniyor.',
      iklimTurleri[ayar.iklim]?.tanitim??iklimler[ayar.iklim],
      ayar.mekanSurumu===1?(ayar.sur?'Yerleşim surlarla çevrilidir.':yerler.some(y=>y.tip==='pazar')?'Ana yol yerleşimin içinden geçerek pazara ulaşıyor.':'Yerleşimin merkezinden bir ana yol geçer.'):(ayar.sur ? 'Gelenler ana kapıdaki nöbetçilerin yanından geçiyor.' : 'Ana yol yerleşimin içinden geçerek pazara ulaşıyor.')
    ].join(' ')
  };
}

// Elle girilen değerler üretim ayarlarından ve tohumdan ayrı saklanır.
export function yerlesimKaydiniDuzenle(kayit, alan, yerId, metin) {
  if(!kayit || kayit.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
  const deger=String(metin??'').trim();
  if(!deger)throw new Error('Bu alan boş bırakılamaz.');
  if(deger.length>(alan==='ozet'?6000:80))throw new Error('Girilen metin çok uzun.');
  if(alan==='ad')return {...kayit,ad:deger};
  const duzenlemeler={...kayit.duzenlemeler};
  if(alan==='ozet')duzenlemeler.tanitim=deger;
  else if(alan==='yer'){
    if(!kayitYerleri(kayit).some(y=>y.id===yerId))throw new Error('Mekan bulunamadı.');
    duzenlemeler.yerAdlari={...duzenlemeler.yerAdlari,[yerId]:deger};
  }else if(alan==='bolge'){
    if(typeof yerId!=='string'||!/^bolge-(?:[0-9]|1[0-2])$/.test(yerId))throw new Error('Bölge bulunamadı.');
    duzenlemeler.bolgeAdlari={...duzenlemeler.bolgeAdlari,[yerId]:deger};
  }else throw new Error('Düzenlenebilen bir alan değil.');
  return {...kayit,duzenlemeler};
}
export function kayitDuzenlemeleriniUygula(veri,kayit) {
  for(const yer of kayit.elleYerler??[])if(!veri.yerler.some(y=>y.id===yer.id))veri.yerler.push({...yer});
  const d=kayit.duzenlemeler??{};
  if(kayit.ad)veri.ad=kayit.ad;
  if(typeof d.tanitim==='string')veri.tanitim=d.tanitim;
  veri.bolgeAdlari=d.bolgeAdlari??{};
  for(const yer of veri.yerler)if(typeof d.yerAdlari?.[yer.id]==='string'&&d.yerAdlari[yer.id])yer.ad=d.yerAdlari[yer.id];
  // İşyeri nesneleri aynı referansı kullanır.
  return veri;
}

// Kullanıcı ekleri bütün üretim kiplerinde geçerlidir.
// Açık atamalar, eski el ile bağlantılardan ve üretim varsayılanlarından önceliklidir.
// Etkin bağlantıları tek noktada çöz: aynı kişi iki mekanın sorumlusu olamaz.
function sorumluluklariCoz(yerler,kayit,kisiler=null){
 const yerIndex=new Map(yerler.map(y=>[y.id,y])),sil=new Set(kayit.silinenler?.kisiler??[]);
 const elle=new Map((kayit.elleKisiler??[]).map(k=>[k.id,k]));
 const atamalar=new Map(),kullanilan=new Set();
 const ata=(yerId,kisiId)=>{
  const y=yerIndex.get(yerId),k=kisiler?.get(kisiId)??elle.get(kisiId),g=kayitTamGorevi(kayit,kisiId);
  if(!y||y.tip==='ev'||!kisiId||sil.has(kisiId)||atamalar.has(yerId)||kullanilan.has(kisiId)||kisiler&&!kisiler.has(kisiId)||k&&k.yas<18||g&&!gorevYeriUygun(g,y))return;
  atamalar.set(yerId,kisiId);kullanilan.add(kisiId);
 };
 for(const [y,k] of Object.entries(kayit.mekanSorumlulari??{}))ata(y,k);
 for(const k of [...(kayit.elleKisiler??[])].reverse())ata(k.yerId,k.id);
 for(const y of yerler)ata(y.id,y.kisiId);
 return atamalar;
}
function kayitYerleri(kayit){
 const yerler=yerleriOlustur(kayit.ayar);
 if(kayit.ayar.odkModu==='elle')for(const y of yerler)y.kisiId=null;
 const silYer=new Set(kayit.silinenler?.yerler??[]);
 const rs=[...yerler,...(kayit.elleYerler??[]).map(y=>({...y}))].filter(y=>!silYer.has(y.id));
 const atamalar=sorumluluklariCoz(rs,kayit);
 return rs.map(y=>({...y,kisiId:atamalar.get(y.id)??null}));
}
export function calisanKaydet(kayit,kisiId,yerId,meslek){
 const v=yerlesimOlustur(kayit.ayar),k=[...v.haneler.flatMap(h=>h.uyeler),...(kayit.elleKisiler??[])].find(k=>k.id===kisiId);
 if(!k||k.yas<18||kayit.silinenler?.kisiler?.includes(kisiId))throw new Error('Yetişkin kişi bulunamadı.');
 const yerler=kayitYerleri(kayit),gorev=kayitTamGorevi(kayit,kisiId);
 if(gorev&&(meslek!==undefined||yerId&&!gorevYeriUygun(gorev,yerler.find(y=>y.id===yerId))))throw new Error('Tam zamanlı yönetim veya güvenlik görevi olan kişinin başka bir mesleği ya da uygunsuz işyeri olamaz.');
 if(yerId&&(!yerler.some(y=>y.id===yerId&&y.tip!=='ev')||yerler.some(y=>y.kisiId===kisiId)))throw new Error('Mekan veya çalışan uygun değil.');
 if(meslek!==undefined&&(typeof meslek!=='string'||meslek.length>80))throw new Error('Mesleği kontrol et.');
 return {...kayit,...(yerId!==undefined?{calismaYerleri:{...kayit.calismaYerleri,[kisiId]:yerId}}:{}),...(meslek!==undefined?{meslekDuzenlemeleri:{...kayit.meslekDuzenlemeleri,[kisiId]:meslek.trim()}}:{})};
}
export function mekanSorumlusuAta(kayit,yerId,kisiId){
 if(kayit?.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 const yerler=kayitYerleri(kayit),kisiler=kayit.elleKisiler??[],yer=yerler.find(y=>y.id===yerId);
 const gorev=kayitTamGorevi(kayit,kisiId);if(gorev&&!gorevYeriUygun(gorev,yer))throw new Error('Bu kişi tam zamanlı yönetim veya güvenlik görevlisi.');
 if(!yer||yer.tip==='ev'||yer.kisiId)throw new Error('Bu mekana zaten sorumlu atanmış veya mekan bulunamadı.');
 const elleKisi=kisiler.find(k=>k.id===kisiId);
 const kisi=elleKisi??yerlesimOlustur(kayit.ayar).haneler.flatMap(h=>h.uyeler).find(k=>k.id===kisiId);
 if(!kisi||kisi.yas<18||kayit.silinenler?.kisiler?.includes(kisiId))throw new Error('Yetişkin kişi bulunamadı.');
 if(yerler.some(y=>y.kisiId===kisiId))throw new Error('Bu kişi başka bir mekandan sorumlu.');
 const atamalar=Object.fromEntries(Object.entries(kayit.mekanSorumlulari??{}).filter(([,k])=>k!==kisiId));
 return {...kayit,...(elleKisi?{elleKisiler:kisiler.map(k=>k.id===kisiId?{...k,yerId}:k)}:{}),mekanSorumlulari:{...atamalar,[yerId]:kisiId}};
}
export function elleYerKaydet(kayit,girdi){
 if(kayit?.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 const id=String(girdi.id??''),ad=String(girdi.ad??'').trim(),konum=String(girdi.konum??'').trim(),tarif=String(girdi.tarif??'').trim();
 const t=[...mekanTipleri,...ekonomiMekanlari,...elleOzelMekanlar].find(x=>x[0]===girdi.tip);
 if(!id||!ad||ad.length>80||konum.length>160||tarif.length>2000||(!t&&girdi.tip!=='diger'))throw new Error('Yer bilgilerini kontrol et.');
 if(yerleriOlustur(kayit.ayar).some(y=>y.id===id))throw new Error('Bu yer zaten var.');
 const onceki=kayit.elleYerler??[];
 const balikci=girdi.tip==='balikhane';
 const yer={id,ad,tip:girdi.tip,tur:balikci?kulubeAdi:t?.[1]??'Diğer',kategori:t?.[2]??'Diğer',meslek:t?.[3],arac:t?.[4],konum:konum||(balikci&&balikciKonumu(kayit.ayar))||'Belirtilmedi.',tarif:tarif||(balikci&&kulubeTarifi)||t?.[7]||'Tanım eklenmedi.',kisiId:null};
 return {...kayit,elleYerler:onceki.some(y=>y.id===id)?onceki.map(y=>y.id===id?yer:y):[...onceki,yer]};
}
export function evHaneAta(kayit,evId,haneId=''){
 if(kayit?.tur!=='yerlesim'||!kayitYerleri(kayit).some(y=>y.id===evId&&y.tip==='ev'))throw new Error('Ev bulunamadı.');
 const baglar={...kayit.evHaneleri};
 if(!haneId){delete baglar[evId];return {...kayit,evHaneleri:baglar};}
 if(kayit.silinenler?.haneler?.includes(haneId)||!(kayit.elleHaneler??[]).some(h=>h.id===haneId)&&!yerlesimOlustur(kayit.ayar).haneler.some(h=>h.id===haneId))throw new Error('Hane bulunamadı.');
 if(baglar[evId]&&baglar[evId]!==haneId||Object.entries(baglar).some(([e,h])=>e!==evId&&h===haneId))throw new Error('Ev veya hane zaten başka bir bağlantıya sahip.');
 return {...kayit,evHaneleri:{...baglar,[evId]:haneId}};
}
export function elleHaneKisiKaydet(kayit,tip,girdi){
 if(kayit?.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 const ad=String(girdi.ad??'').trim(),id=String(girdi.id??'');
 if(!ad||ad.length>80||!id)throw new Error('Geçerli bir ad yaz.');
 const haneler=kayit.elleHaneler??[],kisiler=kayit.elleKisiler??[];
 const yaz=(liste,deger)=>liste.some(x=>x.id===id)?liste.map(x=>x.id===id?deger:x):[...liste,deger];
 if(tip==='hane')return {...kayit,elleHaneler:yaz(haneler,{id,ad,aile:!!girdi.aile})};
 if(tip!=='kisi')throw new Error('Geçersiz kayıt türü.');
 const {haneId='',turId,cinsiyet}=girdi,yas=Number(girdi.yas),gorev=kayitTamGorevi(kayit,id),eskiKisi=kisiler.find(k=>k.id===id);
 const yerId=gorev&&eskiKisi?eskiKisi.yerId:(girdi.yerId??''),meslek=gorev&&eskiKisi?eskiKisi.meslek:String(girdi.meslek??'').trim();
 if(!sakinTurleri.some(t=>t.id===turId)||!['Erkek','Kadın'].includes(cinsiyet)||girdi.yas===''||!Number.isInteger(yas)||yas<0||yas>(sakinTurleri.find(t=>t.id===turId)?.max??0)||meslek.length>80)throw new Error('Kişi bilgilerini kontrol et.');
 if(haneId&&(kayit.silinenler?.haneler?.includes(haneId)||!haneler.some(h=>h.id===haneId)&&!yerlesimOlustur(kayit.ayar).haneler.some(h=>h.id===haneId)))throw new Error('Hane bulunamadı.');
 if(yerId&&yas<18)throw new Error('Mekan sorumlusu yetişkin olmalıdır.');
 if(yerId&&!(gorev&&yerId===eskiKisi?.yerId)&&!kayitYerleri(kayit).some(y=>y.id===yerId&&y.tip!=='ev'&&(!y.kisiId||y.kisiId===id)))throw new Error('Mekan bulunamadı veya sorumlusu zaten var.');
 const atamalar=Object.fromEntries(Object.entries(kayit.mekanSorumlulari??{}).filter(([,k])=>k!==id));
 if(yerId&&(!gorev||yerId!==eskiKisi?.yerId))atamalar[yerId]=id;
 else if(gorev)for(const [y,k] of Object.entries(kayit.mekanSorumlulari??{}))if(k===id)atamalar[y]=k;
 const sonuc={...kayit,...(kayit.mekanSorumlulari||Object.keys(atamalar).length?{mekanSorumlulari:atamalar}:{}),...(yas<18&&kayit.yonetimDefteri?{yonetimDefteri:{...kayit.yonetimDefteri,gorevler:kayit.yonetimDefteri.gorevler.filter(g=>g.kisiId!==id)}}:{}),elleKisiler:yaz(kisiler,{id,ad,haneId,yerId,turId,cinsiyet,yas,meslek})};
 return sonuc;
}
// Üretim tohumunu koruyarak otomatik kayıtların tekrar belirmesini engelle.
function silinenleriUygula(veri,kayit){
 const sy=new Set(kayit.silinenler?.yerler??[]),sh=new Set(kayit.silinenler?.haneler??[]),sk=new Set(kayit.silinenler?.kisiler??[]);
 if(!sy.size&&!sh.size&&!sk.size)return;
 veri.yerler=veri.yerler.filter(y=>!sy.has(y.id));
 for(const y of veri.yerler)if(sk.has(y.kisiId))y.kisiId=null;
 const bagimsiz=veri.bagimsizKisiler.filter(k=>!sk.has(k.id));
 for(const h of veri.haneler){
  h.uyeler=h.uyeler.filter(k=>!sk.has(k.id));
  if(sh.has(h.id))for(const k of h.uyeler){k.haneId='';bagimsiz.push(k)}
 }
 veri.haneler=veri.haneler.filter(h=>!sh.has(h.id));
 veri.bagimsizKisiler=bagimsiz;
 for(const k of [...veri.haneler.flatMap(h=>h.uyeler),...bagimsiz]){
  if(sy.has(k.isYeri?.id)){if(!k.elle)k.oncekiIsYeri=k.isYeri;k.isYeri=undefined;k.yerId=''}
  if(sk.size)k.baglar=k.baglar.filter(b=>!sk.has(b.id));
 }
}
// Eski ilişki yedeklerini koru; bu özellik artık arayüzde ve düzenleme akışında yok.
const iliskiTurleri={
 arkadas:['Arkadaş','Arkadaş'],dost:['Yakın Dost','Yakın Dost'],komsu:['Komşu','Komşu'],isortagi:['İş Ortağı','İş Ortağı'],meslektas:['Meslektaş','Meslektaş'],usta:['Usta','Çırak'],cirak:['Çırak','Usta'],rakip:['Rakip','Rakip'],dusman:['Düşman','Düşman'],sevgili:['Sevgili','Sevgili'],es:['Eş','Eş'],eskies:['Eski Eş','Eski Eş'],borclu:['Borçlu','Alacaklı'],alacakli:['Alacaklı','Borçlu'],diger:['Tanıdık','Tanıdık']
};
const iliskiTers={usta:'cirak',cirak:'usta',borclu:'alacakli',alacakli:'borclu'};
function iliskiKisiHaritasi(kayit){
 const sil=new Set(kayit.silinenler?.kisiler??[]);
 return new Map([...yerlesimOlustur(kayit.ayar).haneler.flatMap(h=>h.uyeler),...(kayit.elleKisiler??[])].filter(k=>!sil.has(k.id)).map(k=>[k.id,k]));
}
function iliskiAnahtari(r){return JSON.stringify(r.a<r.b?[r.a,r.b,r.tur]:[r.b,r.a,iliskiTers[r.tur]??r.tur])}
function kisiIliskileriGecerli(kayit,rs){
 if(!Array.isArray(rs)||rs.length>10000)return false;
 if(!rs.length)return true;
 const kisiler=iliskiKisiHaritasi(kayit),ids=new Set(),pairs=new Set();
 return rs.every(r=>{
  if(!yedekNesne(r)||!Object.keys(r).every(k=>['id','a','b','tur','not'].includes(k))||!yedekId(r.id)||!yedekId(r.a)||!yedekId(r.b)||r.a===r.b||!Object.hasOwn(iliskiTurleri,r.tur)||!yedekMetin(r.not,1000)||!kisiler.has(r.a)||!kisiler.has(r.b)||ids.has(r.id))return false;
  const key=iliskiAnahtari(r);if(pairs.has(key))return false;ids.add(r.id);pairs.add(key);return true;
 });
}
export function yerlesimKayitlariniSil(kayit,tip,ids,kisileriDeSil=false){
 if(kayit?.tur!=='yerlesim'||!['yerler','haneler','kisiler','olay'].includes(tip))throw new Error('Geçersiz silme işlemi.');
 const sec=new Set(ids);
 if(!sec.size)return kayit;
 if(tip==='haneler'&&kisileriDeSil){
  // Önce kişileri kaldır: haneler silindikten sonra sakinler bağımsız kayda dönüşür.
  const onceSilinenHaneler=new Set(kayit.silinenler?.haneler??[]);
  const onceSilinenKisiler=new Set(kayit.silinenler?.kisiler??[]);
  const seciliHane=id=>sec.has(id)&&!onceSilinenHaneler.has(id);
  const kisiler=[...yerlesimOlustur(kayit.ayar).haneler.filter(h=>seciliHane(h.id)).flatMap(h=>h.uyeler.map(k=>k.id)),...(kayit.elleKisiler??[]).filter(k=>seciliHane(k.haneId)).map(k=>k.id)].filter(id=>!onceSilinenKisiler.has(id));
  return yerlesimKayitlariniSil(yerlesimKayitlariniSil(kayit,'kisiler',kisiler),'haneler',ids);
 }
 if(tip==='olay')return {...kayit,olaylar:(kayit.olaylar??[]).filter(o=>!sec.has(o.id))};
 const alan={yerler:'elleYerler',haneler:'elleHaneler',kisiler:'elleKisiler'}[tip];
 const elle=new Set((kayit[alan]??[]).map(x=>x.id));
 const eski= kayit.silinenler??{};
 const yeni={...kayit,[alan]:(kayit[alan]??[]).filter(x=>!sec.has(x.id)),silinenler:{...eski,[tip]:[...new Set([...(eski[tip]??[]),...[...sec].filter(id=>!elle.has(id))])]}};
 if(kayit.evHaneleri&&['yerler','haneler'].includes(tip))yeni.evHaneleri=Object.fromEntries(Object.entries(kayit.evHaneleri).filter(([e,h])=>!sec.has(tip==='yerler'?e:h)));
 if(tip==='haneler')yeni.elleKisiler=(kayit.elleKisiler??[]).map(k=>sec.has(k.haneId)?{...k,haneId:''}:k);
 if(tip==='yerler'){
  yeni.elleKisiler=(kayit.elleKisiler??[]).map(k=>sec.has(k.yerId)?{...k,yerId:''}:k);
  yeni.duzenlemeler={...kayit.duzenlemeler,yerAdlari:Object.fromEntries(Object.entries(kayit.duzenlemeler?.yerAdlari??{}).filter(([id])=>!sec.has(id)))};
 }
 if((tip==='yerler'||tip==='haneler')&&kayit.duzenlemeler?.haritaBinalari){
  yeni.duzenlemeler={...yeni.duzenlemeler,haritaBinalari:kayit.duzenlemeler.haritaBinalari.filter(d=>!sec.has(d.id))};
 }
 if(tip==='yerler'||tip==='kisiler'){
  yeni.mekanSorumlulari=Object.fromEntries(Object.entries(kayit.mekanSorumlulari??{}).filter(([yer,kisi])=>!sec.has(tip==='yerler'?yer:kisi)));
  yeni.olaylar=(kayit.olaylar??[]).map(o=>tip==='yerler'&&sec.has(o.yerId)?{...o,yerId:''}:tip==='kisiler'?{...o,kisiIdleri:(o.kisiIdleri??[]).filter(id=>!sec.has(id))}:o);
 }
 if(tip==='yerler'||tip==='kisiler')yeni.calismaYerleri=Object.fromEntries(Object.entries(kayit.calismaYerleri??{}).filter(([k,y])=>tip==='kisiler'?!sec.has(k):true).map(([k,y])=>[k,tip==='yerler'&&sec.has(y)?'':y]));
 if(tip==='kisiler')yeni.meslekDuzenlemeleri=Object.fromEntries(Object.entries(kayit.meslekDuzenlemeleri??{}).filter(([k])=>!sec.has(k)));
 if(tip==='kisiler'&&kayit.yonetimDefteri)yeni.yonetimDefteri={...kayit.yonetimDefteri,gorevler:kayit.yonetimDefteri.gorevler.filter(g=>!sec.has(g.kisiId))};
 if(tip==='kisiler'&&kayit.kisiIliskileri)yeni.kisiIliskileri=kayit.kisiIliskileri.filter(r=>!sec.has(r.a)&&!sec.has(r.b));
 if(tip==='kisiler')yeni.kisiAyrintilari=Object.fromEntries(Object.entries(kayit.kisiAyrintilari??{}).filter(([id])=>!sec.has(id)));
 return yeni;
}
export function elleKayitlariYukle(veri,kayit){
 veri.haneler.push(...(kayit.elleHaneler??[]).map(h=>({...h,elle:true,uyeler:[]})));
 veri.bagimsizKisiler=[];
 const haneler=new Map(veri.haneler.map(h=>[h.id,h]));
 for(const k of kayit.elleKisiler??[]){
  const isYeri=veri.yerler.find(y=>y.id===k.yerId);
  const kisi={...k,elle:true,gosterimAdi:k.ad,isim:{ad:k.ad,tamAd:k.ad},meslek:k.meslek?{ad:k.meslek}:null,baglar:[],isYeri};
  const hane=haneler.get(k.haneId);
  (hane?hane.uyeler:veri.bagimsizKisiler).push(kisi);
 }
 silinenleriUygula(veri,kayit);
 const tumKisiler=new Map([...veri.haneler.flatMap(h=>h.uyeler),...veri.bagimsizKisiler].map(k=>[k.id,k]));
 const atamalar=sorumluluklariCoz(veri.yerler,kayit,tumKisiler),sahipYer=new Map();
 for(const y of veri.yerler){y.kisiId=atamalar.get(y.id)??null;if(y.kisiId)sahipYer.set(y.kisiId,y);}
 for(const k of tumKisiler.values()){
  const y=sahipYer.get(k.id);
  if(k.isYeri!==y){
   if(k.isYeri&&!k.elle)k.oncekiIsYeri=k.isYeri;
   k.isYeri=y;
   if(y)k.elleSorumluluk=true;
  }
  if(k.elle||y||k.yerId)k.yerId=y?.id??'';
 }
 const yerIndex=new Map(veri.yerler.map(y=>[y.id,y]));
 for(const [evId,haneId] of Object.entries(kayit.evHaneleri??{})){
  const ev=yerIndex.get(evId),hane=haneler.get(haneId);
  if(ev?.tip==='ev'&&hane&&veri.haneler.includes(hane)&&!hane.evId){ev.haneId=haneId;hane.evId=evId;}
 }
 for(const k of tumKisiler.values()){
  const id=Object.hasOwn(kayit.calismaYerleri??{},k.id)?kayit.calismaYerleri[k.id]:k.calismaYeriId;
  k.calismaYeri=k.isYeri||yerIndex.get(id)?.tip==='ev'?null:yerIndex.get(id);
  if(k.calismaYeri)(k.calismaYeri.calisanIdleri??=[]).push(k.id);
  if(Object.hasOwn(kayit.meslekDuzenlemeleri??{},k.id)){const ad=kayit.meslekDuzenlemeleri[k.id];k.meslek=ad?{ad}:null;k.meslekDegistirildi=true;}
 }
 veri.aileSayisi=veri.haneler.filter(h=>h.aile).length;
 veri.ekonomiAyar=ekonomiDefteriAyar(kayit);
 if(veri.ekonomiAyar&&typeof kayit.duzenlemeler?.tanitim!=='string'){
  if(veri.ayar.ozetSurumu===1)veri.tanitim=yerlesimOzetiOlustur(veri.ekonomiAyar,veri.yerler);
  else veri.tanitim=ekonomiOzetMetni(veri.ekonomiAyar)+'\n\n'+[iklimTurleri[veri.ayar.iklim]?.tanitim??iklimler[veri.ayar.iklim],seciliYerlesimKonumu(veri.ayar,veri.yerler)].filter(Boolean).join(' ');
 }
 veri.yonetim=yonetimDefteriTaslagi(veri,kayit);
 yonetimMeslekleriniUygula(veri,tumKisiler);
 // Loncanın müdürü ve çalışanları ayrı iş rolleridir; eski genel loncalar değişmez.
 for(const k of tumKisiler.values()){
  if(k.yonetimTamZamanli)continue;
  const mudur=k.isYeri?.tip==='macera-loncasi',calisan=k.calismaYeri?.tip==='macera-loncasi';
  if(mudur||calisan&&!Object.hasOwn(kayit.meslekDuzenlemeleri??{},k.id)){
   const ad=mudur?'Lonca Müdürü':k.ekonomiMeslek==='katip'?'Lonca Kâtibi':'Lonca Görevlisi';
   k.meslek={id:mudur?'lonca-yoneticisi':null,ad,kategori:'Hizmet',calismaYeri:(k.isYeri??k.calismaYeri).ad};k.meslekDegistirildi=true;
  }
 }
 // Bir görevlinin eski işyerine yeni sorumlu atanmışsa eski bağlantı artık etkin değildir.
 for(const k of tumKisiler.values())if(k.isYeri?.kisiId&&k.isYeri.kisiId!==k.id){k.isYeri=undefined;k.yerId='';}
 if(typeof kayit.duzenlemeler?.tanitim!=='string')veri.tanitim+='\n\n'+yonetimOzetMetni(veri.yonetim,tumKisiler);
 return veri;
}

// Kurgu yerleşimler için yönetim ve güvenlik önerileri. Oranlar tarihsel
// istatistik değil, ZE'nin düzenleyebileceği oyun tasarımı varsayımlarıdır.
export const yonetimBicimleri={
 ortak:{ad:'Topluluk Yönetimi',unvan:'Topluluk Sözcüsü',aciklama:'Haneler ortak karar alır; sözcü uzlaşmayı ve gündelik işleri yürütür.'},
 ihtiyar:{ad:'İhtiyar Heyeti',unvan:'Heyet Başkanı',aciklama:'Deneyimli sakinlerin oluşturduğu heyet yerel anlaşmazlıkları ve ortak işleri ele alır.'},
 atanmis:{ad:'Atanmış Yönetici',unvan:'Yerel Yönetici',aciklama:'Üst bir otoritenin atadığı yönetici, yerel düzen ve yükümlülüklerden sorumludur.'},
 feodal:{ad:'Feodal Yönetim',unvan:'Yerel Lord veya Leydi',aciklama:'Toprak sahibinin veya temsilcisinin çevresinde şekillenen yönetimde bağlılık ve yükümlülükler önem taşır.'},
 secimli:{ad:'Seçimli Yönetim',unvan:'Belediye Başkanı',aciklama:'Yerel sakinler belirli aralıklarla yöneticilerini seçer; temsilciler idari işlere katılır.'},
 meclis:{ad:'Kent Meclisi',unvan:'Meclis Başkanı',aciklama:'Mahallelerin ve toplulukların temsilcileri kentin ortak kararlarını görüşür.'},
 lonca:{ad:'Lonca Yönetimi',unvan:'Lonca Meclisi Başkanı',aciklama:'Ticaret ve zanaat loncalarının temsilcileri yerel yönetim üzerinde söz sahibidir.'},
 dini:{ad:'Dini Yönetim',unvan:'Ruhani Yönetici',aciklama:'İnanç kurumunun önderliği toplumsal düzeni ve kamusal kararları yönlendirir.'},
 buyulu:{ad:'Büyülü Yönetim',unvan:'Büyü Meclisi Başkanı',aciklama:'Büyü konusunda yetkin temsilciler yerel idareyi ve büyünün kamusal kullanımını düzenler.'},
 bagimsiz:{ad:'Bağımsız Yönetim',unvan:'Yerleşim Önderi',aciklama:'Yerleşim kararlarını kendi kurallarıyla alır ve dış otoritelere doğrudan bağlı değildir.'}
};
export const guvenlikDurumlari={guvenli:'Güvenli',dengeli:'Dengeli',gergin:'Gergin',tehlikeli:'Tehlikeli'};
export const guvenlikTehditleri={hirsizlik:'Hırsızlık ve asayiş sorunları',yol:'Yol güvenliği',yaratik:'Yabani hayvanlar ve yaratıklar',kacak:'Kaçakçılık',anlasmazlik:'Toplumsal anlaşmazlıklar',dogal:'Doğal afet ve çevre tehlikeleri',buyu:'Kontrolsüz büyü',sinir:'Sınır ve dış tehditler',erzak:'Erzak güvenliği'};
export const yonetimGorevleri={yonetici:'Yönetici',temsilci:'Temsilci / Danışman',komutan:'Muhafız Komutanı',muhafiz:'Muhafız',gonullu:'Gönüllü Nöbetçi'};
export const yonetimGorevAdi=(d,rol,kisi)=>rol==='yonetici'?(d.bicim==='feodal'&&kisi?(kisi.cinsiyet==='Kadın'?'Yerel Leydi':'Yerel Lord'):(yonetimBicimleri[d.bicim]?.unvan??yonetimGorevleri[rol])):yonetimGorevleri[rol];
// Tam zamanlı yönetici ve profesyonel muhafızın görevi mesleğidir.
// Topluluk/heyet/lonca/dini/büyülü önderleri, temsilciler ve gönüllüler mesleklerini sürdürebilir.
export const yonetimTamZamanli=(d,rol)=>['komutan','muhafiz'].includes(rol)||(rol==='yonetici'&&['feodal','atanmis','secimli','meclis','bagimsiz'].includes(d.bicim));
const gorevYeriUygun=(rol,y)=>!y||(rol==='yonetici'?yonetimYeri(y):guvenlikYeri(y));
function kayitTamGorevi(kayit,id){const d=kayit.yonetimDefteri,g=d?.gorevler.find(g=>g.kisiId===id);return g&&yonetimTamZamanli(d,g.rol)?g.rol:null;}
function yonetimMeslekleriniUygula(veri,kisiler){
 const d=veri.yonetim;
 for(const g of d.gorevler){
  const k=kisiler.get(g.kisiId);if(!k||!yonetimTamZamanli(d,g.rol))continue;
  k.yonetimTamZamanli=true;k.yonetimGorev=g.rol;
  // Özgün meslek ve işyeri kayıtlarına dokunma: görev kaldırılırsa geri döner.
  k.yonetimOncekiMeslek=k.meslek;
  if(k.isYeri&&!gorevYeriUygun(g.rol,k.isYeri)){if(k.isYeri.kisiId===k.id)k.isYeri.kisiId=null;k.isYeri=undefined;k.yerId='';k.oncekiIsYeri=undefined;}
  if(k.calismaYeri&&!gorevYeriUygun(g.rol,k.calismaYeri)){k.calismaYeri.calisanIdleri=(k.calismaYeri.calisanIdleri??[]).filter(id=>id!==k.id);k.calismaYeri=undefined;k.calismaYeriId='';}
  const ad=yonetimGorevAdi(d,g.rol,k);
  k.meslek={id:g.rol==='yonetici'?(d.bicim==='feodal'?'yerel-soylu':'koy-yoneticisi'):g.rol==='komutan'?'muhafiz-komutani':'muhafiz',ad,kategori:g.rol==='yonetici'?'Yönetim':'Askeriye ve Güvenlik',calismaYeri:(k.isYeri??k.calismaYeri)?.ad??null};
  k.meslekDegistirildi=true;
  if(g.rol==='yonetici'&&d.bicim==='feodal')k.toplumsalKonum='Soylu';
 }
}

const kanunHavuzu={
 huzur:['Kamu Düzeni','Kamusal alanlarda huzuru bozan davranışlar yerel yönetime bildirilir.'],
 mulk:['Mülkiyet ve Eşya','Başkasına ait eşya ve hayvanlar izinsiz kullanılamaz; anlaşmazlıklar yerel makamca incelenir.'],
 pazar:['Pazar Düzeni','Pazarda açık ölçü ve tartı kullanılır; satış anlaşmazlıkları ilgili yetkiliye iletilir.'],
 nobet:['Ortak Nöbet','Belirlenen gönüllü nöbet ve devriye görevleri topluluk tarafından paylaşılır.'],
 ates:['Yangın Tedbirleri','Açık ateş ve ocaklar gözetimsiz bırakılmaz; ortak su kaynakları kullanılabilir durumda tutulur.'],
 vergi:['Yerel Yükümlülükler','Ortak yolların, yapıların ve hizmetlerin bakımı için belirlenen katkılar yönetime teslim edilir.'],
 su:['Su ve Ortak Kaynaklar','Ortak su kaynaklarını kirletmek veya erişimi engellemek yasaktır.'],
 sur:['Kapı ve Sur Düzeni','Yerleşim giriş ve çıkışlarında görevlilerin duyurduğu yerel kurallar uygulanır.'],
 liman:['Liman Düzeni','Yükler, tekneler ve ticari mallar yerel liman kayıtlarına göre karşılanır.'],
 lonca:['Lonca Düzeni','Lonca atölyeleri ortak meslek kurallarına ve yerel pazar düzenine uyar.'],
 ibadet:['İbadet Alanları','İbadet yerlerinin huzuru ve ziyaretçilerin güvenliği korunur.'],
 buyu:['Büyü Kullanımı','Başkalarını etkileyen veya kamusal tehlike yaratan büyü kullanımı yerel yönetimin incelemesine tabidir.'],
 itiraz:['Uyuşmazlıkların Çözümü','Sakinler anlaşmazlıklarını yöneticiye veya yetkili meclise iletebilir.'],
 erzak:['Erzak Depoları','Ortak erzak ve yardım stokları yetkililerin kayıt ve dağıtım kurallarına göre kullanılır.']
};
const yonetimMeslekleri=new Set(['koy-yoneticisi','sehir-yoneticisi','belediye-gorevlisi','katip','hakim','lonca-yoneticisi','saray-danismani','vezir','elci','kahya']);
const guvenlikMeslekleri=new Set(['muhafiz','muhafiz-komutani','garnizon-komutani','asker','bekci','gozcu','kale-muhafizi','koruma','piyade','suvari','talim-ustasi','zindanci']);
const yonetimYeri=y=>['yonetim','kale'].includes(y?.tip)||y?.kategori==='Yönetim';
const guvenlikYeri=y=>y?.kategori==='Güvenlik'||['nobet','garnizon'].includes(y?.tip);
function yonetimKisileri(veri){return [...veri.haneler.flatMap(h=>h.uyeler),...(veri.bagimsizKisiler??[])].filter(k=>k.yas>=18);}
function yonetimMeslegi(k){return yonetimMeslekleri.has(k.meslek?.id)||yonetimYeri(k.isYeri)||yonetimYeri(k.calismaYeri)||/yönetici|katip|hâkim|hakim|meclis/i.test(k.meslek?.ad??'');}
function guvenlikMeslegi(k){return guvenlikMeslekleri.has(k.meslek?.id)||guvenlikYeri(k.isYeri)||guvenlikYeri(k.calismaYeri)||/muhafız|asker|bekçi|nöbetçi|komutan/i.test(k.meslek?.ad??'');}
export function yonetimOnerileri(veri){
 const a=veri.ekonomiAyar??veri.ayar,n=a.nufus,rs=yonetimKisileri(veri),rng=rastgele(a.tohum+'/yonetim-v1'),g=a.gecimKaynaklari??[],yerler=veri.yerler;
 const sec=l=>l[Math.floor(rng()*l.length)],agirlikli=(havuz)=>sec(havuz.flatMap(([v,w])=>Array(w).fill(v)));
 const bicim=agirlikli(n<=400?[['ortak',5],['ihtiyar',5],['atanmis',2],['feodal',2],['bagimsiz',1]]:
 n<=2000?[['ihtiyar',3],['atanmis',4],['feodal',3],['secimli',2],['meclis',1],['lonca',g.includes('ticaret')?3:0],['dini',yerler.some(y=>['tapinak','mabet','katedral'].includes(y.tip))?2:0]]:
 [['atanmis',3],['feodal',2],['secimli',3],['meclis',4],['lonca',g.includes('ticaret')||a.ticaretYogunlugu==='yuksek'?5:1],['dini',yerler.some(y=>['tapinak','mabet','katedral'].includes(y.tip))?2:0],['buyulu',g.includes('buyu')?3:0],['bagimsiz',1]]);
 const profesyoneller=rs.filter(guvenlikMeslegi);
 const refah=({Yoksul:.7,Mütevazı:1,Rahat:1.15,Zengin:1.35})[a.ekonomi]??1;
 const hedef=Math.min(n,Math.max(1,Math.round(n*(n<=80?.035:n<=900?.018:.012)*refah*(a.ozellikler?.includes('sinir')?1.3:1)*(a.ozellikler?.includes('garnizon')?1.6:1)*(a.ticaretYogunlugu==='yuksek'?1.15:1))));
 const risk=Number(a.sur?-1:1)+Number(a.ekonomi==='Yoksul')*2+Number(a.ticaretYogunlugu==='yuksek')+Number(araziVar(a,'dag','orman','yeralti','kanyon','bataklik'))+Number(n>=5000)+Number(profesyoneller.length>=hedef?-2:0)+Math.floor(rng()*3)-1;
 const guvenlik=risk<=0?'guvenli':risk<=2?'dengeli':risk<=4?'gergin':'tehlikeli';
 const tehditHavuzu=[['hirsizlik',n>=900?4:1],['yol',2],['yaratik',araziVar(a,'orman','dag','bataklik','yeralti')?5:2],['kacak',a.ticaretYogunlugu==='yuksek'||suVar(a)?4:1],['anlasmazlik',a.ekonomi==='Yoksul'?4:2],['dogal',3],['buyu',g.includes('buyu')?4:0],['sinir',a.sur?3:1],['erzak',a.ekonomi==='Yoksul'||['kutup','col','tundra'].includes(a.iklim)?5:1]];
 const tehditler=[];for(let i=0;i<(guvenlik==='guvenli'?1:guvenlik==='dengeli'?2:3);i++){const t=agirlikli(tehditHavuzu.filter(([v])=>!tehditler.includes(v)));if(t)tehditler.push(t);}
 const yasalar=['huzur','mulk','ates','itiraz','su',...(n>=400?['pazar','vergi']:['nobet']),...(a.sur?['sur']:[]),...(yerler.some(y=>y.tip==='liman')?['liman']:[]),...(bicim==='lonca'?['lonca']:[]),...(bicim==='dini'||yerler.some(y=>['tapinak','mabet','katedral'].includes(y.tip))?['ibadet']:[]),...(bicim==='buyulu'||g.includes('buyu')?['buyu']:[]),...(tehditler.includes('erzak')?['erzak']:[])].map(id=>({id,ad:kanunHavuzu[id][0],aciklama:kanunHavuzu[id][1]}));
 const gorevler=[],kullanilan=new Set();
 const ata=(k,rol)=>{if(k&&!kullanilan.has(k.id)){gorevler.push({kisiId:k.id,rol});kullanilan.add(k.id);}};
 const karistir=l=>l.map(k=>({k,z:rng()})).sort((x,y)=>x.z-y.z).map(x=>x.k);
 const liderSira=karistir(rs.filter(k=>!guvenlikMeslegi(k)));
 const uygunLider=k=>bicim==='dini'?/rahip|rahibe|vaiz/i.test(k.meslek?.ad??'')||['tapinak','mabet','katedral'].includes(k.isYeri?.tip):bicim==='lonca'?/lonca|tüccar|pazarcı/i.test(k.meslek?.ad??''):bicim==='buyulu'?/büyü|simyacı/i.test(k.meslek?.ad??''):yonetimMeslegi(k);
 const tamLider=yonetimTamZamanli({bicim},'yonetici');
 const loncaKisileri=rs.some(k=>(k.isYeri??k.calismaYeri)?.tip==='macera-loncasi');
 const liderAdaylari=tamLider?liderSira.filter(k=>gorevYeriUygun('yonetici',k.isYeri)&&gorevYeriUygun('yonetici',k.calismaYeri)):liderSira;
 ata(liderAdaylari.find(uygunLider)??liderAdaylari.find(yonetimMeslegi)??liderAdaylari.find(k=>/soylu|asil/i.test(k.toplumsalKonum??''))??liderAdaylari[0]??(tamLider&&loncaKisileri?null:liderSira[0]??rs[0]),'yonetici');
 const meclis=['ortak','ihtiyar','meclis','lonca','buyulu'].includes(bicim)?(n<=80?2:n<=900?3:n<=5000?4:6):n>=900?2:0;
 const danismanlar=[...liderSira.filter(uygunLider),...liderSira];
 for(const k of danismanlar){if(gorevler.filter(x=>x.rol==='temsilci').length>=meclis)break;ata(k,'temsilci');}
 const askerler=karistir(profesyoneller).filter(k=>!kullanilan.has(k.id));
 if(askerler.length&&n>=400)ata(askerler.find(k=>/komutan/i.test(k.meslek?.ad??''))??askerler[0],'komutan');
 for(const k of askerler)ata(k,'muhafiz');
 // Eksik düzenli kadro yalnızca gönüllü nöbetçi ile tamamlanır; meslekler değiştirilmez.
 let koruma=gorevler.filter(x=>['komutan','muhafiz'].includes(x.rol)).length;
 const gonullu=karistir(rs.filter(k=>!kullanilan.has(k.id)&&!k.isYeri&&!k.calismaYeri));
 const gonulluHedef=Math.min(hedef,Math.max(0,Math.floor(n*.04)));
 for(const k of gonullu){if(koruma>=gonulluHedef)break;ata(k,'gonullu');koruma++;}
 return {surum:1,bicim,guvenlik,hedef,tehditler,yasalar,gorevler,not:''};
}
function yonetimGecerliKisiler(kayit){
 const sil=new Set(kayit.silinenler?.kisiler??[]);
 return new Map([...yerlesimOlustur(kayit.ayar).haneler.flatMap(h=>h.uyeler),...(kayit.elleKisiler??[])].filter(k=>k.yas>=18&&!sil.has(k.id)).map(k=>[k.id,k]));
}
function yonetimDogrula(d,uygun,nufus){
 if(!d||d.surum!==1||!Object.hasOwn(yonetimBicimleri,d.bicim)||!Object.hasOwn(guvenlikDurumlari,d.guvenlik)||!Number.isInteger(d.hedef)||d.hedef<0||d.hedef>Math.max(nufus,uygun.size)||typeof d.not!=='string'||d.not.length>4000)throw new Error('Yönetim ve güvenlik ayarlarını kontrol et.');
 if(!Array.isArray(d.tehditler)||new Set(d.tehditler).size!==d.tehditler.length||d.tehditler.some(x=>!Object.hasOwn(guvenlikTehditleri,x)))throw new Error('Geçersiz tehdit seçimi.');
 if(!Array.isArray(d.yasalar)||d.yasalar.length>80)throw new Error('En fazla 80 yasa kaydedilebilir.');
 const lawIds=new Set(),yasalar=d.yasalar.map(y=>{if(!y||typeof y.id!=='string'||!y.id||y.id.length>180||lawIds.has(y.id)||typeof y.ad!=='string'||!y.ad.trim()||y.ad.trim().length>120||typeof y.aciklama!=='string'||!y.aciklama.trim()||y.aciklama.trim().length>2000)throw new Error('Yasanın adını ve açıklamasını kontrol et.');lawIds.add(y.id);return {id:y.id,ad:y.ad.trim(),aciklama:y.aciklama.trim()};});
 if(!Array.isArray(d.gorevler)||d.gorevler.length>uygun.size)throw new Error('Görev atamalarını kontrol et.');
 const ids=new Set(),tek=new Set(),gorevler=d.gorevler.map(g=>{if(!g||!uygun.has(g.kisiId)||ids.has(g.kisiId)||!Object.hasOwn(yonetimGorevleri,g.rol)||(['yonetici','komutan'].includes(g.rol)&&tek.has(g.rol)))throw new Error('Her kişi bir görev alabilir. Yönetici ve komutan tek kişi olmalıdır.');ids.add(g.kisiId);tek.add(g.rol);return {kisiId:g.kisiId,rol:g.rol};});
 return {surum:1,bicim:d.bicim,guvenlik:d.guvenlik,hedef:d.hedef,tehditler:[...d.tehditler],yasalar,gorevler,not:d.not.trim()};
}
export function yonetimDefteriKaydet(kayit,d){
 if(kayit?.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 return {...kayit,yonetimDefteri:yonetimDogrula(d,yonetimGecerliKisiler(kayit),kayit.ayar.nufus)};
}
export function yonetimDefteriTaslagi(veri,kayit){
 const d=kayit.yonetimDefteri??yonetimOnerileri(veri),ids=new Set(yonetimKisileri(veri).map(k=>k.id));
 return JSON.parse(JSON.stringify({...d,gorevler:d.gorevler.filter(g=>ids.has(g.kisiId))}));
}
export function yonetimSayilari(d){return {idare:d.gorevler.filter(g=>['yonetici','temsilci'].includes(g.rol)).length,muhafiz:d.gorevler.filter(g=>['komutan','muhafiz'].includes(g.rol)).length,gonullu:d.gorevler.filter(g=>g.rol==='gonullu').length};}
function yonetimOzetMetni(d,kisiler){
 const l=d.gorevler.find(g=>g.rol==='yonetici'),k=l?kisiler.get(l.kisiId):null,c=yonetimSayilari(d),sayi=new Intl.NumberFormat('tr-TR');
 return [ 'Yerleşimde '+yonetimBicimleri[d.bicim].ad.toLocaleLowerCase('tr')+' uygulanır',k?yonetimGorevAdi(d,'yonetici',k)+' görevini '+(k.gosterimAdi??k.ad)+' yürütür':'Yönetici henüz belirlenmemiştir','Güvenlik durumu '+guvenlikDurumlari[d.guvenlik].toLocaleLowerCase('tr')+' olarak değerlendirilir',c.muhafiz+c.gonullu?sayi.format(c.muhafiz)+' düzenli muhafız ve '+sayi.format(c.gonullu)+' gönüllü nöbetçi kayıtlıdır':'Henüz güvenlik görevlisi kaydedilmemiştir',d.tehditler.length?'Başlıca güvenlik kaygıları arasında '+birlestir(d.tehditler.map(t=>guvenlikTehditleri[t].toLocaleLowerCase('tr')))+' bulunur':'' ].filter(Boolean).map(cumle).join(' ');
}

function seciliYerlesimKonumu(a,yerler){return a.sur?'Yerleşim surlarla çevrilidir.':yerler.some(y=>y.tip==='pazar')?'Ana yol yerleşimin içinden geçerek pazara ulaşıyor.':'Ana yol yerleşimin içinden geçer.';}

function ortakAyar(veri, uye, isYeri) {
  const { ayar } = veri;
  const baglam = [];
  if (suVar(ayar)) baglam.push('su kaynağı');
  if (ayar.kiyi !== 'yok') baglam.push('liman');
  if(ayar.araziler){
    if(suVar(ayar))baglam.push('balık tedariki');
    if(ayar.orman)baglam.push('orman','avlak');
    if(araziVar(ayar,'orman','ova','vadi','bozkir','savan','tepe','dag','bataklik','plato','kanyon','vaha'))baglam.push('doğal alan');
    if(araziVar(ayar,'vadi','kanyon','dag'))baglam.push('geçit');
    if(araziVar(ayar,'bozkir','savan','ova'))baglam.push('avlak');
  }
  if(ayar.mekanSurumu===1){
    const olgular={iskele:'iskele',liman:'liman',tapinak:'tapınak',garnizon:'garnizon',akademi:'medrese'};
    for(const y of veri.yerler)if(olgular[y.tip])baglam.push(olgular[y.tip]);
  }
  return {
    tohum: ayar.tohum + '/' + uye.id, mod: 'Standart',
    filtreler: {
      tur: uye.turId??'insan', yas: uye.yas, cinsiyet: uye.cinsiyet, yerlesim: turler[ayar.tur].odk,
      ...(isYeri ? { meslek: isYeri.meslek } : uye.ekonomiMeslek?{meslek:uye.ekonomiMeslek}:{}), ekonomikDurum: ayar.ekonomi
    },
    isim: { isimHavuzu: uye.kulturHavuzu??ayar.havuz },
    baglamsalOlgular: baglam
  };
}

// Elle kişi formundaki zarlar, kayda dokunmadan yalnızca alan değeri önerir.
export function elleRastgeleYas(turId,yetiskin=false,rng=Math.random){
 const tur=sakinTurleri.find(t=>t.id===turId);if(!tur)throw new Error('Tür seç.');
 const min=yetiskin?18:0;
 return min+Math.floor(rng()*(tur.max-min+1));
}
export function elleRastgeleMeslek(veri,motor,{turId,cinsiyet,yas,yerId='',onceki=''},rng=Math.random){
 const tur=sakinTurleri.find(t=>t.id===turId);
 if(!tur||!['Erkek','Kadın'].includes(cinsiyet))throw new Error('Tür ve cinsiyet seç.');
 const age=yas===''||yas===undefined?18:Number(yas);
 if(!Number.isInteger(age)||age<18||age>tur.max)throw new Error('Meslek için türe uygun yetişkin yaşı seç.');
 const yer=veri.yerler.find(y=>y.id===yerId);
 if(yer?.tip==='macera-loncasi')return 'Lonca Müdürü';
 if(yer?.meslek){const meslek=motor.secenekler().meslekler.find(m=>m.id===yer.meslek);if(meslek)return meslek.ad;}
 const temel=ortakAyar({...veri,ayar:veri.ekonomiAyar??veri.ayar},{id:'elle-meslek-zar',turId,yas:age,cinsiyet});
 // Kimlik motoru yerleşim ölçeği, ekonomi ve coğrafyanın mevcut meslek havuzunu kullanır.
 // Bazı sonuçlar mesleksizdir; zar özellikle meslek istediği için tekrar seçilir.
 let son='';
 for(let i=0;i<24;i++){
  const kimlik=motor.kimlikUret({...temel,tohum:temel.tohum+'/'+i+'/'+rng(),isim:{elleIsim:'ODK'}});
  if(kimlik.meslek?.ad){son=kimlik.meslek.ad;if(son!==onceki)return son;}
 }
 if(son)return son;
 throw new Error('Uygun bir meslek seçilemedi. Tekrar dene.');
}

function ekonomikKimlik(veri,motor,ayar){
 try{return motor.kimlikUret(ayar)}
 catch(e){
  if(veri.ayar.ekonomiEntegrasyonSurumu!==1||e.code!=='FILTRE'||!ayar.filtreler.meslek)throw e;
  const meslek=motor.secenekler().meslekler.find(m=>m.id===ayar.filtreler.meslek);
  if(!meslek)throw e;
  const filtreler={...ayar.filtreler};delete filtreler.meslek;
  return {...motor.kimlikUret({...ayar,filtreler}),meslek,meslekDegistirildi:true};
 }
}
function kisiOlustur(veri, uye, motor, haneReisi) {
  const isYeri = veri.yerler.find(yer => yer.id === uye.yerId);
  // Yerleşim kayıtlarının önceki sürümdeki isimleri korunur.
  if (isYeri) {
    const kimlik = ekonomikKimlik(veri,motor,ortakAyar(veri, uye, isYeri));
    return { ...uye, ad: kimlik.isim.tamAd, isim: kimlik.isim, meslek: kimlik.meslek, ...(kimlik.meslekDegistirildi?{meslekDegistirildi:true}:{}), ...(soyadiModu(veri.ayar)?{toplumsalKonum:kimlik.toplumsalKonum}:{}), isYeri };
  }
  const isim = motor.isimUret({ tohum: veri.ayar.tohum + '/' + uye.id, turId: uye.turId??'insan', cinsiyet: uye.cinsiyet, isimHavuzu: uye.kulturHavuzu??veri.ayar.havuz, soyadi: haneReisi });
  const kisi={ ...uye, ad: isim.tamAd, isim };
  if((veri.ayar.odkModu||soyadiModu(veri.ayar)) && uye.yas>=18){
    const ayar=ortakAyar(veri,uye);
    const kimlik=ekonomikKimlik(veri,motor,{...ayar,isim:{elleIsim:kisi.ad}});
    if(kimlik.meslekDegistirildi)kisi.meslekDegistirildi=true;
    kisi.meslek=kimlik.meslek;
    if(soyadiModu(veri.ayar))kisi.toplumsalKonum=kimlik.toplumsalKonum;
  }
  return kisi;
}

export const bagEtiketleri = {
  'eş':'Eşi','anne':'Annesi','baba':'Babası','üvey anne':'Üvey annesi','üvey baba':'Üvey babası',
  'çocuk':'Çocuğu','üvey çocuk':'Üvey çocuğu','kardeş':'Kardeşi',
  'büyükanne':'Büyükannesi','büyükbaba':'Büyükbabası','torun':'Torunu',
  'kayınvalide':'Kayınvalidesi','kayınpeder':'Kayınpederi','gelin':'Gelini','damat':'Damadı','ev arkadaşı':'Ev arkadaşı'
};
function aileBaglariniKur(uyeler) {
  const ilk = uyeler[0], es = uyeler.find(u=>u.haneRolu==='es'), ebeveyn = uyeler.find(u=>u.haneRolu==='ebeveyn');
  // Baba hanede biliniyorsa, kültürün oğlu/kızı biçimi gerçek baba adıyla eşleşmelidir.
  if(ebeveyn?.cinsiyet==='Erkek' && ilk.isim.akrabalikSozu && ilk.isim.soyadi){
    ilk.isim = {...ilk.isim,soyadi:ebeveyn.isim.ad,tamAd:[ebeveyn.isim.ad,ilk.isim.akrabalikSozu,ilk.isim.ad].join(' ')};
    ilk.ad = ilk.isim.tamAd;
  }
  // Kişiler benzersiz kimlikleriyle ayırt edilir, görünen ad yalnızca gerçek addır.
  for (const u of uyeler) {
    u.gosterimAdi=u.ad;
    u.baglar = [];
  }
  const bagla = (a,b,rol) => {
    if (!a || !b || a===b || a.baglar.some(r=>r.id===b.id)) return;
    a.baglar.push({ id:b.id, ad:b.ad, gosterimAdi:b.gosterimAdi, yas:b.yas, rol });
  };
  const cocuklar = uyeler.filter(u=>u.haneRolu==='cocuk');
  const ebeveynRolu = kisi => kisi.cinsiyet==='Kadın'?'anne':'baba';
  if(es) { bagla(ilk,es,'eş'); bagla(es,ilk,'eş'); }
  for(const c of cocuklar){
    bagla(ilk,c,'çocuk'); bagla(c,ilk,ebeveynRolu(ilk));
    if(es){
      const uvey=es.yas-c.yas<18;
      bagla(es,c,uvey?'üvey çocuk':'çocuk'); bagla(c,es,(uvey?'üvey ':'')+ebeveynRolu(es));
    }
    for(const k of cocuklar)bagla(c,k,'kardeş');
    if(ebeveyn){bagla(c,ebeveyn,ebeveyn.cinsiyet==='Kadın'?'büyükanne':'büyükbaba');bagla(ebeveyn,c,'torun');}
  }
  if(ebeveyn){
    bagla(ilk,ebeveyn,ebeveynRolu(ebeveyn));bagla(ebeveyn,ilk,'çocuk');
    if(es){bagla(es,ebeveyn,ebeveyn.cinsiyet==='Kadın'?'kayınvalide':'kayınpeder');bagla(ebeveyn,es,es.cinsiyet==='Kadın'?'gelin':'damat');}
  }
  for(const u of uyeler.filter(u=>u.haneRolu==='arkadas'))for(const v of uyeler){bagla(u,v,'ev arkadaşı');bagla(v,u,'ev arkadaşı');}
}

export function haneleriAdlandir(veri, motor) {
  if(veri.ayar.odkModu==='elle')return veri.haneler;
  return veri.haneler.map(hane => {
    const kultur=veri.ayar.havuz;
    const tohum=veri.ayar.tohum+'/'+hane.id+'/kultur';
    const haneKulturu=kultur==='karisik'&&hane.turId&&hane.turId!=='insan'?'fantastik/'+hane.turId:['karisik','ortacag/turki-karisik'].includes(kultur)
      ?motor.kulturHavuzuSec({tohum,kultur,cinsiyetler:[...new Set(hane.uyeler.map(u=>u.cinsiyet))]}):kultur;
    const uyeler = hane.uyeler.map((uye,i)=>{
      const kisiKulturu=motor.kulturHavuzuSec({tohum:tohum+'/eksik',kultur:haneKulturu,cinsiyetler:[uye.cinsiyet]});
      // Eski sabit kültürlü kayıtların isim/tohum düzeni değişmez.
      const ayar=kisiKulturu===kultur?uye:{...uye,kulturHavuzu:kisiKulturu};
      return kisiOlustur(veri,ayar,motor,i===0);
    });
    soyadiAyariniUygula(veri.ayar,hane,uyeler,motor);
    aileBaglariniKur(uyeler);
    const reis = uyeler[0].isim;
    const haneAdi=soyadiModu(veri.ayar)&&hane.aile?uyeler.find(u=>u.isim.soyadi)?.isim.soyadi:null;
    return { ...hane, ad: (haneAdi || reis.soyadi || reis.ad) + ' Hanesi', uyeler };
  });
}

// Eski kayıtların muhafız seçeneği korunur. Yeni kayıtlar dört ayrı kip kullanır.
export const odkModlari=['tum','onemli','isim','yok','elle'];
export function odkModu(ayar){
  return odkModlari.includes(ayar.odkModu)?ayar.odkModu:(ayar.istatistik?'eski':'yok');
}
const onemliMeslekler=new Set(['koy-yoneticisi','sehir-yoneticisi','lonca-yoneticisi','hakim','vezir','saray-danismani','elci','basrahip','rahip','rahibe','tapinak-yoneticisi','hanci','tuccar','buyulu-esya-tuccari']);
export function onemliKisi(kisi){
  return kisi.yas>=18 && (!!kisi.yonetimTamZamanli || !!kisi.isYeri || kisi.meslek?.kategori==='Askeriye ve Güvenlik' || onemliMeslekler.has(kisi.meslek?.id));
}
// Ayar eski kayıtlarda yoksa eski isim biçimi aynen korunur.
export const soyadiModlari=['herkes','onemli','hic'];
export function soyadiModu(ayar){return soyadiModlari.includes(ayar.soyadiModu)?ayar.soyadiModu:null;}
export function soyadiOnemliKisi(kisi){
  return /^(soylu|asil|aristokrat)$/i.test(kisi.toplumsalKonum??'')||onemliKisi(kisi);
}
function soyadiAyariniUygula(ayar,hane,uyeler,motor){
  const mod=soyadiModu(ayar);
  if(!mod)return;
  const hakSahibi=k=>mod==='herkes'||(mod==='onemli'&&soyadiOnemliKisi(k));
  const soyadiUret=k=>motor.aileSoyadiUret({tohum:ayar.tohum+'/'+k.id+'/aile-soyadi',isimHavuzu:k.isim.isimHavuzu,cinsiyet:k.cinsiyet,ad:k.isim.ad});
  const ortak=hane.aile&&uyeler.some(hakSahibi)?soyadiUret(uyeler[0]):null;
  for(const kisi of uyeler){
    const soyadi=hakSahibi(kisi)?(ortak??soyadiUret(kisi)):null;
    kisi.isim=motor.aileIsminiBirlestir(kisi.isim,soyadi);
    kisi.ad=kisi.isim.tamAd;
  }
}
// Yalnızca yetişkinlere SRB'deki uygun hazır profil atanır.
const meslekProfilleri={
  'muhafiz-komutani':'muhafiz-komutani','garnizon-komutani':'muhafiz-komutani',
  asker:'muhafiz',muhafiz:'muhafiz',bekci:'muhafiz','kale-muhafizi':'muhafiz','kervan-muhafizi':'muhafiz',koruma:'muhafiz',piyade:'muhafiz',
  sovalye:'sovalye',casus:'casus',gozcu:'gozcu',eskiya:'haydut',rahip:'rahip',rahibe:'rahip',basrahip:'rahip'
};
export function uygunProfil(kisi){
  return kisi.yas<18?null:(kisi.isYeri?.profil || meslekProfilleri[kisi.meslek?.id] || 'kasabali');
}
export function kisiAyrintilari(veri,kisi,kayit){
  const mod=odkModu(veri.ayar),secim=kayit?.kisiAyrintilari?.[kisi.id];
  const otomatik=!kisi.elle&&kisi.yas>=18 && (mod==='tum'||(mod==='onemli'&&onemliKisi(kisi))||(mod==='eski'&&!!kisi.isYeri?.profil));
  const profilId=(otomatik||secim?.profil===true)?uygunProfil(kisi):null;
  return {profilId,tamKagit:(!kisi.elle&&!['isim','elle'].includes(mod))||!!secim?.kagit||!!profilId};
}
export function kisiAyrintisiKaydet(kayit,kisi,profil=false){
  if(!kayit||kayit.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
  if(!kisi||!kisi.id||profil&&!uygunProfil(kisi))throw new Error('Bu ODK için varlık profili oluşturulamaz.');
  const onceki=kayit.kisiAyrintilari?.[kisi.id]??{};
  return {...kayit,kisiAyrintilari:{...kayit.kisiAyrintilari,[kisi.id]:{...onceki,kagit:true,...(profil?{profil:true}:{})}}};
}
// Tam kağıt yalnızca açıldığında üretilir; aynı tohum ve aile bağları aynı ODK'yı verir.
export function kisiOdkOlustur(veri, kisi, motor) {
  if (kisi.odk) return kisi.odk;
  const ayar = ortakAyar(veri, kisi, kisi.elle?null:kisi.oncekiIsYeri??(kisi.elleSorumluluk?null:kisi.isYeri));
  if(kisi.yonetimTamZamanli){delete ayar.filtreler.meslek;const id=kisi.meslek?.id==='yerel-soylu'?(veri.ayar.nufus>2000?'sehir-yoneticisi':'koy-yoneticisi'):kisi.meslek?.id;if(motor.secenekler().meslekler.some(m=>m.id===id))ayar.filtreler.meslek=id;}
  if (kisi.elle || kisi.elleSorumluluk || !kisi.isYeri) ayar.isim = { elleIsim: kisi.ad };
  const elleMeslek=kisi.elle||kisi.meslekDegistirildi?kisi.meslek?.ad:null;
  if((kisi.elle||kisi.meslekDegistirildi)&&kisi.yas>=18){
    const aday=motor.secenekler().meslekler.find(m=>elleMeslek?m.ad.toLocaleLowerCase('tr')===elleMeslek.toLocaleLowerCase('tr'):m.id===kisi.isYeri?.meslek);
    if(aday)ayar.filtreler.meslek=aday.id;
  }
  let odk;
  try{odk=motor.uret({...ayar,haneIliskileri:kisi.baglar});}
  catch(err){if(!(kisi.elle||kisi.meslekDegistirildi)||!ayar.filtreler.meslek)throw err;delete ayar.filtreler.meslek;odk=motor.uret({...ayar,haneIliskileri:kisi.baglar});}
  if(kisi.elle||kisi.meslekDegistirildi){
    odk.kimlik.isim={...kisi.isim};
    // Tür, yaş, cinsiyet ve ad motora doğrudan filtre olarak verilir. Serbest meslek adı korunur.
    if(elleMeslek&&odk.kimlik.meslek?.ad!==elleMeslek){odk.kimlik.meslek={id:null,ad:elleMeslek,calismaYeri:kisi.isYeri?.ad??null};odk.kimlik.yasamDurumu=null;}
    if(!elleMeslek&&(kisi.meslekDegistirildi||kisi.elle&&!ayar.filtreler.meslek)){
      odk.kimlik.meslek=null;odk.kimlik.eskiMeslek=null;odk.kimlik.meslekDeneyimYili=null;
      if(odk.alanlar){delete odk.alanlar['gunluk.Mesleğindeki Ustalığı'];delete odk.alanlar['gunluk.Mesleğindeki Deneyimi'];}
    }
    else if(!elleMeslek&&odk.kimlik.meslek)kisi.meslek=odk.kimlik.meslek;
  }else{odk.kimlik.isim = { ...kisi.isim };kisi.meslek = odk.kimlik.meslek;}
  if(kisi.yonetimTamZamanli){odk.kimlik.meslek={...kisi.meslek};odk.kimlik.eskiMeslek=null;odk.kimlik.yasamDurumu=null;if(veri.yonetim.bicim==='feodal'&&kisi.yonetimGorev==='yonetici')odk.kimlik.toplumsalKonum='Soylu';}
  if(odk.kimlik.meslek&&(kisi.calismaYeri||(veri.ayar.ekonomiEntegrasyonSurumu===1&&kisi.isYeri)))odk.kimlik.meslek={...odk.kimlik.meslek,calismaYeri:(kisi.isYeri??kisi.calismaYeri).ad};
  kisi.odk = odk;
  return odk;
}

// Aynı adlı haneler filtrede birleşir, gerçek hane kayıtları ve ilişkiler korunur.
export function haneFiltreSecenekleri(haneler) {
 return [...new Set(haneler.map(h=>h.ad))].sort((a,b)=>a.localeCompare(b,'tr'));
}
// Kişi listesinde ekrana sığan tam satırları hesapla. CSS 205 px sütun
// genişliğini, .6rem sütun aralığını ve .55rem iç boşluğunu kullanır.
export function kisiSayfaKapasitesi(genislik,yukseklik,ust=0,rem=16){
 const sutun=Math.max(1,Math.floor((genislik-1.1*rem-2+.6*rem)/(205+.6*rem)));
 const satirBoyu=Math.max(44,2.7*rem+2)+1+.15*rem;
 const kalan=yukseklik-Math.max(0,ust)-6*rem;
 const satir=Math.max(sutun===1?8:9,Math.min(24,Math.floor(kalan/satirBoyu)));
 return Math.min(160,sutun*satir);
}
export function kisileriFiltrele(kisiler,haneIndex,filtreler) {
 const q=(filtreler.kisiler??'').trim().toLocaleLowerCase('tr-TR');
 return kisiler.filter(k=>
  (!q||[k.gosterimAdi,k.ad,k.meslek?.ad,haneIndex.get(k.haneId)?.ad].some(x=>String(x??'').toLocaleLowerCase('tr-TR').includes(q)))&&
  (!filtreler.meslek||(filtreler.meslek==='-'?!k.meslek:k.meslek?.ad===filtreler.meslek))&&
  (!filtreler.tur||(k.turId??'insan')===filtreler.tur)&&
  (!filtreler.yas||filtreler.yas===(k.yas<13?'cocuk':k.yas<18?'ergen':'yetiskin'))&&
  (!filtreler.hane||haneIndex.get(k.haneId)?.ad===filtreler.hane)
 ).sort((a,b)=>a.gosterimAdi.localeCompare(b.gosterimAdi,'tr')||a.id.localeCompare(b.id,'tr'));
}

export const olayKategorileri=['Olay','Ana Görev','Yan Görev'];
export const olayTurleri=['Siyasi','Sosyal','Ticari','Dini','Doğal','Diğer'];
export const olayDurumlari=['Planlanan','Devam Eden','Tamamlanan'];
export function olaylariFiltrele(olaylar,filtreler) {
 return olaylar.filter(o=>(!filtreler.kategori||(o.kategori??'Olay')===filtreler.kategori)&&
  (!filtreler.tur||o.tur===filtreler.tur)&&(!filtreler.durum||o.durum===filtreler.durum));
}
// Olaylar kullanıcıya aittir, yerleşim üreticisinin tohumundan bağımsızdır.
export function olayKaydet(kayit,olay) {
 if(!kayit||kayit.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 const ad=String(olay.ad??'').trim(),tarih=String(olay.tarih??'').trim(),aciklama=String(olay.aciklama??'').trim(),yerId=String(olay.yerId??'');
 if(!ad||!aciklama)throw new Error('Olay adı ve açıklaması boş bırakılamaz.');
 if(ad.length>120||tarih.length>80||aciklama.length>6000)throw new Error('Girilen metin çok uzun.');
 if(!olay.id)throw new Error('Olay kimliği bulunamadı.');
 if(yerId&&!kayitYerleri(kayit).some(y=>y.id===yerId))throw new Error('Mekan bulunamadı.');
 const kategori=olay.kategori??'Olay',tur=olay.tur??'',durum=olay.durum??'',sonuc=String(olay.sonuc??'').trim();
 if(!olayKategorileri.includes(kategori)||(tur&&!olayTurleri.includes(tur))||(durum&&!olayDurumlari.includes(durum)))throw new Error('Geçersiz olay kategorisi, türü veya durumu.');
 if(sonuc.length>6000)throw new Error('Sonuç metni çok uzun.');
 const kisiIdleri=[...new Set(olay.kisiIdleri??[])];
 if(kisiIdleri.length){const ids=new Set([...yerlesimOlustur(kayit.ayar).haneler.flatMap(h=>h.uyeler.map(k=>k.id)),...(kayit.elleKisiler??[]).map(k=>k.id)]);if(kisiIdleri.some(id=>!ids.has(id)||kayit.silinenler?.kisiler?.includes(id)))throw new Error('İlgili kişi bulunamadı.');}
 const deger={id:olay.id,ad,tarih,aciklama,yerId,kategori,tur,durum,sonuc,kisiIdleri};
 const olaylar=kayit.olaylar??[];
 return {...kayit,olaylar:olaylar.some(o=>o.id===deger.id)?olaylar.map(o=>o.id===deger.id?deger:o):[deger,...olaylar]};
}
export function olaySil(kayit,id) {
 if(!kayit||kayit.tur!=='yerlesim')throw new Error('Yerleşim kaydı bulunamadı.');
 return {...kayit,olaylar:(kayit.olaylar??[]).filter(o=>o.id!==id)};
}


// Yedek dosyası kayıtları ve üretim tohumlarını içerir; dışa aktarımda hiçbir kayıt değişmez.
const yedekBicimi='maceracilar-loncasi-yerlesim-defteri';
export function kapakKesiti(w,h){
 const width=Math.min(w,h*2),height=width/2;
 return [(w-width)/2,(h-height)/2,width,height];
}
export function kapakGecerli(data){
 return typeof data==='string'&&data.length<=400000&&/^data:image\/(?:webp;base64,UklGR|jpeg;base64,\/9j\/)[A-Za-z0-9+/]+={0,2}$/.test(data);
}
export function kapakKaydet(liste,id,eski,veri){
 const kayit=liste.find(k=>k.id===id&&k.tur==='yerlesim');
 if(!kayit||kayit.kapak!==eski)throw new Error('Yerleşim veya görsel başka bir sekmede değişmiş. Kaydı yeniden aç.');
 if(veri!==undefined&&!kapakGecerli(veri))throw new Error('Geçersiz yerleşim görseli.');
 const yeni={...kayit};
 if(veri===undefined)delete yeni.kapak;else yeni.kapak=veri;
 return liste.map(k=>k===kayit?yeni:k);
}
export function yerlesimYedegiOlustur(kayitlar,id=null){
 const ids=new Set(id?[id]:kayitlar.map(k=>k.id));
 if(id){for(let onceki=-1;onceki!==ids.size;){onceki=ids.size;for(const k of kayitlar)if(ids.has(k.klasor))ids.add(k.id)}}
 const secilen=kayitlar.filter(k=>ids.has(k.id)).map(k=>({...k,klasor:ids.has(k.klasor)?k.klasor:null}));
 if(!secilen.length)throw new Error('Dışa aktarılacak kayıt yok.');
 if(secilen.length>5000)throw new Error('Yedekte en fazla 5.000 kayıt olabilir. Yerleşimleri ayrı ayrı dışa aktar.');
 return {bicim:yedekBicimi,surum:1,kayitlar:secilen};
}
const yedekNesne=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const yedekMetin=(x,max=10000)=>typeof x==='string'&&x.length<=max;
const yedekId=x=>yedekMetin(x,180)&&x.length>0;
// Map-only changes are record-scoped, optional in old backups and independent of the person/place data.
export function haritaBinaDuzenlemeleriGecerli(rs){
 return Array.isArray(rs)&&rs.length<=1000&&new Set(rs.map(d=>d?.id)).size===rs.length&&rs.every(d=>yedekNesne(d)&&yedekId(d.id)&&Object.keys(d).every(k=>['id','dx','dy','da','sw','sh','kilit','gizli','blok','nokta','kirsal'].includes(k)&& (d.kirsal===undefined||d.kirsal===true&&d.nokta!==undefined&&d.blok===undefined)&& (d.blok===undefined||Number.isSafeInteger(d.blok)&&d.blok>=0&&d.blok<=100000)&&(d.nokta===undefined||Array.isArray(d.nokta)&&d.nokta.length===2&&d.nokta.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000)))&&
  ['dx','dy','da','sw','sh'].every(k=>Number.isFinite(d[k]))&&Math.abs(d.dx)<=100000&&Math.abs(d.dy)<=100000&&Math.abs(d.da)<=Math.PI*2&&d.sw>=.2&&d.sw<=5&&d.sh>=.2&&d.sh<=5&&typeof d.kilit==='boolean'&&typeof d.gizli==='boolean');
}
export function haritaBinaDuzenlemeleriKaydet(kayit,rs){
 if(!haritaBinaDuzenlemeleriGecerli(rs))throw new Error('Harita düzenlemeleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};
 if(rs.length)duzenlemeler.haritaBinalari=rs.map(d=>({...d,...(d.nokta?{nokta:d.nokta.slice()}:{} )}));else delete duzenlemeler.haritaBinalari;
 return {...kayit,duzenlemeler};
}
export function haritaYolDuzenlemeleriGecerli(rs){
 const nokta=p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000);
 return Array.isArray(rs)&&rs.length<=1000&&new Set(rs.map(d=>d?.id)).size===rs.length&&rs.every(d=>d?.noktalar?yedekNesne(d)&&Object.keys(d).every(k=>['id','noktalar','baslangic','bitis','tur','genislik','yeni','sil'].includes(k))&&yedekId(d.id)&&d.id.startsWith('elle-yol-')&&d.yeni===true&&d.sil===false&&Array.isArray(d.noktalar)&&d.noktalar.length>=2&&d.noktalar.length<=40&&d.noktalar.every(nokta)&&[d.baslangic,...(d.bitis===null?[]:[d.bitis])].every(a=>yedekNesne(a)&&Object.keys(a).every(k=>['id','p'].includes(k))&&yedekId(a.id)&&a.id!==d.id&&nokta(a.p))&&JSON.stringify(d.baslangic.p)===JSON.stringify(d.noktalar[0])&&(d.bitis===null||JSON.stringify(d.bitis.p)===JSON.stringify(d.noktalar.at(-1)))&&['ana','sokak','patika'].includes(d.tur)&&Number.isFinite(d.genislik)&&d.genislik>=.25&&d.genislik<=20:yedekNesne(d)&&Object.keys(d).every(k=>['id','a','b','ref','tur','genislik','ara','yeni','sil'].includes(k))&&yedekId(d.id)&&yedekId(d.a)&&yedekId(d.b)&&d.a!==d.b&&Array.isArray(d.ref)&&d.ref.length===2&&d.ref.every(nokta)&&['ana','sokak','patika'].includes(d.tur)&&Number.isFinite(d.genislik)&&d.genislik>=.25&&d.genislik<=20&&(d.ara===null||nokta(d.ara))&&typeof d.yeni==='boolean'&&typeof d.sil==='boolean'&&!(d.yeni&&d.sil)&&(!d.yeni||d.id.startsWith('elle-yol-')));
}
export function haritaYolDuzenlemeleriKaydet(kayit,rs){
 if(!haritaYolDuzenlemeleriGecerli(rs))throw new Error('Yol düzenlemeleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};
 if(rs.length)duzenlemeler.haritaYollari=structuredClone(rs);else delete duzenlemeler.haritaYollari;
 return {...kayit,duzenlemeler};
}
export function haritaSurDuzenlemesiGecerli(d){
 if(!yedekNesne(d)||!Object.keys(d).every(k=>['ref','aktif','tur','ofset','kapilar','kuleler'].includes(k))||typeof d.ref!=='string'||!d.ref.length||d.ref.length>4096||typeof d.aktif!=='boolean'||!['ahsap','tas','tahkim'].includes(d.tur)||!Number.isFinite(d.ofset)||d.ofset< -5||d.ofset>18)return false;
 const liste=(a,max,fn)=>Array.isArray(a)&&a.length<=max&&new Set(a.map(v=>v?.id)).size===a.length&&a.every(fn);
 return liste(d.kapilar,16,g=>yedekNesne(g)&&Object.keys(g).every(k=>['id','ad','genislik'].includes(k))&&yedekId(g.id)&&g.id.startsWith('sur-kapi-')&&typeof g.ad==='string'&&g.ad.trim().length>0&&g.ad.length<=80&&(g.genislik===null||Number.isFinite(g.genislik)&&g.genislik>=14&&g.genislik<=48))&&
 liste(d.kuleler,160,t=>yedekNesne(t)&&Object.keys(t).every(k=>['id','oran','r','sil','yeni'].includes(k))&&yedekId(t.id)&&typeof t.yeni==='boolean'&&typeof t.sil==='boolean'&&(t.yeni?t.id.startsWith('elle-kule-')&&!t.sil&&t.oran!==null:t.id.startsWith('sur-kule-'))&&(t.oran===null||Number.isFinite(t.oran)&&t.oran>=0&&t.oran<1)&&(t.r===null||Number.isFinite(t.r)&&t.r>=2&&t.r<=12));
}
export function haritaSurDuzenlemesiKaydet(kayit,d){
 if(d!==null&&!haritaSurDuzenlemesiGecerli(d))throw new Error('Sur düzenlemesi geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};if(d===null)delete duzenlemeler.haritaSavunma;else duzenlemeler.haritaSavunma=structuredClone(d);
 return {...kayit,duzenlemeler};
}
export function haritaBitkiDuzenlemeleriGecerli(rs){
 return Array.isArray(rs)&&rs.length<=1500&&new Set(rs.map(v=>v?.id)).size===rs.length&&rs.every(d=>yedekNesne(d)&&Object.keys(d).every(k=>['id','p','r','tur','yeni','sil'].includes(k))&&yedekId(d.id)&&typeof d.yeni==='boolean'&&typeof d.sil==='boolean'&&(d.yeni?d.id.startsWith('elle-bitki-')&&!d.sil:d.id.startsWith('bitki-'))&&Array.isArray(d.p)&&d.p.length===2&&d.p.every(v=>Number.isFinite(v)&&Math.abs(v)<=100000)&&Number.isFinite(d.r)&&d.r>=1.5&&d.r<=18&&['genis','igne','palmiye','cali','yosun'].includes(d.tur));
}
// A selected footprint clears only its overlapping trees. Remove a manual tree's
// creation patch; mark a generated tree as deleted, preserving all unrelated edits.
export function haritaAgacTemizlemeYamalari(rs,agaclar){
 const hedefler=agaclar.filter(t=>['genis','igne','palmiye'].includes(t.tur)),ids=new Set(hedefler.map(t=>t.id)),sonuc=rs.filter(d=>!ids.has(d.id));
 for(const t of hedefler){
  if(t.id.startsWith('elle-bitki-'))continue;
  const eski=rs.find(d=>d.id===t.id);
  sonuc.push(eski?{...eski,sil:true}:{id:t.id,p:t.p.slice(),r:t.r,tur:t.tur,yeni:false,sil:true});
 }
 return sonuc;
}
export function haritaBitkiDuzenlemeleriKaydet(kayit,rs){
 if(!haritaBitkiDuzenlemeleriGecerli(rs))throw new Error('Bitki örtüsü düzenlemeleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};if(rs.length)duzenlemeler.haritaBitkileri=structuredClone(rs);else delete duzenlemeler.haritaBitkileri;
 return {...kayit,duzenlemeler};
}
function tarimYedekCokgenGecerli(pts){
 const n=pts.length,x=pts.map(p=>p[0]),y=pts.map(p=>p[1]),w=Math.max(...x)-Math.min(...x),h=Math.max(...y)-Math.min(...y),a=pts.reduce((sum,p,i)=>sum+p[0]*pts[(i+1)%n][1]-p[1]*pts[(i+1)%n][0],0)/2;
 if(w<6||h<6||w>240||h>240||Math.abs(a)<40)return false;
 const sign=Math.sign(a);
 return pts.every((p,i)=>{const q=pts[(i+1)%n],dx=q[0]-p[0],dy=q[1]-p[1];return Math.hypot(dx,dy)>=3&&pts.every((r,j)=>j===i||j===(i+1)%n||sign*(dx*(r[1]-p[1])-dy*(r[0]-p[0]))>1e-6)});
}
export function haritaTarimDuzenlemeleriGecerli(rs){
 return Array.isArray(rs)&&rs.length<=160&&new Set(rs.map(v=>v?.id)).size===rs.length&&rs.every(d=>yedekNesne(d)&&Object.keys(d).every(k=>['id','ref','pts','tur','urun','yeni','sil'].includes(k))&&yedekId(d.id)&&typeof d.yeni==='boolean'&&typeof d.sil==='boolean'&&(d.yeni?d.id.startsWith('elle-tarim-')&&!d.sil&&d.ref===null:d.id.startsWith('kirsal-')&&typeof d.ref==='string'&&/^[-0-9]+:[-0-9]+$/.test(d.ref)&&d.ref.length<40)&&Array.isArray(d.pts)&&d.pts.length>=3&&d.pts.length<=12&&d.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=100000))&&tarimYedekCokgenGecerli(d.pts)&&['tarla','sebze','bahce','bag','mera','sera'].includes(d.tur)&&(d.urun===null||typeof d.urun==='string'&&d.urun.trim().length>0&&d.urun.length<=120));
}
export function haritaTarimDuzenlemeleriKaydet(kayit,rs){
 if(!haritaTarimDuzenlemeleriGecerli(rs))throw new Error('Tarım alanı düzenlemeleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};if(rs.length)duzenlemeler.haritaTarimAlanlari=structuredClone(rs);else delete duzenlemeler.haritaTarimAlanlari;
 return {...kayit,duzenlemeler};
}
function suYedekCokgenGecerli(p){
 const n=p.length,area=p.reduce((s,a,i)=>s+a[0]*p[(i+1)%n][1]-a[1]*p[(i+1)%n][0],0)/2;if(Math.abs(area)<16)return false;
 const side=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const on=(a,b,c)=>Math.abs(side(a,b,c))<1e-7&&c[0]>=Math.min(a[0],b[0])-1e-7&&c[0]<=Math.max(a[0],b[0])+1e-7&&c[1]>=Math.min(a[1],b[1])-1e-7&&c[1]<=Math.max(a[1],b[1])+1e-7;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];if(Math.hypot(a[0]-b[0],a[1]-b[1])<.25)return false;for(let j=i+2;j<n;j++){if(!i&&j===n-1)continue;const c=p[j],d=p[(j+1)%n];if(side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0||on(a,b,c)||on(a,b,d)||on(c,d,a)||on(c,d,b))return false}}
 return true;
}
export function haritaSuDuzenlemeleriGecerli(rs){
 return Array.isArray(rs)&&rs.length<=48&&new Set(rs.map(d=>d?.id)).size===rs.length&&rs.every(d=>yedekNesne(d)&&Object.keys(d).every(k=>['id','ref','tur','pts','yeni','sil'].includes(k))&&yedekId(d.id)&&typeof d.yeni==='boolean'&&typeof d.sil==='boolean'&&(d.yeni?d.id.startsWith('elle-su-')&&d.ref===null&&!d.sil&&d.tur!=='deniz':['ada','deniz','nehir','gol','vaha','bataklik-1','bataklik-2'].includes(d.id)&&typeof d.ref==='string'&&/^[0-9a-f]{8}$/.test(d.ref))&&['deniz','nehir','gol','golet','vaha','bataklik'].includes(d.tur)&&Array.isArray(d.pts)&&d.pts.length>=3&&d.pts.length<=256&&d.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(v=>Number.isFinite(v)&&v>=0&&v<=100000))&&suYedekCokgenGecerli(d.pts));
}
export function haritaSuDuzenlemeleriKaydet(kayit,rs){
 if(!haritaSuDuzenlemeleriGecerli(rs))throw new Error('Su alanı düzenlemeleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};if(rs.length)duzenlemeler.haritaSuAlanlari=structuredClone(rs);else delete duzenlemeler.haritaSuAlanlari;
 return {...kayit,duzenlemeler};
}
export function haritaAraziDuzenlemeleriGecerli(rs){
 return Array.isArray(rs)&&rs.length<=32&&new Set(rs.map(d=>d?.id)).size===rs.length&&rs.every(d=>yedekNesne(d)&&Object.keys(d).every(k=>['id','ref','tur','x','y','rx','ry','deger'].includes(k))&&yedekId(d.id)&&d.id.startsWith('elle-arazi-')&&typeof d.ref==='string'&&/^[0-9a-f]{8}$/.test(d.ref)&&['tepe','vadi','duz'].includes(d.tur)&&[d.x,d.y,d.rx,d.ry,d.deger].every(Number.isFinite)&&d.x>=0&&d.x<=100000&&d.y>=0&&d.y<=100000&&d.rx>=30&&d.rx<=100000&&d.ry>=30&&d.ry<=100000&&(d.tur==='duz'?Math.abs(d.deger)<=100000:d.deger>=1&&d.deger<=Math.min(160,Math.min(d.rx,d.ry)*.6)));
}
export function haritaAraziDuzenlemeleriKaydet(kayit,rs){
 if(!haritaAraziDuzenlemeleriGecerli(rs))throw new Error('Arazi düzenlemeleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};if(rs.length)duzenlemeler.haritaAraziAlanlari=structuredClone(rs);else delete duzenlemeler.haritaAraziAlanlari;
 return {...kayit,duzenlemeler};
}
export function haritaRenkleriGecerli(renkler){
 return yedekNesne(renkler)&&Object.entries(renkler).every(([k,v])=>['zemin','yerlesim','meydan'].includes(k)&&typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v));
}
export function haritaRenkleriKaydet(kayit,renkler){
 if(!haritaRenkleriGecerli(renkler))throw new Error('Harita zemin renkleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler},n={};
 for(const k of ['zemin','yerlesim','meydan'])if(Object.hasOwn(renkler,k))n[k]=renkler[k].toLowerCase();
 if(Object.keys(n).length)duzenlemeler.haritaRenkleri=n;else delete duzenlemeler.haritaRenkleri;
 return {...kayit,duzenlemeler};
}
export function haritaEtiketDuzenlemeleriGecerli(rs){
 const bagli=t=>['yol','su','meydan'].includes(t),ref=v=>typeof v==='string'&&/^[0-9a-f]{8}$/.test(v);
 if(!Array.isArray(rs)||rs.length>120||new Set(rs.map(d=>d?.id)).size!==rs.length)return false;
 const targets=new Set();
 return rs.every(d=>{
  if(!yedekNesne(d)||!Object.keys(d).every(k=>['id','ref','tur','hedef','hedefRef','x','y','ad','not','simge','boyut','disari','aci'].includes(k))||!yedekId(d.id)||!d.id.startsWith('elle-etiket-')||!ref(d.ref)||!['yol','su','meydan','yukselti','metin','isaret'].includes(d.tur)||!['konum','yildiz','bayrak','tehlike'].includes(d.simge)||!yedekMetin(d.ad,80)||!d.ad.trim()||!yedekMetin(d.not,1000)||typeof d.disari!=='boolean'||![d.x,d.y,d.boyut].every(Number.isFinite)||Math.abs(d.x)>100000||Math.abs(d.y)>100000||d.boyut<12||d.boyut>28||(d.aci!==undefined&&(!Number.isFinite(d.aci)||Math.abs(d.aci)>180)))return false;
  if(d.hedef===null||!bagli(d.tur))return d.hedef===null&&d.hedefRef===null&&d.x>=0&&d.y>=0;
  if(!yedekId(d.hedef)||!ref(d.hedefRef))return false;const k=d.tur+'|'+d.hedef;if(targets.has(k))return false;targets.add(k);return true;
 });
}
export function haritaEtiketDuzenlemeleriKaydet(kayit,rs){
 if(!haritaEtiketDuzenlemeleriGecerli(rs))throw new Error('Harita etiketleri geçersiz.');
 const duzenlemeler={...kayit.duzenlemeler};if(rs.length)duzenlemeler.haritaEtiketleri=structuredClone(rs);else delete duzenlemeler.haritaEtiketleri;
 return {...kayit,duzenlemeler};
}
export function yerlesimYedegiOku(metin){
 if(!yedekMetin(metin,5*1024*1024)||new TextEncoder().encode(metin).byteLength>5*1024*1024)throw new Error('Yedek dosyası 5 MB sınırını aşıyor.');
 let yedek;
 try{yedek=JSON.parse(metin,(k,v)=>{if(['__proto__','constructor','prototype'].includes(k))throw new Error('Geçersiz alan');return v})}catch{throw new Error('Geçerli bir JSON yedek dosyası seç.')}
 if(!yedekNesne(yedek)||yedek.bicim!==yedekBicimi||yedek.surum!==1||!Array.isArray(yedek.kayitlar)||!yedek.kayitlar.length||yedek.kayitlar.length>5000)throw new Error('Bu dosya desteklenen bir Yerleşim Yeri Üreticisi yedeği değil.');
 const kayitlar=yedek.kayitlar,map=new Map();
 const hata=()=>{throw new Error('Yedekte eksik veya geçersiz yerleşim bilgileri var.');};
 const dizi=(x,fn)=>x===undefined||(Array.isArray(x)&&x.every(fn)&&new Set(x.map(a=>a.id)).size===x.length);
 for(const k of kayitlar){
  if(!yedekNesne(k)||!yedekId(k.id)||map.has(k.id)||!yedekMetin(k.ad,180)||!k.ad.trim()||!['klasor','yerlesim'].includes(k.tur)||!(k.klasor==null||yedekId(k.klasor)))hata();
  map.set(k.id,k);
  if(k.tur==='klasor')continue;
  const a=k.ayar;
  if(!yedekNesne(a)||!Object.hasOwn(turler,a.tur)||!Number.isSafeInteger(a.nufus)||a.nufus<1||a.nufus>metropolUretimSiniri||!yedekId(a.tohum)||!yedekMetin(a.ad??'',180)||!yedekId(a.havuz)||!['Yoksul','Mütevazı','Rahat','Zengin'].includes(a.ekonomi)||!['yok','deniz','ada'].includes(a.kiyi))hata();
  if(k.kapak!==undefined&&!kapakGecerli(k.kapak))hata();
  if(a.mimariTuru!==undefined&&!["standart", "antik-roma", "antik-yunan", "antik-misir", "mezopotamya", "anglosakson", "iskandinav", "bati-avrupa", "bizans", "turk-selcuklu", "arap", "pers", "cin", "japon", "elf", "cuce", "bucukluk", "ork", "kelt", "modern"].includes(a.mimariTuru))hata();
  if(a.altyapiSurumu!==undefined&&a.altyapiSurumu!==1)hata();
  if(a.balikciKulubesiSurumu!==undefined&&a.balikciKulubesiSurumu!==1)hata();
  if(a.ozellikler!==undefined){
   const ids=a.ozellikler;
   if(!Array.isArray(ids)||ids.length>Object.keys(yerlesimOzellikleri).length||new Set(ids).size!==ids.length||
    ids.some(k=>typeof k!=='string'||!Object.hasOwn(yerlesimOzellikleri,k))||
    ids.includes('liman')&&(!Array.isArray(a.araziler)||!a.araziler.some(k=>['ada','deniz-kiyisi'].includes(k))||a.kiyi==='yok')||
    ids.includes('yeni')&&ids.includes('antik'))hata();
  }
  if(a.araziler!==undefined){try{cografyaAyarlari(a.iklim,a.araziler)}catch{hata()}}
  else if(!Object.hasOwn(iklimler,a.iklim)&&!Object.hasOwn(iklimTurleri,a.iklim))hata();
  if(a.gecimKaynaklari!==undefined||a.ticaretYogunlugu!==undefined){try{const e=ekonomiAyarlari(a.gecimKaynaklari,a.ticaretYogunlugu);if(a.tarim!==e.tarim)hata()}catch{hata()}}
  if(a.uretimKaynaklari!==undefined){
   const u=a.uretimKaynaklari,gecerli=x=>yedekNesne(x)&&yedekId(x.id)&&yedekMetin(x.ad,120)&&x.ad.trim();
   if(!yedekNesne(u)||u.surum!==1||!Array.isArray(a.gecimKaynaklari)||!Array.isArray(u.dogalKaynaklar)||u.dogalKaynaklar.length>100||!dizi(u.dogalKaynaklar,gecerli)||!Array.isArray(u.urunler)||u.urunler.length>100||!dizi(u.urunler,x=>gecerli(x)&&a.gecimKaynaklari.includes(x.gecim)))hata();
  }
  if(a.ticaretKayitlari!==undefined){
   const t=a.ticaretKayitlari,u=yerlesimUretimKaynaklari(a),lokal=u?.urunler??[],mal=x=>yedekNesne(x)&&yedekId(x.id)&&yedekMetin(x.ad,120)&&x.ad.trim()&&Object.hasOwn(ticaretMalGruplari,x.grup);
   if(!yedekNesne(t)||t.surum!==1||!u||!Array.isArray(t.ihtiyaclar)||!dizi(t.ihtiyaclar,x=>yedekNesne(x)&&Object.hasOwn(ticaretMalGruplari,x.id)&&x.ad===ticaretMalGruplari[x.id]&&['yerel','eksik'].includes(x.durum))||!Array.isArray(t.ithalat)||t.ithalat.length>100||!dizi(t.ithalat,x=>mal(x)&&x.id===kaynakId(x.ad)&&!lokal.some(y=>kaynakId(y.ad)===x.id))||!Array.isArray(t.ihracat)||t.ihracat.length>100||!dizi(t.ihracat,x=>mal(x)&&lokal.some(y=>y.id===x.id&&y.ad===x.ad&&ticaretMalGrubu(y)===x.grup)))hata();
   if(t.ihracat.some(x=>t.ithalat.some(y=>y.id===x.id)||t.ihtiyaclar.some(y=>y.id===x.grup&&y.durum==='eksik')))hata();
  }
  if(a.turDagilimi!==undefined){if(!yedekNesne(a.turDagilimi)||Object.keys(a.turDagilimi).some(t=>!sakinTurleri.some(s=>s.id===t)))hata();try{turSayilari(a.nufus,a.turDagilimi)}catch{hata()}}
  if(a.odkModu!==undefined&&!odkModlari.includes(a.odkModu))hata();
  if(a.soyadiModu!==undefined&&!soyadiModlari.includes(a.soyadiModu))hata();
  if(k.notlar!==undefined&&!yedekMetin(k.notlar,5*1024*1024))hata();
  if(k.duzenlemeler!==undefined&&(!yedekNesne(k.duzenlemeler)||k.duzenlemeler.tanitim!==undefined&&!yedekMetin(k.duzenlemeler.tanitim,6000)||k.duzenlemeler.yerAdlari!==undefined&&(!yedekNesne(k.duzenlemeler.yerAdlari)||Object.values(k.duzenlemeler.yerAdlari).some(x=>!yedekMetin(x,80)))))hata();
  if(k.duzenlemeler?.haritaHaneTemeli!==undefined){
   const p=k.duzenlemeler.haritaHaneTemeli;
   if(!Array.isArray(p)||p.length>100000||new Set(p.map(x=>x?.id)).size!==p.length||p.some(x=>!yedekNesne(x)||!yedekId(x.id)||typeof x.soylu!=='boolean'||Object.keys(x).some(k=>!['id','soylu'].includes(k))))hata();
  }
  if(k.duzenlemeler?.haritaRenkleri!==undefined&&!haritaRenkleriGecerli(k.duzenlemeler.haritaRenkleri))hata();
  if(k.duzenlemeler?.haritaEtiketleri!==undefined&&!haritaEtiketDuzenlemeleriGecerli(k.duzenlemeler.haritaEtiketleri))hata();
  if(k.duzenlemeler?.haritaAraziAlanlari!==undefined&&!haritaAraziDuzenlemeleriGecerli(k.duzenlemeler.haritaAraziAlanlari))hata();
  if(k.duzenlemeler?.haritaSuAlanlari!==undefined&&!haritaSuDuzenlemeleriGecerli(k.duzenlemeler.haritaSuAlanlari))hata();
  if(k.duzenlemeler?.haritaTarimAlanlari!==undefined&&!haritaTarimDuzenlemeleriGecerli(k.duzenlemeler.haritaTarimAlanlari))hata();
  if(k.duzenlemeler?.haritaBitkileri!==undefined&&!haritaBitkiDuzenlemeleriGecerli(k.duzenlemeler.haritaBitkileri))hata();
  if(k.duzenlemeler?.haritaSavunma!==undefined&&!haritaSurDuzenlemesiGecerli(k.duzenlemeler.haritaSavunma))hata();
  if(k.duzenlemeler?.haritaYollari!==undefined&&!haritaYolDuzenlemeleriGecerli(k.duzenlemeler.haritaYollari))hata();
  if(k.duzenlemeler?.haritaBinalari!==undefined&&!haritaBinaDuzenlemeleriGecerli(k.duzenlemeler.haritaBinalari))hata();
  if(k.duzenlemeler?.bolgeAdlari!==undefined&&(!yedekNesne(k.duzenlemeler.bolgeAdlari)||Object.entries(k.duzenlemeler.bolgeAdlari).some(([id,ad])=>!/^bolge-(?:[0-9]|1[0-2])$/.test(id)||!yedekMetin(ad,80)||!ad.trim())))hata();
  if(!dizi(k.elleHaneler,h=>yedekNesne(h)&&yedekId(h.id)&&yedekMetin(h.ad,80)&&typeof h.aile==='boolean'))hata();
  if(!dizi(k.elleKisiler,p=>yedekNesne(p)&&yedekId(p.id)&&yedekMetin(p.ad,80)&&sakinTurleri.some(t=>t.id===p.turId)&&['Erkek','Kadın'].includes(p.cinsiyet)&&Number.isInteger(p.yas)&&p.yas>=0&&p.yas<=(sakinTurleri.find(t=>t.id===p.turId)?.max??0)&&yedekMetin(p.meslek??'',80)&&yedekMetin(p.haneId??'',180)&&yedekMetin(p.yerId??'',180)))hata();
  if(!dizi(k.elleYerler,y=>yedekNesne(y)&&yedekId(y.id)&&yedekMetin(y.ad,80)&&yedekMetin(y.tur,80)&&yedekMetin(y.konum,160)&&yedekMetin(y.tarif,2000)&&elleMekanTipleri.some(t=>t.id===y.tip)&&(!y.arac||mekanTipleri.some(t=>t[0]===y.tip&&t[4]===y.arac))))hata();
  if(!dizi(k.olaylar,o=>yedekNesne(o)&&yedekId(o.id)&&yedekMetin(o.ad,120)&&yedekMetin(o.aciklama,6000)&&yedekMetin(o.tarih??'',80)&&yedekMetin(o.sonuc??'',6000)&&yedekMetin(o.yerId??'',180)&&(!o.kisiIdleri||Array.isArray(o.kisiIdleri)&&o.kisiIdleri.every(yedekId))))hata();
  if(k.silinenler!==undefined&&(!yedekNesne(k.silinenler)||Object.entries(k.silinenler).some(([tip,ids])=>!['yerler','haneler','kisiler'].includes(tip)||!Array.isArray(ids)||!ids.every(yedekId)||new Set(ids).size!==ids.length)))hata();
  if(k.evHaneleri!==undefined){
   if(!yedekNesne(k.evHaneleri))hata();
   const pairs=Object.entries(k.evHaneleri),hs=new Set([...(k.elleHaneler??[]),...(pairs.length?yerlesimOlustur(a).haneler:[])].map(h=>h.id)),evs=new Set((k.elleYerler??[]).filter(y=>y.tip==='ev').map(y=>y.id));
   if(new Set(pairs.map(([,h])=>h)).size!==pairs.length||pairs.some(([e,h])=>!yedekId(e)||!yedekId(h)||!evs.has(e)||!hs.has(h)||k.silinenler?.yerler?.includes(e)||k.silinenler?.haneler?.includes(h)))hata();
  }
  if(k.mekanSorumlulari!==undefined&&(!yedekNesne(k.mekanSorumlulari)||Object.values(k.mekanSorumlulari).some(x=>!yedekId(x))))hata();
  if(k.yonetimDefteri!==undefined){try{yonetimDogrula(k.yonetimDefteri,yonetimGecerliKisiler(k),a.nufus)}catch{hata()}}
  if(k.ekonomiDefteri!==undefined){
   try{
    const d=ekonomiDefteriDogrula(k.ekonomiDefteri);
    for(const alan of ['dogalKaynaklar','urunler','ithalat','ihracat'])if(d[alan].some((x,i)=>Object.entries(x).some(([f,v])=>k.ekonomiDefteri[alan][i][f]!==v)))hata();
   }catch{hata()}
  }
  if(a.maceraLoncasiSurumu!==undefined&&a.maceraLoncasiSurumu!==1)hata();
  if(a.dinMekanSurumu!==undefined&&a.dinMekanSurumu!==1)hata();
  if(a.ekonomiOzetSurumu!==undefined&&a.ekonomiOzetSurumu!==1)hata();
  if(a.ekonomiEntegrasyonSurumu!==undefined&&a.ekonomiEntegrasyonSurumu!==1)hata();
  if(k.calismaYerleri!==undefined&&(!yedekNesne(k.calismaYerleri)||Object.entries(k.calismaYerleri).some(([id,y])=>!yedekId(id)||!(y===''||yedekId(y)))))hata();
  if(k.meslekDuzenlemeleri!==undefined&&(!yedekNesne(k.meslekDuzenlemeleri)||Object.entries(k.meslekDuzenlemeleri).some(([id,m])=>!yedekId(id)||!yedekMetin(m,80))))hata();
  if(a.yerUretme!==undefined&&typeof a.yerUretme!=='boolean')hata();
  if(k.kisiIliskileri!==undefined&&!kisiIliskileriGecerli(k,k.kisiIliskileri))hata();
  if(k.kisiAyrintilari!==undefined&&(!yedekNesne(k.kisiAyrintilari)||Object.values(k.kisiAyrintilari).some(x=>!yedekNesne(x))))hata();
 }
 // Klasör döngüleri veya yerleşimi klasör olarak kullanma engellenir.
 for(const k of kayitlar){const gorulen=new Set([k.id]);let ust=k.klasor;while(ust){const u=map.get(ust);if(!u||u.tur!=='klasor'||gorulen.has(ust))hata();gorulen.add(ust);ust=u.klasor}}
 return kayitlar;
}
export function yerlesimYedeginiEkle(mevcut,aktarilacak,hedefKlasor=null,idUret=()=>crypto.randomUUID()){
 const kimlikler=new Map(),kullanilan=new Set(mevcut.map(k=>k.id));
 for(const k of aktarilacak){let id;do{id=idUret()}while(kullanilan.has(id));kullanilan.add(id);kimlikler.set(k.id,id)}
 const hedef=mevcut.some(k=>k.id===hedefKlasor&&k.tur==='klasor')?hedefKlasor:null;
 const yeni=aktarilacak.map(k=>({...k,id:kimlikler.get(k.id),klasor:kimlikler.get(k.klasor)??hedef}));
 return [...mevcut,...yeni];
}
