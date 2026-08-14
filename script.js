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
  const formatDigits = (value, lang = 'ne') => String(value).replace(/\d/g, digit => lang === 'en' ? digit : '०१२३४५६७८९'[digit]);

  const header = $('#siteHeader');
  const syncHeader = () => header.classList.toggle('scrolled', window.scrollY > 20);
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  const setMenu = open => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'मेनु बन्द गर्नुहोस्' : 'मेनु खोल्नुहोस्');
    mobileMenu.hidden = !open;
    if (!open && mobileMenu.contains(document.activeElement)) document.activeElement.blur();
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.classList.toggle('open', open);
    const openIcon = $('.menu-open', menuToggle);
    const closeIcon = $('.menu-close', menuToggle);
    if (openIcon) openIcon.hidden = open;
    if (closeIcon) closeIcon.hidden = !open;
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
    if (reducedMotion || !('requestAnimationFrame' in window)) { element.textContent = formatDigits(target, currentLang); return; }
    const start = performance.now();
    const tick = now => {
      const progress = Math.min((now - start) / 1050, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = formatDigits(Math.round(target * eased), currentLang);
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

  const html = document.documentElement;
  const savedLang = localStorage.getItem('lang') || 'ne';
  let currentLang = savedLang;
  html.setAttribute('data-lang', savedLang);

  const publicPhone = data.contact.publicListingPhone || data.publicPresence.facebookListing.phoneText || '+977 82-540767';
  const phoneHref = publicPhone.replace(/\D/g, '');
  $('#publicPhoneLink').href = `tel:${phoneHref}`;
  $('#publicPhoneLink').textContent = formatDigits(publicPhone, savedLang);
  $('#headerPhone').href = `tel:${phoneHref}`;
  const officialSiteLink = $('#officialSiteLink');
  if (data.contact.officialWebsite && officialSiteLink) officialSiteLink.href = data.contact.officialWebsite;

  const buyerTranslation = {
    dealer: { label: 'डिलर / वितरक', action: 'हालको क्षेत्र, उपलब्धता र सर्तबारे सोध्नुहोस्', status: 'व्यावसायिक पुष्टि आवश्यक' },
    contractor: { label: 'ठेकेदार / निर्माणकर्ता', action: 'उपयुक्त उत्पादन र हालका परीक्षण कागजात माग्नुहोस्', status: 'प्राविधिक पुष्टि आवश्यक' },
    project: { label: 'पूर्वाधार परियोजना', action: 'मात्रा, डेलिभरी स्थान र समयतालिका पठाउनुहोस्', status: 'व्यावसायिक प्रतिक्रिया आवश्यक' }
  };
  const renderBuyerCards = lang => {
    const buyerGrid = $('#buyerGrid');
    const buyerJourneys = Array.isArray(data.market?.buyerJourneys) ? data.market.buyerJourneys : [];
    buyerGrid.innerHTML = buyerJourneys.map((buyer, index) => {
      const labelKey = `buyer.card.${buyer.id}.label`;
      const actionKey = `buyer.card.${buyer.id}.action`;
      const statusKey = `buyer.card.${buyer.id}.status`;
      const translated = {
        label: (i18n[lang] && i18n[lang][labelKey]) || buyerTranslation[buyer.id]?.label || 'खरिदकर्ता',
        action: (i18n[lang] && i18n[lang][actionKey]) || buyerTranslation[buyer.id]?.action || 'आफ्नो आवश्यकता पठाउनुहोस्',
        status: (i18n[lang] && i18n[lang][statusKey]) || buyerTranslation[buyer.id]?.status || 'पुष्टि आवश्यक',
      };
      return `<article class="buyer-card reveal ${index ? `delay-${Math.min(index, 3)}` : ''}"><span class="buyer-number">${formatDigits(index + 1, lang).padStart(2, lang === 'en' ? '0' : '०')}</span><h3>${escapeHTML(translated.label)}</h3><p>${escapeHTML(translated.action)}${lang === 'en' ? '.' : '।'}</p><span class="buyer-action">${escapeHTML(translated.status)} <span aria-hidden="true">↗</span></span></article>`;
    }).join('');
    buyerGrid.querySelectorAll('.reveal').forEach(item => item.classList.add('visible'));
  };
  const renderSourceGrid = lang => {
    const sourceTypes = [
      (i18n[lang] && i18n[lang]['source.type.0']) || 'प्लान्ट प्रोफाइल',
      (i18n[lang] && i18n[lang]['source.type.1']) || 'रेटिङ सन्दर्भ',
      (i18n[lang] && i18n[lang]['source.type.2']) || 'रेटिङ सन्दर्भ',
      (i18n[lang] && i18n[lang]['source.type.3']) || 'रेटिङ सन्दर्भ',
      (i18n[lang] && i18n[lang]['source.type.4']) || 'उद्योग समाचार',
      (i18n[lang] && i18n[lang]['source.type.5']) || 'सार्वजनिक लिस्टिङ',
      (i18n[lang] && i18n[lang]['source.type.6']) || 'परियोजना पोस्ट',
    ];
    const sourceTitles = [
      (i18n[lang] && i18n[lang]['source.title.0']) || 'सम्राट, दाङ',
      (i18n[lang] && i18n[lang]['source.title.1']) || 'सम्राट सिमेन्ट — बैंक सुविधा रेटिङ',
      (i18n[lang] && i18n[lang]['source.title.2']) || 'सम्राट सिमेन्ट — बैंक सुविधा रेटिङ',
      (i18n[lang] && i18n[lang]['source.title.3']) || 'सम्राट सिमेन्ट — २०२२ रेटिङ',
      (i18n[lang] && i18n[lang]['source.title.4']) || 'सम्राट र दाङ सिमेन्ट लगानी स्वीकृति',
      (i18n[lang] && i18n[lang]['source.title.5']) || 'सम्राट सिमेन्ट सार्वजनिक Facebook लिस्टिङ',
      (i18n[lang] && i18n[lang]['source.title.6']) || '७ MW अपशिष्ट ताप पुनःप्राप्ति परियोजना सन्दर्भ',
    ];
    const sourceFoot = (i18n[lang] && i18n[lang]['source.foot']) || 'सार्वजनिक प्रमाण / पुष्टि';
    const sourceSource0 = (i18n[lang] && i18n[lang]['source.source.0']) || 'CG Cement';
    const sourceSourceDefault = (i18n[lang] && i18n[lang]['source.source.default']) || 'सार्वजनिक स्रोत';
    $('#sourceGrid').innerHTML = data.evidence.map((item, index) => `<a class="source-card" href="${escapeHTML(item.url || '#proof')}" target="_blank" rel="noopener noreferrer"><span class="source-type">${formatDigits(String(index + 1).padStart(2, lang === 'en' ? '0' : '०'), lang)} / ${escapeHTML(sourceTypes[index] || 'स्रोत')}</span><h3>${escapeHTML(sourceTitles[index] || 'सार्वजनिक स्रोत')}</h3><p>${index === 0 ? escapeHTML(sourceSource0) : escapeHTML(sourceSourceDefault)} / ${lang === 'ne' ? 'स्रोत पुष्टि गर्नुहोस्' : 'verify source'}</p><div class="source-foot"><span>${escapeHTML(sourceFoot)}</span><span aria-hidden="true">↗</span></div></a>`).join('');
  };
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
  const productData = Object.fromEntries(data.products.map(product => [product.id, { ...product }]));
  const productNumberText = (id, lang) => {
    const products = Array.isArray(data.products) ? data.products : [];
    const index = products.findIndex(item => item.id === id);
    const position = index >= 0 ? index + 1 : 1;
    return `${formatDigits(position, lang)}—${formatDigits(products.length || 3, lang)}`;
  };
  const formProductValue = { opc: 'OPC', ppc: 'PPC', bulk: 'bulk' };
  const productMetaLabels = {
    opc: [
      { ne: 'प्रयोग', en: 'Use', neValue: 'पूर्वाधार / संरचना', enValue: 'Infrastructure / Structure' },
      { ne: 'ब्रान्ड समूह', en: 'Brand Group', neValue: 'प्रिमियम उदाहरण', enValue: 'Premium Example' },
      { ne: 'अर्को सोध्नुहोस्', en: 'Ask More', neValue: 'हालको ग्रेड + तथ्याङ्क', enValue: 'Current Grade + Data' },
    ],
    ppc: [
      { ne: 'प्रयोग', en: 'Use', neValue: 'गारो / प्लास्टर / टायल', enValue: 'Mortar / Plaster / Tile' },
      { ne: 'ब्रान्ड समूह', en: 'Brand Group', neValue: 'दैनिक निर्माण', enValue: 'Daily Construction' },
      { ne: 'अर्को सोध्नुहोस्', en: 'Ask More', neValue: 'हालको ग्रेड + तथ्याङ्क', enValue: 'Current Grade + Data' },
    ],
    bulk: [
      { ne: 'खरिदकर्ता', en: 'Buyer', neValue: 'डिलर / परियोजना', enValue: 'Dealer / Project' },
      { ne: 'ढाँचा', en: 'Format', neValue: 'थोक / प्रत्यक्ष सर्त', enValue: 'Bulk / Direct Terms' },
      { ne: 'अर्को सोध्नुहोस्', en: 'Ask More', neValue: 'मात्रा + डेलिभरी', enValue: 'Quantity + Delivery' },
    ],
  };
  const packLabels = { opc: 'OPC / प्रिमियम दायरा', ppc: 'PPC / दैनिक निर्माण', bulk: 'थोक / परियोजना आपूर्ति' };

  const renderProductTabsI18n = lang => {
    const currentId = productDetail.dataset.product || 'opc';
    const product = productData[currentId] || productData.opc || fallbackProduct;
    const codeKey = `product.tab.${currentId}.code`;
    const nameKey = `product.tab.${currentId}.name`;
    productTabs.forEach(tab => {
      const tabId = tab.dataset.product;
      const tCode = (i18n[lang] && i18n[lang][`product.tab.${tabId}.code`]) || '';
      const tName = (i18n[lang] && i18n[lang][`product.tab.${tabId}.name`]) || '';
      $('.tab-code', tab).textContent = tCode;
      $('.tab-name', tab).textContent = tName;
    });
    const posKey = `product.detail.${currentId}.positioning`;
    const packKey = `product.detail.${currentId}.pack`;
    if (i18n[lang] && i18n[lang][codeKey]) productCode.textContent = i18n[lang][codeKey];
    if (i18n[lang] && i18n[lang][nameKey]) productTitle.textContent = i18n[lang][nameKey];
    if (i18n[lang] && i18n[lang][posKey]) productCopy.textContent = i18n[lang][posKey];
    if (i18n[lang] && i18n[lang][packKey]) packLabel.textContent = i18n[lang][packKey];
    productNumber.textContent = productNumberText(currentId, lang);
    const briefKey = 'product.brief.link';
    if (i18n[lang] && i18n[lang][briefKey]) productBriefLink.innerHTML = i18n[lang][briefKey];
    const brandFallback = (i18n[lang] && i18n[lang]['product.brand.fallback']) || '';
    if (brandFallback && (!product.brandExamples || !product.brandExamples.length)) {
      brandExamples.innerHTML = `<span>${escapeHTML(brandFallback)}</span>`;
    }
    const metaItems = productMetaLabels[currentId] || productMetaLabels.opc;
    productMeta.innerHTML = metaItems.map(item => {
      const label = lang === 'en' ? item.en : item.ne;
      const value = lang === 'en' ? item.enValue : item.neValue;
      return `<div><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`;
    }).join('');
  };
  const renderFooterBottom = lang => {
    const footerBottom = $('.footer-bottom[data-i18n-html]');
    if (!footerBottom) return;
    const key = footerBottom.getAttribute('data-i18n-html');
    const raw = (i18n[lang] && i18n[lang][key]) || '';
    footerBottom.innerHTML = raw.replace('{year}', formatDigits(new Date().getFullYear(), lang));
  };
  const renderFormLabels = lang => {
    const formLabels = {
      'quoteProduct': 'enquiry.form.label.product',
      'quoteName': 'enquiry.form.label.name',
      'quoteCompany': 'enquiry.form.label.company',
      'quotePhone': 'enquiry.form.label.phone',
      'quoteEmail': 'enquiry.form.label.email',
      'quoteVolume': 'enquiry.form.label.volume',
      'quoteLocation': 'enquiry.form.label.location',
      'quoteRequirements': 'enquiry.form.label.requirements',
    };
    Object.entries(formLabels).forEach(([id, key]) => {
      const el = $('#' + id);
      if (el && i18n[lang] && i18n[lang][key]) el.textContent = i18n[lang][key];
    });
    const placeholders = {
      'quoteName': 'enquiry.form.placeholder.name',
      'quoteCompany': 'enquiry.form.placeholder.company',
      'quotePhone': 'enquiry.form.placeholder.phone',
      'quoteEmail': 'enquiry.form.placeholder.email',
      'quoteLocation': 'enquiry.form.placeholder.location',
      'quoteRequirements': 'enquiry.form.placeholder.requirements',
    };
    Object.entries(placeholders).forEach(([id, key]) => {
      const el = $('#' + id);
      if (el && i18n[lang] && i18n[lang][key]) el.placeholder = i18n[lang][key];
    });
    const optionKeys = {
      'quoteProduct_': 'enquiry.form.option.product',
      'quoteVolume_0': 'enquiry.form.option.volume',
      'quoteVolume_1': 'enquiry.form.option.vol1',
      'quoteVolume_2': 'enquiry.form.option.vol2',
      'quoteVolume_3': 'enquiry.form.option.vol3',
      'quoteVolume_4': 'enquiry.form.option.vol4',
      'quoteVolume_5': 'enquiry.form.option.verify',
    };
    const productSelect = $('#quoteProduct');
    if (productSelect) {
      const bulkOpt = productSelect.querySelector('option[value="bulk"]');
      if (bulkOpt && i18n[lang] && i18n[lang]['enquiry.form.option.bulk']) bulkOpt.textContent = i18n[lang]['enquiry.form.option.bulk'];
    }
    const volumeSelect = $('#quoteVolume');
    if (volumeSelect && i18n[lang]) {
      const volKeys = ['enquiry.form.option.volume', 'enquiry.form.option.vol1', 'enquiry.form.option.vol2', 'enquiry.form.option.vol3', 'enquiry.form.option.vol4', 'enquiry.form.option.verify'];
      volumeSelect.querySelectorAll('option').forEach((opt, i) => {
        if (i === 0 && volKeys[i] && i18n[lang][volKeys[i]]) opt.textContent = i18n[lang][volKeys[i]];
        else if (i > 0 && volKeys[i] && i18n[lang][volKeys[i]]) opt.textContent = i18n[lang][volKeys[i]];
      });
    }
  };
  productTabs.forEach(tab => tab.addEventListener('click', event => {
    const key = tab.dataset.product;
    const product = productData[key] || productData.opc || fallbackProduct;
    productDetail.dataset.product = product.id;
    const liveClass = packVisual.classList.contains('is-live') ? ' is-live' : '';
    packVisual.className = `pack-visual ${product.id}${liveClass}`;
    productNumber.textContent = productNumberText(product.id, currentLang);
    productTitle.textContent = (i18n[currentLang] && i18n[currentLang][`product.tab.${product.id}.name`]) || productTranslations[product.id]?.name || productTranslations.opc.name;
    renderProductTabsI18n(currentLang);
    if (event.detail > 0 && !reducedMotion) { productDetail.classList.remove('swapping'); requestAnimationFrame(() => productDetail.classList.add('swapping')); }
  }));
  $('#productTabs').addEventListener('keydown', event => {
    if (!['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) return;
    event.preventDefault();
    const current = productTabs.indexOf(document.activeElement);
    const direction = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const next = (current + direction + productTabs.length) % productTabs.length;
    productTabs[next].focus();
    renderProductTabsI18n(currentLang);
  });
  productDetail.addEventListener('animationend', () => productDetail.classList.remove('swapping'));
  productBriefLink.addEventListener('click', () => { quoteProduct.value = formProductValue[productBriefLink.dataset.product || 'opc']; });

  const form = $('#briefForm');
  const formStatus = $('#formStatus');
  const formMessage = $('#formMessage');
  const formSubmit = $('#formSubmit');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    formStatus.textContent = (i18n[currentLang] && i18n[currentLang]['enquiry.form.status']) || 'विवरण स्थानीय रूपमा सुरक्षित भयो';
    formStatus.classList.add('success');
    formMessage.classList.add('visible');
    formSubmit.classList.add('done');
    formSubmit.disabled = true;
    formSubmit.setAttribute('aria-disabled', 'true');
  });

  $('#year').textContent = formatDigits(new Date().getFullYear(), savedLang);
  window.samratCompanyData = data;

  const langToggle = $('#langToggle');

  const i18n = {
    ne: {
      'page.title': 'सम्राट सिमेन्ट — भरपर्दो आपूर्ति विश्वासबाट सुरु हुन्छ',
      'meta.description': 'सम्राट सिमेन्ट कम्पनी प्रा.लि. — उत्पादन, प्लान्ट तथ्य, डिलर र परियोजना आपूर्तिको जानकारी।',
      'skip.link': 'मुख्य सामग्रीमा जानुहोस्',
      'brand.alt': 'सम्राट सिमेन्टको मुकुट र S लोगो',
      'brand.sub': 'सिमेन्ट कम्पनी प्रा.लि.',
      'brand.aria': 'सम्राट सिमेन्टको मुख्य पृष्ठ',
      'nav.aria': 'प्रमुख नेभिगेसन',
      'mobile.nav.aria': 'मोबाइल नेभिगेसन',
      'header.aria': 'मुख्य नेभिगेसन',
      'header.phone.title': 'सार्वजनिक लिस्टिङ — प्रकाशनअघि पुष्टि गर्नुहोस्',
      'header.phone.text': 'सार्वजनिक फोन',
      'lang.toggle.aria': 'भाषा बदल्नुहोस्',
      'menu.aria': 'नेभिगेसन खोल्नुहोस्',
      'hero.location': 'सम्राट सिमेन्ट / नेपाल / दाङ / लुम्बिनी प्रदेश',
      'hero.title': 'भरपर्दो आपूर्ति<br /><span>विश्वासबाट सुरु हुन्छ।</span>',
      'hero.lead': 'सम्राट सिमेन्टले दाङको लमही–७, कमानपुरस्थित प्लान्टबाट OPC र PPC सिमेन्ट उत्पादन गर्छ। पश्चिम नेपालका ठेकेदार, डिलर र पूर्वाधार परियोजनाका लागि स्पष्ट सुरुवात।',
      'hero.actions.inquiry': 'उपलब्धता सोध्नुहोस् <span aria-hidden="true">↗</span>',
      'hero.actions.products': 'उत्पादन हेर्नुहोस् <span aria-hidden="true">↓</span>',
      'hero.trust.strong': 'बलियो निर्माण',
      'hero.trust.span': 'स्थानीय प्लान्ट / सार्वजनिक तथ्य / व्यावहारिक अर्को कदम',
      'nav.company': 'कम्पनी',
      'nav.buyers': 'खरिदकर्ताका लागि',
      'nav.products': 'उत्पादन',
      'nav.plant': 'प्लान्ट',
      'nav.proof': 'प्रमाण',
      'nav.enquiry': 'सम्पर्क सुरु गर्नुहोस्',
      'stage.route.kicker': 'आपूर्ति मार्ग',
      'stage.route.strong': 'दाङ → पश्चिम नेपाल',
      'stage.route.small': 'उत्पादनदेखि साइटसम्म',
      'stage.mix.kicker': 'उत्पादन परिवार',
      'stage.mix.strong': 'OPC + PPC',
      'stage.mix.small': 'थोक आपूर्ति',
      'stage.topline.span': 'उत्पत्ति / कमानपुर',
      'stage.topline.strong': 'प्लान्ट संकेत / प्रत्यक्ष दृश्य',
      'stage.capacity.span': 'TPD सिमेन्ट / प्रकाशित',
      'stage.caption': 'प्लान्ट प्रोफाइल / प्रकाशित',
      'hero.facts.established': 'स्थापना / दाङ',
      'hero.facts.clinker': 'TPD / क्लिङ्कर प्रकाशित',
      'hero.facts.cement': 'TPD / सिमेन्ट प्रकाशित',
      'hero.facts.brands': '७ ब्रान्ड',
      'hero.facts.brands.note': '२०२५ सन्दर्भ / पुष्टि गर्नुहोस्',
      'stage.caption.strong': 'लमही–७, कमानपुर',
      'stage.caption.span': 'दाङ, नेपाल',
      'stage.signal.span': 'प्रक्रिया',
      'stage.live.aria': 'सम्राट सिमेन्ट प्लान्टको मौलिक चलायमान चित्रण',
      'stage.live.title': 'सम्राट सिमेन्ट प्लान्टको दृश्य',
      'stage.live.desc': 'ड्राई रोटरी प्रक्रिया, VRM ग्राइन्डिङ र प्याकिङ देखाउने शैलीबद्ध प्लान्ट मार्ग।',
      'stage.node.raw': 'कच्चा',
      'stage.node.dry': 'ड्राई',
      'stage.node.rotary': 'रोटरी',
      'stage.node.vrm': 'VRM',
      'stage.node.pack': 'प्याक',
      'hero.facts.aria': 'कम्पनीका मुख्य तथ्य',
      'ticker.aria': 'सम्राट सिमेन्टका सेवा विषयहरू',
      'ticker.item1': 'कारखाना–प्रत्यक्ष स्पष्टता',
      'ticker.item2': 'डिलर सम्वाद',
      'ticker.item3': 'पश्चिम नेपाल आपूर्ति',
      'company.eyebrow': '०१ / कम्पनी परिचय',
      'company.title': 'स्थानीय प्लान्ट<br /><em>ठेगानासहित।</em>',
      'company.desc': 'नेपालमा सिमेन्ट खरिद गर्दा विश्वास व्यावहारिक प्रमाणबाट सुरु हुन्छ: प्लान्ट कहाँ छ, के उत्पादन हुन्छ र खरिदकर्ताले कसलाई सम्पर्क गर्ने।',
      'company.story.eyebrow': 'उत्पत्ति / सार्वजनिक तथ्य',
      'company.story.badge': 'दाङ<br />नेपाल',
      'company.story.title': 'कामनजिकै<br /><em>उत्पादन।</em>',
      'company.story.text': 'सम्राट सिमेन्ट कम्पनी प्राइभेट लिमिटेड दाङमा क्लिङ्कर ग्राइन्डिङ प्लान्ट स्थापना गर्न २०१३ मा स्थापित भएको सार्वजनिक रूपमा उल्लेख छ। यहाँ प्लान्ट, उत्पादन र खरिदकर्ताको सन्दर्भ स्पष्ट राखिएको छ।',
      'company.facts.legal': 'कानुनी नाम',
      'company.facts.legal.value': 'सम्राट सिमेन्ट कम्पनी प्रा.लि.<small>प्राइभेट लिमिटेड कम्पनी</small>',
      'company.facts.address': 'प्लान्ट ठेगाना',
      'company.facts.address.value': 'लमही नगरपालिका, वडा नं. ७, कमानपुर, दाङ, नेपाल<small>प्रकाशित स्थान</small>',
      'company.facts.established': 'स्थापना',
      'company.facts.established.value': '२०१३<small>सार्वजनिक रूपमा उल्लेख</small>',
      'company.facts.size': 'सार्वजनिक प्रोफाइल',
      'company.facts.size.value': '५०१–१,००० कर्मचारी<small>लिङ्क्डइन प्रोफाइल दायरा</small>',
      'company.facts.industry': 'उद्योग',
      'company.facts.industry.value': 'सिमेन्ट उत्पादन / निर्माण हार्डवेयर<small>स्रोतअनुसार विवरण फरक</small>',
      'company.source': 'सार्वजनिक प्रोफाइलमा कम्पनीको प्रकार "साझेदारी" उल्लेख छ, जबकि कानुनी नाम प्राइभेट लिमिटेड छ। प्रकाशनअघि हालको विवरण पुष्टि गर्नुहोस्।',
      'buyers.eyebrow': '०२ / खरिदकर्ता बाटो',
      'buyers.title': 'उपयोगी पेजले<br /><em>खरिदकर्ता चिन्छ।</em>',
      'buyers.desc': 'सिमेन्ट खरिदमा उत्पादनको मिलान, हालको उपलब्धता, डिलर पहुँच, मूल्य र डेलिभरीजस्ता व्यावहारिक कुरा महत्त्वपूर्ण हुन्छन्। सही बाटो रोजेर सम्वाद सुरु गर्नुहोस्।',
      'buyers.foot.terms': 'हालका व्यावसायिक सर्त / <strong data-i18n="buyers.foot.verify">पुष्टि आवश्यक</strong>',
      'buyers.foot.verify': 'पुष्टि आवश्यक',
      'buyers.foot.action': 'उत्पादन + स्थान + मात्रा पठाउनुहोस्',
      'products.eyebrow': '०३ / उत्पादन',
      'products.title': 'कामअनुसारको<br /><em>सही सामग्री।</em>',
      'products.desc': 'ब्रान्ड परिवार एउटै बोरामा सीमित छैन। OPC, PPC वा थोक आपूर्ति रोजेर प्रयोग सन्दर्भ र पुष्टि गर्नुपर्ने प्रश्न हेर्नुहोस्।',
      'product.tabs.aria': 'सम्राटका उत्पादनहरू',
      'product.pack.code': 'कल्पना गरिएको प्याक / हालको प्याकेजिङ पुष्टि गर्नुहोस्',
      'product.pack.note': 'सम्वादका लागि<br />उत्पादन प्रमाणपत्र होइन',
      'plant.eyebrow': '०४ / उत्पादन प्लान्ट',
      'plant.title': 'बोराभित्रको<br /><em>उत्पादन यात्रा।</em>',
      'plant.desc': 'सार्वजनिक प्लान्ट प्रोफाइलमा ड्राई रोटरी प्रक्रिया र VRM ग्राइन्डिङ उल्लेख छन्। यो बुझ्ने आधार हो, प्रत्यक्ष उत्पादन ड्यासबोर्ड होइन।',
      'plant.intro.eyebrow': 'प्लान्ट / प्रकाशित स्थान',
      'plant.intro.title': 'कच्चा पदार्थदेखि<br /><em>आपूर्तिसम्म।</em>',
      'plant.intro.text': 'पहिलो ठेकेदार, डिलर वा परियोजना सम्वादका लागि चार मुख्य चरण स्पष्ट राखिएका छन्।',
      'plant.intro.addressLabel': 'प्रकाशित ठेगाना / लुम्बिनी प्रदेश',
      'plant.intro.address': 'लमही–७, कमानपुर<br />दाङ, नेपाल',
      'plant.intro.clinker': 'TPD / क्लिङ्कर प्रकाशित',
      'plant.intro.cement': 'TPD / सिमेन्ट प्रकाशित',
      'plant.intro.disclosure': 'स्रोत टिप्पणी / क्षमता र ऊर्जा',
      'plant.intro.disclosure.p1': 'CG Cement ले दुवै क्षमता ४,००० TPD उल्लेख गर्छ; २०२२ CARE सन्दर्भमा १,८०० MTPD स्थापित सिमेन्ट र ३,६०० MTPD ग्राइन्डिङ उल्लेख छ। हालको तथ्य पुष्टि गर्नुहोस्।',
      'plant.intro.disclosure.p2': '२०२२ को दोस्रो परियोजना संकेतमा ७ MW अपशिष्ट ताप पुनःप्राप्ति पनि उल्लेख छ। सञ्चालन विवरणका रूपमा प्रयोग गर्नुअघि पुष्टि गर्नुहोस्।',
      'plant.process.1.tag': 'ड्राई प्रक्रिया / रोटरी',
      'plant.process.1.title': 'नाम दिइएको प्रक्रिया।',
      'plant.process.1.text': 'सार्वजनिक प्लान्ट प्रोफाइलमा ड्राई रोटरी प्रविधि उल्लेख छ। कच्चा पदार्थ, नियन्त्रण र हालको सञ्चालन विवरण पुष्टि गर्नुपर्छ।',
      'plant.process.2.tag': 'VRM / ग्राइन्डिङ',
      'plant.process.2.title': 'नाम दिइएको प्रविधि।',
      'plant.process.2.text': 'VRM प्रविधि ऊर्जा-कुशल ग्राइन्डिङ र गुणस्तरीय उत्पादनका लागि सार्वजनिक रूपमा उल्लेख गरिएको छ।',
      'plant.process.3.tag': 'क्लिङ्कर / ४,००० TPD प्रकाशित',
      'plant.process.3.title': 'औद्योगिक उत्पादन।',
      'plant.process.3.text': 'CG Cement ले क्लिङ्कर क्षमता ४,००० TPD उल्लेख गरेको छ। सम्झौताअघि हालको सञ्चालन तथ्य पुष्टि गर्नुहोस्।',
      'plant.process.4.tag': 'सिमेन्ट / ४,००० TPD प्रकाशित',
      'plant.process.4.title': 'आपूर्ति सम्वाद।',
      'plant.process.4.text': 'CG Cement ले सिमेन्ट क्षमता ४,००० TPD उल्लेख गरेको छ। उपलब्धता, प्याकेजिङ र समयतालिका व्यावसायिक प्रतिक्रियाबाट पुष्टि हुन्छ।',
      'proof.eyebrow': '०५ / प्रमाण र समीक्षा',
      'proof.title': 'स्रोत देखाउनुहोस्।<br /><em>विश्वास कमाउनुहोस्।</em>',
      'proof.desc': 'नक्कली प्रशंसा नगरी पनि नेपालमुखी ब्रान्ड आत्मीय देखिन सक्छ। यहाँ सार्वजनिक स्रोत र स्पष्ट रूपमा श्रेय दिइएको सामाजिक संकेत राखिएको छ।',
      'proof.portfolio.heading': 'उल्लेखित ब्रान्ड परिवार',
      'proof.portfolio.note': '२०२५ सन्दर्भ / पुष्टि गर्नुहोस्',
      'proof.aside.status': 'ग्राहक आवाज / सार्वजनिक लिस्टिङ',
      'proof.aside.heading': 'वास्तविक संकेत<br /><em>नक्कली प्रशंसाभन्दा राम्रो।</em>',
      'proof.aside.text': 'सार्वजनिक खोजमा Facebook सिफारिस संकेत देखिन्छ। यो सुरुवाती संकेत हो, प्रमाणित ग्राहक केस स्टडी वा औपचारिक प्रशंसापत्रको विकल्प होइन।',
      'proof.aside.signal.detail': 'सार्वजनिक लिस्टिङमा ७ समीक्षा / खोज विवरणमा ९ मूल्याङ्कनसहित ४.८ पनि देखिन्छ',
      'proof.aside.conflict': 'सार्वजनिक खोज विवरणमा संख्या फरक देखिन्छ। रेटिङ प्रकाशित गर्नअघि प्रत्यक्ष प्रोफाइल पुष्टि गर्नुहोस्।',
      'proof.aside.status.strong': 'प्रत्यक्ष पुष्टि',
      'proof.aside.signal': '९६% सिफारिस',
      'enquiry.eyebrow': '०६ / सम्राटसँग सम्पर्क',
      'enquiry.title': 'अर्को कदम<br /><em>स्पष्ट बनाऔं।</em>',
      'enquiry.desc': 'उत्पादन, साइट र मात्रा पठाउनुहोस्। यो फर्मले विवरण ब्राउजरमै तयार गर्छ; स्वीकृत सम्पर्क प्रणाली जोडिएपछि मात्र वास्तविक अनुरोध पठाइनेछ।',
      'enquiry.stamp': 'कमानपुर / ०६',
      'enquiry.route.aria': 'सम्पर्क गर्ने तीन चरण',
      'enquiry.form.heading': 'आपूर्ति विवरण सुरु गर्नुहोस्',
      'enquiry.form.span': 'उत्पादन<br />+ साइट<br />+ मात्रा',
      'enquiry.form.label.product': 'उत्पादन *',
      'enquiry.form.option.product': 'उत्पादन रोज्नुहोस्',
      'enquiry.form.option.bulk': 'क्लिङ्कर र थोक आपूर्ति',
      'enquiry.form.label.name': 'पूरा नाम *',
      'enquiry.form.label.company': 'कम्पनी / परियोजना *',
      'enquiry.form.label.phone': 'फोन *',
      'enquiry.form.label.email': 'इमेल',
      'enquiry.form.label.volume': 'अनुमानित मात्रा *',
      'enquiry.form.option.volume': 'मात्रा रोज्नुहोस्',
      'enquiry.form.option.vol1': '१०० टनभन्दा कम',
      'enquiry.form.option.vol2': '१००–५०० टन',
      'enquiry.form.option.vol3': '५००–१,००० टन',
      'enquiry.form.option.vol4': '१,०००+ टन',
      'enquiry.form.option.verify': 'पुष्टि आवश्यक',
      'enquiry.form.label.location': 'डेलिभरी स्थान *',
      'enquiry.form.label.requirements': 'के पुष्टि गर्नुपर्छ?',
      'enquiry.form.placeholder.name': 'तपाईंको नाम',
      'enquiry.form.placeholder.company': 'संस्था वा परियोजना',
      'enquiry.form.placeholder.phone': '+977 —',
      'enquiry.form.placeholder.email': 'name@company.com',
      'enquiry.form.placeholder.location': 'जिल्ला / साइट',
      'enquiry.form.placeholder.requirements': 'ग्रेड, प्याकेजिङ, समयतालिका, डेलिभरी वा डिलर आवश्यकताहरू',
      'enquiry.form.placeholder.name': 'तपाईंको नाम',
      'enquiry.form.placeholder.company': 'संस्था वा परियोजना',
      'enquiry.form.placeholder.phone': '+977 —',
      'enquiry.form.placeholder.email': 'name@company.com',
      'enquiry.form.placeholder.location': 'जिल्ला / साइट',
      'enquiry.form.placeholder.requirements': 'ग्रेड, प्याकेजिङ, समयतालिका, डेलिभरी वा डिलर आवश्यकताहरू',
      'enquiry.form.status': 'डेटा पठाइएको छैन / विवरणका लागि तयार',
      'enquiry.form.submit': 'सम्पर्क अनुरोध तयार गर्नुहोस् ↗',
      'enquiry.form.success': 'विवरण सुरक्षित भयो ✓',
      'enquiry.form.message': 'यो विवरण हालको पेज अवस्थामा सुरक्षित भयो। प्रकाशनअघि स्वीकृत सम्पर्क प्रणाली जोड्नुहोस्।',
      'enquiry.route.head': 'सम्पर्क प्रवाह',
      'enquiry.route.strong': 'तीन छोटा चरण',
      'enquiry.route.step1.strong': 'आवश्यकता',
      'enquiry.route.step1.num': '०१',
      'enquiry.route.step2.num': '०२',
      'enquiry.route.step3.num': '०३',
      'enquiry.route.step1.small': 'उत्पादन + मात्रा',
      'enquiry.route.step2.strong': 'स्थान',
      'enquiry.route.step2.small': 'जिल्ला + साइट',
      'enquiry.route.step3.strong': 'सम्वाद',
      'enquiry.route.step3.small': 'सर्त पुष्टि',
      'contact.card.head': 'सार्वजनिक सम्पर्क संकेत',
      'contact.card.strong': '<i aria-hidden="true"></i> पुष्टि आवश्यक',
      'contact.phone': '+977 82-540767',
      'contact.note': 'सार्वजनिक Facebook लिस्टिङ; प्रकाशनअघि पुष्टि गर्नुहोस् / व्यावसायिक डेस्क पुष्टि गर्न बाँकी',
      'contact.links.raw': '<a href="tel:+97782540767">+977 82-540767</a><br />सार्वजनिक लिस्टिङ / पुष्टि गर्नुहोस्<br /><a href="#enquiry">सम्पर्क विवरण तयार गर्नुहोस् ↗</a>',
      'contact.links.site': 'वेबसाइट ↗',
      'contact.links.sources': 'स्रोत हेर्नुहोस् ↓',
      'footer.blurb': 'दाङस्थित सिमेन्ट उत्पादकका लागि व्यावहारिक व्यावसायिक प्रोफाइल — उत्पादन, स्रोत र अर्को सम्वादमा केन्द्रित।',
      'footer.label.address': 'प्लान्ट ठेगाना',
      'footer.address': 'सम्राट सिमेन्ट कम्पनी प्रा.लि.<br />लमही–७, कमानपुर<br />दाङ, नेपाल',
      'footer.label.contact': 'सार्वजनिक सम्पर्क संकेत',
      'footer.contact': '<a href="tel:+97782540767">+977 82-540767</a><br />सार्वजनिक लिस्टिङ / पुष्टि गर्नुहोस्<br /><a href="#enquiry">सम्पर्क विवरण तयार गर्नुहोस् ↗</a>',
      'footer.bottom': '© <span id="year">{year}</span> सम्राट सिमेन्ट कम्पनी प्रा.लि.<span>बलियो आपूर्ति</span>',
      'buyer.card.dealer.label': 'डिलर / वितरक',
      'buyer.card.dealer.action': 'हालको क्षेत्र, उपलब्धता र सर्तबारे सोध्नुहोस्',
      'buyer.card.dealer.status': 'व्यावसायिक पुष्टि आवश्यक',
      'buyer.card.contractor.label': 'ठेकेदार / निर्माणकर्ता',
      'buyer.card.contractor.action': 'उपयुक्त उत्पादन र हालका परीक्षण कागजात माग्नुहोस्',
      'buyer.card.contractor.status': 'प्राविधिक पुष्टि आवश्यक',
      'buyer.card.project.label': 'पूर्वाधार परियोजना',
      'buyer.card.project.action': 'मात्रा, डेलिभरी स्थान र समयतालिका पठाउनुहोस्',
      'buyer.card.project.status': 'व्यावसायिक प्रतिक्रिया आवश्यक',
      'product.tab.opc.code': 'OPC / प्रिमियम दायरा',
      'product.tab.opc.name': 'ओर्डिनरी पोर्टल्यान्ड सिमेन्ट',
      'product.tab.ppc.code': 'PPC / दैनिक निर्माण',
      'product.tab.ppc.name': 'पोर्टल्यान्ड पोजोलाना सिमेन्ट',
      'product.tab.bulk.code': 'थोक / परियोजना आपूर्ति',
      'product.tab.bulk.name': 'क्लिङ्कर र थोक आपूर्ति',
      'product.detail.opc.positioning': 'हालको ग्रेड र परीक्षण तथ्याङ्क पुष्टि भएको संरचनात्मक तथा पूर्वाधार कामका लागि OPC।',
      'product.detail.opc.pack': 'OPC / प्रिमियम दायरा',
      'product.detail.ppc.positioning': 'इँटाको गारो, प्लास्टर, टायल र वाटरप्रुफिङका लागि सार्वजनिक रूपमा उल्लेख गरिएको PPC। कामअनुसार हालको उत्पादन तथ्याङ्क पुष्टि गर्नुहोस्।',
      'product.detail.ppc.pack': 'PPC / दैनिक निर्माण',
      'product.detail.bulk.positioning': 'ब्याचिङ प्लान्ट, वितरक र पूर्वाधार परियोजनाका लागि प्रत्यक्ष मात्रा तथा सर्तबारे छलफल गर्ने बाटो।',
      'product.detail.bulk.pack': 'थोक / परियोजना आपूर्ति',
      'product.meta.opc.0': 'प्रयोग',
      'product.meta.opc.1': 'पूर्वाधार / संरचना',
      'product.meta.opc.2': 'ब्रान्ड समूह',
      'product.meta.opc.3': 'प्रिमियम उदाहरण',
      'product.meta.opc.4': 'अर्को सोध्नुहोस्',
      'product.meta.opc.5': 'हालको ग्रेड + तथ्याङ्क',
      'product.meta.ppc.0': 'प्रयोग',
      'product.meta.ppc.1': 'गारो / प्लास्टर / टायल',
      'product.meta.ppc.2': 'ब्रान्ड समूह',
      'product.meta.ppc.3': 'दैनिक निर्माण',
      'product.meta.ppc.4': 'अर्को सोध्नुहोस्',
      'product.meta.ppc.5': 'हालको ग्रेड + तथ्याङ्क',
      'product.meta.bulk.0': 'खरिदकर्ता',
      'product.meta.bulk.1': 'डिलर / परियोजना',
      'product.meta.bulk.2': 'ढाँचा',
      'product.meta.bulk.3': 'थोक / प्रत्यक्ष सर्त',
      'product.meta.bulk.4': 'अर्को सोध्नुहोस्',
      'product.meta.bulk.5': 'मात्रा + डेलिभरी',
      'product.brand.fallback': 'हालका ब्रान्ड पुष्टि गर्नुहोस्',
      'product.brief.link': 'यो सामग्रीबारे सोध्नुहोस् <span aria-hidden="true">↗</span>',
      'source.type.0': 'प्लान्ट प्रोफाइल',
      'source.type.1': 'रेटिङ सन्दर्भ',
      'source.type.2': 'रेटिङ सन्दर्भ',
      'source.type.3': 'रेटिङ सन्दर्भ',
      'source.type.4': 'उद्योग समाचार',
      'source.type.5': 'सार्वजनिक लिस्टिङ',
      'source.type.6': 'परियोजना पोस्ट',
      'source.title.0': 'सम्राट, दाङ',
      'source.title.1': 'सम्राट सिमेन्ट — बैंक सुविधा रेटिङ',
      'source.title.2': 'सम्राट सिमेन्ट — बैंक सुविधा रेटिङ',
      'source.title.3': 'सम्राट सिमेन्ट — २०२२ रेटिङ',
      'source.title.4': 'सम्राट र दाङ सिमेन्ट लगानी स्वीकृति',
      'source.title.5': 'सम्राट सिमेन्ट सार्वजनिक Facebook लिस्टिङ',
      'source.title.6': '७ MW अपशिष्ट ताप पुनःप्राप्ति परियोजना सन्दर्भ',
      'source.foot': 'सार्वजनिक प्रमाण / पुष्टि',
      'source.source.0': 'CG Cement',
      'source.source.default': 'सार्वजनिक स्रोत',
    },
    en: {
      'page.title': 'Samrat Cement — Reliable Supply Starts with Trust',
      'meta.description': 'Samrat Cement Pvt. Ltd. — production, plant facts, dealer and project supply information.',
      'skip.link': 'Skip to main content',
      'brand.alt': 'Samrat Cement crown and S logo',
      'brand.sub': 'Cement Company Pvt. Ltd.',
      'brand.aria': 'Samrat Cement Homepage',
      'nav.aria': 'Primary Navigation',
      'mobile.nav.aria': 'Mobile navigation',
      'header.aria': 'Main Navigation',
      'header.phone.title': 'Public listing — confirm before publishing',
      'header.phone.text': 'Public Phone',
      'lang.toggle.aria': 'Change language',
      'menu.aria': 'Open navigation',
      'hero.location': 'Samrat Cement / Nepal / Dang / Lumbini Province',
      'hero.title': 'Reliable Supply<br /><span>Starts with Trust.</span>',
      'hero.lead': 'Samrat Cement produces OPC and PPC cement from its plant at Lamahi-7, Kamalpur, Dang. A clear starting point for contractors, dealers, and infrastructure projects in western Nepal.',
      'hero.actions.inquiry': 'Check Availability <span aria-hidden="true">↗</span>',
      'hero.actions.products': 'View Products <span aria-hidden="true">↓</span>',
      'hero.trust.strong': 'Strong Construction',
      'hero.trust.span': 'Local Plant / Public Facts / Practical Next Step',
      'nav.company': 'Company',
      'nav.buyers': 'For Buyers',
      'nav.products': 'Products',
      'nav.plant': 'Plant',
      'nav.proof': 'Proof',
      'nav.enquiry': 'Contact Us',
      'stage.route.kicker': 'Supply Route',
      'stage.route.strong': 'Dang → West Nepal',
      'stage.route.small': 'From plant to site',
      'stage.mix.kicker': 'Product Family',
      'stage.mix.strong': 'OPC + PPC',
      'stage.mix.small': 'Bulk Supply',
      'stage.topline.span': 'Origin / Kamalpur',
      'stage.topline.strong': 'Plant Indicator / Live View',
      'stage.capacity.span': 'TPD Cement / Published',
      'stage.caption': 'Plant Profile / Published',
      'hero.facts.established': 'Established / Dang',
      'hero.facts.clinker': 'TPD / Clinker published',
      'hero.facts.cement': 'TPD / Cement published',
      'hero.facts.brands': '7 brands',
      'hero.facts.brands.note': '2025 reference / verify',
      'stage.caption.strong': 'Lamahi-7, Kamalpur',
      'stage.caption.span': 'Dang, Nepal',
      'stage.signal.span': 'Process',
      'stage.live.aria': 'Stylized animated illustration of the Samrat Cement plant',
      'stage.live.title': 'View of the Samrat Cement plant',
      'stage.live.desc': 'Stylized plant route showing the dry rotary process, VRM grinding and packing.',
      'stage.node.raw': 'Raw',
      'stage.node.dry': 'Dry',
      'stage.node.rotary': 'Rotary',
      'stage.node.vrm': 'VRM',
      'stage.node.pack': 'Pack',
      'hero.facts.aria': 'Key company facts',
      'ticker.aria': 'Samrat Cement service topics',
      'ticker.item1': 'Factory-Floor Transparency',
      'ticker.item2': 'Dealer Dialogue',
      'ticker.item3': 'West Nepal Supply',
      'company.eyebrow': '01 / Company',
      'company.title': 'Local Plant<br /><em>With Address.</em>',
      'company.desc': 'In Nepal, cement buying starts with verifiable evidence: where the plant is, what is produced, and who to contact.',
      'company.story.eyebrow': 'Origin / Public Facts',
      'company.story.badge': 'Dang<br />Nepal',
      'company.story.title': 'Purpose-Built<br /><em>Production.</em>',
      'company.story.text': 'Samrat Cement Pvt. Limited is publicly noted as established in 2013 to set up a clinker grinding plant in Dang. Plant, production, and buyer reference are kept clear here.',
      'company.facts.legal': 'Legal Name',
      'company.facts.legal.value': 'Samrat Cement Pvt. Ltd.<small>Private Limited Company</small>',
      'company.facts.address': 'Plant Address',
      'company.facts.address.value': 'Lamahi Municipality, Ward No. 7, Kamalpur, Dang, Nepal<small>Published Location</small>',
      'company.facts.established': 'Founded',
      'company.facts.established.value': '2013<small>Publicly noted</small>',
      'company.facts.size': 'Public Profile',
      'company.facts.size.value': '501–1,000 Employees<small>LinkedIn profile range</small>',
      'company.facts.industry': 'Industry',
      'company.facts.industry.value': 'Cement Production / Construction Hardware<small>Details vary by source</small>',
      'company.source': 'The public profile lists the company type as "Partnership", while the legal name is Private Limited. Verify current details before publishing.',
      'buyers.eyebrow': '02 / Buyer Path',
      'buyers.title': 'A useful page<br /><em>recognizes buyers.</em>',
      'buyers.desc': 'Product match, current availability, dealer reach, price, and delivery matter. Take the right path and start the conversation.',
      'buyers.foot.terms': 'Current commercial terms / <strong data-i18n="buyers.foot.verify">Verification Required</strong>',
      'buyers.foot.verify': 'Verification Required',
      'buyers.foot.action': 'Send product + site + quantity',
      'products.eyebrow': '03 / Products',
      'products.title': 'The right material<br /><em>for the job.</em>',
      'products.desc': 'The brand family is not limited to one bag. OPC, PPC, or bulk supply — see the questions that matter.',
      'product.tabs.aria': 'Samrat products',
      'product.pack.code': 'Concept pack / confirm current packaging',
      'product.pack.note': 'For discussion<br />not a product certificate',
      'plant.eyebrow': '04 / Production Plant',
      'plant.title': 'Inside the plant<br /><em>production journey.</em>',
      'plant.desc': 'The public plant profile mentions dry rotary process and VRM grinding. This is baseline understanding, not a live production dashboard.',
      'plant.intro.eyebrow': 'Plant / Published Location',
      'plant.intro.title': 'From raw materials<br /><em>to supply.</em>',
      'plant.intro.text': 'Four key stages are outlined for first-time dealers, contractors, or project contacts.',
      'plant.intro.addressLabel': 'Published Address / Lumbini Province',
      'plant.intro.address': 'Lamahi-7, Kamalpur<br />Dang, Nepal',
      'plant.intro.clinker': 'TPD / Clinker Published',
      'plant.intro.cement': 'TPD / Cement Published',
      'plant.intro.disclosure': 'Source Note / Capacity & Energy',
      'plant.intro.disclosure.p1': 'CG Cement lists both capacities at 4,000 TPD; the 2022 CARE reference states 1,800 MTPD installed cement and 3,600 MTPD grinding. Verify current facts.',
      'plant.intro.disclosure.p2': 'The 2022 second-project indicator also mentions a 7 MW waste-heat recovery system. Confirm operational details before using as operational data.',
      'plant.process.1.tag': 'Dry Process / Rotary',
      'plant.process.1.title': 'A Named Process.',
      'plant.process.1.text': 'The public plant profile mentions dry rotary technology. Confirm raw materials, controls, and current operation details.',
      'plant.process.2.tag': 'VRM / Grinding',
      'plant.process.2.title': 'A Named Technology.',
      'plant.process.2.text': 'VRM technology is publicly referenced for energy-efficient grinding and quality production.',
      'plant.process.3.tag': 'Clinker / 4,000 TPD published',
      'plant.process.3.title': 'Industrial Production.',
      'plant.process.3.text': 'CG Cement lists a clinker capacity of 4,000 TPD. Confirm current operating facts before agreeing.',
      'plant.process.4.tag': 'Cement / 4,000 TPD published',
      'plant.process.4.title': 'Supply Dialogue.',
      'plant.process.4.text': 'CG Cement lists a cement capacity of 4,000 TPD. Availability, packaging, and schedule are confirmed through commercial response.',
      'proof.eyebrow': '05 / Evidence & Review',
      'proof.title': 'Show sources.<br /><em>Earn trust.</em>',
      'proof.desc': 'A Nepal-focused brand can look genuine without fake praise. Public sources and clearly attributed social signals are shown here.',
      'proof.portfolio.heading': 'Reported Brand Family',
      'proof.portfolio.note': '2025 reference / confirm current range',
      'proof.aside.status': 'Customer Voice / Public Listing',
      'proof.aside.heading': 'Real Signals<br /><em>Better than fake praise.</em>',
      'proof.aside.text': 'A Facebook recommendation signal appears in public search. This is an early indicator, not a substitute for certified client case studies or formal testimonials.',
      'proof.aside.signal.detail': '7 reviews in public listing / 9 ratings including 4.8 in search display',
      'proof.aside.conflict': 'Numbers differ in public search listings. Verify the actual profile before publishing any ratings.',
      'proof.aside.status.strong': 'Direct confirmation',
      'proof.aside.signal': '96% recommended',
      'enquiry.eyebrow': '06 / Contact Samrat',
      'enquiry.stamp': 'Kamalpur / 06',
      'enquiry.route.aria': 'Three steps to get in touch',
      'enquiry.title': 'Next Step<br /><em>Make it clear.</em>',
      'enquiry.desc': 'Send production, site, and quantity. This firm prepares details in-browser; real requests are only sent once an approved contact method is connected.',
      'enquiry.form.heading': 'Start Supply Details',
      'enquiry.form.span': 'Product<br />+ Site<br />+ Quantity',
      'enquiry.form.label.product': 'Product *',
      'enquiry.form.option.product': 'Select a product',
      'enquiry.form.option.bulk': 'Clinker & Bulk Supply',
      'enquiry.form.label.name': 'Full Name *',
      'enquiry.form.label.company': 'Company / Project *',
      'enquiry.form.label.phone': 'Phone *',
      'enquiry.form.label.email': 'Email',
      'enquiry.form.label.volume': 'Estimated Volume *',
      'enquiry.form.option.volume': 'Select volume',
      'enquiry.form.option.vol1': 'Less than 100 tons',
      'enquiry.form.option.vol2': '100–500 tons',
      'enquiry.form.option.vol3': '500–1,000 tons',
      'enquiry.form.option.vol4': '1,000+ tons',
      'enquiry.form.option.verify': 'Verification required',
      'enquiry.form.label.location': 'Delivery Location *',
      'enquiry.form.label.requirements': 'What needs confirming?',
      'enquiry.form.placeholder.name': 'Your full name',
      'enquiry.form.placeholder.company': 'Organization or project',
      'enquiry.form.placeholder.phone': '+977 —',
      'enquiry.form.placeholder.email': 'name@company.com',
      'enquiry.form.placeholder.location': 'District / site',
      'enquiry.form.placeholder.requirements': 'Grade, packaging, timeline, delivery, or dealer needs',
      'enquiry.form.status': 'Not yet sent / ready for details',
      'enquiry.form.submit': 'Submit contact request ↗',
      'enquiry.form.success': 'Details saved securely ✓',
      'enquiry.form.message': 'This information is stored locally in the current page state. Connect an approved contact method before publishing.',
      'enquiry.route.head': 'Contact Flow',
      'enquiry.route.strong': 'Three Short Steps',
      'enquiry.route.step1.strong': 'Requirement',
      'enquiry.route.step1.num': '01',
      'enquiry.route.step2.num': '02',
      'enquiry.route.step3.num': '03',
      'enquiry.route.step1.small': 'Product + Quantity',
      'enquiry.route.step2.strong': 'Location',
      'enquiry.route.step2.small': 'District + Site',
      'enquiry.route.step3.strong': 'Discussion',
      'enquiry.route.step3.small': 'Confirm Terms',
      'contact.card.head': 'Public Contact Info',
      'contact.card.strong': '<i aria-hidden="true"></i> Verification Required',
      'contact.phone': '+977 82-540767',
      'contact.note': 'Public Facebook listing; verify before publishing / awaiting business desk confirmation',
      'contact.links.raw': '<a href="tel:+97782540767">+977 82-540767</a><br />Public listing / verify before use<br /><a href="#enquiry">Prepare contact details ↗</a>',
      'contact.links.site': 'Website ↗',
      'contact.links.sources': 'View Sources ↓',
      'footer.blurb': 'A practical business profile for cement producers in Dang — focused on product, sources, and the next conversation.',
      'footer.label.address': 'Plant Address',
      'footer.address': 'Samrat Cement Pvt. Ltd.<br />Lamahi-7, Kamalpur<br />Dang, Nepal',
      'footer.label.contact': 'Public Contact Info',
      'footer.contact': '<a href="tel:+97782540767">+977 82-540767</a><br />Public listing / verify before use<br /><a href="#enquiry">Prepare contact details ↗</a>',
      'footer.bottom': '© <span id="year">{year}</span> Samrat Cement Pvt. Ltd.<span>Strong Supply</span>',
      'buyer.card.dealer.label': 'Dealer / Distributor',
      'buyer.card.dealer.action': 'Ask about current territory, availability, and terms',
      'buyer.card.dealer.status': 'Business verification required',
      'buyer.card.contractor.label': 'Contractor / Builder',
      'buyer.card.contractor.action': 'Request suitable product grade and current test documents',
      'buyer.card.contractor.status': 'Technical verification required',
      'buyer.card.project.label': 'Infrastructure Project',
      'buyer.card.project.action': 'Send quantity, delivery location and timeline',
      'buyer.card.project.status': 'Business response required',
      'product.tab.opc.code': 'OPC / Premium Range',
      'product.tab.opc.name': 'Ordinary Portland Cement',
      'product.tab.ppc.code': 'PPC / Daily Construction',
      'product.tab.ppc.name': 'Portland Pozzolana Cement',
      'product.tab.bulk.code': 'Bulk / Project Supply',
      'product.tab.bulk.name': 'Clinker & Bulk Supply',
      'product.detail.opc.positioning': 'OPC for structural and infrastructure work — current grade and test data confirmed.',
      'product.detail.opc.pack': 'OPC / Premium Range',
      'product.detail.ppc.positioning': 'PPC publicly noted for brick mortar, plaster, tile and waterproofing. Verify current production data for your application.',
      'product.detail.ppc.pack': 'PPC / Daily Construction',
      'product.detail.bulk.positioning': 'Direct path for batching plants, distributors, and infrastructure projects — discuss quantities and terms.',
      'product.detail.bulk.pack': 'Bulk / Project Supply',
      'product.meta.opc.0': 'Use',
      'product.meta.opc.1': 'Infrastructure / Structure',
      'product.meta.opc.2': 'Brand Group',
      'product.meta.opc.3': 'Premium Example',
      'product.meta.opc.4': 'Ask More',
      'product.meta.opc.5': 'Current Grade + Data',
      'product.meta.ppc.0': 'Use',
      'product.meta.ppc.1': 'Mortar / Plaster / Tile',
      'product.meta.ppc.2': 'Brand Group',
      'product.meta.ppc.3': 'Daily Construction',
      'product.meta.ppc.4': 'Ask More',
      'product.meta.ppc.5': 'Current Grade + Data',
      'product.meta.bulk.0': 'Buyer',
      'product.meta.bulk.1': 'Dealer / Project',
      'product.meta.bulk.2': 'Format',
      'product.meta.bulk.3': 'Bulk / Direct Terms',
      'product.meta.bulk.4': 'Ask More',
      'product.meta.bulk.5': 'Quantity + Delivery',
      'product.brand.fallback': 'Confirm current brand range',
      'product.brief.link': 'Ask about this material <span aria-hidden="true">↗</span>',
      'source.type.0': 'Plant Profile',
      'source.type.1': 'Rating Reference',
      'source.type.2': 'Rating Reference',
      'source.type.3': 'Rating Reference',
      'source.type.4': 'Industry News',
      'source.type.5': 'Public Listing',
      'source.type.6': 'Project Post',
      'source.title.0': 'Samrat, Dang',
      'source.title.1': 'Samrat Cement — Bank Facility Rating',
      'source.title.2': 'Samrat Cement — Bank Facility Rating',
      'source.title.3': 'Samrat Cement — 2022 Rating',
      'source.title.4': 'Samrat & Dang Cement Investment Approval',
      'source.title.5': 'Samrat Cement Public Facebook Listing',
      'source.title.6': '7 MW Waste-Heat Recovery Project Reference',
      'source.foot': 'Public Evidence / Verify',
      'source.source.0': 'CG Cement',
      'source.source.default': 'Public Source',
    }
  };

  renderBuyerCards(savedLang);
  renderSourceGrid(savedLang);
  renderFooterBottom(savedLang);
  renderFormLabels(savedLang);
  renderProductTabsI18n(savedLang);

  const applyLang = lang => {
    currentLang = lang;
    html.setAttribute('data-lang', lang);
    localStorage.setItem('lang', lang);
    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (el === menuToggle || el === langToggle) return;
      const key = el.getAttribute('data-i18n');
      if (key.endsWith('.aria') || key === 'brand.alt') return;
      const text = i18n[lang] && i18n[lang][key];
      if (!text) return;
      if (text.indexOf('<') !== -1) { el.innerHTML = text; } else { el.textContent = text; }
    });
    [['header.aria', $('#siteHeader')], ['nav.aria', $('header nav.desktop-nav')], ['mobile.nav.aria', $('#mobileMenu nav')], ['menu.aria', menuToggle], ['lang.toggle.aria', langToggle], ['stage.live.aria', $('.hero-stage')], ['hero.facts.aria', $('.hero-facts')], ['ticker.aria', $('.signal-ticker')], ['product.tabs.aria', $('#productTabs')], ['enquiry.route.aria', $('.enquiry-route')]].forEach(([key, el]) => {
      if (!el) return;
      const value = i18n[lang] && i18n[lang][key];
      if (value) el.setAttribute('aria-label', value);
    });
    const brandAria = i18n[lang] && i18n[lang]['brand.aria'];
    document.querySelectorAll('header .brand-lockup, footer .brand-lockup').forEach(link => { if (brandAria) link.setAttribute('aria-label', brandAria); });
    const pageTitle = i18n[lang] && i18n[lang]['page.title'];
    if (pageTitle) document.title = pageTitle;
    const metaDesc = document.querySelector('meta[name="description"]');
    const metaText = i18n[lang] && i18n[lang]['meta.description'];
    if (metaDesc && metaText) metaDesc.setAttribute('content', metaText);
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const key = el.getAttribute('data-i18n-html');
      const htmlText = i18n[lang] && i18n[lang][key];
      if (htmlText) el.innerHTML = htmlText;
    });
    const brandAlt = i18n[lang] && i18n[lang]['brand.alt'];
    const brandImgs = document.querySelectorAll('header .brand-lockup img, footer .brand-lockup img');
    brandImgs.forEach(img => { if (brandAlt) img.alt = brandAlt; });
    langToggle.textContent = lang === 'ne' ? 'EN' : 'नेप';
    document.documentElement.lang = lang;
    renderBuyerCards(lang);
    renderSourceGrid(lang);
    renderProductTabsI18n(lang);
    renderFooterBottom(lang);
    renderFormLabels(lang);
    const publicPhone = data.contact.publicListingPhone || data.publicPresence.facebookListing.phoneText || '+977 82-540767';
    const phoneHref = publicPhone.replace(/\D/g, '');
    $('#publicPhoneLink').href = `tel:${phoneHref}`;
    $('#publicPhoneLink').textContent = formatDigits(publicPhone, lang);
    $('#headerPhone').href = `tel:${phoneHref}`;
    const headerPhoneTitle = i18n[lang] && i18n[lang]['header.phone.title'];
    if (headerPhoneTitle) $('#headerPhone').setAttribute('title', headerPhoneTitle);
    const officialSiteLink = $('#officialSiteLink');
    if (data.contact.officialWebsite && officialSiteLink) officialSiteLink.href = data.contact.officialWebsite;
    const formStatusKey = 'enquiry.form.status';
    const formMessageKey = 'enquiry.form.message';
    const formSubmitKey = 'enquiry.form.submit';
    const formSuccessKey = 'enquiry.form.success';
    if (!formSubmit.classList.contains('done')) {
      $('#formStatus').textContent = (i18n[lang] && i18n[lang][formStatusKey]) || '';
      $('#formMessage').textContent = (i18n[lang] && i18n[lang][formMessageKey]) || '';
    }
    $$('.submit-label').forEach(el => { el.textContent = (i18n[lang] && i18n[lang][formSubmitKey]) || ''; });
    $$('.success-label').forEach(el => { el.textContent = (i18n[lang] && i18n[lang][formSuccessKey]) || ''; });
    counters.forEach(el => { el.dataset.counted = ''; el.textContent = formatDigits(Number(el.dataset.count), lang); });
  };

  langToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-lang') || 'ne';
    applyLang(current === 'ne' ? 'en' : 'ne');
  });

  applyLang(savedLang);
})();
