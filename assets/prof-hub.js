(() => {
  const nav = document.querySelector('[data-project-tabs]');
  if (!nav) return;
  const tabs = [...nav.querySelectorAll('[data-tab]')];
  const panels = tabs.map(tab => document.getElementById(tab.dataset.tab));
  if (!tabs.length || panels.some(panel => !panel)) return;

  nav.setAttribute('role', 'tablist');
  tabs.forEach((tab, index) => {
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panels[index].id);
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', tab.id);
    panels[index].tabIndex = 0;
  });

  const selectedFromHash = () =>
    Math.max(0, panels.findIndex(panel => '#' + panel.id === location.hash));

  function show(index, { focus = false, write = false } = {}) {
    tabs.forEach((tab, tabIndex) => {
      const active = index === tabIndex;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[tabIndex].hidden = !active;
    });
    if (write && location.hash !== '#' + panels[index].id) {
      history.pushState(null, '', '#' + panels[index].id);
    }
    if (focus) tabs[index].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      show(index, { write: true });
    });
    tab.addEventListener('keydown', event => {
      const key = event.key;
      const next = {
        ArrowRight: (index + 1) % tabs.length,
        ArrowLeft: (index - 1 + tabs.length) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
        ' ': index,
      }[key];
      if (!Number.isInteger(next)) return;
      event.preventDefault();
      show(next, { focus: true, write: true });
    });
  });
  window.addEventListener('hashchange', () => show(selectedFromHash()));
  show(selectedFromHash());
})();
