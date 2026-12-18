// Pergerakan dan navigasi portfolio sahaja. Logik setiap demo kekal dalam script.js.
(() => {
  const get = id => document.getElementById(id);
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const projects = {
    'quick-demo': 'Mobile Book Cafe',
    'delivery-demo': 'eBook delivery',
    'rights-demo': 'eBook License Checker',
    finder: 'Book Finder'
  };
  const keys = Object.keys(projects);
  const gallery = get('gallery');
  const pieces = Array.from(gallery.children);
  const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kuala_Lumpur',hour:'2-digit',minute:'2-digit'});
  function localTime() {
    get('klTime').textContent = clock.format(new Date()) + ' MYT';
  }
  localTime();
  window.setInterval(localTime, 30000);
  function layout(list) {
    gallery.classList.toggle('compact', list);
    get('gridMode').setAttribute('aria-pressed', String(!list));
    get('listMode').setAttribute('aria-pressed', String(list));
  }
  get('gridMode').addEventListener('click', () => layout(false));
  get('listMode').addEventListener('click', () => layout(true));

  // Simpan state troli, buku dan semakan lesen apabila bertukar demo.
  function display(id, navigate = true) {
    const current = id === 'inbox' ? 'delivery-demo' : id;
    const position = keys.indexOf(current);
    const open = position >= 0;
    for (const key of keys) get(key).classList.toggle('currentDemo',key === current);
    body.classList.toggle('demoOpen',open);
    if (open) {
      get('activeDemo').textContent = projects[current];
      const next = keys[(position + 1) % keys.length];
      get('nextDemo').href = '#' + next;
      get('nextDemo').textContent = 'Next · ' + projects[next] + ' →';
    }
    if (!navigate) return;
    if (open && id !== 'inbox') {
      get('activeDemo').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    } else {
      const target = get(id) || get('top');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start',behavior:reduced.matches || body.classList.contains('motionOff') ? 'instant' : 'smooth'});
    }
  }
  body.classList.add('galleryReady');
  const initial = window.location.hash.slice(1);
  display(initial, Boolean(initial));
  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    const id = hash.slice(1);
    if (!get(id)) return;
    event.preventDefault();
    if (window.location.hash !== hash && window.location.href !== 'about:srcdoc') {
      try {window.history.pushState(null,'',hash)} catch {window.location.hash = hash}
    }
    display(id);
  });
  window.addEventListener('popstate', () => display(window.location.hash.slice(1) || 'top'));

  // Kilauan air dan bintang menggunakan CSS, tanpa gelung animasi JS.
  const motion = get('motion');
  function pause(paused) {
    body.classList.toggle('motionOff',paused);
    motion.setAttribute('aria-pressed',String(paused));
    motion.title = paused ? 'Play animation' : 'Pause animation';
    motion.setAttribute('aria-label',motion.title);
    motion.textContent = paused ? '▶' : 'Ⅱ';
  }
  motion.hidden = false;
  try { pause(localStorage.getItem('iman-motion')==='off') } catch {pause(false)}
  motion.addEventListener('click', () => {
    const stopped = !body.classList.contains('motionOff');
    pause(stopped);
    try {localStorage.setItem('iman-motion',stopped ? 'off' : 'on')} catch {}
  });
  const piecesOfLight = reduced.matches ? 0 : window.innerWidth < 760 ? 7 : 15;
  for (let i = 0; i < piecesOfLight; i++) {
    const beam = document.createElement('span');
    beam.style.cssText = 'left:' + (7 + i*37%82) + '%;top:' + (5+i*19%70) + '%;width:' +
      (1+i*3%5) + '%;animation-delay:-' + (i*0.43).toFixed(2) + 's';
    get('ripples').append(beam);
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const part = entry.target;
        if (part.classList.contains('piece')) {
          if (entry.isIntersecting) {
            part.classList.add('revealed');
            observer.unobserve(part);
          }
        } else part.classList.toggle('asleep',!entry.isIntersecting);
      }
    });
    for (const item of [gallery,get('skyline').parentElement,...pieces]) observer.observe(item);
  }
  const copy = get('copyMail');
  copy.hidden = false;
  copy.addEventListener('click',async () => {
    const email = get('emailLink');
    try {
      await navigator.clipboard.writeText(email.textContent);
      get('copyStatus').textContent = 'Copied ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(email);
      const selected = window.getSelection();
      selected.removeAllRanges();
      selected.addRange(range);
      get('copyStatus').textContent = 'Email selected. Copy it from the menu.';
    }
  });
})();
