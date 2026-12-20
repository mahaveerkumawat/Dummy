/**
 * ============================================================
 *  365 दिन में ₹1 करोड़ — 2027 का ब्लूप्रिंट
 *  केंद्रीय कॉन्फ़िगरेशन फ़ाइल (config.js)
 *  कीमत, लेखक विवरण, सपोर्ट ईमेल, पेमेंट, पॉपअप व नोटिफ़िकेशन यहाँ से बदलें।
 * ============================================================
 */

window.APP_CONFIG = {
  // ---- उत्पाद की जानकारी ----
  product: {
    title: "365 दिन में ₹1 करोड़",
    subtitle: "2027 का ब्लूप्रिंट",
    fullTitle: "365 दिन में ₹1 करोड़ — 2027 का ब्लूप्रिंट",
    type: "डिजिटल ई-बुक (PDF)",
    language: "हिन्दी",
    price: 99,
    currencySymbol: "₹",
    currencyCode: "INR",
    // अगर कोई वास्तविक और प्रमाणित छूट चल रही हो तभी originalPrice में संख्या डालें।
    originalPrice: null,
    discountLabel: "",
    edition: "2027 संस्करण",
    deliveryNote: "सफल भुगतान सत्यापन के बाद डिजिटल डाउनलोड लिंक ईमेल पर भेजा जाएगा",
    // लॉन्च के बाद यहाँ अपना सुरक्षित डाउनलोड एंडपॉइंट लिंक डालें।
    downloadUrl: "",
    supportEmail: "support@yourdomain.com",
    siteUrl: "https://yourdomain.com",
    brandName: "2027 ब्लूप्रिंट",
    pagesEstimate: "10 व्यावहारिक अध्याय + वर्कशीट्स"
  },

  // ---- लेखक की जानकारी ----
  author: {
    name: "महावीर कुमावत",
    role: "वेब डेवलपर · डिजिटल मार्केटिंग प्रोफ़ेशनल · मेंटर",
    bio: "महावीर कुमावत एक वेब डेवलपर, डिजिटल मार्केटिंग प्रोफ़ेशनल, टेक्नोलॉजी एवं डिजिटल मार्केटिंग मेंटर, तथा एआई (AI) टूल्स और ऑटोमेशन विशेषज्ञ हैं। इनका उद्देश्य युवाओं, प्रोफ़ेशनल्स और नए उद्यमियों को व्यावहारिक डिजिटल कौशल और स्पष्ट एक्शन प्लान बनाना सिखाना है।",
    credentials: [
      "वेब डेवलपर",
      "डिजिटल मार्केटिंग प्रोफ़ेशनल",
      "टेक्नोलॉजी और डिजिटल मार्केटिंग मेंटर",
      "एआई टूल्स और ऑटोमेशन विशेषज्ञ"
    ],
    // असली फ़ोटो लगाने के लिए यहाँ पथ बदलें, जैसे "assets/mahaveer-kumawat.jpg"
    photoUrl: "assets/author-placeholder.svg",
    isPlaceholderPhoto: true,
    location: "भारत"
  },

  // ---- पेमेंट गेटवे और चेकआउट सेटिंग्स ----
  payment: {
    // जब तक असली Razorpay क्रेडेंशियल और सर्वर सत्यापन सेट न हो, previewMode: true रखें।
    previewMode: true,
    provider: "razorpay", // "razorpay" | "payment_link"
    razorpayKeyId: "rzp_test_REPLACE_WITH_YOUR_KEY",
    hostedPaymentUrl: "",
    createOrderEndpoint: "/api/create-order.php",
    verifyPaymentEndpoint: "/api/verify-payment.php",
    thankYouPage: "thank-you.html",
    companyName: "महावीर कुमावत — डिजिटल ब्लूप्रिंट",
    themeColor: "#0B1F3A"
  },

  // ---- एनालिटिक्स एवं डिजिटल मार्केटिंग ट्रैकिंग ----
  analytics: {
    enableConsoleLogs: false,
    metaPixelId: "",        // उदाहरण: "123456789012345"
    ga4MeasurementId: "",   // उदाहरण: "G-XXXXXXXXXX"
    gtmContainerId: "",     // उदाहरण: "GTM-XXXXXXX"
    searchConsoleMeta: ""
  },

  // ---- पॉपअप, एक्टिविटी सिस्टम और एनीमेशन टाइमिंग ----
  timings: {
    // ऑटोमैटिक 'अभी खरीदें' पॉपअप दिखने का समय (मिलीसेकंड)। डिफ़ॉल्ट: 30 सेकंड।
    buyNowPopupDelayMs: 30000,
    // पॉपअप अपने आप बंद होने का काउंटडाउन समय (सेकंड)।
    popupAutoCloseSeconds: 30,
    // वेबसाइट पर हर 30 सेकंड में होने वाली गतिविधि का अंतराल।
    activityIntervalMs: 30000,
    // फ़्लोटिंग नोटिफ़िकेशन दिखने का समय (मिलीसेकंड)।
    notificationDurationMs: 8500,
    repeatBuyPopupInSession: false,
    enableAnimations: true
  },

  // ---- ऑटोमैटिक 'अभी खरीदें' पॉपअप टेक्स्ट ----
  popup: {
    eyebrow: "2027 प्लानिंग रिमाइंडर",
    headline: "आपके अगले 365 दिन एक स्पष्ट प्लान से शुरू होते हैं।",
    description:
      "अधिक फ़ोकस और वित्तीय रूप से बेहतर 2027 की ओर आज ही अपना पहला व्यावहारिक कदम उठाएँ।",
    primaryCta: "अभी खरीदें",
    secondaryCta: "अपनी कॉपी पाएँ",
    timerLabel: "यह रिमाइंडर अपने आप बंद होगा"
  },

  // ---- हर 30 सेकंड में घूमने वाले हिन्दी नोटिफ़िकेशन ----
  // कोई फ़र्ज़ी बिक्री, फ़र्ज़ी विज़िटर या झूठी कमी नहीं — केवल उपयोगी और ईमानदार संदेश।
  notifications: [
    {
      type: "quote",
      badge: "आज की प्रेरणा",
      lang: "hi",
      text: "2027 तो वैसे भी गुज़र जाएगा। इसका हर दिन मायने रखने लायक बनाएँ।",
      ctaText: "अपनी कॉपी पाएँ",
      action: "checkout"
    },
    {
      type: "quote",
      badge: "सही दिशा",
      lang: "hi",
      text: "सही दिशा में आज एक छोटा कदम उठाएँ।",
      ctaText: "अध्याय देखें",
      action: "scroll-chapters"
    },
    {
      type: "benefit",
      badge: "ब्लूप्रिंट के अंदर",
      lang: "hi",
      text: "10 व्यवस्थित अध्याय: हाई-इनकम स्किल्स, एआई टूल्स, फ़्रीलांसिंग और 365 दिनों का एक्शन प्लान।",
      ctaText: "सभी अध्याय देखें",
      action: "scroll-chapters"
    },
    {
      type: "quote",
      badge: "2027 की सोच",
      lang: "hi",
      text: "सिर्फ़ सपने मत देखो, उनके लिए ठोस प्लान बनाओ।",
      ctaText: "अभी खरीदें",
      action: "checkout"
    },
    {
      type: "preview",
      badge: "मुफ़्त झलक",
      lang: "hi",
      text: "खरीदने से पहले अंदर के सैंपल पृष्ठ और वर्कशीट पढ़ना चाहते हैं?",
      ctaText: "फ़्री प्रीव्यू देखें",
      action: "open-preview"
    },
    {
      type: "quote",
      badge: "एक्शन रिमाइंडर",
      lang: "hi",
      text: "आपका भविष्य आज लिए गए आपके कदमों पर निर्भर करता है।",
      ctaText: "शुरुआत करें",
      action: "checkout"
    },
    {
      type: "quote",
      badge: "आज की शुरुआत",
      lang: "hi",
      text: "आज की शुरुआत आपके आने वाले पूरे साल को दिशा दे सकती है।",
      ctaText: "अपनी कॉपी पाएँ",
      action: "checkout"
    },
    {
      type: "feature",
      badge: "365-दिन रोडमैप",
      lang: "hi",
      text: "बड़े वित्तीय लक्ष्य को तिमाही चरणों, साप्ताहिक कार्यों और मापने योग्य आदतों में बाँटें।",
      ctaText: "रोडमैप देखें",
      action: "scroll-roadmap"
    },
    {
      type: "quote",
      badge: "रणनीति",
      lang: "hi",
      text: "बड़े लक्ष्य को छोटे-छोटे कदमों में बाँटें और लगातार आगे बढ़ें।",
      ctaText: "फ़्री प्रीव्यू पढ़ें",
      action: "open-preview"
    },
    {
      type: "quote",
      badge: "याद दिलाना",
      lang: "hi",
      text: "365 दिन। 365 अवसर। सिर्फ़ ₹99 के एक बार भुगतान में अपना रोडमैप शुरू करें।",
      ctaText: "ब्लूप्रिंट अनलॉक करें",
      action: "checkout"
    },
    {
      type: "quote",
      badge: "आज ही क्यों?",
      lang: "hi",
      text: "जब आप आज से प्लानिंग शुरू कर सकते हैं, तो कल का इंतज़ार क्यों करें?",
      ctaText: "अभी शुरू करें",
      action: "checkout"
    }
  ],

  showBonusNote: true,

  legal: {
    lastUpdated: "दिसंबर 2026",
    refundSummary:
      "चूँकि यह एक डिजिटल ई-बुक है, इसलिए कृपया खरीदने से पहले मुफ़्त प्रीव्यू अवश्य देख लें। यदि आपको फ़ाइल डाउनलोड करने में कोई तकनीकी समस्या आती है या गलती से दो बार भुगतान हो गया है, तो 7 दिनों के भीतर सपोर्ट ईमेल पर संपर्क करें।"
  }
};
