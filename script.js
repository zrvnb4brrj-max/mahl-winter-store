(() => {
  const arabic = value => String(value).replace(/[0-9]/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
  const products = {
    ruba: {name:'جاكيت رُبى',detail:'مبطّن خفيف · توت داكن',price:720,image:'assets/mahl-women.jpg'},
    madar: {name:'جاكيت مدار',detail:'صوف ثقيل · كحلي عميق',price:680,image:'assets/mahl-men.jpg'},
    nasj: {name:'وشاح نسج',detail:'صوف ممشط · أخضر غابة',price:185,image:'assets/mahl-scarf.jpg'}
  };
  const cart = new Map();
  const nav = document.getElementById('mainNav');
  const menuToggle = document.getElementById('menuToggle');
  const shopToggle = document.getElementById('shopMenuToggle');
  const shopMenu = document.getElementById('shopMenu');
  const shopDropdown = document.getElementById('shopDropdown');
  const searchBar = document.getElementById('searchBar');
  const searchInput = document.getElementById('searchInput');
  const filterButtons = [...document.querySelectorAll('.filter')];
  const cards = [...document.querySelectorAll('.product-card')];
  const resultLabel = document.getElementById('resultLabel');
  const emptyResults = document.getElementById('emptyResults');
  const drawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const cartItems = document.getElementById('cartItems');
  const toast = document.getElementById('toast');
  let selectedFilter = 'all';
  let toastTimer;
  let previousFocus;

  function announce(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  }
  function closeShop() {
    shopToggle.setAttribute('aria-expanded', 'false');
    shopMenu.hidden = true;
    shopMenu.inert = true;
  }
  function closeNav() {
    nav.classList.remove('is-open');
    nav.inert = matchMedia('(max-width:680px)').matches;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'فتح القائمة');
    menuToggle.classList.remove('is-open');
  }
  function updateProducts() {
    const query = searchInput.value.trim().toLocaleLowerCase('ar');
    let count = 0;
    cards.forEach(card => {
      const categoryMatch = selectedFilter === 'all' || card.dataset.category === selectedFilter;
      const textMatch = !query || `${card.dataset.name} ${card.textContent}`.toLocaleLowerCase('ar').includes(query);
      const visible = categoryMatch && textMatch;
      card.hidden = !visible;
      if (visible) count++;
    });
    resultLabel.textContent = `${arabic(count)} ${count === 1 ? 'قطعة' : 'قطع'}`;
    emptyResults.hidden = count > 0;
  }
  function chooseFilter(filter) {
    const button = filterButtons.find(item => item.dataset.filter === filter);
    if (!button) return;
    selectedFilter = filter;
    filterButtons.forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    updateProducts();
  }
  filterButtons.forEach(button => button.addEventListener('click', () => chooseFilter(button.dataset.filter)));
  document.querySelectorAll('[data-filter]').forEach(link => {
    if (link.matches('.filter')) return;
    link.addEventListener('click', () => {
      searchInput.value = '';
      if (link.dataset.filter) chooseFilter(link.dataset.filter);
      closeShop();
      closeNav();
    });
  });
  document.querySelectorAll('[data-collection]').forEach(link => link.addEventListener('click', () => chooseFilter(link.dataset.collection)));
  document.querySelectorAll('[data-footer-filter]').forEach(link => link.addEventListener('click', () => chooseFilter(link.dataset.footerFilter)));
  searchInput.addEventListener('input', updateProducts);
  document.getElementById('searchToggle').addEventListener('click', () => {
    closeShop(); closeNav();
    const open = !searchBar.classList.contains('is-open');
    searchBar.classList.toggle('is-open', open);
    searchBar.setAttribute('aria-hidden', String(!open));
    if (open) searchInput.focus();
  });
  function closeSearch() {
    searchBar.classList.remove('is-open');
    searchBar.setAttribute('aria-hidden', 'true');
    searchInput.value = '';
    updateProducts();
    document.getElementById('searchToggle').focus();
  }
  document.getElementById('searchClose').addEventListener('click', closeSearch);
  searchInput.addEventListener('keydown', event => { if (event.key === 'Escape') closeSearch(); });
  menuToggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    if (!open) closeShop();
    nav.classList.toggle('is-open', open);
    nav.inert = !open && matchMedia('(max-width:680px)').matches;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  shopToggle.addEventListener('click', () => {
    const open = shopToggle.getAttribute('aria-expanded') !== 'true';
    shopToggle.setAttribute('aria-expanded', String(open));
    shopMenu.hidden = !open;
    shopMenu.inert = !open;
  });
  nav.inert = matchMedia('(max-width:680px)').matches;
  document.addEventListener('click', event => {
    if (!shopDropdown.contains(event.target)) closeShop();
    if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menuToggle.contains(event.target)) closeNav();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (drawer.classList.contains('is-open')) closeCart();
    if (searchBar.classList.contains('is-open')) closeSearch();
    const menuOpen = nav.classList.contains('is-open');
    const shopOpen = shopToggle.getAttribute('aria-expanded') === 'true';
    closeShop(); closeNav();
    if (menuOpen) menuToggle.focus(); else if (shopOpen) shopToggle.focus();
  });
  matchMedia('(max-width:680px)').addEventListener('change', () => { closeShop(); closeNav(); });

  function renderCart() {
    const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
    const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
    document.getElementById('cartCount').textContent = arabic(count);
    document.getElementById('drawerCount').textContent = `(${arabic(count)})`;
    document.getElementById('subtotal').textContent = `${arabic(total.toLocaleString('en-US'))} ر.س`;
    if (!count) { cartItems.innerHTML = '<p class="cart-empty">حقيبتك جاهزة لأول قطعة دافئة.</p>'; return; }
    cartItems.innerHTML = [...cart.entries()].map(([id, quantity]) => {
      const item = products[id];
      return `<div class="cart-line"><img src="${item.image}" alt=""><div><h3>${item.name}</h3><p>${item.detail} · الكمية ${arabic(quantity)}</p><button type="button" data-remove="${id}">إزالة</button></div><strong>${arabic((item.price*quantity).toLocaleString('en-US'))} ر.س</strong></div>`;
    }).join('');
    cartItems.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
      cart.delete(button.dataset.remove); renderCart(); announce('أزلنا القطعة من حقيبتك.');
    }));
  }
  document.querySelectorAll('.quick-add').forEach(button => button.addEventListener('click', () => {
    const id = button.dataset.product;
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart(); announce(`أضفنا ${products[id].name} إلى الحقيبة.`);
  }));
  document.querySelectorAll('.favorite').forEach(button => button.addEventListener('click', () => {
    const active = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(active));
    button.textContent = active ? '♥' : '♡';
    announce(active ? 'أضفنا القطعة إلى مفضلتك.' : 'أزلنا القطعة من مفضلتك.');
  }));
  function openCart() {
    previousFocus = document.activeElement;
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false'); drawer.inert = false;
    document.getElementById('cartClose').focus();
  }
  function closeCart() {
    drawer.classList.remove('is-open'); backdrop.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true'); drawer.inert = true;
    setTimeout(() => { backdrop.hidden = true; }, 270);
    if (previousFocus?.focus) previousFocus.focus();
  }
  document.getElementById('cartOpen').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  backdrop.addEventListener('click', closeCart);
  document.getElementById('checkoutButton').addEventListener('click', () => announce('هذه معاينة للمتجر، ولا تتم معالجة المدفوعات.'));
  document.getElementById('newsletterForm').addEventListener('submit', event => {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) { announce('هذا النموذج تجريبي ولم يُسجّل البريد.'); event.currentTarget.reset(); }
  });
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), {threshold:.12});
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  } else document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
  if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
    document.querySelectorAll('.image-tilt').forEach(element => {
      let raf = 0;
      element.addEventListener('pointermove', event => {
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          element.querySelector('img').style.transform = `scale(1.025) translate(${x*5}px,${y*5}px)`;
        });
      }, {passive:true});
      element.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        element.querySelector('img').style.transform = '';
      }, {passive:true});
    });
  }
  renderCart();
})();
