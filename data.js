// Data rekaan untuk demo. Sunting butiran setiap buku di satu tempat.
// Susunan kadar diskaun setiap penerbit mengikut susunan tiers.
const demoData = (() => {
  const tiers = ['Normal', 'Gangsa', 'Gold', 'Platinum'];
  const presses = [
    { name: 'Orbit Press', rates: [0, 10, 20, 40] },
    { name: 'Paper Fern', rates: [0, 15, 25, 45] },
    { name: 'Ember House', rates: [0, 5, 10, 20] },
  ];

  // Harga dalam RM. ID juga menentukan gambar kulit dan contoh lesen.
  const titles = [
    {
      id: 0,
      title: 'Quiet Orbit',
      author: 'Hana Idris',
      genre: 'Science fiction',
      mood: 'Mysterious',
      price: 32,
      stock: 4,
      story: 'A silent satellite starts broadcasting again after thirty years.',
      publisher: presses[0],
    },
    {
      id: 1,
      title: 'Tea on Mars',
      author: 'Rina Tan',
      genre: 'Science fiction',
      mood: 'Cosy',
      price: 19,
      stock: 6,
      story: 'A gardener opens the first tea shop on Mars.',
      publisher: presses[1],
    },
    {
      id: 2,
      title: 'Solar Run',
      author: 'D. Malik',
      genre: 'Science fiction',
      mood: 'Adventurous',
      price: 38,
      stock: 2,
      story: 'Two couriers race a solar storm to deliver a cure.',
      publisher: presses[2],
    },
    {
      id: 3,
      title: 'Platform Zero',
      author: 'Zara Noor',
      genre: 'Mystery',
      mood: 'Mysterious',
      price: 28,
      stock: 3,
      story: 'A train arrives at a station erased from every map.',
      publisher: presses[2],
    },
    {
      id: 4,
      title: 'The Missing Recipe',
      author: 'Mira Lim',
      genre: 'Mystery',
      mood: 'Cosy',
      price: 22,
      stock: 5,
      story: 'A baker follows a trail of clues through a morning market.',
      publisher: presses[1],
    },
    {
      id: 5,
      title: 'The Last Ferry',
      author: 'A. Ravi',
      genre: 'Mystery',
      mood: 'Adventurous',
      price: 34,
      stock: 0,
      story: 'A detective chases a jewel thief across three islands.',
      publisher: presses[0],
    },
    {
      id: 6,
      title: 'Ink and Ash',
      author: 'Jade Yeo',
      genre: 'Fantasy',
      mood: 'Mysterious',
      price: 36,
      stock: 3,
      story: 'A librarian finds a book that rewrites itself at midnight.',
      publisher: presses[0],
    },
    {
      id: 7,
      title: 'Lantern Lane',
      author: 'Lina Azmi',
      genre: 'Fantasy',
      mood: 'Cosy',
      price: 24,
      stock: 1,
      story: 'A tiny dragon helps a lantern maker prepare for a festival.',
      publisher: presses[1],
    },
    {
      id: 8,
      title: 'Cloud Sailors',
      author: 'Kay Lee',
      genre: 'Fantasy',
      mood: 'Adventurous',
      price: 30,
      stock: 7,
      story: 'A runaway prince boards a skyship to find a floating city.',
      publisher: presses[2],
    },
  ];
  const featured = [0, 4, 7, 3, 8, 2, 1, 6, 5];

  // Kekunci kajian kes sepadan dengan atribut data-case pada butang.
  const studies = {
    rights: {
      title: 'eBook License Checker',
      context: 'Document review · Portfolio reconstruction',
      sections: [
        [
          'The task',
          'When reviewing a folder of digital books, I needed to find the terms for a particular use, such as a giveaway or a paid bundle.',
        ],
        [
          'The workflow',
          'The review report groups extracted text by file and page. This keeps the source of a clause visible and leaves unresolved files for manual review.',
        ],
        [
          'The interactive version',
          'I recreated the review process in JavaScript with fictional texts. Compare the same book under two uses, inspect the matching lines and download the sample report.',
        ],
      ],
      links: [['Check sample licenses ↓', '#rights-demo']],
    },
    mbc: {
      title: 'Mobile Book Cafe',
      context: 'Internship · EasyStore / Liquid / CSS / JavaScript',
      sections: [
        [
          'The problem',
          'A reader comparing books on a phone needed a way to check a synopsis, price and stock without losing their place in the catalogue.',
        ],
        [
          'What I changed',
          'I customised the Chapter theme with mobile navigation, publisher collections, Quick View and a recently viewed section. I aligned the product cards so longer titles would not move the buttons.',
        ],
        [
          'Membership discounts',
          'Different publishers could offer different discounts to the same membership tier. I used promotion data to display the percentage on each card. EasyStore still calculates the checkout price.',
        ],
        [
          'Shipping labels',
          'I added a dedicated Upload AWB PDF product and instructions so dropship customers could find the existing EasyStore attachment flow.',
        ],
        [
          'Result',
          'The revised theme went live without migrating the catalogue. The shop here recreates my storefront features with fictional data. You can visit the actual store below.',
        ],
      ],
      links: [
        ['Visit store ↗', 'https://mobilebookcafe.net/'],
        ['Try the demo store ↓', '#quick-demo'],
      ],
    },
    delivery: {
      title: 'Automated eBook delivery',
      context: 'Internship · Google Apps Script / Drive / Gmail',
      sections: [
        [
          'The problem',
          'An order can appear in several scans. Sending the same file each time would give the customer duplicate emails. An unpaid order should stay on hold.',
        ],
        [
          'What I built',
          'I checked payment status, matched the eBook SKU to a protected PDF in private storage, and checked the delivery log before sending. The log lets the next scan skip completed deliveries.',
        ],
        [
          'How I tested it',
          'I ran unpaid and paid test orders, checked the file match in a dry run and repeated the scan after delivery. The completed order was skipped.',
        ],
        [
          'Try it safely',
          'Simulate a purchase and open the sample PDF in the demo inbox. It contains no customer details, credentials or store connections.',
        ],
      ],
      links: [['Try checkout & get the PDF ↓', '#delivery-demo']],
    },
    training: {
      title: 'Booktopia Libre',
      context: 'Internship · EasyStore training project',
      sections: [
        [
          'The brief',
          'I wanted to practise setting up an online bookstore before working on the main storefront.',
        ],
        [
          'What I built',
          'I organised a training catalogue of about 100 books in EasyStore and explored payment and delivery options for Malaysia and Singapore.',
        ],
        [
          'What I learned',
          'A useful product page has to work with the rest of the buying journey. The practice store gave me a place to check how product details, shipping and checkout fit together.',
        ],
      ],
      links: [['Explore my book finder ↓', '#finder']],
    },
  };

  // Teks lesen rekaan. Setiap subsenarai dalam pages mewakili satu halaman.
  const uses = {
    give: 'Give away a free copy',
    sell: 'Sell a copy',
    bonus: 'Bundle as a paid product bonus',
    mrr: 'Pass on resale rights (MRR)',
    plr: 'Pass on private label rights (PLR)',
  };
  const samples = [
    {
      id: 0,
      pages: [
        ['[YES] Sell a copy', '[NO] Give away a free copy', '[YES] Bundle as a paid product bonus'],
        ['[NO] Pass on resale rights (MRR)', '[NO] Pass on private label rights (PLR)'],
      ],
    },
    {
      id: 7,
      pages: [
        [
          '[YES] Give away a free copy',
          '[NO] Sell a copy',
          '[NO] Bundle as a paid product bonus',
          '[NO] Pass on resale rights (MRR)',
        ],
      ],
    },
    {
      id: 4,
      pages: [
        ['[YES] Sell a copy', '[YES] Pass on resale rights (MRR)', '[YES] Give away a free copy'],
        ['[NO] Give away a free copy', '[YES] Pass on private label rights (PLR)'],
      ],
    },
    { id: 8, pages: [], locked: true },
  ];
  const verdicts = { yes: 'Allowed', no: 'Restricted', check: 'Manual review' };

  return { tiers, titles, featured, studies, uses, samples, verdicts };
})();
