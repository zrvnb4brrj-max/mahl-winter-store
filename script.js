(() => {
  const arabic = value => String(value).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[digit]);
  const products = {
    'coat-rime': {name:'معطف ريمة', detail:'صوف ناعم · أزرق ثلجي', price:840, image:'assets/mahl-look-01.jpg'},
    'knit-samar': {name:'كنزة سمر', detail:'ميرينو ناعم · موف باهت', price:420, image:'assets/mahl-fabric.jpg'},
    'shawl-nasaj': {name:'وشاح نسيج', detail:'صوف ممشط · غابة', price:195, image:'assets/mahl-scarf.jpg'},
    'jacket-madar': {name:'جاكيت مدار', detail:'صوف مصقول · توت داكن', price:710, image:'assets/mahl-look-02.jpg'},
    'coat-ghaym': {name:'معطف غيم', detail:'صوف ناعم · رمادي حمامي', price:880, image:'assets/mahl-look-03.jpg'},
    'layer-sahab': {name:'طبقة سحاب', detail:'نسيج دافئ · رمادي فاتح', price:360, image:'assets/mahl-look-03.jpg'}
  };
  const looks = [
    {name:'صباح هادئ', image:'assets/mahl-look-01.jpg', alt:'إطلالة شتوية كاملة بمعطف صوفي أزرق ثلجي', products:['coat-rime','knit-samar','shawl-nasaj']},
    {name:'لون المدينة', image:'assets/mahl-look-02.jpg', alt:'إطلالة رجالية بطبقة صوفية بلون التوت وكنزة ثلجية', products:['jacket-madar','knit-samar','shawl-nasaj']},
    {name:'آخر النهار', image:'assets/mahl-look-03.jpg', alt:'إطلالة شتوية مشتركة بألوان موف ورمادي هادئة', products:['coat-ghaym','layer-sahab','shawl-nasaj']}
  ];
  const productList = document.getElementById('lookProducts');
  const emptyLook = document.getElementById('emptyLook');
  const searchPanel = document.getElementById('searchPanel');
  const searchInput = document.getElementById('searchInput');
  const lookButtons = [...document.querySelectorAll('.look-choice')];
  const lookImage = document.getElementById('lookImage');
  const lookCaption = document.getElementById('lookCaption');
  const cart = new Map();
  const cartDrawer = document.getElementById('cartDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const cartItems = document.getElementById('cartItems');
  const toast = document.getElementById('toast');
  let currentLook = 0;
  let previousFocus = null;
  let toastTimer = null;

  const notify = message => {
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2300);
  };
  function productMarkup(id) {
    const item = products[id];
    return `<article class="look-product" data-product-id="${id}"><img src="${item.image}" alt="${item.name}"><div class="look-product-copy"><small>MAHL / WINTER LAYER</small><h2>${item.name}</h2><span>${item.detail}</span><strong>${arabic(item.price.toLocaleString('en-US'))} ر.س</strong></div><div class="look-product-actions"><button class="favorite-button" type="button" aria-label="أضف ${item.name} إلى المفضلة" aria-pressed="false">♡</button><button class="add-button" type="button" data-add="${id}" aria-label="أضف ${item.name} إلى الحقيبة">+</button></div></article>`;
  }
  function renderLook(index) {
    currentLook = index;
    const look = looks[index];
    lookButtons.forEach((button, i) => {
      const active = i === index;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    lookImage.parentElement.classList.add('is-changing');
    const nextImage = new Image();
    nextImage.onload = () => {
      if (currentLook !== index) return;
      lookImage.src = look.image;
      lookImage.alt = look.alt;
      lookImage.parentElement.classList.remove('is-changing');
    };
    nextImage.onerror = () => { if (currentLook === index) lookImage.parentElement.classList.remove('is-changing'); };
    nextImage.src = look.image;
    lookCaption.textContent = `${look.name} / ${arabic(index + 1).padStart(2, '٠')}`;
    productList.innerHTML = look.products.map(productMarkup).join('');
    document.getElementById('lookCount').textContent = arabic(look.products.length).padStart(2, '٠');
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
    const open = searchPanel.hidden;
    searchPanel.hidden = !open;
    if (open) searchInput.focus(); else closeSearch();
  });
  document.getElementById('searchClose').addEventListener('click', closeSearch);
  searchInput.addEventListener('keydown', event => { if (event.key === 'Escape') closeSearch(); });

  const nav = document.getElementById('mainNav');
  const menuToggle = document.getElementById('menuToggle');
  function closeNav() {
    nav.classList.remove('is-open');
    nav.inert = matchMedia('(max-width:680px)').matches;
    menuToggle.setAttribute('aria-expanded','false');
    menuToggle.setAttribute('aria-label','فتح القائمة');
  }
  menuToggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    nav.inert = !open && matchMedia('(max-width:680px)').matches;
    menuToggle.setAttribute('aria-expanded',String(open));
    menuToggle.setAttribute('aria-label',open?'إغلاق القائمة':'فتح القائمة');
  });
  nav.inert = matchMedia('(max-width:680px)').matches;
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNav));
  document.addEventListener('click', event => {
    if (nav.classList.contains('is-open') && !nav.contains(event.target) && !menuToggle.contains(event.target)) closeNav();
  });
  matchMedia('(max-width:680px)').addEventListener('change', closeNav);

  function renderCart() {
    const count = [...cart.values()].reduce((sum, quantity) => sum + quantity, 0);
    const total = [...cart.entries()].reduce((sum, [id, quantity]) => sum + products[id].price * quantity, 0);
    document.getElementById('cartCount').textContent = arabic(count);
    document.getElementById('drawerCount').textContent = `(${arabic(count)})`;
    document.getElementById('subtotal').textContent = `${arabic(total.toLocaleString('en-US'))} ر.س`;
    if (!count) { cartItems.innerHTML = '<p class="cart-empty">لم تختر قطعة بعد.</p>'; return; }
    cartItems.innerHTML = [...cart.entries()].map(([id, quantity]) => {
      const item = products[id];
      return `<div class="cart-line"><img src="${item.image}" alt=""><div><h3>${item.name}</h3><p>${item.detail} · العدد ${arabic(quantity)}</p><button type="button" data-remove="${id}">إزالة</button></div><strong>${arabic((item.price*quantity).toLocaleString('en-US'))} ر.س</strong></div>`;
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
      favorite.setAttribute('aria-pressed',String(active));
      favorite.textContent = active ? '♥' : '♡';
      notify(active ? 'أضفنا القطعة إلى المفضلة.' : 'أزلنا القطعة من المفضلة.');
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
    cartDrawer.classList.remove('is-open'); backdrop.classList.remove('is-open');
    cartDrawer.inert = true; cartDrawer.setAttribute('aria-hidden','true');
    setTimeout(() => { backdrop.hidden = true; },270);
    if (previousFocus?.focus) previousFocus.focus();
  }
  document.getElementById('cartOpen').addEventListener('click',openCart);
  document.getElementById('cartClose').addEventListener('click',closeCart);
  backdrop.addEventListener('click',closeCart);
  document.getElementById('checkoutButton').addEventListener('click',() => notify('هذه معاينة للمتجر، ولا تتم معالجة المدفوعات.'));
  document.addEventListener('keydown',event => {
    if (event.key !== 'Escape') return;
    if (cartDrawer.classList.contains('is-open')) closeCart();
    if (!searchPanel.hidden) closeSearch();
    if (nav.classList.contains('is-open')) { closeNav(); menuToggle.focus(); }
  });

  const fabrics = {
    wool:{name:'صوف ناعم',description:'صوف خفيف ينساب بنعومة ويحفظ دفء الطبقة.',image:'assets/mahl-fabric.jpg',alt:'طيات صوف فاتح بألوان ثلجية وموف'},
    knit:{name:'نسيج مضفّر',description:'خيوط بارزة تمنح القطعة ملمساً واضحاً ودفئاً أقرب.',image:'assets/mahl-scarf.jpg',alt:'نسيج وشاح صوفي أخضر داكن بخيوط بارزة'},
    quilt:{name:'مبطّن هادئ',description:'طبقة خفيفة تحبس الدفء من دون أن تثقل الحركة.',image:'assets/mahl-craft.jpg',alt:'تفاصيل نسيج مبطّن قيد الخياطة'}
  };
  const fabricImage = document.getElementById('fabricImage');
  document.querySelectorAll('.fabric-option').forEach((button,index) => button.addEventListener('click',() => {
    const fabric = fabrics[button.dataset.fabric];
    document.querySelectorAll('.fabric-option').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active',active); item.setAttribute('aria-pressed',String(active));
    });
    fabricImage.style.opacity = '0';
    setTimeout(() => { fabricImage.src = fabric.image; fabricImage.alt = fabric.alt; fabricImage.style.opacity = '1'; },120);
    document.getElementById('fabricName').textContent = fabric.name;
    document.getElementById('fabricDescription').textContent = fabric.description;
    document.getElementById('fabricNumber').textContent = `${arabic(index+1).padStart(2,'٠')} / ٠٣`;
    document.getElementById('fabricMeter').style.width = `${((index+1)/3)*100}%`;
  }));

  const processSteps = [
    {image:'assets/mahl-atelier.jpg',alt:'قصاصات أقمشة ودفتر ملاحظات على طاولة المشغل'},
    {image:'assets/mahl-look-03.jpg',alt:'اختبار طبقات شتوية بألوان ناعمة'},
    {image:'assets/mahl-craft.jpg',alt:'يد تضبط غرزة على قماش شتوي'},
    {image:'assets/mahl-look-01.jpg',alt:'إطلالة شتوية مكتملة بمعطف صوفي'}
  ];
  document.querySelectorAll('.process-step').forEach(button => button.addEventListener('click',() => {
    const index = Number(button.dataset.step);
    document.querySelectorAll('.process-step').forEach(item => {
      const active = item === button;
      item.classList.toggle('is-active',active); item.setAttribute('aria-pressed',String(active));
    });
    const image = document.getElementById('processImage');
    image.style.opacity = '0';
    setTimeout(() => { image.src = processSteps[index].image; image.alt = processSteps[index].alt; image.style.opacity = '1'; },130);
    document.getElementById('processImageLabel').textContent = `مَهْل / ${arabic(index+1).padStart(2,'٠')}`;
  }));

  const notes = [
    'نترك للخامة أن تقودنا؛ ثم نضيف إليها ما يجعلها قريبة منك.',
    'حين تخف التفاصيل، يظهر ما صنعته اليد وما اختارته العين.',
    'الطبقة الجيدة تمنحك مساحة أكبر لتعيش يومك كما هو.'
  ];
  let noteIndex = 0;
  function setNote(index) {
    noteIndex = (index + notes.length) % notes.length;
    document.getElementById('studioQuote').textContent = notes[noteIndex];
    document.getElementById('quoteLabel').textContent = `دفتر المشغل / ${arabic(noteIndex+1).padStart(2,'٠')}`;
    document.getElementById('quoteProgress').textContent = `${arabic(noteIndex+1).padStart(2,'٠')} — ٠٣`;
    document.getElementById('noteImage').src = ['assets/mahl-look-03.jpg','assets/mahl-atelier.jpg','assets/mahl-look-02.jpg'][noteIndex];
    document.getElementById('noteImage').alt = ['طبقات شتوية في إطلالة مَهْل','تفاصيل داخل مشغل مَهْل','إطلالة رجالية بطبقات شتوية'][noteIndex];
  }
  document.getElementById('quotePrev').addEventListener('click',() => setNote(noteIndex-1));
  document.getElementById('quoteNext').addEventListener('click',() => setNote(noteIndex+1));
  document.getElementById('newsletterForm').addEventListener('submit',event => {
    event.preventDefault();
    if (event.currentTarget.reportValidity()) { notify('هذا النموذج تجريبي ولم يُسجّل البريد.'); event.currentTarget.reset(); }
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
  } else document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
  if (matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) {
    document.querySelectorAll('.look-image,.fabric-arch').forEach(element => {
      let frame = 0;
      element.addEventListener('pointermove',event => {
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          const rect = element.getBoundingClientRect();
          const x = (event.clientX-rect.left)/rect.width-.5;
          const y = (event.clientY-rect.top)/rect.height-.5;
          const image = element.querySelector('img');
          image.style.transform = `scale(1.025) translate(${x*4}px,${y*4}px)`;
        });
      },{passive:true});
      element.addEventListener('pointerleave',() => {
        if (frame) cancelAnimationFrame(frame);
        element.querySelector('img').style.transform = '';
      },{passive:true});
    });
  }
  renderLook(0);
  renderCart();
})();
