// Logik demo sahaja. Data buku, kajian kes dan contoh lesen ada dalam data.js.
(() => {
  const { tiers, titles, featured, studies, uses, samples, verdicts } = demoData;
  const byId = (id) => document.getElementById(id);

  // Rujuk ID yang kekal walaupun rekod dalam data.js disusun semula.
  const booksById = new Map(titles.map((book) => [book.id, book]));

  // Sokong pelayar WebView lama yang hanya menyediakan append().
  if (typeof Element !== 'undefined' && !Element.prototype.replaceChildren) {
    Element.prototype.replaceChildren = function (...nodes) {
      this.textContent = '';
      this.append(...nodes);
    };
  }
  initDelivery();
  initBookFinder();
  initCaseStudies();

  function initDelivery() {
    // Simulasi sahaja. Tiada API pembayaran atau e-mel digunakan.
    // Dalam sistem sebenar, log mesti kekal di pelayan selepas halaman ditutup.
    const demoOrder = { id: 'PB-1024', sku: 'EBOOK-QO', paid: false };
    const deliveryLog = new Set();
    const deliveryKey = `${demoOrder.id}/${demoOrder.sku}`;

    const pay = byId('payOrder');
    const scan = byId('scanOrder');
    const reset = byId('resetOrder');
    const note = byId('deliveryStatus');
    const empty = byId('emptyMail');
    const hint = byId('inboxHint');
    const message = byId('message');
    const jumpInbox = byId('jumpInbox');
    const count = byId('mailCount');
    const attachment = byId('samplePDF');
    const files = new Map([[demoOrder.sku, attachment.href]]);
    byId('inboxArt').src = byId('deliveryArt').src;
    const steps = [byId('stepPay'), byId('stepFile'), byId('stepMail')];
    const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)');
    let busy = false;
    let timer;

    // Langkah pada skrin hanya berubah selepas semakan masing-masing.
    function updateSteps(completed) {
      steps.forEach((step, index) => step.classList.toggle('done', index < completed));
    }

    function afterStep(next) {
      if (motionOff.matches) next();
      else timer = window.setTimeout(next, 650);
    }

    function scanDelivery() {
      if (busy) return;
      if (!demoOrder.paid) {
        note.textContent = 'Blocked. Payment is still pending. No email created.';
        return;
      }
      if (deliveryLog.has(deliveryKey)) {
        note.textContent = `Duplicate blocked. The log already contains ${demoOrder.id} / ${demoOrder.sku}. Still one email.`;
        return;
      }
      busy = true;
      pay.disabled = true;
      scan.disabled = true;
      pay.textContent = 'Payment confirmed ✓';
      updateSteps(1);
      note.textContent = `Payment confirmed. Looking up SKU ${demoOrder.sku}…`;
      hint.textContent = 'Matching your book…';
      afterStep(matchFile);
    }

    function matchFile() {
      const pdf = files.get(demoOrder.sku);
      if (!pdf) {
        busy = false;
        scan.disabled = false;
        scan.textContent = 'Retry scan';
        note.textContent = 'No matching PDF. Delivery paused.';
        hint.textContent = 'Waiting for the right file.';
        return;
      }
      updateSteps(2);
      note.textContent = 'Quiet-Orbit.pdf matched. Preparing the email…';
      hint.textContent = 'Attaching the PDF…';
      afterStep(() => deliver(pdf));
    }

    function deliver(pdf) {
      deliveryLog.add(deliveryKey);
      attachment.href = pdf;
      count.textContent = '1 message';
      empty.hidden = true;
      message.hidden = false;
      jumpInbox.hidden = false;
      updateSteps(3);
      note.textContent = 'Delivered to the demo inbox. Scan again to test the duplicate check.';
      busy = false;
      scan.disabled = false;
      scan.textContent = 'Scan same order again';
    }

    // Reset juga membatalkan pemasa supaya mesej lama tidak muncul semula.
    function resetDelivery() {
      window.clearTimeout(timer);
      deliveryLog.clear();
      demoOrder.paid = false;
      busy = false;
      updateSteps(0);
      empty.hidden = false;
      message.hidden = true;
      jumpInbox.hidden = true;
      count.textContent = '0 messages';
      hint.textContent = 'Your book will arrive here.';
      pay.disabled = false;
      scan.disabled = false;
      pay.textContent = 'Simulate payment →';
      scan.textContent = 'Scan unpaid order';
      note.textContent = 'Awaiting payment. Delivery is on hold.';
    }
    pay.addEventListener('click', () => {
      if (demoOrder.paid) return;
      demoOrder.paid = true;
      scanDelivery();
    });
    scan.addEventListener('click', scanDelivery);
    reset.addEventListener('click', resetDelivery);
    resetDelivery();
  }

  // Kongsi satu hasil carian antara teks cadangan dan butang Quick View.
  function findBook(genre, budget, mood) {
    const shelf = titles.filter((book) => book.genre === genre).sort((a, b) => a.price - b.price);
    const affordable = shelf.filter((book) => book.price <= budget);
    if (!affordable.length) {
      return {
        book: null,
        message: `No match within budget.\n${genre} starts at RM ${shelf[0].price}.`,
      };
    }
    const match = affordable.find((book) => book.mood === mood);
    const book = match || affordable[0];
    const reason = match
      ? `${genre} with a ${mood.toLowerCase()} feel, within your budget.`
      : `The ${mood.toLowerCase()} pick is over budget. Try this ${book.mood.toLowerCase()} ${genre.toLowerCase()} story instead.`;
    return {
      book,
      message: `${book.title} · RM ${book.price.toFixed(2)}\n${book.story}\n${reason}`,
    };
  }

  function initBookFinder() {
    const genreField = byId('genre');
    const budgetField = byId('budget');
    const moodField = byId('mood');
    const pickOutput = byId('pick');

    const viewPick = byId('viewPick');
    let recommended;

    function updatePick() {
      const result = budgetField.validity.valid
        ? findBook(genreField.value, budgetField.valueAsNumber, moodField.value)
        : { book: null, message: 'Enter a budget of RM 0 or more with up to two decimal places.' };
      recommended = result.book;
      pickOutput.textContent = result.message;
      viewPick.hidden = !recommended;
      if (recommended) viewPick.textContent = 'Quick View · ' + recommended.title;
    }
    for (const field of [genreField, budgetField, moodField]) {
      field.addEventListener('input', updatePick);
    }
    updatePick();
    viewPick.addEventListener('click', () => {
      if (recommended) showBook(recommended.id);
    });
  }

  function initCaseStudies() {
    const study = byId('study');
    const studyBody = byId('studyBody');

    function openStudy(key) {
      const project = studies[key];
      byId('studyTitle').textContent = project.title;
      byId('context').textContent = project.context;
      studyBody.replaceChildren();
      for (const [heading, copy] of project.sections) {
        const h = document.createElement('h3');
        const p = document.createElement('p');
        h.textContent = heading;
        p.textContent = copy;
        studyBody.append(h, p);
      }
      for (const [label, url] of project.links) {
        const link = document.createElement('a');
        link.href = url;
        link.className = 'button';
        link.textContent = label;
        if (url.startsWith('#')) link.addEventListener('click', () => study.close());
        if (key === 'delivery' || key === 'rights') {
          link.className += ' primary';
          studyBody.prepend(link);
        } else studyBody.append(link);
      }
      study.showModal();
      study.scrollTop = 0;
    }
    for (const button of document.querySelectorAll('[data-case]')) {
      button.addEventListener('click', () => openStudy(button.dataset.case));
    }
  }

  // Kedai. Semua jumlah wang dikira dalam sen sebelum dipaparkan dalam RM.
  const basket = new Map();
  let recentBooks = [];
  let showingAll = false;
  let selectedBook = null;
  let units = 1;
  const shelfGrid = byId('books');
  const member = byId('member');
  const cartTier = byId('cartTier');
  const searchBox = byId('shopSearch');
  const genreFilter = byId('category');
  const sorting = byId('sorting');
  const bookDialog = byId('bookDialog');
  const cartDialog = byId('cartDialog');
  const rm = (sen) => 'RM ' + (sen / 100).toFixed(2);
  const rate = (item) => item.publisher.rates[tiers.indexOf(member.value)] || 0;
  const cost = (item) => Math.round(item.price * (100 - rate(item)));
  const quantity = (id) => basket.get(id) || 0;
  const left = (item) => item.stock - quantity(item.id);

  function totals() {
    let list = 0,
      payable = 0,
      copies = 0;
    for (const [id, n] of basket) {
      list += booksById.get(id).price * 100 * n;
      payable += cost(booksById.get(id)) * n;
      copies += n;
    }
    return { list, payable, saved: list - payable, copies };
  }

  function setCopies(item, amount) {
    if (!Number.isInteger(amount) || amount < 0 || amount > item.stock) return false;
    if (amount) basket.set(item.id, amount);
    else basket.delete(item.id);
    return true;
  }

  // Pembantu DOM. Semua teks dimasukkan sebagai teks, termasuk hasil carian.
  function node(tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function action(label, cls, handler, accessibleName) {
    const btn = node('button', cls, label);
    btn.type = 'button';
    if (accessibleName) btn.setAttribute('aria-label', accessibleName);
    btn.addEventListener('click', handler);
    return btn;
  }

  function coverOf(item) {
    const img = node('span', 'cover art' + item.id);
    img.setAttribute('aria-hidden', 'true');
    return img;
  }

  function priceOf(item) {
    const wrap = node('span', 'money');
    wrap.append(node('b', '', rm(cost(item))));
    if (rate(item)) wrap.append(node('s', '', rm(item.price * 100)));
    return wrap;
  }

  function matchingBooks() {
    const words = searchBox.value.trim().toLowerCase().split(/\s+/);
    const found = featured
      .map((id) => booksById.get(id))
      .filter((item) => {
        const text = [item.title, item.author, item.publisher.name, item.genre]
          .join(' ')
          .toLowerCase();
        return (
          (!genreFilter.value || item.genre === genreFilter.value) &&
          words.every((word) => text.includes(word))
        );
      });
    if (sorting.value === 'low') found.sort((a, b) => cost(a) - cost(b));
    if (sorting.value === 'high') found.sort((a, b) => cost(b) - cost(a));
    return found;
  }

  function renderShelf() {
    const found = matchingBooks();
    const visible = showingAll ? found : found.slice(0, 4);
    byId('shopStatus').textContent = found.length
      ? visible.length + ' of ' + found.length + ' · ' + member.value + ' prices'
      : 'No matches. Try a different title or reset filters.';
    shelfGrid.replaceChildren();
    for (const item of visible) {
      const card = action(
        undefined,
        'shopItem',
        () => showBook(item.id),
        'Quick View ' + item.title + ', ' + rm(cost(item)) + (item.stock ? '' : ', sold out')
      );
      card.setAttribute('aria-haspopup', 'dialog');
      card.dataset.book = item.id;
      const art = node('span', 'picture');
      art.append(coverOf(item));
      if (!item.stock) art.append(node('span', 'tag sold', 'Sold out'));
      else if (rate(item)) art.append(node('span', 'tag', '−' + rate(item) + '%'));
      card.append(
        art,
        node('strong', '', item.title),
        node('span', 'author', item.author),
        priceOf(item),
        node('span', 'peek', 'Quick View ↗')
      );
      shelfGrid.append(card);
    }
    byId('moreBooks').hidden = found.length <= 4;
    byId('moreBooks').textContent = showingAll
      ? 'Show fewer books'
      : 'Show all ' + found.length + ' books ↓';
  }

  function filtersChanged() {
    showingAll = false;
    renderShelf();
  }
  searchBox.addEventListener('input', filtersChanged);
  genreFilter.addEventListener('change', filtersChanged);
  sorting.addEventListener('change', filtersChanged);
  byId('clearShop').addEventListener('click', () => {
    searchBox.value = '';
    genreFilter.value = '';
    sorting.value = 'featured';
    filtersChanged();
  });
  byId('moreBooks').addEventListener('click', () => {
    showingAll = !showingAll;
    renderShelf();
    if (!showingAll) byId('shopStatus').scrollIntoView({ block: 'center' });
  });

  // Quick View dikongsi oleh katalog, senarai terkini dan cadangan buku.
  function showBook(id) {
    selectedBook = booksById.get(id);
    const item = selectedBook;
    units = left(item) ? 1 : 0;
    byId('jacket').className = 'cover art' + id;
    byId('book-title').textContent = item.title;
    byId('book-genre').textContent = item.genre + ' · Paperback';
    byId('writer').textContent = item.author + ' · ' + item.publisher.name;
    byId('book-price').replaceChildren(priceOf(item));
    byId('plot').textContent = item.story;
    byId('offer').textContent = rate(item)
      ? member.value +
        ' · ' +
        rate(item) +
        '% off · Save ' +
        rm(item.price * 100 - cost(item)) +
        ' per book'
      : 'Normal · List price';
    recentBooks = [id, ...recentBooks.filter((other) => other !== id)].slice(0, 4);
    byId('recent').hidden = false;
    byId('historyBooks').replaceChildren();
    for (const seen of recentBooks) {
      const open = action(undefined, 'pastBook', () => showBook(seen));
      open.append(coverOf(booksById.get(seen)), node('span', '', booksById.get(seen).title));
      byId('historyBooks').append(open);
    }
    updateUnits();
    bookDialog.showModal();
    bookDialog.scrollTop = 0;
  }

  function updateUnits(added = '') {
    const item = selectedBook;
    const remaining = left(item);
    byId('qty').textContent = units;
    byId('fewer').disabled = units <= 1;
    byId('extra').disabled = units >= remaining;
    byId('addBook').disabled = !remaining;
    byId('addBook').textContent = remaining
      ? 'Add to cart · ' + rm(cost(item) * units)
      : item.stock
        ? 'All copies in cart'
        : 'Sold out';
    byId('availability').textContent =
      added +
      (item.stock ? quantity(item.id) + ' in cart · ' + remaining + ' available' : 'Out of stock');
    byId('goToCart').textContent = 'View cart (' + totals().copies + ') →';
  }
  byId('extra').addEventListener('click', () => {
    if (units < left(selectedBook)) units++;
    updateUnits();
  });
  byId('fewer').addEventListener('click', () => {
    if (units > 1) units--;
    updateUnits();
  });
  byId('addBook').addEventListener('click', () => {
    if (!units || !setCopies(selectedBook, quantity(selectedBook.id) + units)) return;
    const added = units;
    units = left(selectedBook) ? 1 : 0;
    updateUnits('✓ Added ' + added + '. ');
    basketSummary();
  });
  byId('closeBook').addEventListener('click', () => bookDialog.close());

  // Troli menggunakan harga semasa, termasuk apabila tahap ahli bertukar.
  function basketSummary() {
    const t = totals();
    byId('cartCount').textContent = t.copies;
    byId('cartSummary').textContent = t.copies
      ? t.copies +
        (t.copies === 1 ? ' book' : ' books') +
        ' · ' +
        rm(t.payable) +
        ' · Saved ' +
        rm(t.saved)
      : 'Your cart is empty. Try Quick View.';
  }

  function amountLine(label, value, cls = '') {
    const line = node('div', 'amount ' + cls);
    line.append(node('span', '', label), node('b', '', value));
    return line;
  }

  function renderCart() {
    const rows = byId('cartRows');
    rows.replaceChildren();
    if (!basket.size)
      rows.append(node('p', 'emptyBag', 'No books yet. Open Quick View to add a title.'));
    for (const [id, n] of basket) {
      const item = booksById.get(id);
      const row = node('div', 'bagRow');
      const info = node('div', 'lineInfo');
      info.append(
        node('b', '', item.title),
        node('span', 'author', item.publisher.name + ' · ' + rate(item) + '% off')
      );
      const adjust = node('div', 'stepper');
      function changeTo(next) {
        if (!setCopies(item, next)) return;
        renderCart();
        basketSummary();
        const nextFocus = byId(
          'adjust' + id + ((next > n && next < item.stock) || next === 1 ? 'up' : 'down')
        );
        if (nextFocus && !nextFocus.disabled) nextFocus.focus();
        else byId('continueShop').focus();
      }
      const down = action('−', '', () => changeTo(n - 1), 'Decrease ' + item.title);
      const up = action('+', '', () => changeTo(n + 1), 'Increase ' + item.title);
      down.id = 'adjust' + id + 'down';
      up.id = 'adjust' + id + 'up';
      down.disabled = n === 1;
      up.disabled = n >= item.stock;
      adjust.append(down, node('b', '', n), up);
      const controls = node('div', 'rowActions');
      controls.append(
        adjust,
        action('Remove', 'remove', () => changeTo(0), 'Remove ' + item.title)
      );
      info.append(controls);
      row.append(coverOf(item), info, node('b', 'linePrice', rm(cost(item) * n)));
      rows.append(row);
    }
    const t = totals();
    byId('totals').replaceChildren(
      amountLine('List price', rm(t.list)),
      amountLine(member.value + ' savings', rm(t.saved), 'saving'),
      amountLine('Total', rm(t.payable), 'due')
    );
    byId('checkout').disabled = !basket.size;
  }

  function switchTier(value) {
    member.value = value;
    cartTier.value = value;
    renderShelf();
    basketSummary();
    if (cartDialog.open) renderCart();
  }
  member.addEventListener('change', () => switchTier(member.value));
  cartTier.addEventListener('change', () => switchTier(cartTier.value));

  function openCart() {
    if (bookDialog.open) bookDialog.close();
    byId('bag').hidden = false;
    byId('confirmation').hidden = true;
    byId('cartTitle').textContent = 'Your cart';
    cartTier.value = member.value;
    renderCart();
    cartDialog.showModal();
    cartDialog.scrollTop = 0;
  }
  for (const id of ['review', 'openCart', 'goToCart']) byId(id).addEventListener('click', openCart);
  for (const id of ['closeCart', 'continueShop', 'goSample'])
    byId(id).addEventListener('click', () => cartDialog.close());
  byId('checkout').addEventListener('click', () => {
    if (!basket.size) return;
    const record = byId('receiptLines');
    record.replaceChildren();
    for (const [id, n] of basket)
      record.append(
        amountLine(n + ' × ' + booksById.get(id).title, rm(n * cost(booksById.get(id))))
      );
    const t = totals();
    record.append(
      amountLine(member.value + ' savings', rm(t.saved), 'saving'),
      amountLine('Total', rm(t.payable), 'due')
    );
    byId('cartTitle').textContent = 'Checkout complete';
    byId('bag').hidden = true;
    byId('confirmation').hidden = false;
    basket.clear();
    basketSummary();
    cartDialog.scrollTop = 0;
    byId('closeCart').focus();
  });
  switchTier(member.value);

  // Semakan lesen menggunakan teks rekaan dalam data.js.
  const auditUse = byId('auditUse');
  const auditReport = byId('saveAudit');
  const auditStatus = byId('auditStatus');
  let auditChoice = 0;
  let findings = [];

  function matchTerms(sample, use) {
    const matches = [];
    sample.pages.forEach((page, index) => {
      page.forEach((line) => {
        const parts = /^\[(YES|NO)\] (.+)$/.exec(line);
        if (parts && parts[2] === uses[use]) matches.push({ page: index + 1, line, tag: parts[1] });
      });
    });
    const tags = new Set(matches.map((hit) => hit.tag));
    if (sample.locked)
      return {
        state: 'check',
        reason: 'Password protected. The sample has no readable text.',
        matches: [],
      };
    if (!tags.size)
      return {
        state: 'check',
        reason: 'No explicit term covers this use. Check the original document.',
        matches,
      };
    if (tags.size > 1)
      return {
        state: 'check',
        reason: 'The two pages disagree. Review both highlighted lines.',
        matches,
      };
    return {
      state: tags.has('YES') ? 'yes' : 'no',
      reason: 'The highlighted line explicitly says ' + matches[0].tag + ' for this use.',
      matches,
    };
  }

  function selectEvidence(index) {
    auditChoice = index;
    const sample = samples[index];
    const finding = findings[index];
    const title = booksById.get(sample.id).title;
    byId('auditFile').textContent = title + ' · License.pdf';
    byId('auditVerdict').textContent = finding ? verdicts[finding.state] : 'License preview';
    byId('auditWhy').textContent = finding
      ? finding.reason
      : 'Scan to highlight the relevant terms.';
    const paper = byId('auditText');
    paper.replaceChildren();
    if (sample.locked) paper.append(node('p', 'locked', 'Locked PDF · Text unavailable'));
    sample.pages.forEach((page, number) => {
      paper.append(node('b', 'folio', 'PAGE ' + (number + 1)));
      for (const line of page) {
        const hit =
          finding && finding.matches.some((m) => m.line === line && m.page === number + 1);
        paper.append(node(hit ? 'mark' : 'div', 'clause', line));
      }
    });
    Array.from(byId('auditList').children).forEach((btn, i) =>
      btn.setAttribute('aria-pressed', String(i === index))
    );
  }

  function renderAudit() {
    const list = byId('auditList');
    list.replaceChildren();
    samples.forEach((sample, index) => {
      const item = booksById.get(sample.id);
      const btn = action(undefined, 'auditItem', () => selectEvidence(index));
      const label = node('span', 'auditLabel');
      const state = findings[index]?.state;
      label.append(
        node('b', '', item.title),
        node('span', state || 'waiting', state ? verdicts[state] : 'Awaiting scan')
      );
      btn.append(coverOf(item), label);
      list.append(btn);
    });
    selectEvidence(auditChoice);
  }

  function auditResultText() {
    const lines = [
      'PIXELBOOK / SAMPLE LICENSE REVIEW',
      'Use: ' + uses[auditUse.value],
      'Fictional documents. Confirm all terms with a human reviewer.',
      '',
      auditStatus.textContent,
    ];
    findings.forEach((item, i) => {
      lines.push(
        '',
        booksById.get(samples[i].id).title + ' / License.pdf',
        verdicts[item.state],
        item.reason
      );
      for (const match of item.matches) lines.push('Page ' + match.page + '  ' + match.line);
    });
    return lines.join('\n');
  }

  function startAudit() {
    findings = samples.map((sample) => matchTerms(sample, auditUse.value));
    const countState = (state) => findings.filter((f) => f.state === state).length;
    auditStatus.textContent =
      countState('yes') +
      ' allowed · ' +
      countState('no') +
      ' restricted · ' +
      countState('check') +
      ' for manual review';
    auditReport.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(auditResultText());
    auditReport.hidden = false;
    byId('runAudit').textContent = 'Scan again ↻';
    renderAudit();
  }
  byId('runAudit').addEventListener('click', startAudit);
  auditUse.addEventListener('change', () => {
    if (findings.length) startAudit();
  });
  auditStatus.textContent = '4 samples ready. Select a book to inspect its file.';
  renderAudit();
})();
