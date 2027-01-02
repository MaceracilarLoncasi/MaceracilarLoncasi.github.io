(() => {
  const link = document.querySelector('.portal-panel--guide');
  if (!link) return;
  const root = document.documentElement;
  let leaving = false;
  let navigationTimer = 0;

  const reset = () => {
    if (navigationTimer) window.clearTimeout(navigationTimer);
    navigationTimer = 0;
    leaving = false;
    root.classList.remove('portal-leaving');
  };

  link.addEventListener('click', event => {
    // Normal link behavior stays intact for new tabs, context menus and reduced motion.
    if (event.defaultPrevented || event.button !== 0 ||
        event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    event.preventDefault();
    if (leaving) return;
    leaving = true;
    root.classList.add('portal-leaving');
    navigationTimer = window.setTimeout(() => {
      window.location.assign(link.href);
    }, 180);
  });

  // Browser back/forward cache must not leave the landing page faded out.
  window.addEventListener('pageshow', reset);
})();
