(function () {
  'use strict';

  const STORAGE_KEY = 'price-list-maker:v1';
  const SHEET_WIDTH = 794;
  const MAX_ITEMS = 400;
  const MAX_HASH_LENGTH = 300000;

  const CURRENCIES = {
    GBP: '\u00A3',
    USD: '$',
    EUR: '\u20AC',
    AUD: '$',
    CAD: '$',
    CHF: 'CHF ',
    SEK: 'kr ',
    ZAR: 'R '
  };

  const THEMES = ['classic', 'minimal', 'cafe', 'workshop'];

  const LIMITS = {
    bizName: 60,
    bizTagline: 90,
    bizHours: 120,
    bizPhone: 40,
    bizAddress: 120,
    itemName: 80,
    itemDesc: 160,
    itemCategory: 40
  };

  let uidCounter = 0;
  function nextId() {
    uidCounter += 1;
    return 'it_' + Date.now().toString(36) + '_' + uidCounter;
  }

  function cleanText(val, maxLen) {
    if (val === null || val === undefined) return '';
    const str = String(val).trim().replace(/\s+/g, ' ');
    return maxLen ? str.slice(0, maxLen) : str;
  }

  function parsePrice(val) {
    if (val === '' || val === null || val === undefined) return '';
    let num;
    if (typeof val === 'number') {
      num = val;
    } else {
      const s = String(val).trim().replace(',', '.');
      if (s === '') return '';
      num = Number(s);
    }
    if (!Number.isFinite(num)) return '';
    if (num < 0) num = 0;
    if (num > 999999.99) num = 999999.99;
    return Math.round(num * 100) / 100;
  }

  function normalizeState(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const biz = src.business && typeof src.business === 'object' ? src.business : {};
    const currency = Object.prototype.hasOwnProperty.call(CURRENCIES, src.currency)
      ? src.currency
      : 'GBP';
    const theme = THEMES.indexOf(src.theme) !== -1 ? src.theme : 'classic';
    const rawItems = Array.isArray(src.items) ? src.items.slice(0, MAX_ITEMS) : [];
    const seenIds = new Set();
    const items = rawItems.map(function (item) {
      const it = item && typeof item === 'object' ? item : {};
      let id = typeof it.id === 'string' && it.id.trim() ? it.id.trim() : nextId();
      while (seenIds.has(id)) {
        id = nextId();
      }
      seenIds.add(id);
      return {
        id: id,
        name: cleanText(it.name, LIMITS.itemName),
        desc: cleanText(it.desc, LIMITS.itemDesc),
        category: cleanText(it.category, LIMITS.itemCategory),
        price: parsePrice(it.price)
      };
    });

    return {
      v: 1,
      business: {
        name: cleanText(biz.name, LIMITS.bizName),
        tagline: cleanText(biz.tagline, LIMITS.bizTagline),
        hours: cleanText(biz.hours, LIMITS.bizHours),
        phone: cleanText(biz.phone, LIMITS.bizPhone),
        address: cleanText(biz.address, LIMITS.bizAddress)
      },
      currency: currency,
      theme: theme,
      items: items
    };
  }

  function validatePayloadObject(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      throw new Error('Invalid price list structure.');
    }
    if (!Array.isArray(raw.items)) {
      throw new Error('Missing items list.');
    }
    return normalizeState(raw);
  }

  function makeBarberSample() {
    return normalizeState({
      v: 1,
      business: {
        name: 'The Corner Barbershop',
        tagline: 'Traditional barbering done properly',
        hours: 'Mon\u2013Fri 9am\u20137pm \u00B7 Sat 8am\u20135pm',
        phone: '020 7946 0192',
        address: '42 Redchurch Street, London E2 7DP'
      },
      currency: 'GBP',
      theme: 'classic',
      items: [
        { name: 'Classic Scissor Cut', desc: 'Consultation, tailored cut, hot towel finish', category: 'Hair', price: 32 },
        { name: 'Skin Fade', desc: 'Zero-grade taper blended with scissor work on top', category: 'Hair', price: 35 },
        { name: 'Clipper Cut', desc: 'All-over grade with crisp neck tidy', category: 'Hair', price: 22 },
        { name: 'Wash, Cut & Style', desc: 'Invigorating shampoo, cut, and blow-dry finish', category: 'Hair', price: 38 },
        { name: 'Father & Son', desc: 'Two classic cuts booked together', category: 'Hair', price: 54 },
        { name: 'Beard Trim & Shape', desc: 'Clipper sculpture, scissor neatening, balm', category: 'Beard', price: 18 },
        { name: 'Luxury Hot Towel Shave', desc: 'Three hot towels, badger lather, straight-razor shave', category: 'Beard', price: 30 },
        { name: 'Cut & Beard Combo', desc: 'Full haircut paired with beard shape and oil', category: 'Beard', price: 46 },
        { name: 'Express Neck & Line-Up', desc: 'Clean edges around ears, hairline, and cheeks', category: 'Beard', price: 14 },
        { name: 'Grey Blending', desc: 'Subtle natural tone treatment, 10-minute service', category: 'Beard', price: 20 }
      ]
    });
  }

  function makeCafeSample() {
    return normalizeState({
      v: 1,
      business: {
        name: 'Alder & Oat Espresso',
        tagline: 'Small-batch coffee & daily bakes',
        hours: 'Daily 7:30am\u20134:30pm',
        phone: '020 7946 0845',
        address: '18 Columbia Road, London E2 7RG'
      },
      currency: 'GBP',
      theme: 'cafe',
      items: [
        { name: 'Espresso', desc: 'Double shot seasonal single-origin', category: 'Drinks', price: 2.8 },
        { name: 'Flat White', desc: 'Velvety microfoam over double espresso', category: 'Drinks', price: 3.5 },
        { name: 'Iced Oat Latte', desc: 'Chilled espresso with creamy barista oat milk', category: 'Drinks', price: 4.1 },
        { name: 'Batch Brew Filter', desc: 'Clean, bright pour from our daily roast', category: 'Drinks', price: 3.2 },
        { name: 'Ceremonial Matcha', desc: 'Whisked Uji matcha over steamed milk', category: 'Drinks', price: 4.2 },
        { name: 'Cardamom Bun', desc: 'Twisted brioche glazed with brown butter syrup', category: 'Food', price: 3.8 },
        { name: 'Almond Croissant', desc: 'Twice-baked with roasted almond frangipane', category: 'Food', price: 4.0 },
        { name: 'Sourdough Toastie', desc: 'Aged cheddar, caramelised onion, wholegrain mustard', category: 'Food', price: 7.5 },
        { name: 'Whipped Ricotta & Figs', desc: 'Country sourdough, thyme honey, toasted pistachios', category: 'Food', price: 8.5 }
      ]
    });
  }

  function canonicalSignature(st) {
    return JSON.stringify({
      v: 1,
      business: st.business,
      currency: st.currency,
      theme: st.theme,
      items: st.items.map(function (it) {
        return {
          name: it.name,
          desc: it.desc,
          category: it.category,
          price: it.price
        };
      })
    });
  }

  function isPristineSample(st) {
    const sig = canonicalSignature(st);
    return sig === canonicalSignature(makeBarberSample()) ||
      sig === canonicalSignature(makeCafeSample());
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatPrice(price, currency) {
    if (price === '' || price === null || price === undefined) return '';
    const num = Number(price);
    if (!Number.isFinite(num)) return '';
    const symbol = Object.prototype.hasOwnProperty.call(CURRENCIES, currency)
      ? CURRENCIES[currency]
      : CURRENCIES.GBP;
    return symbol + num.toFixed(2);
  }

  function encodeBase64Url(str) {
    let bin = '';
    if (typeof TextEncoder !== 'undefined') {
      const bytes = new TextEncoder().encode(str);
      for (let i = 0; i < bytes.length; i++) {
        bin += String.fromCharCode(bytes[i]);
      }
    } else {
      bin = unescape(encodeURIComponent(str));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function decodeBase64Url(b64u) {
    let b64 = b64u.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4 !== 0) {
      b64 += '=';
    }
    const bin = atob(b64);
    if (typeof TextDecoder !== 'undefined') {
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) {
        bytes[i] = bin.charCodeAt(i);
      }
      return new TextDecoder().decode(bytes);
    }
    return decodeURIComponent(escape(bin));
  }

  function serializeForShare(st) {
    const clean = normalizeState(st);
    return encodeBase64Url(JSON.stringify({
      v: 1,
      business: clean.business,
      currency: clean.currency,
      theme: clean.theme,
      items: clean.items.map(function (it) {
        return {
          name: it.name,
          desc: it.desc,
          category: it.category,
          price: it.price
        };
      })
    }));
  }

  function extractHashData(hashStr) {
    if (!hashStr || hashStr.length < 2) return null;
    const raw = hashStr.charAt(0) === '#' ? hashStr.slice(1) : hashStr;
    if (raw.indexOf('data=') === 0) {
      return raw.slice(5);
    }
    const idx = raw.indexOf('&data=');
    if (idx !== -1) {
      return raw.slice(idx + 6);
    }
    return null;
  }

  function decodeSharePayload(rawPayload) {
    if (rawPayload.length > MAX_HASH_LENGTH) {
      throw new Error('This share link is too long to open safely.');
    }
    let payload = rawPayload.trim();
    if (payload.indexOf('%') !== -1) {
      try {
        payload = decodeURIComponent(payload);
      } catch (e) {
        throw new Error('The share link appears to be cut off or malformed.');
      }
    }
    if (payload.length > MAX_HASH_LENGTH) {
      throw new Error('This share link is too long to open safely.');
    }
    if (!payload || !/^[A-Za-z0-9\-_]+={0,2}$/.test(payload)) {
      throw new Error('The share link contains invalid characters or was truncated.');
    }
    let jsonText;
    try {
      jsonText = decodeBase64Url(payload);
    } catch (e) {
      throw new Error('Could not decode the share link data.');
    }
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (e) {
      throw new Error('The share link data is corrupted and could not be read.');
    }
    try {
      return validatePayloadObject(parsed);
    } catch (e) {
      throw new Error('The share link does not contain a valid price list.');
    }
  }

  const els = {
    bizName: document.getElementById('biz-name'),
    bizTagline: document.getElementById('biz-tagline'),
    bizHours: document.getElementById('biz-hours'),
    bizPhone: document.getElementById('biz-phone'),
    bizAddress: document.getElementById('biz-address'),
    currency: document.getElementById('currency'),
    themeRadios: document.querySelectorAll('input[name="theme"]'),
    itemsList: document.getElementById('items-list'),
    categoryOptions: document.getElementById('category-options'),
    btnAddItem: document.getElementById('btn-add-item'),
    btnSampleBarber: document.getElementById('btn-sample-barber'),
    btnSampleCafe: document.getElementById('btn-sample-cafe'),
    btnCopyLink: document.getElementById('btn-copy-link'),
    btnCopyLink2: document.getElementById('btn-copy-link-2'),
    btnPrint: document.getElementById('btn-print'),
    btnExport: document.getElementById('btn-export'),
    btnImport: document.getElementById('btn-import'),
    fileImport: document.getElementById('file-import'),
    sheet: document.getElementById('sheet'),
    sheetFrame: document.getElementById('sheet-frame'),
    sheetScaler: document.getElementById('sheet-scaler'),
    sheetReadonly: document.getElementById('sheet-readonly'),
    sheetFrameReadonly: document.getElementById('sheet-frame-readonly'),
    sheetScalerReadonly: document.getElementById('sheet-scaler-readonly'),
    linkMakeOwn: document.getElementById('link-make-own'),
    btnPrintReadonly: document.getElementById('btn-print-readonly'),
    hashErrorMsg: document.getElementById('hash-error-msg'),
    btnOpenEditor: document.getElementById('btn-open-editor'),
    linkbox: document.getElementById('linkbox'),
    linkboxText: document.getElementById('linkbox-text'),
    linkboxClose: document.getElementById('linkbox-close'),
    toast: document.getElementById('toast')
  };

  let state = loadInitialState();
  let toastTimer = null;
  let resizeTimer = null;
  let scaleRaf = null;

  function loadInitialState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return validatePayloadObject(parsed);
      }
    } catch (e) {
      // Ignore corrupt or inaccessible storage and fall back to default sample.
    }
    return makeBarberSample();
  }

  function saveState() {
    try {
      const normalized = normalizeState(state);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (e) {
      // Ignore storage quota / privacy mode errors.
    }
  }

  function showToast(message, isError) {
    if (!els.toast) return;
    clearTimeout(toastTimer);
    els.toast.textContent = message;
    els.toast.classList.remove('show', 'toast-error');
    if (isError) {
      els.toast.classList.add('toast-error');
    }
    void els.toast.offsetWidth;
    els.toast.classList.add('show');
    toastTimer = setTimeout(function () {
      els.toast.classList.remove('show');
    }, 2600);
  }

  function renderSheet(targetSheet, sourceState) {
    if (!targetSheet) return;
    const st = normalizeState(sourceState);
    targetSheet.className = 'sheet theme-' + st.theme;

    const biz = st.business;
    const nameHtml = biz.name
      ? escapeHtml(biz.name)
      : '<span class="sh-ghost">Your Business Name</span>';

    let headHtml = '<header class="sh-head">';
    headHtml += '<p class="sh-kicker">Price List</p>';
    headHtml += '<h1 class="sh-name">' + nameHtml + '</h1>';
    if (biz.tagline) {
      headHtml += '<p class="sh-tagline">' + escapeHtml(biz.tagline) + '</p>';
    }
    headHtml += '<div class="sh-rule"><span class="sh-diamond"></span></div>';
    if (biz.hours) {
      headHtml += '<p class="sh-meta">' + escapeHtml(biz.hours) + '</p>';
    }
    if (biz.phone) {
      headHtml += '<p class="sh-meta">' + escapeHtml(biz.phone) + '</p>';
    }
    if (biz.address) {
      headHtml += '<p class="sh-meta">' + escapeHtml(biz.address) + '</p>';
    }
    headHtml += '</header>';

    const visibleItems = st.items.filter(function (it) {
      return it.name !== '' || it.price !== '';
    });

    let bodyHtml = '<div class="sh-body">';
    if (visibleItems.length === 0) {
      bodyHtml += '<p class="sh-empty">No items to display yet. Add services or products to build your price list.</p>';
    } else {
      const hasNamedCategories = visibleItems.some(function (it) {
        return it.category !== '';
      });
      const groupOrder = [];
      const groupsByKey = Object.create(null);

      visibleItems.forEach(function (it) {
        const label = it.category !== ''
          ? it.category
          : (hasNamedCategories ? 'Other' : '');
        if (!Object.prototype.hasOwnProperty.call(groupsByKey, label)) {
          groupsByKey[label] = [];
          groupOrder.push(label);
        }
        groupsByKey[label].push(it);
      });

      groupOrder.forEach(function (label) {
        bodyHtml += '<section class="sh-group">';
        if (label !== '') {
          bodyHtml += '<h2 class="sh-cat">' + escapeHtml(label) + '</h2>';
        }
        bodyHtml += '<ul class="sh-items">';
        groupsByKey[label].forEach(function (it) {
          const priceStr = formatPrice(it.price, st.currency);
          bodyHtml += '<li class="sh-item">';
          bodyHtml += '<div class="sh-line">';
          bodyHtml += '<span class="sh-itemname">' + escapeHtml(it.name) + '</span>';
          bodyHtml += '<span class="sh-leader" aria-hidden="true"></span>';
          bodyHtml += '<span class="sh-price">' + escapeHtml(priceStr) + '</span>';
          bodyHtml += '</div>';
          if (it.desc) {
            bodyHtml += '<p class="sh-itemdesc">' + escapeHtml(it.desc) + '</p>';
          }
          bodyHtml += '</li>';
        });
        bodyHtml += '</ul>';
        bodyHtml += '</section>';
      });
    }
    bodyHtml += '</div>';

    targetSheet.innerHTML = headHtml + bodyHtml;
  }

  function scalePair(sheetEl, frameEl, scalerEl) {
    if (!sheetEl || !frameEl || !scalerEl) return;
    if (frameEl.clientWidth <= 0) return;

    const cs = getComputedStyle(frameEl);
    const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
    const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    const borderY = cs.boxSizing === 'border-box'
      ? (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0)
      : 0;

    const availW = Math.max(0, frameEl.clientWidth - padX);
    if (availW <= 0) return;

    const scale = Math.min(1, availW / SHEET_WIDTH);
    scalerEl.style.transform = 'scale(' + scale + ')';
    const sheetHeight = sheetEl.offsetHeight;
    if (sheetHeight > 0) {
      frameEl.style.height = Math.ceil(sheetHeight * scale + padY + borderY) + 'px';
    }
  }

  function scheduleScale() {
    if (scaleRaf) cancelAnimationFrame(scaleRaf);
    scaleRaf = requestAnimationFrame(function () {
      scaleRaf = null;
      const mode = document.body.getAttribute('data-mode');
      if (mode === 'view') {
        scalePair(els.sheetReadonly, els.sheetFrameReadonly, els.sheetScalerReadonly);
      } else if (mode === 'edit') {
        scalePair(els.sheet, els.sheetFrame, els.sheetScaler);
      }
    });
  }

  function updateCategoryDatalist() {
    if (!els.categoryOptions) return;
    const seen = new Set();
    const cats = [];
    state.items.forEach(function (it) {
      const c = cleanText(it.category, LIMITS.itemCategory);
      if (c && !seen.has(c)) {
        seen.add(c);
        cats.push(c);
      }
    });
    els.categoryOptions.innerHTML = '';
    cats.forEach(function (c) {
      const opt = document.createElement('option');
      opt.value = c;
      els.categoryOptions.appendChild(opt);
    });
  }

  function createItemRow(item, index, total) {
    const li = document.createElement('li');
    li.className = 'item-row';
    li.dataset.id = item.id;

    const rowTop = document.createElement('div');
    rowTop.className = 'row-top';

    const rowNum = document.createElement('span');
    rowNum.className = 'row-num';
    rowNum.textContent = String(index + 1);

    const fields = document.createElement('div');
    fields.className = 'item-fields';

    const inpName = document.createElement('input');
    inpName.type = 'text';
    inpName.className = 'inp f-name';
    inpName.value = item.name;
    inpName.placeholder = 'Item name';
    inpName.maxLength = LIMITS.itemName;
    inpName.setAttribute('aria-label', 'Item ' + (index + 1) + ' name');

    const inpPrice = document.createElement('input');
    inpPrice.type = 'number';
    inpPrice.className = 'inp f-price';
    inpPrice.step = '0.01';
    inpPrice.min = '0';
    inpPrice.placeholder = '0.00';
    inpPrice.value = item.price === '' ? '' : String(item.price);
    inpPrice.setAttribute('aria-label', 'Item ' + (index + 1) + ' price');

    const inpCategory = document.createElement('input');
    inpCategory.type = 'text';
    inpCategory.className = 'inp f-category';
    inpCategory.setAttribute('list', 'category-options');
    inpCategory.value = item.category;
    inpCategory.placeholder = 'Category';
    inpCategory.maxLength = LIMITS.itemCategory;
    inpCategory.setAttribute('aria-label', 'Item ' + (index + 1) + ' category');

    const inpDesc = document.createElement('input');
    inpDesc.type = 'text';
    inpDesc.className = 'inp f-desc';
    inpDesc.value = item.desc;
    inpDesc.placeholder = 'Description (optional)';
    inpDesc.maxLength = LIMITS.itemDesc;
    inpDesc.setAttribute('aria-label', 'Item ' + (index + 1) + ' description');

    fields.appendChild(inpName);
    fields.appendChild(inpPrice);
    fields.appendChild(inpCategory);
    fields.appendChild(inpDesc);

    const actions = document.createElement('div');
    actions.className = 'item-actions';

    const btnUp = document.createElement('button');
    btnUp.type = 'button';
    btnUp.className = 'icon-btn act-up';
    btnUp.textContent = '\u2191';
    btnUp.setAttribute('aria-label', 'Move item ' + (index + 1) + ' up');
    btnUp.disabled = index === 0;

    const btnDown = document.createElement('button');
    btnDown.type = 'button';
    btnDown.className = 'icon-btn act-down';
    btnDown.textContent = '\u2193';
    btnDown.setAttribute('aria-label', 'Move item ' + (index + 1) + ' down');
    btnDown.disabled = index === total - 1;

    const btnDel = document.createElement('button');
    btnDel.type = 'button';
    btnDel.className = 'icon-btn act-del';
    btnDel.textContent = '\u00D7';
    btnDel.setAttribute('aria-label', 'Delete item ' + (index + 1));

    actions.appendChild(btnUp);
    actions.appendChild(btnDown);
    actions.appendChild(btnDel);

    rowTop.appendChild(rowNum);
    rowTop.appendChild(fields);
    rowTop.appendChild(actions);
    li.appendChild(rowTop);

    return li;
  }

  function renderItemsList() {
    if (!els.itemsList) return;
    els.itemsList.innerHTML = '';
    const total = state.items.length;
    const frag = document.createDocumentFragment();
    state.items.forEach(function (item, index) {
      frag.appendChild(createItemRow(item, index, total));
    });
    els.itemsList.appendChild(frag);
    updateCategoryDatalist();
  }

  function syncFormFromState() {
    if (els.bizName) els.bizName.value = state.business.name;
    if (els.bizTagline) els.bizTagline.value = state.business.tagline;
    if (els.bizHours) els.bizHours.value = state.business.hours;
    if (els.bizPhone) els.bizPhone.value = state.business.phone;
    if (els.bizAddress) els.bizAddress.value = state.business.address;
    if (els.currency) els.currency.value = state.currency;
    els.themeRadios.forEach(function (radio) {
      radio.checked = radio.value === state.theme;
    });
    renderItemsList();
  }

  function refreshPreview() {
    renderSheet(els.sheet, state);
    scheduleScale();
  }

  function openLinkModal(url) {
    if (!els.linkbox || !els.linkboxText) return;
    els.linkboxText.value = url;
    els.linkbox.classList.add('open');
    els.linkboxText.focus();
    els.linkboxText.select();
  }

  function closeLinkModal() {
    if (!els.linkbox) return;
    els.linkbox.classList.remove('open');
  }

  function copyShareLink() {
    let encoded;
    try {
      encoded = serializeForShare(state);
    } catch (e) {
      showToast('Unable to build share link.', true);
      return;
    }
    const baseUrl = location.href.split('#')[0];
    const shareUrl = baseUrl + '#data=' + encoded;

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(shareUrl).then(function () {
        showToast('Share link copied to clipboard.');
      }).catch(function () {
        openLinkModal(shareUrl);
        showToast('Copy manually from the link box.');
      });
    } else {
      openLinkModal(shareUrl);
    }
  }

  function applySample(factory) {
    if (!isPristineSample(state)) {
      const ok = window.confirm('Replace your current price list with this sample?');
      if (!ok) return;
    }
    state = factory();
    saveState();
    syncFormFromState();
    refreshPreview();
    showToast('Sample loaded.');
  }

  function exportJson() {
    const clean = normalizeState(state);
    const json = JSON.stringify(clean, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'price-list.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    showToast('Exported price-list.json.');
  }

  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      let parsed;
      try {
        parsed = JSON.parse(String(reader.result || ''));
      } catch (e) {
        showToast('Import failed: invalid JSON file.', true);
        return;
      }
      let nextState;
      try {
        nextState = validatePayloadObject(parsed);
      } catch (e) {
        showToast('Import failed: ' + (e.message || 'invalid price list format.'), true);
        return;
      }
      const ok = window.confirm('Replace your current price list with the imported file?');
      if (!ok) return;
      state = nextState;
      saveState();
      syncFormFromState();
      refreshPreview();
      showToast('Price list imported.');
    };
    reader.onerror = function () {
      showToast('Could not read the selected file.', true);
    };
    reader.readAsText(file);
  }

  function setMode(mode) {
    document.body.setAttribute('data-mode', mode);
  }

  function handleRoute() {
    const rawData = extractHashData(location.hash);
    if (rawData !== null) {
      try {
        const viewState = decodeSharePayload(rawData);
        setMode('view');
        if (els.linkMakeOwn) {
          els.linkMakeOwn.setAttribute('href', location.pathname || './');
        }
        renderSheet(els.sheetReadonly, viewState);
        scheduleScale();
      } catch (e) {
        setMode('error');
        if (els.hashErrorMsg) {
          els.hashErrorMsg.textContent = e && e.message
            ? e.message
            : 'This shared price list link could not be opened.';
        }
      }
    } else {
      setMode('edit');
      syncFormFromState();
      refreshPreview();
    }
  }

  function bindBusinessInput(inputEl, key, limit) {
    if (!inputEl) return;
    inputEl.addEventListener('input', function () {
      state.business[key] = cleanText(inputEl.value, limit);
      saveState();
      refreshPreview();
    });
    inputEl.addEventListener('blur', function () {
      const cleaned = cleanText(inputEl.value, limit);
      if (inputEl.value !== cleaned) {
        inputEl.value = cleaned;
      }
      state.business[key] = cleaned;
      saveState();
      refreshPreview();
    });
  }

  function initEvents() {
    bindBusinessInput(els.bizName, 'name', LIMITS.bizName);
    bindBusinessInput(els.bizTagline, 'tagline', LIMITS.bizTagline);
    bindBusinessInput(els.bizHours, 'hours', LIMITS.bizHours);
    bindBusinessInput(els.bizPhone, 'phone', LIMITS.bizPhone);
    bindBusinessInput(els.bizAddress, 'address', LIMITS.bizAddress);

    if (els.currency) {
      els.currency.addEventListener('change', function () {
        if (Object.prototype.hasOwnProperty.call(CURRENCIES, els.currency.value)) {
          state.currency = els.currency.value;
          saveState();
          refreshPreview();
        }
      });
    }

    els.themeRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        if (radio.checked && THEMES.indexOf(radio.value) !== -1) {
          state.theme = radio.value;
          saveState();
          refreshPreview();
        }
      });
    });

    if (els.itemsList) {
      els.itemsList.addEventListener('input', function (e) {
        const target = e.target;
        const row = target.closest('.item-row');
        if (!row) return;
        const id = row.dataset.id;
        const item = state.items.find(function (it) { return it.id === id; });
        if (!item) return;

        if (target.classList.contains('f-name')) {
          item.name = cleanText(target.value, LIMITS.itemName);
        } else if (target.classList.contains('f-price')) {
          item.price = parsePrice(target.value);
        } else if (target.classList.contains('f-category')) {
          item.category = cleanText(target.value, LIMITS.itemCategory);
          updateCategoryDatalist();
        } else if (target.classList.contains('f-desc')) {
          item.desc = cleanText(target.value, LIMITS.itemDesc);
        } else {
          return;
        }

        saveState();
        refreshPreview();
      });

      els.itemsList.addEventListener('focusout', function (e) {
        const target = e.target;
        const row = target.closest('.item-row');
        if (!row) return;
        const id = row.dataset.id;
        const item = state.items.find(function (it) { return it.id === id; });
        if (!item) return;

        if (target.classList.contains('f-name')) {
          target.value = item.name;
        } else if (target.classList.contains('f-category')) {
          target.value = item.category;
        } else if (target.classList.contains('f-desc')) {
          target.value = item.desc;
        } else if (target.classList.contains('f-price')) {
          target.value = item.price === '' ? '' : String(item.price);
        }
      });

      els.itemsList.addEventListener('click', function (e) {
        const btn = e.target.closest('button');
        if (!btn) return;
        const row = btn.closest('.item-row');
        if (!row) return;
        const id = row.dataset.id;
        const idx = state.items.findIndex(function (it) { return it.id === id; });
        if (idx === -1) return;

        if (btn.classList.contains('act-up') && idx > 0) {
          const tmp = state.items[idx - 1];
          state.items[idx - 1] = state.items[idx];
          state.items[idx] = tmp;
        } else if (btn.classList.contains('act-down') && idx < state.items.length - 1) {
          const tmp = state.items[idx + 1];
          state.items[idx + 1] = state.items[idx];
          state.items[idx] = tmp;
        } else if (btn.classList.contains('act-del')) {
          state.items.splice(idx, 1);
        } else {
          return;
        }

        saveState();
        renderItemsList();
        refreshPreview();
      });
    }

    if (els.btnAddItem) {
      els.btnAddItem.addEventListener('click', function () {
        if (state.items.length >= MAX_ITEMS) {
          showToast('Maximum of ' + MAX_ITEMS + ' items reached.', true);
          return;
        }
        const newItem = {
          id: nextId(),
          name: '',
          desc: '',
          category: '',
          price: ''
        };
        state.items.push(newItem);
        saveState();
        renderItemsList();
        refreshPreview();
        const lastRow = els.itemsList && els.itemsList.lastElementChild;
        const nameInput = lastRow && lastRow.querySelector('.f-name');
        if (nameInput) nameInput.focus();
      });
    }

    if (els.btnSampleBarber) {
      els.btnSampleBarber.addEventListener('click', function () {
        applySample(makeBarberSample);
      });
    }

    if (els.btnSampleCafe) {
      els.btnSampleCafe.addEventListener('click', function () {
        applySample(makeCafeSample);
      });
    }

    if (els.btnCopyLink) {
      els.btnCopyLink.addEventListener('click', copyShareLink);
    }

    if (els.btnCopyLink2) {
      els.btnCopyLink2.addEventListener('click', copyShareLink);
    }

    if (els.btnPrint) {
      els.btnPrint.addEventListener('click', function () {
        window.print();
      });
    }

    if (els.btnPrintReadonly) {
      els.btnPrintReadonly.addEventListener('click', function () {
        window.print();
      });
    }

    if (els.btnExport) {
      els.btnExport.addEventListener('click', exportJson);
    }

    if (els.btnImport && els.fileImport) {
      els.btnImport.addEventListener('click', function () {
        els.fileImport.value = '';
        els.fileImport.click();
      });
      els.fileImport.addEventListener('change', function () {
        const file = els.fileImport.files && els.fileImport.files[0];
        if (file) handleImportFile(file);
      });
    }

    if (els.btnOpenEditor) {
      els.btnOpenEditor.addEventListener('click', function () {
        try {
          history.replaceState(null, '', location.pathname + location.search);
        } catch (e) {
          location.hash = '';
        }
        handleRoute();
      });
    }

    if (els.linkboxClose) {
      els.linkboxClose.addEventListener('click', closeLinkModal);
    }

    if (els.linkbox) {
      els.linkbox.addEventListener('click', function (e) {
        if (e.target === els.linkbox) closeLinkModal();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && els.linkbox && els.linkbox.classList.contains('open')) {
        closeLinkModal();
      }
    });

    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(scheduleScale, 80);
    });

    window.addEventListener('hashchange', handleRoute);
  }

  initEvents();
  handleRoute();
})();
