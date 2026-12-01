(() => {
  const ANALYTICS_API_URL = 'https://script.google.com/macros/s/AKfycbynRO2EvpNYIKHZZT62b-dwqkkYVCMW8-UJMb9u7lkEyluSiz4K3zz5-FEfmqiPvMvA/exec';
  const storageKey = 'fieldnoteVisitorId';
  const sessionKey = 'fieldnoteSessionId';
  const makeId = () => crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  function getId(storage, key) {
    try {
      let value = storage.getItem(key);
      if (!value) { value = makeId(); storage.setItem(key, value); }
      return value;
    } catch (_) { return makeId(); }
  }
  const visitorId = getId(localStorage, storageKey);
  const sessionId = getId(sessionStorage, sessionKey);
  const ua = navigator.userAgent || '';
  const brands = navigator.userAgentData?.brands?.map(item => item.brand).filter(name => !/not.?a.?brand/i.test(name)) || [];
  const browser = brands[0] || (/Edg\//.test(ua) ? 'Microsoft Edge' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Other');
  let referrer = '';
  try { const url = new URL(document.referrer); referrer = url.origin + url.pathname; } catch (_) {}
  const metadata = {
    visitorId,
    sessionId,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    platform: navigator.userAgentData?.platform || navigator.platform || 'Unknown',
    browser,
    get viewport() { return `${window.innerWidth}x${window.innerHeight}`; },
    referrer,
    pagePath: location.pathname
  };
  if (ANALYTICS_API_URL.startsWith('PASTE_')) console.error('Customer analytics is not connected: set ANALYTICS_API_URL to the separate analytics web app URL.');
  function send(eventType, eventLabel = '', searchQuery = '', productId = '') {
    if (!ANALYTICS_API_URL || ANALYTICS_API_URL.startsWith('PASTE_')) return;
    const payload = JSON.stringify({ action: 'logEvent', ...metadata, eventType, eventLabel, searchQuery, productId });
    const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
    if (navigator.sendBeacon && navigator.sendBeacon(ANALYTICS_API_URL, blob)) return;
    fetch(ANALYTICS_API_URL, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: payload }).catch(() => {});
  }

  send('visit', 'Customer storefront');
  document.addEventListener('click', event => {
    const productLink = event.target.closest('a.product-card-link');
    if (productLink) {
      const name = productLink.closest('.product-card')?.querySelector('h3')?.textContent?.trim() || 'Unknown product';
      send('product_click', name, '', productLink.closest('.product-card')?.dataset.productId || '');
      return;
    }
    const socialLink = event.target.closest('.social-links a');
    if (socialLink) {
      const service = socialLink.getAttribute('aria-label')?.split(':')[0]?.trim() || new URL(socialLink.href).hostname;
      send('social_click', service);
    }
  }, { capture: true });

  const search = document.querySelector('#searchInput');
  if (search) {
    let timer;
    let previous = '';
    search.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const query = search.value.trim().slice(0, 200);
        if (query && query !== previous) send('search', query, query);
        previous = query;
      }, 650);
    });
  }
})();
