(() => {
  const arabic = value => String(value).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[digit]);
  const products = {
    'coat-rime': {name:'معطف سَكَن', detail:'صوف ناعم · أزرق جليدي', price:840, image:'assets/mahl-look-01.jpg'},
    'knit-samar': {name:'كنزة هِتان', detail:'ميرينو خفيف · توتي باهت', price:420, image:'assets/mahl-look-02.jpg'},
    'shawl-nasaj': {name:'وشاح سَرى', detail:'نسيج محبوك · أخضر صنوبر', price:195, image:'assets/mahl-scarf.jpg'},
    'jacket-madar': {name:'جاكيت مَدى', detail:'صوف مصقول · بني قهوة', price:710, image:'assets/mahl-look-02.jpg'},
    'coat-ghaym': {name:'معطف غَيم', detail:'صوف ناعم · رمادي دافئ', price:880, image:'assets/mahl-look-03.jpg'},
    'layer-sahab': {name:'طبقة سَنا', detail:'نسيج دافئ · رملي', price:360, image:'assets/mahl-look-03.jpg'}
  };
  const looks = [
    {name:'بداية هادئة', image:'assets/mahl-look-01.jpg', alt:'إطلالة نسائية بمعطف صوفي أزرق ثلجي', products:['coat-rime','knit-samar','shawl-nasaj']},
    {name:'خطوة المدينة', image:'assets/mahl-look-02.jpg', alt:'إطلالة رجالية بجاكيت صوفي بلون التوت', products:['jacket-madar','knit-samar','shawl-nasaj']},
    {name:'مساء دافئ', image:'assets/mahl-look-03.jpg', alt:'إطلالتان شتويتان بألوان هادئة', products:['coat-ghaym','layer-sahab','shawl-nasaj']}
  ];
  const productList = document.getElementById('lookProducts');
  const emptyLook = document.getElementById('emptyLook');
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('searchInput');
  const lookButtons = [...document.querySelectorAll('.look-choice')];
  const lookImage = document.getElementById('lookImage');
  const cart = new Map();
  const cartDrawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const cartItems = document.getElementById('cartItems');
  const toast = document.getElementById('toast');
  let currentLook = 0;
  let previousFocus = null;
  let toastTimer = 0;

  function notify(message) {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }
  function productMarkup(id) {
    const item = products[id];
    return `<article class="look-product" data-product-id="${id}"><img src="${item.image}" alt="${item.name}"><div class="look-product-copy"><small>${item.detail.split(' · ')[0]}</small><h2>${item.name}</h2><span>${item.detail.split(' · ')[1]}</span><strong>${arabic(item.price.toLocaleString('en-US'))} ر.س</strong></div><div class="look-product-actions"><button class="favorite-button" type="button" aria-label="حفظ ${item.name}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 10.2-8.8 10.2S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.7Z"/></svg></button><button class="add-button" type="button" data-add="${id}" aria-label="إضافة ${item.name} إلى الحقيبة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>أضف</span></button></div></article>`;
  }
  function renderLook(index) {
    const previousLook = currentLook;
    currentLook = index;
    const look = looks[index];
    lookButtons.forEach((button, i) => {
      const active = i === index;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    fadeImageTo(lookImage, look.image, look.alt, {direction:index >= previousLook ? 1 : -1, scale:'1.02'});
    document.getElementById('lookCaption').textContent = look.name;
    document.getElementById('stageCaption').textContent = look.name;
    document.getElementById('stageIndex').textContent = `LOOK / ${arabic(index + 1).padStart(2,'٠')}`;
    productList.innerHTML = look.products.map(productMarkup).join('');
    const enteringProducts = [...productList.querySelectorAll('.look-product')];
    enteringProducts.forEach((card, position) => {
      card.classList.add('product-enter');
      card.style.setProperty('--product-delay', `${position * 110}ms`);
    });
    requestAnimationFrame(() => enteringProducts.forEach(card => card.classList.add('is-entered')));
    document.getElementById('lookCount').textContent = `${arabic(look.products.length).padStart(2,'٠')} قطع`;
    searchInput.value = '';
    filterLookProducts('');
  }
  function filterLookProducts(query) {
    const normalized = query.trim().toLocaleLowerCase('ar');
    let visible = 0;
    productList.querySelectorAll('.look-product').forEach(card => {
      const matches = !normalized || `${card.textContent} ${card.dataset.productId}`.toLocaleLowerCase('ar').includes(normalized);
      card.hidden = !matches;
      if (matches) visible++;
    });
    emptyLook.hidden = visible !== 0;
  }
  lookButtons.forEach(button => button.addEventListener('click', () => renderLook(Number(button.dataset.look))));
  document.querySelectorAll('[data-open-look]').forEach(button => button.addEventListener('click', () => {
    renderLook(Number(button.dataset.openLook));
    document.getElementById('lookbook').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }));
  searchInput.addEventListener('input', () => filterLookProducts(searchInput.value));
  function closeSearch() {
    searchPanel.hidden = true;
    searchInput.value = '';
    filterLookProducts('');
    document.getElementById('searchToggle').focus();
  }
  document.getElementById('searchToggle').addEventListener('click', () => {
    const opening = searchPanel.hidden;
    searchPanel.hidden = !opening;
    if (opening) searchInput.focus(); else closeSearch();
  });
  document.getElementById('searchClose').addEventListener('click', closeSearch);
  searchInput.addEventListener('keydown', event => { if (event.key === 'Escape') closeSearch(); });

  const nav = document.getElementById('mainNav');
  const menuToggle = document.getElementById('menuToggle');
  function closeNav() {
    nav.classList.remove('is-open');
    nav.inert = matchMedia('(max-width:760px)').matches;
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','فتح القائمة');
  }
  menuToggle.addEventListener('click', () => {
    const opening = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', opening);
    nav.inert = !opening && matchMedia('(max-width:760px)').matches;
    menuToggle.setAttribute('aria-expanded', String(opening));
    menuToggle.setAttribute('aria-label', opening ? 'إغلاق القائمة' : 'فتح القائمة');
  });
  nav.inert = matchMedia('(max-width:760px)').matches;
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
  document.addEventListener('click', event => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menuToggle.contains(event.target)) closeNav();
  });
  matchMedia('(max-width:760px)').addEventListener('change', closeNav);

  function renderCart() {
    const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
    const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
    document.getElementById('cartCount').textContent = arabic(count);
    document.getElementById('drawerCount').textContent = `(${arabic(count)})`;
    document.getElementById('subtotal').textContent = `${arabic(total.toLocaleString('en-US'))} ر.س`;
    if (!count) { cartItems.innerHTML = '<p class="cart-empty">لم تختر قطعة بعد.</p>'; return; }
    cartItems.innerHTML = [...cart.entries()].map(([id, quantity]) => {
      const item = products[id];
      return `<div class="cart-line"><img src="${item.image}" alt=""><div><h3>${item.name}</h3><p>${item.detail} · العدد ${arabic(quantity)}</p><button type="button" data-remove="${id}">إزالة</button></div><strong>${arabic((item.price * quantity).toLocaleString('en-US'))} ر.س</strong></div>`;
    }).join('');
    cartItems.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => {
      cart.delete(button.dataset.remove); renderCart(); notify('أزلنا القطعة من الحقيبة.');
    }));
  }
  productList.addEventListener('click', event => {
    const add = event.target.closest('[data-add]');
    if (add) {
      const id = add.dataset.add;
      cart.set(id, (cart.get(id) || 0) + 1);
      renderCart(); notify(`أضفنا ${products[id].name} إلى الحقيبة.`);
    }
    const favorite = event.target.closest('.favorite-button');
    if (favorite) {
      const active = favorite.getAttribute('aria-pressed') !== 'true';
      favorite.setAttribute('aria-pressed', String(active));
      notify(active ? 'حفظنا القطعة في قائمتك.' : 'أزلنا القطعة من قائمتك.');
    }
  });
  function openCart() {
    previousFocus = document.activeElement;
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add('is-open'));
    cartDrawer.classList.add('is-open');
    cartDrawer.inert = false;
    cartDrawer.setAttribute('aria-hidden','false');
    document.getElementById('cartClose').focus();
  }
  function closeCart() {
    cartDrawer.classList.remove('is-open');
    backdrop.classList.remove('is-open');
    cartDrawer.inert = true;
    cartDrawer.setAttribute('aria-hidden','true');
    setTimeout(() => { backdrop.hidden = true; }, 280);
    if (previousFocus?.focus) previousFocus.focus();
  }
  document.getElementById('cartOpen').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  backdrop.addEventListener('click', closeCart);
  document.getElementById('checkoutButton').addEventListener('click', () => notify('الحقيبة تجريبية ولا تستقبل طلبات.'));
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (cartDrawer.classList.contains('is-open')) closeCart();
    if (!searchPanel.hidden) closeSearch();
    if (nav.classList.contains('is-open')) { closeNav(); menuToggle.focus(); }
  });

  const fabrics = {
    wool:{name:'صوف ناعم', description:'ملمس صوفي متوازن يمنح دفئاً مناسباً من دون ثقل.', image:'assets/mahl-fabric.jpg', alt:'طيات صوف ناعم بألوان شتوية'},
    knit:{name:'نسيج محبوك', description:'خيوط واضحة وملمس دافئ لطبقة مريحة قريبة من الجسم.', image:'assets/mahl-scarf.jpg', alt:'وشاح صوفي محبوك بلون أخضر غابة'},
    quilt:{name:'مبطن خفيف', description:'نسيج مبطن خفيف يساعد على حفظ الدفء براحة.', image:'assets/mahl-craft.jpg', alt:'نسيج مبطن أخضر يجري تثبيته في المشغل'}
  };
  const imageTransitions = new WeakMap();
  function fadeImageTo(image, source, alt, options = {}) {
    if (!image) return;
    const previous = imageTransitions.get(image);
    if (previous) {
      clearTimeout(previous.timer);
      image.src = previous.source;
      image.alt = previous.alt;
      previous.layer.remove();
      imageTransitions.delete(image);
    }
    const nextSource = new URL(source, document.baseURI).href;
    const currentSource = image.currentSrc || new URL(image.getAttribute('src') || '', document.baseURI).href;
    if (currentSource === nextSource) { image.alt = alt; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      image.src = source;
      image.alt = alt;
      return;
    }
    const parent = image.parentElement;
    if (!parent) { image.src = source; image.alt = alt; return; }
    const computed = getComputedStyle(image);
    if (computed.position === 'static') parent.classList.add('image-transition-frame');
    const layer = new Image();
    layer.className = 'image-crossfade-layer';
    layer.alt = '';
    layer.setAttribute('aria-hidden', 'true');
    layer.style.objectFit = computed.objectFit;
    layer.style.objectPosition = computed.objectPosition;
    layer.style.setProperty('--crossfade-shift', `${Number(options.direction ?? 1) * 12}px`);
    layer.style.setProperty('--crossfade-scale', options.scale || '1.015');
    const transition = {layer, source, alt, timer:0};
    imageTransitions.set(image, transition);
    let started = false;
    const finish = () => {
      if (imageTransitions.get(image) !== transition) return;
      clearTimeout(transition.timer);
      image.src = source;
      image.alt = alt;
      layer.remove();
      imageTransitions.delete(image);
    };
    const begin = () => {
      if (started || imageTransitions.get(image) !== transition) return;
      started = true;
      parent.appendChild(layer);
      layer.addEventListener('transitionend', event => {
        if (event.propertyName === 'opacity') finish();
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (imageTransitions.get(image) === transition) layer.classList.add('is-visible');
      }));
      transition.timer = setTimeout(finish, 560);
    };
    layer.addEventListener('load', begin, {once:true});
    layer.addEventListener('error', finish, {once:true});
    layer.src = source;
    if (layer.complete && layer.naturalWidth) begin();
  }
  const fabricImage = document.getElementById('fabricImage');
  document.querySelectorAll('.fabric-option').forEach((button, index) => button.addEventListener('click', () => {
    const fabric = fabrics[button.dataset.fabric];
    document.querySelectorAll('.fabric-option').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    fadeImageTo(fabricImage, fabric.image, fabric.alt, {direction:1, scale:'1.025'});
    document.getElementById('fabricName').textContent = fabric.name;
    document.getElementById('fabricDescription').textContent = fabric.description;
    document.getElementById('fabricNumber').textContent = `${arabic(index + 1).padStart(2,'٠')} من ٠٣`;
  }));
  function toggleFabricZoom() {
    const arch = document.getElementById('fabricArch');
    const zoomed = arch.classList.toggle('is-zoomed');
    fabricImage.style.transform = '';
    document.getElementById('fabricZoom').setAttribute('aria-pressed', String(zoomed));
    document.getElementById('fabricZoomLabel').textContent = zoomed ? 'إظهار القماش كاملاً' : 'قرّب ملمس القماش';
  }
  document.getElementById('fabricZoom').addEventListener('click', toggleFabricZoom);
  document.getElementById('fabricZoomLabel').addEventListener('click', toggleFabricZoom);

  const processSteps = [
    {image:'assets/mahl-atelier.jpg', alt:'دفتر وعينات قماش على طاولة مشغل مَهْل'},
    {image:'assets/mahl-fabric.jpg', alt:'عينات من الصوف بألوان شتوية'},
    {image:'assets/mahl-craft.jpg', alt:'غرزة يدوية في قماش مبطن أخضر'},
    {image:'assets/mahl-hero.jpg', alt:'إطلالة رجالية ونسائية مكتملة من مَهْل'}
  ];
  document.querySelectorAll('.process-step').forEach(button => button.addEventListener('click', () => {
    const index = Number(button.dataset.step);
    document.querySelectorAll('.process-step').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });
    const image = document.getElementById('processImage');
    fadeImageTo(image, processSteps[index].image, processSteps[index].alt, {direction:0, scale:'1.012'});
    document.getElementById('processImageLabel').textContent = `${arabic(index + 1).padStart(2,'٠')} / ٠٤`;
  }));

  const notes = [
    'أجمل ما في القطعة أن تشعر بها قبل أن تلاحظ تفاصيلها.',
    'نختار الملمس الذي يجعل أيام البرد أهدأ.',
    'تبدأ الراحة حين تكون كل غرزة في موضعها.'
  ];
  const noteImages = ['assets/mahl-look-03.jpg','assets/mahl-atelier.jpg','assets/mahl-look-02.jpg'];
  const noteAlts = ['إطلالة شتوية من مَهْل','تفاصيل داخل مشغل مَهْل','إطلالة رجالية بطبقات شتوية'];
  let noteIndex = 0;
  let noteTransitionTimer = 0;
  function setNote(index) {
    const direction = index > noteIndex ? 1 : -1;
    noteIndex = (index + notes.length) % notes.length;
    const nextIndex = noteIndex;
    const noteCopy = document.querySelector('.note-copy');
    const enterFrom = direction > 0 ? -1 : 1;
    clearTimeout(noteTransitionTimer);
    noteCopy.classList.remove('is-entering','is-leaving');
    noteCopy.style.setProperty('--note-exit', `${-enterFrom * 14}px`);
    noteCopy.style.setProperty('--note-entry', `${enterFrom * 14}px`);
    noteCopy.classList.add('is-leaving');
    fadeImageTo(document.getElementById('noteImage'), noteImages[nextIndex], noteAlts[nextIndex], {direction:enterFrom, scale:'1.01'});
    noteTransitionTimer = setTimeout(() => {
      document.getElementById('studioQuote').textContent = notes[nextIndex];
      document.getElementById('quoteLabel').textContent = `ملاحظة مَهْل / ${arabic(nextIndex + 1).padStart(2,'٠')}`;
      document.getElementById('quoteProgress').textContent = `${arabic(nextIndex + 1).padStart(2,'٠')} من ٠٣`;
      noteCopy.classList.remove('is-leaving');
      noteCopy.classList.add('is-entering');
      void noteCopy.offsetWidth;
      requestAnimationFrame(() => noteCopy.classList.remove('is-entering'));
    }, reducedMotion ? 0 : 220);
  }
  document.getElementById('quotePrev').addEventListener('click', () => setNote(noteIndex - 1));
  document.getElementById('quoteNext').addEventListener('click', () => setNote(noteIndex + 1));
  document.getElementById('appointmentForm').addEventListener('submit', event => {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) notify('النموذج تجريبي، ولم يتم إرسال طلب الموعد.');
  });

  const revealTargets = '.philosophy-photo,.philosophy-copy,.section-heading,.edit-card,.craft-film > img,.craft-title,.material-copy,.fabric-arch,.process-copy,.process-visual,.note-image,.note-copy,.atelier-banner > img,.atelier-title,.appointment-heading,.appointment-form,.site-footer .footer-main,.site-footer .footer-bottom';
  document.querySelectorAll(revealTargets).forEach(element => element.classList.add('reveal'));
  document.querySelectorAll('.philosophy-copy,.section-heading,.craft-title,.material-copy,.process-copy,.note-copy,.atelier-title,.appointment-heading').forEach(element => element.classList.add('reveal-stagger'));
  document.querySelectorAll('.philosophy-photo,.edit-card,.craft-film > img,.fabric-arch,.process-visual,.note-image,.atelier-banner > img').forEach(element => element.classList.add('reveal-image'));
  document.querySelectorAll('.edit-card').forEach((element, index) => element.style.setProperty('--reveal-delay', `${index * 120}ms`));
  document.querySelectorAll('.process-step').forEach((element, index) => element.style.setProperty('--step-delay', `${index * 125}ms`));
  document.querySelectorAll('.site-footer .footer-main,.site-footer .footer-bottom').forEach(element => element.classList.add('reveal-in-place'));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), {threshold:.12});
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  } else document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
  if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
    document.querySelectorAll('.look-stage, .fabric-arch').forEach(element => {
      let frame = 0;
      element.addEventListener('pointermove', event => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          const image = element.querySelector('img');
          if (!element.classList.contains('is-zoomed')) image.style.transform = `scale(1.018) translate(${x * 3}px,${y * 3}px)`;
        });
      }, {passive:true});
      element.addEventListener('pointerleave', () => {
        if (frame) cancelAnimationFrame(frame);
        if (!element.classList.contains('is-zoomed')) element.querySelector('img').style.transform = '';
      }, {passive:true});
    });
  }
  const welcomeScreen = document.getElementById('welcomeScreen');
  const welcomeStart = document.getElementById('welcomeStart');
  const welcomeVideo = document.getElementById('welcomeVideo');
  welcomeVideo?.addEventListener('timeupdate', () => {
    const progress = Math.min(welcomeVideo.currentTime / 5, 1);
    welcomeVideo.style.setProperty('--welcome-video-position', `${100 - progress * 55}%`);
  });
  function openWelcome() {
    welcomeScreen.classList.remove('is-closing');
    welcomeScreen.hidden = false;
    document.body.classList.add('welcome-open');
    window.scrollTo({top:0,left:0,behavior:'instant'});
    if (welcomeVideo) {
      try { welcomeVideo.currentTime = 0; } catch (_) {}
    }
    if (welcomeVideo && !reducedMotion) {
      welcomeVideo.play().catch(() => {});
    }
    requestAnimationFrame(() => welcomeStart.focus({preventScroll:true}));
  }
  function closeWelcome() {
    if (welcomeScreen.hidden) return;
    welcomeScreen.classList.add('is-closing');
    document.body.classList.remove('welcome-open');
    welcomeVideo?.pause();
    window.scrollTo({top:0,left:0,behavior:'instant'});
    setTimeout(() => { welcomeScreen.hidden = true; welcomeScreen.classList.remove('is-closing'); }, 420);
    document.getElementById('brandLink')?.focus({preventScroll:true});
  }
  openWelcome();
  window.addEventListener('pageshow', event => { if (event.persisted) openWelcome(); });
  welcomeStart.addEventListener('click', closeWelcome);
  welcomeScreen.addEventListener('keydown', event => { if (event.key === 'Escape') closeWelcome(); });

  renderLook(0);
  renderCart();
})();
