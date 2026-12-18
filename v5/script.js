// Sokong pelayar WebView lama yang hanya menyediakan append().
if (typeof Element !== 'undefined' && !Element.prototype.replaceChildren) {
  Element.prototype.replaceChildren = function (...nodes) {
    this.textContent = '';
    this.append(...nodes);
  };
}
// 1. Simulasi sahaja. Tiada API pembayaran atau e-mel digunakan.
// Dalam sistem sebenar, log mesti kekal di pelayan selepas halaman ditutup.
const demoOrder = { id: 'PB-1024', sku: 'EBOOK-QO', paid: false };
const deliveryLog = new Set();
const key = demoOrder.id + '/' + demoOrder.sku;
const files = new Map([['EBOOK-QO', 'assets/Quiet-Orbit.pdf']]);
const pay = document.querySelector('#payOrder');
const scan = document.querySelector('#scanOrder');
const reset = document.querySelector('#resetOrder');
const note = document.querySelector('#deliveryStatus');
const empty = document.querySelector('#emptyMail');
const hint = document.querySelector('#inboxHint');
const message = document.querySelector('#message');
const jumpInbox = document.querySelector('#jumpInbox');
const count = document.querySelector('#mailCount');
const attachment = document.querySelector('#samplePDF');
const steps = [document.querySelector('#stepPay'), document.querySelector('#stepFile'), document.querySelector('#stepMail')];
const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)');
let busy = false;
let timer;

// 2. Langkah pada skrin hanya berubah selepas semakan masing-masing.
function progress(completed) {
  steps.forEach((step, index) => step.classList.toggle('done', index < completed));
}
function pause(next) {
  if (motionOff.matches) next();
  else timer = window.setTimeout(next, 650);
}
function scanDelivery() {
  if (busy) return;
  if (!demoOrder.paid) {
    note.textContent = 'Blocked. Payment is still pending. No email created.';
    return;
  }
  if (deliveryLog.has(key)) {
    note.textContent = 'Duplicate blocked. The log already contains PB-1024 / EBOOK-QO. Still one email.';
    return;
  }
  busy = true;
  pay.disabled = true;
  scan.disabled = true;
  pay.textContent = 'Payment confirmed ✓';
  progress(1);
  note.textContent = 'Payment confirmed. Looking up SKU EBOOK-QO…';
  hint.textContent = 'Matching your book…';
  pause(() => {
    const pdf = files.get(demoOrder.sku);
    if (!pdf) {
      busy = false;
      scan.disabled = false;
      scan.textContent = 'Retry scan';
      note.textContent = 'No matching PDF. Delivery paused.';
      hint.textContent = 'Waiting for the right file.';
      return;
    }
    progress(2);
    note.textContent = 'Quiet-Orbit.pdf matched. Preparing the email…';
    hint.textContent = 'Attaching the PDF…';
    pause(() => {
      deliveryLog.add(key);
      attachment.href = pdf;
      count.textContent = '1 message';
      empty.hidden = true;
      message.hidden = false;
      jumpInbox.hidden = false;
      progress(3);
      note.textContent = 'Delivered to the demo inbox. Scan again to test the duplicate check.';
      busy = false;
      scan.disabled = false;
      scan.textContent = 'Scan same order again';
    });
  });
}

// 3. Reset juga membatalkan pemasa supaya mesej lama tidak muncul semula.
function resetDelivery() {
  window.clearTimeout(timer);
  deliveryLog.clear();
  demoOrder.paid = false;
  busy = false;
  progress(0);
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

// 5. Hanya tukar gambar apabila butang ditekan.
// Tiada gelung animasi. Browser boleh berehat semasa pengguna membaca.
const sceneButton = document.querySelector("#scene");

// Hanya muat turun tema kedua apabila dipilih.
function showScene(isNight) {
  const city = document.querySelector("#skyline");
  const source = isNight ? city.dataset.night : city.dataset.sunset;
  if (source && city.getAttribute('src') !== source) city.src = source;
  document.body.classList.toggle("night", isNight);
  sceneButton.textContent = isNight ? "☀ Sunset" : "☾ Night";
  sceneButton.setAttribute("aria-label", isNight ? "Switch to sunset" : "Switch to night");
}

// Jika pelayar menyekat storan, suis masih berfungsi untuk sesi ini.
function switchScene() {
  const isNight = !document.body.classList.contains("night");
  showScene(isNight);

  try {
    localStorage.setItem("iman-theme", isNight ? "night" : "sunset");
  } catch {
    // Pilihan tidak dapat disimpan dalam pelayar ini.
  }
}

try {
  if (localStorage.getItem("iman-theme") === "night") showScene(true);
} catch {
  // Kekalkan tema senja dalam HTML.
}

sceneButton.hidden = false;
sceneButton.addEventListener("click", switchScene);

// 6. Reka letak cetakan dikawal oleh @media print dalam style.css.
const printButton = document.querySelector("#print");
printButton.hidden = false;
printButton.addEventListener("click", () => window.print());

// 7. Katalog rekaan untuk demo. Harga dalam RM.
const catalogue = [
  ['Science fiction', 'Mysterious', 'Quiet Orbit', 32, 'A silent satellite starts broadcasting again after thirty years.'],
  ['Science fiction', 'Cosy', 'Tea on Mars', 19, 'A gardener opens the first tea shop on Mars.'],
  ['Science fiction', 'Adventurous', 'Solar Run', 38, 'Two couriers race a solar storm to deliver a cure.'],
  ['Mystery', 'Mysterious', 'Platform Zero', 28, 'A train arrives at a station erased from every map.'],
  ['Mystery', 'Cosy', 'The Missing Recipe', 22, 'A baker follows a trail of clues through a morning market.'],
  ['Mystery', 'Adventurous', 'The Last Ferry', 34, 'A detective chases a jewel thief across three islands.'],
  ['Fantasy', 'Mysterious', 'Ink and Ash', 36, 'A librarian finds a book that rewrites itself at midnight.'],
  ['Fantasy', 'Cosy', 'Lantern Lane', 24, 'A tiny dragon helps a lantern maker prepare for a festival.'],
  ['Fantasy', 'Adventurous', 'Cloud Sailors', 30, 'A runaway prince boards a skyship to find a floating city.']
].map(([genre, mood, title, price, story]) => ({ genre, mood, title, price, story }));

function selection(genre, budget, mood) {
  const shelf = catalogue.filter(book => book.genre === genre)
    .sort((a, b) => a.price - b.price);
  const affordable = shelf.filter(book => book.price <= budget);
  return { shelf, affordable };
}

function recommend(genre, budget, mood) {
  const { shelf, affordable } = selection(genre, budget, mood);
  if (!affordable.length) {
    return 'No match within budget.\n' + genre + ' starts at RM ' + shelf[0].price + '.';
  }
  const match = affordable.find(book => book.mood === mood);
  const pick = match || affordable[0];
  const reason = match
    ? genre + ' with a ' + mood.toLowerCase() + ' feel, within your budget.'
    : 'The ' + mood.toLowerCase() + ' pick is over budget. Try this ' +
      pick.mood.toLowerCase() + ' ' + genre.toLowerCase() + ' story instead.';
  return pick.title + ' · RM ' + pick.price.toFixed(2) + '\n' + pick.story + '\n' + reason;
}

const genreField = document.querySelector('#genre');
const budgetField = document.querySelector('#budget');
const moodField = document.querySelector('#mood');
const pickOutput = document.querySelector('#pick');

const viewPick = document.querySelector('#viewPick');
let recommended;
function updatePick() {
  const { affordable } = selection(genreField.value, budgetField.valueAsNumber, moodField.value);
  recommended = affordable.find(item => item.mood === moodField.value) || affordable[0];
  viewPick.hidden = !recommended || !budgetField.validity.valid;
  if (recommended) viewPick.textContent = 'Quick View · ' + recommended.title;

  pickOutput.textContent = budgetField.validity.valid
    ? recommend(genreField.value, budgetField.valueAsNumber, moodField.value)
    : 'Enter a budget of RM 0 or more with up to two decimal places.';
}

for (const field of [genreField, budgetField, moodField]) {
  field.addEventListener('input', updatePick);
}
updatePick();
viewPick.addEventListener('click', () => {
  if (recommended) showBook(catalogue.indexOf(recommended));
});

// 8. Satu menu untuk semua saiz skrin. CSS mengawal susun atur.
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#navigation');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '×' : '☰';
  navigation.classList.toggle('open', open);
}
menu.hidden = false;
document.body.classList.add('enhanced');
menu.addEventListener('click', () => setMenu(!navigation.classList.contains('open')));
document.addEventListener('click', event => {
  if (navigation.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelector('header').addEventListener('focusout', event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setMenu(false);
});

// 9. data-case pada butang HTML memilih rekod di bawah.
// Simpan isi projek berasingan supaya hanya satu dialog perlu diselenggara.
const studies = {
  rights: {
    title: 'eBook License Checker',
    context: 'Document review · Portfolio reconstruction',
    sections: [
      ['The task', 'When reviewing a folder of digital books, I needed to find the terms for a particular use, such as a giveaway or a paid bundle.'],
      ['The workflow', 'The review report groups extracted text by file and page. This keeps the source of a clause visible and leaves unresolved files for manual review.'],
      ['The interactive version', 'I recreated the review process in JavaScript with fictional texts. Compare the same book under two uses, inspect the matching lines and download the sample report.']
    ],
    links: [['Check sample licenses ↓', '#rights-demo']]
  },
  mbc: {
    title: 'Mobile Book Cafe',
    context: 'Internship · EasyStore / Liquid / CSS / JavaScript',
    sections: [
      ['The problem', 'A reader comparing books on a phone needed a way to check a synopsis, price and stock without losing their place in the catalogue.'],
      ['What I changed', 'I customised the Chapter theme with mobile navigation, publisher collections, Quick View and a recently viewed section. I aligned the product cards so longer titles would not move the buttons.'],
      ['Membership discounts', 'Different publishers could offer different discounts to the same membership tier. I used promotion data to display the percentage on each card. EasyStore still calculates the checkout price.'],
      ['Shipping labels', 'I added a dedicated Upload AWB PDF product and instructions so dropship customers could find the existing EasyStore attachment flow.'],
      ['Result', 'The revised theme went live without migrating the catalogue. The shop here recreates my storefront features with fictional data. You can visit the actual store below.']
    ],
    links: [['Visit store ↗', 'https://mobilebookcafe.net/'], ['Try the demo store ↓', '#quick-demo']]
  },
  delivery: {
    title: 'Automated eBook delivery',
    context: 'Internship · Google Apps Script / Drive / Gmail',
    sections: [
      ['The problem', 'An order can appear in several scans. Sending the same file each time would give the customer duplicate emails. An unpaid order should stay on hold.'],
      ['What I built', 'I checked payment status, matched the eBook SKU to a protected PDF in private storage, and checked the delivery log before sending. The log lets the next scan skip completed deliveries.'],
      ['How I tested it', 'I ran unpaid and paid test orders, checked the file match in a dry run and repeated the scan after delivery. The completed order was skipped.'],
      ['Try it safely', 'Simulate a purchase and open the sample PDF in the demo inbox. It contains no customer details, credentials or store connections.']
    ],
    links: [['Try checkout & get the PDF ↓', '#delivery-demo']]
  },
  training: {
    title: 'Booktopia Libre',
    context: 'Internship · EasyStore training project',
    sections: [
      ['The brief', 'I wanted to practise setting up an online bookstore before working on the main storefront.'],
      ['What I built', 'I organised a training catalogue of about 100 books in EasyStore and explored payment and delivery options for Malaysia and Singapore.'],
      ['What I learned', 'A useful product page has to work with the rest of the buying journey. The practice store gave me a place to check how product details, shipping and checkout fit together.']
    ],
    links: [['Explore my book finder ↓', '#finder']]
  }
};
const study = document.querySelector('#study');
const studyBody = document.querySelector('#studyBody');
function openStudy(key) {
  const project = studies[key];
  document.querySelector('#studyTitle').textContent = project.title;
  document.querySelector('#context').textContent = project.context;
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

// 10. Data rekaan sahaja. Setiap penerbit mempunyai kadar tersendiri.
// Susunan diskaun mengikut Normal, Gangsa, Gold dan Platinum.
const tiers = ['Normal', 'Gangsa', 'Gold', 'Platinum'];
const presses = [
  { name: 'Orbit Press', rates: [0, 10, 20, 40] },
  { name: 'Paper Fern', rates: [0, 15, 25, 45] },
  { name: 'Ember House', rates: [0, 5, 10, 20] }
];
const titles = [
  ['Hana Idris', 0, 4], ['Rina Tan', 1, 6], ['D. Malik', 2, 2],
  ['Zara Noor', 2, 3], ['Mira Lim', 1, 5], ['A. Ravi', 0, 0],
  ['Jade Yeo', 0, 3], ['Lina Azmi', 1, 1], ['Kay Lee', 2, 7]
].map(([author, press, stock], id) => ({
  ...catalogue[id], id, author, publisher: presses[press], stock
}));
const featured = [0, 4, 7, 3, 8, 2, 1, 6, 5];
const basket = new Map();
let recentBooks = [];
let showingAll = false;
let selectedBook = null;
let units = 1;
const byId = id => document.getElementById(id);
const shelfGrid = byId('books');
const member = byId('member');
const cartTier = byId('cartTier');
const searchBox = byId('shopSearch');
const genreFilter = byId('category');
const sorting = byId('sorting');
const bookDialog = byId('bookDialog');
const cartDialog = byId('cartDialog');
const rm = sen => 'RM ' + (sen / 100).toFixed(2);
const rate = item => item.publisher.rates[tiers.indexOf(member.value)] || 0;
const cost = item => Math.round(item.price * (100 - rate(item)));
const quantity = id => basket.get(id) || 0;
const left = item => item.stock - quantity(item.id);

function totals() {
  let list = 0, payable = 0, copies = 0;
  for (const [id, n] of basket) {
    list += titles[id].price * 100 * n;
    payable += cost(titles[id]) * n;
    copies += n;
  }
  return {list, payable, saved: list - payable, copies};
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
  const found = featured.map(id => titles[id]).filter(item => {
    const text = [item.title, item.author, item.publisher.name, item.genre].join(' ').toLowerCase();
    return (!genreFilter.value || item.genre === genreFilter.value) && words.every(word => text.includes(word));
  });
  if (sorting.value === 'low') found.sort((a,b) => cost(a) - cost(b));
  if (sorting.value === 'high') found.sort((a,b) => cost(b) - cost(a));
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
    const card = action(undefined, 'shopItem', () => showBook(item.id),
      'Quick View ' + item.title + ', ' + rm(cost(item)) + (item.stock ? '' : ', sold out'));
    card.setAttribute('aria-haspopup', 'dialog');
    card.dataset.book = item.id;
    const art = node('span', 'picture');
    art.append(coverOf(item));
    if (!item.stock) art.append(node('span','tag sold','Sold out'));
    else if (rate(item)) art.append(node('span','tag','−' + rate(item) + '%'));
    card.append(art, node('strong','',item.title), node('span','author',item.author),
      priceOf(item), node('span','peek','Quick View ↗'));
    shelfGrid.append(card);
  }
  byId('moreBooks').hidden = found.length <= 4;
  byId('moreBooks').textContent = showingAll ? 'Show fewer books' : 'Show all ' + found.length + ' books ↓';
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
  if (!showingAll) byId('shopStatus').scrollIntoView({block:'center'});
});

// 11. Quick View dikongsi oleh katalog, senarai terkini dan cadangan buku.
function showBook(id) {
  selectedBook = titles[id];
  const item = selectedBook;
  units = left(item) ? 1 : 0;
  byId('jacket').className = 'cover art' + id;
  byId('book-title').textContent = item.title;
  byId('book-genre').textContent = item.genre + ' · Paperback';
  byId('writer').textContent = item.author + ' · ' + item.publisher.name;
  byId('book-price').replaceChildren(priceOf(item));
  byId('plot').textContent = item.story;
  byId('offer').textContent = rate(item) ? member.value + ' · ' + rate(item) + '% off · Save ' +
    rm(item.price * 100 - cost(item)) + ' per book' : 'Normal · List price';
  recentBooks = [id, ...recentBooks.filter(other => other !== id)].slice(0, 4);
  byId('recent').hidden = false;
  byId('historyBooks').replaceChildren();
  for (const seen of recentBooks) {
    const open = action(undefined, 'pastBook', () => showBook(seen));
    open.append(coverOf(titles[seen]), node('span','',titles[seen].title));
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
  byId('addBook').textContent = remaining ? 'Add to cart · ' + rm(cost(item) * units)
    : item.stock ? 'All copies in cart' : 'Sold out';
  byId('availability').textContent = added + (item.stock
    ? quantity(item.id) + ' in cart · ' + remaining + ' available' : 'Out of stock');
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

// 12. Troli menggunakan harga semasa, termasuk apabila tahap ahli bertukar.
function basketSummary() {
  const t = totals();
  byId('cartCount').textContent = t.copies;
  byId('cartSummary').textContent = t.copies
    ? t.copies + (t.copies === 1 ? ' book' : ' books') + ' · ' + rm(t.payable) + ' · Saved ' + rm(t.saved)
    : 'Your cart is empty. Try Quick View.';
}
function amountLine(label, value, cls = '') {
  const line = node('div', 'amount ' + cls);
  line.append(node('span','',label), node('b','',value));
  return line;
}
function renderCart() {
  const rows = byId('cartRows');
  rows.replaceChildren();
  if (!basket.size) rows.append(node('p','emptyBag','No books yet. Open Quick View to add a title.'));
  for (const [id, n] of basket) {
    const item = titles[id];
    const row = node('div', 'bagRow');
    const info = node('div', 'lineInfo');
    info.append(node('b','',item.title), node('span','author',item.publisher.name + ' · ' + rate(item) + '% off'));
    const adjust = node('div','stepper');
    function changeTo(next) {
      if (!setCopies(item, next)) return;
      renderCart();
      basketSummary();
      const nextFocus = byId('adjust' + id + (next > n && next < item.stock || next === 1 ? 'up' : 'down'));
      if (nextFocus && !nextFocus.disabled) nextFocus.focus();
      else byId('continueShop').focus();
    }
    const down = action('−','',() => changeTo(n - 1),'Decrease ' + item.title);
    const up = action('+','',() => changeTo(n + 1),'Increase ' + item.title);
    down.id = 'adjust' + id + 'down';
    up.id = 'adjust' + id + 'up';
    down.disabled = n === 1;
    up.disabled = n >= item.stock;
    adjust.append(down,node('b','',n),up);
    const controls = node('div','rowActions');
    controls.append(adjust,action('Remove','remove',() => changeTo(0),'Remove ' + item.title));
    info.append(controls);
    row.append(coverOf(item),info,node('b','linePrice',rm(cost(item) * n)));
    rows.append(row);
  }
  const t = totals();
  byId('totals').replaceChildren(amountLine('List price',rm(t.list)),
    amountLine(member.value + ' savings',rm(t.saved),'saving'),amountLine('Total',rm(t.payable),'due'));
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
function openBag() {
  if (bookDialog.open) bookDialog.close();
  byId('bag').hidden = false;
  byId('confirmation').hidden = true;
  byId('cartTitle').textContent = 'Your cart';
  cartTier.value = member.value;
  renderCart();
  cartDialog.showModal();
  cartDialog.scrollTop = 0;
}
for (const id of ['review','openCart','goToCart']) byId(id).addEventListener('click',openBag);
for (const id of ['closeCart','continueShop','goSample']) byId(id).addEventListener('click',() => cartDialog.close());
byId('checkout').addEventListener('click', () => {
  if (!basket.size) return;
  const record = byId('receiptLines');
  record.replaceChildren();
  for (const [id,n] of basket) record.append(amountLine(n + ' × ' + titles[id].title,rm(n * cost(titles[id]))));
  const t = totals();
  record.append(amountLine(member.value + ' savings',rm(t.saved),'saving'),amountLine('Total',rm(t.payable),'due'));
  byId('cartTitle').textContent = 'Checkout complete';
  byId('bag').hidden = true;
  byId('confirmation').hidden = false;
  basket.clear();
  basketSummary();
  cartDialog.scrollTop = 0;
  byId('closeCart').focus();
});
switchTier(member.value);

// 13. Simulasi semakan lesen. Semua teks ditulis khas untuk demo.
// Tanpa pemprosesan fail sebenar atau sambungan ke storan syarikat.
const uses = {
  give: 'Give away a free copy',
  sell: 'Sell a copy',
  bonus: 'Bundle as a paid product bonus',
  mrr: 'Pass on resale rights (MRR)',
  plr: 'Pass on private label rights (PLR)'
};
const samples = [
  {id:0, pages:[
    ['[YES] Sell a copy', '[NO] Give away a free copy', '[YES] Bundle as a paid product bonus'],
    ['[NO] Pass on resale rights (MRR)', '[NO] Pass on private label rights (PLR)']
  ]},
  {id:7, pages:[
    ['[YES] Give away a free copy', '[NO] Sell a copy', '[NO] Bundle as a paid product bonus', '[NO] Pass on resale rights (MRR)']
  ]},
  {id:4, pages:[
    ['[YES] Sell a copy', '[YES] Pass on resale rights (MRR)', '[YES] Give away a free copy'],
    ['[NO] Give away a free copy', '[YES] Pass on private label rights (PLR)']
  ]},
  {id:8, pages:[], locked:true}
];
const verdicts = {yes:'Allowed', no:'Restricted', check:'Manual review'};
const auditUse = byId('auditUse');
const auditReport = byId('saveAudit');
const auditStatus = byId('auditStatus');
let auditChoice = 0;
let findings = [];
function matchTerms(sample, use) {
  const matches = [];
  sample.pages.forEach((page,index) => {
    page.forEach(line => {
      const parts = /^\[(YES|NO)\] (.+)$/.exec(line);
      if (parts && parts[2] === uses[use]) matches.push({page:index+1, line, tag:parts[1]});
    });
  });
  const tags = new Set(matches.map(hit => hit.tag));
  if (sample.locked) return {state:'check',reason:'Password protected. The sample has no readable text.',matches:[]};
  if (!tags.size) return {state:'check',reason:'No explicit term covers this use. Check the original document.',matches};
  if (tags.size > 1) return {state:'check',reason:'The two pages disagree. Review both highlighted lines.',matches};
  return {
    state:tags.has('YES')?'yes':'no',
    reason:'The highlighted line explicitly says ' + matches[0].tag + ' for this use.',
    matches
  };
}
function selectEvidence(index) {
  auditChoice = index;
  const sample = samples[index];
  const finding = findings[index];
  const title = titles[sample.id].title;
  byId('auditFile').textContent = title + ' · License.pdf';
  byId('auditVerdict').textContent = finding ? verdicts[finding.state] : 'License preview';
  byId('auditWhy').textContent = finding ? finding.reason : 'Scan to highlight the relevant terms.';
  const paper = byId('auditText');
  paper.replaceChildren();
  if (sample.locked) paper.append(node('p','locked','Locked PDF · Text unavailable'));
  sample.pages.forEach((page,number) => {
    paper.append(node('b','folio','PAGE ' + (number + 1)));
    for (const line of page) {
      const hit = finding && finding.matches.some(m => m.line === line && m.page === number+1);
      paper.append(node(hit?'mark':'div','clause',line));
    }
  });
  Array.from(byId('auditList').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i === index)));
}
function renderAudit() {
  const list = byId('auditList');
  list.replaceChildren();
  samples.forEach((sample,index) => {
    const item = titles[sample.id];
    const btn = action(undefined, 'auditItem', () => selectEvidence(index));
    const label = node('span','auditLabel');
    const state = findings[index]?.state;
    label.append(node('b','',item.title),node('span',state || 'waiting',state ? verdicts[state] : 'Awaiting scan'));
    btn.append(coverOf(item),label);
    list.append(btn);
  });
  selectEvidence(auditChoice);
}
function auditResultText() {
  const lines = ['PIXELBOOK / SAMPLE LICENSE REVIEW', 'Use: ' + uses[auditUse.value],
    'Fictional documents. Confirm all terms with a human reviewer.', '',auditStatus.textContent];
  findings.forEach((item,i) => {
    lines.push('',titles[samples[i].id].title + ' / License.pdf',verdicts[item.state],item.reason);
    for (const match of item.matches) lines.push('Page ' + match.page + '  ' + match.line);
  });
  return lines.join('\n');
}
function startAudit() {
  findings = samples.map(sample => matchTerms(sample, auditUse.value));
  const countState = state => findings.filter(f=>f.state === state).length;
  auditStatus.textContent = countState('yes') + ' allowed · ' + countState('no') + ' restricted · ' + countState('check') + ' for manual review';
  auditReport.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(auditResultText());
  auditReport.hidden = false;
  byId('runAudit').textContent = 'Scan again ↻';
  renderAudit();
}
byId('runAudit').addEventListener('click',startAudit);
auditUse.addEventListener('change', () => {
  if (findings.length) startAudit();
});
auditStatus.textContent = '4 samples ready. Select a book to inspect its file.';
renderAudit();
