export function setupNavigation(button, nav, mobile, header) {
  function setOpen(open) {
    button.setAttribute('aria-expanded', String(open));
    nav.hidden = mobile.matches && !open;
  }

  function syncLayout() {
    button.hidden = !mobile.matches;
    setOpen(false);
  }

  button.addEventListener('click', () => {
    setOpen(button.getAttribute('aria-expanded') !== 'true');
  });

  header.addEventListener('keydown', (event) => {
    if (
      event.key === 'Escape' &&
      button.getAttribute('aria-expanded') === 'true'
    ) {
      setOpen(false);
      button.focus();
    }
  });

  nav.addEventListener('click', (event) => {
    if (mobile.matches && event.target.closest('a')) {
      setOpen(false);
    }
  });

  mobile.addEventListener('change', syncLayout);
  header.classList.add('is-enhanced');
  syncLayout();
}

if (typeof document !== 'undefined') {
  setupNavigation(
    document.querySelector('.menu-toggle'),
    document.querySelector('#primary-nav'),
    window.matchMedia('(max-width: 43rem)'),
    document.querySelector('.header-inner'),
  );
}
