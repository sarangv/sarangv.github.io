(function () {
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  root.dataset.theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.getElementById('theme').onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
  };

  const clock = () => {
    document.getElementById('time').textContent = new Date().toLocaleTimeString('en-US',
      { timeZone: 'America/Los_Angeles', hour: 'numeric', minute: '2-digit' });
  };
  clock(); setInterval(clock, 15000);

  const zoom = document.getElementById('zoom');
  for (const b of document.querySelectorAll('.gallery button')) b.onclick = () => {
    const img = b.firstElementChild;
    zoom.firstElementChild.src = img.src;
    zoom.firstElementChild.alt = img.alt;
    zoom.showModal();
  };
  zoom.onclick = () => zoom.close();

  // Clues go from hardest to easiest
  const films = [
    { name: 'Eega', clues: ['Released in 2012', 'Directed by S.S. Rajamouli', 'The hero spends most of it as a housefly'] },
    { name: 'Athadu', clues: ['Released in 2005', 'Directed by Trivikram Srinivas', 'Mahesh Babu plays a hired shooter hiding under another name'] },
    { name: 'Magadheera', clues: ['Released in 2009', 'A story of rebirth', 'Ram Charan and Kajal Aggarwal'] },
    { name: 'Jersey', clues: ['Released in 2019', 'A sports drama', 'Nani returns to cricket in his thirties'] },
    { name: 'Pokiri', clues: ['Released in 2006', 'Directed by Puri Jagannadh', 'Mahesh Babu as a gangster with a secret'] },
    { name: 'Bommarillu', clues: ['Released in 2006', 'A family comedy drama', 'Siddharth, Genelia and a very involved father'] },
  ];
  const $ = (id) => document.getElementById(id);
  let round = 0, shown = 1, points = 0, done = false;

  function addClue() {
    const li = document.createElement('li');
    li.textContent = films[round].clues[shown - 1];
    $('clues').appendChild(li);
  }
  function start() {
    shown = 1; done = false;
    $('clues').textContent = ''; $('choices').textContent = ''; $('result').textContent = '';
    $('score').textContent = `Film ${round + 1} of ${films.length} · ${points} points`;
    $('hint').disabled = false;
    addClue();
    const others = films.filter((_, i) => i !== round).sort(() => Math.random() - 0.5).slice(0, 3);
    for (const f of [films[round], ...others].sort(() => Math.random() - 0.5)) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = f.name;
      b.onclick = () => guess(b, f);
      $('choices').appendChild(b);
    }
  }
  function guess(button, film) {
    if (done) return;
    done = true; $('hint').disabled = true;
    const right = film === films[round];
    button.className = right ? 'right' : 'wrong';
    if (right) points += 4 - shown;
    $('result').textContent = right ? `Yes! +${4 - shown}` : `Not quite. It was ${films[round].name}.`;
    $('score').textContent = `Film ${round + 1} of ${films.length} · ${points} points`;
  }
  $('hint').onclick = () => { if (shown < 3 && !done) { shown++; addClue(); $('hint').disabled = shown === 3; } };
  $('next').onclick = () => { round = (round + 1) % films.length; if (round === 0) points = 0; start(); };
  start();
})();
