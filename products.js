(() => {
  const cards = [...document.querySelectorAll('.product-card')];
  const filters = [...document.querySelectorAll('[data-product-filter]')];
  const search = document.getElementById('product-search');
  const more = document.getElementById('products-show-more');
  const result = document.getElementById('product-result');
  let active = 'All', expanded = false, products = null, current = 0, opener;
  function update() {
    const query = search.value.trim().toLowerCase();
    const matches = cards.filter(card => (active === 'All' || card.dataset.productGroup === active) && card.dataset.productSearch.includes(query));
    const shown = expanded || active !== 'All' || query ? matches : matches.slice(0, 9);
    cards.forEach(card => card.hidden = !shown.includes(card));
    result.textContent = `Showing ${shown.length} of ${matches.length} product families`;
    more.parentElement.hidden = shown.length === matches.length;
    document.getElementById('product-empty').hidden = matches.length > 0;
    filters.forEach(button => { const selected = button.dataset.productFilter === active; button.classList.toggle('active', selected); button.setAttribute('aria-pressed', selected); });
  }
  filters.forEach(button => button.addEventListener('click', () => { active = button.dataset.productFilter; update(); }));
  search.addEventListener('input', update);
  more.addEventListener('click', () => { expanded = true; update(); });
  const viewer = document.getElementById('product-viewer');
  const detailImage = document.getElementById('product-detail-photo');
  async function show(index) {
    if (!products) { const response = await fetch('products-data.json'); if (!response.ok) throw new Error('Unable to load products'); products = await response.json(); }
    current = (index + products.length) % products.length;
    document.getElementById('product-original').textContent = 'View original photo';
    document.getElementById('product-original').setAttribute('aria-pressed', 'false');
    const product = products[current];
    document.getElementById('product-viewer-title').textContent = product.title;
    document.getElementById('product-detail-group').textContent = product.group;
    document.getElementById('product-detail-description').textContent = product.description;
    detailImage.src = product.image; detailImage.alt = product.title + ' sample selection';
    detailImage.parentElement.classList.remove('zoomed');
    if (!viewer.open) viewer.showModal();
  }
  document.querySelectorAll('[data-product-index]').forEach(button => button.addEventListener('click', async () => {
    opener = button;
    try { await show(Number(button.dataset.productIndex)); }
    catch { result.textContent = 'Product details could not load. Please try again.'; }
  }));
  document.getElementById('product-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('close', () => opener?.focus());
  viewer.addEventListener('click', event => { if (event.target === viewer) { const r = viewer.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) viewer.close(); } });
  document.getElementById('product-original').addEventListener('click', event => {
    const original = event.currentTarget.getAttribute('aria-pressed') !== 'true';
    detailImage.src = original ? products[current].originalImage : products[current].image;
    event.currentTarget.setAttribute('aria-pressed', String(original));
    event.currentTarget.textContent = original ? 'View studio presentation' : 'View original photo';
    detailImage.parentElement.classList.remove('zoomed');
  });
  document.getElementById('product-previous').addEventListener('click', () => show(current - 1));
  document.getElementById('product-next').addEventListener('click', () => show(current + 1));
  viewer.addEventListener('keydown', event => { if (event.key === 'ArrowRight') { event.preventDefault(); show(current + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); show(current - 1); } });
  detailImage.addEventListener('click', () => detailImage.parentElement.classList.toggle('zoomed'));
  document.getElementById('product-detail-enquire').addEventListener('click', () => {
    const message = document.querySelector('#enquiry textarea');
    const subject = `I am interested in ${products[current].title.toLowerCase()}. Please share sample options, available finishes and specifications.`;
    if (message && !message.value.trim()) message.value = subject;
    viewer.close();
  });
  update();
})();
