document.addEventListener("DOMContentLoaded", () => {
  const loginView = document.getElementById("loginView");
  const dashboardView = document.getElementById("dashboardView");

  const loginForm = document.getElementById("loginForm");
  const adminPassword = document.getElementById("adminPassword");
  const logoutBtn = document.getElementById("logoutBtn");

  const settingsForm = document.getElementById("settingsForm");
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");
  const clearBookingsBtn = document.getElementById("clearBookingsBtn");
  const bookingsList = document.getElementById("bookingsList");
  const statusText = document.getElementById("statusText");

  const fields = {
    siteTitleInput: document.getElementById("siteTitleInput"),
    brandMarkTextInput: document.getElementById("brandMarkTextInput"),
    brandNameInput: document.getElementById("brandNameInput"),
    brandSubtitleInput: document.getElementById("brandSubtitleInput"),
    heroEyebrowInput: document.getElementById("heroEyebrowInput"),
    heroTitleInput: document.getElementById("heroTitleInput"),
    heroDescriptionInput: document.getElementById("heroDescriptionInput"),
    heroPrimaryButtonInput: document.getElementById("heroPrimaryButtonInput"),
    heroSecondaryButtonInput: document.getElementById("heroSecondaryButtonInput"),
    whatsappNumberInput: document.getElementById("whatsappNumberInput"),
    logoUrlInput: document.getElementById("logoUrlInput"),
    watermarkUrlInput: document.getElementById("watermarkUrlInput"),
    workingHoursTitleInput: document.getElementById("workingHoursTitleInput"),
    workingHoursTextInput: document.getElementById("workingHoursTextInput"),
    workingHoursDescInput: document.getElementById("workingHoursDescInput"),
    addressTitleInput: document.getElementById("addressTitleInput"),
    addressTextInput: document.getElementById("addressTextInput"),
    footerLeftInput: document.getElementById("footerLeftInput"),
    footerRightInput: document.getElementById("footerRightInput"),

    service1Icon: document.getElementById("service1Icon"),
    service1Title: document.getElementById("service1Title"),
    service1Description: document.getElementById("service1Description"),

    service2Icon: document.getElementById("service2Icon"),
    service2Title: document.getElementById("service2Title"),
    service2Description: document.getElementById("service2Description"),

    service3Icon: document.getElementById("service3Icon"),
    service3Title: document.getElementById("service3Title"),
    service3Description: document.getElementById("service3Description"),

    service4Icon: document.getElementById("service4Icon"),
    service4Title: document.getElementById("service4Title"),
    service4Description: document.getElementById("service4Description"),

    service5Icon: document.getElementById("service5Icon"),
    service5Title: document.getElementById("service5Title"),
    service5Description: document.getElementById("service5Description")
  };

  function setStatus(message) {
    if (statusText) statusText.textContent = message;
  }

  function isLoggedIn() {
    return localStorage.getItem("wndash_admin_logged_in") === "1";
  }

  function showDashboard() {
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");
    fillForm(loadSiteSettings());
    renderBookings();
    setStatus("تم فتح لوحة التحكم.");
  }

  function showLogin() {
    loginView.classList.remove("hidden");
    dashboardView.classList.add("hidden");
  }

  function fillField(id, value) {
    if (fields[id]) fields[id].value = value ?? "";
  }

  function fillForm(settings) {
    fillField("siteTitleInput", settings.siteTitle);
    fillField("brandMarkTextInput", settings.brandMarkText);
    fillField("brandNameInput", settings.brandName);
    fillField("brandSubtitleInput", settings.brandSubtitle);
    fillField("heroEyebrowInput", settings.heroEyebrow);
    fillField("heroTitleInput", settings.heroTitle);
    fillField("heroDescriptionInput", settings.heroDescription);
    fillField("heroPrimaryButtonInput", settings.heroPrimaryButton);
    fillField("heroSecondaryButtonInput", settings.heroSecondaryButton);
    fillField("whatsappNumberInput", settings.whatsappNumber);
    fillField("logoUrlInput", settings.logoUrl);
    fillField("watermarkUrlInput", settings.watermarkUrl);
    fillField("workingHoursTitleInput", settings.workingHoursTitle);
    fillField("workingHoursTextInput", settings.workingHoursText);
    fillField("workingHoursDescInput", settings.workingHoursDesc);
    fillField("addressTitleInput", settings.addressTitle);
    fillField("addressTextInput", settings.addressText);
    fillField("footerLeftInput", settings.footerLeft);
    fillField("footerRightInput", settings.footerRight);

    const services = Array.isArray(settings.services) ? settings.services : [];

    for (let i = 1; i <= 5; i++) {
      const service = services[i - 1] || {};
      fillField(`service${i}Icon`, service.icon);
      fillField(`service${i}Title`, service.title);
      fillField(`service${i}Description`, service.description);
    }
  }

  function collectForm() {
    const services = [];

    for (let i = 1; i <= 5; i++) {
      const icon = fields[`service${i}Icon`]?.value?.trim() || "";
      const title = fields[`service${i}Title`]?.value?.trim() || "";
      const description = fields[`service${i}Description`]?.value?.trim() || "";

      services.push({
        icon,
        title,
        description
      });
    }

    return normalizeSettings({
      siteTitle: fields.siteTitleInput.value.trim(),
      brandMarkText: fields.brandMarkTextInput.value.trim(),
      brandName: fields.brandNameInput.value.trim(),
      brandSubtitle: fields.brandSubtitleInput.value.trim(),
      heroEyebrow: fields.heroEyebrowInput.value.trim(),
      heroTitle: fields.heroTitleInput.value.trim(),
      heroDescription: fields.heroDescriptionInput.value.trim(),
      heroPrimaryButton: fields.heroPrimaryButtonInput.value.trim(),
      heroSecondaryButton: fields.heroSecondaryButtonInput.value.trim(),
      whatsappNumber: fields.whatsappNumberInput.value.trim(),
      logoUrl: fields.logoUrlInput.value.trim(),
      watermarkUrl: fields.watermarkUrlInput.value.trim(),
      workingHoursTitle: fields.workingHoursTitleInput.value.trim(),
      workingHoursText: fields.workingHoursTextInput.value.trim(),
      workingHoursDesc: fields.workingHoursDescInput.value.trim(),
      addressTitle: fields.addressTitleInput.value.trim(),
      addressText: fields.addressTextInput.value.trim(),
      footerLeft: fields.footerLeftInput.value.trim(),
      footerRight: fields.footerRightInput.value.trim(),
      services
    });
  }

  function formatArabicDate(dateStr) {
    const d = new Date(dateStr + "T00:00:00");
    return new Intl.DateTimeFormat("ar-EG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    }).format(d);
  }

  function renderBookings() {
    const bookings = loadBookingsData();
    const dates = Object.keys(bookings).sort((a, b) => b.localeCompare(a));

    if (!dates.length) {
      bookingsList.innerHTML = `<p class="panel-note">لا توجد حجوزات حالياً.</p>`;
      return;
    }

    bookingsList.innerHTML = "";

    dates.forEach((date) => {
      const times = Array.isArray(bookings[date]) ? bookings[date] : [];

      const card = document.createElement("article");
      card.className = "booking-card";

      const head = document.createElement("div");
      head.className = "booking-card-head";

      const title = document.createElement("strong");
      title.textContent = `${formatArabicDate(date)} • ${times.length} حجز`;

      const clearDayBtn = document.createElement("button");
      clearDayBtn.type = "button";
      clearDayBtn.className = "btn btn-secondary";
      clearDayBtn.textContent = "مسح اليوم";
      clearDayBtn.addEventListener("click", () => {
        if (!confirm("تأكيد مسح كل مواعيد اليوم ده؟")) return;
        const latest = loadBookingsData();
        delete latest[date];
        saveBookingsData(latest);
        renderBookings();
        setStatus("تم مسح مواعيد اليوم.");
      });

      head.appendChild(title);
      head.appendChild(clearDayBtn);

      const timesWrap = document.createElement("div");
      timesWrap.className = "booking-times";

      times.forEach((time) => {
        const wrapper = document.createElement("span");
        wrapper.className = "time-pill booked";

        const text = document.createElement("span");
        text.textContent = formatTimeLabelFromValue(time);

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.textContent = "×";
        removeBtn.title = "حذف الوقت";

        removeBtn.addEventListener("click", () => {
          const latest = loadBookingsData();
          latest[date] = (latest[date] || []).filter((item) => item !== time);

          if (!latest[date].length) {
            delete latest[date];
          }

          saveBookingsData(latest);
          renderBookings();
          setStatus(`تم حذف ${formatTimeLabelFromValue(time)} من الحجوزات.`);
        });

        wrapper.appendChild(text);
        wrapper.appendChild(removeBtn);
        timesWrap.appendChild(wrapper);
      });

      card.appendChild(head);
      card.appendChild(timesWrap);
      bookingsList.appendChild(card);
    });
  }

  if (isLoggedIn()) {
    showDashboard();
  } else {
    showLogin();
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();

    if (adminPassword.value.trim() === ADMIN_PASSWORD) {
      localStorage.setItem("wndash_admin_logged_in", "1");
      adminPassword.value = "";
      showDashboard();
    } else {
      alert("كلمة السر غلط.");
    }
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.setItem("wndash_admin_logged_in", "0");
    showLogin();
    setStatus("تم تسجيل الخروج.");
  });

  settingsForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const newSettings = collectForm();
    saveSiteSettings(newSettings);
    setStatus("تم حفظ التعديلات. ارجع للموقع واعمل Refresh.");
    alert("تم حفظ التعديلات بنجاح.");
  });

  resetSettingsBtn.addEventListener("click", () => {
    if (!confirm("تأكيد الرجوع للإعدادات الافتراضية؟")) return;
    resetSiteSettings();
    fillForm(loadSiteSettings());
    setStatus("تم الرجوع للإعدادات الافتراضية.");
    alert("تمت استعادة الإعدادات الافتراضية.");
  });

  clearBookingsBtn.addEventListener("click", () => {
    if (!confirm("تأكيد مسح كل الحجوزات؟")) return;
    resetBookingsData();
    renderBookings();
    setStatus("تم مسح كل الحجوزات.");
    alert("تم مسح كل الحجوزات.");
  });

  window.addEventListener("storage", (event) => {
    if (event.key === SITE_SETTINGS_KEY && isLoggedIn()) {
      fillForm(loadSiteSettings());
      setStatus("تم تحديث الإعدادات من تبويب آخر.");
    }

    if (event.key === BOOKINGS_KEY && isLoggedIn()) {
      renderBookings();
    }
  });
});