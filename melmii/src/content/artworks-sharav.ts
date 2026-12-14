import type { Artwork } from './types';

// Facts from Wikimedia Commons file pages and Wikipedia (mn/en). Unknown fields stay null.
const img = (id: string, width: number, height: number) => ({ src: `/art/${id}.jpg`, thumb: `/art/${id}-sm.jpg`, width, height });
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`;
const PUBLIC_DOMAIN = 'Нийтийн өмч (Public domain)';

export const sharavWorks: Artwork[] = [
  {
    id: 'one-day',
    title: 'Монголын нэг өдөр',
    artistId: 'sharav',
    dateLabel: '1911–1912 орчим',
    sortYear: 1911,
    kind: 'painting',
    medium: null,
    dimensions: null,
    collection: null,
    credit: { author: 'Wikimedia Commons', license: PUBLIC_DOMAIN, sourceUrl: commons('Marzan Sharav One Day in Mongolia.jpg') },
    about:
      'Б. Шаравын хамгийн алдартай бүтээл. Монгол зургийн уламжлалт хэв маягаар нэг дэлгэц дээр олон зуун дүрийг багтааж, нүүдэлчдийн өдөр тутмын амьдралыг дүрсэлжээ.',
    context:
      'Шарав зураг зурах болсон цагаасаа 1890-ээд оны үеийн монгол ахуй, амьдралыг дүрслэхийг чухалчилсан бөгөөд «Монголын нэг өдөр» нь үүний тод илрэл гэж үздэг.',
    image: img('one-day', 1024, 767),
    hotspots: [
      { id: 'tent', x: 16, y: 66, title: 'Хөх майхан', text: 'Зүүн доод хэсэгт хөх майхны орчим олон хүн цугласан байна.' },
      { id: 'camels', x: 13, y: 53, title: 'Тэмээд', text: 'Ачаа тээсэн тэмээдийн цуваа уулсын бэлээр явж байна.' },
      { id: 'forest', x: 20, y: 6, title: 'Ой', text: 'Зургийн дээд хэсгийг өтгөн ойгоор хүрээлж, уудам нутгийн хил хязгаарыг тэмдэглэжээ.' },
    ],
    relatedIds: ['day-summer', 'bogd-khan'],
    lot: { lotNumber: 1, startPrice: 6_500_000, increment: 250_000, startOffsetMin: -120, endOffsetMin: 9 },
  },
  {
    id: 'day-summer',
    title: 'Монголын нэг өдөр: Зун',
    artistId: 'sharav',
    dateLabel: '1905–1913 оны хооронд',
    sortYear: 1905,
    kind: 'painting',
    medium: 'Даавуун дээрх темпера',
    dimensions: '138 × 177 см',
    collection: null,
    credit: { author: 'Wikimedia Commons', license: PUBLIC_DOMAIN, sourceUrl: commons('Marzan Sharav 001.jpg') },
    about:
      'Шаравын «Монголын нэг өдөр» цувралын нэг. Цувралд нутгийн байгаль, нийслэл хотын янз бүрийн дүр зургийг дүрсэлсэн байдаг.',
    context:
      'Шарав зурагтаа сүүдэр оруулах, өнгөний тод, бүдгийг зохицуулах зэрэг тухайн үед монгол зурагт хэрэглэгдэж байгаагүй аргуудыг нэвтрүүлсэн гэж үздэг.',
    image: img('day-summer', 2048, 1630),
    hotspots: [
      { id: 'pavilion', x: 52, y: 29, title: 'Майхан асар', text: 'Дээд төвд том асрын дотор олон хүн эгнэн суужээ.' },
      { id: 'herd', x: 17, y: 68, title: 'Адуу', text: 'Зүүн талд олон адууг хүмүүс тууж, барьж байна.' },
      { id: 'gers', x: 87, y: 88, title: 'Гэрүүд', text: 'Баруун доод буланд цагаан гэрүүд буусан байна.' },
    ],
    relatedIds: ['one-day', 'dondogdulam'],
    lot: { lotNumber: 2, startPrice: 8_000_000, increment: 500_000, startOffsetMin: -300, endOffsetMin: 180 },
  },
  {
    id: 'bogd-khan',
    title: 'Богд хааны хөрөг',
    artistId: 'sharav',
    dateLabel: '1924 оноос өмнө',
    sortYear: null,
    kind: 'painting',
    medium: null,
    dimensions: null,
    collection: 'Занабазарын нэрэмжит Дүрслэх урлагийн музей',
    credit: { author: 'Wikimedia Commons (Н. Цүлтэм, «Искусство Монголии», 1986)', license: PUBLIC_DOMAIN, sourceUrl: commons('Sharav bogd khan.jpg') },
    about:
      'VIII Богд Жавзандамба хутагтын хөрөг. Шаравын хамгийн алдартай бүтээлүүдийн нэг бөгөөд хатан Дондогдулмын хөрөгтэй хос болдог.',
    context:
      'Богд хаан 1911–1924 онд Монголын Богд хаант улсын хаан байв. Түвдийн буддын шашны шатлалд Далай лам, Банчин богдын дараа ордог VIII Жавзандамба хутагт юм.',
    image: img('bogd-khan', 796, 1000),
    hotspots: [
      { id: 'clock', x: 7, y: 35, title: 'Цаг', text: 'Зүүн талд европ маягийн ханын цаг байрлана.' },
      { id: 'feathers', x: 18, y: 48, title: 'Тогосын өд', text: 'Ваартай тогосын өд хөргийн дэвсгэрт тод өнгө нэмнэ.' },
      { id: 'table', x: 66, y: 67, title: 'Ширээн дээрх эд зүйлс', text: 'Өмнөх ширээн дээр тахилын эд зүйлс тавьжээ. Нүүр, гарыг бодитой сүүдэрлэлтээр зурсан нь Шаравын онцлог.' },
    ],
    relatedIds: ['dondogdulam', 'one-day'],
    lot: { lotNumber: 3, startPrice: 12_000_000, increment: 500_000, startOffsetMin: -60, endOffsetMin: 1560 },
  },
  {
    id: 'dondogdulam',
    title: 'Их дагина Дондогдулам',
    artistId: 'sharav',
    dateLabel: '1924 оноос өмнө',
    sortYear: null,
    kind: 'painting',
    medium: null,
    dimensions: null,
    collection: 'Занабазарын нэрэмжит Дүрслэх урлагийн музей',
    credit: { author: 'Wikimedia Commons (Н. Цүлтэм, «Искусство Монголии», 1986)', license: PUBLIC_DOMAIN, sourceUrl: commons('Sharav dondogdulam.jpg') },
    about: 'Богд хааны хатан Цэндийн Дондогдулмын хөрөг. Богд хааны хөрөгтэй хос бүтээл.',
    context: 'Дондогдулам (1876–1923) Богд хааны хатан байсан бөгөөд түүнийг Цагаан дарь эхийн хувилгаан хэмээн шүтдэг байжээ.',
    image: img('dondogdulam', 838, 1000),
    hotspots: [
      { id: 'crown', x: 51, y: 17, title: 'Титэм', text: 'Алтан титэм, сувдан унжлагууд хатны зэрэг дэвийг илтгэнэ.' },
      { id: 'pearls', x: 40, y: 48, title: 'Сувдан унжлага', text: 'Титмээс мөр хүртэл унжсан сувдан чимэглэлийг нэг бүрчлэн зуржээ.' },
      { id: 'clock', x: 5, y: 45, title: 'Цаг', text: 'Богд хааны хөрөгтэй адил зүүн талд ханын цаг дүрслэгдсэн.' },
    ],
    relatedIds: ['bogd-khan', 'white-tara-thangka'],
    lot: { lotNumber: 4, startPrice: 9_000_000, increment: 500_000, startOffsetMin: -4320, endOffsetMin: -300 },
  },
  {
    id: 'green-tara',
    title: 'Ногоон дарь эх (хэсэг)',
    artistId: 'sharav',
    dateLabel: '1940 оноос өмнө',
    sortYear: null,
    kind: 'painting',
    medium: null,
    dimensions: null,
    collection: null,
    credit: { author: 'Wikimedia Commons', license: PUBLIC_DOMAIN, sourceUrl: commons('Marzan Sharav Green Tara.jpg') },
    about: 'Шаравын зурсан Ногоон дарь эхийн зургийн хэсэг. Шашны уламжлалт дүрслэлийг нарийн хээ, зөөлөн өнгөөр гүйцэтгэжээ.',
    context: 'Дарь эх нь Махаяна, Важраяна буддизмд онцгой хүндэтгэдэг бурхан бөгөөд амьтдыг аюулаас аварч хамгаалагч гэж үздэг.',
    image: img('green-tara', 1762, 2400),
    hotspots: [
      { id: 'face', x: 49, y: 16, title: 'Нүүр', text: 'Ногоон өнгийн бие, тайван төрх дүрийн гол онцлог.' },
      { id: 'flowers', x: 87, y: 35, title: 'Цэцэгс', text: 'Хоёр талд цэцэгсийг нарийн шугамаар зуржээ.' },
    ],
    relatedIds: ['white-tara-thangka', 'white-tara-sculpture'],
    lot: { lotNumber: 5, startPrice: 5_000_000, increment: 250_000, startOffsetMin: 4, endOffsetMin: 2880 },
  },
];
