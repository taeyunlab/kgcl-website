(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const drawer = byId('kgcl-checkout');
  const form = byId('kc-form');
  const catalog = new Map(CATALOG.map(product => [product.id, product]));
  const cartKey = 'kgcl.solvent-cart.v1';
  const retryKey = 'kgcl.solvent-request.v1';
  const emailTo = 'cbmc30@bill36524.com';
  const endpoint = document.body.dataset.endpoint;
  const maxQuantity = 10000;
  const fmt = new Intl.NumberFormat('ko-KR');
  let lines = loadCart();
  let opener = null;
  let view = 'basket';
  let sending = false;
  let retryMemory = null;
  let toastTimer;

  function loadCart() {
    try {
      const data = JSON.parse(localStorage.getItem(cartKey));
      if (!Array.isArray(data)) return [];
      const seen = new Set();
      return data.filter(line => {
        if (!line || seen.has(line.id) || !catalog.get(line.id)?.pack.includes(line.pack) ||
          !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > maxQuantity) return false;
        seen.add(line.id);
        return true;
      }).map(({ id, pack, quantity }) => ({ id, pack, quantity }));
    } catch { return []; }
  }
  function changed() {
    try { localStorage.setItem(cartKey, JSON.stringify(lines)); } catch { /* Storage may be unavailable. */ }
    window.dispatchEvent(new CustomEvent('kgcl:cart', { detail: { count: lines.length } }));
  }
  function summary() {
    const totals = new Map();
    for (const { pack, quantity } of lines) totals.set(pack, (totals.get(pack) || 0) + quantity);
    return ['총 ' + lines.length + '개 품목', ...Array.from(totals, ([pack, n]) =>
      pack + ' ' + fmt.format(n) + (pack === '벌크' ? ' kg' : '개'))].join(' · ');
  }
  function clearMessages() {
    byId('kc-error').hidden = true;
    byId('kc-feedback').hidden = true;
  }
  function showError(message) {
    const box = byId('kc-error');
    box.textContent = message;
    box.hidden = false;
    box.scrollIntoView({ block: 'nearest' });
  }
  function create(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function unitLabel(pack) { return pack === '벌크' ? '수량 (kg)' : '수량 (개)'; }
  function renderLine(line) {
    const product = catalog.get(line.id);
    const row = create('article', 'kc-line');
    const top = create('div', 'kc-line-top');
    const name = create('div');
    name.append(create('h3', '', product.ko), create('small', '', product.en));
    const remove = create('button', 'kc-remove', '삭제');
    remove.type = 'button';
    remove.setAttribute('aria-label', product.ko + ' 삭제');
    remove.onclick = () => {
      if (sending) return;
      const oldIndex = lines.indexOf(line);
      lines = lines.filter(entry => entry !== line);
      changed();
      renderBasket();
      const buttons = byId('kc-lines').querySelectorAll('.kc-remove');
      (buttons[oldIndex] || buttons[oldIndex - 1] || byId('kc-browse')).focus();
    };
    top.append(name, remove);
    const inputs = create('div', 'kc-line-inputs');
    const packLabel = create('label', '', '포장');
    const packs = create('select');
    packs.setAttribute('aria-label', product.ko + ' 포장');
    for (const value of product.pack) {
      const option = new Option(value, value);
      option.selected = value === line.pack;
      packs.add(option);
    }
    packLabel.append(packs);
    const quantityLabel = create('label');
    const labelText = create('span', '', unitLabel(line.pack));
    const qty = create('input');
    qty.type = 'number';
    qty.min = '1';
    qty.max = String(maxQuantity);
    qty.step = '1';
    qty.inputMode = 'numeric';
    qty.required = true;
    qty.value = String(line.quantity);
    const updateUnit = () => {
      labelText.textContent = unitLabel(line.pack);
      qty.setAttribute('aria-label', product.ko + ' ' + unitLabel(line.pack));
    };
    updateUnit();
    packs.onchange = () => {
      const differentUnit = (line.pack === '벌크') !== (packs.value === '벌크');
      line.pack = packs.value;
      if (differentUnit) { line.quantity = 1; qty.value = '1'; }
      updateUnit();
      changed();
      byId('kc-totals').textContent = summary();
    };
    qty.oninput = () => {
      if (!qty.validity.valid || !Number.isInteger(qty.valueAsNumber)) return;
      line.quantity = qty.valueAsNumber;
      changed();
      byId('kc-totals').textContent = summary();
    };
    quantityLabel.append(labelText, qty);
    inputs.append(packLabel, quantityLabel);
    row.append(top, inputs);
    return row;
  }
  function renderBasket() {
    const empty = !lines.length;
    byId('kc-lines').replaceChildren(...lines.map(renderLine));
    byId('kc-empty').hidden = !empty;
    byId('kc-next').hidden = empty || view !== 'basket';
    byId('kc-basket-note').hidden = empty;
    byId('kc-totals').hidden = empty;
    byId('kc-totals').textContent = empty ? '' : summary();
  }
  function kindLabels() {
    const order = form.elements.kind.value === 'order';
    const field = form.elements.quoteRef;
    byId('kc-quote-field').hidden = !order;
    field.disabled = !order;
    field.required = order;
    byId('kc-kind-help').textContent = order
      ? '받으신 견적번호를 입력하세요. 담당자가 기존 견적 조건을 확인한 뒤 발주 확정 여부를 안내합니다.'
      : '필요한 용제의 단가와 납품 조건을 문의합니다.';
    byId('kc-submit').textContent = !endpoint ? '메일 요청서 준비' : order ? '발주 요청 접수' : '견적 요청 접수';
  }
  function switchView(next, focus = true) {
    view = next;
    clearMessages();
    const names = { basket: '요청 목록', form: '거래 요청서', receipt: '접수 결과', mail: '메일 요청서' };
    byId('kc-title').textContent = names[next];
    for (const key of Object.keys(names)) byId('kc-' + key).hidden = key !== next;
    byId('kc-next').hidden = next !== 'basket' || !lines.length;
    byId('kc-submit').hidden = next !== 'form';
    byId('kc-done').hidden = next !== 'receipt' && next !== 'mail';
    if (next === 'basket') renderBasket();
    if (next === 'form') {
      byId('kc-choice-summary').textContent = summary();
      kindLabels();
    }
    drawer.querySelector('.kc-body').scrollTop = 0;
    if (focus) byId('kc-title').focus({ preventScroll: true });
  }
  function openCart(trigger) {
    if (drawer.open) return;
    opener = trigger instanceof HTMLElement && trigger !== byId('kc-toast-open') ? trigger : document.activeElement;
    byId('kc-toast').hidden = true;
    switchView('basket', false);
    drawer.showModal();
    byId('kc-title').focus({ preventScroll: true });
  }
  function closeCart() {
    if (!sending) drawer.close();
  }
  function add(id, trigger) {
    const product = catalog.get(id);
    if (!product || sending) return false;
    let line = lines.find(entry => entry.id === id);
    const atLimit = line && line.quantity === maxQuantity;
    if (!line) lines.push({ id, pack: product.pack[0], quantity: 1 });
    else if (!atLimit) line.quantity++;
    changed();
    if (drawer.open && view === 'basket') renderBasket();
    else {
      clearTimeout(toastTimer);
      byId('kc-toast-label').textContent = atLimit ? '한 품목에 담을 수 있는 최대 수량입니다.' : product.ko + ' 담았습니다.';
      byId('kc-toast').hidden = false;
      byId('kc-toast-open').onclick = () => openCart(trigger);
      toastTimer = setTimeout(() => { if (!byId('kc-toast').contains(document.activeElement)) byId('kc-toast').hidden = true; }, 4200);
    }
    return true;
  }
  function localDate(deltaDays) {
    return new Date(Date.now() + 9 * 3600000 + deltaDays * 86400000).toISOString().slice(0, 10);
  }
  function setDateBounds() {
    form.elements.due.min = localDate(0);
    form.elements.due.max = localDate(365);
  }
  function buildPayload() {
    const values = new FormData(form);
    const text = name => String(values.get(name) || '').trim();
    const kind = text('kind');
    return {
      kind, quoteRef: kind === 'order' ? text('quoteRef') : '', company: text('company'),
      contact: text('contact'), email: text('email'), region: text('region'),
      due: text('due'), notes: text('notes'), items: lines.map(({id, pack, quantity}) => ({id, pack, quantity}))
    };
  }
  async function requestId(payload) {
    // Keep only a request fingerprint and UUID between retries; entered contact details stay in the form.
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload)));
    const fingerprint = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('');
    if (!retryMemory) {
      try { retryMemory = JSON.parse(sessionStorage.getItem(retryKey)); } catch { /* optional */ }
    }
    if (retryMemory?.fingerprint !== fingerprint || !/^[a-f0-9-]{36}$/i.test(retryMemory?.id || '')) {
      retryMemory = { fingerprint, id: crypto.randomUUID() };
      try { sessionStorage.setItem(retryKey, JSON.stringify(retryMemory)); } catch { /* optional */ }
    }
    return retryMemory.id;
  }
  function clearRetry() {
    retryMemory = null;
    try { sessionStorage.removeItem(retryKey); } catch { /* optional */ }
  }
  function prepareMail(payload) {
    const type = payload.kind === 'order' ? '발주 요청' : '견적 요청';
    const subject = '[경기화학물류] ' + payload.company + ' ' + type;
    const rows = payload.items.map(line => {
      const p = catalog.get(line.id);
      return p.ko + ' (' + p.id + ') / ' + line.pack + ' / ' + fmt.format(line.quantity) + (line.pack === '벌크' ? ' kg' : '개');
    });
    const body = [
      subject, ...(payload.quoteRef ? ['견적번호: ' + payload.quoteRef] : []),
      '', '요청 품목', ...rows, '', '회사명: ' + payload.company, '담당자명: ' + payload.contact,
      '회신 이메일: ' + payload.email, '납품 지역: ' + payload.region,
      ...(payload.due ? ['희망 납기: ' + payload.due] : []),
      ...(payload.notes ? ['', '요청 사항', payload.notes] : [])
    ].join('\n');
    byId('kc-mail-text').value = body;
    byId('kc-mail-link').href = 'mailto:' + emailTo + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    switchView('mail');
  }
  function busy(active) {
    sending = active;
    for (const el of [...form.elements, byId('kc-submit'), byId('kc-close')]) el.disabled = active;
    drawer.setAttribute('aria-busy', String(active));
    if (active) byId('kc-submit').textContent = '접수 중…';
    else kindLabels();
  }
  async function send(event) {
    event.preventDefault();
    if (sending || view !== 'form') return;
    clearMessages();
    if (!lines.length) { switchView('basket'); return; }
    for (const field of ['company','contact','email','region', ...(form.elements.kind.value === 'order' ? ['quoteRef'] : [])]) {
      form.elements[field].value = form.elements[field].value.trim();
    }
    setDateBounds();
    if (!form.reportValidity()) return;
    const payload = buildPayload();
    if (!endpoint) { prepareMail(payload); return; }
    busy(true);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const submissionId = await requestId(payload);
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', signal: controller.signal,
        body: JSON.stringify({ ...payload, submissionId })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof data.error === 'string' ? data.error : '접수 상태를 확인할 수 없습니다. 같은 내용으로 다시 시도해 주세요.');
      if (typeof data.reference !== 'string' || !data.reference) throw new Error('접수번호를 확인할 수 없습니다. 같은 내용으로 다시 시도해 주세요.');
      clearRetry();
      lines = [];
      changed();
      form.reset();
      byId('kc-reference').textContent = data.reference;
      switchView('receipt');
    } catch (err) {
      const connectionError = controller.signal.aborted || err instanceof TypeError;
      showError(err instanceof Error && !connectionError ? err.message : '접수 결과를 확인하지 못했습니다. 연결을 확인한 뒤 같은 내용으로 다시 시도해 주세요.');
    } finally { clearTimeout(timeout); busy(false); }
  }
  byId('kc-next').onclick = () => {
    const inputs = byId('kc-lines').querySelectorAll('input');
    for (const input of inputs) if (!input.reportValidity()) return;
    if (lines.length) { setDateBounds(); switchView('form'); }
  };
  byId('kc-close').onclick = closeCart;
  byId('kc-browse').onclick = closeCart;
  byId('kc-done').onclick = closeCart;
  byId('kc-back').onclick = () => switchView('basket');
  byId('kc-mail-edit').onclick = () => switchView('form');
  drawer.addEventListener('cancel', e => { if (sending) e.preventDefault(); });
  drawer.addEventListener('close', () => {
    if (opener?.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
  });
  form.addEventListener('change', e => {
    clearMessages();
    if (e.target.name === 'kind') kindLabels();
  });
  form.addEventListener('submit', send);
  byId('kc-copy').onclick = async () => {
    const area = byId('kc-mail-text');
    const box = byId('kc-feedback');
    try {
      await navigator.clipboard.writeText(area.value);
      box.textContent = '요청서 내용을 복사했습니다.';
    } catch {
      area.focus(); area.select();
      box.textContent = '선택한 요청서 내용을 복사해 사용해 주세요.';
    }
    box.hidden = false;
  };
  window.KGCLCart = { add, open: openCart, count: () => lines.length };
  window.dispatchEvent(new CustomEvent('kgcl:cart', { detail: { count: lines.length } }));
})();
