import Script from "next/script";
import {
  buildStructuredData,
  getRouteDefinition,
  routeDefinitions
} from "@/lib/nanofix/seo";
import {
  legacyBodyHtml,
  legacyBodyEnHtml,
  legacyBodyZhHtml,
  legacyInlineCss,
  legacySchemas,
  legacyScripts
} from "@/lib/legacy-content";
import { getCmsPageContract } from "@/lib/nanofix/cms";
import { renderLegacyRouteBody } from "@/lib/nanofix/legacy-renderer";

export type LegacyLocale = "en" | "zh";

function createLeadApiBridge(memberPortalUrl: string, locale: LegacyLocale) {
  const pathAliases = Object.fromEntries(
    routeDefinitions
      .filter((route) => route.hash)
      .map((route) => [route.path || "/", route.hash])
  );

  return String.raw`
(function(){
  const pathAliases = ${JSON.stringify(pathAliases)};
  const turnstileSiteKey = ${JSON.stringify(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "")};
  const turnstileEnabled = typeof turnstileSiteKey === 'string' && turnstileSiteKey.length > 0;
  window.nanofixTurnstileSiteKeyConfigured = turnstileEnabled;
  const imageCompression = {
    maxWidth: Number(${JSON.stringify(process.env.NEXT_PUBLIC_UPLOAD_IMAGE_MAX_WIDTH || "1800")}),
    quality: Number(${JSON.stringify(process.env.NEXT_PUBLIC_UPLOAD_IMAGE_QUALITY || "0.78")}),
    minBytes: Number(${JSON.stringify(process.env.NEXT_PUBLIC_UPLOAD_IMAGE_MIN_COMPRESS_BYTES || "524288")})
  };
  document.documentElement.lang = ${JSON.stringify(locale)} === 'zh' ? 'zh-SG' : 'en-SG';
  async function compressImageFile(file) {
    if (!file || !file.type || !/^image\/(jpeg|png|webp)$/i.test(file.type)) return file;
    if (file.size < imageCompression.minBytes) return file;
    if (!window.createImageBitmap || !HTMLCanvasElement.prototype.toBlob) return file;
    let bitmap = null;
    try {
      bitmap = await createImageBitmap(file);
      const scale = Math.min(1, imageCompression.maxWidth / Math.max(bitmap.width, bitmap.height));
      if (scale >= 1 && file.type === 'image/webp') return file;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const outputType = file.type === 'image/png' ? 'image/webp' : 'image/jpeg';
      const blob = await new Promise(function(resolve) {
        canvas.toBlob(resolve, outputType, imageCompression.quality);
      });
      if (!blob || blob.size >= file.size) return file;
      const nextName = file.name.replace(/\.[^.]+$/, '') + (outputType === 'image/webp' ? '.webp' : '.jpg');
      return new File([blob], nextName, { type: outputType, lastModified: Date.now() });
    } catch (error) {
      return file;
    } finally {
      if (bitmap && typeof bitmap.close === 'function') bitmap.close();
    }
  }
  function getLeadForms() {
    return Array.from(document.querySelectorAll('form#nanofix-lead-form, form#quote-page-form')).filter(function(form){
      return form && ['nanofix-lead-form', 'quote-page-form'].includes(form.id);
    });
  }
  function ensureTurnstileInput(form) {
    let input = form.querySelector('input[name="cf_turnstile_response"]');
    if (!input) {
      input = document.createElement('input');
      input.type = 'hidden';
      input.name = 'cf_turnstile_response';
      input.setAttribute('data-turnstile-token-field', 'true');
      form.appendChild(input);
    }
    return input;
  }
  function ensureTurnstileContainer(form) {
    let container = form.querySelector('[data-nanofix-turnstile-container="true"]');
    if (!container) {
      container = document.createElement('div');
      container.className = 'nanofix-turnstile-widget my-3 flex justify-center';
      container.setAttribute('data-nanofix-turnstile-container', 'true');
      container.setAttribute('aria-label', 'Cloudflare Turnstile bot verification');
      const submit = form.querySelector('button[type="submit"]') || document.getElementById('submitBtn');
      if (submit && submit.parentNode) submit.parentNode.insertBefore(container, submit);
      else form.appendChild(container);
    }
    return container;
  }
  function loadTurnstileScript() {
    if (!turnstileEnabled) return Promise.resolve(false);
    if (window.turnstile && typeof window.turnstile.render === 'function') return Promise.resolve(true);
    const existing = document.querySelector('script[data-nanofix-turnstile="true"]');
    if (existing) {
      return new Promise(function(resolve){
        existing.addEventListener('load', function(){ resolve(true); }, { once: true });
        existing.addEventListener('error', function(){ resolve(false); }, { once: true });
        setTimeout(function(){ resolve(!!window.turnstile); }, 2500);
      });
    }
    return new Promise(function(resolve){
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      script.async = true;
      script.defer = true;
      script.setAttribute('data-nanofix-turnstile', 'true');
      script.addEventListener('load', function(){ resolve(true); }, { once: true });
      script.addEventListener('error', function(){ resolve(false); }, { once: true });
      document.head.appendChild(script);
    });
  }
  function renderTurnstileForForm(form) {
    if (!turnstileEnabled || !window.turnstile || typeof window.turnstile.render !== 'function') return;
    const input = ensureTurnstileInput(form);
    const container = ensureTurnstileContainer(form);
    if (container.getAttribute('data-turnstile-widget-id')) return;
    const widgetId = window.turnstile.render(container, {
      sitekey: turnstileSiteKey,
      callback: function(token) { input.value = token || ''; },
      'expired-callback': function() { input.value = ''; },
      'error-callback': function() { input.value = ''; },
      theme: 'light'
    });
    if (widgetId !== undefined && widgetId !== null) {
      container.setAttribute('data-turnstile-widget-id', String(widgetId));
    }
  }
  function initializeTurnstileWidgets() {
    if (!turnstileEnabled) return;
    getLeadForms().forEach(function(form){ ensureTurnstileInput(form); ensureTurnstileContainer(form); });
    loadTurnstileScript().then(function(loaded){
      if (!loaded) return;
      getLeadForms().forEach(renderTurnstileForForm);
    });
  }
  async function ensureTurnstileReadyForSubmit(form) {
    if (!turnstileEnabled) return true;
    const input = ensureTurnstileInput(form);
    ensureTurnstileContainer(form);
    const loaded = await loadTurnstileScript();
    if (loaded) renderTurnstileForForm(form);
    return !!input.value;
  }
  async function normalizeLeadFormData(form) {
    const source = new FormData(form);
    const formData = new FormData();
    for (const [key, value] of source.entries()) {
      if (value instanceof File && value.size > 0) {
        formData.append(key, await compressImageFile(value));
      } else {
        formData.append(key, value);
      }
    }
    if (!formData.has('source_form')) {
      formData.append('source_form', form.id === 'quote-page-form' ? 'website_quote_page_repair_request' : 'website_home_repair_request');
    }
    if (!formData.has('pdpa_consent')) {
      formData.append('pdpa_consent', 'true');
    }
    formData.append('client_upload_compression', 'image_canvas_auto_if_supported');
    return formData;
  }
  function stampFormStartTimes() {
    document.querySelectorAll('[data-form-started-at="true"]').forEach(function(input){
      if (!input.value) input.value = String(Date.now());
    });
  }
  function loadMap(container) {
    if (!container || container.dataset.mapLoaded === 'true') return;
    const src = container.getAttribute('data-map-src');
    if (!src) return;
    const iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.width = '100%';
    iframe.height = '100%';
    iframe.loading = 'lazy';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.setAttribute('title', 'NANOFIX Google Map - Hong Leong Building Singapore');
    iframe.style.cssText = 'border:0;width:100%;height:100%;min-height:inherit;display:block;';
    container.replaceChildren(iframe);
    container.dataset.mapLoaded = 'true';
  }
  document.querySelectorAll('[data-lazy-map="true"]').forEach(function(map){
    ['mouseenter','touchstart','focus','click'].forEach(function(eventName){
      map.addEventListener(eventName, function(){ loadMap(map); }, { once: true, passive: true });
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting && entry.intersectionRatio > 0.65) {
            setTimeout(function(){ loadMap(map); }, 1200);
            observer.disconnect();
          }
        });
      }, { threshold: [0.65] });
      observer.observe(map);
    }
  });
  function injectMobileCarouselArrows() {
    if (document.getElementById('nanofix-mobile-carousel-arrows-style')) return;
    const style = document.createElement('style');
    style.id = 'nanofix-mobile-carousel-arrows-style';
    style.textContent = '@media (max-width: 767px){.nf-carousel-wrap{position:relative}.nf-carousel-arrow{position:absolute;top:50%;z-index:20;display:flex;width:34px;height:54px;transform:translateY(-50%);align-items:center;justify-content:center;border-radius:999px;border:1px solid rgba(255,255,255,.72);background:rgba(15,23,42,.46);color:#fff;font-size:24px;font-weight:900;box-shadow:0 10px 26px rgba(2,6,23,.24);backdrop-filter:blur(8px)}.nf-carousel-arrow-left{left:6px}.nf-carousel-arrow-right{right:6px}.nf-carousel-arrow:active{transform:translateY(-50%) scale(.95)}.nf-carousel-hint{position:absolute;left:50%;bottom:8px;z-index:20;transform:translateX(-50%);border-radius:999px;background:rgba(15,23,42,.48);color:#fff;padding:4px 10px;font-size:10px;font-weight:800;letter-spacing:.02em;white-space:nowrap}.nf-carousel-wrap .nf-carousel-target{scroll-behavior:smooth;scroll-snap-type:x mandatory}.nf-carousel-wrap .nf-carousel-target>*{scroll-snap-align:start}}@media (min-width: 768px){.nf-carousel-arrow,.nf-carousel-hint{display:none!important}}';
    document.head.appendChild(style);
    const selectors = ['[data-carousel]','[data-carousel-target-id]','.carousel','.swiper','.snap-x','[class*="overflow-x"]'];
    const candidates = Array.from(document.querySelectorAll(selectors.join(','))).filter(function(el){
      if (!(el instanceof HTMLElement)) return false;
      if (el.dataset.nfCarouselReady === 'true') return false;
      return el.scrollWidth > el.clientWidth + 40 || (el.children && el.children.length > 1);
    }).slice(0, 12);
    candidates.forEach(function(scroller, index){
      if (!(scroller instanceof HTMLElement)) return;
      scroller.dataset.nfCarouselReady = 'true';
      scroller.classList.add('nf-carousel-target');
      const wrapper = document.createElement('div');
      wrapper.className = 'nf-carousel-wrap';
      scroller.parentNode && scroller.parentNode.insertBefore(wrapper, scroller);
      wrapper.appendChild(scroller);
      function move(direction) {
        const first = scroller.children && scroller.children[0];
        const gap = 16;
        const width = first && first instanceof HTMLElement ? first.getBoundingClientRect().width + gap : Math.max(260, Math.round(scroller.clientWidth * 0.88));
        scroller.scrollBy({ left: direction * width, behavior: 'smooth' });
      }
      const left = document.createElement('button');
      left.type = 'button';
      left.className = 'nf-carousel-arrow nf-carousel-arrow-left';
      left.setAttribute('aria-label', 'Previous slide / 上一张');
      left.innerHTML = '‹';
      const right = document.createElement('button');
      right.type = 'button';
      right.className = 'nf-carousel-arrow nf-carousel-arrow-right';
      right.setAttribute('aria-label', 'Next slide / 下一张');
      right.innerHTML = '›';
      const hint = document.createElement('div');
      hint.className = 'nf-carousel-hint';
      hint.textContent = 'Tap arrows to slide / 点击三角滑动';
      left.addEventListener('click', function(event){ event.preventDefault(); move(-1); });
      right.addEventListener('click', function(event){ event.preventDefault(); move(1); });
      wrapper.appendChild(left);
      wrapper.appendChild(right);
      if (index < 4) wrapper.appendChild(hint);
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectMobileCarouselArrows, { once: true });
  } else {
    setTimeout(injectMobileCarouselArrows, 0);
  }
  document.querySelectorAll('[data-member-portal-link="true"]').forEach(function(link) {
    link.setAttribute('href', ${JSON.stringify(memberPortalUrl)});
    link.setAttribute('target', '_blank');
    link.setAttribute('rel', 'noopener');
  });
  function applyStaticLanguage(lang) {
    const nextLang = lang === 'zh' ? 'zh' : 'en';
    document.documentElement.lang = nextLang === 'zh' ? 'zh-SG' : 'en-SG';
    if (document.body) document.body.classList.toggle('lang-zh', nextLang === 'zh');
    document.querySelectorAll('[data-en]').forEach(function(el) {
      const value = el.getAttribute('data-' + nextLang);
      if (value) el.innerHTML = value;
    });
    document.querySelectorAll('[data-placeholder-en]').forEach(function(el) {
      const value = el.getAttribute('data-placeholder-' + nextLang);
      if (value) el.setAttribute('placeholder', value);
    });
    const en = document.getElementById('btn-en');
    const zh = document.getElementById('btn-zh');
    if (en) en.classList.toggle('text-orange-500', nextLang === 'en');
    if (zh) zh.classList.toggle('text-orange-500', nextLang === 'zh');
  }
  window.nanofixSetLanguage = applyStaticLanguage;
  const routeHash = pathAliases[window.location.pathname.replace(/\/$/, '') || '/'];
  if (routeHash && !window.location.hash) {
    window.location.hash = routeHash;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function(){ stampFormStartTimes(); initializeTurnstileWidgets(); }, { once: true });
  } else {
    stampFormStartTimes();
    setTimeout(initializeTurnstileWidgets, 0);
  }
  document.addEventListener('click', function(e) {
    const langButton = e.target.closest && e.target.closest('[data-lang-toggle]');
    if (langButton) {
      e.preventDefault();
      applyStaticLanguage(langButton.getAttribute('data-lang-toggle'));
      if (typeof window.switchLanguage === 'function') {
        window.switchLanguage(langButton.getAttribute('data-lang-toggle'));
      }
    }
    const carouselButton = e.target.closest && e.target.closest('[data-carousel-target]');
    if (carouselButton && typeof window.scrollCarousel === 'function') {
      window.scrollCarousel(
        carouselButton.getAttribute('data-carousel-target'),
        Number(carouselButton.getAttribute('data-carousel-direction') || 1)
      );
    }
  });
  document.addEventListener('submit', async function(e) {
    if (!e.target || !['nanofix-lead-form', 'quote-page-form'].includes(e.target.id)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]') || document.getElementById('submitBtn');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.innerHTML = '<i class="fa fa-spinner fa-spin mr-2"></i> SUBMITTING...';
      submitBtn.disabled = true;
      submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
    }
    try {
      const turnstileReady = await ensureTurnstileReadyForSubmit(form);
      if (!turnstileReady) throw new Error('NANOFIX_TURNSTILE_REQUIRED');
      const response = await fetch('/api/public-repair-request', {
        method: 'POST',
        body: await normalizeLeadFormData(form)
      });
      const result = await response.json().catch(function(){ return {}; });
      if (!response.ok || result.ok === false) {
        throw new Error(result.error || 'Submission failed');
      }
      if (typeof gtag === 'function') {
        gtag('event', 'conversion', {'send_to': 'AW-17953055869/yYZoCMya6f8bEP3I1_BC'});
      }
      // Report a quote conversion only after the public repair API confirms success.
      try {
        const isPublicWebsite = window.location.hostname === 'www.nanofixsg.com' ||
          window.location.hostname === 'nanofixsg.com';
        if (result.ok === true && isPublicWebsite) {
          if (typeof window.trackQuoteRequestConversion === 'function') {
            window.trackQuoteRequestConversion();
          } else if (typeof window.gtag === 'function') {
            window.gtag('event', 'conversion', {
              'send_to': 'AW-17953055869/awf2CMuvreccEP3I1_BC',
              'transport_type': 'beacon'
            });
            console.log('NANOFIX 咨询报价转化已发送: AW-17953055869/awf2CMuvreccEP3I1_BC');
          } else {
            console.warn('window.gtag 未初始化，未能发送咨询报价转化');
          }
        }
      } catch (error) {
        console.warn('NANOFIX quote conversion tracking skipped', error);
      }
      const msgZH = '提交成功。NANOFIX 团队会尽快查看，并通过 WhatsApp 联系您安排免费检测与报价。';
      const msgEN = 'Thank you. Your repair request has been received. Our NANOFIX team will review it shortly and contact you about the free inspection and quote.';
      alert(document.documentElement.lang.toLowerCase().startsWith('zh') ? msgZH : msgEN);
      form.reset();
      if (turnstileEnabled && window.turnstile && typeof window.turnstile.reset === 'function') {
        const container = form.querySelector('[data-nanofix-turnstile-container="true"]');
        const widgetId = container && container.getAttribute('data-turnstile-widget-id');
        if (widgetId) window.turnstile.reset(widgetId);
      }
    } catch (error) {
      const requiresTurnstile = error && error.message === 'NANOFIX_TURNSTILE_REQUIRED';
      const turnstileZH = '请先完成人机验证，然后再次提交。';
      const turnstileEN = 'Please complete the verification, then submit again.';
      alert(requiresTurnstile
        ? (document.documentElement.lang.toLowerCase().startsWith('zh') ? turnstileZH : turnstileEN)
        : (document.documentElement.lang.toLowerCase().startsWith('zh') ? '提交暂时失败，请通过 WhatsApp 联系我们。' : 'Submission failed. Please contact us by WhatsApp.'));
    } finally {
      if (submitBtn) {
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
        submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
      }
    }
  }, true);
})();
`;
}

function bodyForLocale(locale: LegacyLocale) {
  if (locale === "zh") return legacyBodyZhHtml || legacyBodyHtml;
  return legacyBodyEnHtml || legacyBodyHtml;
}

function forceHomeLinksToRoot(html: string, routePath: string, homeHref: string) {
  const cleanRoute = routePath.replace(/\/$/, "") || "/";
  const cleanHome = homeHref.replace(/\/$/, "") || "/";
  if (cleanRoute === "/" || cleanRoute === cleanHome) return html;
  return html.replace(/href=["']#home["']/g, `href="${homeHref}" data-home-root-link="true"`);
}

export function LegacyWebsitePage({
  routePath = "/",
  locale = "en",
  homeHref = "/"
}: {
  routePath?: string;
  locale?: LegacyLocale;
  homeHref?: string;
}) {
  const route = getRouteDefinition(routePath);
  const schemas = [...legacySchemas, ...buildStructuredData(route, locale)];
  const memberPortalUrl = process.env.NEXT_PUBLIC_MEMBER_PORTAL_URL || "https://www.nanofixsg.com/member-sign-up-login";
  const cmsContract = getCmsPageContract(route.path || "/");
  const cmsRuntimeScript = `
(function(){
  const routePath = ${JSON.stringify(route.path || "/")};
  const locale = ${JSON.stringify(locale)};
  const selectorByKey = ${JSON.stringify(Object.fromEntries(cmsContract.blocks.map((block) => [block.key, block.selector])))};
  function applyBlock(block) {
    const selector = selectorByKey[block.block_key];
    if (!selector) return;
    const value = block.content_json || {};
    document.querySelectorAll(selector).forEach(function(el){
      try {
        if (typeof value.html === 'string') el.innerHTML = value.html;
        else if (typeof value.text === 'string') el.textContent = value.text;
        if (typeof value.href === 'string') el.setAttribute('href', value.href);
        const imageTarget = el.tagName === 'IMG' ? el : (el.querySelector('img') || el);
        if (value.src) imageTarget.setAttribute('src', String(value.src));
        if (value.alt) imageTarget.setAttribute('alt', String(value.alt));
        if (value.backgroundImage) imageTarget.style.backgroundImage = 'url(' + String(value.backgroundImage) + ')';
      } catch (error) { console.warn('NANOFIX CMS override skipped', block.block_key, error); }
    });
  }
  fetch('/api/cms/blocks?route_path=' + encodeURIComponent(routePath) + '&locale=' + encodeURIComponent(locale), { cache: 'no-store' })
    .then(function(response){ return response.ok ? response.json() : null; })
    .then(function(result){ if (result && Array.isArray(result.blocks)) result.blocks.forEach(applyBlock); })
    .catch(function(){});
})();
`;
  const html = forceHomeLinksToRoot(
    renderLegacyRouteBody(bodyForLocale(locale), route.path || "/", route.hash),
    route.path || "/",
    homeHref
  );

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: legacyInlineCss }} />
      {schemas.map((schema, index) => (
        <script
          id={`nanofix-schema-${index}`}
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <main
        className="nanofix-route-safe"
        data-cms-route={cmsContract.routePath}
        data-cms-route-hash={cmsContract.routeHash}
        data-cms-editable-blocks={cmsContract.blocks.map((block) => block.key).join(",")}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <Script
        id="nanofix-cms-published-overrides"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: cmsRuntimeScript }}
      />
      <Script
        id="nanofix-lead-api-bridge"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{ __html: createLeadApiBridge(memberPortalUrl, locale) }}
      />
      {legacyScripts.map((script, index) => (
        <Script
          id={`nanofix-legacy-script-${index}`}
          key={index}
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{ __html: script }}
        />
      ))}
    </>
  );
}
