(function () {
  "use strict";

  const storageKey = "dkDentalAdminData";
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem(storageKey) || "{}");
  } catch (_) {
    data = {};
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character]));
  }

  const settings = data.settings || {};
  const content = data.content || {};

  if (settings.phone) {
    document.querySelectorAll('a[href^="tel:"]').forEach(link => {
      link.href = "tel:" + settings.phone.replace(/[^+\d]/g, "");
      if (link.closest(".consultation-phone") || link.closest("footer") || link.closest(".contact-lines")) {
        link.textContent = settings.phone;
      }
    });
    document.querySelectorAll(".contact-line").forEach(line => {
      if (line.textContent.includes("+91") || /\+\d/.test(line.textContent)) {
        line.innerHTML = line.innerHTML.replace(/\+91[^<]+/, settings.phone);
      }
    });
  }

  if (settings.email) {
    document.querySelectorAll('a[href^="mailto:"]').forEach(link => {
      link.href = "mailto:" + settings.email;
      link.textContent = settings.email;
    });
  }

  if (settings.address) {
    document.querySelectorAll("footer li").forEach(item => {
      if (/Pallavaram|Velachery|Chennai/i.test(item.textContent)) {
        item.textContent = settings.address;
      }
    });
  }

  if (content.heroHeading) {
    const activeHeading = document.querySelector(".hero-slide.is-active h1");
    if (activeHeading) activeHeading.innerHTML = escapeHtml(content.heroHeading).replace(/\s+/g, "<br>");
  }
  if (content.heroSubheading) {
    const activeEyebrow = document.querySelector(".hero-slide.is-active .eyebrow");
    if (activeEyebrow) activeEyebrow.textContent = content.heroSubheading;
  }
  if (content.heroDescription) {
    const activeCopy = document.querySelector(".hero-slide.is-active .hero-copy > p");
    if (activeCopy) activeCopy.textContent = content.heroDescription;
  }
  if (content.ctaText) {
    document.querySelectorAll(".hero-slide.is-active .button").forEach(link => {
      link.textContent = content.ctaText;
      if (content.ctaLink) link.href = content.ctaLink;
    });
  }
  if (content.aboutHeading) {
    const aboutHeading = document.getElementById("aboutDoctorName");
    if (aboutHeading) aboutHeading.textContent = content.aboutHeading;
  }
  if (content.clinicIntroduction) {
    const aboutBio = document.getElementById("aboutDoctorBio");
    if (aboutBio) aboutBio.textContent = content.clinicIntroduction;
  }
  if (content.seoTitle) {
    document.title = content.seoTitle;
  }

  const visibleTreatments = Array.isArray(data.treatments)
    ? data.treatments.filter(treatment => treatment.visible !== "No")
    : [];

  const treatmentCatalog = document.querySelector(".service-catalog-grid");
  if (treatmentCatalog && visibleTreatments.length) {
    treatmentCatalog.innerHTML = visibleTreatments.map(treatment => `
      <article class="service-tile">
        <div class="service-art"><svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 9c-7 0-8 8-5 17l5 22c1 4 4 4 5 0l3-12c1-3 7-3 8 0l3 12c1 4 4 4 5 0l5-22c3-9 2-17-5-17-4 0-5 3-10 3s-6-3-14-3z"/><path d="M32 18v17m0 0-5 11m5-11 5 11"/></svg></div>
        <div class="service-tile-copy">
          <h3>${escapeHtml(treatment.name)}</h3>
          <p>${escapeHtml(treatment.short || treatment.description || "")}</p>
          <a class="service-tile-link" href="index.html#appointment">Ask about this treatment →</a>
        </div>
      </article>
    `).join("");
  }

  const homepageServices = document.querySelector(".service-grid");
  if (homepageServices && visibleTreatments.length) {
    homepageServices.innerHTML = visibleTreatments.slice(0, 6).map(treatment => `
      <article class="service-card">
        <div class="service-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 3c1.6 0 2.5.7 5 .7S15 3 17 3c3 0 4.5 2.4 4.5 5.2 0 2.8-1.3 4.8-2.3 6.7-.9 1.7-1.1 5.1-3 5.1-1.4 0-1.5-2.8-1.9-4.4-.3-1.3-.8-2.1-1.3-2.1s-1 .8-1.3 2.1c-.4 1.6-.5 4.4-1.9 4.4-1.9 0-2.1-3.4-3-5.1C5.8 13 4.5 11 4.5 8.2 4.5 5.4 6 3 7 3z"/></svg></div>
        <h3>${escapeHtml(treatment.name)}</h3>
        <p>${escapeHtml(treatment.short || treatment.description || "")}</p>
        <a class="service-link" href="services.html#all-services">Explore treatment →</a>
      </article>
    `).join("");
  }

  const appointmentTreatment = document.querySelector("#appointmentForm select[name='treatment']");
  if (appointmentTreatment && visibleTreatments.length) {
    const current = appointmentTreatment.value;
    appointmentTreatment.innerHTML = '<option value="" selected disabled>Select a treatment</option>' +
      visibleTreatments.map(treatment => `<option>${escapeHtml(treatment.name)}</option>`).join("") +
      '<option>General Check-up</option>';
    if (current) appointmentTreatment.value = current;
  }

  const testimonialGrid = document.querySelector(".testimonial-grid");
  const testimonials = Array.isArray(data.testimonials)
    ? data.testimonials.filter(item => item.status === "Approved" && item.published === "Published")
    : [];
  if (testimonialGrid && testimonials.length) {
    testimonialGrid.innerHTML = testimonials.map(item => `
      <article class="testimonial">
        <div class="quote">“</div>
        <p>${escapeHtml(item.review)}</p>
        <div class="person">
          ${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width:44px;height:44px;border-radius:50%;object-fit:cover">` : `<div class="avatar">${escapeHtml((item.name || "P").charAt(0).toUpperCase())}</div>`}
          <div><strong>${escapeHtml(item.name)}</strong><span>${item.rating ? item.rating + "★ Patient Review" : "Patient Review"}</span></div>
        </div>
      </article>
    `).join("");
  }
})();
