// Sahulat frontend JavaScript - beginner-friendly vanilla JavaScript

var allProviders = [];
var selectedProfileProvider = null;
var providerModal = null;

// Language settings (texts are in js/translations.js).
var currentLang = "en";
var currentTheme = "light";
var selectedBookingProvider = null;   // provider chosen for the booking form
var shownProviders = [];              // all providers that match the filters
var PROVIDERS_PER_PAGE = 9;           // how many cards to show at a time
var visibleCount = PROVIDERS_PER_PAGE;
var providerMessageState = { type: "loading", count: 0 };
var BOOTSTRAP_LTR = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css";
var BOOTSTRAP_RTL = "https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.rtl.min.css";

// Run the app after the HTML page has loaded.
document.addEventListener("DOMContentLoaded", function () {
  var modalElement = document.getElementById("providerModal");
  providerModal = new bootstrap.Modal(modalElement);

  setMinimumBookingDate();
  loadProviders();
  attachEvents();
  setTheme(getSavedTheme());
  setLanguage(getSavedLanguage());
});

// ---------- Theme (light / dark) ----------

// Read the theme the user chose last time.
function getSavedTheme() {
  try {
    return localStorage.getItem("sahulatTheme") === "dark" ? "dark" : "light";
  } catch (error) {
    return "light";
  }
}

// Switch the page to "light" or "dark".
function setTheme(theme) {
  currentTheme = theme;
  try {
    localStorage.setItem("sahulatTheme", theme);
  } catch (error) {
    console.error("Could not save theme.", error);
  }
  // data-theme is used by our CSS, data-bs-theme is used by Bootstrap.
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.setAttribute("data-bs-theme", theme);
  updateThemeButton();
}

// The button always shows the theme you can switch TO.
function updateThemeButton() {
  document.getElementById("themeToggle").textContent =
    currentTheme === "dark" ? t("theme_to_light") : t("theme_to_dark");
}

// ---------- Language (English / Urdu) ----------

// Get the text for a key in the current language.
function t(key) {
  var table = translations[currentLang] || translations.en;
  if (table[key] !== undefined) return table[key];
  return translations.en[key] !== undefined ? translations.en[key] : key;
}

// Read the language the user chose last time.
function getSavedLanguage() {
  try {
    var saved = localStorage.getItem("sahulatLang");
    return saved === "ur" ? "ur" : "en";
  } catch (error) {
    return "en";
  }
}

// Switch the whole page to English ("en") or Urdu ("ur").
function setLanguage(lang) {
  currentLang = lang;
  try {
    localStorage.setItem("sahulatLang", lang);
  } catch (error) {
    console.error("Could not save language.", error);
  }

  // Urdu is written right to left, so we also change the page direction.
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ur" ? "rtl" : "ltr";

  // Use the right-to-left version of Bootstrap for Urdu.
  var bootstrapLink = document.getElementById("bootstrapCss");
  var wantedHref = lang === "ur" ? BOOTSTRAP_RTL : BOOTSTRAP_LTR;
  if (bootstrapLink.getAttribute("href") !== wantedHref) {
    bootstrapLink.setAttribute("href", wantedHref);
  }

  document.title = t("page_title");
  translateStaticText();
  updateThemeButton();

  // Text that JavaScript creates must be created again in the new language.
  updateSelectedNotice();
  updateProviderMessage();
  if (allProviders.length > 0) {
    displayProviders(shownProviders);
  }
  clearFormErrors();
  document.getElementById("bookingFeedback").textContent = "";
  showBookings();
}

// Translate every element that has data-i18n in index.html.
function translateStaticText() {
  document.querySelectorAll("[data-i18n]").forEach(function (element) {
    element.textContent = t(element.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(function (element) {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
}

// Show the message above the provider list (loading / found / error).
function setProviderMessage(type, count) {
  providerMessageState = { type: type, count: count };
  updateProviderMessage();
}

function updateProviderMessage() {
  var element = document.getElementById("providerMessage");
  var state = providerMessageState;
  if (state.type === "available") {
    element.textContent = t("providers_available").replace("{n}", state.count);
  } else if (state.type === "found") {
    element.textContent = t("providers_found").replace("{n}", state.count);
  } else if (state.type === "error") {
    element.textContent = t("providers_error");
  } else {
    element.textContent = t("providers_loading");
  }
}

// Show which provider is selected above the booking form.
function updateSelectedNotice() {
  var notice = document.getElementById("selectedProviderNotice");
  if (selectedBookingProvider) {
    notice.textContent = t("selected_provider") + " " +
      selectedBookingProvider.provider_name + " (" + selectedBookingProvider.service_name + ")";
  } else {
    notice.textContent = t("no_provider_selected");
  }
}

// Load the real provider data from the supplied JSON file.
function loadProviders() {
  fetch("./data/providers.json")
    .then(function (response) {
      if (!response.ok) {
        throw new Error("Provider data could not be loaded.");
      }
      return response.json();
    })
    .then(function (data) {
      allProviders = data;
      fillAreaOptions();
      fillBookingProviderOptions();
      displayProviders(allProviders);
      setProviderMessage("available", allProviders.length);
    })
    .catch(function (error) {
      setProviderMessage("error", 0);
      console.error(error);
    });
}

// Attach click, submit and change events.
function attachEvents() {
  document.getElementById("heroSearchForm").addEventListener("submit", function (event) {
    event.preventDefault();
    document.getElementById("providerSearch").value =
      document.getElementById("heroSearch").value;
    filterProviders();
    document.getElementById("providers").scrollIntoView();
  });

  document.getElementById("providerSearch").addEventListener("input", filterProviders);
  document.getElementById("categoryFilter").addEventListener("change", filterProviders);
  document.getElementById("areaFilter").addEventListener("change", filterProviders);

  document.getElementById("clearFilters").addEventListener("click", function () {
    document.getElementById("providerSearch").value = "";
    document.getElementById("categoryFilter").value = "";
    document.getElementById("areaFilter").value = "";
    visibleCount = PROVIDERS_PER_PAGE;
    displayProviders(allProviders);
    setProviderMessage("available", allProviders.length);
  });

  // See more: show 9 more providers.
  document.getElementById("seeMoreButton").addEventListener("click", function () {
    visibleCount = visibleCount + PROVIDERS_PER_PAGE;
    displayProviders(shownProviders);
  });

  // Theme button (light <-> dark).
  document.getElementById("themeToggle").addEventListener("click", function () {
    setTheme(currentTheme === "dark" ? "light" : "dark");
  });

  // Language button (English <-> Urdu).
  document.getElementById("langToggle").addEventListener("click", function () {
    setLanguage(currentLang === "en" ? "ur" : "en");
  });

  document.querySelectorAll(".category-card").forEach(function (button) {
    button.addEventListener("click", function () {
      document.getElementById("categoryFilter").value = button.dataset.category;
      filterProviders();
      document.getElementById("providers").scrollIntoView();
    });
  });

  document.getElementById("providerList").addEventListener("click", function (event) {
    var button = event.target.closest("button[data-action]");
    if (!button) return;
    var provider = findProvider(button.dataset.id);
    if (!provider) return;

    if (button.dataset.action === "details") {
      openProviderProfile(provider);
    } else if (button.dataset.action === "book") {
      chooseProvider(provider);
    }
  });

  document.getElementById("modalBookButton").addEventListener("click", function () {
    if (selectedProfileProvider) {
      chooseProvider(selectedProfileProvider);
      providerModal.hide();
    }
  });

  document.getElementById("bookingForm").addEventListener("submit", saveBooking);

  // Filter My Bookings by status.
  var statusFilter = document.getElementById("bookingStatusFilter");
  if (statusFilter) {
    statusFilter.addEventListener("change", showBookings);
  }

  // Status buttons (Confirm / Complete / Cancel) inside My Bookings.
  document.getElementById("myBookingsList").addEventListener("click", function (event) {
    var button = event.target.closest("button[data-status]");
    if (!button) return;
    changeBookingStatus(button.dataset.id, button.dataset.status);
  });

  // Remove a field error as soon as the user starts fixing that field.
  ["customerName", "customerPhone", "bookingProvider", "bookingArea", "bookingDate", "bookingTime"].forEach(function (id) {
    var field = document.getElementById(id);
    field.addEventListener("input", function () { clearFieldError(id); });
    field.addEventListener("change", function () { clearFieldError(id); });
  });
}

// Create area dropdown options from actual provider records.
function fillAreaOptions() {
  var areaSelect = document.getElementById("areaFilter");
  var areas = [];

  allProviders.forEach(function (provider) {
    if (provider.areas_served) {
      provider.areas_served.split(";").forEach(function (area) {
        area = area.trim();
        if (area && !areas.includes(area)) areas.push(area);
      });
    }
  });

  areas.sort();
  areas.forEach(function (area) {
    var option = document.createElement("option");
    option.value = area;
    option.textContent = area;
    areaSelect.appendChild(option);
  });
}

// Create provider choices for the booking form.
function fillBookingProviderOptions() {
  var select = document.getElementById("bookingProvider");
  allProviders.forEach(function (provider) {
    var option = document.createElement("option");
    option.value = provider.provider_id;
    option.textContent = provider.provider_name + " - " + provider.service_name;
    select.appendChild(option);
  });
}

// Display provider cards on the page.
function displayProviders(providers) {
  shownProviders = providers;
  var list = document.getElementById("providerList");
  list.innerHTML = "";

  if (providers.length === 0) {
    list.innerHTML = '<div class="col-12"><div class="empty-state">' + t("providers_none") + '</div></div>';
    updateSeeMore();
    return;
  }

  // Show only the first "visibleCount" providers (see more button shows the rest).
  providers.slice(0, visibleCount).forEach(function (provider) {
    var column = document.createElement("div");
    column.className = "col-md-6 col-xl-4";

    var verifiedText = provider.verified
      ? '<span class="verified">' + t("verified") + '</span>'
      : "";

    var card = document.createElement("div");
    card.className = "provider-card";
    card.innerHTML =
      '<div class="card-body">' +
        '<div class="d-flex justify-content-between align-items-start gap-2">' +
          '<div><h3>' + escapeHTML(provider.provider_name) + '</h3>' +
          '<div class="provider-service">' + escapeHTML(provider.service_name) + '</div></div>' +
          verifiedText +
        '</div>' +
        '<div class="provider-meta">' +
          '<div><span class="rating"><bdi>★ ' + Number(provider.rating_avg).toFixed(2) + '</bdi></span> ' + t("rating_word") + '</div>' +
          '<div class="mt-2">' + t("areas") + ' ' + escapeHTML(provider.areas_served.replaceAll(";", ", ")) + '</div>' +
          '<div class="price mt-2"><bdi>PKR ' + formatPrice(provider.min_price_pkr) + ' – ' + formatPrice(provider.max_price_pkr) + '</bdi></div>' +
        '</div>' +
        '<div class="card-actions">' +
          '<button class="btn btn-outline-sahulat" type="button" data-action="details" data-id="' + escapeHTML(provider.provider_id) + '">' + t("view_details") + '</button>' +
          '<button class="btn btn-primary-sahulat" type="button" data-action="book" data-id="' + escapeHTML(provider.provider_id) + '">' + t("book_now") + '</button>' +
        '</div>' +
      '</div>';

    column.appendChild(card);
    list.appendChild(column);
  });

  updateSeeMore();
}

// Show or hide the "See more" button and the "Showing x of y" text.
function updateSeeMore() {
  var box = document.getElementById("seeMoreBox");
  var total = shownProviders.length;
  var shown = Math.min(visibleCount, total);

  if (total > visibleCount) {
    document.getElementById("seeMoreInfo").textContent =
      t("showing_count").replace("{shown}", shown).replace("{total}", total);
    box.classList.remove("d-none");
  } else {
    box.classList.add("d-none");
  }
}

// Apply search, category and area filters together.
function filterProviders() {
  var searchText = document.getElementById("providerSearch").value.toLowerCase().trim();
  var category = document.getElementById("categoryFilter").value;
  var area = document.getElementById("areaFilter").value;

  var filtered = allProviders.filter(function (provider) {
    var matchesSearch =
      provider.provider_name.toLowerCase().includes(searchText) ||
      provider.service_name.toLowerCase().includes(searchText) ||
      provider.category.toLowerCase().includes(searchText);

    var matchesCategory = category === "" || provider.category === category;
    var matchesArea = area === "" || provider.areas_served.split(";").includes(area);

    return matchesSearch && matchesCategory && matchesArea;
  });

  visibleCount = PROVIDERS_PER_PAGE;
  displayProviders(filtered);
  setProviderMessage("found", filtered.length);
}

// Find one provider by its unique ID.
function findProvider(providerId) {
  return allProviders.find(function (provider) {
    return provider.provider_id === providerId;
  });
}

// Open the Bootstrap profile modal.
function openProviderProfile(provider) {
  selectedProfileProvider = provider;
  document.getElementById("providerModalTitle").textContent = provider.provider_name;
  var body = document.getElementById("providerModalBody");
  body.innerHTML =
    '<p class="provider-service">' + escapeHTML(provider.service_name) + '</p>' +
    '<p><strong>' + t("modal_category") + '</strong> ' + escapeHTML(provider.category) + '</p>' +
    '<p><strong>' + t("modal_experience") + '</strong> ' + provider.years_experience + ' ' + t("modal_years") + '</p>' +
    '<p><strong>' + t("modal_rating") + '</strong> <bdi>★ ' + Number(provider.rating_avg).toFixed(2) + '</bdi></p>' +
    '<p><strong>' + t("modal_price") + '</strong> <bdi>PKR ' + formatPrice(provider.min_price_pkr) + ' – ' + formatPrice(provider.max_price_pkr) + '</bdi></p>' +
    '<p><strong>' + t("modal_areas") + '</strong> ' + escapeHTML(provider.areas_served.replaceAll(";", ", ")) + '</p>' +
    '<p><strong>' + t("modal_verified") + '</strong> ' + (provider.verified ? t("yes") : t("no")) + '</p>';
  providerModal.show();
}

// Select provider and move user to the booking form.
function chooseProvider(provider) {
  document.getElementById("selectedProviderId").value = provider.provider_id;
  document.getElementById("bookingProvider").value = provider.provider_id;
  selectedBookingProvider = provider;
  updateSelectedNotice();
  document.getElementById("booking").scrollIntoView();
}

// Set the earliest allowed booking date to today.
function setMinimumBookingDate() {
  var today = new Date();
  var year = today.getFullYear();
  var month = String(today.getMonth() + 1).padStart(2, "0");
  var day = String(today.getDate()).padStart(2, "0");
  document.getElementById("bookingDate").min = year + "-" + month + "-" + day;
}

// Show a field error below the relevant input.
function showFieldError(fieldId, message) {
  document.getElementById(fieldId).classList.add("field-invalid");
  document.getElementById(fieldId + "Error").textContent = message;
}

// Clear the error of one field only.
function clearFieldError(fieldId) {
  document.getElementById(fieldId).classList.remove("field-invalid");
  document.getElementById(fieldId + "Error").textContent = "";
}

// Clear all booking form errors.
function clearFormErrors() {
  ["customerName", "customerPhone", "bookingProvider", "bookingArea", "bookingDate", "bookingTime"].forEach(function (id) {
    document.getElementById(id).classList.remove("field-invalid");
    document.getElementById(id + "Error").textContent = "";
  });
}

// Validate the form and save the booking in localStorage.
function saveBooking(event) {
  event.preventDefault();
  clearFormErrors();
  document.getElementById("bookingFeedback").textContent = "";

  var name = document.getElementById("customerName").value.trim();
  var phone = document.getElementById("customerPhone").value.trim();
  var providerId = document.getElementById("bookingProvider").value;
  var area = document.getElementById("bookingArea").value.trim();
  var date = document.getElementById("bookingDate").value;
  var time = document.getElementById("bookingTime").value;
  var notes = document.getElementById("bookingNotes").value.trim();
  var valid = true;

  if (name.length < 2) {
    showFieldError("customerName", t("err_name"));
    valid = false;
  }

  var phonePattern = /^(03\d{9}|\+923\d{9})$/;
  if (phone !== "" && !phonePattern.test(phone)) {
    showFieldError("customerPhone", t("err_phone"));
    valid = false;
  }

  if (!providerId) {
    showFieldError("bookingProvider", t("err_provider"));
    valid = false;
  }
  if (!area) {
    showFieldError("bookingArea", t("err_area"));
    valid = false;
  }
  if (!date || date < new Date().toISOString().split("T")[0]) {
    showFieldError("bookingDate", t("err_date"));
    valid = false;
  }
  if (!time) {
    showFieldError("bookingTime", t("err_time"));
    valid = false;
  }

  if (!valid) return;

  var provider = findProvider(providerId);
  var booking = {
    id: Date.now(),
    customerName: name,
    phone: phone,
    providerId: provider.provider_id,
    providerName: provider.provider_name,
    serviceName: provider.service_name,
    area: area,
    date: date,
    time: time,
    notes: notes,
    status: "Pending"
  };

  var bookings = getBookings();
  bookings.push(booking);

  try {
    localStorage.setItem("sahulatBookings", JSON.stringify(bookings));
  } catch (error) {
    console.error(error);
    document.getElementById("bookingFeedback").textContent = t("save_fail");
    document.getElementById("bookingFeedback").className = "ms-3 text-danger fw-semibold";
    return;
  }

  try {
    document.getElementById("bookingFeedback").textContent = t("save_ok");
    document.getElementById("bookingFeedback").className = "ms-3 text-success fw-semibold";
    document.getElementById("bookingForm").reset();
    document.getElementById("selectedProviderId").value = "";
    selectedBookingProvider = null;
    updateSelectedNotice();
    setMinimumBookingDate();
    showBookings();
  } catch (error) {
    console.error(error);
  }
}

// Read saved bookings safely.
function getBookings() {
  try {
    var saved = localStorage.getItem("sahulatBookings");
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    console.error("Could not read saved bookings.", error);
    return [];
  }
}

// Save the bookings array in localStorage.
function saveBookings(bookings) {
  try {
    localStorage.setItem("sahulatBookings", JSON.stringify(bookings));
  } catch (error) {
    console.error("Could not save bookings.", error);
  }
}

// Change the status of one booking (Pending -> Confirmed -> Completed, or Cancelled).
function changeBookingStatus(bookingId, newStatus) {
  var bookings = getBookings();
  bookings.forEach(function (booking) {
    if (String(booking.id) === String(bookingId)) {
      booking.status = newStatus;
    }
  });
  saveBookings(bookings);
  showBookings();
}

// Create the action buttons for a booking, depending on its current status.
function getBookingButtons(booking) {
  var id = escapeHTML(booking.id);
  if (booking.status === "Pending") {
    return '<button class="btn btn-sm btn-blue" type="button" data-id="' + id + '" data-status="Confirmed">' + t("btn_confirm") + '</button>' +
           '<button class="btn btn-sm btn-outline-danger" type="button" data-id="' + id + '" data-status="Cancelled">' + t("btn_cancel") + '</button>';
  }
  if (booking.status === "Confirmed") {
    return '<button class="btn btn-sm btn-primary-sahulat" type="button" data-id="' + id + '" data-status="Completed">' + t("btn_complete") + '</button>' +
           '<button class="btn btn-sm btn-outline-danger" type="button" data-id="' + id + '" data-status="Cancelled">' + t("btn_cancel") + '</button>';
  }
  return ""; // Completed and Cancelled bookings have no buttons.
}

// Display saved bookings on the page (uses the status filter).
function showBookings() {
  var list = document.getElementById("myBookingsList");
  var allBookings = getBookings();
  var filterElement = document.getElementById("bookingStatusFilter");
  var statusFilter = filterElement ? filterElement.value : "";
  list.innerHTML = "";
  document.getElementById("bookingCount").textContent = allBookings.length;

  var bookings = allBookings.filter(function (booking) {
    return statusFilter === "" || booking.status === statusFilter;
  });

  if (allBookings.length === 0) {
    list.innerHTML = '<div class="col-12"><div class="empty-state">' + t("mb_empty") + '</div></div>';
    return;
  }

  if (bookings.length === 0) {
    list.innerHTML = '<div class="col-12"><div class="empty-state">' + escapeHTML(t("mb_empty_filter").replace("{status}", t("status_" + statusFilter).toLowerCase())) + '</div></div>';
    return;
  }

  bookings.forEach(function (booking) {
    var column = document.createElement("div");
    column.className = "col-md-6 col-lg-4";
    var card = document.createElement("div");
    card.className = "booking-card";

    var buttons = getBookingButtons(booking);
    var buttonsHTML = buttons ? '<div class="booking-actions">' + buttons + '</div>' : "";

    card.innerHTML =
      '<div class="d-flex justify-content-between gap-2"><h3>' + escapeHTML(booking.providerName) + '</h3><span class="status-chip ' + escapeHTML(String(booking.status).toLowerCase()) + '">' + escapeHTML(t("status_" + booking.status)) + '</span></div>' +
      '<p class="booking-detail"><strong>' + t("mb_service") + '</strong> ' + escapeHTML(booking.serviceName) + '</p>' +
      '<p class="booking-detail"><strong>' + t("mb_customer") + '</strong> ' + escapeHTML(booking.customerName) + '</p>' +
      '<p class="booking-detail"><strong>' + t("mb_date") + '</strong> <bdi>' + escapeHTML(booking.date) + '</bdi></p>' +
      '<p class="booking-detail"><strong>' + t("mb_time") + '</strong> <bdi>' + escapeHTML(booking.time) + '</bdi></p>' +
      '<p class="booking-detail"><strong>' + t("mb_area") + '</strong> ' + escapeHTML(booking.area) + '</p>' +
      buttonsHTML;
    column.appendChild(card);
    list.appendChild(column);
  });
}

// Format prices with commas.
function formatPrice(price) {
  return Number(price).toLocaleString("en-PK");
}

// Escape text before placing data into HTML.
function escapeHTML(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
    var replacements = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };
    return replacements[character];
  });
}
