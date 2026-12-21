/* ── RCSC Button Spin & Bottom-Up Wipe Effect ───────────────────────────────
   Replicates the BDEO 2027 button effect:
     1. Bottom-up color wipe via ::before (styled in theme.css)
     2. Staggered vertical letter squash/flip wave on hover (50ms per char)
   Preserves nested icons/SVGs (only wraps text nodes).
   Opt out on any element with data-no-spin.
   ────────────────────────────────────────────────────────────────────────── */
(function () {
  if (window.__rcscBtnSpinInit) return;
  window.__rcscBtnSpinInit = true;

  const SELECTOR = [
    'button',
    'a.learn-more-button',
    'a.btn-primary',
    'a.btn-secondary',
    'a.btn-danger',
    'a[class*="px-"][class*="bg-blue-"]',
    'a[class*="px-"][class*="bg-indigo-"]',
    'a[class*="px-"][class*="bg-emerald-"]',
    'a[class*="px-"][class*="bg-slate-9"]',
    'a[class*="px-"][class*="bg-gray-9"]',
    'a[class*="px-"][class*="bg-zinc-9"]',
    'a[class*="px-"][class*="bg-black"]',
    'a[class*="px-"][class*="bg-white"][class*="rounded"]',
    'a[class*="px-"][class*="border-"][class*="rounded"]'
  ].join(',');

  function isExcluded(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.hasAttribute('data-no-spin')) return true;
    if (el.id === 'rcsc-theme-fab') return true;
    if (el.closest('#rcsc-nav, footer, .photo-thumb, .cropper-container, #lightbox')) return true;
    if (el.classList.contains('del-btn') || el.classList.contains('sidebar-link') || el.classList.contains('tab-pill') || el.classList.contains('tab-btn')) return true;
    if (el.disabled) return true;

    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (!text) return true;
    // Skip tiny symbol-only buttons like ×, +, −, arrows, etc.
    if (!/[a-zA-Z0-9]/.test(text)) return true;
    // Skip single-character icon buttons or overly long card-like anchor blocks
    if (text.length < 2 || text.length > 60) return true;
    if (el.tagName === 'A' && el.querySelector('h1, h2, h3, p, article')) return true;

    return false;
  }

  function wrapTextNodes(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        if (
          node.parentElement &&
          (node.parentElement.classList.contains('rcsc-btn-letter') ||
            node.parentElement.classList.contains('rcsc-btn-text'))
        ) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const textNodes = [];
    let current;
    while ((current = walker.nextNode())) {
      textNodes.push(current);
    }

    textNodes.forEach(textNode => {
      const trimmed = textNode.nodeValue.replace(/\s+/g, ' ').trim();
      if (!trimmed) return;

      const wrapper = document.createElement('span');
      wrapper.className = 'rcsc-btn-text';
      for (let i = 0; i < trimmed.length; i++) {
        const ch = trimmed[i];
        const span = document.createElement('span');
        span.className = 'rcsc-btn-letter';
        span.textContent = ch === ' ' ? '\u00A0' : ch;
        wrapper.appendChild(span);
      }
      textNode.parentNode.replaceChild(wrapper, textNode);
    });
  }

  function enhance(el) {
    if (el.dataset.rcscSpinReady === '1') return;
    if (isExcluded(el)) return;

    el.dataset.rcscSpinReady = '1';
    el.classList.add('rcsc-btn-spin');

    const computed = window.getComputedStyle(el);
    if (computed.position === 'static') {
      el.classList.add('rcsc-btn-rel');
    }

    el.addEventListener('mouseenter', function () {
      if (el.classList.contains('rcsc-btn-animating')) return;

      wrapTextNodes(el);
      const letters = el.querySelectorAll('.rcsc-btn-letter');
      if (!letters.length) return;

      el.classList.add('rcsc-btn-animating');
      letters.forEach(letter => letter.classList.remove('is-spinning'));

      letters.forEach((letter, idx) => {
        setTimeout(() => {
          letter.classList.add('is-spinning');
        }, idx * 50);
      });

      const totalMs = (letters.length + 1) * 50 + 500;
      setTimeout(() => {
        letters.forEach(letter => letter.classList.remove('is-spinning'));
        el.classList.remove('rcsc-btn-animating');
      }, totalMs);
    });
  }

  function scan(root) {
    const scope = root && root.querySelectorAll ? root : document;
    if (root && root.nodeType === 1 && root.matches && root.matches(SELECTOR)) {
      enhance(root);
    }
    scope.querySelectorAll(SELECTOR).forEach(enhance);
  }

  function init() {
    scan(document);

    if (window.MutationObserver && document.body) {
      let pending = false;
      const observer = new MutationObserver(() => {
        if (pending) return;
        pending = true;
        requestAnimationFrame(() => {
          pending = false;
          scan(document);
        });
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
