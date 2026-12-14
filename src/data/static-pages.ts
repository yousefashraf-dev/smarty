import type { LocalizedText } from "@/types/models";

export interface StaticSection {
  title: LocalizedText;
  body: LocalizedText;
}

export interface StaticPageContent {
  title: LocalizedText;
  intro: LocalizedText;
  sections: StaticSection[];
}

const t = (ar: string, en: string): LocalizedText => ({ ar, en });

export const ABOUT_PAGE: StaticPageContent = {
  title: t("عن سمارتي", "About Smarty"),
  intro: t(
    "سمارتي متجر مصري متخصص في أجهزة المنزل الذكي الأصلية، بنختار الأجهزة اللي بتشتغل فعلًا مع بعض وبنوفر لها تركيب ودعم حقيقي.",
    "Smarty is an Egyptian store focused on genuine smart-home devices. We pick hardware that actually works together, then back it with real installation and support.",
  ),
  sections: [
    {
      title: t("بدأنا من سؤال بسيط", "We started with a simple question"),
      body: t(
        "ليه شراء جهاز ذكي لازم يكون معقد؟ بدأنا سمارتي عشان نجمع أجهزة موثوقة في مكان واحد، ونشرح الفرق بين البروتوكولات بلغة بسيطة، ونساعد العميل يختار اللي يناسب بيته فعلًا.",
        "Why should buying a smart device be complicated? We started Smarty to bring trusted hardware into one place, explain protocol differences in plain language, and help customers choose what genuinely fits their home.",
      ),
    },
    {
      title: t("اختيار مبني على التجربة", "Chosen from experience"),
      body: t(
        "كل منتج بنختبره في تركيب حقيقي قبل ما نعرضه: هل الشبكة مستقرة؟ هل التطبيق سهل؟ هل الجهاز بيكمل شغل بعد انقطاع النت؟ الإجابات دي هي اللي بتحدد اللي بيوصل لك.",
        "Every product is tested in a real installation before we list it: is the network stable, is the app usable, does the device keep working when the internet drops? Those answers decide what reaches you.",
      ),
    },
    {
      title: t("تركيب ودعم بعد البيع", "Installation and after-sales support"),
      body: t(
        "بنقدم تركيب احترافي لكل مصر، وبنظبط الشبكة والمشاهد والأتمتة، وبنفضل متاحين على واتساب لأي سؤال أو تعديل بعد التسليم.",
        "We offer professional installation across Egypt, tune the network, scenes and automation, and stay available on WhatsApp for questions or adjustments after handover.",
      ),
    },
  ],
};

export const SHIPPING_PAGE: StaticPageContent = {
  title: t("الشحن والتوصيل", "Shipping & delivery"),
  intro: t(
    "بنوصل لكل محافظات مصر، والتوصيل بيتم بالتنسيق معاك على واتساب بعد تأكيد الطلب.",
    "We deliver across Egypt. Delivery is arranged with you on WhatsApp after the order is confirmed.",
  ),
  sections: [
    {
      title: t("مدة التوصيل", "Delivery time"),
      body: t(
        "القاهرة والجيزة: من 1 إلى 3 أيام عمل. باقي المحافظات: من 2 إلى 5 أيام عمل. الأجهزة اللي محتاجة طلب خاص بنأكد المدة قبل الدفع.",
        "Cairo and Giza: 1–3 working days. Other governorates: 2–5 working days. Special-order items have their lead time confirmed before payment.",
      ),
    },
    {
      title: t("مصاريف التوصيل", "Delivery fees"),
      body: t(
        "مصاريف التوصيل بتتحدد حسب المحافظة وحجم الطلب، وبيتم تأكيدها على واتساب قبل الشحن. التوصيل مجاني للطلبات اللي فوق الحد المعلن في العروض.",
        "Delivery fees depend on the governorate and order size, and are confirmed on WhatsApp before dispatch. Delivery is free for orders above the threshold announced in current offers.",
      ),
    },
    {
      title: t("التركيب", "Installation"),
      body: t(
        "التركيب متاح كخدمة إضافية بنسبة 15% من إجمالي المنتجات، ويتم حجزه مع الطلب. الفريق بيوصل في الموعد المتفق عليه وبيسلّم الأجهزة جاهزة للاستخدام.",
        "Installation is available as an add-on at 15% of the products total and can be booked with the order. The team arrives at the agreed time and hands over the devices ready to use.",
      ),
    },
  ],
};

export const RETURNS_PAGE: StaticPageContent = {
  title: t("الاستبدال والضمان", "Returns & warranty"),
  intro: t(
    "عايزينك تكون مرتاح من أول يوم. لو فيه مشكلة في الجهاز أو مش مناسب، بنساعدك في الاستبدال أو الضمان وفق الشروط دي.",
    "We want you comfortable from day one. If a device is faulty or unsuitable, we help with a return or warranty claim under these terms.",
  ),
  sections: [
    {
      title: t("الاستبدال خلال 14 يوم", "14-day returns"),
      body: t(
        "تقدر تطلب استبدال أو استرجاع خلال 14 يوم من الاستلام لو المنتج بحالته الأصلية وعلبته سليمة، ومعاه الفاتورة. الأجهزة اللي ات ركّبت أو اتعدّلت فيها الكهرباء مش بتقبل الاسترجاع إلا لو فيها عيب صناعة.",
        "You can request an exchange or return within 14 days of delivery if the product is in its original condition, with intact packaging and the invoice. Devices that were installed or electrically modified are only accepted for manufacturing faults.",
      ),
    },
    {
      title: t("الضمان", "Warranty"),
      body: t(
        "كل الأجهزة بضمان سنة ضد عيوب الصناعة من الوكيل المعتمد. الضمان مش بيغطي سوء الاستخدام أو التوصيل الكهربائي الخاطئ أو الأعطال الناتجة عن تقلبات الكهرباء.",
        "Every device carries a one-year manufacturing warranty from the authorised distributor. The warranty does not cover misuse, incorrect wiring, or damage from power surges.",
      ),
    },
    {
      title: t("إزاي تطلب استبدال", "How to request"),
      body: t(
        "ابعت لنا على واتساب رقم الطلب واسم المنتج وصور المشكلة. فريق الدعم هيرد خلال يوم عمل واحد ويحدد معاك خطوات الشحن أو الزيارة.",
        "Message us on WhatsApp with the order number, product name and photos of the issue. Support replies within one working day and arranges the return shipping or visit.",
      ),
    },
  ],
};

export const PRIVACY_PAGE: StaticPageContent = {
  title: t("سياسة الخصوصية", "Privacy policy"),
  intro: t(
    "بنحترم خصوصيتك. الصفحة دي بتوضح البيانات اللي بنجمعها وإزاي بنستخدمها وإزاي تقدر تتحكم فيها.",
    "We respect your privacy. This page explains what data we collect, how we use it, and how you can stay in control.",
  ),
  sections: [
    {
      title: t("البيانات اللي بنجمعها", "Data we collect"),
      body: t(
        "بناخد الاسم ورقم الموبايل والعنوان والملاحظات اللي بتكتبها في الطلب أو فورم التركيب، عشان ننفذ الطلب ونتواصل معاك. مش بنجمع بيانات دفع أونلاين لأن الطلب بيتم عبر واتساب.",
        "We collect the name, mobile number, address and notes you submit in an order or installation form so we can fulfil it and contact you. We do not collect online payment data because orders are completed over WhatsApp.",
      ),
    },
    {
      title: t("إزاي بنستخدمها", "How we use it"),
      body: t(
        "بنستخدم البيانات للتوصيل والتركيب والدعم والضمان فقط. مش بنبيع بياناتك أو نشاركها مع طرف تالت غير شركات الشحن أو فريق التركيب بالقدر اللازم لتنفيذ الخدمة.",
        "We use the data only for delivery, installation, support and warranty. We never sell it or share it beyond shipping partners or the installation team to the extent needed to deliver the service.",
      ),
    },
    {
      title: t("الاحتفاظ والحقوق", "Retention and rights"),
      body: t(
        "بنحتفظ ببيانات الطلب للمدة اللازمة للمحاسبة والضمان. تقدر تطلب الاطلاع أو التصحيح أو الحذف على واتساب أو البريد الإلكتروني، وهنستجيب خلال مدة معقولة.",
        "Order data is kept for as long as needed for accounting and warranty. You can request access, correction or deletion via WhatsApp or email, and we respond within a reasonable period.",
      ),
    },
  ],
};

export const TERMS_PAGE: StaticPageContent = {
  title: t("الشروط والأحكام", "Terms & conditions"),
  intro: t(
    "استخدامك لموقع سمارتي أو طلب أي خدمة معناه موافقتك على الشروط دي. بنحدّثها من وقت للتاني، وآخر تحديث ظاهر في تاريخ الصفحة.",
    "Using the Smarty website or ordering a service means you accept these terms. We update them from time to time, and the latest revision is reflected in the page date.",
  ),
  sections: [
    {
      title: t("الطلبات والأسعار", "Orders and pricing"),
      body: t(
        "الأسعار بالجنيه المصري وشاملة الضريبة حيث تنطبق. الطلب بيتأكد نهائيًا بعد مراجعة التوفر على واتساب. لو حصل خطأ واضح في السعر بنبلغك قبل التنفيذ ونقدر نلغي الطلب.",
        "Prices are in Egyptian pounds and include tax where applicable. An order is confirmed after stock is checked on WhatsApp. If an obvious pricing error occurs, we notify you before fulfilment and may cancel the order.",
      ),
    },
    {
      title: t("التركيب والمسؤولية", "Installation and liability"),
      body: t(
        "التركيب بيتم بواسطة فريق مؤهل. لازم يتوفر مصدر كهرباء آمن ومكان مناسب للتركيب. سمارتي مش مسؤولة عن أعطال ناتجة عن كهرباء غير مستقرة أو تدخل من طرف غير معتمد.",
        "Installation is performed by a qualified team. A safe power source and suitable mounting location must be available. Smarty is not liable for faults caused by unstable power or work by unauthorised third parties.",
      ),
    },
    {
      title: t("الملكية الفكرية", "Intellectual property"),
      body: t(
        "كل المحتوى والصور والشعارات على الموقع مملوكة لسمارتي أو لأصحابها، وممنوع إعادة استخدامها تجاريًا بدون إذن مكتوب.",
        "All content, images and marks on the site are owned by Smarty or their respective owners and may not be reused commercially without written permission.",
      ),
    },
  ],
};

export const STATIC_PAGES = {
  about: ABOUT_PAGE,
  shipping: SHIPPING_PAGE,
  returns: RETURNS_PAGE,
  privacy: PRIVACY_PAGE,
  terms: TERMS_PAGE,
} as const;
