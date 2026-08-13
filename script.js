(async () => {
  const clearHash = () => {
    if (!window.location.hash) return;
    try { window.history.replaceState(null, document.title, `${window.location.pathname}${window.location.search}`); } catch (error) { /* इतिहास सुविधा वैकल्पिक हो */ }
  };
  clearHash();
  document.documentElement.lang = 'ne';
  document.title = 'सम्राट सिमेन्ट — भरपर्दो आपूर्ति विश्वासबाट सुरु हुन्छ';

  let data;
  try {
    const response = await fetch('company-data.json?v=nepali-6', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (!payload || typeof payload !== 'object') throw new Error('कम्पनी विवरणको ढाँचा सही छैन');
    data = payload;
  } catch (error) {
    console.error('सम्राट सिमेन्टको कम्पनी विवरण लोड हुन सकेन।', error);
    document.documentElement.dataset.dataError = 'true';
    return;
  }

  const market = data.market && typeof data.market === 'object' ? data.market : {};
  const publicPresence = data.publicPresence && typeof data.publicPresence === 'object' ? data.publicPresence : {};
  const facebookListing = publicPresence.facebookListing && typeof publicPresence.facebookListing === 'object' ? publicPresence.facebookListing : {};
  data.company = data.company && typeof data.company === 'object' ? data.company : {};
  data.contact = data.contact && typeof data.contact === 'object' ? data.contact : {};
  data.products = Array.isArray(data.products) ? data.products : [];
  data.evidence = Array.isArray(data.evidence) ? data.evidence : [];
  data.market = { ...market, buyerJourneys: Array.isArray(market.buyerJourneys) ? market.buyerJourneys : [] };
  data.reportedBrandPortfolio = data.reportedBrandPortfolio && typeof data.reportedBrandPortfolio === 'object' ? data.reportedBrandPortfolio : {};
  data.reportedBrandPortfolio.brands = Array.isArray(data.reportedBrandPortfolio.brands) ? data.reportedBrandPortfolio.brands : [];
  data.publicPresence = { ...publicPresence, facebookListing: { ...facebookListing, listingText: facebookListing.listingText || 'सार्वजनिक लिस्टिङ संकेत', searchDisplayedRating: facebookListing.searchDisplayedRating || 'मूल्याङ्कन पुष्टि गर्न बाँकी' } };

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const toNepaliDigits = value => String(value).replace(/\d/g, digit => '०१२३४५६७८९'[digit]);

  const header = $('#siteHeader');
  const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 20);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  const setMenu = open => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'मेनु बन्द गर्नुहोस्' : 'मेनु खोल्नुहोस्');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.hidden = !open;
    mobileMenu.classList.toggle('open', open);
    $('.menu-open', menuToggle).hidden = open;
    $('.menu-close', menuToggle).hidden = !open;
  };
  setMenu(false);
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  $$('.mobile-menu a').forEach(link => link.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') { setMenu(false); menuToggle.focus(); }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 820) setMenu(false); });

  const scrollToAnchor = event => {
    const origin = event.target instanceof Element ? event.target : null;
    const link = origin?.closest('a[href^="#"]');
    if (!link) return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    clearHash();
  };
  document.addEventListener('click', scrollToAnchor);
  clearHash();

  const revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion) {
    const revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
    }), { threshold: .12 });
    revealItems.forEach(item => revealObserver.observe(item));
  } else revealItems.forEach(item => item.classList.add('visible'));

  const liveSurfaces = $$('[data-live-surface]');
  if ('IntersectionObserver' in window) {
    const liveObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-live', entry.isIntersecting)), { threshold: .08 });
    liveSurfaces.forEach(surface => liveObserver.observe(surface));
  } else liveSurfaces.forEach(surface => surface.classList.add('is-live'));

  if (finePointer && !reducedMotion) {
    $$('.hero-stage').forEach(card => {
      card.addEventListener('pointermove', event => {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - .5;
        const y = (event.clientY - bounds.top) / bounds.height - .5;
        card.style.setProperty('--tilt-x', `${(y * -2.5).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 2.5).toFixed(2)}deg`);
      });
      card.addEventListener('pointerleave', () => { card.style.setProperty('--tilt-x', '0deg'); card.style.setProperty('--tilt-y', '0deg'); });
    });
  }

  const counters = $$('[data-count]');
  const countUp = element => {
    if (element.dataset.counted) return;
    element.dataset.counted = 'true';
    const target = Number(element.dataset.count);
    if (reducedMotion || !('requestAnimationFrame' in window)) { element.textContent = toNepaliDigits(target); return; }
    const start = performance.now();
    const tick = now => {
      const progress = Math.min((now - start) / 1050, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = toNepaliDigits(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reducedMotion) {
    const counterObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { countUp(entry.target); counterObserver.unobserve(entry.target); }
    }), { threshold: .5 });
    counters.forEach(counter => counterObserver.observe(counter));
  } else counters.forEach(countUp);

  $('#companyLegalName').textContent = 'सम्राट सिमेन्ट कम्पनी प्रा.लि.';
  $('#companyPlantAddress').innerHTML = 'लमही नगरपालिका, वडा नं. ७, कमानपुर, दाङ, नेपाल<small>प्रकाशित स्थान</small>';
  $('#companyEstablished').innerHTML = '२०१३<small>सार्वजनिक रूपमा उल्लेख</small>';
  $('#companySize').innerHTML = '५०१–१,००० कर्मचारी<small>लिङ्क्डइन प्रोफाइल दायरा</small>';
  $('#companyIndustry').innerHTML = 'सिमेन्ट उत्पादन / निर्माण हार्डवेयर<small>स्रोतअनुसार विवरण फरक</small>';
  const publicPhone = data.contact.publicListingPhone || data.publicPresence.facebookListing.phoneText || '+977 82-540767';
  const phoneHref = publicPhone.replace(/\D/g, '');
  $('#publicPhoneLink').href = `tel:${phoneHref}`;
  $('#publicPhoneLink').textContent = toNepaliDigits(publicPhone);
  $('#headerPhone').href = `tel:${phoneHref}`;
  if (data.contact.officialWebsite) $('#officialSiteLink').href = data.contact.officialWebsite;
  $('#phoneNote').textContent = 'सार्वजनिक Facebook लिस्टिङ; प्रकाशनअघि पुष्टि गर्नुहोस् / व्यावसायिक डेस्क पुष्टि गर्न बाँकी';

  const buyerTranslation = {
    dealer: { label: 'डिलर / वितरक', action: 'हालको क्षेत्र, उपलब्धता र सर्तबारे सोध्नुहोस्', status: 'व्यावसायिक पुष्टि आवश्यक' },
    contractor: { label: 'ठेकेदार / निर्माणकर्ता', action: 'उपयुक्त उत्पादन र हालका परीक्षण कागजात माग्नुहोस्', status: 'प्राविधिक पुष्टि आवश्यक' },
    project: { label: 'पूर्वाधार परियोजना', action: 'मात्रा, डेलिभरी स्थान र समयतालिका पठाउनुहोस्', status: 'व्यावसायिक प्रतिक्रिया आवश्यक' }
  };
  const buyerGrid = $('#buyerGrid');
  const buyerJourneys = Array.isArray(data.market?.buyerJourneys) ? data.market.buyerJourneys : [];
  buyerGrid.innerHTML = buyerJourneys.map((buyer, index) => {
    const translated = buyerTranslation[buyer.id] || { label: 'खरिदकर्ता', action: 'आफ्नो आवश्यकता पठाउनुहोस्', status: 'पुष्टि आवश्यक' };
    return `<article class="buyer-card reveal ${index ? `delay-${Math.min(index, 3)}` : ''}"><span class="buyer-number">${toNepaliDigits(index + 1).padStart(2, '०')}</span><h3>${escapeHTML(translated.label)}</h3><p>${escapeHTML(translated.action)}।</p><span class="buyer-action">${escapeHTML(translated.status)} <span aria-hidden="true">↗</span></span></article>`;
  }).join('');
  buyerGrid.querySelectorAll('.reveal').forEach(item => item.classList.add('visible'));

  const productTranslations = {
    opc: { code: 'OPC / प्रिमियम दायरा', name: 'ओर्डिनरी पोर्टल्यान्ड सिमेन्ट', positioning: 'हालको ग्रेड र परीक्षण तथ्याङ्क पुष्टि भएको संरचनात्मक तथा पूर्वाधार कामका लागि OPC।', pack: 'OPC / प्रिमियम दायरा', meta: [['प्रयोग', 'पूर्वाधार / संरचना'], ['ब्रान्ड समूह', 'प्रिमियम उदाहरण'], ['अर्को सोध्नुहोस्', 'हालको ग्रेड + तथ्याङ्क']] },
    ppc: { code: 'PPC / दैनिक निर्माण', name: 'पोर्टल्यान्ड पोजोलाना सिमेन्ट', positioning: 'इँटाको गारो, प्लास्टर, टायल र वाटरप्रुफिङका लागि सार्वजनिक रूपमा उल्लेख गरिएको PPC। कामअनुसार हालको उत्पादन तथ्याङ्क पुष्टि गर्नुहोस्।', pack: 'PPC / दैनिक निर्माण', meta: [['प्रयोग', 'गारो / प्लास्टर / टायल'], ['ब्रान्ड समूह', 'दैनिक निर्माण'], ['अर्को सोध्नुहोस्', 'हालको ग्रेड + तथ्याङ्क']] },
    bulk: { code: 'थोक / परियोजना आपूर्ति', name: 'क्लिङ्कर र थोक आपूर्ति', positioning: 'ब्याचिङ प्लान्ट, वितरक र पूर्वाधार परियोजनाका लागि प्रत्यक्ष मात्रा तथा सर्तबारे छलफल गर्ने बाटो।', pack: 'थोक / परियोजना आपूर्ति', meta: [['खरिदकर्ता', 'डिलर / परियोजना'], ['ढाँचा', 'थोक / प्रत्यक्ष सर्त'], ['अर्को सोध्नुहोस्', 'मात्रा + डेलिभरी']] }
  };
  const productTabs = $$('.product-tab');
  const productDetail = $('#productDetail');
  const packVisual = $('#packVisual');
  const productCode = $('#productCode');
  const productNumber = $('#productNumber');
  const productTitle = $('#productTitle');
  const productCopy = $('#productCopy');
  const productMeta = $('#productMeta');
  const brandExamples = $('#brandExamples');
  const packLabel = $('#packLabel');
  const quoteProduct = $('#quoteProduct');
  const productBriefLink = $('#productBriefLink');
  const fallbackProduct = { id: 'opc', name: 'ओर्डिनरी पोर्टल्यान्ड सिमेन्ट', shortName: 'OPC', code: 'OPC / प्रिमियम दायरा', positioning: 'हालको उत्पादन विवरण अद्यावधिक हुँदैछ। ग्रेड, तथ्याङ्क र उपलब्धता सम्राटसँग पुष्टि गर्नुहोस्।', brandExamples: [] };
  const productData = Object.fromEntries(data.products.map((product, index) => [product.id, { ...product, number: `${toNepaliDigits(String(index + 1).padStart(2, '0'))}—०३` }]));
  const formProductValue = { opc: 'OPC', ppc: 'PPC', bulk: 'bulk' };
  const productMetaLabels = {
    opc: [['प्रयोग', 'पूर्वाधार / संरचना'], ['ब्रान्ड समूह', 'प्रिमियम उदाहरण'], ['अर्को सोध्नुहोस्', 'हालको ग्रेड + तथ्याङ्क']],
    ppc: [['प्रयोग', 'गारो / प्लास्टर / टायल'], ['ब्रान्ड समूह', 'दैनिक निर्माण'], ['अर्को सोध्नुहोस्', 'हालको ग्रेड + तथ्याङ्क']],
    bulk: [['खरिदकर्ता', 'डिलर / परियोजना'], ['ढाँचा', 'थोक / प्रत्यक्ष सर्त'], ['अर्को सोध्नुहोस्', 'मात्रा + डेलिभरी']]
  };
  const packLabels = { opc: 'OPC / प्रिमियम दायरा', ppc: 'PPC / दैनिक निर्माण', bulk: 'थोक / परियोजना आपूर्ति' };

  const renderProduct = (key, animate = false) => {
    const product = productData[key] || productData.opc || fallbackProduct;
    const translated = productTranslations[product.id] || productTranslations.opc;
    productDetail.dataset.product = product.id;
    const liveClass = packVisual.classList.contains('is-live') ? ' is-live' : '';
    packVisual.className = `pack-visual ${product.id}${liveClass}`;
    productCode.textContent = translated.code;
    productNumber.textContent = product.number || '०१—०३';
    productTitle.textContent = translated.name;
    productCopy.textContent = translated.positioning;
    packLabel.textContent = translated.pack || packLabels[product.id];
    const metaLabels = productMetaLabels[product.id] || productMetaLabels.opc;
    productMeta.innerHTML = metaLabels.map(([label, value]) => `<div><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join('');
    const brands = Array.isArray(product.brandExamples) ? product.brandExamples : [];
    brandExamples.innerHTML = brands.length ? brands.map(brand => `<span>${escapeHTML(brand)}</span>`).join('') : '<span>हालका ब्रान्ड पुष्टि गर्नुहोस्</span>';
    productTabs.forEach(tab => {
      const tabTranslation = productTranslations[tab.dataset.product];
      if (!tabTranslation) return;
      tab.setAttribute('aria-selected', String(tab.dataset.product === product.id));
      $('.tab-code', tab).textContent = tabTranslation.code;
      $('.tab-name', tab).textContent = tabTranslation.name;
    });
    productBriefLink.dataset.product = product.id;
    productBriefLink.innerHTML = 'यो सामग्रीबारे सोध्नुहोस् <span aria-hidden="true">↗</span>';
    if (animate && !reducedMotion) { productDetail.classList.remove('swapping'); requestAnimationFrame(() => productDetail.classList.add('swapping')); }
  };
  productTabs.forEach(tab => tab.addEventListener('click', event => renderProduct(tab.dataset.product, event.detail > 0)));
  $('#productTabs').addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const current = productTabs.indexOf(document.activeElement);
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const next = (current + direction + productTabs.length) % productTabs.length;
    productTabs[next].focus();
    renderProduct(productTabs[next].dataset.product, false);
  });
  productDetail.addEventListener('animationend', () => productDetail.classList.remove('swapping'));
  productBriefLink.addEventListener('click', () => { quoteProduct.value = formProductValue[productBriefLink.dataset.product || 'opc']; });
  renderProduct('opc');

  const sourceTypes = ['प्लान्ट प्रोफाइल', 'रेटिङ सन्दर्भ', 'रेटिङ सन्दर्भ', 'रेटिङ सन्दर्भ', 'उद्योग समाचार', 'सार्वजनिक लिस्टिङ', 'परियोजना पोस्ट'];
  const sourceTitles = ['सम्राट, दाङ', 'सम्राट सिमेन्ट — बैंक सुविधा रेटिङ', 'सम्राट सिमेन्ट — बैंक सुविधा रेटिङ', 'सम्राट सिमेन्ट — २०२२ रेटिङ', 'सम्राट र दाङ सिमेन्ट लगानी स्वीकृति', 'सम्राट सिमेन्ट सार्वजनिक Facebook लिस्टिङ', '७ MW अपशिष्ट ताप पुनःप्राप्ति परियोजना सन्दर्भ'];
  $('#sourceGrid').innerHTML = data.evidence.map((item, index) => `<a class="source-card" href="${escapeHTML(item.url || '#proof')}" target="_blank" rel="noopener noreferrer"><span class="source-type">${toNepaliDigits(String(index + 1).padStart(2, '०'))} / ${sourceTypes[index] || 'स्रोत'}</span><h3>${sourceTitles[index] || 'सार्वजनिक स्रोत'}</h3><p>${index === 0 ? 'CG Cement' : 'सार्वजनिक स्रोत'} / स्रोत पुष्टि गर्नुहोस्</p><div class="source-foot"><span>सार्वजनिक प्रमाण / पुष्टि</span><span aria-hidden="true">↗</span></div></a>`).join('');
  $('#portfolioList').innerHTML = data.reportedBrandPortfolio.brands.map(brand => `<span class="portfolio-chip">${escapeHTML(brand)}</span>`).join('');
  $('#portfolioNote').textContent = '२०२५ सन्दर्भ / हालको दायरा पुष्टि गर्नुहोस्';
  $('#socialSignal').textContent = '९६% सिफारिस';
  $('#socialSignalDetail').textContent = 'सार्वजनिक लिस्टिङ संकेत / संख्या प्रत्यक्ष पुष्टि गर्नुपर्ने';

  const form = $('#briefForm');
  const formStatus = $('#formStatus');
  const formMessage = $('#formMessage');
  const formSubmit = $('#formSubmit');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    formStatus.textContent = 'डेटा पठाइएको छैन / विवरण स्थानीय रूपमा सुरक्षित भयो';
    formStatus.classList.add('success');
    formMessage.classList.add('visible');
    formSubmit.classList.add('done');
    formSubmit.disabled = true;
    formSubmit.setAttribute('aria-disabled', 'true');
  });

  $('#year').textContent = '२०२६';
  window.samratCompanyData = data;
})();
