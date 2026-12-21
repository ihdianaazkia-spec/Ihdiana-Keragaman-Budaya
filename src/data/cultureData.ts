import {
  CultureCategory,
  CultureItem,
  HuntChallenge,
  MapChallengeItem,
  QuizQuestion,
  RegionId,
  RegionInfo,
} from '../types/game';

export const ASSETS = {
  bgGate: '/assets/aistudio/IMG_7066_eb7ec990.jpeg',
  bgHome: '/assets/aistudio/IMG_7067_fe148885.jpeg',
  bgMap: '/assets/aistudio/IMG_7068_a6ffe886.jpeg',
  bgGallery: '/assets/aistudio/IMG_7069_cb159c21.jpeg',
  bgFestival: '/assets/aistudio/IMG_7070_61645346.jpeg',

  playerGirl: '/assets/game/player_girl.png',
  playerBoy: '/assets/game/player_boy.png',

  npcPemandu: '/assets/game/npc_pemandu.png',
  npcGaleri: '/assets/game/npc_galeri.png',
  npcFestival: '/assets/game/npc_festival.png',

  rewardChest: '/assets/game/reward_chest.png',
  rewardCoin: '/assets/game/reward_coin.png',
  rewardStar: '/assets/game/reward_star.png',
  rewardBadge: '/assets/game/reward_badge.png',
  rewardBook: '/assets/game/reward_book.png',
} as const;

export const CATEGORY_LABELS: Record<CultureCategory, string> = {
  rumah: 'Rumah Adat',
  pakaian: 'Pakaian Adat',
  tarian: 'Tarian Tradisional',
  musik: 'Alat Musik Tradisional',
};

export const CATEGORY_ORDER: CultureCategory[] = ['rumah', 'pakaian', 'tarian', 'musik'];

export const REGIONS: RegionInfo[] = [
  {
    id: 'sumbar',
    name: 'Sumatera Barat',
    shortName: 'Sumatera Barat',
    tagline: 'Ranah Minang',
    accentColor: '#C2410C',
    bgTint: 'rgba(194, 65, 12, 0.10)',
    mapX: 11.8,
    mapY: 31.5,
    greeting:
      'Selamat datang di sudut budaya Sumatera Barat! Mari amati bentuk atapnya yang melengkung indah, busana songket merah, tari piring yang lincah, dan alunan saluang.',
    miniQuiz: {
      question: 'Apa ciri khas utama atap Rumah Gadang dari Sumatera Barat?',
      options: [
        'Melengkung lancip seperti tanduk kerbau',
        'Berbentuk kubah bundar dari jerami',
        'Berbentuk limas datar tanpa sudut',
      ],
      correctIndex: 0,
      explanation:
        'Atap Rumah Gadang disebut gonjong karena ujungnya melengkung lancip menyerupai tanduk kerbau.',
    },
  },
  {
    id: 'jateng',
    name: 'Jawa Tengah',
    shortName: 'Jawa Tengah',
    tagline: 'Jantung Budaya Jawa',
    accentColor: '#A16207',
    bgTint: 'rgba(161, 98, 7, 0.10)',
    mapX: 30.8,
    mapY: 73.5,
    greeting:
      'Salam hangat dari Jawa Tengah! Di sini kamu dapat mengenal rumah joglo yang kokoh, pakaian jawi jangkep, tari gambyong yang lemah lembut, dan musik gamelan.',
    miniQuiz: {
      question: 'Alat musik tradisional apa yang dimainkan bersama-sama dan berasal dari tradisi Jawa?',
      options: ['Saluang', 'Gamelan', 'Tifa'],
      correctIndex: 1,
      explanation:
        'Gamelan adalah ansambel alat musik perkusi yang banyak dimainkan di Jawa Tengah, Yogyakarta, dan Bali.',
    },
  },
  {
    id: 'bali',
    name: 'Bali',
    shortName: 'Bali',
    tagline: 'Pulau Dewata',
    accentColor: '#BE123C',
    bgTint: 'rgba(190, 18, 60, 0.09)',
    mapX: 46.8,
    mapY: 75.5,
    greeting:
      'Om Swastiastu! Selamat datang di Galeri Bali! Yuk kenali arsitektur gapura candi bentar, kemegahan Payas Agung, serunya Tari Kecak, dan merdunya bunyi Rindik bambu.',
    miniQuiz: {
      question: 'Bahan utama untuk membuat alat musik Rindik dari Bali adalah...',
      options: ['Bambu', 'Kulit kerbau', 'Besi tempa'],
      correctIndex: 0,
      explanation:
        'Rindik dibuat dari deretan tabung bambu yang dipukul lembut menggunakan dua alat pemukul kayu.',
    },
  },
  {
    id: 'kaltim',
    name: 'Kalimantan Timur',
    shortName: 'Kalimantan Timur',
    tagline: 'Bumi Etam',
    accentColor: '#0F766E',
    bgTint: 'rgba(15, 118, 110, 0.10)',
    mapX: 45.2,
    mapY: 45.8,
    greeting:
      'Selamat datang di sudut budaya Kalimantan Timur! Lihatlah rumah panggung panjang Lamin, ukiran manik-manik Ta’a dan Sapei Sapaq, Tari Gong, serta alunan Sampe.',
    miniQuiz: {
      question: 'Bagaimana cara memainkan alat musik tradisional Sampe?',
      options: ['Ditiup', 'Dipetik', 'Digoyang'],
      correctIndex: 1,
      explanation:
        'Sampe adalah alat musik berdawai kayu khas masyarakat Dayak yang dimainkan dengan cara dipetik.',
    },
  },
  {
    id: 'sulsel',
    name: 'Sulawesi Selatan',
    shortName: 'Sulawesi Selatan',
    tagline: 'Negeri Angin Mammiri',
    accentColor: '#B45309',
    bgTint: 'rgba(180, 83, 9, 0.10)',
    mapX: 56.5,
    mapY: 53.5,
    greeting:
      'Selamat datang di sudut budaya Sulawesi Selatan! Mari jelajahi rumah Tongkonan yang megah, Baju Bodo yang cerah, Tari Pakarena dengan kipasnya, dan Kecapi berbentuk perahu.',
    miniQuiz: {
      question: 'Benda apa yang biasa dibawa penari saat menampilkan Tari Pakarena?',
      options: ['Piring keramik', 'Kipas lipat', 'Bulu burung'],
      correctIndex: 1,
      explanation:
        'Tari Pakarena dikenal dengan gerakan lembut sambil memainkan kipas lipat sebagai pelengkap tarian.',
    },
  },
  {
    id: 'papua',
    name: 'Papua',
    shortName: 'Papua',
    tagline: 'Bumi Cenderawasih',
    accentColor: '#0369A1',
    bgTint: 'rgba(3, 105, 161, 0.10)',
    mapX: 85.2,
    mapY: 49.5,
    greeting:
      'Halo sahabat dari Timur Indonesia! Selamat datang di sudut budaya Papua. Mari kenali rumah Honai yang hangat, pakaian tradisional Papua, Tari Yospan yang ceria, dan tabuhan Tifa.',
    miniQuiz: {
      question: 'Mengapa atap Rumah Honai dibuat rendah dan bundar?',
      options: [
        'Agar tetap hangat di daerah pegunungan yang sejuk',
        'Agar bisa mengapung di atas sungai',
        'Agar mudah dipindahkan memakai roda',
      ],
      correctIndex: 0,
      explanation:
        'Bentuk Honai yang bundar dan beratap jerami membantu menahan suhu hangat di wilayah pegunungan Papua.',
    },
  },
];

export const REGION_MAP: Record<RegionId, RegionInfo> = REGIONS.reduce(
  (acc, r) => {
    acc[r.id] = r;
    return acc;
  },
  {} as Record<RegionId, RegionInfo>
);

export const CULTURE_ITEMS: CultureItem[] = [
  // SUMATERA BARAT
  {
    id: 'rumah_sumbar',
    regionId: 'sumbar',
    category: 'rumah',
    name: 'Rumah Gadang',
    origin: 'Sumatera Barat',
    image: '/assets/game/rumah_sumbar.png',
    description:
      'Rumah adat masyarakat Minangkabau di Sumatera Barat yang dibangun berbentuk panggung dari kayu. Ciri khasnya adalah atap melengkung runcing yang disebut gonjong.',
    funFact: 'Rumah Gadang juga sering menjadi tempat berkumpul dan musyawarah keluarga besar.',
    clue: 'Rumah panggung beratap lancip menyerupai tanduk kerbau dari Sumatera Barat.',
  },
  {
    id: 'pakaian_sumbar',
    regionId: 'sumbar',
    category: 'pakaian',
    name: 'Bundo Kanduang',
    origin: 'Sumatera Barat',
    image: '/assets/game/pakaian_sumbar.png',
    description:
      'Pakaian adat perempuan Minangkabau yang terkenal dengan hiasan kepala tingkuluak tanduak dan kain tenun songket berwarna cerah serta sulaman benang emas.',
    funFact: 'Bentuk hiasan kepalanya menyerupai atap gonjong Rumah Gadang.',
    clue: 'Pakaian adat merah keemasan dengan penutup kepala berbentuk tanduk dari Sumatera Barat.',
  },
  {
    id: 'tarian_sumbar',
    regionId: 'sumbar',
    category: 'tarian',
    name: 'Tari Piring',
    origin: 'Sumatera Barat',
    image: '/assets/game/tarian_sumbar.png',
    description:
      'Tarian tradisional yang berasal dari Sumatera Barat. Penarinya mengayunkan piring di kedua telapak tangan dengan gerakan cepat, lincah, dan seimbang.',
    funFact: 'Dahulu Tari Piring ditampilkan sebagai ungkapan rasa syukur setelah musim panen.',
    clue: 'Tarian lincah dari Sumatera Barat yang penarinya membawa dua piring di tangan.',
  },
  {
    id: 'musik_sumbar',
    regionId: 'sumbar',
    category: 'musik',
    name: 'Saluang',
    origin: 'Sumatera Barat',
    image: '/assets/game/musik_sumbar.png',
    description:
      'Alat musik tiup tradisional dari bambu tipis khas Minangkabau di Sumatera Barat. Suaranya lembut dan mendayu ketika dimainkan dengan napas teratur.',
    funFact: 'Saluang memiliki beberapa lubang nada dan tidak menggunakan tutup di ujungnya.',
    clue: 'Alat musik tradisional dari Sumatera Barat yang dimainkan dengan cara ditiup.',
  },

  // JAWA TENGAH
  {
    id: 'rumah_jateng',
    regionId: 'jateng',
    category: 'rumah',
    name: 'Rumah Joglo',
    origin: 'Jawa Tengah',
    image: '/assets/game/rumah_jateng.png',
    description:
      'Rumah tradisional yang banyak ditemukan di Jawa Tengah dan sekitarnya. Atapnya menjulang di bagian tengah dan ditopang empat tiang utama bernama soko guru.',
    funFact: 'Bagian depan yang terbuka (pendopo) biasa digunakan untuk menyambut tamu.',
    clue: 'Rumah kayu Jawa Tengah yang atap tengahnya tinggi menyerupai gunung.',
  },
  {
    id: 'pakaian_jateng',
    regionId: 'jateng',
    category: 'pakaian',
    name: 'Jawi Jangkep',
    origin: 'Jawa Tengah',
    image: '/assets/game/pakaian_jateng.png',
    description:
      'Pakaian adat pria dari tradisi Jawa Tengah yang terdiri dari baju beskap, kain batik jarik, blangkon di kepala, serta keris yang diselipkan di bagian belakang.',
    funFact: 'Motif kain batik yang dipakai sering memiliki makna doa dan kebaikan.',
    clue: 'Pakaian adat Jawa Tengah lengkap dengan beskap gelap, blangkon, dan kain batik.',
  },
  {
    id: 'tarian_jateng',
    regionId: 'jateng',
    category: 'tarian',
    name: 'Tari Gambyong',
    origin: 'Jawa Tengah',
    image: '/assets/game/tarian_jateng.png',
    description:
      'Tarian tradisional yang berkembang di Jawa Tengah dengan gerakan halus dan anggun. Penari biasanya mengenakan kebaya serta selendang kuning atau hijau.',
    funFact: 'Tari Gambyong sering ditampilkan untuk menyambut tamu kehormatan.',
    clue: 'Tarian anggun dari Jawa Tengah yang penarinya melambaikan selendang panjang.',
  },
  {
    id: 'musik_jateng',
    regionId: 'jateng',
    category: 'musik',
    name: 'Gamelan',
    origin: 'Jawa Tengah',
    image: '/assets/game/musik_jateng.png',
    description:
      'Kumpulan alat musik tradisional seperti bonang, gong, saron, dan kendang yang dimainkan secara bersama-sama. Gamelan berkembang luas di Jawa dan beberapa daerah lain.',
    funFact: 'Bermain gamelan melatih kerja sama karena setiap pemain harus saling mendengar.',
    clue: 'Seperangkat alat musik perkusi berderet dari Jawa Tengah yang dimainkan dengan cara ditabuh.',
  },

  // BALI
  {
    id: 'rumah_bali',
    regionId: 'bali',
    category: 'rumah',
    name: 'Rumah Tradisional Bali',
    origin: 'Bali',
    image: '/assets/game/rumah_bali.png',
    description:
      'Hunian tradisional masyarakat Bali yang biasanya terdiri dari beberapa bangunan terpisah di dalam satu pekarangan berpagar dan berpintu gerbang ukiran batu.',
    funFact: 'Pintu gerbang kembar yang terbelah simetris di bagian depan disebut candi bentar.',
    clue: 'Kompleks rumah dari Bali yang dilengkapi gerbang ukiran batu kembar.',
  },
  {
    id: 'pakaian_bali',
    regionId: 'bali',
    category: 'pakaian',
    name: 'Payas Agung',
    origin: 'Bali',
    image: '/assets/game/pakaian_bali.png',
    description:
      'Busana adat mewah dari Bali yang dihiasi mahkota emas tinggi, kain songket atau prada berkilau, serta selendang cerah. Biasa dipakai pada upacara penting.',
    funFact: 'Warna emas, merah, dan kuning pada Payas Agung melambangkan kemuliaan dan kegembiraan.',
    clue: 'Pakaian adat Bali dengan mahkota emas megah dan kain bernuansa merah keemasan.',
  },
  {
    id: 'tarian_bali',
    regionId: 'bali',
    category: 'tarian',
    name: 'Tari Kecak',
    origin: 'Bali',
    image: '/assets/game/tarian_bali.png',
    description:
      'Tarian terkenal dari Bali yang dibawakan secara berkelompok dengan iringan seruan suara "cak-cak-cak" secara kompak tanpa alat musik pengiring.',
    funFact: 'Penari biasanya mengenakan kain bermotif kotak-kotak hitam putih bernama poleng.',
    clue: 'Tarian Bali yang terkenal dengan seruan suara "cak!" dan kain kotak hitam putih.',
  },
  {
    id: 'musik_bali',
    regionId: 'bali',
    category: 'musik',
    name: 'Rindik',
    origin: 'Bali',
    image: '/assets/game/musik_bali.png',
    description:
      'Alat musik tradisional Bali yang terbuat dari potongan bambu disusun berderet di atas rangka kayu ukir dan dimainkan dengan cara dipukul lembut.',
    funFact: 'Suara Rindik yang menenangkan sering mengiringi pertunjukan tari dan acara ramah tamah.',
    clue: 'Alat musik bambu berderet dari Bali yang dimainkan dengan dua pemukul.',
  },

  // PAPUA
  {
    id: 'rumah_papua',
    regionId: 'papua',
    category: 'rumah',
    name: 'Honai',
    origin: 'Papua',
    image: '/assets/game/rumah_papua.png',
    description:
      'Rumah adat berbentuk bundar yang banyak ditemukan di wilayah pegunungan Papua. Dindingnya dari kayu dan atapnya berupa kubah tebal dari jerami atau ilalang.',
    funFact: 'Pintu Honai sengaja dibuat kecil agar udara dingin pegunungan tidak mudah masuk.',
    clue: 'Rumah bundar beratap jerami menyerupai jamur dari daerah pegunungan Papua.',
  },
  {
    id: 'pakaian_papua',
    regionId: 'papua',
    category: 'pakaian',
    name: 'Pakaian Tradisional Papua',
    origin: 'Papua',
    image: '/assets/game/pakaian_papua.png',
    description:
      'Busana tradisional dari Papua yang memadukan bahan alam seperti serat daun sagu kering, kalung kerang atau taring hias, serta mahkota bulu burung.',
    funFact: 'Ornamen alami ini mencerminkan kedekatan masyarakat Papua dengan alam sekitar.',
    clue: 'Pakaian adat Papua dengan rok serat alami dan hiasan kepala bulu burung.',
  },
  {
    id: 'tarian_papua',
    regionId: 'papua',
    category: 'tarian',
    name: 'Tari Yospan',
    origin: 'Papua',
    image: '/assets/game/tarian_papua.png',
    description:
      'Tari Yospan (Yosim Pancar) adalah tarian pergaulan yang berasal dari Papua. Gerakannya penuh semangat, lincah, dan menggambarkan persahabatan serta sukacita.',
    funFact: 'Tari Yospan sering ditarikan bersama-sama saat menyambut tamu di Papua.',
    clue: 'Tarian penuh semangat dari Papua yang melambangkan kegembiraan dan persahabatan.',
  },
  {
    id: 'musik_papua',
    regionId: 'papua',
    category: 'musik',
    name: 'Tifa',
    origin: 'Papua',
    image: '/assets/game/musik_papua.png',
    description:
      'Alat musik pukul berbentuk tabung kayu berukir yang bagian atasnya ditutup kulit hewan kering. Tifa dikenal luas di Papua dan juga di wilayah Maluku.',
    funFact: 'Ukiran pada badan Tifa melambangkan keindahan seni tradisi setempat.',
    clue: 'Alat musik pukul berbentuk tabung kayu berukir dari Papua.',
  },

  // SULAWESI SELATAN
  {
    id: 'rumah_sulsel',
    regionId: 'sulsel',
    category: 'rumah',
    name: 'Tongkonan',
    origin: 'Sulawesi Selatan',
    image: '/assets/game/rumah_sulsel.png',
    description:
      'Rumah adat masyarakat Toraja di Sulawesi Selatan yang memiliki atap melengkung menyerupai perahu besar dan tiang depan berhias ukiran khas.',
    funFact: 'Kata Tongkonan berarti "tempat duduk" atau tempat berkumpul keluarga.',
    clue: 'Rumah panggung Sulawesi Selatan yang atapnya melengkung seperti perahu.',
  },
  {
    id: 'pakaian_sulsel',
    regionId: 'sulsel',
    category: 'pakaian',
    name: 'Baju Bodo',
    origin: 'Sulawesi Selatan',
    image: '/assets/game/pakaian_sulsel.png',
    description:
      'Pakaian tradisional perempuan suku Bugis-Makassar di Sulawesi Selatan yang berbentuk segi empat berlengan pendek dengan kain sarung sutra kotak-kotak.',
    funFact: 'Baju Bodo termasuk salah satu busana tradisional tertua yang masih lestari di Indonesia.',
    clue: 'Baju tradisional berlengan pendek dengan sarung kotak-kotak dari Sulawesi Selatan.',
  },
  {
    id: 'tarian_sulsel',
    regionId: 'sulsel',
    category: 'tarian',
    name: 'Tari Pakarena',
    origin: 'Sulawesi Selatan',
    image: '/assets/game/tarian_sulsel.png',
    description:
      'Tarian tradisional yang berasal dari Sulawesi Selatan. Penarinya bergerak dengan tenang dan anggun sambil memainkan kipas sebagai ciri khas gerakan.',
    funFact: 'Gerakan lembut penari menggambarkan sikap santun dan ketenangan hati.',
    clue: 'Tarian anggun dari Sulawesi Selatan yang penarinya memegang kipas lipat.',
  },
  {
    id: 'musik_sulsel',
    regionId: 'sulsel',
    category: 'musik',
    name: 'Kecapi',
    origin: 'Sulawesi Selatan',
    image: '/assets/game/musik_sulsel.png',
    description:
      'Alat musik petik tradisional Sulawesi Selatan yang badannya terbuat dari kayu berbentuk menyerupai perahu kecil dengan dua senar atau lebih.',
    funFact: 'Bentuk perahu dipilih karena masyarakat Bugis-Makassar terkenal sebagai pelaut ulung.',
    clue: 'Alat musik petik berbentuk perahu dari Sulawesi Selatan.',
  },

  // KALIMANTAN TIMUR
  {
    id: 'rumah_kaltim',
    regionId: 'kaltim',
    category: 'rumah',
    name: 'Lamin',
    origin: 'Kalimantan Timur',
    image: '/assets/game/rumah_kaltim.png',
    description:
      'Rumah panjang tradisional suku Dayak di Kalimantan Timur yang dibangun tinggi di atas tiang kayu ulin. Dindingnya dihiasi ukiran dan warna khas Dayak.',
    funFact: 'Satu rumah Lamin dapat dihuni bersama oleh puluhan keluarga dalam suasana rukun.',
    clue: 'Rumah panggung panjang berhias ukiran warna-warni khas Kalimantan Timur.',
  },
  {
    id: 'pakaian_kaltim',
    regionId: 'kaltim',
    category: 'pakaian',
    name: 'Ta’a dan Sapei Sapaq',
    origin: 'Kalimantan Timur',
    image: '/assets/game/pakaian_kaltim.png',
    description:
      'Pakaian adat suku Dayak di Kalimantan Timur. Ta’a untuk perempuan berupa rompi dan rok beludru bermotif manik-manik, sedangkan Sapei Sapaq dikenakan laki-laki.',
    funFact: 'Motif warna kuning, merah, dan putih pada manik-maniknya melambangkan keberanian dan harapan.',
    clue: 'Pakaian adat berbahan beludru hitam berhias manik-manik dari Kalimantan Timur.',
  },
  {
    id: 'tarian_kaltim',
    regionId: 'kaltim',
    category: 'tarian',
    name: 'Tari Gong',
    origin: 'Kalimantan Timur',
    image: '/assets/game/tarian_kaltim.png',
    description:
      'Tarian tradisional Dayak dari Kalimantan Timur. Penari bergerak lemah lembut membawa rangkaian bulu burung enggang sambil sesekali berdiri di atas gong.',
    funFact: 'Rangkaian bulu di tangan penari melambangkan keagungan dan keluwesan.',
    clue: 'Tarian Kalimantan Timur yang penarinya memegang hiasan kipas bulu burung.',
  },
  {
    id: 'musik_kaltim',
    regionId: 'kaltim',
    category: 'musik',
    name: 'Sampe',
    origin: 'Kalimantan Timur',
    image: '/assets/game/musik_kaltim.png',
    description:
      'Alat musik petik berdawai khas suku Dayak di Kalimantan Timur. Badannya terbuat dari kayu yang dihiasi ukiran indah bermotif tumbuhan dan alam.',
    funFact: 'Sampe sering dimainkan untuk mengiringi tari tradisional dan acara kebersamaan.',
    clue: 'Alat musik petik kayu berukir khas suku Dayak dari Kalimantan Timur.',
  },
];

export const ITEM_MAP: Record<string, CultureItem> = CULTURE_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, CultureItem>
);

export function getItemsByRegion(regionId: RegionId): CultureItem[] {
  return CULTURE_ITEMS.filter((i) => i.regionId === regionId);
}

export function getItemsByCategory(category: CultureCategory): CultureItem[] {
  return CULTURE_ITEMS.filter((i) => i.category === category);
}

// MISI 1: PEMBURU BUDAYA (6 challenges inside Festival Nusantara scene)
export const HUNT_CHALLENGES: HuntChallenge[] = [
  {
    id: 'hunt_1',
    targetItemId: 'musik_sumbar',
    clue: 'Temukan alat musik tradisional dari Sumatera Barat yang dimainkan dengan cara ditiup!',
    hint: 'Cari seruling bambu tipis yang terselip di dekat gerai kiri atau panggung utama.',
    placements: [
      { itemId: 'musik_sumbar', x: 22.5, y: 61, size: 7.5, rotate: -14 },
      { itemId: 'musik_papua', x: 74.5, y: 68, size: 6.8, rotate: 10 },
      { itemId: 'musik_bali', x: 54, y: 58.5, size: 8.5, rotate: -2 },
      { itemId: 'rumah_papua', x: 86, y: 74, size: 8.5, rotate: 0 },
    ],
  },
  {
    id: 'hunt_2',
    targetItemId: 'musik_papua',
    clue: 'Temukan alat musik pukul berbentuk tabung kayu berukir dari Papua!',
    hint: 'Bentuknya seperti gendang berdiri berwarna cokelat merah. Lihat di sekitar gerai kanan!',
    placements: [
      { itemId: 'musik_papua', x: 84, y: 64.5, size: 7.2, rotate: -8 },
      { itemId: 'musik_kaltim', x: 37, y: 60.5, size: 8.2, rotate: 18 },
      { itemId: 'musik_sulsel', x: 16, y: 73, size: 9, rotate: -6 },
      { itemId: 'tarian_bali', x: 63, y: 57, size: 6.5, rotate: 0 },
    ],
  },
  {
    id: 'hunt_3',
    targetItemId: 'tarian_sumbar',
    clue: 'Temukan penari tradisional dari Sumatera Barat yang membawa dua piring!',
    hint: 'Dia memakai busana merah keemasan dan berdiri dekat tiang panggung tengah!',
    placements: [
      { itemId: 'tarian_sumbar', x: 46, y: 56, size: 7.6, rotate: 0 },
      { itemId: 'tarian_sulsel', x: 79, y: 59, size: 7.2, rotate: 0 },
      { itemId: 'tarian_jateng', x: 13.5, y: 64, size: 7.2, rotate: 0 },
      { itemId: 'pakaian_bali', x: 66, y: 71, size: 6.2, rotate: 0 },
    ],
  },
  {
    id: 'hunt_4',
    targetItemId: 'rumah_papua',
    clue: 'Temukan miniatur rumah adat bundar beratap jerami dari daerah pegunungan Papua!',
    hint: 'Atapnya seperti kubah jerami cokelat keemasan, terselip di depan meja kiri!',
    placements: [
      { itemId: 'rumah_papua', x: 18, y: 72, size: 9.5, rotate: 0 },
      { itemId: 'rumah_sumbar', x: 82, y: 72, size: 9.5, rotate: 0 },
      { itemId: 'rumah_sulsel', x: 52, y: 68, size: 9.2, rotate: 0 },
      { itemId: 'musik_jateng', x: 34, y: 57, size: 8.5, rotate: 0 },
    ],
  },
  {
    id: 'hunt_5',
    targetItemId: 'pakaian_sumbar',
    clue: 'Temukan pakaian adat merah keemasan dengan penutup kepala berbentuk tanduk!',
    hint: 'Perhatikan pajangan busana adat di sebelah kanan area festival.',
    placements: [
      { itemId: 'pakaian_sumbar', x: 75.5, y: 61, size: 6.8, rotate: 0 },
      { itemId: 'pakaian_kaltim', x: 25, y: 62, size: 6.5, rotate: 0 },
      { itemId: 'pakaian_jateng', x: 50, y: 55, size: 6.4, rotate: 0 },
      { itemId: 'musik_bali', x: 40, y: 75, size: 9, rotate: 4 },
    ],
  },
  {
    id: 'hunt_6',
    targetItemId: 'musik_kaltim',
    clue: 'Temukan alat musik petik kayu berukir khas suku Dayak dari Kalimantan Timur!',
    hint: 'Bentuknya ramping memanjang dengan senar dan ukiran Dayak, ada di dekat panggung kiri.',
    placements: [
      { itemId: 'musik_kaltim', x: 31, y: 69, size: 9.2, rotate: -10 },
      { itemId: 'musik_sulsel', x: 71, y: 72, size: 9.2, rotate: 8 },
      { itemId: 'musik_jateng', x: 58, y: 58, size: 8.8, rotate: 0 },
      { itemId: 'rumah_bali', x: 14, y: 60, size: 9, rotate: 0 },
    ],
  },
];

// MISI 3: TANTANGAN PETA NUSANTARA
export const MAP_CHALLENGES: MapChallengeItem[] = [
  {
    id: 'mc_1',
    itemId: 'tarian_sumbar',
    question: 'Di daerah manakah Tari Piring berasal?',
    hint: 'Lihat pulau paling barat (Sumatera) dengan atap gonjong runcing.',
    targetRegionId: 'sumbar',
  },
  {
    id: 'mc_2',
    itemId: 'rumah_sulsel',
    question: 'Di pulau dan provinsi manakah rumah adat Tongkonan berasal?',
    hint: 'Perhatikan pulau berbentuk huruf "K" di tengah Nusantara.',
    targetRegionId: 'sulsel',
  },
  {
    id: 'mc_3',
    itemId: 'musik_bali',
    question: 'Klik wilayah asal alat musik bambu Rindik!',
    hint: 'Pulau kecil indah tepat di sebelah timur Pulau Jawa.',
    targetRegionId: 'bali',
  },
  {
    id: 'mc_4',
    itemId: 'rumah_papua',
    question: 'Di wilayah timur manakah Rumah Honai banyak ditemukan?',
    hint: 'Cari pulau besar paling timur yang memiliki puncak salju.',
    targetRegionId: 'papua',
  },
  {
    id: 'mc_5',
    itemId: 'pakaian_kaltim',
    question: 'Dari manakah pakaian adat Ta’a dan Sapei Sapaq berasal?',
    hint: 'Pulau besar berhutan hijau di bagian tengah utara Indonesia.',
    targetRegionId: 'kaltim',
  },
  {
    id: 'mc_6',
    itemId: 'musik_jateng',
    question: 'Tunjuk salah satu pusat berkembangnya rumah Joglo dan musik Gamelan!',
    hint: 'Terletak di bagian tengah Pulau Jawa.',
    targetRegionId: 'jateng',
  },
];

// 10 SOAL EVALUASI AKHIR
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    type: 'daerah_asal',
    typeLabel: 'Daerah Asal Budaya',
    question: 'Rumah adat yang memiliki atap melengkung runcing disebut Rumah Gadang. Dari daerah manakah rumah adat ini berasal?',
    image: '/assets/game/rumah_sumbar.png',
    options: ['Sumatera Barat', 'Kalimantan Timur', 'Papua', 'Sulawesi Selatan'],
    correctAnswer: 'Sumatera Barat',
    explanation: 'Rumah Gadang adalah rumah adat masyarakat Minangkabau di Sumatera Barat dengan atap gonjong.',
  },
  {
    id: 'q2',
    type: 'gambar_nama',
    typeLabel: 'Tebak Gambar',
    question: 'Apa nama alat musik tradisional dari Bali pada gambar ini?',
    image: '/assets/game/musik_bali.png',
    options: ['Rindik', 'Saluang', 'Tifa', 'Sampe'],
    correctAnswer: 'Rindik',
    explanation: 'Rindik adalah alat musik bambu dari Bali yang dimainkan dengan cara dipukul lembut menggunakan dua pemukul.',
  },
  {
    id: 'q3',
    type: 'pilihan_ganda',
    typeLabel: 'Pilihan Ganda',
    question: 'Mengapa rumah adat Honai di daerah pegunungan Papua dibuat bundar dan beratap jerami tebal?',
    image: '/assets/game/rumah_papua.png',
    options: [
      'Agar membantu menjaga suhu ruangan tetap hangat',
      'Agar dapat dipindahkan ke tengah laut',
      'Agar lebih cepat terbawa angin kencang',
      'Agar atapnya selalu basah saat musim hujan',
    ],
    correctAnswer: 'Agar membantu menjaga suhu ruangan tetap hangat',
    explanation: 'Desain Honai yang bundar dan rendah membantu menahan kehangatan di daerah pegunungan Papua yang dingin.',
  },
  {
    id: 'q4',
    type: 'gambar_nama',
    typeLabel: 'Tebak Gambar',
    question: 'Perhatikan pakaian adat pada gambar. Apa nama pakaian tradisional dari Sulawesi Selatan ini?',
    image: '/assets/game/pakaian_sulsel.png',
    options: ['Baju Bodo', 'Bundo Kanduang', 'Payas Agung', 'Jawi Jangkep'],
    correctAnswer: 'Baju Bodo',
    explanation: 'Baju Bodo merupakan pakaian tradisional perempuan Bugis-Makassar dari Sulawesi Selatan yang dipadukan dengan sarung kotak-kotak.',
  },
  {
    id: 'q5',
    type: 'jenis_budaya',
    typeLabel: 'Jenis Kebudayaan',
    question: 'Tari Yospan, Tari Gambyong, dan Tari Pakarena termasuk ke dalam jenis kebudayaan...',
    options: [
      'Tarian tradisional',
      'Rumah adat',
      'Alat musik tradisional',
      'Pakaian adat',
    ],
    correctAnswer: 'Tarian tradisional',
    explanation: 'Ketiganya merupakan contoh tarian tradisional dari Papua, Jawa Tengah, dan Sulawesi Selatan.',
  },
  {
    id: 'q6',
    type: 'daerah_asal',
    typeLabel: 'Daerah Asal Budaya',
    question: 'Rumah panggung panjang bernama Lamin dan alat musik petik Sampe berasal dari provinsi...',
    image: '/assets/game/rumah_kaltim.png',
    options: ['Kalimantan Timur', 'Bali', 'Jawa Tengah', 'Sumatera Barat'],
    correctAnswer: 'Kalimantan Timur',
    explanation: 'Rumah Lamin dan alat musik Sampe merupakan bagian dari kekayaan budaya suku Dayak di Kalimantan Timur.',
  },
  {
    id: 'q7',
    type: 'pilihan_ganda',
    typeLabel: 'Pilihan Ganda',
    question: 'Alat musik tradisional apa dari Sumatera Barat yang dimainkan dengan cara ditiup?',
    image: '/assets/game/musik_sumbar.png',
    options: ['Saluang', 'Kecapi', 'Gamelan', 'Tifa'],
    correctAnswer: 'Saluang',
    explanation: 'Saluang adalah alat musik tiup dari bambu tipis khas Minangkabau di Sumatera Barat.',
  },
  {
    id: 'q8',
    type: 'jenis_budaya',
    typeLabel: 'Jenis Kebudayaan',
    question: 'Manakah kelompok benda berikut yang semuanya merupakan alat musik tradisional?',
    options: [
      'Gamelan, Tifa, dan Kecapi',
      'Honai, Tongkonan, dan Lamin',
      'Baju Bodo, Jawi Jangkep, dan Payas Agung',
      'Tari Piring, Tari Kecak, dan Tari Gong',
    ],
    correctAnswer: 'Gamelan, Tifa, dan Kecapi',
    explanation: 'Gamelan (Jawa Tengah), Tifa (Papua), dan Kecapi (Sulawesi Selatan) adalah contoh alat musik tradisional.',
  },
  {
    id: 'q9',
    type: 'sikap',
    typeLabel: 'Sikap Menghargai Keberagaman',
    question: 'Saat temanmu berasal dari daerah berbeda dan menampilkan tarian tradisionalnya di sekolah, sikap terbaik yang harus kamu lakukan adalah...',
    options: [
      'Menonton dengan sopan, memberi tepuk tangan, dan ikut mempelajarinya',
      'Menertawakan gerakan tariannya karena terasa asing',
      'Meninggalkan tempat agar tidak perlu melihat',
      'Membandingkan bahwa hanya budaya daerah sendiri yang paling bagus',
    ],
    correctAnswer: 'Menonton dengan sopan, memberi tepuk tangan, dan ikut mempelajarinya',
    explanation: 'Menghormati dan mengapresiasi budaya teman adalah wujud nyata nilai Bhinneka Tunggal Ika dalam Pendidikan Pancasila.',
  },
  {
    id: 'q10',
    type: 'sikap',
    typeLabel: 'Sikap Menghargai Keberagaman',
    question: 'Indonesia memiliki ribuan pulau dengan rumah adat, pakaian, tarian, dan alat musik yang berbeda-beda. Hal itu seharusnya membuat kita merasa...',
    options: [
      'Bangga dan bersemangat menjaga persatuan bangsa',
      'Bingung dan saling menjauh satu sama lain',
      'Enggan mengenal budaya dari pulau lain',
      'Ingin menyeragamkan seluruh budaya menjadi satu bentuk saja',
    ],
    correctAnswer: 'Bangga dan bersemangat menjaga persatuan bangsa',
    explanation: 'Keberagaman budaya adalah kekayaan bangsa Indonesia yang patut kita banggakan, hormati, dan lestarikan bersama.',
  },
];
