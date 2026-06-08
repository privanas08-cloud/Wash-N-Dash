document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("bookingForm");

  const customerName = document.getElementById("customerName");
  const customerPhone = document.getElementById("customerPhone");
  const carBrand = document.getElementById("carBrand");
  const carModel = document.getElementById("carModel");
  const serviceType = document.getElementById("serviceType");
  const bookingDate = document.getElementById("bookingDate");
  const bookingTime = document.getElementById("bookingTime");
  const selectedTimeDisplay = document.getElementById("selectedTimeDisplay");
  const notes = document.getElementById("notes");

  const timeGrid = document.getElementById("timeGrid");
  const availableSlots = document.getElementById("availableSlots");
  const bookedSlots = document.getElementById("bookedSlots");
  const availableCount = document.getElementById("availableCount");
  const bookedCount = document.getElementById("bookedCount");
  const selectedDateLabel = document.getElementById("selectedDateLabel");

  const brandMark = document.getElementById("brandMark");
  const brandName = document.getElementById("brandName");
  const brandSubtitle = document.getElementById("brandSubtitle");
  const heroWatermark = document.getElementById("heroWatermark");
  const heroEyebrow = document.getElementById("heroEyebrow");
  const heroTitle = document.getElementById("heroTitle");
  const heroDescription = document.getElementById("heroDescription");
  const heroPrimaryBtn = document.getElementById("heroPrimaryBtn");
  const heroSecondaryBtn = document.getElementById("heroSecondaryBtn");
  const servicesGrid = document.getElementById("servicesGrid");

  const workingHoursTitle = document.getElementById("workingHoursTitle");
  const workingHoursText = document.getElementById("workingHoursText");
  const workingHoursDesc = document.getElementById("workingHoursDesc");

  const contactWhatsappNumber = document.getElementById("contactWhatsappNumber");
  const contactWhatsappBtn = document.getElementById("contactWhatsappBtn");
  const contactWorkingHoursTitle = document.getElementById("contactWorkingHoursTitle");
  const contactWorkingHours = document.getElementById("contactWorkingHours");
  const contactAddressTitle = document.getElementById("contactAddressTitle");
  const contactAddress = document.getElementById("contactAddress");

  const footerLeft = document.getElementById("footerLeft");
  const footerRight = document.getElementById("footerRight");
  const siteWatermark = document.getElementById("siteWatermark");

  if (
    !form ||
    !customerName ||
    !customerPhone ||
    !carBrand ||
    !carModel ||
    !serviceType ||
    !bookingDate ||
    !bookingTime ||
    !selectedTimeDisplay ||
    !notes ||
    !timeGrid ||
    !availableSlots ||
    !bookedSlots ||
    !availableCount ||
    !bookedCount ||
    !selectedDateLabel ||
    !servicesGrid
  ) {
    console.error("في عناصر ناقصة في HTML. راجع الـ IDs.");
    return;
  }

  let settings = loadSiteSettings();

  function getCarsData() {
    try {
      if (Array.isArray(window.CAR_DATA)) return window.CAR_DATA;
    } catch (e) {}

    try {
      if (typeof CAR_DATA !== "undefined" && Array.isArray(CAR_DATA)) return CAR_DATA;
    } catch (e) {}

    return [];
  }

  function buildCarsMap() {
    const data = getCarsData();

    return Object.fromEntries(
      data
        .map((item) => [
          String(item.brand ?? "").trim(),
          Array.isArray(item.models) ? item.models : []
        ])
        .filter(([brand]) => brand)
    );
  }

  let carsMap = buildCarsMap();

  function todayISO() {
    const d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split("T")[0];
  }

  function formatArabicDate(dateStr) {
    if (!dateStr) return "--";
    const d = new Date(dateStr + "T00:00:00");
    return new Intl.DateTimeFormat("ar-EG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(d);
  }

  function buildHalfHourSlots() {
    const slots = [];
    const start = 12 * 60;
    const end = 23 * 60 + 30;

    for (let minutes = start; minutes <= end; minutes += 30) {
      const value = toTimeValue(minutes);
      slots.push({
        value,
        label: formatTimeLabelFromValue(value)
      });
    }

    return slots;
  }

  function toTimeValue(totalMinutes) {
    const h = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
    const m = String(totalMinutes % 60).padStart(2, "0");
    return `${h}:${m}`;
  }

  const timeSlots = buildHalfHourSlots();

  function loadBookings() {
    return loadBookingsData();
  }

  function saveBookings(data) {
    saveBookingsData(data);
  }

  function getBookedTimes(dateStr) {
    const all = loadBookings();
    return all[dateStr] || [];
  }

  function setDateMinAndDefault() {
    const min = todayISO();
    bookingDate.min = min;
    bookingDate.value = min;
    selectedDateLabel.textContent = `اليوم: ${formatArabicDate(min)}`;
  }

  function renderServices() {
    servicesGrid.innerHTML = "";

    const services = Array.isArray(settings.services) && settings.services.length
      ? settings.services
      : cloneData(DEFAULT_SITE_SETTINGS.services);

    services.forEach((service) => {
      const article = document.createElement("article");
      article.className = "service-card glass-card";

      const icon = document.createElement("div");
      icon.className = "service-icon";
      icon.textContent = service.icon || "✨";

      const title = document.createElement("h3");
      title.textContent = service.title || "خدمة";

      const desc = document.createElement("p");
      desc.textContent = service.description || "";

      article.appendChild(icon);
      article.appendChild(title);
      article.appendChild(desc);
      servicesGrid.appendChild(article);
    });
  }

  function populateServiceOptions() {
    serviceType.innerHTML = `<option value="">اختار الخدمة</option>`;

    const services = Array.isArray(settings.services) && settings.services.length
      ? settings.services
      : cloneData(DEFAULT_SITE_SETTINGS.services);

    services.forEach((service) => {
      const option = document.createElement("option");
      option.value = service.title;
      option.textContent = service.title;
      serviceType.appendChild(option);
    });
  }

  function applySettings() {
    settings = loadSiteSettings();

    document.title = settings.siteTitle || DEFAULT_SITE_SETTINGS.siteTitle;

    if (brandMark) brandMark.textContent = settings.brandMarkText || DEFAULT_SITE_SETTINGS.brandMarkText;
    if (brandName) brandName.textContent = settings.brandName || DEFAULT_SITE_SETTINGS.brandName;
    if (brandSubtitle) brandSubtitle.textContent = settings.brandSubtitle || DEFAULT_SITE_SETTINGS.brandSubtitle;

    if (heroWatermark) heroWatermark.textContent = (settings.brandName || DEFAULT_SITE_SETTINGS.brandName).toUpperCase();
    if (heroEyebrow) heroEyebrow.textContent = settings.heroEyebrow || DEFAULT_SITE_SETTINGS.heroEyebrow;
    if (heroTitle) heroTitle.textContent = settings.heroTitle || DEFAULT_SITE_SETTINGS.heroTitle;
    if (heroDescription) heroDescription.textContent = settings.heroDescription || DEFAULT_SITE_SETTINGS.heroDescription;
    if (heroPrimaryBtn) heroPrimaryBtn.textContent = settings.heroPrimaryButton || DEFAULT_SITE_SETTINGS.heroPrimaryButton;
    if (heroSecondaryBtn) heroSecondaryBtn.textContent = settings.heroSecondaryButton || DEFAULT_SITE_SETTINGS.heroSecondaryButton;

    if (workingHoursTitle) workingHoursTitle.textContent = settings.workingHoursTitle || DEFAULT_SITE_SETTINGS.workingHoursTitle;
    if (workingHoursText) workingHoursText.textContent = settings.workingHoursText || DEFAULT_SITE_SETTINGS.workingHoursText;
    if (workingHoursDesc) workingHoursDesc.textContent = settings.workingHoursDesc || DEFAULT_SITE_SETTINGS.workingHoursDesc;

    const whatsappNumber = normalizePhoneNumber(
      settings.whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber
    );

    if (contactWhatsappNumber) contactWhatsappNumber.textContent = `+${whatsappNumber}`;
    if (contactWhatsappBtn) {
      contactWhatsappBtn.href = `https://wa.me/${whatsappNumber}`;
    }

    if (contactWorkingHoursTitle) contactWorkingHoursTitle.textContent = settings.workingHoursTitle || DEFAULT_SITE_SETTINGS.workingHoursTitle;
    if (contactWorkingHours) contactWorkingHours.textContent = settings.workingHoursText || DEFAULT_SITE_SETTINGS.workingHoursText;
    if (contactAddressTitle) contactAddressTitle.textContent = settings.addressTitle || DEFAULT_SITE_SETTINGS.addressTitle;
    if (contactAddress) contactAddress.textContent = settings.addressText || DEFAULT_SITE_SETTINGS.addressText;

    if (footerLeft) footerLeft.textContent = settings.footerLeft || DEFAULT_SITE_SETTINGS.footerLeft;
    if (footerRight) footerRight.textContent = settings.footerRight || DEFAULT_SITE_SETTINGS.footerRight;

    if (siteWatermark) {
      const img = settings.watermarkUrl || settings.logoUrl || "";
      siteWatermark.style.backgroundImage = img ? `url("${img}")` : "none";
      siteWatermark.style.opacity = img ? "0.06" : "0";
    }

    renderServices();
    populateServiceOptions();
    carsMap = buildCarsMap();
  }

  function populateBrands() {
    carsMap = buildCarsMap();

    carBrand.innerHTML = `<option value="">اختار الماركة</option>`;

    const brands = Object.keys(carsMap);

    if (!brands.length) {
      carBrand.innerHTML = `<option value="">cars-data.js لم يتم تحميله</option>`;
      carBrand.disabled = true;
      carModel.disabled = true;
      console.error("CAR_DATA مش متحمّلة. تأكد إن cars-data.js موجود في نفس فولدر index.html.");
      return;
    }

    carBrand.disabled = false;

    brands.forEach((brand) => {
      const option = document.createElement("option");
      option.value = brand;
      option.textContent = brand;
      carBrand.appendChild(option);
    });
  }

  function populateModels(brand) {
    carModel.innerHTML = `<option value="">اختار الموديل</option>`;

    if (!brand || !carsMap[brand]) {
      carModel.disabled = true;
      return;
    }

    carsMap[brand].forEach((model) => {
      const option = document.createElement("option");
      option.value = model;
      option.textContent = model;
      carModel.appendChild(option);
    });

    carModel.disabled = false;
  }

  function resetTimeSelection() {
    bookingTime.value = "";
    selectedTimeDisplay.textContent = "لم يتم اختيار وقت";
  }

  function renderTimeSlots() {
    const date = bookingDate.value;
    const bookedTimes = new Set(getBookedTimes(date));
    const selected = bookingTime.value;

    const available = [];
    const booked = [];

    timeGrid.innerHTML = "";
    availableSlots.innerHTML = "";
    bookedSlots.innerHTML = "";

    timeSlots.forEach((slot) => {
      const isBooked = bookedTimes.has(slot.value);
      const isSelected = selected === slot.value;

      if (isBooked) booked.push(slot);
      else available.push(slot);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `time-chip ${isBooked ? "is-booked" : "is-available"} ${isSelected ? "is-selected" : ""}`;
      btn.textContent = slot.label;

      if (isBooked) {
        btn.disabled = true;
      } else {
        btn.addEventListener("click", () => {
          bookingTime.value = slot.value;
          selectedTimeDisplay.textContent = slot.label;
          renderTimeSlots();
        });
      }

      timeGrid.appendChild(btn);
    });

    available.forEach((slot) => {
      const pill = document.createElement("span");
      pill.className = "time-pill available";
      pill.textContent = slot.label;
      availableSlots.appendChild(pill);
    });

    booked.forEach((slot) => {
      const pill = document.createElement("span");
      pill.className = "time-pill booked";
      pill.textContent = slot.label;
      bookedSlots.appendChild(pill);
    });

    availableCount.textContent = available.length;
    bookedCount.textContent = booked.length;
    selectedDateLabel.textContent = `اليوم: ${formatArabicDate(date)}`;

    if (!bookingTime.value) {
      selectedTimeDisplay.textContent = "لم يتم اختيار وقت";
    }
  }

  carBrand.addEventListener("change", (e) => {
    populateModels(e.target.value);
  });

  bookingDate.addEventListener("change", () => {
    resetTimeSelection();
    renderTimeSlots();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = customerName.value.trim();
    const phone = customerPhone.value.trim();
    const brand = carBrand.value;
    const model = carModel.value;
    const service = serviceType.value;
    const date = bookingDate.value;
    const time = bookingTime.value;
    const note = notes.value.trim();

    if (!name || !phone || !brand || !model || !service || !date || !time) {
      alert("من فضلك املأ كل البيانات المطلوبة واختار الوقت.");
      return;
    }

    const bookedTimes = getBookedTimes(date);
    if (bookedTimes.includes(time)) {
      alert("الوقت ده اتشغل بالفعل، اختار وقت تاني.");
      renderTimeSlots();
      return;
    }

    const resolvedWhatsappNumber = normalizePhoneNumber(
      loadSiteSettings().whatsappNumber || DEFAULT_SITE_SETTINGS.whatsappNumber
    );

    const timeLabel = formatTimeLabelFromValue(time);

    const message = `
حجز جديد من موقع Wash N Dash

الاسم: ${name}
رقم الهاتف: ${phone}
ماركة السيارة: ${brand}
موديل السيارة: ${model}
نوع الخدمة: ${service}
اليوم: ${formatArabicDate(date)}
الساعة: ${timeLabel}
ملاحظات: ${note || "لا يوجد"}
    `.trim();

    const url = `https://wa.me/${resolvedWhatsappNumber}?text=${encodeURIComponent(message)}`;

    const allBookings = loadBookings();
    if (!allBookings[date]) allBookings[date] = [];
    allBookings[date].push(time);
    saveBookings(allBookings);

    window.open(url, "_blank", "noopener,noreferrer");
    alert("تم تجهيز الحجز وفتح واتساب.");

    form.reset();
    bookingDate.value = date;
    carModel.innerHTML = `<option value="">اختار الموديل</option>`;
    carModel.disabled = true;
    resetTimeSelection();
    renderTimeSlots();
  });

  function init() {
    applySettings();
    setDateMinAndDefault();
    populateBrands();
    renderTimeSlots();
  }

  init();

  window.addEventListener("storage", (event) => {
    if (event.key === SITE_SETTINGS_KEY) {
      applySettings();
      populateBrands();
      renderTimeSlots();
    }

    if (event.key === BOOKINGS_KEY) {
      renderTimeSlots();
    }
  });

  setTimeout(() => {
    if (!Object.keys(carsMap).length) {
      populateBrands();
    }
  }, 500);
});