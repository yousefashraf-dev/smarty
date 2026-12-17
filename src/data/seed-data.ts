import type {
  Discount,
  FirestoreTimestamp,
  LocalizedText,
  ProductApplication,
  ProductFaq,
  ProductFeatureSection,
  ProductHighlight,
  ProductImage,
  ProductOptionGroup,
  ProductSpec,
  ProductVariant,
} from "../types/models";

export interface CategorySeed {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  imageUrl: string;
  icon: string;
  parentId: string | null;
  order: number;
  active: boolean;
}

export interface BrandSeed {
  id: string;
  slug: string;
  name: LocalizedText;
  description: LocalizedText;
  logoUrl: string;
  website: string;
  order: number;
  active: boolean;
}

export interface TagSeed {
  id: string;
  slug: string;
  name: LocalizedText;
  type: "protocol" | "general";
  order: number;
  active: boolean;
}

export interface PartnerSeed {
  id: string;
  name: LocalizedText;
  logoUrl: string;
  link: string;
  order: number;
  active: boolean;
}

export interface BannerSeed {
  id: string;
  type: "hero" | "promo";
  eyebrow: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  imageUrl: string;
  ctaLabel: LocalizedText;
  ctaHref: string;
  order: number;
  active: boolean;
}

export interface ProductSeed {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  brandId: string;
  tagIds: string[];
  images: ProductImage[];
  hasVariants: boolean;
  variants: ProductVariant[];
  specs: ProductSpec[];
  optionGroups?: ProductOptionGroup[];
  highlights?: ProductHighlight[];
  applications?: ProductApplication[];
  featureSections?: ProductFeatureSection[];
  howItWorks?: LocalizedText;
  installationTips?: LocalizedText;
  faqs?: ProductFaq[];
  whatsInBox: LocalizedText;
  warranty: LocalizedText;
  baseSku: string;
  price: number;
  discount: Discount;
  currency: string;
  stock: number;
  lowStockThreshold: number;
  trackInventory: boolean;
  active: boolean;
  featured: boolean;
  newArrival: boolean;
}

type ProductImageFamily =
  | "switch"
  | "plug"
  | "module"
  | "curtain"
  | "hub"
  | "sensor"
  | "lighting"
  | "camera"
  | "lock";

const IMAGE_ANGLES = [1, 2, 3] as const;

function imageUrl(family: ProductImageFamily, angle: number): string {
  return `/images/seed/products/${family}-${angle}.svg`;
}

const OFFER_END: FirestoreTimestamp = {
  seconds: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
  nanoseconds: 0,
};

function none(): Discount {
  return { type: "none", value: 0, startsAt: null, endsAt: null };
}

function percent(value: number): Discount {
  return { type: "percentage", value, startsAt: null, endsAt: OFFER_END };
}

function fixed(value: number): Discount {
  return { type: "fixed", value, startsAt: null, endsAt: OFFER_END };
}

function spec(
  labelAr: string,
  labelEn: string,
  valueAr: string,
  valueEn: string,
  index: number,
): ProductSpec {
  return {
    id: `spec-${index + 1}`,
    label: { ar: labelAr, en: labelEn },
    value: { ar: valueAr, en: valueEn },
    order: index,
  };
}

function baseImages(
  name: LocalizedText,
  family: ProductImageFamily,
): ProductImage[] {
  return IMAGE_ANGLES.map((angle, index) => ({
    id: `img-${family}-${angle}`,
    url: imageUrl(family, angle),
    alt: name,
    order: index,
    isPrimary: index === 0,
    variantId: null,
    width: 1200,
    height: 1200,
  }));
}

function variantsFor(
  productName: LocalizedText,
  baseSku: string,
  colors: Array<{ id: string; ar: string; en: string; hex: string; stock: number }>,
  family: ProductImageFamily,
): { variants: ProductVariant[]; images: ProductImage[] } {
  const variantImages: ProductImage[] = [];
  const variants: ProductVariant[] = colors.map((color, index) => {
    const images: ProductImage[] = [1, 2].map((angle, offset) => {
      const image: ProductImage = {
        id: `${color.id}-img-${angle}`,
        url: imageUrl(family, angle),
        alt: {
          ar: `${productName.ar}، ${color.ar}`,
          en: `${productName.en}, ${color.en}`,
        },
        order: offset,
        isPrimary: offset === 0,
        variantId: color.id,
        width: 1200,
        height: 1200,
      };
      variantImages.push(image);
      return image;
    });

    return {
      id: color.id,
      name: { ar: color.ar, en: color.en },
      hex: color.hex,
      sku: `${baseSku}-${color.id.replace(/^v-/, "").toUpperCase()}`,
      stock: color.stock,
      priceOverride: null,
      images,
      active: true,
      order: index,
    };
  });

  return { variants, images: variantImages };
}

interface ProductInput {
  id: string;
  slug: string;
  name: LocalizedText;
  shortDescription: LocalizedText;
  description: LocalizedText;
  categoryId: string;
  brandId: string;
  tagIds: string[];
  baseSku: string;
  price: number;
  discount?: Discount;
  stock?: number;
  lowStockThreshold?: number;
  imageFamily?: ProductImageFamily;
  imageUrls?: string[];
  specs: ProductSpec[];
  optionGroups?: ProductOptionGroup[];
  highlights?: ProductHighlight[];
  applications?: ProductApplication[];
  featureSections?: ProductFeatureSection[];
  howItWorks?: LocalizedText;
  installationTips?: LocalizedText;
  faqs?: ProductFaq[];
  featured?: boolean;
  newArrival?: boolean;
  colors?: Array<{ id: string; ar: string; en: string; hex: string; stock: number }>;
  warranty?: LocalizedText;
  whatsInBox?: LocalizedText;
}


function optionValue(
  id: string,
  ar: string,
  en: string,
  priceDelta: number,
  skuSuffix: string,
  order: number,
  metadata?: ProductOptionGroup["values"][number]["metadata"],
) {
  return {
    id,
    label: { ar, en },
    priceDelta,
    skuSuffix,
    active: true,
    order,
    metadata: metadata ?? null,
  };
}

function defaultOptionGroups(categoryId: string): ProductOptionGroup[] {
  if (categoryId !== "cat-switches" && categoryId !== "cat-sensors") return [];
  const isSensor = categoryId === "cat-sensors";
  const deviceValues = isSensor
    ? [optionValue("opt-sensor", "حساس", "Sensor", 0, "SN", 0, { deviceType: "sensor" })]
    : [
        optionValue("opt-switch", "مفتاح", "Switch", 0, "SW", 0, { deviceType: "switch" }),
        optionValue("opt-sensor", "حساس", "Sensor", 120, "SN", 1, { deviceType: "sensor" }),
      ];
  const groups: ProductOptionGroup[] = [
    {
      id: "group-device-type",
      key: "device-type",
      label: { ar: "النوع", en: "Type" },
      required: true,
      order: 0,
      values: deviceValues,
    },
    {
      id: "group-protocol",
      key: "protocol",
      label: { ar: "البروتوكول", en: "Protocol" },
      required: true,
      order: 1,
      values: [
        optionValue("opt-wifi", "واي فاي", "Wi-Fi", 0, "WIFI", 0, { protocol: "wifi" }),
        optionValue("opt-zigbee", "زيجبي", "Zigbee", 80, "ZB", 1, { protocol: "zigbee" }),
      ],
    },
  ];
  if (!isSensor) {
    groups.push(
      {
        id: "group-mounting",
        key: "mounting",
        label: { ar: "طريقة التركيب", en: "Mounting" },
        required: true,
        order: 2,
        values: [
          optionValue("opt-flat", "فلات", "Flat", 0, "FLAT", 0, { mounting: "flat" }),
          optionValue("opt-concealed", "كون كيف", "Concealed", 60, "CON", 1, {
            mounting: "concealed",
          }),
        ],
      },
      {
        id: "group-gangs",
        key: "gangs",
        label: { ar: "عدد الخطوط", en: "Gangs" },
        required: true,
        order: 3,
        values: [1, 2, 3, 4, 6].map((gangs, index) =>
          optionValue(
            `opt-gangs-${gangs}`,
            `${gangs} خط`,
            `${gangs}-gang`,
            (gangs - 1) * 120,
            `${gangs}G`,
            index,
            { gangs },
          ),
        ),
      },
    );
  }
  return groups;
}

/**
 * The switch/sensor configurator only makes sense for actual wall switches and
 * sensors. Plugs, sockets and relay modules live in the same category but must
 * not expose switch type / mounting / gang options.
 */
const WALL_SWITCH_PRODUCT_IDS = new Set(["prod-aqara-h1", "prod-sonoff-t3"]);

function configuratorOptionGroups(input: ProductInput): ProductOptionGroup[] {
  if (
    input.categoryId === "cat-sensors" ||
    WALL_SWITCH_PRODUCT_IDS.has(input.id)
  ) {
    return defaultOptionGroups(input.categoryId);
  }
  return [];
}

function defaultHighlights(specs: ProductSpec[]): ProductHighlight[] {
  return specs.slice(0, 4).map((item, index) => ({
    id: `highlight-${item.id}`,
    text: {
      ar: `${item.label.ar}: ${item.value.ar}`,
      en: `${item.label.en}: ${item.value.en}`,
    },
    order: index,
  }));
}

function defaultApplications(): ProductApplication[] {
  return [
    { id: "app-living", text: { ar: "غرفة المعيشة", en: "Living room" }, order: 0 },
    { id: "app-bedroom", text: { ar: "غرف النوم", en: "Bedrooms" }, order: 1 },
    { id: "app-office", text: { ar: "المكتب", en: "Home office" }, order: 2 },
  ];
}

function defaultFaqs(): ProductFaq[] {
  return [
    {
      id: "faq-install",
      question: { ar: "محتاج كهربائي للتركيب؟", en: "Do I need an electrician?" },
      answer: {
        ar: "نعم للتركيب الآمن، أو استخدم خدمة تركيب سمارتي.",
        en: "Yes for a safe install, or use Smarty's installation service.",
      },
      order: 0,
    },
    {
      id: "faq-warranty",
      question: { ar: "الضمان كام؟", en: "What is the warranty?" },
      answer: {
        ar: "سنة كاملة من الوكيل المعتمد ضد عيوب الصناعة.",
        en: "One full year from the authorised distributor against manufacturing defects.",
      },
      order: 1,
    },
  ];
}

function product(input: ProductInput): ProductSeed {
  const base: ProductImage[] = input.imageUrls?.length
    ? input.imageUrls.map((url, index) => ({
        id: `img-${input.id}-${index + 1}`,
        url,
        alt: input.name,
        order: index,
        isPrimary: index === 0,
        variantId: null,
        width: 1200,
        height: 1200,
      }))
    : baseImages(input.name, input.imageFamily ?? "hub");
  const variantData = input.colors
    ? variantsFor(input.name, input.baseSku, input.colors, input.imageFamily ?? "hub")
    : { variants: [], images: [] };

  return {
    id: input.id,
    slug: input.slug,
    name: input.name,
    shortDescription: input.shortDescription,
    description: input.description,
    categoryId: input.categoryId,
    brandId: input.brandId,
    tagIds: input.tagIds,
    images: [...base, ...variantData.images],
    hasVariants: Boolean(input.colors?.length),
    variants: variantData.variants,
    specs: input.specs,
    optionGroups: input.optionGroups ?? configuratorOptionGroups(input),
    highlights: input.highlights ?? defaultHighlights(input.specs),
    applications: input.applications ?? defaultApplications(),
    featureSections: input.featureSections ?? [],
    howItWorks:
      input.howItWorks ?? {
        ar: "يتصل الجهاز بالشبكة أو الهب، وتتحكم فيه من التطبيق أو بالصوت، وتقدر تبني مشاهد وأتمتة مع باقي أجهزة البيت.",
        en: "The device joins your network or hub, then you control it from the app or by voice and build scenes with the rest of your home.",
      },
    installationTips:
      input.installationTips ?? {
        ar: "اقفل الكهرباء قبل التركيب، وتأكد من مساحة العلبة، وفعّل الجهاز في التطبيق قبل التثبيت النهائي.",
        en: "Switch off the power before installing, check the back-box depth, and pair the device in the app before final mounting.",
      },
    faqs: input.faqs ?? defaultFaqs(),
    whatsInBox:
      input.whatsInBox ?? {
        ar: "الجهاز + دليل التركيب السريع + كارت الضمان",
        en: "Device + quick installation guide + warranty card",
      },
    warranty:
      input.warranty ?? {
        ar: "ضمان سنة كاملة من الوكيل المعتمد",
        en: "One-year warranty from the authorised distributor",
      },
    baseSku: input.baseSku,
    price: input.price,
    discount: input.discount ?? none(),
    currency: "EGP",
    stock: input.colors ? 0 : (input.stock ?? 10),
    lowStockThreshold: input.lowStockThreshold ?? 5,
    trackInventory: false,
    active: true,
    featured: input.featured ?? false,
    newArrival: input.newArrival ?? false,
  };
}

export const categories: CategorySeed[] = [
  {
    id: "cat-switches",
    slug: "switches-sockets",
    name: { ar: "المفاتيح والمقابس", en: "Switches & Sockets" },
    description: {
      ar: "مفاتيح ومقابس ذكية بتحوّل أي غرفة لتحكم كامل من موبايلك.",
      en: "Smart switches and sockets that turn any room into full app control.",
    },
    imageUrl: "/images/seed/products/switch-1.svg",
    icon: "ToggleRight",
    parentId: null,
    order: 1,
    active: true,
  },
  {
    id: "cat-sensors",
    slug: "sensors",
    name: { ar: "الحساسات", en: "Sensors" },
    description: {
      ar: "حساسات حركة وباب وحرارة وتسريب مياه لبيت أأمن وأذكى.",
      en: "Motion, door, climate and leak sensors for a safer, smarter home.",
    },
    imageUrl: "/images/seed/products/sensor-1.svg",
    icon: "Radar",
    parentId: null,
    order: 2,
    active: true,
  },
  {
    id: "cat-lighting",
    slug: "lighting",
    name: { ar: "الإضاءة", en: "Lighting" },
    description: {
      ar: "إضاءة ذكية بملايين الألوان ومشاهد جاهزة لكل وقت في اليوم.",
      en: "Smart lighting with millions of colours and ready-made scenes.",
    },
    imageUrl: "/images/seed/products/lighting-1.svg",
    icon: "Lightbulb",
    parentId: null,
    order: 3,
    active: true,
  },
  {
    id: "cat-locks-cameras",
    slug: "locks-cameras",
    name: { ar: "الأقفال والكاميرات", en: "Locks & Cameras" },
    description: {
      ar: "أقفال ذكية وكاميرات مراقبة تشوف بيتك وتتحكم فيه من أي مكان.",
      en: "Smart locks and cameras that keep an eye on home from anywhere.",
    },
    imageUrl: "/images/seed/products/lock-1.svg",
    icon: "ShieldCheck",
    parentId: null,
    order: 4,
    active: true,
  },
  {
    id: "cat-hubs-curtains",
    slug: "hubs-curtains",
    name: { ar: "الهب والستائر", en: "Hubs & Curtains" },
    description: {
      ar: "هب مركزي وموتورات ستائر تربط كل أجهزة البيت في نظام واحد.",
      en: "Central hubs and curtain motors that unite every device at home.",
    },
    imageUrl: "/images/seed/products/hub-1.svg",
    icon: "Network",
    parentId: null,
    order: 5,
    active: true,
  },
  {
    id: "cat-smart-speakers",
    slug: "smart-speakers",
    name: { ar: "سماعات ذكية", en: "Smart Speakers" },
    description: {
      ar: "سماعات وشاشات ذكية بالمساعد الصوتي أليكسا وياسمينا للتحكم في بيتك بالصوت.",
      en: "Alexa and Yasmina smart speakers and displays for hands-free voice control.",
    },
    imageUrl: "/images/products/alexa/echo-dot-5.jpg",
    icon: "Speaker",
    parentId: null,
    order: 6,
    active: true,
  },
];

export const brands: BrandSeed[] = [
  {
    id: "brand-aqara",
    slug: "aqara",
    name: { ar: "أقارا", en: "Aqara" },
    description: {
      ar: "علامة رائدة في أجهزة Zigbee وHomeKit.",
      en: "A leader in Zigbee and HomeKit smart-home devices.",
    },
    logoUrl: "/images/seed/brand-aqara.svg",
    website: "https://www.aqara.com",
    order: 1,
    active: true,
  },
  {
    id: "brand-sonoff",
    slug: "sonoff",
    name: { ar: "سونوف", en: "Sonoff" },
    description: {
      ar: "حلول Wi-Fi عملية واقتصادية.",
      en: "Practical, affordable Wi-Fi automation.",
    },
    logoUrl: "/images/seed/brand-sonoff.svg",
    website: "https://sonoff.tech",
    order: 2,
    active: true,
  },
  {
    id: "brand-tuya",
    slug: "tuya",
    name: { ar: "تويا", en: "Tuya" },
    description: {
      ar: "منظومة واسعة من أجهزة Wi-Fi وZigbee.",
      en: "A broad ecosystem of Wi-Fi and Zigbee devices.",
    },
    logoUrl: "/images/seed/brand-tuya.svg",
    website: "https://www.tuya.com",
    order: 3,
    active: true,
  },
  {
    id: "brand-philips-hue",
    slug: "philips-hue",
    name: { ar: "فيليبس هيو", en: "Philips Hue" },
    description: {
      ar: "إضاءة ذكية فاخرة بجودة ألوان استثنائية.",
      en: "Premium smart lighting with exceptional colour quality.",
    },
    logoUrl: "/images/seed/brand-philips-hue.svg",
    website: "https://www.philips-hue.com",
    order: 4,
    active: true,
  },
  {
    id: "brand-moes",
    slug: "moes",
    name: { ar: "مويس", en: "Moes" },
    description: {
      ar: "أجهزة ذكية بأسعار تنافسية وتغطية واسعة.",
      en: "Smart devices with competitive prices and broad coverage.",
    },
    logoUrl: "/images/seed/brand-moes.svg",
    website: "https://moeshouse.com",
    order: 5,
    active: true,
  },
  {
    id: "brand-avatto",
    slug: "avatto",
    name: { ar: "أفاتو", en: "Avatto" },
    description: {
      ar: "مفاتيح ووحدات تحكم ذكية بتصميم عملي.",
      en: "Smart switches and control modules with a practical design.",
    },
    logoUrl: "/images/seed/brand-avatto.svg",
    website: "https://www.avatto.com",
    order: 6,
    active: true,
  },
  {
    id: "brand-hazer",
    slug: "hazer",
    name: { ar: "هازر", en: "Hazer" },
    description: {
      ar: "تحكم في الإضاءة والتعظيم بلمسة عصرية.",
      en: "Lighting and dimming control with a modern touch.",
    },
    logoUrl: "/images/seed/brand-hazer.svg",
    website: "",
    order: 7,
    active: true,
  },
  {
    id: "brand-cordless",
    slug: "cordless",
    name: { ar: "كوردليس", en: "Cordless" },
    description: {
      ar: "موتورات ستائر وحلول تغطية ذكية.",
      en: "Curtain motors and smart shading solutions.",
    },
    logoUrl: "/images/seed/brand-cordless.svg",
    website: "",
    order: 8,
    active: true,
  },
  {
    id: "brand-aquabella",
    slug: "aquabella",
    name: { ar: "أكوا بيلا", en: "Aquabella" },
    description: {
      ar: "حلول مياه وحمامات ذكية.",
      en: "Smart water and bathroom solutions.",
    },
    logoUrl: "/images/seed/brand-aquabella.svg",
    website: "",
    order: 9,
    active: true,
  },
  {
    id: "brand-stiebel",
    slug: "stiebel",
    name: { ar: "ستيبيل", en: "Stiebel" },
    description: {
      ar: "تسخين مياه وتحكم في المناخ.",
      en: "Water heating and climate control.",
    },
    logoUrl: "/images/seed/brand-stiebel.svg",
    website: "",
    order: 10,
    active: true,
  },
  {
    id: "brand-the-lux",
    slug: "the-lux",
    name: { ar: "ذا لوكس", en: "The Lux" },
    description: {
      ar: "إضاءة معمارية راقية للمشاريع.",
      en: "Refined architectural lighting for projects.",
    },
    logoUrl: "/images/seed/brand-the-lux.svg",
    website: "",
    order: 11,
    active: true,
  },
  {
    id: "brand-hidvision",
    slug: "hidvision",
    name: { ar: "هيد فيجن", en: "Hidvision" },
    description: {
      ar: "كاميرات مراقبة وأنظمة دخول.",
      en: "Surveillance cameras and access systems.",
    },
    logoUrl: "/images/seed/brand-hidvision.svg",
    website: "",
    order: 12,
    active: true,
  },
  {
    id: "brand-dahua",
    slug: "dahua",
    name: { ar: "داهوا", en: "Dahua" },
    description: {
      ar: "مراقبة احترافية للبيوت والمشاريع.",
      en: "Professional surveillance for homes and projects.",
    },
    logoUrl: "/images/seed/brand-dahua.svg",
    website: "https://www.dahuasecurity.com",
    order: 13,
    active: true,
  },
  {
    id: "brand-unv",
    slug: "unv",
    name: { ar: "يونيفيو", en: "UNV" },
    description: {
      ar: "كاميرات IP وأجهزة تسجيل موثوقة.",
      en: "Reliable IP cameras and recording devices.",
    },
    logoUrl: "/images/seed/brand-unv.svg",
    website: "https://www.uniview.com",
    order: 14,
    active: true,
  },
  {
    id: "brand-hilook",
    slug: "hilook",
    name: { ar: "هاي لوك", en: "HiLook" },
    description: {
      ar: "أمان ذكي بأسعار مناسبة.",
      en: "Affordable smart security.",
    },
    logoUrl: "/images/seed/brand-hilook.svg",
    website: "",
    order: 15,
    active: true,
  },
  {
    id: "brand-skyworth",
    slug: "skyworth",
    name: { ar: "سكاي وورث", en: "Skyworth" },
    description: {
      ar: "شاشات وترفيه منزلي ذكي.",
      en: "Displays and smart home entertainment.",
    },
    logoUrl: "/images/seed/brand-skyworth.svg",
    website: "",
    order: 16,
    active: true,
  },
  {
    id: "brand-alexa",
    slug: "alexa",
    name: { ar: "أليكسا", en: "Alexa" },
    description: {
      ar: "سماعات وشاشات ذكية من أمازون بالمساعد الصوتي أليكسا.",
      en: "Amazon smart speakers and displays powered by Alexa.",
    },
    logoUrl: "/images/seed/brand-alexa.svg",
    website: "https://www.amazon.com/alexa/",
    order: 17,
    active: true,
  },
  {
    id: "brand-yasmin",
    slug: "yasmin",
    name: { ar: "ياسمينا", en: "Yasmin" },
    description: {
      ar: "سماعات ذكية عربية بالذكاء الاصطناعي من يانجو.",
      en: "Arabic AI-powered smart speakers by Yango.",
    },
    logoUrl: "/images/seed/brand-yasmin.svg",
    website: "https://eg.get-yasmina.com/",
    order: 18,
    active: true,
  },
];

export const tags: TagSeed[] = [
  { id: "tag-zigbee", slug: "zigbee", name: { ar: "زيجبي", en: "Zigbee" }, type: "protocol", order: 1, active: true },
  { id: "tag-wifi", slug: "wifi", name: { ar: "واي فاي", en: "Wi-Fi" }, type: "protocol", order: 2, active: true },
  { id: "tag-matter", slug: "matter", name: { ar: "ماتر", en: "Matter" }, type: "protocol", order: 3, active: true },
  { id: "tag-z-wave", slug: "z-wave", name: { ar: "زد ويف", en: "Z-Wave" }, type: "protocol", order: 4, active: true },
  { id: "tag-home-assistant", slug: "home-assistant", name: { ar: "هوم أسيستنت", en: "Home Assistant" }, type: "protocol", order: 5, active: true },
  { id: "tag-homekit", slug: "homekit", name: { ar: "هوم كيت", en: "HomeKit" }, type: "general", order: 6, active: true },
  { id: "tag-alexa", slug: "alexa", name: { ar: "أليكسا", en: "Alexa" }, type: "general", order: 7, active: true },
  { id: "tag-google-home", slug: "google-home", name: { ar: "جوجل هوم", en: "Google Home" }, type: "general", order: 8, active: true },
  { id: "tag-3d-model", slug: "3d-model", name: { ar: "موديل 3D", en: "3D Model" }, type: "general", order: 9, active: true },
  { id: "tag-installation", slug: "installation", name: { ar: "تركيب", en: "Installation" }, type: "general", order: 10, active: true },
];

const brandWebsites: Record<string, string> = {
  "brand-aqara": "https://www.aqara.com",
  "brand-sonoff": "https://sonoff.tech",
  "brand-tuya": "https://www.tuya.com",
  "brand-philips-hue": "https://www.philips-hue.com",
  "brand-moes": "https://moeshouse.com",
  "brand-avatto": "https://www.avatto.com",
  "brand-dahua": "https://www.dahuasecurity.com",
  "brand-unv": "https://www.uniview.com",
};

export const partnerLogos: PartnerSeed[] = brands.map((brand) => ({
  id: `partner-${brand.slug}`,
  name: brand.name,
  logoUrl: brand.logoUrl,
  link: brandWebsites[brand.id] ?? brand.website,
  order: brand.order,
  active: true,
}));

export const banners: BannerSeed[] = [
  {
    id: "banner-hero-1",
    type: "hero",
    eyebrow: { ar: "تجربة منزلية أرقى", en: "A more refined home" },
    title: { ar: "بيتك أذكى بلمسة واحدة", en: "A smarter home, one touch away" },
    subtitle: {
      ar: "مجموعة مختارة من أجهزة المنزل الذكي الأصلية بضمان وتركيب احترافي.",
      en: "A curated collection of genuine smart-home devices with warranty and expert installation.",
    },
    imageUrl: "/images/seed/banners/hero-1.svg",
    ctaLabel: { ar: "اكتشف المجموعة", en: "Discover the collection" },
    ctaHref: "/shop",
    order: 1,
    active: true,
  },
  {
    id: "banner-hero-2",
    type: "hero",
    eyebrow: { ar: "أمان بلا حدود", en: "Security without limits" },
    title: { ar: "عينك على بيتك دايمًا", en: "Your home, always in view" },
    subtitle: {
      ar: "أقفال ذكية وكاميرات ومستشعرات تعمل معاً لحماية بيتك.",
      en: "Smart locks, cameras and sensors working together to protect your home.",
    },
    imageUrl: "/images/seed/banners/hero-2.svg",
    ctaLabel: { ar: "تسوق الأمان", en: "Shop security" },
    ctaHref: "/shop?category=locks-cameras",
    order: 2,
    active: true,
  },
  {
    id: "banner-hero-3",
    type: "hero",
    eyebrow: { ar: "إضاءة تليق بذوقك", en: "Lighting that fits your taste" },
    title: { ar: "كل غرفة بحالتها", en: "Every room in its mood" },
    subtitle: {
      ar: "إضاءة ذكية قابلة للتحكم بالألوان والمشاهد من موبايلك.",
      en: "Smart lighting with colours and scenes controlled from your phone.",
    },
    imageUrl: "/images/seed/banners/hero-3.svg",
    ctaLabel: { ar: "اكتشف الإضاءة", en: "Explore lighting" },
    ctaHref: "/shop?category=lighting",
    order: 3,
    active: true,
  },
  {
    id: "banner-promo-1",
    type: "promo",
    eyebrow: { ar: "عروض الافتتاح", en: "Opening offers" },
    title: { ar: "خصومات حتى ٢٥٪", en: "Up to 25% off" },
    subtitle: {
      ar: "على مفاتيح وحساسات وإضاءة مختارة، لفترة محدودة.",
      en: "On selected switches, sensors and lighting, for a limited time.",
    },
    imageUrl: "/images/seed/promos/promo-1.svg",
    ctaLabel: { ar: "تسوق العروض", en: "Shop the offers" },
    ctaHref: "/shop?onSale=true",
    order: 4,
    active: true,
  },
  {
    id: "banner-promo-2",
    type: "promo",
    eyebrow: { ar: "مفاتيح ذكية", en: "Smart switches" },
    title: { ar: "لمسة واحدة تتحكم بكل شيء", en: "One touch controls it all" },
    subtitle: {
      ar: "مفاتيح زجاجية فاخرة مع تركيب احترافي وضمان.",
      en: "Premium glass switches with professional installation and warranty.",
    },
    imageUrl: "/images/seed/promos/promo-2.svg",
    ctaLabel: { ar: "تسوق المفاتيح", en: "Shop switches" },
    ctaHref: "/shop?category=switches-sockets",
    order: 5,
    active: true,
  },
  {
    id: "banner-promo-3",
    type: "promo",
    eyebrow: { ar: "حماية منزلية", en: "Home protection" },
    title: { ar: "طمأنة في كل وقت", en: "Peace of mind, anytime" },
    subtitle: {
      ar: "كاميرات وأقفال ذكية بمراقبة مباشرة من تطبيقك.",
      en: "Smart cameras and locks with live monitoring in your app.",
    },
    imageUrl: "/images/seed/promos/promo-3.svg",
    ctaLabel: { ar: "تسوق الحماية", en: "Shop protection" },
    ctaHref: "/shop?category=locks-cameras",
    order: 6,
    active: true,
  },
];

export const products: ProductSeed[] = [
  product({
    id: "prod-aqara-h1",
    slug: "aqara-smart-wall-switch-h1",
    name: { ar: "مفتاح جداري ذكي H1 من أقارا", en: "Aqara Smart Wall Switch H1" },
    shortDescription: {
      ar: "مفتاح زجاجي فاخر بتحكم كامل عن بُعد ودعم HomeKit.",
      en: "A premium glass smart switch with remote control and HomeKit support.",
    },
    description: {
      ar: "مفتاح H1 بتصميم زجاجي أنيق وتقنية Zigbee، بيتحكم في الإضاءة من التطبيق أو بالصوت، ويدعم مشاهد الأتمتة مع باقي أجهزة أقارا. يحتاج هب أقارا للعمل.",
      en: "The H1 pairs an elegant glass finish with Zigbee control, app and voice automation, and rich scenes with the rest of your Aqara kit. An Aqara hub is required.",
    },
    categoryId: "cat-switches",
    brandId: "brand-aqara",
    tagIds: ["tag-zigbee", "tag-homekit", "tag-alexa", "tag-google-home"],
    baseSku: "AQ-SW-H1",
    price: 1750,
    discount: percent(15),
    imageFamily: "switch",
    featured: true,
    newArrival: true,
    colors: [
      { id: "v-white", ar: "أبيض", en: "White", hex: "#F7F7F2", stock: 12 },
      { id: "v-gold", ar: "ذهبي", en: "Gold", hex: "#C9A96E", stock: 6 },
      { id: "v-gray", ar: "رمادي", en: "Graphite", hex: "#6B6F6E", stock: 4 },
    ],
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("التحميل الأقصى", "Max load", "800 وات لكل قناة", "800 W per channel", 1),
      spec("التوافق", "Compatibility", "HomeKit، Alexa، Google Home", "HomeKit, Alexa, Google Home", 2),
      spec("المقاس", "Size", "86 × 86 مم", "86 × 86 mm", 3),
    ],
  }),
  product({
    id: "prod-aqara-plug",
    slug: "aqara-smart-plug-eu",
    name: { ar: "مقبس ذكي EU من أقارا", en: "Aqara Smart Plug EU" },
    shortDescription: {
      ar: "مقبس زيجبي لمراقبة استهلاك الكهرباء وتشغيل الأجهزة عن بُعد.",
      en: "A Zigbee plug with energy monitoring and remote switching.",
    },
    description: {
      ar: "مقبس ذكي بيسمح بتشغيل وإطفاء أي جهاز من الموبايل ومتابعة استهلاكه للكهرباء، مع حماية من الحمل الزائد. يحتاج هب زيجبي.",
      en: "Switch any appliance from your phone, track energy use and stay protected against overload. Requires a Zigbee hub.",
    },
    categoryId: "cat-switches",
    brandId: "brand-aqara",
    tagIds: ["tag-zigbee", "tag-alexa", "tag-google-home"],
    baseSku: "AQ-PLUG-EU",
    price: 1450,
    stock: 25,
    imageFamily: "plug",
    featured: true,
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("أقصى حمل", "Max load", "10 أمبير / 2300 وات", "10 A / 2300 W", 1),
      spec("قياس الطاقة", "Energy monitoring", "مدعوم", "Supported", 2),
    ],
  }),
  product({
    id: "prod-sonoff-t3",
    slug: "sonoff-t3-3gang-switch",
    name: { ar: "مفتاح سونوف T3 بثلاث قنوات", en: "Sonoff T3 3-Gang Smart Switch" },
    shortDescription: {
      ar: "مفتاح Wi-Fi زجاجي بثلاث أزرار وتحكم صوتي.",
      en: "A three-gang glass Wi-Fi switch with voice control.",
    },
    description: {
      ar: "مفتاح T3 بيجمع بين التصميم الزجاجي والتحكم عبر Wi-Fi بدون هب، ويدعم أليكسا وجوجل. مناسب لتركيب داخل الحوائط القياسية.",
      en: "The T3 combines a glass finish with hub-free Wi-Fi control and works with Alexa and Google. Fits standard wall boxes.",
    },
    categoryId: "cat-switches",
    brandId: "brand-sonoff",
    tagIds: ["tag-wifi", "tag-alexa", "tag-google-home"],
    baseSku: "SN-T3-3G",
    price: 1650,
    discount: percent(10),
    imageFamily: "switch",
    newArrival: true,
    colors: [
      { id: "v-white", ar: "أبيض", en: "White", hex: "#FFFFFF", stock: 20 },
      { id: "v-black", ar: "أسود", en: "Black", hex: "#1B1B1B", stock: 15 },
    ],
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("القنوات", "Gangs", "3 قنوات", "3 gangs", 1),
      spec("التوافق", "Compatibility", "Alexa، Google Home", "Alexa, Google Home", 2),
    ],
  }),
  product({
    id: "prod-sonoff-r4",
    slug: "sonoff-basic-r4-module",
    name: { ar: "موديول سونوف Basic R4", en: "Sonoff Basic R4 Wi-Fi Module" },
    shortDescription: {
      ar: "موديول صغير يحوّل أي مفتاح عادي لمفتاح ذكي.",
      en: "A tiny module that makes any ordinary switch smart.",
    },
    description: {
      ar: "موديول R4 بيتركّب خلف المفتاح أو داخل علبة التوصيل، ويدعم Wi-Fi وتشغيل الأجهزة عن بُعد ومؤقتات ذكية.",
      en: "The R4 installs behind a switch or inside a junction box, adding Wi-Fi control, timers and schedules.",
    },
    categoryId: "cat-switches",
    brandId: "brand-sonoff",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "SN-BASIC-R4",
    price: 950,
    stock: 40,
    imageFamily: "module",
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("أقصى حمل", "Max load", "10 أمبير", "10 A", 1),
      spec("المقاس", "Size", "صغير يناسب علبة التوصيل", "Compact junction-box size", 2),
    ],
  }),
  product({
    id: "prod-tuya-socket",
    slug: "tuya-smart-socket-16a",
    name: { ar: "مقبس ذكي تويا 16 أمبير", en: "Tuya Smart Socket 16A" },
    shortDescription: {
      ar: "مقبس Wi-Fi عملي بتحكم من التطبيق ومؤقتات.",
      en: "A practical Wi-Fi socket with app control and schedules.",
    },
    description: {
      ar: "مقبس تويا 16 أمبير بيتحكم في الأجهزة الثقيلة زي السخان والتكييف، مع حماية من الحرارة الزائدة وتشغيل صوتي.",
      en: "The 16A Tuya socket handles heavy appliances, with overheat protection and voice control.",
    },
    categoryId: "cat-switches",
    brandId: "brand-tuya",
    tagIds: ["tag-wifi", "tag-alexa", "tag-google-home"],
    baseSku: "TY-SOCKET-16",
    price: 880,
    discount: percent(20),
    stock: 60,
    imageFamily: "plug",
    featured: true,
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("أقصى حمل", "Max load", "16 أمبير / 3680 وات", "16 A / 3680 W", 1),
      spec("الحماية", "Protection", "حماية من الحمل الزائد", "Overload protection", 2),
    ],
  }),
  product({
    id: "prod-cordless-curtain",
    slug: "cordless-zigbee-curtain-motor",
    name: { ar: "موتور ستائر زيجبي من كوردليس", en: "Cordless Zigbee Curtain Motor" },
    shortDescription: {
      ar: "موتور ستائر هادئ بتحكم زيجبي وفتح تدريجي.",
      en: "A quiet Zigbee curtain motor with smooth gradual opening.",
    },
    description: {
      ar: "موتور ستائر زيجبي من كوردليس بيتحرك بهدوء وبيدعم التحكم من التطبيق والصوت، مع إمكانية ضبط نسب الفتح والمشاهد. يحتاج هب زيجبي.",
      en: "The Cordless Zigbee curtain motor runs quietly with app and voice control, percentage opening and scenes. Requires a Zigbee hub.",
    },
    categoryId: "cat-hubs-curtains",
    brandId: "brand-cordless",
    tagIds: ["tag-zigbee", "tag-alexa", "tag-google-home"],
    baseSku: "CD-CURTAIN-ZB",
    price: 3350,
    discount: percent(12),
    stock: 15,
    imageFamily: "curtain",
    featured: true,
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("أقصى حمل", "Max load", "50 كجم", "50 kg", 1),
      spec("مستوى الصوت", "Noise", "أقل من 35 ديسيبل", "Under 35 dB", 2),
    ],
  }),
  product({
    id: "prod-moes-curtain",
    slug: "moes-wifi-curtain-motor",
    name: { ar: "موتور ستائر Wi-Fi من مويس", en: "Moes Wi-Fi Curtain Motor" },
    shortDescription: {
      ar: "موتور ستائر Wi-Fi مباشر بدون هب.",
      en: "A direct Wi-Fi curtain motor with no hub required.",
    },
    description: {
      ar: "موتور مويس بيشتغل مباشرة على Wi-Fi ويتحكم في الستائر من التطبيق أو بالصوت، مع جدولة يومية.",
      en: "The Moes motor connects straight to Wi-Fi for app and voice control, with daily schedules.",
    },
    categoryId: "cat-hubs-curtains",
    brandId: "brand-moes",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "MOES-CURTAIN-WF",
    price: 2950,
    stock: 12,
    imageFamily: "curtain",
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("أقصى حمل", "Max load", "45 كجم", "45 kg", 1),
      spec("الجدولة", "Scheduling", "مدعومة", "Supported", 2),
    ],
  }),
  product({
    id: "prod-aqara-hub-m3",
    slug: "aqara-hub-m3",
    name: { ar: "هب أقارا M3", en: "Aqara Hub M3" },
    shortDescription: {
      ar: "هب مركزي يدعم Zigbee وMatter وHomeKit.",
      en: "A central hub supporting Zigbee, Matter and HomeKit.",
    },
    description: {
      ar: "هب M3 هو عقل البيت الذكي: يربط أجهزة أقارا والزوار والواي فاي، ويدعم Matter عشان تجمع أنظمة مختلفة في واجهة واحدة.",
      en: "The M3 is the brain of the home: it bridges Aqara Zigbee devices, and supports Matter to unite different ecosystems in one app.",
    },
    categoryId: "cat-hubs-curtains",
    brandId: "brand-aqara",
    tagIds: ["tag-zigbee", "tag-matter", "tag-homekit", "tag-alexa", "tag-google-home"],
    baseSku: "AQ-HUB-M3",
    price: 3700,
    stock: 8,
    imageFamily: "hub",
    featured: true,
    newArrival: true,
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0 + Matter", "Zigbee 3.0 + Matter", 0),
      spec("الاتصال", "Connectivity", "Wi-Fi + Ethernet", "Wi-Fi + Ethernet", 1),
      spec("عدد الأجهزة", "Device capacity", "حتى ١٢٧ جهاز", "Up to 127 devices", 2),
    ],
  }),
  product({
    id: "prod-tuya-gateway",
    slug: "tuya-zigbee-gateway",
    name: { ar: "جيت واي زيجبي من تويا", en: "Tuya Zigbee Gateway" },
    shortDescription: {
      ar: "بوابة زيجبي صغيرة تربط الحساسات والمفاتيح.",
      en: "A compact Zigbee gateway that connects sensors and switches.",
    },
    description: {
      ar: "بوابة تويا بتوفر اتصال زيجبي مستقر وتغطي مساحات كبيرة، وتدعم عشرات الأجهزة في نفس الشبكة.",
      en: "The Tuya gateway offers stable Zigbee coverage for large spaces and dozens of devices on one network.",
    },
    categoryId: "cat-hubs-curtains",
    brandId: "brand-tuya",
    tagIds: ["tag-zigbee", "tag-wifi"],
    baseSku: "TY-ZB-GW",
    price: 1250,
    discount: percent(10),
    stock: 22,
    imageFamily: "hub",
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("الاتصال", "Connectivity", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 1),
      spec("عدد الأجهزة", "Device capacity", "حتى ٦٤ جهاز", "Up to 64 devices", 2),
    ],
  }),
  product({
    id: "prod-aqara-motion-p1",
    slug: "aqara-motion-sensor-p1",
    name: { ar: "حساس حركة P1 من أقارا", en: "Aqara Motion Sensor P1" },
    shortDescription: {
      ar: "حساس حركة دقيق ببطارية تدوم سنوات.",
      en: "A precise motion sensor with multi-year battery life.",
    },
    description: {
      ar: "حساس P1 بيكتشف الحركة بزاوية واسعة وبيشغّل الإضاءة أو المشاهد تلقائياً. بطارية تدوم حتى ٥ سنوات.",
      en: "The P1 detects motion across a wide angle and triggers lights or scenes automatically. Battery lasts up to five years.",
    },
    categoryId: "cat-sensors",
    brandId: "brand-aqara",
    tagIds: ["tag-zigbee", "tag-homekit", "tag-alexa"],
    baseSku: "AQ-MOTION-P1",
    price: 1350,
    discount: percent(20),
    stock: 30,
    imageFamily: "sensor",
    featured: true,
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("زاوية الكشف", "Detection angle", "170°", "170°", 1),
      spec("البطارية", "Battery", "CR2450 حتى ٥ سنوات", "CR2450 up to 5 years", 2),
    ],
  }),
  product({
    id: "prod-aqara-door-p2",
    slug: "aqara-door-window-sensor-p2",
    name: { ar: "حساس باب وشباك P2 من أقارا", en: "Aqara Door & Window Sensor P2" },
    shortDescription: {
      ar: "حساس فتح وإغلاق بتقنية Matter.",
      en: "An open/close sensor built on Matter.",
    },
    description: {
      ar: "حساس P2 بيعتمد على Thread وMatter عشان يشتغل مع منظومات مختلفة، وبيبعت تنبيه فور فتح الباب أو الشباك.",
      en: "The P2 uses Thread and Matter to work across ecosystems, sending instant alerts when a door or window opens.",
    },
    categoryId: "cat-sensors",
    brandId: "brand-aqara",
    tagIds: ["tag-matter", "tag-homekit"],
    baseSku: "AQ-DOOR-P2",
    price: 1220,
    discount: percent(10),
    stock: 26,
    imageFamily: "sensor",
    newArrival: true,
    specs: [
      spec("البروتوكول", "Protocol", "Thread + Matter", "Thread + Matter", 0),
      spec("البطارية", "Battery", "CR2032 حتى سنتين", "CR2032 up to 2 years", 1),
      spec("المسافة", "Gap distance", "حتى ٢٢ مم", "Up to 22 mm", 2),
    ],
  }),
  product({
    id: "prod-sonoff-snzb02d",
    slug: "sonoff-snzb-02d-sensor",
    name: { ar: "حساس حرارة ورطوبة SNZB-02D", en: "Sonoff SNZB-02D Temp & Humidity" },
    shortDescription: {
      ar: "شاشة E-ink تعرض الحرارة والرطوبة بدقة.",
      en: "An E-ink display showing accurate temperature and humidity.",
    },
    description: {
      ar: "حساس SNZB-02D بيقيس الحرارة والرطوبة وبيعرضهم على شاشة واضحة، وبيشتغل مع أتمتة التكييف والمراوح.",
      en: "The SNZB-02D measures temperature and humidity on a clear E-ink display, ready for climate automation.",
    },
    categoryId: "cat-sensors",
    brandId: "brand-sonoff",
    tagIds: ["tag-zigbee", "tag-alexa"],
    baseSku: "SN-SNZB-02D",
    price: 980,
    stock: 35,
    imageFamily: "sensor",
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("دقة الحرارة", "Temp accuracy", "±0.3°C", "±0.3°C", 1),
      spec("البطارية", "Battery", "CR2477 حتى سنتين", "CR2477 up to 2 years", 2),
    ],
  }),
  product({
    id: "prod-tuya-leak",
    slug: "tuya-water-leak-sensor",
    name: { ar: "حساس تسريب مياه من تويا", en: "Tuya Water Leak Sensor" },
    shortDescription: {
      ar: "إنذار فوري عند اكتشاف أي تسريب مياه.",
      en: "Instant alerts the moment water is detected.",
    },
    description: {
      ar: "حساس صغير بيتحط تحت الغسالة أو السخان وبيبعت إشعار فور ملامسة المياه، عشان تنقذ بيتك من الأضرار.",
      en: "Place it under the washing machine or water heater for instant alerts on contact with water.",
    },
    categoryId: "cat-sensors",
    brandId: "brand-tuya",
    tagIds: ["tag-zigbee", "tag-alexa"],
    baseSku: "TY-LEAK-01",
    price: 890,
    discount: percent(15),
    stock: 28,
    imageFamily: "sensor",
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("البطارية", "Battery", "CR2032 حتى سنتين", "CR2032 up to 2 years", 1),
      spec("الإنذار", "Alarm", "إشعار فوري + صوت", "Instant push + sound", 2),
    ],
  }),
  product({
    id: "prod-hue-bulb",
    slug: "philips-hue-color-bulb-e27",
    name: { ar: "لمبة فيليبس هيو ملونة E27", en: "Philips Hue Color Bulb E27" },
    shortDescription: {
      ar: "١٦ مليون لون وإضاءة بيضاء قابلة للتعديل.",
      en: "16 million colours plus adjustable white light.",
    },
    description: {
      ar: "لمبة هيو بتقدم ألوان غنية وإضاءة بيضاء دافئة أو باردة، وتشتغل مع هب هيو ومشاهد الإضاءة الاحترافية.",
      en: "The Hue bulb delivers rich colour and adjustable white light, paired with the Hue Bridge for professional scenes.",
    },
    categoryId: "cat-lighting",
    brandId: "brand-philips-hue",
    tagIds: ["tag-zigbee", "tag-homekit", "tag-alexa", "tag-google-home"],
    baseSku: "PH-HUE-E27",
    price: 1950,
    discount: percent(10),
    stock: 18,
    imageFamily: "lighting",
    featured: true,
    newArrival: true,
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee (Hue Bridge)", "Zigbee (Hue Bridge)", 0),
      spec("شدة الإضاءة", "Brightness", "1100 لومن", "1100 lm", 1),
      spec("الألوان", "Colours", "١٦ مليون لون", "16 million colours", 2),
    ],
  }),
  product({
    id: "prod-hue-strip",
    slug: "philips-hue-lightstrip-2m",
    name: { ar: "شريط إضاءة فيليبس هيو 2 متر", en: "Philips Hue Lightstrip 2m" },
    shortDescription: {
      ar: "شريط إضاءة مرن بألوان غنية وإضاءة غير مباشرة.",
      en: "A flexible colour lightstrip for rich indirect lighting.",
    },
    description: {
      ar: "شريط هيو 2 متر بيضيف إضاءة غير مباشرة أنيقة خلف التلفزيون أو تحت المطبخ، وقابل للتوصيل بامتدادات.",
      en: "The 2m Hue strip adds elegant indirect light behind a TV or under kitchen cabinets, and can be extended.",
    },
    categoryId: "cat-lighting",
    brandId: "brand-philips-hue",
    tagIds: ["tag-zigbee", "tag-homekit", "tag-alexa"],
    baseSku: "PH-STRIP-2M",
    price: 2850,
    stock: 10,
    imageFamily: "lighting",
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee (Hue Bridge)", "Zigbee (Hue Bridge)", 0),
      spec("الطول", "Length", "2 متر قابل للتمديد", "2 m extendable", 1),
      spec("الإضاءة", "Output", "1600 لومن", "1600 lm", 2),
    ],
  }),
  product({
    id: "prod-tuya-bulb",
    slug: "tuya-rgb-bulb-e27",
    name: { ar: "لمبة تويا RGB ذكية E27", en: "Tuya RGB Smart Bulb E27" },
    shortDescription: {
      ar: "لمبة Wi-Fi ملونة بأسعار اقتصادية.",
      en: "An affordable colour Wi-Fi bulb.",
    },
    description: {
      ar: "لمبة تويا بتشتغل مباشرة على Wi-Fi بدون هب، وتدعم ملايين الألوان ومؤقتات ومشاهد بسيطة.",
      en: "The Tuya bulb connects directly over Wi-Fi with no hub, offering millions of colours, timers and simple scenes.",
    },
    categoryId: "cat-lighting",
    brandId: "brand-tuya",
    tagIds: ["tag-wifi", "tag-alexa", "tag-google-home"],
    baseSku: "TY-BULB-RGB",
    price: 820,
    discount: percent(25),
    stock: 65,
    imageFamily: "lighting",
    featured: true,
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("شدة الإضاءة", "Brightness", "900 لومن", "900 lm", 1),
      spec("الألوان", "Colours", "RGB + أبيض قابل للتعديل", "RGB + tunable white", 2),
    ],
  }),
  product({
    id: "prod-the-lux-downlight",
    slug: "the-lux-zigbee-downlight-7w",
    name: { ar: "سبوت ليد زيجبي 7 وات من ذا لوكس", en: "The Lux Zigbee LED Downlight 7W" },
    shortDescription: {
      ar: "سبوت ذكي مدمج بإضاءة قابلة للتعديل.",
      en: "A compact smart downlight with adjustable light.",
    },
    description: {
      ar: "سبوت زيجبي 7 وات من ذا لوكس بيناسب الأسقف الجبس وبيتحكم في درجة اللون والسطوع من التطبيق.",
      en: "The Lux 7W Zigbee downlight fits plaster ceilings and adjusts colour temperature and brightness from the app.",
    },
    categoryId: "cat-lighting",
    brandId: "brand-the-lux",
    tagIds: ["tag-zigbee", "tag-alexa"],
    baseSku: "LX-DOWN-7W",
    price: 920,
    discount: percent(10),
    stock: 45,
    imageFamily: "lighting",
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee 3.0", "Zigbee 3.0", 0),
      spec("القدرة", "Power", "7 وات", "7 W", 1),
      spec("درجة اللون", "Colour temp", "2700K – 6500K", "2700K – 6500K", 2),
    ],
  }),
  product({
    id: "prod-avatto-relay",
    slug: "avatto-wifi-relay-module",
    name: {
      ar: "موديول ريلاي Wi-Fi من أفاتو بقياس استهلاك",
      en: "Avatto Wi-Fi Relay Module with Power Metering",
    },
    shortDescription: {
      ar: "موديول Wi-Fi مع قياس استهلاك الكهرباء.",
      en: "A Wi-Fi relay module with power measurement.",
    },
    description: {
      ar: "موديول ريلاي أفاتو بيتركّب خلف المفتاح ويدعم التحكم المحلي والسحابي وقياس الاستهلاك، بدون هب.",
      en: "The Avatto relay module installs behind a switch with local and cloud control plus power metering. No hub needed.",
    },
    categoryId: "cat-switches",
    brandId: "brand-avatto",
    tagIds: ["tag-wifi", "tag-alexa", "tag-google-home"],
    baseSku: "AV-RELAY-PM",
    price: 1390,
    stock: 20,
    imageFamily: "module",
    featured: true,
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("أقصى حمل", "Max load", "16 أمبير", "16 A", 1),
      spec("قياس الطاقة", "Power metering", "مدعوم", "Supported", 2),
    ],
  }),
  product({
    id: "prod-hazer-dimmer",
    slug: "hazer-wifi-dimmer-module",
    name: { ar: "موديول تعتيم Wi-Fi من هازر", en: "Hazer Wi-Fi Dimmer Module" },
    shortDescription: {
      ar: "موديول تعتيم ذكي يدعم الإضاءة القابلة للتعتيم.",
      en: "A smart dimmer module for dimmable lighting.",
    },
    description: {
      ar: "موديول تعتيم هازر بيتحكم في شدة الإضاءة من التطبيق أو المفتاح، ويدعم الإضاءة LED القابلة للتعتيم بدون وميض.",
      en: "The Hazer dimmer module controls brightness from the app or wall switch, with flicker-free dimmable LED support.",
    },
    categoryId: "cat-lighting",
    brandId: "brand-hazer",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "HZ-DIMMER",
    price: 1850,
    discount: fixed(120),
    stock: 14,
    imageFamily: "module",
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi 2.4GHz", "Wi-Fi 2.4GHz", 0),
      spec("أقصى حمل", "Max load", "220 وات LED", "220 W LED", 1),
      spec("التعتيم", "Dimming", "بدون وميض", "Flicker-free", 2),
    ],
  }),
  product({
    id: "prod-dahua-camera",
    slug: "dahua-indoor-wifi-camera-2k",
    name: { ar: "كاميرا داخلية Wi-Fi 2.5K من داهوا", en: "Dahua Indoor Wi-Fi Camera 2.5K" },
    shortDescription: {
      ar: "كاميرا 2.5K برؤية ليلية وتتبع ذكي.",
      en: "A 2.5K camera with night vision and AI tracking.",
    },
    description: {
      ar: "كاميرا داهوا بتصور بدقة 2.5K وزاوية واسعة، وبتتبع الحركة وتبعت تنبيهات على الموبايل. مناسبة للداخل.",
      en: "The Dahua indoor camera records in 2.5K with a wide angle, tracks motion and sends phone alerts.",
    },
    categoryId: "cat-locks-cameras",
    brandId: "brand-dahua",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "DH-CAM-25K",
    price: 2350,
    discount: percent(15),
    stock: 14,
    imageFamily: "camera",
    featured: true,
    specs: [
      spec("الدقة", "Resolution", "2.5K (2560×1440)", "2.5K (2560×1440)", 0),
      spec("الرؤية الليلية", "Night vision", "حتى ١٠ أمتار", "Up to 10 m", 1),
      spec("التخزين", "Storage", "كارت حتى 256GB", "microSD up to 256GB", 2),
    ],
  }),
  product({
    id: "prod-tuya-doorbell",
    slug: "tuya-smart-video-doorbell",
    name: { ar: "جرس باب بالكاميرا من تويا", en: "Tuya Smart Video Doorbell" },
    shortDescription: {
      ar: "جرس بكاميرا واتصال ثنائي الاتجاه.",
      en: "A video doorbell with two-way audio.",
    },
    description: {
      ar: "جرس تويا بيكاميرا 1080p وصوت ثنائي الاتجاه، وبيبعت تنبيه لما حد يقرب من الباب، مع بطارية قابلة للشحن.",
      en: "The Tuya doorbell offers a 1080p camera, two-way audio and proximity alerts, powered by a rechargeable battery.",
    },
    categoryId: "cat-locks-cameras",
    brandId: "brand-tuya",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "TY-DOORBELL",
    price: 2700,
    discount: percent(10),
    stock: 9,
    imageFamily: "camera",
    newArrival: true,
    specs: [
      spec("الدقة", "Resolution", "1080p", "1080p", 0),
      spec("الصوت", "Audio", "ثنائي الاتجاه", "Two-way", 1),
      spec("البطارية", "Battery", "بطارية قابلة للشحن", "Rechargeable battery", 2),
    ],
  }),
  product({
    id: "prod-aqara-lock-u200",
    slug: "aqara-smart-lock-u200",
    name: { ar: "قفل ذكي U200 من أقارا", en: "Aqara Smart Lock U200" },
    shortDescription: {
      ar: "قفل ذكي بتقنية Matter وفتح بالبصمة.",
      en: "A Matter-enabled smart lock with fingerprint entry.",
    },
    description: {
      ar: "قفل U200 بيوفّر فتح بالبصمة والكود والتطبيق، ويدعم Matter وHomeKit، مع تصميم مقاوم للماء يناسب الأبواب الخارجية.",
      en: "The U200 supports fingerprint, PIN and app entry, with Matter and HomeKit support and a weather-resistant design for exterior doors.",
    },
    categoryId: "cat-locks-cameras",
    brandId: "brand-aqara",
    tagIds: ["tag-matter", "tag-homekit", "tag-bluetooth"],
    baseSku: "AQ-LOCK-U200",
    price: 9400,
    discount: percent(8),
    imageFamily: "lock",
    featured: true,
    colors: [
      { id: "v-black", ar: "أسود", en: "Black", hex: "#1C1C1C", stock: 3 },
      { id: "v-silver", ar: "فضي", en: "Silver", hex: "#C9C9C4", stock: 2 },
    ],
    specs: [
      spec("البروتوكول", "Protocol", "Matter + Bluetooth", "Matter + Bluetooth", 0),
      spec("طرق الفتح", "Entry methods", "بصمة، كود، تطبيق، مفتاح", "Fingerprint, PIN, app, key", 1),
      spec("المقاومة", "Weather rating", "IP65", "IP65", 2),
      spec("البطارية", "Battery", "حتى ٨ أشهر", "Up to 8 months", 3),
    ],
  }),
  product({
    id: "prod-hidvision-lock",
    slug: "hidvision-wifi-smart-lock",
    name: { ar: "قفل ذكي Wi-Fi من هيد فيجن", en: "Hidvision Wi-Fi Smart Lock" },
    shortDescription: {
      ar: "قفل Wi-Fi بفتح بالبصمة والكود.",
      en: "A Wi-Fi smart lock with fingerprint and PIN entry.",
    },
    description: {
      ar: "قفل هيد فيجن بيشتغل مباشرة على Wi-Fi، ويدعم البصمة والكود والتطبيق، ومناسب للمكاتب والشقق.",
      en: "The Hidvision lock connects over Wi-Fi and supports fingerprint, PIN and app entry for homes and offices.",
    },
    categoryId: "cat-locks-cameras",
    brandId: "brand-hidvision",
    tagIds: ["tag-wifi", "tag-bluetooth", "tag-alexa"],
    baseSku: "HV-LOCK-WIFI",
    price: 4700,
    stock: 3,
    imageFamily: "lock",
    newArrival: true,
    colors: [
      { id: "v-black", ar: "أسود", en: "Black", hex: "#1B1B1B", stock: 4 },
      { id: "v-gold", ar: "ذهبي", en: "Gold", hex: "#C9A96E", stock: 3 },
    ],
    specs: [
      spec("البروتوكول", "Protocol", "Wi-Fi + Bluetooth", "Wi-Fi + Bluetooth", 0),
      spec("طرق الفتح", "Entry methods", "بصمة، كود، تطبيق", "Fingerprint, PIN, app", 1),
      spec("البطارية", "Battery", "٤ بطاريات AA", "4 × AA batteries", 2),
    ],
  }),
  product({
    id: "prod-hue-motion",
    slug: "philips-hue-motion-sensor",
    name: { ar: "حساس حركة فيليبس هيو", en: "Philips Hue Motion Sensor" },
    shortDescription: {
      ar: "حساس حركة يشغّل مشاهد الإضاءة تلقائياً.",
      en: "A motion sensor that triggers lighting scenes automatically.",
    },
    description: {
      ar: "حساس هيو بيشغّل الإضاءة لما تدخل الغرفة ويطفّيها لما تخرج، مع حساس إضاءة مدمج. يحتاج هب هيو.",
      en: "The Hue sensor turns lights on when you enter and off when you leave, with a built-in light sensor. Requires the Hue Bridge.",
    },
    categoryId: "cat-sensors",
    brandId: "brand-philips-hue",
    tagIds: ["tag-zigbee", "tag-homekit", "tag-alexa"],
    baseSku: "PH-MOTION",
    price: 2100,
    stock: 12,
    imageFamily: "sensor",
    specs: [
      spec("البروتوكول", "Protocol", "Zigbee (Hue Bridge)", "Zigbee (Hue Bridge)", 0),
      spec("زاوية الكشف", "Detection angle", "100°", "100°", 1),
      spec("البطارية", "Battery", "AA حتى سنتين", "AA up to 2 years", 2),
    ],
  }),
  product({
    id: "prod-alexa-echo-dot-5",
    slug: "alexa-echo-dot-5",
    name: {
      ar: "سماعة أليكسا إيكو دوت الجيل الخامس",
      en: "Amazon Echo Dot (5th Gen)",
    },
    shortDescription: {
      ar: "سماعة ذكية صغيرة بصوت قوي ومساعد أليكسا.",
      en: "A compact smart speaker with rich sound and Alexa.",
    },
    description: {
      ar: "إيكو دوت الجيل الخامس بيقدم صوت أوضح وباس أعمق في تصميم صغير، مع مساعد أليكسا للتحكم في أجهزة البيت الذكية وسماع الموسيقى والأخبار وضبط المنبهات.",
      en: "Echo Dot 5th Gen delivers clearer vocals and deeper bass in a compact design, with Alexa to control compatible smart devices, play music and news, and set alarms.",
    },
    categoryId: "cat-smart-speakers",
    brandId: "brand-alexa",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "ALX-DOT5",
    price: 3799,
    stock: 15,
    imageUrls: ["/images/products/alexa/echo-dot-5.jpg"],
    featured: true,
    newArrival: true,
    specs: [
      spec("المساعد الصوتي", "Voice assistant", "أليكسا", "Alexa", 0),
      spec("الاتصال", "Connectivity", "Wi-Fi + Bluetooth", "Wi-Fi + Bluetooth", 1),
      spec("الصوت", "Speaker", "سماعة أمامية 1.73 بوصة", "1.73\" front-firing speaker", 2),
      spec("الأبعاد", "Dimensions", "100 × 100 × 89 مم", "100 × 100 × 89 mm", 3),
    ],
    howItWorks: {
      ar: "وصّل السماعة بالكهرباء والواي فاي، وربطها بتطبيق أليكسا، وبعدها تقدر تطلب أغاني أو تتحكم في الأجهزة المتوافقة بصوتك.",
      en: "Plug it in, connect to Wi-Fi and set it up in the Alexa app, then ask for music or control compatible smart devices by voice.",
    },
    installationTips: {
      ar: "حط السماعة في مكان قريب من الراوتر بعيد عن ضوضاء التكييف، وتأكد من كلمة سر الواي فاي قبل الإعداد.",
      en: "Place it near your router away from air-conditioner noise, and have your Wi-Fi password ready during setup.",
    },
    whatsInBox: {
      ar: "سماعة إيكو دوت 5 + محول طاقة + دليل سريع",
      en: "Echo Dot (5th Gen) + power adapter + quick start guide",
    },
  }),
  product({
    id: "prod-alexa-echo-show-5",
    slug: "alexa-echo-show-5",
    name: {
      ar: "شاشة أليكسا إيكو شو 5 الذكية",
      en: "Amazon Echo Show 5 Smart Display",
    },
    shortDescription: {
      ar: "شاشة ذكية 5.5 بوصة بصوت محسّن ومساعد أليكسا.",
      en: "A 5.5-inch smart display with improved sound and Alexa.",
    },
    description: {
      ar: "إيكو شو 5 بيجمع بين شاشة لمس 5.5 بوصة وصوت قوي، عشان تشوف الطقس والأخبار وتجراء مكالمات فيديو وتتحكم في كاميرات وأجهزة البيت الذكية بصوتك أو بلمسة.",
      en: "Echo Show 5 combines a 5.5-inch touchscreen with rich sound so you can check weather and news, make video calls and control compatible cameras and smart devices by voice or touch.",
    },
    categoryId: "cat-smart-speakers",
    brandId: "brand-alexa",
    tagIds: ["tag-wifi", "tag-alexa"],
    baseSku: "ALX-SHOW5",
    price: 5999,
    stock: 10,
    imageUrls: ["/images/products/alexa/echo-show-5.jpg"],
    featured: true,
    newArrival: true,
    specs: [
      spec("الشاشة", "Display", "5.5 بوصة لمس", "5.5\" touchscreen", 0),
      spec("الكاميرا", "Camera", "كاميرا مدمجة", "Built-in camera", 1),
      spec("الاتصال", "Connectivity", "Wi-Fi + Bluetooth", "Wi-Fi + Bluetooth", 2),
      spec("الأبعاد", "Dimensions", "147 × 91 × 82 مم", "147 × 91 × 82 mm", 3),
    ],
    howItWorks: {
      ar: "شغّل الشاشة واربطها بالواي فاي وتطبيق أليكسا، وبعدها تتحكم في أجهزة البيت المتوافقة وتشوف الكاميرات وتشغّل المحتوى بصوتك.",
      en: "Power it on, connect to Wi-Fi and the Alexa app, then control compatible smart devices, view cameras and play content by voice.",
    },
    installationTips: {
      ar: "حط الشاشة على كومود أو مكتب قريب من فيش كهرباء، وممكن تقفل الكاميرا بغطاء مدمج وقت ما تحب.",
      en: "Place it on a nightstand or desk near a power outlet; the built-in camera shutter can be closed whenever you like.",
    },
    whatsInBox: {
      ar: "إيكو شو 5 + محول طاقة + دليل سريع",
      en: "Echo Show 5 + power adapter + quick start guide",
    },
  }),
  product({
    id: "prod-yasmin-mini",
    slug: "yasmin-mini-ai-speaker",
    name: {
      ar: "سماعة ياسمينا ميني الذكية",
      en: "Yasmina Mini AI Smart Speaker",
    },
    shortDescription: {
      ar: "سماعة ذكية عربية بالذكاء الاصطناعي بجودة صوت 12 واط.",
      en: "An Arabic AI smart speaker with 12W sound.",
    },
    description: {
      ar: "ياسمينا ميني مساعدك الصوتي العربي بالذكاء الاصطناعي: بتتكلم عربي وإنجليزي، بتشغل القرآن والموسيقى، بتضبط مواقيت الصلاة والتذكيرات، وبتتحكم في أجهزة منزلك الذكية بصوتك.",
      en: "Yasmina Mini is your Arabic AI voice assistant: it speaks Arabic and English, plays Quran and music, handles prayer times and reminders, and controls compatible smart-home devices by voice.",
    },
    categoryId: "cat-smart-speakers",
    brandId: "brand-yasmin",
    tagIds: ["tag-wifi"],
    baseSku: "YSM-MINI",
    price: 5499,
    discount: fixed(500),
    stock: 20,
    imageUrls: [
      "/images/products/yasmin/yasmina-mini.jpg",
      "/images/products/yasmin/yasmina-mini-grey.jpg",
    ],
    featured: true,
    newArrival: true,
    specs: [
      spec("المساعد الذكي", "AI assistant", "ياسمينا (عربي وإنجليزي)", "Yasmina (Arabic & English)", 0),
      spec("القدرة الصوتية", "Sound output", "12 واط", "12 W", 1),
      spec("الاتصال", "Connectivity", "Wi-Fi + Bluetooth 5.0", "Wi-Fi + Bluetooth 5.0", 2),
      spec("الميكروفونات", "Microphones", "3 ميكروفونات", "3 microphones", 3),
    ],
    howItWorks: {
      ar: "وصّل ياسمينا بالكهرباء والواي فاي، واعمل الإعداد من تطبيق Yango Play، وبعدها اطلب منها تشغّل الموسيقى أو القرآن أو تتحكم في أجهزة البيت المتوافقة.",
      en: "Plug Yasmina in, connect to Wi-Fi and finish setup in the Yango Play app, then ask it to play music or Quran or control compatible smart-home devices.",
    },
    installationTips: {
      ar: "حطها في مكان مفتوح بعيد عن الحوائط السميكة عشان تسمعك بوضوح، وتأكد من تغطية الواي فاي.",
      en: "Place it in an open spot away from thick walls so it hears you clearly, and make sure Wi-Fi coverage is good.",
    },
    whatsInBox: {
      ar: "سماعة ياسمينا ميني + محول طاقة + دليل استخدام",
      en: "Yasmina Mini + power adapter + user guide",
    },
    warranty: {
      ar: "ضمان 12 شهرًا",
      en: "12-month warranty",
    },
  }),
  product({
    id: "prod-yasmin-lite",
    slug: "yasmin-lite-kids-speaker",
    name: {
      ar: "سماعة ياسمينا لايت الذكية للأطفال",
      en: "Yasmina Lite Kids AI Speaker",
    },
    shortDescription: {
      ar: "سماعة ذكية للأطفال بقصص وأغاني وتحكم أبوي.",
      en: "A kids' smart speaker with stories, songs and parental controls.",
    },
    description: {
      ar: "ياسمينا لايت صُممت للأطفال: بتحكي قصص وأغاني، بتساعد في المذاكرة والواجبات، بتتكلم عربي وإنجليزي، ومعاها رقابة أبوية ومحتوى آمن مناسب للأطفال.",
      en: "Yasmina Lite is made for kids: it tells stories and plays songs, helps with homework, speaks Arabic and English, and includes parental controls and kid-safe content.",
    },
    categoryId: "cat-smart-speakers",
    brandId: "brand-yasmin",
    tagIds: ["tag-wifi"],
    baseSku: "YSM-LITE",
    price: 4999,
    stock: 20,
    imageUrls: [
      "/images/products/yasmin/yasmina-lite.jpg",
      "/images/products/yasmin/yasmina-lite-pink.jpg",
    ],
    featured: true,
    newArrival: true,
    specs: [
      spec("المساعد الذكي", "AI assistant", "ياسمينا (عربي وإنجليزي)", "Yasmina (Arabic & English)", 0),
      spec("القدرة الصوتية", "Sound output", "6 واط", "6 W", 1),
      spec("الاتصال", "Connectivity", "Wi-Fi + Bluetooth 5.0", "Wi-Fi + Bluetooth 5.0", 2),
      spec("الرقابة الأبوية", "Parental controls", "مدعومة", "Supported", 3),
    ],
    howItWorks: {
      ar: "وصّلها بالواي فاي واعمل الإعداد من تطبيق Yango Play، وبعدها الطفل يقدر يطلب قصص أو أغاني أو يسأل أسئلة تعليمية تحت رقابتك.",
      en: "Connect it to Wi-Fi and set it up in the Yango Play app, then your child can ask for stories, songs or learning questions under your parental controls.",
    },
    installationTips: {
      ar: "حطها في أوضة الأطفال على مسافة من السرير، واضبط المحتوى المناسب من إعدادات التطبيق.",
      en: "Place it in the kids' room near the bed and adjust age-appropriate content from the app settings.",
    },
    whatsInBox: {
      ar: "سماعة ياسمينا لايت + محول طاقة + دليل استخدام",
      en: "Yasmina Lite + power adapter + user guide",
    },
    warranty: {
      ar: "ضمان 12 شهرًا",
      en: "12-month warranty",
    },
  }),
  product({
    id: "prod-yasmin-midi",
    slug: "yasmin-midi-smart-speaker",
    name: {
      ar: "سماعة ياسمينا ميدي الذكية",
      en: "Yasmina Midi Smart Speaker",
    },
    shortDescription: {
      ar: "سماعة ذكية بقوة 24 واط ودعم Zigbee للتحكم في البيت.",
      en: "A 24W smart speaker with Zigbee for whole-home control.",
    },
    description: {
      ar: "ياسمينا ميدي سماعة ذكية بصوت عميق وقوي 24 واط، وبتحتوي على دعم Zigbee وواي فاي وبلوتوث عشان تكون مركز منزلك الذكي وتتحكم في الأجهزة المتوافقة بصوتك بالعربي أو الإنجليزي.",
      en: "Yasmina Midi is a smart speaker with deep 24W sound and built-in Zigbee, Wi-Fi and Bluetooth so it can act as your smart-home hub and control compatible devices in Arabic or English.",
    },
    categoryId: "cat-smart-speakers",
    brandId: "brand-yasmin",
    tagIds: ["tag-wifi", "tag-zigbee"],
    baseSku: "YSM-MIDI",
    price: 6499,
    stock: 10,
    imageUrls: ["/images/products/yasmin/yasmina-midi.jpg"],
    featured: true,
    newArrival: true,
    specs: [
      spec("المساعد الذكي", "AI assistant", "ياسمينا (عربي وإنجليزي)", "Yasmina (Arabic & English)", 0),
      spec("القدرة الصوتية", "Sound output", "24 واط", "24 W", 1),
      spec("الاتصال", "Connectivity", "Wi-Fi + Zigbee + Bluetooth 5.0", "Wi-Fi + Zigbee + Bluetooth 5.0", 2),
      spec("الميكروفونات", "Microphones", "4 ميكروفونات", "4 microphones", 3),
    ],
    howItWorks: {
      ar: "وصّل ياسمينا ميدي بالكهرباء والواي فاي وربطها بتطبيق Yango Play، وبعدها استخدمها كمساعد صوتي ومركز تحكم لأجهزة Zigbee والواي فاي المتوافقة.",
      en: "Connect Yasmina Midi to power and Wi-Fi, pair it with the Yango Play app, then use it as a voice assistant and hub for compatible Zigbee and Wi-Fi devices.",
    },
    installationTips: {
      ar: "حطها في مكان مركزي في الشقة عشان تغطي أكبر مساحة، وممكن تضيف أجهزة Zigbee المتوافقة من التطبيق.",
      en: "Place it centrally in the home for the best coverage; compatible Zigbee devices can be added from the app.",
    },
    whatsInBox: {
      ar: "سماعة ياسمينا ميدي + محول طاقة + دليل استخدام",
      en: "Yasmina Midi + power adapter + user guide",
    },
    warranty: {
      ar: "ضمان 12 شهرًا",
      en: "12-month warranty",
    },
  }),
];

export const seedSiteSettings = {
  storeName: { ar: "سمارتي", en: "Smarty" },
  tagline: { ar: "بيتك أذكى", en: "A smarter home" },
  description: {
    ar: "مفاتيح وحساسات وإضاءة وتحكم، بضمان وتركيب.",
    en: "Smart switches, sensors and lighting, with warranty and installation.",
  },
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "201285857090",
  phone: "+20 12 85857090",
  email: "hello@smarty.eg",
  address: { ar: "القاهرة، مصر", en: "Cairo, Egypt" },
  hours: {
    ar: "السبت إلى الخميس، 10 صباحاً إلى 8 مساءً",
    en: "Sat to Thu, 10 am to 8 pm",
  },
  social: {
    facebook: "https://facebook.com/",
    instagram: "https://instagram.com/",
    tiktok: "",
    youtube: "",
  },
  currencyCode: "EGP",
  currencySymbol: { ar: "ج.م", en: "EGP" },
  delivery: {
    mode: "whatsapp",
    flatFee: 0,
    freeThreshold: null,
    note: {
      ar: "يتم تأكيد مصاريف التوصيل عبر واتساب",
      en: "Delivery fee is confirmed via WhatsApp",
    },
  },
  logo: null,
  footerText: {
    ar: "سمارتي. بيتك أذكى.",
    en: "Smarty. A smarter home.",
  },
  seo: {
    title: {
      ar: "سمارتي | بيت أذكى",
      en: "Smarty | A smarter home",
    },
    description: {
      ar: "مفاتيح وحساسات وإضاءة ذكية لبيت أهدأ وأسهل.",
      en: "Smart switches, sensors and lighting for a calmer home.",
    },
    ogImage: null,
  },
};
