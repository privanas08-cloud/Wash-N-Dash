window.SITE_SETTINGS_KEY = "wndash_site_settings_v1";
window.BOOKINGS_KEY = "wndash_bookings_clean_v1";
window.ADMIN_PASSWORD = "1234";

window.DEFAULT_SITE_SETTINGS = {
  siteTitle: "Wash N Dash",
  brandMarkText: "WND",
  brandName: "Wash N Dash",
  brandSubtitle: "Car Wash • Detailing • Booking",

  heroEyebrow: "حجز سريع • تواصل مباشر • مواعيد دقيقة",
  heroTitle: "Wash N Dash",
  heroDescription:
    "موقع حجز شيك ومرتب لغسلة العربية، يسهّل عليك اختيار الخدمة، الماركة، الموديل، واليوم والوقت المناسب.",
  heroPrimaryButton: "احجز دلوقتي",
  heroSecondaryButton: "شوف الخدمات",

  whatsappNumber: "201093097014",

  workingHoursTitle: "مواعيد العمل",
  workingHoursText: "من 12 ظهرًا إلى 12 ليل",
  workingHoursDesc: "اختار الوقت المناسب قبل الضغط على الحجز.",

  addressTitle: "العنوان",
  addressText: "حط العنوان هنا أو اربطه بخريطة Google Maps",

  footerLeft: "Made with booking flow + WhatsApp integration",
  footerRight: "Wash N Dash © 2026",

  logoUrl: "./logo.png",
  watermarkUrl: "./logo.png",

  services: [
    {
      icon: "🧼",
      title: "غسيل خارجي",
      description: "تنظيف خارجي سريع ومرتب للعربية."
    },
    {
      icon: "✨",
      title: "غسيل خارجي وداخلي",
      description: "تنضيف شامل من بره وجوه مع المقصورة."
    },
    {
      icon: "🚗",
      title: "Car Care",
      description: "عناية كاملة بالشكل العام واللمعة."
    },
    {
      icon: "💎",
      title: "Detailing",
      description: "تفاصيل دقيقة وتنظيف احترافي عميق."
    },
    {
      icon: "🛠️",
      title: "غسيل موتور",
      description: "تنظيف آمن للموتور مع مراعاة الأمان."
    }
  ]
};

window.cloneData = function (value) {
  return JSON.parse(JSON.stringify(value));
};

window.normalizePhoneNumber = function (value = "") {
  return String(value).replace(/\D/g, "");
};

window.normalizeSettings = function (input) {
  const base = cloneData(DEFAULT_SITE_SETTINGS);
  const data = input && typeof input === "object" ? input : {};

  const nonEmpty = (val, fallback) => {
    const s = String(val ?? "").trim();
    return s ? s : fallback;
  };

  const merged = {
    ...base,
    ...data
  };

  const servicesInput = Array.isArray(merged.services) ? merged.services : [];

  const normalizedServices = base.services.map((defaultService, index) => {
    const service = servicesInput[index] || {};
    return {
      icon: nonEmpty(service.icon, defaultService.icon),
      title: nonEmpty(service.title, defaultService.title),
      description: nonEmpty(service.description, defaultService.description)
    };
  });

  return {
    siteTitle: nonEmpty(merged.siteTitle, base.siteTitle),
    brandMarkText: nonEmpty(merged.brandMarkText, base.brandMarkText),
    brandName: nonEmpty(merged.brandName, base.brandName),
    brandSubtitle: nonEmpty(merged.brandSubtitle, base.brandSubtitle),

    heroEyebrow: nonEmpty(merged.heroEyebrow, base.heroEyebrow),
    heroTitle: nonEmpty(merged.heroTitle, base.heroTitle),
    heroDescription: nonEmpty(merged.heroDescription, base.heroDescription),
    heroPrimaryButton: nonEmpty(merged.heroPrimaryButton, base.heroPrimaryButton),
    heroSecondaryButton: nonEmpty(merged.heroSecondaryButton, base.heroSecondaryButton),

    whatsappNumber: normalizePhoneNumber(
      nonEmpty(merged.whatsappNumber, base.whatsappNumber)
    ),

    workingHoursTitle: nonEmpty(merged.workingHoursTitle, base.workingHoursTitle),
    workingHoursText: nonEmpty(merged.workingHoursText, base.workingHoursText),
    workingHoursDesc: nonEmpty(merged.workingHoursDesc, base.workingHoursDesc),

    addressTitle: nonEmpty(merged.addressTitle, base.addressTitle),
    addressText: nonEmpty(merged.addressText, base.addressText),

    footerLeft: nonEmpty(merged.footerLeft, base.footerLeft),
    footerRight: nonEmpty(merged.footerRight, base.footerRight),

    logoUrl: nonEmpty(merged.logoUrl, base.logoUrl),
    watermarkUrl: nonEmpty(merged.watermarkUrl, base.watermarkUrl),

    services: normalizedServices
  };
};

window.loadSiteSettings = function () {
  const raw = localStorage.getItem(SITE_SETTINGS_KEY);

  if (!raw) {
    return cloneData(DEFAULT_SITE_SETTINGS);
  }

  try {
    const parsed = JSON.parse(raw);
    return normalizeSettings(parsed);
  } catch (err) {
    console.warn("Failed to parse site settings. Using defaults.", err);
    return cloneData(DEFAULT_SITE_SETTINGS);
  }
};

window.saveSiteSettings = function (settings) {
  localStorage.setItem(
    SITE_SETTINGS_KEY,
    JSON.stringify(normalizeSettings(settings))
  );
};

window.resetSiteSettings = function () {
  localStorage.removeItem(SITE_SETTINGS_KEY);
};

window.loadBookingsData = function () {
  const raw = localStorage.getItem(BOOKINGS_KEY);
  if (!raw) return {};

  try {
    return JSON.parse(raw) || {};
  } catch (err) {
    console.warn("Failed to parse bookings data. Resetting.", err);
    return {};
  }
};

window.saveBookingsData = function (data) {
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(data || {}));
};

window.resetBookingsData = function () {
  localStorage.removeItem(BOOKINGS_KEY);
};

window.formatTimeLabelFromValue = function (value) {
  if (!value || typeof value !== "string") return value || "";

  const [hh, mm] = value.split(":").map(Number);
  if (Number.isNaN(hh) || Number.isNaN(mm)) return value;

  if (hh === 12) {
    return mm === 0 ? "12:00 ظهرًا" : "12:30 ظهرًا";
  }

  let hour12 = hh % 12;
  if (hour12 === 0) hour12 = 12;

  const period = hh < 12 ? "صباحًا" : "مساءً";
  return `${hour12}:${String(mm).padStart(2, "0")} ${period}`;
};