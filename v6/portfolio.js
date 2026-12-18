// Kawalan portfolio. Setiap fungsi di bawah mengurus satu bahagian halaman.
(() => {
  const get = (id) => document.getElementById(id);
  const body = document.body;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const gallery = get('gallery');

  initMenu();
  initTheme();
  initClock();
  initGallery();
  initNavigation();
  initMotion();
  initProfileCard();
  initCampus();
  initContact();

  function initMenu() {
    // Satu menu untuk semua saiz skrin. CSS mengawal susun atur.
    const menu = get('menu');
    const navigation = get('navigation');
    function setMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      menu.textContent = open ? '×' : '☰';
      navigation.classList.toggle('open', open);
    }
    menu.hidden = false;

    menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
    document.addEventListener('click', (event) => {
      if (navigation.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && navigation.classList.contains('open')) {
        setMenu(false);
        menu.focus();
      }
    });
    document.querySelector('header').addEventListener('focusout', (event) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false);
    });
  }

  function initTheme() {
    const sceneButton = get('scene');

    // Hanya muat turun tema kedua apabila dipilih.
    function showScene(isNight) {
      const city = get('skyline');
      const source = isNight ? city.dataset.night : city.dataset.sunset;
      if (source && city.getAttribute('src') !== source) city.src = source;
      document.body.classList.toggle('night', isNight);
      sceneButton.textContent = isNight ? '☀ Sunset' : '☾ Night';
      sceneButton.setAttribute('aria-label', isNight ? 'Switch to sunset' : 'Switch to night');
    }

    // Jika pelayar menyekat storan, suis masih berfungsi untuk sesi ini.
    function switchScene() {
      const isNight = !document.body.classList.contains('night');
      showScene(isNight);

      try {
        localStorage.setItem('iman-theme', isNight ? 'night' : 'sunset');
      } catch {
        // Pilihan tidak dapat disimpan dalam pelayar ini.
      }
    }

    // index.html telah memilih gambar awal sebelum skrip defer dijalankan.
    showScene(body.classList.contains('night'));

    sceneButton.hidden = false;
    sceneButton.addEventListener('click', switchScene);
  }

  function initClock() {
    const clock = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kuala_Lumpur',
      hour: '2-digit',
      minute: '2-digit',
    });
    function localTime() {
      get('klTime').textContent = clock.format(new Date()) + ' MYT';
    }
    localTime();
    window.setInterval(localTime, 30000);
  }

  function initGallery() {
    function layout(list) {
      gallery.classList.toggle('compact', list);
      get('gridMode').setAttribute('aria-pressed', String(!list));
      get('listMode').setAttribute('aria-pressed', String(list));
    }
    get('gridMode').addEventListener('click', () => layout(false));
    get('listMode').addEventListener('click', () => layout(true));
  }

  function initNavigation() {
    const projects = {
      'quick-demo': 'Mobile Book Cafe',
      'delivery-demo': 'eBook delivery',
      'rights-demo': 'eBook License Checker',
      finder: 'Book Finder',
    };
    const keys = Object.keys(projects);
    // Simpan state troli, buku dan semakan lesen apabila bertukar demo.
    function display(id, navigate = true) {
      const current = id === 'inbox' ? 'delivery-demo' : id;
      const position = keys.indexOf(current);
      const open = position >= 0;
      for (const key of keys) get(key).classList.toggle('currentDemo', key === current);
      body.classList.toggle('demoOpen', open);
      if (open) {
        get('activeDemo').textContent = projects[current];
        const next = keys[(position + 1) % keys.length];
        get('nextDemo').href = '#' + next;
        get('nextDemo').textContent = 'Next · ' + projects[next] + ' →';
      }
      if (!navigate) return;
      if (open && id !== 'inbox') {
        get('activeDemo').focus({ preventScroll: true });
        window.scrollTo({ top: 0, behavior: 'instant' });
      } else {
        const target = get(id) || get('top');
        target.focus({ preventScroll: true });
        target.scrollIntoView({
          block: 'start',
          behavior: reduced.matches || body.classList.contains('motionOff') ? 'instant' : 'smooth',
        });
      }
    }
    body.classList.add('galleryReady');
    const initial = window.location.hash.slice(1);
    display(initial, Boolean(initial));
    document.addEventListener('click', (event) => {
      if (
        event.defaultPrevented ||
        event.button ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.shiftKey
      )
        return;
      const link = event.target.closest('a[href^="#"]');
      if (!link) return;
      const hash = link.getAttribute('href');
      const id = hash.slice(1);
      if (!get(id)) return;
      event.preventDefault();
      if (window.location.hash !== hash && window.location.href !== 'about:srcdoc') {
        try {
          window.history.pushState(null, '', hash);
        } catch {
          window.location.hash = hash;
        }
      }
      display(id);
    });
    window.addEventListener('popstate', () => display(window.location.hash.slice(1) || 'top'));
  }

  function initMotion() {
    // Kilauan air dan bintang menggunakan CSS, tanpa gelung animasi JS.
    const pieces = Array.from(gallery.children);
    const motion = get('motion');
    function pause(paused) {
      body.classList.toggle('motionOff', paused);
      motion.setAttribute('aria-pressed', String(paused));
      motion.title = paused ? 'Play animation' : 'Pause animation';
      motion.setAttribute('aria-label', motion.title);
      motion.textContent = paused ? '▶' : 'Ⅱ';
    }
    motion.hidden = false;
    try {
      pause(localStorage.getItem('iman-motion') === 'off');
    } catch {
      pause(false);
    }
    motion.addEventListener('click', () => {
      const stopped = !body.classList.contains('motionOff');
      pause(stopped);
      try {
        localStorage.setItem('iman-motion', stopped ? 'off' : 'on');
      } catch {}
    });
    const piecesOfLight = reduced.matches ? 0 : window.innerWidth < 760 ? 7 : 15;
    for (let i = 0; i < piecesOfLight; i++) {
      const beam = document.createElement('span');
      beam.style.cssText =
        'left:' +
        (7 + ((i * 37) % 82)) +
        '%;top:' +
        (5 + ((i * 19) % 70)) +
        '%;width:' +
        (1 + ((i * 3) % 5)) +
        '%;animation-delay:-' +
        (i * 0.43).toFixed(2) +
        's';
      get('ripples').append(beam);
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const part = entry.target;
          if (part.classList.contains('piece')) {
            if (entry.isIntersecting) {
              part.classList.add('revealed');
              observer.unobserve(part);
            }
          } else part.classList.toggle('asleep', !entry.isIntersecting);
        }
      });
      for (const item of [gallery, get('skyline').parentElement, ...pieces]) observer.observe(item);
    }
    // Paparkan kesan masuk sekali. Jeda animasi di luar skrin.
    if ('IntersectionObserver' in window && !reduced.matches) {
      const appear = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const el = entry.target;
          if (el.classList.contains('hero')) {
            el.classList.toggle('asleep', !entry.isIntersecting);
          } else if (entry.isIntersecting) {
            if (!body.classList.contains('motionOff')) el.classList.add('enter');
            appear.unobserve(el);
          }
        }
      });
      document
        .querySelectorAll(
          '.hero,.highlights a,.sectionIntro,.courseGrid,.story,.pass,.timeline li,.education,.toolList div,.hello'
        )
        .forEach((el) => appear.observe(el));
    }
  }

  function initProfileCard() {
    const card = get('profileCard');
    card.addEventListener('click', () => {
      const open = card.getAttribute('aria-pressed') !== 'true';
      card.setAttribute('aria-pressed', String(open));
      card.setAttribute('aria-describedby', open ? 'passBack' : 'passFront');
      get('passFront').setAttribute('aria-hidden', String(open));
      get('passBack').setAttribute('aria-hidden', String(!open));
    });

    // Ikut tetikus hanya apabila ia berada di atas kad.
    if (!reduced.matches && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      let frame = 0,
        x,
        y;
      card.addEventListener('pointermove', (event) => {
        if (
          body.classList.contains('motionOff') ||
          reduced.matches ||
          card.getAttribute('aria-pressed') === 'true'
        )
          return;
        x = event.clientX;
        y = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const r = card.getBoundingClientRect();
          if (!r.width || !r.height) return;
          card.style.setProperty('--yaw', ((x - r.left) / r.width - 0.5) * 12 + 'deg');
          card.style.setProperty('--pitch', (0.5 - (y - r.top) / r.height) * 10 + 'deg');
        });
      });
      card.addEventListener('pointerleave', () => {
        cancelAnimationFrame(frame);
        frame = 0;
        card.style.removeProperty('--yaw');
        card.style.removeProperty('--pitch');
      });
    }
  }

  function initCampus() {
    // Baca pautan panel daripada HTML supaya urutan butang boleh berubah.
    const choices = Array.from(get('campus').querySelectorAll('button[aria-controls]'));
    const panels = choices.map((button) => get(button.getAttribute('aria-controls')));
    function selectProject(index) {
      choices.forEach((btn, i) => btn.setAttribute('aria-pressed', String(index === i)));
      panels.forEach((panel, i) => {
        panel.hidden = index !== i;
      });
    }
    choices.forEach((btn, i) => {
      btn.addEventListener('click', () => selectProject(i));
      btn.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const index = (i + step + choices.length) % choices.length;
        choices[index].focus();
        selectProject(index);
      });
    });
    selectProject(0);
  }

  function initContact() {
    const printButton = get('print');
    printButton.hidden = false;
    printButton.addEventListener('click', () => window.print());
    const copy = get('copyMail');
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      const email = get('emailLink');
      try {
        await navigator.clipboard.writeText(email.textContent.trim());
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
  }
})();
