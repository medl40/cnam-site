import { createContext, useContext, useEffect, useState } from "react";

const ar = {
  brand: "الصندوق الوطني للتأمين الصحي",
  brandShort: "اكنام",
  nav: { home: "الرئيسية", about: "نحن", insured: "المؤمَّنون", providers: "مقدمو الخدمات", employers: "أرباب العمل", news: "الأخبار", tenders: "إعلانات", contact: "اتصل بنا", admin: "فضاء الإدارة", menu: "قائمة", close: "إغلاق" },
  top: { call: "مركز الاتصال", hours: "الإثنين – الجمعة · 08:00 – 16:00" },
  hero: {
    kicker: "الجمهورية الإسلامية الموريتانية",
    lines: ["صحتكم،", "حقٌّ نحميه", "معًا."],
    sub: "أهلا بكم في الموقع الإلكتروني الرسمي للصندوق الوطني للتأمين الصحي في موريتانيا.",
    cta1: "اكتشف خدماتنا", cta2: "اتصل بالرقم 1919",
    chip1: "مقدمو خدمات متعاقدون", chip2: "خدمات إلكترونية E-CNAM", scroll: "مرّر",
  },
  marquee: [
    "تأكد من أن مقدم الرعاية الصحية الذي يستقبلك (سواء في الداخل أو في الخارج) متعاقد مع الصندوق؛ وإلا فلن يتم تعويضك.",
    "العلاج الذي يتم تلقيه في الخارج دون إجلاء طبي مسبق يُغطى فقط وفقًا للسعر الوطني.",
    "يجب إبلاغ الصندوق بأي تغييرات تطرأ على وضع المؤمن عليه الأساسي، أو من يعوله، أو رقم هاتفه، أو حسابه البنكي.",
    "مركز الاتصال: 1919",
  ],
  aud: {
    eyebrow: "فضاءات مخصصة", title: "لكلٍّ مساره، ولكلٍّ خدماته.",
    insured: { t: "المؤمَّنون", d: "الحقوق، والالتزامات، وإجراءات التسجيل، والمزايا المشمولة، وغيرها.", items: ["الحقوق", "الالتزامات", "إجراءات الانتساب"] },
    providers: { t: "مقدمو الخدمات", d: "إبرام الاتفاقيات، ونماذج المطالبات، والفواتير الإلكترونية، والتسيير المبسّط لعمليات التعويض، وغيرها.", items: ["الاتفاقيات", "الفوترة الإلكترونية", "التعويضات"] },
    employers: { t: "أرباب العمل", d: "إجراءات التسجيل، وإقرار الاشتراكات والمدفوعات، وروابط مفيدة، وغيرها.", items: ["إجراءات انتساب الموظفين", "التصريحات ودفع الاشتراكات", "الالتزامات القانونية لرب العمل"] },
    more: "اعرف المزيد",
  },
  dg: {
    eyebrow: "كلمة المدير العام", name: "السيد محمد أحمد سالم محمد رارَه", role: "المدير العام",
    quote: "يسعدني أن أرحّب بجميع المؤمنين والشركاء وزوّار الموقع الإلكتروني للصندوق الوطني للتأمين الصحي، الذي يندرج في إطار توجهنا نحو تعزيز التحول الرقمي وتطوير الإدارة الإلكترونية، بما يتيح الولوج السهل إلى المعلومات والخدمات، ويُحسّن جودة التواصل مع مختلف المستخدمين.",
  },
  news: { eyebrow: "الأخبار", title: "آخر المستجدات", all: "شاهد المزيد", read: "اقرأ المزيد", video: "شاهد الفيديو", back: "العودة إلى الأخبار", empty: "لا توجد أخبار حاليا." },
  ann: { eyebrow: "إعلانات", title: "المناقصات والإعلانات", tender: "مناقصة", notice: "إعلان", recruitment: "إكتتاب", open: "عرض", empty: "لا توجد إعلانات حاليا." },
  faq: {
    eyebrow: "الأسئلة الشائعة", title: "احصل على الإجابة بسرعة",
    q: ["كيف يمكنني متابعة حالة ملفي عبر الإنترنت؟", "كيف أتواصل مع الصندوق في حال وجود مشكلة في ملفي؟", "كيف أبلغ عن خطأ في ملفي؟"],
    a: "في حال واجهتك أي مشكلة، يمكنك التواصل معنا عبر:",
    channels: ["نموذج الاتصال الإلكتروني", "بريدنا الإلكتروني المخصص", "مكاتبنا", "خدمة العملاء عبر الهاتف"],
    foot: "جميع بيانات الاتصال متوفرة في قسم \"اتصل بنا\" على موقعنا الإلكتروني.",
  },
  contact: {
    eyebrow: "اتصل بنا", title: "نحن هنا لخدمتكم.", sub: "أرسلوا رسالتكم وسيتولى فريقنا الرد عليكم في أقرب الآجال.",
    name: "الاسم الكامل", email: "البريد الإلكتروني", phone: "الهاتف", subject: "الموضوع", message: "رسالتكم",
    consent: "لقد قرأت وقبلت الشروط والأحكام", send: "إرسال", sending: "جارٍ الإرسال…", ok: "تم إرسال رسالتكم بنجاح.", err: "تعذّر الإرسال، يرجى التحقق من البيانات.", preview: "نموذج الاتصال غير متاح في هذه المعاينة.",
    info: "معلومات الاتصال", callcenter: "مركز الاتصال",
  },
  footer: { support: "الدعم", tenders: "المناقصات", gallery: "معرض الصور", contact: "اتصل بنا", follow: "تابعونا", rights: "حقوق الطبع والنشر © CNAM", tagline: "نحو تأمين صحي شامل و خدمات أقرب من المؤمنين." },
};

const fr = {
  brand: "Caisse Nationale d'Assurance Maladie",
  brandShort: "CNAM",
  nav: { home: "Accueil", about: "Qui sommes-nous", insured: "Assurés", providers: "Prestataires", employers: "Employeurs", news: "Actualités", tenders: "Annonces", contact: "Contact", admin: "Espace admin", menu: "Menu", close: "Fermer" },
  top: { call: "Call Center", hours: "Lun – Ven · 08:00 – 16:00" },
  hero: {
    kicker: "République Islamique de Mauritanie",
    lines: ["Votre santé,", "un droit que l'on", "protège ensemble."],
    sub: "Bienvenue sur le site officiel de la Caisse Nationale d'Assurance Maladie de Mauritanie.",
    cta1: "Découvrir nos services", cta2: "Appeler le 1919",
    chip1: "Prestataires conventionnés", chip2: "Services en ligne E-CNAM", scroll: "Défiler",
  },
  marquee: [
    "Vérifiez que le prestataire qui vous reçoit (à l'intérieur ou à l'extérieur) est conventionné par la CNAM, sinon vos factures ne seront pas remboursées.",
    "Les soins reçus à l'étranger sans évacuation sanitaire préalable sont couverts uniquement selon le tarif national.",
    "Tout changement de situation de l'assuré principal, de ses ayants droit, de son téléphone ou de son compte bancaire doit être signalé à la CNAM.",
    "Call Center : 1919",
  ],
  aud: {
    eyebrow: "Espaces dédiés", title: "À chacun son parcours, à chacun ses services.",
    insured: { t: "Assurés", d: "Droits, obligations, procédures d'affiliation, prestations couvertes et plus encore.", items: ["Droits", "Obligations", "Procédures d'affiliation"] },
    providers: { t: "Prestataires", d: "Conventionnement, formulaires de réclamation, facturation électronique, gestion simplifiée des remboursements et plus encore.", items: ["Conventions", "Facturation électronique", "Remboursements"] },
    employers: { t: "Employeurs", d: "Procédures d'immatriculation, déclarations et paiement des cotisations, liens utiles et plus encore.", items: ["Affiliation des employés", "Déclarations et cotisations", "Obligations légales de l'employeur"] },
    more: "En savoir plus",
  },
  dg: {
    eyebrow: "Mot du Directeur Général", name: "Mohamed Ahmed Salem MOHAMED RARA", role: "Directeur Général",
    quote: "J'ai le plaisir d'accueillir l'ensemble des assurés, partenaires et visiteurs du site web de la Caisse Nationale d'Assurance Maladie (CNAM), qui s'inscrit dans notre démarche de renforcement de la transformation numérique et de développement de l'administration électronique, afin de faciliter l'accès à l'information et aux services et d'améliorer la qualité de la communication avec l'ensemble des usagers.",
  },
  news: { eyebrow: "Actualités", title: "Les dernières nouvelles", all: "Voir plus", read: "Lire la suite", video: "Voir la vidéo", back: "Retour aux actualités", empty: "Aucune actualité pour le moment." },
  ann: { eyebrow: "Annonces", title: "Appels d'offres & annonces", tender: "Appel d'offres", notice: "Annonce", recruitment: "Recrutement", open: "Voir", empty: "Aucune annonce pour le moment." },
  faq: {
    eyebrow: "FAQ", title: "Obtenez une réponse rapidement",
    q: ["Comment suivre l'état de mon dossier en ligne ?", "Comment contacter la CNAM en cas de problème avec mon dossier ?", "Comment signaler une erreur dans mon dossier ?"],
    a: "En cas de problème, vous pouvez nous contacter via :",
    channels: ["Le formulaire de contact en ligne", "Notre adresse e-mail dédiée", "Nos bureaux", "Le service client par téléphone"],
    foot: "Toutes les coordonnées sont disponibles dans la rubrique « Contact » de notre site.",
  },
  contact: {
    eyebrow: "Contact", title: "Nous sommes à votre écoute.", sub: "Envoyez-nous votre message, notre équipe vous répondra dans les meilleurs délais.",
    name: "Nom complet", email: "E-mail", phone: "Téléphone", subject: "Objet", message: "Votre message",
    consent: "J'ai lu et accepté les termes et conditions", send: "Envoyer", sending: "Envoi…", ok: "Votre message a bien été envoyé.", err: "Envoi impossible, vérifiez les champs.", preview: "Le formulaire de contact n'est pas actif dans cette démo.",
    info: "Info de contact", callcenter: "Call Center",
  },
  footer: { support: "Support", tenders: "Appels d'offres", gallery: "Galerie photos", contact: "Contact", follow: "Suivez-nous", rights: "Copyright © CNAM", tagline: "Vers une assurance maladie universelle et des services plus proches des assurés." },
};

const en = {
  brand: "National Health Insurance Fund",
  brandShort: "CNAM",
  nav: { home: "Home", about: "About us", insured: "Insured", providers: "Providers", employers: "Employers", news: "News", tenders: "Notices", contact: "Contact", admin: "Admin area", menu: "Menu", close: "Close" },
  top: { call: "Call Center", hours: "Mon – Fri · 08:00 – 16:00" },
  hero: {
    kicker: "Islamic Republic of Mauritania",
    lines: ["Your health,", "a right we", "protect together."],
    sub: "Welcome to the official website of the National Health Insurance Fund of Mauritania.",
    cta1: "Explore our services", cta2: "Call 1919",
    chip1: "Contracted providers", chip2: "E-CNAM online services", scroll: "Scroll",
  },
  marquee: [
    "Make sure the provider treating you (in Mauritania or abroad) is contracted with CNAM, otherwise your bills will not be reimbursed.",
    "Care received abroad without prior medical evacuation is covered only at the national rate.",
    "Any change in the situation of the main insured person, dependants, phone number or bank account must be reported to CNAM.",
    "Call Center: 1919",
  ],
  aud: {
    eyebrow: "Dedicated spaces", title: "Every journey, its own services.",
    insured: { t: "Insured", d: "Rights, obligations, registration procedures, covered benefits and more.", items: ["Rights", "Obligations", "Registration procedures"] },
    providers: { t: "Providers", d: "Agreements, claim forms, electronic invoicing, simplified reimbursement management and more.", items: ["Agreements", "E-invoicing", "Reimbursements"] },
    employers: { t: "Employers", d: "Registration procedures, contribution declarations and payments, useful links and more.", items: ["Employee registration", "Declarations & contributions", "Employer legal obligations"] },
    more: "Learn more",
  },
  dg: {
    eyebrow: "Director General's word", name: "Mr. Mohamed Ahmed Salem MOHAMED RARA", role: "Director General",
    quote: "I am pleased to welcome all insured persons, partners and visitors to the website of the National Health Insurance Fund (CNAM), part of our drive to strengthen digital transformation and develop e-administration, making information and services easy to access and improving the quality of communication with all users.",
  },
  news: { eyebrow: "News", title: "Latest updates", all: "See more", read: "Read more", video: "Watch video", back: "Back to news", empty: "No news yet." },
  ann: { eyebrow: "Notices", title: "Tenders & announcements", tender: "Tender", notice: "Notice", recruitment: "Recruitment", open: "Open", empty: "No notices yet." },
  faq: {
    eyebrow: "FAQ", title: "Get an answer quickly",
    q: ["How can I track my file online?", "How do I contact CNAM if there is a problem with my file?", "How do I report an error in my file?"],
    a: "If you face any problem, you can reach us through:",
    channels: ["The online contact form", "Our dedicated e-mail", "Our offices", "Customer service by phone"],
    foot: "All contact details are available in the \"Contact\" section of our website.",
  },
  contact: {
    eyebrow: "Contact", title: "We are here to help.", sub: "Send us your message and our team will get back to you as soon as possible.",
    name: "Full name", email: "E-mail", phone: "Phone", subject: "Subject", message: "Your message",
    consent: "I have read and accept the terms and conditions", send: "Send", sending: "Sending…", ok: "Your message has been sent.", err: "Could not send, please check the fields.", preview: "The contact form is not active in this preview.",
    info: "Contact info", callcenter: "Call Center",
  },
  footer: { support: "Support", tenders: "Tenders", gallery: "Photo gallery", contact: "Contact", follow: "Follow us", rights: "Copyright © CNAM", tagline: "Towards universal health insurance and services closer to the insured." },
};

export const DICT = { ar, fr, en };
const LOCALES = { ar: "ar-u-nu-latn", fr: "fr-FR", en: "en-GB" };
const LangCtx = createContext(null);

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem("cnam-lang") || "ar");
  useEffect(() => {
    localStorage.setItem("cnam-lang", lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  const t = DICT[lang];
  const pick = (obj, field) => obj?.[`${field}_${lang}`] || obj?.[`${field}_ar`] || "";
  const fmtDate = (d, opts = { day: "2-digit", month: "long", year: "numeric" }) => {
    const date = new Date(d);
    return isNaN(date) ? "" : new Intl.DateTimeFormat(LOCALES[lang], opts).format(date);
  };
  return <LangCtx.Provider value={{ lang, setLang, t, pick, fmtDate, rtl: lang === "ar" }}>{children}</LangCtx.Provider>;
}

export const useLang = () => useContext(LangCtx);
