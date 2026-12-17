// 1. Cari elemen HTML melalui id masing-masing.
const order = document.querySelector("#order");
const result = document.querySelector("#result");

const sendButton = document.querySelector("#send");

// 2. Baca pilihan pengguna dan tentukan mesej yang sesuai.
// Demo ini tidak menyambung ke kedai atau menghantar e-mel.
function checkOrder() {
  sendButton.disabled = order.value !== "paid";
  result.dataset.status = order.value;

  if (order.value === "paid") {
    result.textContent = "Ready to send — payment confirmed.";
  } else if (order.value === "sent") {
    result.textContent = "Skipped — this book was already sent.";
  } else {
    result.textContent = "On hold — waiting for payment.";
  }
}

// 3. Jalankan semasa halaman dibuka dan setiap kali pilihan berubah.
checkOrder();
order.addEventListener("change", checkOrder);

// Selepas satu penghantaran, pilihan berubah dan butang dikunci.
function simulateDelivery() {
  if (order.value !== "paid") return;

  order.value = "sent";
  checkOrder();
  result.textContent = "Delivered once. Repeat delivery blocked.";
}

sendButton.addEventListener("click", simulateDelivery);

// 4. Buka dialog buku. HTML menguruskan butang tutup secara automatik.
const previewButton = document.querySelector("#preview");
const bookDialog = document.querySelector("dialog");

function openBook() {
  bookDialog.showModal();
}

previewButton.addEventListener("click", openBook);

// 5. Hanya tukar gambar apabila butang ditekan.
// Tiada gelung animasi. Browser boleh berehat semasa pengguna membaca.
const sceneButton = document.querySelector("#scene");
const skyline = document.querySelector("#skyline");

function showScene(isNight) {
  document.body.classList.toggle("night", isNight);
  skyline.src = isNight ? "assets/night.png" : "assets/sunset.png";
  sceneButton.textContent = isNight ? "☀ Switch to sunset" : "☾ Switch to night";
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

function recommend(genre, budget, mood) {
  const shelf = catalogue.filter(book => book.genre === genre)
    .sort((a, b) => a.price - b.price);
  const affordable = shelf.filter(book => book.price <= budget);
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

function updatePick() {
  pickOutput.textContent = budgetField.validity.valid
    ? recommend(genreField.value, budgetField.valueAsNumber, moodField.value)
    : 'Enter a budget of RM 0 or more with up to two decimal places.';
}

for (const field of [genreField, budgetField, moodField]) {
  field.addEventListener('input', updatePick);
}
updatePick();
