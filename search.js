// A tiny TF-IDF search over the cards on this page. Runs entirely in the browser.
(function () {
  const items = [...document.querySelectorAll('.item')];
  const words = (s) => s.toLowerCase().match(/[a-z0-9]+/g) || [];
  const docs = items.map((el) => {
    const tf = new Map();
    for (const w of words(el.textContent + ' ' + el.dataset.tags)) tf.set(w, (tf.get(w) || 0) + 1);
    return { el, tf, list: el.parentElement, order: [...el.parentElement.children].indexOf(el) };
  });
  const input = document.getElementById('q');
  const status = document.getElementById('status');

  // a query word matches any indexed word that starts with it
  function score(doc, terms) {
    let total = 0;
    for (const t of terms) {
      const count = (d) => [...d.tf].reduce((n, [w, c]) => (w.startsWith(t) ? n + c : n), 0);
      const tf = count(doc);
      if (tf) total += (1 + Math.log(tf)) * Math.log(1 + docs.length / docs.filter(count).length);
    }
    return total;
  }

  input.addEventListener('input', () => {
    const terms = words(input.value);
    const ranked = docs.map((d) => ({ d, s: terms.length ? score(d, terms) : 0 }))
      .sort((a, b) => b.s - a.s || a.d.order - b.d.order);
    let shown = 0;
    for (const { d, s } of ranked) {
      d.el.hidden = terms.length > 0 && s === 0;
      if (!d.el.hidden) shown++;
      d.list.appendChild(d.el);
    }
    for (const section of document.querySelectorAll('main section[id]'))
      section.hidden = !section.querySelector('.item:not([hidden])');
    status.textContent = !terms.length ? '' : shown
      ? `${shown} result${shown > 1 ? 's' : ''}, ranked by TF-IDF within each section`
      : 'No matches. Try "search", "agents" or "streaming".';
  });
})();
