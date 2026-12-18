/* Linmate consent manager – review draft. Requires matching GTM configuration. */
(function () {
  'use strict';
  var KEY = 'linmate.consent.v1', PENDING = 'linmate.lead.pending.v1';
  var MAX_AGE = 180 * 86400000, LEAD_AGE = 30 * 60000;
  var dl = window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dl.push(arguments); };
  var state = read();
  var started = false, leadSent = false;
  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (c && c.version === 1 && typeof c.analytics === 'boolean' &&
          typeof c.marketing === 'boolean' && Number.isFinite(c.time) &&
          c.time <= Date.now() && Date.now() - c.time < MAX_AGE) return c;
    } catch (_) {}
    return null;
  }
  function google(c) {
    var a = c && c.analytics ? 'granted' : 'denied';
    var m = c && c.marketing ? 'granted' : 'denied';
    return { analytics_storage: a, ad_storage: m, ad_user_data: m, ad_personalization: m };
  }
  gtag('consent', 'default', google(null));
  gtag('set', 'ads_data_redaction', true);
  gtag('consent', 'update', google(state));
  function start() {
    if (started || !state || (!state.analytics && !state.marketing)) return;
    started = true;
    dl.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-M68J9QDF';
    document.head.appendChild(s);
    if (state.analytics) dl.push({event:'linmate_analytics_consent_granted'});
    if (state.marketing) {
      dl.push({event:'linmate_ads_consent_granted'});
      dl.push({event:'linmate_meta_consent_granted'});
    }
    lead();
  }
  function lead() {
    if (leadSent || !state || !state.marketing || !/\/kiitos(?:\.html)?\/?$/.test(location.pathname)) return;
    try {
      var when = Number(sessionStorage.getItem(PENDING));
      sessionStorage.removeItem(PENDING);
      if (!(when > 0 && when <= Date.now() && Date.now() - when < LEAD_AGE)) return;
    } catch (_) { return; }
    leadSent = true;
    // Keep Google Ads conversion ID; do not send any form field to advertising tags.
    gtag('event','conversion',{'send_to':'AW-18597690584/yuO-CK3nlsIdENj5iKRF'});
    dl.push({event:'linmate_meta_lead'});
  }
  function clearCookies(prefix) {
    document.cookie.split(';').forEach(function (item) {
      var name = item.split('=')[0].trim();
      if (!prefix.test(name)) return;
      ['', location.hostname, '.linmate.fi'].forEach(function (domain) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + (domain ? '; Domain=' + domain : '');
      });
    });
  }
  function cleanRevoked(c) {
    if (!c.analytics) clearCookies(/^(_ga(?:_|$)|_gid$|_gat(?:_|$))/);
    if (!c.marketing) {
      if (typeof window.fbq === 'function') window.fbq('consent','revoke');
      clearCookies(/^(_fbp$|_fbc$|_gcl(?:_|$)|_gac(?:_|$))/);
      try { sessionStorage.removeItem(PENDING); } catch (_) {}
    }
  }
  cleanRevoked(state || {analytics:false,marketing:false});
  start();
  window.addEventListener('storage',function(e) {
    if (e.key !== KEY && e.key !== null) return;
    var latest=read();
    if (!!(state && state.analytics)!==!!(latest && latest.analytics) || !!(state && state.marketing)!==!!(latest && latest.marketing)) {
      gtag('consent','update',google(latest)); cleanRevoked(latest || {analytics:false,marketing:false}); location.reload();
    }
  });
  window.addEventListener('pageshow',function(e) { if(e.persisted) location.reload(); });
  document.addEventListener('submit', function (e) {
    if (!state || !state.marketing || e.defaultPrevented) return;
    var form = e.target;
    if (!form || form.tagName !== 'FORM' || form.action !== 'https://api.web3forms.com/submit') return;
    try { sessionStorage.setItem(PENDING, String(Date.now())); } catch (_) {}
  });
  function mount() {
    var root = document.createElement('section');
    root.id = 'linmate-consent';
    root.setAttribute('aria-labelledby','linmate-consent-title');
    root.innerHTML = '<div class="lc-heading" id="linmate-consent-title">Evästeasetukset</div>' +
      '<p>Käytämme välttämättömiä toimintoja sivuston toimintaan. Luvallasi käytämme Google Analyticsia kävijätilastoihin sekä Google Adsin ja Metan työkaluja mainonnan mittaamiseen ja kohdentamiseen.</p>' +
      '<p><a href="tietosuoja.html#evasteet">Lue lisää tietosuojasta ja evästeistä</a>.</p>' +
      '<div class="lc-options" hidden><label><input type="checkbox" checked disabled> Välttämättömät</label>' +
      '<label><input type="checkbox" name="analytics"> Analytiikka (Google Analytics)</label>' +
      '<label><input type="checkbox" name="marketing"> Markkinointi (Google Ads ja Meta)</label></div>' +
      '<div class="lc-actions"><button type="button" class="lc-primary" data-choice="all">Hyväksy kaikki</button>' +
      '<button type="button" class="lc-primary" data-choice="none">Hylkää valinnaiset</button>' +
      '<button type="button" class="lc-secondary" data-choice="settings">Valitse asetukset</button>' +
      '<button type="button" class="lc-primary" data-choice="save" hidden>Tallenna valinnat</button></div>' +
      '<p class="lc-status" role="status" hidden></p>';
    var footer = document.querySelector('.footer-bottom') || document.querySelector('footer') || document.body;
    var reopen = document.createElement('button');
    reopen.type='button'; reopen.className='lc-reopen'; reopen.textContent='Evästeasetukset';
    reopen.setAttribute('aria-controls',root.id);
    footer.appendChild(reopen);
    document.body.appendChild(root);
    var opts=root.querySelector('.lc-options'), save=root.querySelector('[data-choice="save"]');
    var settings=root.querySelector('[data-choice="settings"]');
    var status=root.querySelector('.lc-status');
    var analytics=root.querySelector('[name="analytics"]'), marketing=root.querySelector('[name="marketing"]');
    function showOptions() {
      opts.hidden=false; save.hidden=false; settings.hidden=true;
      analytics.checked=!!(state && state.analytics);
      marketing.checked=!!(state && state.marketing);
      analytics.focus();
    }
    function open() {
      root.hidden=false; reopen.setAttribute('aria-expanded','true');
      showOptions();
    }
    function close() {
      root.hidden=true; reopen.setAttribute('aria-expanded','false');
    }
    function choose(a,m) {
      var previous=state;
      var next={version:1,analytics:a,marketing:m,time:Date.now()};
      try {
        localStorage.setItem(KEY,JSON.stringify(next));
        if (!read()) throw Error('Consent persistence failed');
      } catch (_) {
        next={version:1,analytics:false,marketing:false,time:Date.now()};
        try { localStorage.removeItem(KEY); } catch (_) {}
        state=next;
        gtag('consent','update',google(next)); cleanRevoked(next);
        if (started) { location.reload(); return; }
        status.hidden=false; status.textContent='Valintaa ei voitu tallentaa. Valinnaista mittausta ei oteta käyttöön.';
        return;
      }
      state=next;
      gtag('consent','update',google(next));
      cleanRevoked(next);
      if (started && previous && (previous.analytics!==a || previous.marketing!==m)) {
        // Reload only on a changed existing preference, to stop previously loaded scripts.
        location.reload(); return;
      }
      start();
      close();
      reopen.focus({preventScroll:true});
    }
    root.addEventListener('click',function(e) {
      var b=e.target.closest('button[data-choice]');
      if(!b) return;
      switch(b.dataset.choice) {
        case 'all': choose(true,true); break;
        case 'none': choose(false,false); break;
        case 'settings': showOptions(); break;
        case 'save': choose(analytics.checked,marketing.checked); break;
      }
    });
    reopen.addEventListener('click',open);
    if (state) close(); else reopen.setAttribute('aria-expanded','true');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
})();
