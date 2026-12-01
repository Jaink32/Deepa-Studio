const filterButtons = document.querySelectorAll<HTMLButtonElement>(".filter");
const designCards = document.querySelectorAll<HTMLElement>(".design-card");

type Language = "hi" | "en" | "hinglish";
const languageSelect = document.querySelector<HTMLSelectElement>("#language-select");

const translations: Record<Language, Record<string, string[]>> = {
  hi: {
    ".loader-caption": ["आपके लिए प्यार से तैयार"],
    ".language-picker span": ["भाषा"],
    ".nav-links a": ["होम", "डिज़ाइन", "हमारी कहानी", "संपर्क"],
    ".header-cta": ["अपना डिज़ाइन बनवाएँ <span>↗</span>"],
    ".menu-toggle": ["☰"],
    ".hero-copy .eyebrow": ["<span></span> प्यार से हाथों से तैयार"],
    ".hero h1": ["हर सिलाई में<br />एक <em>खासियत।</em>"],
    ".hero-text": ["आपके हर खास दिन के लिए, आपकी पसंद और बेहतरीन फिटिंग के साथ बने ब्लाउज़ डिज़ाइन।"],
    ".hero-actions .button": ["डिज़ाइन देखें <span>↓</span>"],
    ".hero-actions .text-link": ["हमारे बारे में <span>↗</span>"],
    ".hero-note strong": ["हर पीस आपके लिए तैयार"],
    ".hero-note p": ["<strong>हर पीस आपके लिए तैयार</strong><br />आपकी पसंद, आपके अंदाज़ में"],
    ".image-caption small": ["त्योहार कलेक्शन · 2025"],
    ".round-stamp span": ["प्यार से", "तैयार"],
    ".hero-side-label": ["नाप के अनुसार · आपके लिए"],
    ".trust-strip span": ["✳ &nbsp; हर बार बेहतरीन फिटिंग", "✳ &nbsp; हाथों से की गई बारीक कारीगरी", "✳ &nbsp; आपकी पसंद, आपका डिज़ाइन"],
    ".section-heading .eyebrow": ["स्टूडियो कलेक्शन"],
    ".section-heading h2": ["हर मौके का<br /><em>अपना डिज़ाइन।</em>"],
    ".section-intro": ["कुछ पसंद आए? उससे प्रेरणा लेकर आपके लिए कुछ खास सिलते हैं।"],
    ".filters .filter": ["सभी डिज़ाइन", "त्योहार", "क्लासिक", "मॉडर्न"],
    ".card-info p": ["त्योहार · ज़री का काम", "क्लासिक · हाथ की कढ़ाई", "मॉडर्न · खास आस्तीन"],
    ".all-designs": ["अपने कस्टम डिज़ाइन पर बात करें <span>↗</span>"],
    ".reviews .eyebrow": ["दीपा स्टूडियो से"],
    ".reviews h2": ["आपकी पसंद,<br /><em>हमारी प्रेरणा।</em>"],
    ".reviews-intro": ["हमारे Instagram पर डिज़ाइन देखें और अपनी सिलाई की कहानी साझा करें।"],
    ".social-story-card:nth-child(1) strong": ["हाथों की कारीगरी"],
    ".social-story-card:nth-child(1) > span:last-child": ["हर सिलाई में बारीकी"],
    ".social-story-card:nth-child(2) strong": ["आपका खास दिन"],
    ".social-story-card:nth-child(2) > span:last-child": ["आपकी पसंद के रंग और अंदाज़"],
    ".social-story-card:nth-child(3) strong": ["आपके लिए खास"],
    ".social-story-card:nth-child(3) > span:last-child": ["फिटिंग जो आप पर जँचे"],
    ".instagram-showcase-link": ["Instagram पर हमसे जुड़ें <span>↗</span>"],
    ".story-tag": ["✿ &nbsp; हर धागे में प्यार"],
    ".story-copy .eyebrow": ["नमस्ते, हम दीपा हैं"],
    ".story h2": ["कपड़े से बढ़कर,<br />एक <em>अहसास।</em>"],
    ".story-copy>p:not(.eyebrow)": ["हर ब्लाउज़ की अपनी एक कहानी होती है। हम आपकी पसंद सुनते हैं, आपके खास मौके को समझते हैं और प्यार से आपके लिए सही डिज़ाइन बनाते हैं।", "शादी हो, त्योहार हो या खुद के लिए कुछ खूबसूरत — हर सिलाई आपके नाम।"],
    ".story-copy .text-link": ["अपनी कहानी बताएँ <span>↗</span>"],
    ".contact .eyebrow": ["आइए, कुछ खूबसूरत बनाएँ"],
    ".contact h2": ["आपका अगला खास<br /><em>ब्लाउज़ यहीं से।</em>"],
    ".contact>p:not(.eyebrow)": ["डिज़ाइन, फिटिंग या ऑर्डर के लिए हमसे बात करें।"],
    ".contact .button": ["WhatsApp पर बात करें <span>↗</span>", "WhatsApp पर जानकारी भेजें <span>↗</span>"],
    ".contact small": ["उदाहरण नंबर — यहाँ अपना WhatsApp नंबर डालें"],
    "footer p": ["ऐसी सिलाई जो आपकी कहानी कहे। © 2025 दीपा स्टूडियो"],
    "footer>a:last-child": ["ऊपर जाएँ ↑"],
  },
  en: {
    ".loader-caption": ["CUSTOM-MADE WITH CARE"],
    ".language-picker span": ["Language"],
    ".nav-links a": ["Home", "Designs", "Our story", "Contact"],
    ".header-cta": ["Create your design <span>↗</span>"],
    ".menu-toggle": ["☰"],
    ".hero-copy .eyebrow": ["<span></span> HANDCRAFTED WITH LOVE"],
    ".hero h1": ["Every stitch<br />has a <em>story.</em>"],
    ".hero-text": ["Blouse designs made for your special days, with your personal style and a perfect fit."],
    ".hero-actions .button": ["Explore designs <span>↓</span>"],
    ".hero-actions .text-link": ["Our story <span>↗</span>"],
    ".hero-note p": ["<strong>Custom-made for you</strong><br />in your style, just for you"],
    ".image-caption small": ["Festive Collection · 2025"],
    ".round-stamp span": ["MADE WITH", "CARE"],
    ".hero-side-label": ["MADE TO MEASURE · MADE FOR YOU"],
    ".trust-strip span": ["✳ &nbsp; A beautiful fit, every time", "✳ &nbsp; Hand-finished details", "✳ &nbsp; Your style, your design"],
    ".section-heading .eyebrow": ["THE STUDIO EDIT"],
    ".section-heading h2": ["A design for<br /><em>every occasion.</em>"],
    ".section-intro": ["See something you like? We can use it as inspiration and make it your own."],
    ".filters .filter": ["All designs", "Festive", "Classic", "Modern"],
    ".card-info p": ["Festive · Zari work", "Classic · Hand embroidery", "Modern · Statement sleeves"],
    ".all-designs": ["Let’s discuss your custom design <span>↗</span>"],
    ".reviews .eyebrow": ["A LITTLE DEEPA STUDIO"],
    ".reviews h2": ["Your style,<br /><em>our inspiration.</em>"],
    ".reviews-intro": ["Explore designs on Instagram and share your stitching story with us."],
    ".social-story-card:nth-child(1) strong": ["Hand-finished details"],
    ".social-story-card:nth-child(1) > span:last-child": ["Thoughtful work in every stitch"],
    ".social-story-card:nth-child(2) strong": ["Made for your day"],
    ".social-story-card:nth-child(2) > span:last-child": ["Your colors, your style"],
    ".social-story-card:nth-child(3) strong": ["Made just for you"],
    ".social-story-card:nth-child(3) > span:last-child": ["A fit that feels like yours"],
    ".instagram-showcase-link": ["Find us on Instagram <span>↗</span>"],
    ".story-tag": ["✿ &nbsp; Love in every thread"],
    ".story-copy .eyebrow": ["HELLO, WE ARE DEEPA"],
    ".story h2": ["More than fabric,<br />a <em>feeling.</em>"],
    ".story-copy>p:not(.eyebrow)": ["Every blouse has a story. We listen to what you love, understand your occasion, and thoughtfully create a design that feels like you.", "For a wedding, a festival, or simply something beautiful for yourself — every stitch is made for you."],
    ".story-copy .text-link": ["Tell us your story <span>↗</span>"],
    ".contact .eyebrow": ["LET’S CREATE SOMETHING BEAUTIFUL"],
    ".contact h2": ["Your next special<br /><em>blouse starts here.</em>"],
    ".contact>p:not(.eyebrow)": ["Talk to us about designs, fitting, or an order."],
    ".contact .button": ["Chat with us on WhatsApp <span>↗</span>", "Send details on WhatsApp <span>↗</span>"],
    ".contact small": ["Sample number — replace this with your WhatsApp number"],
    "footer p": ["Stitching that tells your story. © 2025 Deepa Studio"],
    "footer>a:last-child": ["Back to top ↑"],
  },
  hinglish: {
    ".loader-caption": ["PYAAR SE AAPKE LIYE TAIYAAR"],
    ".language-picker span": ["Language"],
    ".nav-links a": ["Home", "Designs", "Hamari kahani", "Contact"],
    ".header-cta": ["Apna design banwayein <span>↗</span>"],
    ".menu-toggle": ["☰"],
    ".hero-copy .eyebrow": ["<span></span> PYAAR SE HAATHON SE TAIYAAR"],
    ".hero h1": ["Har silai mein<br />ek <em>khaasiyat.</em>"],
    ".hero-text": ["Aapke har khaas din ke liye, aapki pasand aur perfect fitting ke saath bane blouse designs."],
    ".hero-actions .button": ["Designs dekhein <span>↓</span>"],
    ".hero-actions .text-link": ["Hamari kahani <span>↗</span>"],
    ".hero-note p": ["<strong>Har piece aapke liye custom-made</strong><br />aapki pasand, aapke andaaz mein"],
    ".image-caption small": ["Festive Collection · 2025"],
    ".round-stamp span": ["MADE WITH", "CARE"],
    ".hero-side-label": ["Aapke naap ke hisaab se · Aapke liye"],
    ".trust-strip span": ["✳ &nbsp; Har baar perfect fitting", "✳ &nbsp; Hand-finished details", "✳ &nbsp; Aapki pasand, aapka design"],
    ".section-heading .eyebrow": ["STUDIO COLLECTION"],
    ".section-heading h2": ["Har mauke ka<br /><em>apna design.</em>"],
    ".section-intro": ["Kuch pasand aaye? Usse inspiration lekar aapke liye kuch khaas silte hain."],
    ".filters .filter": ["Sabhi designs", "Festive", "Classic", "Modern"],
    ".card-info p": ["Festive · Zari work", "Classic · Hand embroidery", "Modern · Statement sleeves"],
    ".all-designs": ["Apne custom design par baat karein <span>↗</span>"],
    ".reviews .eyebrow": ["DEEPA STUDIO KI JHALAK"],
    ".reviews h2": ["Aapki pasand,<br /><em>hamari inspiration.</em>"],
    ".reviews-intro": ["Instagram par designs dekhein aur apni stitching story hamare saath share karein."],
    ".social-story-card:nth-child(1) strong": ["Hand-finished details"],
    ".social-story-card:nth-child(1) > span:last-child": ["Har stitch mein pyaar se kiya kaam"],
    ".social-story-card:nth-child(2) strong": ["Aapka special day"],
    ".social-story-card:nth-child(2) > span:last-child": ["Aapke colors, aapka style"],
    ".social-story-card:nth-child(3) strong": ["Aapke liye custom-made"],
    ".social-story-card:nth-child(3) > span:last-child": ["Perfect fitting, aapke andaaz mein"],
    ".instagram-showcase-link": ["Instagram par humse judein <span>↗</span>"],
    ".story-tag": ["✿ &nbsp; Har dhaage mein pyaar"],
    ".story-copy .eyebrow": ["NAMASTE, HUM DEEPA HAIN"],
    ".story h2": ["Kapde se zyada,<br />ek <em>ehsaas.</em>"],
    ".story-copy>p:not(.eyebrow)": ["Har blouse ki apni ek kahani hoti hai. Hum aapki pasand sunte hain, aapka mauka samajhte hain, aur pyaar se aapke liye perfect design banate hain.", "Shaadi ho, tyohar ho ya khud ke liye kuch khoobsurat — har silai aapke naam."],
    ".story-copy .text-link": ["Apni kahani batayein <span>↗</span>"],
    ".contact .eyebrow": ["CHALIYE, KUCH KHOOBSURAT BANAYEIN"],
    ".contact h2": ["Aapka agla khaas<br /><em>blouse yahin se.</em>"],
    ".contact>p:not(.eyebrow)": ["Design, fitting ya order ke liye humse baat karein."],
    ".contact .button": ["WhatsApp par baat karein <span>↗</span>", "WhatsApp par details bhejein <span>↗</span>"],
    ".contact small": ["Sample number — yahan apna WhatsApp number update karein"],
    "footer p": ["Silai jo aapki kahani kahe. © 2025 Deepa Studio"],
    "footer>a:last-child": ["Wapas upar jaayein ↑"],
  },
};

const whatsappMessages: Record<Language, string> = {
  hi: "नमस्ते Deepa Studio, मुझे ब्लाउज़ सिलवाने में रुचि है। कृपया डिज़ाइन, सिलाई और ऑर्डर की प्रक्रिया के बारे में जानकारी दें।",
  en: "Hello Deepa Studio, I'm interested in getting a blouse tailored. Could you please share your designs, tailoring details, and how to place an order?",
  hinglish: "Namaste Deepa Studio, mujhe blouse silwane mein interest hai. Please designs, stitching aur order process ke baare mein details share karein.",
};

const contactTranslations: Record<Language, Record<string, string>> = {
  hi: {
    phoneLabel: "फ़ोन", addressLabel: "स्टूडियो का पता", addressValue: "पता जल्द जोड़ा जाएगा", hoursLabel: "स्टूडियो का समय", hoursValue: "सुबह 10 से शाम 7 बजे तक। इस समय के अलावा आने से पहले कॉल करें।", socialLabel: "सोशल मीडिया", facebookValue: "Facebook प्रोफ़ाइल का लिंक जल्द जोड़ा जाएगा", replyNote: "जवाब मिलने का समय जल्द बताया जाएगा।", formTitle: "अपनी जानकारी भेजें", nameLabel: "आपका नाम", formPhoneLabel: "आपका फ़ोन नंबर", occasionLabel: "खास अवसर", occasionDefault: "अवसर चुनें", occasionWedding: "शादी", occasionFestive: "त्योहार", occasionEveryday: "रोज़मर्रा के लिए", occasionOther: "अन्य", designLabel: "डिज़ाइन या फिटिंग की जानकारी", photoLabel: "रेफ़रेंस फ़ोटो (वैकल्पिक)", photoHelp: "WhatsApp खुलने के बाद फ़ोटो चैट में जोड़ें।", formSubmit: "WhatsApp पर जानकारी भेजें <span>↗</span>", formNote: "जानकारी WhatsApp संदेश में खुलेगी; भेजने से पहले आप उसे देख सकते हैं।", namePlaceholder: "अपना नाम लिखें", phonePlaceholder: "अपना फ़ोन नंबर लिखें", designPlaceholder: "अपनी पसंद का डिज़ाइन बताएँ (वैकल्पिक)",
  },
  en: {
    phoneLabel: "Phone", addressLabel: "Studio address", addressValue: "Address will be added soon", hoursLabel: "Studio hours", hoursValue: "10 AM–7 PM. Please call before visiting outside these hours.", socialLabel: "Social media", facebookValue: "Facebook profile link will be added soon", replyNote: "Response time details will be added soon.", formTitle: "Send us your details", nameLabel: "Your name", formPhoneLabel: "Your phone number", occasionLabel: "Occasion", occasionDefault: "Choose an occasion", occasionWedding: "Wedding", occasionFestive: "Festive", occasionEveryday: "Everyday wear", occasionOther: "Other", designLabel: "Design or fitting details", photoLabel: "Reference photo (optional)", photoHelp: "Attach the photo in WhatsApp after the chat opens.", formSubmit: "Send details on WhatsApp <span>↗</span>", formNote: "Your details will open in a WhatsApp message for you to review before sending.", namePlaceholder: "Enter your name", phonePlaceholder: "Enter your phone number", designPlaceholder: "Tell us what design you have in mind (optional)",
  },
  hinglish: {
    phoneLabel: "Phone", addressLabel: "Studio ka address", addressValue: "Address jald hi add hoga", hoursLabel: "Studio timings", hoursValue: "10 AM se 7 PM tak. Is time ke baad aane se pehle call karein.", socialLabel: "Social media", facebookValue: "Facebook profile ka link jald add hoga", replyNote: "Reply ka expected time jald share karenge.", formTitle: "Apni details bhejein", nameLabel: "Aapka naam", formPhoneLabel: "Aapka phone number", occasionLabel: "Kis mauke ke liye", occasionDefault: "Mauka choose karein", occasionWedding: "Shaadi", occasionFestive: "Tyohar", occasionEveryday: "Roz pehenne ke liye", occasionOther: "Kuch aur", designLabel: "Design ya fitting details", photoLabel: "Reference photo (optional)", photoHelp: "WhatsApp khulne ke baad photo chat mein attach karein.", formSubmit: "WhatsApp par details bhejein <span>↗</span>", formNote: "Aapki details WhatsApp message mein khulengi; bhejne se pehle review kar sakte hain.", namePlaceholder: "Apna naam likhein", phonePlaceholder: "Apna phone number likhein", designPlaceholder: "Apni pasand ka design batayein (optional)",
  },
};

const occasionLabels: Record<Language, Record<string, string>> = {
  hi: { wedding: "शादी", festive: "त्योहार", everyday: "रोज़मर्रा के लिए", other: "अन्य" },
  en: { wedding: "Wedding", festive: "Festive", everyday: "Everyday wear", other: "Other" },
  hinglish: { wedding: "Shaadi", festive: "Tyohar", everyday: "Roz pehenne ke liye", other: "Kuch aur" },
};

type FormMessageKey = "sending" | "dispatched" | "networkError" | "invalidName" | "invalidPhone" | "invalidDate" | "invalidDetails" | "invalidPhoto" | "photoReadError" | "spam" | "statusUnavailable";
const formFeedback: Record<Language, Record<FormMessageKey | "photoHelp" | "formNote", string>> = {
  hi: {
    photoHelp: "JPG, PNG या WEBP फ़ोटो, अधिकतम 5 MB।",
    formNote: "फ़ॉर्म की जानकारी enquiry के लिए Google Apps Script को भेजी जाएगी।",
    sending: "Enquiry भेजी जा रही है…",
    dispatched: "Enquiry request भेजी गई। वेबसाइट Google Sheet में सेव होने की पुष्टि नहीं कर सकती।",
    networkError: "Enquiry भेजी नहीं जा सकी। जानकारी सुरक्षित है—दोबारा कोशिश करें या WhatsApp पर संपर्क करें।",
    invalidName: "कृपया अपना नाम 2 से 100 अक्षरों के बीच लिखें।",
    invalidPhone: "कृपया सही फ़ोन नंबर डालें।",
    invalidDate: "कृपया कार्यक्रम की सही तारीख चुनें।",
    invalidDetails: "डिज़ाइन की जानकारी 1,000 अक्षरों से कम रखें।",
    invalidPhoto: "कृपया 5 MB तक की JPG, PNG या WEBP फ़ोटो चुनें।",
    photoReadError: "फ़ोटो पढ़ी नहीं जा सकी। दूसरी फ़ोटो चुनकर फिर कोशिश करें।",
    spam: "फ़ॉर्म जमा नहीं हो सका। कृपया दोबारा कोशिश करें।",
    statusUnavailable: "जवाब नहीं मिला। कृपया दोबारा कोशिश करें या स्टूडियो से संपर्क करें।",
  },
  en: {
    photoHelp: "JPG, PNG or WEBP photos, up to 5 MB.",
    formNote: "Form details will be sent to Google Apps Script for this enquiry.",
    sending: "Sending enquiry…",
    dispatched: "Enquiry request dispatched. This page cannot confirm whether it was saved in Google Sheets.",
    networkError: "Could not send the enquiry. Your details are still here—please retry or contact us on WhatsApp.",
    invalidName: "Enter a name between 2 and 100 characters.",
    invalidPhone: "Please enter a valid phone number.",
    invalidDate: "Please choose a valid event date.",
    invalidDetails: "Keep the design details within 1,000 characters.",
    invalidPhoto: "Choose a JPG, PNG or WEBP photo no larger than 5 MB.",
    photoReadError: "The photo could not be read. Choose it again and retry.",
    spam: "The form could not be submitted. Please try again.",
    statusUnavailable: "We couldn't confirm the enquiry result. Please retry or contact the studio.",
  },
  hinglish: {
    photoHelp: "JPG, PNG ya WEBP photo, maximum 5 MB.",
    formNote: "Form ki details enquiry ke liye Google Apps Script ko bheji jayengi.",
    sending: "Enquiry bheji ja rahi hai…",
    dispatched: "Enquiry request bhej di gayi. Website Google Sheet mein save hone ki confirmation nahi kar sakti.",
    networkError: "Enquiry send nahi ho paayi. Aapki details yahin hain—dobara try karein ya WhatsApp par contact karein.",
    invalidName: "Apna naam 2 se 100 characters ke beech likhein.",
    invalidPhone: "Please sahi phone number enter karein.",
    invalidDate: "Please sahi function/event date choose karein.",
    invalidDetails: "Design details 1,000 characters ke andar rakhein.",
    invalidPhoto: "5 MB tak ki JPG, PNG ya WEBP photo select karein.",
    photoReadError: "Photo read nahi ho paayi. Doosri photo select karke retry karein.",
    spam: "Form submit nahi ho paaya. Please dobara try karein.",
    statusUnavailable: "Enquiry ka result confirm nahi ho paaya. Dobara try karein ya studio se contact karein.",
  },
};

let activeFormMessage: FormMessageKey | null = null;
let successfulEnquiryId: string | null = null;
const appsScriptUrl = "https://script.google.com/macros/s/AKfycbzxv6AlpOHwBG2hmSJWgix_HjQtpV9yjW2ZT9SU0ri5snG_LelhdbmZT-3mbAc7naybIA/exec";

type AppsScriptResult = {
  pending?: boolean;
  expired?: boolean;
  success?: boolean;
  duplicate?: boolean;
  enquiryId?: string;
  existingEnquiryId?: string;
  existingCustomerName?: string;
  existingOccasion?: string;
  existingEventDate?: string;
  existingTimestamp?: string;
  message?: string;
};

type EnquiryPayload = {
  name: string;
  phone: string;
  occasion: string;
  eventDate: string;
  details: string;
  photoBase64: string;
  photoType: string;
};

type PendingSubmission = { payload: EnquiryPayload; whatsappWindow: Window | null };

const duplicateDialogCopy: Record<Language, Record<string, string>> = {
  hi: {
    title: "\u092e\u093f\u0932\u0924\u0940-\u091c\u0941\u0932\u0924\u0940 enquiry \u092e\u093f\u0932\u0940", description: "\u0907\u0928 \u091c\u093e\u0928\u0915\u093e\u0930\u093f\u092f\u094b\u0902 \u0938\u0947 \u092e\u093f\u0932\u0924\u0940 \u0939\u0941\u0908 \u090f\u0915 enquiry \u092a\u0939\u0932\u0947 \u0938\u0947 \u0939\u0948\u0964 \u0906\u0917\u0947 \u092c\u0922\u093c\u0928\u0947 \u0938\u0947 \u092a\u0939\u0932\u0947 \u0909\u0938\u0947 \u0926\u0947\u0916 \u0932\u0947\u0902\u0964", id: "Enquiry ID", name: "\u0917\u094d\u0930\u093e\u0939\u0915 \u0915\u093e \u0928\u093e\u092e", occasion: "\u0905\u0935\u0938\u0930", date: "\u0915\u093e\u0930\u094d\u092f\u0915\u094d\u0930\u092e \u0915\u0940 \u0924\u093e\u0930\u0940\u0916", none: "\u0928\u0939\u0940\u0902 \u0926\u0940 \u0917\u0908", cancel: "Enquiry \u0930\u0926\u094d\u0926 \u0915\u0930\u0947\u0902", continue: "\u092b\u093f\u0930 \u092d\u0940 \u091c\u093e\u0930\u0940 \u0930\u0916\u0947\u0902", success: "Enquiry \u0938\u094d\u0935\u0940\u0915\u093e\u0930 \u0939\u0941\u0908\u0964 \u0906\u092a\u0915\u093e Enquiry ID \u0939\u0948:",
  },
  en: {
    title: "Possible duplicate enquiry", description: "An enquiry with matching details already exists. Review it before continuing.", id: "Enquiry ID", name: "Customer name", occasion: "Occasion", date: "Event date", none: "Not provided", cancel: "Close", success: "Enquiry accepted. Your Enquiry ID is:",
  },
  hinglish: {
    title: "Similar enquiry pehle se hai", description: "In details se match karti enquiry mil gayi. Aage badhne se pehle use check kar lein.", id: "Enquiry ID", name: "Customer name", occasion: "Mauka", date: "Function/event date", none: "Nahi diya", cancel: "Band karein", success: "Enquiry accept ho gayi. Aapka Enquiry ID hai:",
  },
};

let pendingSubmission: PendingSubmission | null = null;
let isSubmitting = false;

function createRequestToken(): string {
  if (crypto.randomUUID) return crypto.randomUUID().replace(/-/g, "").toLowerCase();
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function pollAppsScriptResult(requestToken: string): Promise<AppsScriptResult> {
  type CallbackWindow = Window & { DeepaStudioEnquiryCallbacks?: Record<string, (result: AppsScriptResult) => void> };
  const callbackWindow = window as CallbackWindow;
  callbackWindow.DeepaStudioEnquiryCallbacks ??= {};
  const callbackKey = `cb_${requestToken}`;

  return new Promise((resolve, reject) => {
    let finished = false;
    let retryTimer = 0;
    let timeoutTimer = 0;
    let activeScript: HTMLScriptElement | null = null;
    const cleanup = () => {
      finished = true;
      window.clearTimeout(retryTimer);
      window.clearTimeout(timeoutTimer);
      activeScript?.remove();
      delete callbackWindow.DeepaStudioEnquiryCallbacks?.[callbackKey];
    };

    callbackWindow.DeepaStudioEnquiryCallbacks![callbackKey] = (result) => {
      activeScript?.remove();
      activeScript = null;
      if (result?.pending) {
        retryTimer = window.setTimeout(load, 350);
        return;
      }
      cleanup();
      resolve(result);
    };

    const load = () => {
      if (finished) return;
      activeScript = document.createElement("script");
      activeScript.src = `${appsScriptUrl}?requestToken=${requestToken}&callback=DeepaStudioEnquiryCallbacks.${callbackKey}&t=${Date.now()}`;
      activeScript.onerror = () => {
        activeScript?.remove();
        activeScript = null;
        retryTimer = window.setTimeout(load, 500);
      };
      document.head.appendChild(activeScript);
    };

    timeoutTimer = window.setTimeout(() => {
      cleanup();
      reject(new Error("statusUnavailable"));
    }, 30000);
    load();
  });
}

async function dispatchEnquiry(payload: EnquiryPayload): Promise<AppsScriptResult> {
  const requestToken = createRequestToken();
  const statusPromise = pollAppsScriptResult(requestToken);
  const postPromise = fetch(appsScriptUrl, {
    method: "POST",
    mode: "no-cors",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify({ ...payload, requestToken }),
  });
  // The Apps Script cache bridge can report the decision before its email work
  // completes. Keep the opaque POST rejection handled without delaying the result.
  void postPromise.catch(() => undefined);
  return statusPromise;
}

function setSuccessfulEnquiryMessage(enquiryId: string): void {
  activeFormMessage = null;
  successfulEnquiryId = enquiryId;
  const status = document.querySelector<HTMLElement>("#form-status");
  if (status) status.textContent = `${duplicateDialogCopy[currentLanguage].success} ${enquiryId}`;
}

function renderDuplicateDialog(result: AppsScriptResult): void {
  const copy = duplicateDialogCopy[currentLanguage];
  const dialog = document.querySelector<HTMLDialogElement>("#duplicate-dialog");
  if (!dialog) return;
  const setText = (selector: string, value: string) => {
    const element = dialog.querySelector<HTMLElement>(selector);
    if (element) element.textContent = value;
  };
  setText("#duplicate-title", copy.title);
  setText("#duplicate-description", copy.description);
  setText("#duplicate-id-label", copy.id);
  setText("#duplicate-name-label", copy.name);
  setText("#duplicate-occasion-label", copy.occasion);
  setText("#duplicate-date-label", copy.date);
  setText("#duplicate-cancel", copy.cancel);
  setText("#duplicate-id", result.existingEnquiryId || "—");
  setText("#duplicate-name", result.existingCustomerName || "—");
  const occasionKey = String(result.existingOccasion || "").toLowerCase();
  setText("#duplicate-occasion", occasionLabels[currentLanguage][occasionKey] || result.existingOccasion || "—");
  const existingDate = result.existingEventDate || "";
  const formattedDate = /^\d{4}-\d{2}-\d{2}$/.test(existingDate)
    ? new Intl.DateTimeFormat(currentLanguage === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${existingDate}T12:00:00`))
    : existingDate || copy.none;
  setText("#duplicate-date", formattedDate);
}

function setSubmissionBusy(form: HTMLFormElement, button: HTMLButtonElement, busy: boolean): void {
  isSubmitting = busy;
  button.disabled = busy;
  form.toggleAttribute("aria-busy", busy);
  if (busy) button.textContent = formFeedback[currentLanguage].sending;
  else button.innerHTML = translations[currentLanguage][".contact .button"][1] ?? "Send details on WhatsApp <span>↗</span>";
}

function createWhatsAppUrl(payload: EnquiryPayload, hasPhoto: boolean, enquiryId: string): string {
  const { name, phone, occasion, eventDate, details } = payload;
  const formattedEventDate = eventDate
    ? new Intl.DateTimeFormat(currentLanguage === "hi" ? "hi-IN" : "en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(`${eventDate}T00:00:00`))
    : "";
  const lines = currentLanguage === "hi"
    ? ["नमस्ते Deepa Studio, मैंने वेबसाइट पर ब्लाउज़ की enquiry भेजी है।", `Enquiry ID: ${enquiryId}`, `नाम: ${name}`, `फ़ोन: ${phone}`, `अवसर: ${occasionLabels.hi[occasion]}`, ...(formattedEventDate ? [`कार्यक्रम की तारीख: ${formattedEventDate}`] : []), ...(details ? [`डिज़ाइन/फिटिंग: ${details}`] : []), ...(hasPhoto ? ["मैंने enquiry के साथ रेफ़रेंस फ़ोटो भी भेजी है।"] : [])]
    : currentLanguage === "en"
      ? ["Hello Deepa Studio, I just submitted a blouse enquiry on your website.", `Enquiry ID: ${enquiryId}`, `Name: ${name}`, `Phone: ${phone}`, `Occasion: ${occasionLabels.en[occasion]}`, ...(formattedEventDate ? [`Event date: ${formattedEventDate}`] : []), ...(details ? [`Design/fitting: ${details}`] : []), ...(hasPhoto ? ["I included a reference photo with my enquiry."] : [])]
      : ["Namaste Deepa Studio, maine website par blouse enquiry bheji hai.", `Enquiry ID: ${enquiryId}`, `Naam: ${name}`, `Phone: ${phone}`, `Mauka: ${occasionLabels.hinglish[occasion]}`, ...(formattedEventDate ? [`Function/event date: ${formattedEventDate}`] : []), ...(details ? [`Design/fitting: ${details}`] : []), ...(hasPhoto ? ["Maine enquiry ke saath reference photo bhi bheji hai."] : [])];
  return `https://wa.me/919927214243?text=${encodeURIComponent(lines.join("\n"))}`;
}

function openWhatsApp(url: string, popup: Window | null): void {
  if (popup && !popup.closed) popup.location.replace(url);
  else window.location.assign(url);
}

async function acceptSubmission(form: HTMLFormElement, button: HTMLButtonElement, submission: PendingSubmission): Promise<void> {
  try {
    const result = await dispatchEnquiry(submission.payload);
    if (result.duplicate) {
      if (submission.whatsappWindow && !submission.whatsappWindow.closed) submission.whatsappWindow.close();
      pendingSubmission = submission;
      renderDuplicateDialog(result);
      document.querySelector<HTMLDialogElement>("#duplicate-dialog")?.showModal();
      return;
    }
    if (!result.success || !result.enquiryId) throw new Error("statusUnavailable");

    const whatsappUrl = createWhatsAppUrl(submission.payload, Boolean(submission.payload.photoBase64), result.enquiryId);
    form.reset();
    setSuccessfulEnquiryMessage(result.enquiryId);
    openWhatsApp(whatsappUrl, submission.whatsappWindow);
  } catch (error) {
    if (submission.whatsappWindow && !submission.whatsappWindow.closed) submission.whatsappWindow.close();
    showFormMessage(error instanceof Error && error.message === "Unable to read image" ? "photoReadError" : "statusUnavailable");
  } finally {
    if (!document.querySelector<HTMLDialogElement>("#duplicate-dialog")?.open) {
      pendingSubmission = null;
      setSubmissionBusy(form, button, false);
    }
  }
}

function showFormMessage(key: FormMessageKey | null): void {
  activeFormMessage = key;
  if (key) successfulEnquiryId = null;
  const status = document.querySelector<HTMLElement>("#form-status");
  if (status) status.textContent = key ? formFeedback[currentLanguage][key] : "";
}

async function photoToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  try {
    const bitmap = await createImageBitmap(file);
    const maxDimension = 1800;
    const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Unable to read image");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Unable to read image")), "image/jpeg", 0.82));
    if (blob.size > 5 * 1024 * 1024) throw new Error("invalidPhoto");
    const dataUrl = await new Promise<string>((resolve, reject) => { const reader = new FileReader(); reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("Unable to read image")); reader.onerror = () => reject(new Error("Unable to read image")); reader.readAsDataURL(blob); });
    const comma = dataUrl.indexOf(",");
    if (comma < 0) throw new Error("Unable to read image");
    return { base64: dataUrl.slice(comma + 1), mimeType: "image/jpeg" };
  } catch (error) {
    if (error instanceof Error && error.message === "invalidPhoto") throw error;
    throw new Error("Unable to read image");
  }
}

let currentLanguage: Language = "hinglish";

function updateWhatsAppLink(language: Language): void {
  const link = document.querySelector<HTMLAnchorElement>(".whatsapp-link");
  if (!link) return;
  const number = "919927214243";
  link.href = `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessages[language])}`;
}

function setLanguage(language: Language): void {
  currentLanguage = language;
  document.documentElement.lang = language === "hi" ? "hi" : language === "hinglish" ? "en-IN" : "en";
  document.title = language === "hi" ? "दीपा स्टूडियो — ब्लाउज़ डिज़ाइन" : "Deepa Studio — Blouse Designs";
  const description = language === "hi"
    ? "दीपा स्टूडियो — आपके लिए प्यार से सिले खूबसूरत ब्लाउज़ डिज़ाइन।"
    : language === "hinglish"
      ? "Deepa Studio — aapke liye pyaar se stitched khoobsurat blouse designs."
      : "Deepa Studio — beautiful custom-stitched blouse designs, made for you.";
  document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute("content", description);
  Object.entries(translations[language]).forEach(([selector, values]) => {
    document.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
      const value = values[index];
      if (value !== undefined) element.innerHTML = value;
    });
  });
  document.querySelectorAll<HTMLElement>("[data-contact-i18n]").forEach((element) => {
    const key = element.dataset.contactI18n;
    const value = key ? contactTranslations[language][key] : undefined;
    if (value !== undefined) element.innerHTML = value;
  });
  document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("[data-contact-placeholder]").forEach((element) => {
    const key = element.dataset.contactPlaceholder;
    const value = key ? contactTranslations[language][key] : undefined;
    if (value !== undefined) element.placeholder = value;
  });
  const feedback = formFeedback[language];
  const photoHelp = document.querySelector<HTMLElement>('[data-contact-i18n="photoHelp"]');
  const formNote = document.querySelector<HTMLElement>('[data-contact-i18n="formNote"]');
  const formStatus = document.querySelector<HTMLElement>("#form-status");
  const submitButton = document.querySelector<HTMLButtonElement>('#contact-form button[type="submit"]');
  if (photoHelp) photoHelp.textContent = feedback.photoHelp;
  if (formNote) formNote.textContent = feedback.formNote;
  if (formStatus && successfulEnquiryId) formStatus.textContent = `${duplicateDialogCopy[language].success} ${successfulEnquiryId}`;
  else if (formStatus && activeFormMessage) formStatus.textContent = feedback[activeFormMessage];
  if (submitButton && activeFormMessage === "sending") submitButton.textContent = feedback.sending;
  const isHindi = language === "hi";
  const eventDateLabel = document.querySelector<HTMLElement>("[data-event-date-label]");
  if (eventDateLabel) {
    eventDateLabel.textContent = language === "hi" ? "कार्यक्रम की तारीख (वैकल्पिक)" : language === "en" ? "Event date (optional)" : "Function/event ki date (optional)";
  }
  const optionLabels = isHindi ? ["हिंग्लिश", "अंग्रेज़ी", "हिन्दी"] : ["Hinglish", "English", "Hindi"];
  languageSelect?.querySelectorAll<HTMLOptionElement>("option").forEach((option, index) => {
    option.textContent = optionLabels[index] ?? option.textContent;
  });
  const imageAlts = isHindi
    ? ["ब्लाउज़ डिज़ाइन के लिए अस्थायी चित्र", "ब्लाउज़ डिज़ाइन का अस्थायी चित्र", "ब्लाउज़ डिज़ाइन का अस्थायी चित्र", "ब्लाउज़ डिज़ाइन का अस्थायी चित्र", "हाथ से कारीगरी करते शिल्पकार"]
    : language === "hinglish"
      ? ["Blouse design ke liye placeholder image", "Blouse design ka placeholder", "Blouse design ka placeholder", "Blouse design ka placeholder", "Haath se craft karte huye karigar"]
      : ["Blouse design placeholder", "Blouse design placeholder", "Blouse design placeholder", "Blouse design placeholder", "A craftsperson working on a handmade creation"];
  document.querySelectorAll<HTMLImageElement>("main img").forEach((image, index) => {
    if (imageAlts[index]) image.alt = imageAlts[index];
  });
  document.querySelector(".nav-links")?.setAttribute("aria-label", isHindi ? "मुख्य नेविगेशन" : "Main navigation");
  document.querySelector(".filters")?.setAttribute("aria-label", isHindi ? "डिज़ाइन श्रेणी चुनें" : "Design category filter");
  document.querySelector(".menu-toggle")?.setAttribute("aria-label", isHindi ? "मेन्यू खोलें" : "Open menu");
  document.querySelectorAll<HTMLElement>(".brand").forEach((brand) => {
    brand.setAttribute("aria-label", isHindi ? "दीपा स्टूडियो होम" : "Deepa Studio home");
    const mark = brand.querySelector(".brand-mark");
    if (mark) mark.textContent = "D";
    const name = brand.querySelectorAll("span")[1];
    if (name) name.innerHTML = "DEEPA <small>STUDIO</small>";
  });
  document.querySelector(".trust-strip")?.setAttribute("aria-label", isHindi ? "स्टूडियो की खासियतें" : language === "hinglish" ? "Studio ki khaas baatein" : "Studio highlights");
  languageSelect?.setAttribute("aria-label", isHindi ? "भाषा चुनें" : "Choose language");
  updateWhatsAppLink(language);
}

languageSelect?.addEventListener("change", () => {
  const chosenLanguage = languageSelect.value as Language;
  setLanguage(chosenLanguage);
  try { localStorage.setItem("saanjh-language-preference", chosenLanguage); } catch { /* Storage may be disabled in private browsing. */ }
});
let savedLanguage: string | null = null;
try { savedLanguage = localStorage.getItem("saanjh-language-preference"); } catch { /* Use the default if storage is unavailable. */ }
const initialLanguage: Language = savedLanguage === "en" || savedLanguage === "hi" || savedLanguage === "hinglish" ? savedLanguage : "hinglish";
languageSelect!.value = initialLanguage;
setLanguage(initialLanguage);

type HomeDesign={designId:string;title:string;category:string;featured:boolean;variants:{style:string;images:{url:string}[]}[]};
type CatalogWindow=Window&{DeepaStudioCatalogCallbacks?:Record<string,(data:{success:boolean;featured?:HomeDesign[]})=>void>};
function startFeaturedCarousel(track:HTMLElement){const move=(direction:number)=>{const step=Math.max(track.clientWidth*.8,280),end=track.scrollWidth-track.clientWidth;if(direction>0&&track.scrollLeft>=end-8)track.scrollTo({left:0,behavior:"smooth"});else if(direction<0&&track.scrollLeft<=8)track.scrollTo({left:end,behavior:"smooth"});else track.scrollBy({left:step*direction,behavior:"smooth"})};document.querySelector<HTMLButtonElement>(".carousel-prev")?.addEventListener("click",()=>move(-1));document.querySelector<HTMLButtonElement>(".carousel-next")?.addEventListener("click",()=>move(1));let timer=window.setInterval(()=>move(1),5000);track.addEventListener("pointerenter",()=>clearInterval(timer));track.addEventListener("pointerleave",()=>{clearInterval(timer);timer=window.setInterval(()=>move(1),5000)});track.addEventListener("touchstart",()=>clearInterval(timer),{passive:true});track.addEventListener("touchend",()=>{clearInterval(timer);timer=window.setInterval(()=>move(1),5000)},{passive:true})}
function loadFeaturedDesigns(){const track=document.querySelector<HTMLElement>("#featured-designs");if(!track)return;startFeaturedCarousel(track);const w=window as CatalogWindow;w.DeepaStudioCatalogCallbacks??={};const key=`cb_${crypto.randomUUID().replace(/-/g,"")}`;w.DeepaStudioCatalogCallbacks[key]=(result)=>{delete w.DeepaStudioCatalogCallbacks?.[key];const designs=result.success?(result.featured||[]):[];if(!designs.length)return;track.replaceChildren();designs.forEach((d,index)=>{const card=document.createElement("article");card.className="design-card";const link=document.createElement("a");link.className="design-photo";link.href=`design.html?id=${encodeURIComponent(d.designId)}`;const img=document.createElement("img");img.src=d.variants.flatMap(v=>v.images).find(i=>i.url)?.url||"assets/hero-placeholder.svg";img.alt=d.title;img.loading="lazy";const no=document.createElement("span");no.className="card-number";no.textContent=String(index+1).padStart(2,"0");const arrow=document.createElement("span");arrow.className="card-arrow";arrow.textContent="↗";link.append(img,no,arrow);const info=document.createElement("div");info.className="card-info";const text=document.createElement("div"),title=document.createElement("h3"),description=document.createElement("p");title.textContent=d.title;description.textContent=`${d.category} · ${d.variants[0]?.style||"Custom design"}`;text.append(title,description);info.append(text);card.append(link,info);track.append(card)});track.scrollLeft=0};const callback=`DeepaStudioCatalogCallbacks.${key}`,script=document.createElement("script");script.src=`${appsScriptUrl}?action=publicDesigns&callback=${encodeURIComponent(callback)}&t=${Date.now()}`;script.onerror=()=>delete w.DeepaStudioCatalogCallbacks?.[key];document.head.append(script);window.setTimeout(()=>{script.remove();delete w.DeepaStudioCatalogCallbacks?.[key]},12000)}
loadFeaturedDesigns();

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter ?? "all";
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    designCards.forEach((card) => {
      card.classList.toggle("hidden", selected !== "all" && card.dataset.category !== selected);
    });
  });
});

const menuButton = document.querySelector<HTMLButtonElement>(".menu-toggle");
const navigation = document.querySelector<HTMLElement>(".nav-links");
const navigationLinks = navigation?.querySelectorAll<HTMLAnchorElement>("a");

const activateNavigationLink = (activeLink: HTMLAnchorElement) => {
  navigationLinks?.forEach((link) => {
    const isActive = link === activeLink;
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
};

const initialNavigationLink = Array.from(navigationLinks ?? []).find((link) => link.hash === window.location.hash)
  ?? navigationLinks?.[0];
if (initialNavigationLink) activateNavigationLink(initialNavigationLink);

menuButton?.addEventListener("click", () => {
  const isOpen = navigation?.classList.toggle("open") ?? false;
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navigationLinks?.forEach((link) => {
  link.addEventListener("click", () => {
    activateNavigationLink(link);
    navigation?.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const contactForm = document.querySelector<HTMLFormElement>("#contact-form");
contactForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isSubmitting) return;
  const formElement = event.currentTarget as HTMLFormElement;
  const formData = new FormData(formElement);
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const occasion = String(formData.get("occasion") ?? "");
  const eventDate = String(formData.get("eventDate") ?? "");
  const details = String(formData.get("details") ?? "").trim();
  const honeypot = String(formData.get("website") ?? "").trim();
  const phoneDigits = phone.replace(/\D/g, "");
  const phoneInput = formElement.elements.namedItem("phone") as HTMLInputElement;
  if (honeypot) {
    showFormMessage("spam");
    return;
  }
  if (name.length < 2 || name.length > 100) {
    showFormMessage("invalidName");
    (formElement.elements.namedItem("name") as HTMLInputElement).focus();
    return;
  }
  if (!/^[+\d\s().-]+$/.test(phone) || phoneDigits.length < 7 || phoneDigits.length > 15) {
    showFormMessage("invalidPhone");
    phoneInput.focus();
    return;
  }
  if (!Object.prototype.hasOwnProperty.call(occasionLabels[currentLanguage], occasion)) {
    showFormMessage("spam");
    return;
  }
  if (eventDate) {
    const parsedDate = new Date(`${eventDate}T00:00:00`);
    const parsedDateValue = Number.isNaN(parsedDate.getTime()) ? "" : `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, "0")}-${String(parsedDate.getDate()).padStart(2, "0")}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || parsedDateValue !== eventDate) {
      showFormMessage("invalidDate");
      (formElement.elements.namedItem("eventDate") as HTMLInputElement).focus();
      return;
    }
  }
  if (details.length > 1000) {
    showFormMessage("invalidDetails");
    (formElement.elements.namedItem("details") as HTMLTextAreaElement).focus();
    return;
  }

  const photoInput = formElement.elements.namedItem("photo") as HTMLInputElement;
  const photoFile = photoInput.files?.[0];
  const maxPhotoBytes = 5 * 1024 * 1024;
  const allowedPhotoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  const typeByExtension: Record<string, string> = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp" };
  const extensionType = photoFile ? typeByExtension[photoFile.name.split(".").pop()?.toLowerCase() ?? ""] ?? "" : "";
  const photoType = photoFile?.type.toLowerCase() || extensionType;
  if (photoFile && (photoFile.size > 20 * 1024 * 1024 || !allowedPhotoTypes.has(photoType) || (photoFile.type && photoFile.type.toLowerCase() !== photoType))) {
    showFormMessage("invalidPhoto");
    photoInput.focus();
    return;
  }

  const submitButton = formElement.querySelector<HTMLButtonElement>('button[type="submit"]');
  if (!submitButton) return;
  setSubmissionBusy(formElement, submitButton, true);
  showFormMessage("sending");
  const whatsappWindow = window.open("about:blank", "_blank");
  try {
    const compressedPhoto = photoFile ? await photoToBase64(photoFile) : { base64: "", mimeType: "" };
    const payload: EnquiryPayload = { name, phone, occasion, eventDate, details, photoBase64: compressedPhoto.base64, photoType: photoFile ? compressedPhoto.mimeType : photoType };
    await acceptSubmission(formElement, submitButton, { payload, whatsappWindow });
  } catch (error) {
    if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
    showFormMessage(error instanceof Error && error.message === "Unable to read image" ? "photoReadError" : error instanceof Error && error.message === "invalidPhoto" ? "invalidPhoto" : "statusUnavailable");
    pendingSubmission = null;
    setSubmissionBusy(formElement, submitButton, false);
  }
  return;


});

const duplicateDialog = document.querySelector<HTMLDialogElement>("#duplicate-dialog");
const duplicateCancel = document.querySelector<HTMLButtonElement>("#duplicate-cancel");

duplicateCancel?.addEventListener("click", () => {
  duplicateDialog?.close();
  pendingSubmission = null;
  showFormMessage(null);
  if (contactForm) {
    const button = contactForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) setSubmissionBusy(contactForm, button, false);
  }
});

duplicateDialog?.addEventListener("click", (event) => {
  if (event.target === duplicateDialog) duplicateDialog.close();
});
duplicateDialog?.addEventListener("close", () => {
  // Escape/backdrop dismissal cancels the pending request and preserves input.
  if (!pendingSubmission) return;
  pendingSubmission = null;
  showFormMessage(null);
  if (contactForm) {
    const button = contactForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) setSubmissionBusy(contactForm, button, false);
  }
});

const pageLoader = document.querySelector<HTMLElement>("#page-loader");
if (pageLoader) {
  const hideLoader = () => {
    pageLoader.classList.add("page-loader--leaving");
    window.setTimeout(() => pageLoader.remove(), 500);
  };
  const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 200 : 1050;
  window.setTimeout(hideLoader, delay);
  window.setTimeout(hideLoader, 5000);
}

const selectedDesignForContact=sessionStorage.getItem("deepa-selected-design");if(selectedDesignForContact){const field=document.querySelector<HTMLTextAreaElement>("#contact-form [name=details]");if(field)field.value=`I would like to order/customise this design: ${selectedDesignForContact}`;sessionStorage.removeItem("deepa-selected-design")}

