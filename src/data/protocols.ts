import type { LocalizedText } from "@/types/models";

export interface ProtocolFaq {
  question: LocalizedText;
  answer: LocalizedText;
}

export interface ProtocolContent {
  slug: "wifi" | "zigbee" | "matter" | "z-wave";
  tagSlug: string;
  name: LocalizedText;
  tagline: LocalizedText;
  description: LocalizedText;
  howItWorks: LocalizedText;
  hub: LocalizedText;
  pros: LocalizedText[];
  cons: LocalizedText[];
  bestFor: LocalizedText;
  faqs: ProtocolFaq[];
}

export const PROTOCOLS: ProtocolContent[] = [
  {
    slug: "wifi",
    tagSlug: "wifi",
    name: { ar: "واي فاي", en: "Wi-Fi" },
    tagline: {
      ar: "أسهل بداية — بدون هب",
      en: "The easiest start — no hub",
    },
    description: {
      ar: "أجهزة تتصل مباشرة بالراوتر وتتحكم فيها من الموبايل. مناسبة للشقق الصغيرة وأول جهاز ذكي في البيت.",
      en: "Devices connect straight to your router and are controlled from your phone. Great for apartments and a first smart device.",
    },
    howItWorks: {
      ar: "كل جهاز فيه شريحة واي فاي وبيتصل بشبكة 2.4GHz. التطبيق بيكلم الجهاز مباشرة أو عن طريق سحابة الشركة المصنعة.",
      en: "Each device has a Wi-Fi chip and joins your 2.4GHz network. The app talks to it directly or through the manufacturer cloud.",
    },
    hub: {
      ar: "مش محتاج هب — راوتر قوي كفاية.",
      en: "No hub needed — a solid router is enough.",
    },
    pros: [
      { ar: "تركيب سريع بدون أجهزة إضافية", en: "Fast setup with no extra hardware" },
      { ar: "أسعار أقل واختيارات كتير", en: "Lower prices and plenty of choice" },
      { ar: "شغال مع أليكسا وجوجل هوم", en: "Works with Alexa and Google Home" },
    ],
    cons: [
      { ar: "ضغط على الراوتر لو الأجهزة كتير", en: "Can load the router with many devices" },
      { ar: "استهلاك بطارية أعلى في الحساسات", en: "Higher battery use in sensors" },
    ],
    bestFor: {
      ar: "الأنسب لو عندك أقل من 20 جهاز وعايز تبدأ بسرعة.",
      en: "Best when you have fewer than 20 devices and want to start quickly.",
    },
    faqs: [
      {
        question: { ar: "محتاج هب؟", en: "Do I need a hub?" },
        answer: { ar: "لأ، الجهاز بيتصل بالراوتر مباشرة.", en: "No, the device connects to your router directly." },
      },
      {
        question: { ar: "بيشتغل على 5GHz؟", en: "Does it work on 5GHz?" },
        answer: {
          ar: "معظم الأجهزة بتشتغل على 2.4GHz فقط، تأكد من الشبكة قبل التركيب.",
          en: "Most devices only support 2.4GHz, so check your network before installing.",
        },
      },
    ],
  },
  {
    slug: "zigbee",
    tagSlug: "zigbee",
    name: { ar: "زيجبي", en: "Zigbee" },
    tagline: {
      ar: "شبكة مستقرة وموفرة للبطارية",
      en: "A stable, battery-friendly mesh",
    },
    description: {
      ar: "بروتوكول شبكي بيبني شبكة بين الأجهزة نفسها، فالتغطية بتقوى كل ما تضيف جهاز. الاختيار المفضل للبيوت الكبيرة.",
      en: "A mesh protocol where devices relay for each other, so coverage improves as you add devices. A favourite for larger homes.",
    },
    howItWorks: {
      ar: "محتاج هب أو جيت واي. الأجهزة المتوصلة بالكهرباء بتعمل راوترات صغيرة وبتوسّع الشبكة، والحساسات بتشتغل ببطارية لسنين.",
      en: "Needs a hub or gateway. Mains-powered devices act as small routers and extend the mesh, while sensors run for years on a battery.",
    },
    hub: {
      ar: "محتاج هب زي أقارا M3 أو جيت واي تويا.",
      en: "Requires a hub such as Aqara M3 or a Tuya gateway.",
    },
    pros: [
      { ar: "تغطية قوية في البيوت الكبيرة", en: "Strong coverage in larger homes" },
      { ar: "بطارية الحساسات بتطول", en: "Long sensor battery life" },
      { ar: "شغل محلي أسرع وأكثر خصوصية", en: "Faster, more private local control" },
    ],
    cons: [
      { ar: "تكلفة هب إضافية", en: "Extra hub cost" },
      { ar: "البروتوكولات مش كلها متوافقة", en: "Not every vendor ecosystem is compatible" },
    ],
    bestFor: {
      ar: "الأنسب لو بتجهز بيت كامل بحساسات وإضاءة.",
      en: "Best when you are fitting a whole home with sensors and lighting.",
    },
    faqs: [
      {
        question: { ar: "محتاج هب؟", en: "Do I need a hub?" },
        answer: { ar: "أيوه، الهب هو اللي بيربط الأجهزة بالواي فاي.", en: "Yes, the hub bridges devices to your Wi-Fi." },
      },
      {
        question: { ar: "أقدر أخلط واي فاي وزيجبي؟", en: "Can I mix Wi-Fi and Zigbee?" },
        answer: {
          ar: "أيوه، وده شائع: واي فاي للأجهزة البسيطة وزيجبي للحساسات والشبكة الكبيرة.",
          en: "Yes, and it is common: Wi-Fi for simple devices and Zigbee for sensors and larger networks.",
        },
      },
    ],
  },
  {
    slug: "matter",
    tagSlug: "matter",
    name: { ar: "ماتر", en: "Matter" },
    tagline: {
      ar: "معيار موحد بين المنصات",
      en: "One standard across platforms",
    },
    description: {
      ar: "معيار جديد بيخلي الأجهزة تتكلم مع أليكسا وجوجل وآبل مع بعض. بيقلل الارتباط بتطبيق شركة واحدة.",
      en: "A new standard that lets devices work across Alexa, Google and Apple. It reduces lock-in to a single vendor app.",
    },
    howItWorks: {
      ar: "الجهاز بيتم تعريفه بكود QR مرة واحدة، وبعدها بيظهر في كل المنصات المتوافقة. بعض الأجهزة بتحتاج هب/بريدج.",
      en: "A device is paired once with a QR code and then appears across supported platforms. Some devices still need a hub or bridge.",
    },
    hub: {
      ar: "حسب الجهاز — بعضه مباشر وبعضه محتاج بريدج.",
      en: "Depends on the device — some are direct, others need a bridge.",
    },
    pros: [
      { ar: "توافق واسع مع المنصات", en: "Broad platform compatibility" },
      { ar: "مستقبل أطول للجهاز", en: "Better long-term relevance" },
      { ar: "تحكم محلي أفضل", en: "Better local control" },
    ],
    cons: [
      { ar: "لسه الأجهزة المتوفرة محدودة", en: "Still a limited device selection" },
      { ar: "بعض الميزات ناقصة حسب الشركة", en: "Some features vary by vendor" },
    ],
    bestFor: {
      ar: "الأنسب لو عايز أجهزة تعيش مع تغيير المنصات.",
      en: "Best if you want devices that survive platform changes.",
    },
    faqs: [
      {
        question: { ar: "ماتر بديل لزيجبي؟", en: "Is Matter a replacement for Zigbee?" },
        answer: {
          ar: "مش بالضبط؛ ماتر معيار توافق فوق تقنيات مختلفة، وزيجبي شبكة محلية.",
          en: "Not exactly; Matter is an interoperability standard while Zigbee is a local mesh network.",
        },
      },
    ],
  },
  {
    slug: "z-wave",
    tagSlug: "z-wave",
    name: { ar: "زد ويف", en: "Z-Wave" },
    tagline: {
      ar: "شبكة مستقرة للمشاريع",
      en: "A stable mesh for projects",
    },
    description: {
      ar: "بروتوكول شبكي بتردد منخفض، معروف بالاستقرار وقلة التداخل. شائع في أنظمة الأمان والمشاريع الكبيرة.",
      en: "A low-frequency mesh protocol known for stability and low interference. Common in security systems and larger projects.",
    },
    howItWorks: {
      ar: "محتاج هب متوافق. الأجهزة بتبني شبكة بينها وبين بعض، وكل جهاز موصول بالكهرباء بيقوي الشبكة.",
      en: "Requires a compatible hub. Devices form a mesh and every mains-powered device strengthens it.",
    },
    hub: {
      ar: "محتاج هب متوافق مع Z-Wave.",
      en: "Requires a Z-Wave compatible hub.",
    },
    pros: [
      { ar: "استقرار وتداخل أقل", en: "Stable with less interference" },
      { ar: "مناسب للأمان والأقفال", en: "Great for security and locks" },
      { ar: "شغل محلي بدون سحابة", en: "Local control without the cloud" },
    ],
    cons: [
      { ar: "أجهزة أقل توفرًا في مصر", en: "Fewer devices available in Egypt" },
      { ar: "أسعار أعلى غالبًا", en: "Often higher prices" },
    ],
    bestFor: {
      ar: "الأنسب للمشاريع اللي بتدور على استقرار وأمان.",
      en: "Best for projects prioritising stability and security.",
    },
    faqs: [
      {
        question: { ar: "زد ويف زي زيجبي؟", en: "Is Z-Wave like Zigbee?" },
        answer: {
          ar: "الاتنين mesh، لكن زد ويف بتردد مختلف ومتوافق مع أجهزة أقل.",
          en: "Both are mesh, but Z-Wave uses a different frequency and supports fewer devices.",
        },
      },
    ],
  },
];

export function getProtocol(slug: string): ProtocolContent | undefined {
  return PROTOCOLS.find((protocol) => protocol.slug === slug);
}
