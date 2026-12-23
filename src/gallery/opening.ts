// Works and Venezuela Impressions opt in to view transitions (styles/opening.css),
// but only with each other. Elsewhere Chrome would log an error on every visit.
window.addEventListener('pageswap', (e) => {
  const to = e.activation?.entry.url;
  if (to && !/\/gallery(\/venezuela-impressions)?\/?$/.test(new URL(to).pathname)) e.viewTransition?.skipTransition();
});
