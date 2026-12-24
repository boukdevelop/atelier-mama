export type PhotoCategory = "Robes" | "Cérémonie" | "Wax & Tissus" | "Broderie" | "Atelier";

export interface PhotoItem {
  src: string;
  alt: string;
  caption: string;
  category: PhotoCategory;
  crop: string;
}

export interface ServiceItem {
  number: string;
  name: string;
  description: string;
  priceFrom: string;
  leadTime: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  detail: string;
}

export interface TestimonialItem {
  quote: string;
  author: string;
  city: string;
  piece: string;
}

export const PHOTOS: PhotoItem[] = [
  {
    src: "https://images.pexels.com/photos/2983464/pexels-photo-2983464.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Robe longue sur mesure aux tons chauds portée en lumière naturelle",
    caption: "Robe fluide coupée dans le biais, taille marquée et tombé souple",
    category: "Robes",
    crop: "aspect-[3/4]",
  },
  {
    src: "https://images.pexels.com/photos/1926769/pexels-photo-1926769.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Robe de cérémonie structurée avec bustier ajusté",
    caption: "Tenue de réception, bustier baleiné et doublure en voile de coton",
    category: "Cérémonie",
    crop: "aspect-[4/5]",
  },
  {
    src: "https://images.pexels.com/photos/6192554/pexels-photo-6192554.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Tissus wax aux motifs géométriques ocre et indigo préparés sur la table",
    caption: "Sélection de pagnes wax choisis pour le raccordable des motifs",
    category: "Wax & Tissus",
    crop: "aspect-[4/3]",
  },
  {
    src: "https://images.pexels.com/photos/4620776/pexels-photo-4620776.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Fils de broderie et finitions main préparés à l'atelier",
    caption: "Broderie d'encolure et points invisibles cousus à la main",
    category: "Broderie",
    crop: "aspect-[1/1]",
  },
  {
    src: "https://images.pexels.com/photos/3738088/pexels-photo-3738088.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Coupe précise d'un tissu aux ciseaux de tailleur sur table en bois",
    caption: "Coupe à plat sur patron individuel avant le premier bâti",
    category: "Atelier",
    crop: "aspect-[4/5]",
  },
  {
    src: "https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Portrait de travail dans l'atelier de couture à Yaoundé",
    caption: "À l'établi entre deux essayages, à Yaoundé",
    category: "Atelier",
    crop: "aspect-[4/5]",
  },
  {
    src: "https://images.pexels.com/photos/5886041/pexels-photo-5886041.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Tailleur féminin sur mesure aux lignes nettes et épaules douces",
    caption: "Ensemble professionnel doublé, veste cintrée et pantalon droit",
    category: "Robes",
    crop: "aspect-[3/4]",
  },
  {
    src: "https://images.pexels.com/photos/4620624/pexels-photo-4620624.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Épinglage d'un corsage sur mannequin d'atelier",
    caption: "Moulage et réglage des pinces poitrine directement sur buste",
    category: "Cérémonie",
    crop: "aspect-[4/5]",
  },
  {
    src: "https://images.pexels.com/photos/3812433/pexels-photo-3812433.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Étoffes pliées aux teintes terre cuite, écru et indigo",
    caption: "Cotons peignés, lins lavés et soies mates pour les pièces d'été",
    category: "Wax & Tissus",
    crop: "aspect-[4/3]",
  },
  {
    src: "https://images.pexels.com/photos/4620769/pexels-photo-4620769.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Couturière piquant une couture anglaise à la machine",
    caption: "Assemblage soigné et coutures anglaises pour les tissus fins",
    category: "Atelier",
    crop: "aspect-[3/4]",
  },
  {
    src: "https://images.pexels.com/photos/3755706/pexels-photo-3755706.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Prise de mesures avec mètre ruban sur un tissu structuré",
    caption: "Relevé complet des mesures et vérification des aisances",
    category: "Broderie",
    crop: "aspect-[4/3]",
  },
  {
    src: "https://images.pexels.com/photos/3738087/pexels-photo-3738087.jpeg?auto=compress&cs=tinysrgb&w=900",
    alt: "Tracé à la craie tailleur sur une pièce de tissu sombre",
    caption: "Tracé à la craie tailleur et repères de montage avant coupe",
    category: "Wax & Tissus",
    crop: "aspect-[1/1]",
  },
];

export const SITE_CONFIG = {
  brandName: "Atelier Bonoko",
  seamstressName: "Mme Bonoko",
  metaTitle: "Atelier Bonoko — Mme Bonoko, couturière sur mesure à Yaoundé",
  metaDescription:
    "Couture sur mesure à Yaoundé avec Mme Bonoko : robes, tenues de cérémonie, pièces en wax, tailleurs professionnels et retouches finies main.",
  tagline: "Couture sur mesure & finitions main",
  city: "Yaoundé, Cameroun",
  address: "Quartier Mimboman Lycée, rue 1.812, À l'entrée Trish Boutique — Yaoundé",
  phone: "+237 6 78 64 91 68",
  whatsappNumber: "237678649168", // Chiffres uniquement pour wa.me
  email: "boukalabonoko@gmail.com",
  openingHours: [
    "Mardi – Vendredi : 9h00 – 18h30",
    "Samedi : 9h30 – 17h00",
    "Lundi : essayages sur rendez-vous",
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com/atelier.bonoko" },
    { label: "Facebook", href: "https://facebook.com/atelier.bonoko" },
    { label: "Pinterest", href: "https://pinterest.com/atelierbonoko" },
  ],
  hero: {
    eyebrow: "Atelier de couture à Yaoundé",
    headlineBefore: "Des vêtements coupés",
    headlineHighlight: "juste",
    headlineAfter: "pour votre allure.",
    intro:
      "Je façonne à la main des robes, tenues de cérémonie et pièces en wax pensées pour bouger avec vous, de la première prise de mesures jusqu'au dernier coup de fer.",
    primaryCta: "Voir mes créations",
    secondaryCta: "Prendre rendez-vous",
    mainPhotoIndex: 0,
    detailPhotoIndex: 3,
    detailNote: "Doublure coton, ourlets invisibles",
  },
  about: {
    eyebrow: "À propos de l'atelier",
    title: "Je couds depuis douze ans avec la même exigence pour l'envers que pour l'endroit.",
    paragraphs: [
      "J'ai appris la coupe à Yaoundé auprès d'une maîtresse-tailleur qui ne laissait jamais passer une pince approximative ni un motif mal raccordé. Dans mon atelier, chaque cliente a son propre patron tracé sur papier kraft : rien ne sort d'un gabarit standard.",
      "Que vous apportiez un pagne de famille, un wax hollandais, une soie ou un lin, je prends le temps d'observer le tombé du tissu, de prévoir deux essayages calmes et de terminer les ourlets, boutonnières et parementures à la main.",
    ],
    facts: [
      { label: "Expérience", value: "12 ans de coupe" },
      { label: "Confection", value: "Patron individuel" },
      { label: "Finitions", value: "Ourlets & boutons main" },
    ],
    portraitPhotoIndex: 5,
    signature: "Mme Bonoko",
    signatureNote: "À l'atelier depuis 2014",
  },
  services: [
    {
      number: "01",
      name: "Robes sur mesure",
      description:
        "Je dessine et coupe votre robe selon votre posture : fluide pour la chaleur de Yaoundé, droite pour un dîner ou portefeuille pour tous les jours. Doublure légère en coton et fermetures invisibles soignées.",
      priceFrom: "à partir de 35 000 FCFA",
      leadTime: "10 à 14 jours",
    },
    {
      number: "02",
      name: "Tenues de cérémonie",
      description:
        "Pour une dot, un mariage civil, un baptême ou une soirée : je réalise des ensembles structurés, corsages baleinés, drapés et broderies fines avec deux essayages dédiés pour un maintien sans gêne.",
      priceFrom: "à partir de 75 000 FCFA",
      leadTime: "3 à 4 semaines",
    },
    {
      number: "03",
      name: "Pièces & tailleurs en wax",
      description:
        "J'aligne chaque motif sur les coutures côtés et milieu dos pour que le pagne respire. Vestes cintrées, jupes midi à plis creux, chemisiers ou ensembles deux-pièces faciles à porter ensemble ou séparément.",
      priceFrom: "à partir de 40 000 FCFA",
      leadTime: "10 à 15 jours",
    },
    {
      number: "04",
      name: "Retouches & ajustements",
      description:
        "Je reprends une taille, remonte une épaule, remplace une fermeture ou redonne vie à une pièce que vous aimez déjà. Même soin discret sur les surpiqûres que sur une création neuve.",
      priceFrom: "à partir de 5 000 FCFA",
      leadTime: "2 à 5 jours",
    },
    {
      number: "05",
      name: "Tenues professionnelles",
      description:
        "Tailleurs-pantalons, robes fourreaux et chemises en lin ou crêpe respirant. Des coupes sobres et nettes, pensées pour tenir toute une journée de bureau sans froisser ni tirer aux épaules.",
      priceFrom: "à partir de 45 000 FCFA",
      leadTime: "12 à 18 jours",
    },
  ] as ServiceItem[],
  pieceOfTheMonth: {
    label: "Pièce du mois",
    title: "Robe bustier en crêpe et voile de coton",
    story:
      "Coupée pour une cérémonie de fin d'après-midi à Bastos, cette robe associe un bustier baleiné invisible à une jupe ample qui suit le pas. Dix-huit heures d'atelier, deux essayages et un ourlet entièrement cousu main.",
    meta: "Crêpe mat & doublure coton — 3 semaines de réalisation",
    photoIndex: 1,
  },
  process: [
    {
      number: "01",
      title: "Échange & choix du tissu",
      detail:
        "Vous me parlez de l'occasion, de ce dans quoi vous vous sentez à l'aise, et nous examinons votre étoffe ou mes échantillons à l'atelier.",
    },
    {
      number: "02",
      title: "Prise de mesures & patron",
      detail:
        "Je relève une quinzaine de mesures précises, puis je trace votre patron individuel sur papier avant le premier coup de ciseaux.",
    },
    {
      number: "03",
      title: "Essayages & réglages",
      detail:
        "Un premier essayage en bâti permet d'ajuster l'aisance, la ligne d'épaule et la longueur ; le second valide chaque détail avant les finitions.",
    },
    {
      number: "04",
      title: "Finitions main & livraison",
      detail:
        "Ourlets invisibles, pressage vapeur soigné et dernier contrôle porté : vous repartez avec une pièce prête à vivre, rangée sous housse.",
    },
  ] as ProcessStep[],
  testimonials: [
    {
      quote:
        "Ma robe de dot tombait juste sans rien retoucher le matin même. Mme Bonoko a pris le temps d'aligner chaque motif du pagne sur le dos.",
      author: "Mireille",
      city: "Yaoundé",
      piece: "Tenue de cérémonie",
    },
    {
      quote:
        "Je lui ai confié deux tailleurs pour mes présentations au bureau. Les vestes tiennent impeccablement aux épaules et restent légères malgré la chaleur.",
      author: "Nadège",
      city: "Douala",
      piece: "Tenues professionnelles",
    },
    {
      quote:
        "On se sent écoutée dès le premier rendez-vous. Elle m'a déconseillé une coupe trop raide pour mon tissu et le résultat final était dix fois plus élégant.",
      author: "Clarisse",
      city: "Yaoundé",
      piece: "Robe sur mesure en wax",
    },
  ] as TestimonialItem[],
  quoteForm: {
    eyebrow: "Prendre rendez-vous",
    title: "Parlez-moi de votre prochaine pièce",
    intro:
      "Indiquez le vêtement souhaité et la date de votre événement. En envoyant ce formulaire, votre message s'ouvre directement dans WhatsApp, déjà rempli.",
    garmentOptions: [
      "Robe sur mesure",
      "Tenue de cérémonie (dot, mariage, soirée)",
      "Pièce ou tailleur en wax",
      "Tenue professionnelle",
      "Retouche ou ajustement",
    ],
  },
  footerNote:
    "Chaque pièce est coupée, assemblée et finie dans mon atelier à Yaoundé, sur rendez-vous.",
  photos: PHOTOS,
};

export const CATEGORIES: Array<"Tout" | PhotoCategory> = [
  "Tout",
  "Robes",
  "Cérémonie",
  "Wax & Tissus",
  "Broderie",
  "Atelier",
];

export const CRAFT_MARQUEE_ITEMS = [
  "Atelier Bonoko",
  "Robes sur mesure",
  "Tenues de cérémonie",
  "Pièces & tailleurs en wax",
  "Retouches & ajustements",
  "Tenues professionnelles",
  "Yaoundé, Cameroun",
];
