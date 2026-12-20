/**
 * ============================================================
 *  365 दिन में ₹1 करोड़ — 2027 का ब्लूप्रिंट
 *  मुख्य इंटरैक्टिव स्क्रिप्ट (script.js)
 *  सभी सेटिंग्स config.js से नियंत्रित होती हैं।
 * ============================================================
 */
(function () {
  "use strict";

  const CFG = window.APP_CONFIG || {};
  const PRODUCT = CFG.product || {};
  const AUTHOR = CFG.author || {};
  const PAYMENT = CFG.payment || {};
  const ANALYTICS = CFG.analytics || {};
  const TIMINGS = CFG.timings || {};
  const POPUP_COPY = CFG.popup || {};
  const NOTIFICATIONS = Array.isArray(CFG.notifications) ? CFG.notifications : [];
  const LEGAL = CFG.legal || {};

  const CURRENCY = PRODUCT.currencySymbol || "₹";
  const PRICE = Number(PRODUCT.price ?? 99);
  const FORMATTED_PRICE = `${CURRENCY}${PRICE}`;

  const state = {
    previewPage: 0,
    carouselIndex: 0,
    activeModalId: null,
    buyPopupShown: false,
    buyPopupCountdownTimer: null,
    toastHideTimer: null,
    toastIndex: 0,
    activityTimer: null,
    lastOpenedTrigger: null
  };

  /* ------------------------------------------------------------
     1. UTM ट्रैकिंग और एनालिटिक्स (GA4 / Meta Pixel / GTM)
  ------------------------------------------------------------ */
  function captureUtmParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const keys = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"];
      const stored = JSON.parse(sessionStorage.getItem("bp_utm") || "{}");
      let changed = false;
      keys.forEach((k) => {
        if (params.get(k)) {
          stored[k] = params.get(k).slice(0, 120);
          changed = true;
        }
      });
      if (changed) sessionStorage.setItem("bp_utm", JSON.stringify(stored));
      return stored;
    } catch {
      return {};
    }
  }

  const utmData = captureUtmParams();

  function initAnalyticsSnippets() {
    if (ANALYTICS.gtmContainerId && /^GTM-/.test(ANALYTICS.gtmContainerId)) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(ANALYTICS.gtmContainerId)}`;
      document.head.appendChild(s);
    }

    if (ANALYTICS.ga4MeasurementId && /^G-/.test(ANALYTICS.ga4MeasurementId)) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", ANALYTICS.ga4MeasurementId, { anonymize_ip: true });
      const s = document.createElement("script");
      s.async = true;
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ANALYTICS.ga4MeasurementId)}`;
      document.head.appendChild(s);
    }

    if (ANALYTICS.metaPixelId && /^\d+$/.test(ANALYTICS.metaPixelId)) {
      /* eslint-disable */
      !(function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n; n.loaded = true; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = true; t.src = v;
        s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", ANALYTICS.metaPixelId);
      /* eslint-enable */
    }
  }

  function trackEvent(eventName, payload = {}) {
    const data = {
      ...payload,
      ...utmData,
      product_name: PRODUCT.fullTitle || "365 दिन में ₹1 करोड़ — 2027 का ब्लूप्रिंट",
      currency: PRODUCT.currencyCode || "INR",
      value: PRICE
    };

    if (ANALYTICS.enableConsoleLogs) {
      console.log("[एनालिटिक्स इवेंट]", eventName, data);
    }

    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event: eventName.replace(/\s+/g, "_").toLowerCase(), ...data });

    if (typeof window.gtag === "function") {
      const gaMap = {
        PageView: "page_view",
        ViewContent: "view_item",
        InitiateCheckout: "begin_checkout",
        Purchase: "purchase",
        "CTA Click": "cta_click",
        "Popup View": "popup_view",
        "Notification Click": "notification_click",
        "eBook Preview": "ebook_preview"
      };
      window.gtag("event", gaMap[eventName] || eventName, data);
    }

    if (typeof window.fbq === "function") {
      const standard = ["PageView", "ViewContent", "InitiateCheckout", "Purchase"];
      if (standard.includes(eventName)) {
        window.fbq("track", eventName, {
          content_name: data.product_name,
          value: data.value,
          currency: data.currency
        });
      } else {
        window.fbq("trackCustom", eventName, data);
      }
    }
  }

  /* ------------------------------------------------------------
     2. config.js से सभी मान पेज पर लागू करें
  ------------------------------------------------------------ */
  function hydrateConfig() {
    document.querySelectorAll(".js-price-text").forEach((el) => {
      el.textContent = FORMATTED_PRICE;
    });

    if (PRODUCT.originalPrice && Number(PRODUCT.originalPrice) > PRICE) {
      document.querySelectorAll(".js-original-price").forEach((el) => {
        el.textContent = `${CURRENCY}${PRODUCT.originalPrice}`;
        el.hidden = false;
      });
    }

    if (PRODUCT.discountLabel) {
      document.querySelectorAll(".js-discount-label").forEach((el) => {
        el.textContent = PRODUCT.discountLabel;
        el.hidden = false;
      });
    }

    if (AUTHOR.name) {
      document.querySelectorAll(".js-author-name").forEach((el) => {
        el.textContent = AUTHOR.name;
      });
    }
    if (AUTHOR.role) {
      document.querySelectorAll(".js-author-role").forEach((el) => {
        el.textContent = AUTHOR.role;
      });
    }
    if (AUTHOR.bio) {
      document.querySelectorAll(".js-author-bio").forEach((el) => {
        el.textContent = AUTHOR.bio;
      });
    }
    if (AUTHOR.photoUrl) {
      document.querySelectorAll(".js-author-photo").forEach((img) => {
        img.src = AUTHOR.photoUrl;
        img.alt = AUTHOR.isPlaceholderPhoto
          ? `लेखक ${AUTHOR.name} की फ़ोटो का स्थान`
          : `${AUTHOR.name} — लेखक`;
      });
    }

    if (PRODUCT.supportEmail) {
      document.querySelectorAll(".js-support-email").forEach((el) => {
        el.textContent = PRODUCT.supportEmail;
      });
      document.querySelectorAll(".js-support-email-link").forEach((a) => {
        a.href = `mailto:${PRODUCT.supportEmail}`;
      });
    }

    const eyebrow = document.getElementById("popupEyebrow");
    const title = document.getElementById("buyPopupTitle");
    const desc = document.getElementById("popupDesc");
    const timerLabel = document.getElementById("popupTimerLabel");
    if (eyebrow && POPUP_COPY.eyebrow) eyebrow.textContent = POPUP_COPY.eyebrow;
    if (title && POPUP_COPY.headline) title.textContent = POPUP_COPY.headline;
    if (desc && POPUP_COPY.description) desc.textContent = POPUP_COPY.description;
    if (timerLabel && POPUP_COPY.timerLabel) timerLabel.textContent = POPUP_COPY.timerLabel;

    const previewNotice = document.getElementById("previewNotice");
    const checkoutPreviewBanner = document.getElementById("checkoutPreviewBanner");
    if (PAYMENT.previewMode) {
      if (previewNotice) previewNotice.hidden = false;
      if (checkoutPreviewBanner) checkoutPreviewBanner.hidden = false;
    } else {
      if (previewNotice) previewNotice.hidden = true;
      if (checkoutPreviewBanner) checkoutPreviewBanner.hidden = true;
      document.querySelectorAll(".pricing-preview-note").forEach((el) => {
        el.textContent = "डिजिटल डिलीवरी से पहले सुरक्षित पेमेंट गेटवे द्वारा सत्यापन।";
      });
    }

    const yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------
     3. हेडर, मोबाइल मेनू, स्क्रॉल प्रोग्रेस व टाइमलाइन
  ------------------------------------------------------------ */
  function setupNavigationAndScroll() {
    const header = document.getElementById("siteHeader");
    const scrollProgress = document.getElementById("scrollProgress");
    const menuBtn = document.getElementById("mobileMenuBtn");
    const navLinks = document.getElementById("navLinks");
    const timeline = document.getElementById("roadmapTimeline");
    const timelineFill = document.getElementById("timelineFill");

    const closePreviewNotice = document.getElementById("closePreviewNotice");
    if (closePreviewNotice) {
      closePreviewNotice.addEventListener("click", () => {
        const notice = document.getElementById("previewNotice");
        if (notice) notice.hidden = true;
      });
    }

    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => {
        const expanded = menuBtn.getAttribute("aria-expanded") === "true";
        menuBtn.setAttribute("aria-expanded", String(!expanded));
        navLinks.classList.toggle("is-open", !expanded);
      });
      navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          menuBtn.setAttribute("aria-expanded", "false");
          navLinks.classList.remove("is-open");
        });
      });
    }

    function onScroll() {
      const y = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollProgress) {
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
        scrollProgress.style.width = `${pct}%`;
      }
      if (header) header.classList.toggle("is-scrolled", y > 24);

      if (timeline && timelineFill) {
        const rect = timeline.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = (vh * 0.65 - rect.top) / rect.height;
        const clamped = Math.max(0, Math.min(1, progress));
        timelineFill.style.height = `${(clamped * 100).toFixed(1)}%`;
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ------------------------------------------------------------
     4. स्क्रॉल-आधारित रिवील एनीमेशन
  ------------------------------------------------------------ */
  function setupRevealAnimations() {
    const items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || TIMINGS.enableAnimations === false || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    items.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------
     5. हिन्दी पाठक अनुभव कैरोसेल
  ------------------------------------------------------------ */
  function setupCarousel() {
    const track = document.getElementById("carouselTrack");
    const prevBtn = document.getElementById("carouselPrev");
    const nextBtn = document.getElementById("carouselNext");
    const dotsWrap = document.getElementById("carouselDots");
    const carousel = document.getElementById("testimonialCarousel");
    if (!track || !dotsWrap) return;

    const slides = Array.from(track.children);
    let autoPlayTimer = null;

    function perView() {
      return window.innerWidth <= 720 ? 1 : 2;
    }

    function maxIndex() {
      return Math.max(0, slides.length - perView());
    }

    function renderDots() {
      const count = maxIndex() + 1;
      dotsWrap.innerHTML = "";
      for (let i = 0; i < count; i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = `carousel-dot${i === state.carouselIndex ? " is-active" : ""}`;
        dot.setAttribute("aria-label", `स्लाइड ${i + 1} पर जाएँ`);
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-selected", String(i === state.carouselIndex));
        dot.addEventListener("click", () => {
          state.carouselIndex = i;
          updateCarousel();
        });
        dotsWrap.appendChild(dot);
      }
    }

    function updateCarousel() {
      if (state.carouselIndex > maxIndex()) state.carouselIndex = 0;
      const slide = slides[0];
      if (!slide) return;
      const style = window.getComputedStyle(slide);
      const slideWidth = slide.offsetWidth + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
      track.style.transform = `translateX(-${state.carouselIndex * slideWidth}px)`;
      renderDots();
    }

    function next() {
      state.carouselIndex = state.carouselIndex >= maxIndex() ? 0 : state.carouselIndex + 1;
      updateCarousel();
    }

    function prev() {
      state.carouselIndex = state.carouselIndex <= 0 ? maxIndex() : state.carouselIndex - 1;
      updateCarousel();
    }

    if (prevBtn) prevBtn.addEventListener("click", prev);
    if (nextBtn) nextBtn.addEventListener("click", next);

    let startX = 0;
    track.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 45) dx < 0 ? next() : prev();
    });

    function startAuto() {
      stopAuto();
      autoPlayTimer = setInterval(next, 6000);
    }
    function stopAuto() {
      if (autoPlayTimer) clearInterval(autoPlayTimer);
    }

    if (carousel) {
      carousel.addEventListener("mouseenter", stopAuto);
      carousel.addEventListener("mouseleave", startAuto);
    }

    window.addEventListener("resize", updateCarousel);
    updateCarousel();
    startAuto();
  }

  /* ------------------------------------------------------------
     6. इंटरैक्टिव मुफ़्त ई-बुक प्रीव्यू रीडर (पूर्णतः हिन्दी)
  ------------------------------------------------------------ */
  const PREVIEW_PAGES = [
    {
      label: "अध्याय 01 · सैंपल अंश",
      pageTag: "सैंपल पृष्ठ 1 / 4",
      title: "अल्पकालिक जोश से बेहतर है स्पष्ट रणनीति",
      html: `
        <p>ज़्यादातर बड़े लक्ष्य फरवरी आते-आते चुपचाप थम जाते हैं। इसलिए नहीं कि वे असंभव थे या आपमें क्षमता नहीं थी — बल्कि इसलिए क्योंकि उन्हें कभी एक साप्ताहिक कार्यप्रणाली (System) में नहीं बदला गया।</p>
        <p>जब आप केवल मोटिवेशन के भरोसे रहते हैं, तो कॉलेज, नौकरी या व्यापार का एक भी तनावपूर्ण हफ़्ता आपकी रफ़्तार रोक देता है। एक साफ़ ब्लूप्रिंट आपको बताता है कि थके होने पर भी मंगलवार की शाम कौन-सा छोटा काम आगे बढ़ाना है।</p>
        <div class="paper-box">
          <strong>अध्याय 1 का मुख्य सिद्धांत</strong>
          यह मत पूछिए कि “रातों-रात बहुत बड़ा पैसा कैसे कमाएँ?” यह पूछिए कि “कौन-सी एक उपयोगी स्किल, जिसे अगले 90 दिन लगातार निखारा जाए, ग्राहकों और बाज़ार के लिए मेरी उपयोगिता सबसे ज़्यादा बढ़ा सकती है?”
        </div>
        <p><em>अभ्यास कार्य:</em> पिछले साल आपका सबसे ज़्यादा समय लेने वाली 3 चीज़ें लिखें और उनमें से किसी एक की जगह रोज़ 45 मिनट का स्किल-अभ्यास समय तय करें।</p>
      `
    },
    {
      label: "अध्याय 02 · लक्ष्य गणित ढाँचा",
      pageTag: "सैंपल पृष्ठ 2 / 4",
      title: "बड़े वित्तीय लक्ष्य को आसान गणित में समझें",
      html: `
        <p>सिर्फ़ “₹1 करोड़” सुनने में दूर और धुँधला लगता है। लेकिन जब आप इसे उत्पाद की कीमत, ग्राहकों की संख्या और समय के आधार पर समझते हैं, तो अलग-अलग बिज़नेस मॉडल की वास्तविकता साफ़ दिखाई देती है।</p>
        <table class="paper-table">
          <thead>
            <tr>
              <th>मॉडल का प्रकार (केवल गणितीय उदाहरण)</th>
              <th>उदाहरण इकाई कीमत</th>
              <th>आवश्यक बिक्री (कुल राजस्व)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>कम कीमत का डिजिटल उत्पाद</td>
              <td>₹499</td>
              <td>लगभग 20,040 बिक्री</td>
            </tr>
            <tr>
              <td>मध्यम स्तर की ऑनलाइन सेवा</td>
              <td>₹25,000 / प्रोजेक्ट</td>
              <td>400 प्रोजेक्ट</td>
            </tr>
            <tr>
              <td>उच्च-मूल्य एजेंसी / परामर्श</td>
              <td>₹1,00,000 / ग्राहक</td>
              <td>100 ग्राहक</td>
            </tr>
          </tbody>
        </table>
        <div class="paper-box">
          <strong>महत्वपूर्ण याद दिलाना</strong>
          ये केवल सकल राजस्व (Gross Revenue) के गणितीय उदाहरण हैं — किसी लाभ या कमाई की गारंटी नहीं। हर मॉडल में लागत, टैक्स, समय, मार्केटिंग और लगातार मेहनत शामिल होती है।
        </div>
      `
    },
    {
      label: "सहायक वर्कशीट · प्रथम तिमाही",
      pageTag: "सैंपल पृष्ठ 3 / 4",
      title: "मेरी 2027 नींव वर्कशीट",
      html: `
        <p>चरण 1 (जनवरी–मार्च) में कोई भी स्किल या प्रोजेक्ट चुनने से पहले इन 4 सवालों के ईमानदार जवाब लिखें:</p>
        <div class="worksheet-row">
          <strong>1. मैं बिना थकावट के हर हफ़्ते वास्तव में कितने घंटे दे सकता/सकती हूँ?</strong>
          <div class="worksheet-line"></div>
        </div>
        <div class="worksheet-row">
          <strong>2. अगले 90 दिनों के लिए मैं किस एक मुख्य हाई-इनकम स्किल पर ध्यान दूँगा/दूँगी?</strong>
          <div class="worksheet-line"></div>
        </div>
        <div class="worksheet-row">
          <strong>3. लोगों या व्यवसायों की कौन-सी एक असली समस्या मैं हल करने का अभ्यास करूँगा/करूँगी?</strong>
          <div class="worksheet-line"></div>
        </div>
        <div class="worksheet-row">
          <strong>4. मेरा सरल मासिक मापदंड (जैसे: कितने सैंपल बनाए, कितने लोगों से संपर्क किया):</strong>
          <div class="worksheet-line"></div>
        </div>
      `
    },
    {
      label: "अध्याय 06 · एआई चेकलिस्ट",
      pageTag: "सैंपल पृष्ठ 4 / 4",
      title: "एआई टूल्स का व्यावहारिक और समझदारी भरा उपयोग",
      html: `
        <p>एआई टूल्स आपकी सोच, अनुभव या ग्राहक की समझ की जगह नहीं लेते। सही उपयोग करने पर वे रिसर्च, पहला ड्राफ़्ट, फ़ॉर्मेटिंग और दोहराए जाने वाले कामों में आपका काफ़ी समय बचाते हैं।</p>
        <div class="paper-box">
          <strong>साप्ताहिक एआई कार्य चेकलिस्ट</strong>
          • रिसर्च और रूपरेखा: ऑफ़र बनाने से पहले ग्राहकों के मुख्य सवालों की सूची तैयार करें।<br />
          • ड्राफ़्टिंग सहायक: ईमेल, कंटेंट और लैंडिंग पेज का शुरुआती ढाँचा तेज़ी से तैयार करें।<br />
          • समय बचत: दोबारा उपयोग होने वाले टेम्पलेट्स, चेकलिस्ट और सवाल-जवाब तैयार रखें।<br />
          • गुणवत्ता जाँच: अंतिम प्रकाशन से पहले हर तथ्य की स्वयं जाँच करें और अपनी असली समझ जोड़ें।
        </div>
        <p><em>नोट:</em> इस इंटरैक्टिव प्रीव्यू में अभी उदाहरण अंश हैं। अंतिम PDF तैयार होने पर आप इन्हें <code>script.js</code> के <code>PREVIEW_PAGES</code> में बदल सकते हैं।</p>
      `
    }
  ];

  function renderPreviewPage(index) {
    state.previewPage = (index + PREVIEW_PAGES.length) % PREVIEW_PAGES.length;
    const page = PREVIEW_PAGES[state.previewPage];
    const html = `
      <div class="paper-meta">
        <span>${page.label}</span>
        <span>${page.pageTag}</span>
      </div>
      <h4>${page.title}</h4>
      ${page.html}
    `;

    const inlinePaper = document.getElementById("inlinePreviewPaper");
    const modalPaper = document.getElementById("modalPreviewPaper");
    const inlineCounter = document.getElementById("inlinePreviewCounter");
    const modalCounter = document.getElementById("modalPreviewCounter");

    if (inlinePaper) inlinePaper.innerHTML = html;
    if (modalPaper) modalPaper.innerHTML = html;
    if (inlineCounter) inlineCounter.textContent = `पृष्ठ ${state.previewPage + 1} / ${PREVIEW_PAGES.length}`;
    if (modalCounter) modalCounter.textContent = `पृष्ठ ${state.previewPage + 1} / ${PREVIEW_PAGES.length}`;

    document.querySelectorAll(".preview-tab").forEach((tab) => {
      const active = Number(tab.dataset.page) === state.previewPage;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  }

  function setupPreviewReader() {
    renderPreviewPage(0);

    document.querySelectorAll(".preview-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        renderPreviewPage(Number(tab.dataset.page));
        trackEvent("eBook Preview", { page: Number(tab.dataset.page) + 1, source: "inline-tab" });
      });
    });

    document.querySelectorAll(".js-preview-prev").forEach((btn) => {
      btn.addEventListener("click", () => {
        renderPreviewPage(state.previewPage - 1);
        trackEvent("eBook Preview", { page: state.previewPage + 1, source: "prev-btn" });
      });
    });

    document.querySelectorAll(".js-preview-next").forEach((btn) => {
      btn.addEventListener("click", () => {
        renderPreviewPage(state.previewPage + 1);
        trackEvent("eBook Preview", { page: state.previewPage + 1, source: "next-btn" });
      });
    });
  }

  /* ------------------------------------------------------------
     7. FAQ एकॉर्डियन
  ------------------------------------------------------------ */
  function setupFaq() {
    const items = document.querySelectorAll(".accordion-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".accordion-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          const t = other.querySelector(".accordion-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
  }

  /* ------------------------------------------------------------
     8. मॉडल प्रबंधक (एक समय में केवल एक मॉडल)
  ------------------------------------------------------------ */
  function openModal(id, triggerEl) {
    if (state.activeModalId && state.activeModalId !== id) {
      closeModal(state.activeModalId, false);
    }
    const modal = document.getElementById(id);
    if (!modal) return;
    hideToast();
    state.lastOpenedTrigger = triggerEl || document.activeElement;
    state.activeModalId = id;
    modal.hidden = false;
    document.body.classList.add("modal-open");

    const focusTarget = modal.querySelector("input, button.modal-close, button");
    if (focusTarget) setTimeout(() => focusTarget.focus(), 60);
  }

  function closeModal(id, restoreFocus = true) {
    const modal = document.getElementById(id);
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    if (id === "buyPopupModal") clearBuyPopupCountdown();
    if (state.activeModalId === id) {
      state.activeModalId = null;
      document.body.classList.remove("modal-open");
    }
    if (restoreFocus && state.lastOpenedTrigger && typeof state.lastOpenedTrigger.focus === "function") {
      state.lastOpenedTrigger.focus();
      state.lastOpenedTrigger = null;
    }
  }

  function setupModalBindings() {
    document.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && state.activeModalId) {
        closeModal(state.activeModalId);
      }
    });

    document.querySelectorAll(".js-open-checkout").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cta = btn.dataset.cta || "unknown-cta";
        trackEvent("CTA Click", { cta_id: cta });
        trackEvent("InitiateCheckout", { cta_id: cta });
        openModal("checkoutModal", btn);
      });
    });

    document.querySelectorAll(".js-open-preview").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cta = btn.dataset.cta || "preview-btn";
        trackEvent("eBook Preview", { source: cta, page: state.previewPage + 1 });
        openModal("previewModal", btn);
      });
    });
  }

  /* ------------------------------------------------------------
     9. हर 30 सेकंड ऑटोमैटिक गतिविधि सिस्टम व 'अभी खरीदें' पॉपअप
  ------------------------------------------------------------ */
  function isUserBusy() {
    if (document.visibilityState !== "visible") return true;
    if (state.activeModalId) return true;
    const active = document.activeElement;
    if (active && ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName)) return true;
    return false;
  }

  function clearBuyPopupCountdown() {
    if (state.buyPopupCountdownTimer) {
      clearInterval(state.buyPopupCountdownTimer);
      state.buyPopupCountdownTimer = null;
    }
  }

  function openBuyNowPopup() {
    const modal = document.getElementById("buyPopupModal");
    const countdownEl = document.getElementById("popupCountdown");
    const barEl = document.getElementById("popupTimerBar");
    if (!modal || isUserBusy()) return;

    state.buyPopupShown = true;
    openModal("buyPopupModal", null);
    trackEvent("Popup View", { popup_type: "buy_now_reminder" });

    const total = Math.max(5, Number(TIMINGS.popupAutoCloseSeconds || 30));
    let remaining = total;
    if (countdownEl) countdownEl.textContent = `${remaining} सेकंड`;
    if (barEl) barEl.style.width = "100%";

    clearBuyPopupCountdown();
    state.buyPopupCountdownTimer = setInterval(() => {
      if (state.activeModalId !== "buyPopupModal") {
        clearBuyPopupCountdown();
        return;
      }
      remaining -= 1;
      if (countdownEl) countdownEl.textContent = `${Math.max(0, remaining)} सेकंड`;
      if (barEl) barEl.style.width = `${Math.max(0, (remaining / total) * 100)}%`;
      if (remaining <= 0) {
        clearBuyPopupCountdown();
        closeModal("buyPopupModal", false);
      }
    }, 1000);
  }

  function hideToast() {
    const toast = document.getElementById("activityToast");
    if (toast) toast.hidden = true;
    if (state.toastHideTimer) {
      clearTimeout(state.toastHideTimer);
      state.toastHideTimer = null;
    }
  }

  function showNotification(item) {
    if (!item || isUserBusy()) return;
    const toast = document.getElementById("activityToast");
    const badge = document.getElementById("toastBadge");
    const msg = document.getElementById("toastMessage");
    const cta = document.getElementById("toastCta");
    const bar = document.getElementById("toastBar");
    if (!toast || !badge || !msg || !cta || !bar) return;

    badge.textContent = item.badge || "रिमाइंडर";
    msg.textContent = item.text || "";
    msg.classList.add("is-hindi");
    cta.textContent = `${item.ctaText || "अपनी कॉपी पाएँ"} →`;
    cta.onclick = () => {
      trackEvent("Notification Click", { badge: item.badge, action: item.action, lang: "hi" });
      hideToast();
      if (item.action === "open-preview") {
        openModal("previewModal", null);
      } else if (item.action === "scroll-chapters") {
        document.getElementById("chapters")?.scrollIntoView({ behavior: "smooth" });
      } else if (item.action === "scroll-roadmap") {
        document.getElementById("roadmap")?.scrollIntoView({ behavior: "smooth" });
      } else {
        trackEvent("InitiateCheckout", { source: "notification-toast" });
        openModal("checkoutModal", null);
      }
    };

    const duration = Number(TIMINGS.notificationDurationMs || 8500);
    bar.style.transition = "none";
    bar.style.transform = "scaleX(1)";
    toast.hidden = false;

    requestAnimationFrame(() => {
      bar.style.transition = `transform ${duration}ms linear`;
      bar.style.transform = "scaleX(0)";
    });

    if (state.toastHideTimer) clearTimeout(state.toastHideTimer);
    state.toastHideTimer = setTimeout(hideToast, duration);
  }

  function setupActivitySystem() {
    const closeToastBtn = document.getElementById("closeToastBtn");
    if (closeToastBtn) closeToastBtn.addEventListener("click", hideToast);

    const interval = Math.max(10000, Number(TIMINGS.activityIntervalMs || 30000));
    const popupDelay = Math.max(10000, Number(TIMINGS.buyNowPopupDelayMs || 30000));

    setTimeout(() => {
      if (!state.buyPopupShown && !isUserBusy()) {
        openBuyNowPopup();
      }
    }, popupDelay);

    state.activityTimer = setInterval(() => {
      if (isUserBusy()) return;

      if (!state.buyPopupShown || TIMINGS.repeatBuyPopupInSession === true) {
        if (!state.buyPopupShown) {
          openBuyNowPopup();
          return;
        }
      }

      if (NOTIFICATIONS.length) {
        const nextItem = NOTIFICATIONS[state.toastIndex % NOTIFICATIONS.length];
        state.toastIndex += 1;
        showNotification(nextItem);
      }
    }, interval);
  }

  /* ------------------------------------------------------------
     10. चेकआउट प्रवाह (प्रीव्यू मोड + Razorpay तैयार)
  ------------------------------------------------------------ */
  function loadRazorpayScript() {
    return new Promise((resolve, reject) => {
      if (window.Razorpay) {
        resolve(window.Razorpay);
        return;
      }
      const s = document.createElement("script");
      s.src = "https://checkout.razorpay.com/v1/checkout.js";
      s.onload = () => resolve(window.Razorpay);
      s.onerror = () => reject(new Error("पेमेंट गेटवे लोड नहीं हो सका। कृपया अपना इंटरनेट कनेक्शन जाँचें।"));
      document.head.appendChild(s);
    });
  }

  function setCheckoutStatus(message, type = "info") {
    const el = document.getElementById("checkoutStatus");
    if (!el) return;
    if (!message) {
      el.hidden = true;
      el.textContent = "";
      return;
    }
    el.hidden = false;
    el.className = `checkout-status checkout-status--${type}`;
    el.textContent = message;
  }

  function setupCheckout() {
    const form = document.getElementById("checkoutForm");
    if (!form) return;

    const nameInput = document.getElementById("buyerName");
    const emailInput = document.getElementById("buyerEmail");
    const phoneInput = document.getElementById("buyerPhone");
    const nameError = document.getElementById("nameError");
    const emailError = document.getElementById("emailError");
    const phoneError = document.getElementById("phoneError");
    const submitBtn = document.getElementById("checkoutSubmitBtn");
    const btnLabel = document.getElementById("checkoutBtnLabel");

    function clearErrors() {
      [nameError, emailError, phoneError].forEach((e) => { if (e) e.textContent = ""; });
      [nameInput, emailInput, phoneInput].forEach((i) => { if (i) i.classList.remove("is-invalid"); });
      setCheckoutStatus("");
    }

    function validate() {
      clearErrors();
      let valid = true;
      const name = (nameInput?.value || "").trim();
      const email = (emailInput?.value || "").trim();
      const phone = (phoneInput?.value || "").trim();

      if (name.length < 2) {
        nameError.textContent = "कृपया अपना पूरा नाम दर्ज करें।";
        nameInput.classList.add("is-invalid");
        valid = false;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        emailError.textContent = "कृपया डिलीवरी के लिए सही ईमेल पता दर्ज करें।";
        emailInput.classList.add("is-invalid");
        valid = false;
      }
      if (phone && !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, "").slice(-10))) {
        phoneError.textContent = "कृपया सही 10 अंकों का भारतीय मोबाइल नंबर डालें, या खाली छोड़ दें।";
        phoneInput.classList.add("is-invalid");
        valid = false;
      }
      return valid;
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validate()) return;

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const phone = phoneInput.value.trim();

      submitBtn.disabled = true;
      if (btnLabel) btnLabel.textContent = "प्रक्रिया जारी है...";

      try {
        if (PAYMENT.previewMode) {
          setCheckoutStatus("प्रीव्यू मोड: टेस्ट ऑर्डर तैयार हो रहा है और धन्यवाद पृष्ठ पर भेजा जा रहा है...", "info");
          const demoOrderId = `DEMO-${Date.now().toString(36).toUpperCase()}`;
          const params = new URLSearchParams({
            status: "preview",
            order_id: demoOrderId,
            name,
            email,
            amount: String(PRICE)
          });
          setTimeout(() => {
            window.location.href = `${PAYMENT.thankYouPage || "thank-you.html"}?${params.toString()}`;
          }, 700);
          return;
        }

        if (PAYMENT.provider === "payment_link" && PAYMENT.hostedPaymentUrl) {
          const url = new URL(PAYMENT.hostedPaymentUrl);
          url.searchParams.set("email", email);
          url.searchParams.set("name", name);
          window.location.href = url.toString();
          return;
        }

        const orderRes = await fetch(PAYMENT.createOrderEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            email,
            phone,
            amount: PRICE * 100,
            currency: PRODUCT.currencyCode || "INR",
            utm: utmData
          })
        });
        if (!orderRes.ok) {
          throw new Error("सर्वर पर ऑर्डर शुरू नहीं हो सका। कृपया पुनः प्रयास करें।");
        }
        const orderData = await orderRes.json();

        const Razorpay = await loadRazorpayScript();
        const rzp = new Razorpay({
          key: PAYMENT.razorpayKeyId,
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: PAYMENT.companyName || PRODUCT.fullTitle,
          description: PRODUCT.fullTitle,
          order_id: orderData.order_id,
          prefill: { name, email, contact: phone },
          theme: { color: PAYMENT.themeColor || "#0B1F3A" },
          handler: async function (response) {
            setCheckoutStatus("भुगतान की सुरक्षित पुष्टि हो रही है...", "info");
            try {
              const verifyRes = await fetch(PAYMENT.verifyPaymentEndpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  ...response,
                  name,
                  email,
                  phone
                })
              });
              const verifyJson = await verifyRes.json();
              if (!verifyRes.ok || !verifyJson.verified) {
                throw new Error(verifyJson.message || "भुगतान सत्यापन पूरा नहीं हो सका।");
              }
              const params = new URLSearchParams({
                status: "verified",
                order_id: response.razorpay_order_id || "",
                payment_id: response.razorpay_payment_id || "",
                token: verifyJson.download_token || "",
                name,
                email,
                amount: String(PRICE)
              });
              window.location.href = `${PAYMENT.thankYouPage || "thank-you.html"}?${params.toString()}`;
            } catch (err) {
              setCheckoutStatus(err.message || "सत्यापन में समस्या आई। कृपया अपनी पेमेंट आईडी के साथ सपोर्ट से संपर्क करें।", "error");
              submitBtn.disabled = false;
              if (btnLabel) btnLabel.textContent = `भुगतान के लिए आगे बढ़ें — ${FORMATTED_PRICE}`;
            }
          },
          modal: {
            ondismiss: function () {
              submitBtn.disabled = false;
              if (btnLabel) btnLabel.textContent = `भुगतान के लिए आगे बढ़ें — ${FORMATTED_PRICE}`;
              setCheckoutStatus("भुगतान पूरा होने से पहले विंडो बंद हो गई। आप कभी भी पुनः प्रयास कर सकते हैं।", "error");
            }
          }
        });

        rzp.on("payment.failed", function (resp) {
          const reason = resp?.error?.description || "भुगतान असफल रहा। कोई शुल्क पूरा नहीं हुआ है।";
          setCheckoutStatus(reason, "error");
          submitBtn.disabled = false;
          if (btnLabel) btnLabel.textContent = `पुनः भुगतान करें — ${FORMATTED_PRICE}`;
        });

        rzp.open();
      } catch (err) {
        setCheckoutStatus(err.message || "कुछ तकनीकी समस्या आई। कृपया पुनः प्रयास करें।", "error");
        submitBtn.disabled = false;
        if (btnLabel) btnLabel.textContent = `भुगतान के लिए आगे बढ़ें — ${FORMATTED_PRICE}`;
      }
    });
  }

  /* ------------------------------------------------------------
     11. कानूनी एवं नीतियाँ मॉडल (पूर्णतः हिन्दी)
  ------------------------------------------------------------ */
  function setupPolicies() {
    const email = PRODUCT.supportEmail || "support@yourdomain.com";
    const updated = LEGAL.lastUpdated || "दिसंबर 2026";
    const owner = AUTHOR.name || "महावीर कुमावत";

    const policies = {
      privacy: {
        title: "गोपनीयता नीति",
        html: `
          <p><strong>अंतिम अपडेट:</strong> ${updated}</p>
          <p>हम आपकी निजता का सम्मान करते हैं। <em>${PRODUCT.fullTitle}</em> खरीदते समय हम केवल वही जानकारी लेते हैं जो आपके डिजिटल उत्पाद की डिलीवरी और सहायता के लिए आवश्यक है:</p>
          <ul>
            <li>नाम और ईमेल पता (डिजिटल डिलीवरी और ऑर्डर पुष्टि के लिए)।</li>
            <li>वैकल्पिक मोबाइल नंबर (यदि आप पेमेंट सत्यापन हेतु दर्ज करें)।</li>
            <li>बुनियादी एनालिटिक्स एवं रेफ़रल डेटा (जब ट्रैकिंग कोड सक्रिय हों)।</li>
          </ul>
          <h4>भुगतान सुरक्षा</h4>
          <p>हम आपके कार्ड, यूपीआई पिन या नेटबैंकिंग की जानकारी अपनी वेबसाइट पर सुरक्षित नहीं रखते। लाइव भुगतान सीधे Razorpay जैसे सुरक्षित पेमेंट गेटवे से होता है।</p>
          <h4>संपर्क</h4>
          <p>डेटा से जुड़े किसी भी सवाल के लिए ईमेल करें: <a href="mailto:${email}">${email}</a></p>
        `
      },
      terms: {
        title: "नियम एवं शर्तें",
        html: `
          <p><strong>अंतिम अपडेट:</strong> ${updated}</p>
          <p>इस वेबसाइट का उपयोग करके या ${owner} द्वारा प्रकाशित <em>${PRODUCT.fullTitle}</em> खरीदकर आप निम्न शर्तों से सहमत होते हैं:</p>
          <ul>
            <li>यह एक डिजिटल ई-बुक है जो केवल आपके व्यक्तिगत उपयोग के लिए है।</li>
            <li>बिना लिखित अनुमति के इसे दोबारा बेचना, बाँटना या सार्वजनिक रूप से अपलोड करना मना है।</li>
            <li>कीमत और शामिल सामग्री भुगतान से पहले चेकआउट पर स्पष्ट रूप से दिखाई जाती है।</li>
            <li>सभी सामग्री शिक्षा और योजना बनाने के लिए है, किसी निश्चित कमाई की गारंटी नहीं देती।</li>
          </ul>
        `
      },
      refund: {
        title: "रिफंड नीति",
        html: `
          <p><strong>अंतिम अपडेट:</strong> ${updated}</p>
          <p>${LEGAL.refundSummary}</p>
          <h4>रिफंड या सहायता की पात्र स्थितियाँ</h4>
          <ul>
            <li><strong>दोबारा भुगतान:</strong> यदि गलती से एक ही ऑर्डर के लिए दो बार पैसे कट जाएँ।</li>
            <li><strong>तकनीकी डिलीवरी समस्या:</strong> यदि सत्यापन के बाद भी आपको फ़ाइल न मिल पाए और समस्या हल न हो सके।</li>
          </ul>
          <p>कृपया खरीद के 7 दिनों के भीतर अपनी ऑर्डर आईडी और ईमेल पते के साथ <a href="mailto:${email}">${email}</a> पर संपर्क करें।</p>
        `
      },
      delivery: {
        title: "डिजिटल डिलीवरी नीति",
        html: `
          <p><strong>अंतिम अपडेट:</strong> ${updated}</p>
          <p>यह 100% डिजिटल उत्पाद (PDF ई-बुक) है। आपके पते पर कोई छपी हुई किताब डाक से नहीं भेजी जाएगी।</p>
          <ul>
            <li>सफल सर्वर-साइड भुगतान सत्यापन के बाद आपको धन्यवाद पृष्ठ पर डाउनलोड बटन दिखाई देगा।</li>
            <li>चेकआउट में दिए गए ईमेल पते पर भी डाउनलोड लिंक भेजा जाता है।</li>
            <li>यदि 15 मिनट के भीतर ईमेल न मिले, तो कृपया स्पैम/प्रमोशन फ़ोल्डर जाँचें या <a href="mailto:${email}">${email}</a> पर संपर्क करें।</li>
          </ul>
        `
      },
      disclaimer: {
        title: "वित्तीय एवं कमाई अस्वीकरण",
        html: `
          <p><strong>अंतिम अपडेट:</strong> ${updated}</p>
          <p><em>${PRODUCT.fullTitle}</em> एक शैक्षिक, कौशल-विकास और व्यक्तिगत योजना से जुड़ी गाइड है।</p>
          <ul>
            <li>हम इस ई-बुक को खरीदने या पढ़ने से ₹1 करोड़ या किसी भी निश्चित कमाई की गारंटी <strong>नहीं</strong> देते।</li>
            <li>सभी आय मॉडल, गणितीय उदाहरण और तिमाही योजनाएँ केवल समझने और प्लान बनाने के लिए हैं।</li>
            <li>इस वेबसाइट की कोई भी जानकारी वित्तीय, निवेश, कानूनी या कर सलाह नहीं है।</li>
            <li>परिणाम पूरी तरह आपकी मेहनत, निरंतरता, कौशल, पूँजी और बाज़ार की परिस्थितियों पर निर्भर करते हैं।</li>
          </ul>
        `
      }
    };

    const titleEl = document.getElementById("policyModalTitle");
    const bodyEl = document.getElementById("policyModalBody");

    document.querySelectorAll(".js-open-policy").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.policy;
        const p = policies[key];
        if (!p || !titleEl || !bodyEl) return;
        titleEl.textContent = p.title;
        bodyEl.innerHTML = p.html;
        openModal("policyModal", btn);
      });
    });
  }

  /* ------------------------------------------------------------
     शुरुआत
  ------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initAnalyticsSnippets();
    hydrateConfig();
    setupNavigationAndScroll();
    setupRevealAnimations();
    setupCarousel();
    setupPreviewReader();
    setupFaq();
    setupModalBindings();
    setupCheckout();
    setupPolicies();
    setupActivitySystem();

    trackEvent("PageView");
    trackEvent("ViewContent", { section: "landing_page" });
  });
})();
