const magicFilters = [
  ['type', 'Kategori', ['Asa', 'Çubuk', 'Değnek', 'Harikulade Eşya', 'İksir', 'Parşömen', 'Silah', 'Yüzük', 'Zırh']],
  ['attunement', 'Uyumlanma Gereksinimi', ['Evet', 'Hayır']],
  ['rarity', 'Nadirlik', ['Sıradan', 'Sıra Dışı', 'Nadir', 'Çok Nadir', 'Efsanevi', 'Eser', 'Değişken']],
  ['charges', 'Yük Durumu', ['Var', 'Yok']]
];
function magicCatalog() {
  const title = 'Büyülü Eşyalar';
  document.title = title + ' · D&D Türkçe';
  const items = ENTRIES.filter(item => item.category === 'buyulu-esyalar');
  const filters = magicFilters.map(([key, label, options]) =>
    `<label>${label}<select name="${key}"><option value="">Seçiniz</option>${options.map(option => '<option>' + option + '</option>').join('')}</select></label>`
  ).join('');
  main.innerHTML = crumb(title) + `<h1>${title}</h1><div class="workspace"><section class="listbox"><form class="filters"><input type="search" placeholder="Ara" aria-label="Eşya adında ara"><div class="filter-row">${filters}<button type="reset">Sıfırla</button></div></form><div class="entry-list"></div></section><article class="detail"></article></div>`;
  const form = main.querySelector('form');
  let selected = location.hash.slice(1);
  function render() {
    const query = norm(form.querySelector('input').value.trim());
    const matches = items.filter(item => norm(item.name).includes(query) && magicFilters.every(([key]) => !form.elements[key].value || item[key] === form.elements[key].value));
    const current = matches.find(item => item.slug === selected) || matches[0];
    $('.entry-list').innerHTML = matches.map(item => `<button type="button" data-slug="${item.slug}" class="entry-button ${item === current ? 'active' : ''}" aria-pressed="${item === current}">${item.name}<small>${item.type} · ${item.rarity}</small></button>`).join('') || '<p class="empty">Eşleşen büyülü eşya bulunamadı.</p>';
    main.querySelector('article').innerHTML = current ? `<h2>${current.name}</h2><p><em>${current.subtype}</em></p>${current.body}<p>Uyumlanma Gereksinimi: ${current.attunement}<br>Yük Durumu: ${current.charges}</p>` : '';
  }
  form.oninput = render;
  form.onsubmit = event => event.preventDefault();
  form.onreset = () => requestAnimationFrame(render);
  $('.entry-list').onclick = event => {
    const row = event.target.closest('[data-slug]');
    if (row) location.hash = row.dataset.slug;
  };
  window.addEventListener('hashchange', () => { selected = location.hash.slice(1); render(); });
  render();
}
