/**
 * V33: modest, one-time entrances. No scroll hijacking or animation dependency.
 * Mark stable DOM elements with data-scroll-reveal="rise" (or "fade").
 * Content is visible in server HTML and without JS. Only off-screen elements
 * are prepared, and keyboard/pointer access immediately reveals their content.
 */
type RevealRecord = {
  element: HTMLElement;
  state: 'waiting' | 'running' | 'done';
  originalOpacity: string;
  opacityPriority: string;
  originalState: string | null;
  targetOpacity: string;
  canTranslate: boolean;
  animation: Animation | null;
};

const SELECTOR = '[data-scroll-reveal]';
const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

export function installScrollMotion(root: HTMLElement): () => void {
  if (
    typeof window === 'undefined' ||
    !('IntersectionObserver' in window) ||
    typeof Element.prototype.animate !== 'function'
  ) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 760px)');
  const records = new Map<HTMLElement, RevealRecord>();
  let disposed = false;
  let observer: IntersectionObserver | null = null;

  const restoreOpacity = (record: RevealRecord) => {
    if (record.originalOpacity) {
      record.element.style.setProperty('opacity', record.originalOpacity, record.opacityPriority);
    } else {
      record.element.style.removeProperty('opacity');
    }
  };

  const finish = (record: RevealRecord) => {
    if (record.animation) {
      record.animation.onfinish = null;
      record.animation.oncancel = null;
      record.animation.cancel();
      record.animation = null;
    }
    restoreOpacity(record);
    record.state = 'done';
    record.element.setAttribute('data-scroll-state', 'done');
    observer?.unobserve(record.element);
  };

  const play = (record: RevealRecord) => {
    if (disposed || record.state !== 'waiting') return;
    const element = record.element;
    // Fast anchor jumps and focused controls must never be held behind a fade.
    if (
      reduced.matches || document.hidden ||
      element.contains(document.activeElement) ||
      element.getBoundingClientRect().bottom <= 0
    ) { finish(record); return; }

    const delayValue = Number(element.dataset.scrollDelay ?? 0);
    const delay = Number.isFinite(delayValue) ? Math.min(180, Math.max(0, delayValue)) : 0;
    const distance = compact.matches ? 8 : 14;
    const first: Keyframe = { opacity: 0 };
    const last: Keyframe = { opacity: record.targetOpacity };
    if (element.dataset.scrollReveal !== 'fade' && record.canTranslate) {
      // Individual translate composes with existing transform/hover/orbit styles.
      first.translate = `0 ${distance}px`;
      last.translate = '0 0px';
    }

    try {
      record.animation = element.animate([first, last], {
        duration: compact.matches ? 420 : 540,
        delay: compact.matches ? delay * 0.65 : delay,
        easing: EASING,
        fill: 'both',
      });
      record.state = 'running';
      element.setAttribute('data-scroll-state', 'running');
      // The animation owns opacity now; the underlying stylesheet stays intact.
      restoreOpacity(record);
      record.animation.onfinish = () => finish(record);
      record.animation.oncancel = () => finish(record);
      observer?.unobserve(element);
    } catch {
      // Unsupported animation features must not hide content.
      finish(record);
    }
  };

  try {
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const record = records.get(entry.target as HTMLElement);
        if (record) play(record);
      }
    }, { root: null, rootMargin: '0px 0px -24px 0px', threshold: 0 });
  } catch { return () => {}; }

  const register = (element: HTMLElement, initial: boolean) => {
    if (records.has(element) || !root.contains(element)) return;
    const computed = window.getComputedStyle(element);
    const record: RevealRecord = {
      element,
      state: 'waiting',
      originalOpacity: element.style.getPropertyValue('opacity'),
      opacityPriority: element.style.getPropertyPriority('opacity'),
      originalState: element.getAttribute('data-scroll-state'),
      targetOpacity: computed.opacity || '1',
      canTranslate: !computed.translate || computed.translate === 'none',
      animation: null,
    };
    records.set(element, record);
    const rect = element.getBoundingClientRect();
    if (
      reduced.matches || element.contains(document.activeElement) ||
      rect.bottom <= 0 || rect.height === 0 ||
      (initial && rect.top < window.innerHeight)
    ) { finish(record); return; }

    element.style.setProperty('opacity', '0');
    element.setAttribute('data-scroll-state', 'waiting');
    observer?.observe(element);
    // Content inserted by a tab change is animated without waiting for a scroll.
    if (!initial && rect.top < window.innerHeight - 24) play(record);
  };

  const collect = (parent: Element, initial: boolean) => {
    if (parent instanceof HTMLElement && parent.matches(SELECTOR)) register(parent, initial);
    parent.querySelectorAll<HTMLElement>(SELECTOR).forEach(element => register(element, initial));
  };

  const revealFocused = (event: Event) => {
    let element = event.target instanceof Element ? event.target : null;
    while (element && root.contains(element)) {
      const record = records.get(element as HTMLElement);
      if (record && record.state !== 'done') finish(record);
      if (element === root) break;
      element = element.parentElement;
    }
  };
  const revealAll = () => records.forEach(finish);
  const onPreference = () => { if (reduced.matches) revealAll(); };
  const onVisibility = () => {
    if (document.hidden) records.forEach(record => { if (record.state === 'running') finish(record); });
  };

  // Existing content and later media/tab content use the same entrance rules.
  collect(root, true);
  const mutations = new MutationObserver(changes => {
    for (const change of changes) {
      change.addedNodes.forEach(node => { if (node instanceof Element) collect(node, false); });
    }
    // Do not retain detached tab panels and their animation objects.
    for (const [element, record] of records) {
      if (root.contains(element)) continue;
      finish(record);
      records.delete(element);
    }
  });
  mutations.observe(root, { childList: true, subtree: true });
  root.addEventListener('focusin', revealFocused, true);
  root.addEventListener('pointerdown', revealFocused, true);
  reduced.addEventListener('change', onPreference);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('beforeprint', revealAll);

  return () => {
    disposed = true;
    mutations.disconnect();
    observer?.disconnect();
    root.removeEventListener('focusin', revealFocused, true);
    root.removeEventListener('pointerdown', revealFocused, true);
    reduced.removeEventListener('change', onPreference);
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('beforeprint', revealAll);
    records.forEach(record => {
      finish(record);
      if (record.originalState === null) record.element.removeAttribute('data-scroll-state');
      else record.element.setAttribute('data-scroll-state', record.originalState);
    });
    records.clear();
  };
}
