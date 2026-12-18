(function () {
  "use strict";

  const DB_KEY = "dkDentalAdminData";
  const SESSION_KEY = "dkDentalAdminSession";
  const nav = [
    ["dashboard", "⌂", "Dashboard"],
    ["appointments", "▦", "Appointments"],
    ["patients", "♙", "Patients"],
    ["doctors", "✚", "Doctors"],
    ["treatments", "◇", "Treatments"],
    ["gallery", "▧", "Gallery"],
    ["testimonials", "★", "Testimonials"],
    ["content", "▤", "Website Content"],
    ["enquiries", "✉", "Enquiries"],
    ["offers", "♢", "Offers"],
    ["notifications", "!", "Notifications"],
    ["reports", "▥", "Reports"],
    ["settings", "⚙", "Clinic Settings"],
    ["profile", "◯", "Admin Profile"]
  ];

  const seed = {
    appointments: [],
    patients: [],
    doctors: [],
    treatments: [
      ["Dental Implant", "Restorative", "Replace a missing tooth with a custom restoration supported by an implant."],
      ["Root Canal Treatment", "Endodontic", "Treat infection inside a tooth and help preserve your natural tooth."],
      ["Maxillofacial Surgery", "Surgical", "Specialist assessment and treatment for conditions of the jaw and face."],
      ["Tooth-Coloured Fillings", "Restorative", "Repair cavities with a restoration designed to blend with your tooth."],
      ["Full Mouth Rehabilitation", "Restorative", "Coordinate restorative care to support comfortable function and oral health."],
      ["Crowns & Bridges", "Restorative", "Restore a damaged tooth or replace missing teeth with a custom fit."],
      ["Wisdom Tooth Removal", "Surgical", "Assessment and removal when a wisdom tooth is causing problems."],
      ["Kids Dentistry", "Family Care", "Gentle preventive and restorative care for growing smiles."],
      ["Orthodontic Treatments", "Orthodontic", "Personalized options to improve tooth alignment and bite."],
      ["Dentures", "Restorative", "Removable options to replace several or all missing teeth."],
      ["Cosmetic Dentistry", "Cosmetic", "Discuss smile-enhancing options suited to your needs and preferences."],
      ["Sleep Dentistry", "Comfort Care", "Talk with our team about support for a calmer dental visit."],
      ["Invisible Braces", "Orthodontic", "Clear aligners that guide tooth movement with a discreet look."],
      ["Laser Gum Therapy", "Periodontal", "Explore gum-care options based on a professional assessment."],
      ["Smile Designing", "Cosmetic", "Plan a smile treatment approach with your dental professional."],
      ["In-house Dental Lab", "Restorative", "Custom dental restorations planned for fit and function."]
    ].map((item, i) => ({ id: i + 1, name: item[0], category: item[1], short: item[2], description: item[2], benefits: "Improved comfort and oral health", duration: "Varies by case", price: "", image: "", visible: "Yes", status: "Active" })),
    gallery: [],
    testimonials: [],
    enquiries: [],
    offers: [],
    notifications: [],
    content: {
      heroHeading: "Expert Dentists",
      heroSubheading: "Care you can smile about",
      heroDescription: "Experienced professionals. Care built around your smile.",
      heroImage: "",
      ctaText: "Book an Appointment",
      ctaLink: "contact.html#appointment",
      aboutHeading: "Modern care, thoughtful service",
      clinicIntroduction: "At DK Dental, we combine clinical expertise with a genuinely caring approach.",
      mission: "",
      vision: "",
      whyHeading: "Why Choose DK Dental",
      address: "Pallavaram, Chennai",
      phone: "+91 00000 00000",
      email: "care@dkdental.in",
      hours: "Monday - Saturday, 9 AM - 7 PM",
      mapUrl: "https://maps.google.com/maps?q=Pallavaram%2C%20Chennai%2C%20Tamil%20Nadu&z=14&output=embed",
      instagram: "",
      facebook: "",
      youtube: "",
      seoTitle: "DK Dental",
      seoDescription: "Advanced dental care in Pallavaram, Chennai."
    },
    settings: {
      clinicName: "DK Dental",
      address: "Pallavaram, Chennai",
      phone: "+91 00000 00000",
      email: "care@dkdental.in",
      whatsapp: "+91 00000 00000",
      workingDays: "Monday - Saturday",
      workingHours: "9 AM - 7 PM",
      mapUrl: "https://maps.google.com/maps?q=Pallavaram%2C%20Chennai%2C%20Tamil%20Nadu&z=14&output=embed",
      instagram: "",
      facebook: "",
      youtube: "",
      seoTitle: "DK Dental",
      seoDescription: "Advanced dental care in Pallavaram, Chennai."
    },
    profile: { name: "Admin", email: "dk-dental", role: "Administrator", image: "", loginHistory: ["Current session"] }
  };

  function loadDb() {
    try {
      const saved = JSON.parse(localStorage.getItem(DB_KEY));
      if (saved) {
        if (saved.treatmentCatalogVersion !== 2) {
          saved.treatments = JSON.parse(JSON.stringify(seed.treatments));
          saved.treatmentCatalogVersion = 2;
          localStorage.setItem(DB_KEY, JSON.stringify(saved));
        }
        return Object.assign({}, seed, saved);
      }
    } catch (_) {}
    localStorage.setItem(DB_KEY, JSON.stringify(seed));
    return JSON.parse(JSON.stringify(seed));
  }
  let db = loadDb();
  let currentPage = "dashboard";

  function saveDb() {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }
  function uid(prefix) {
    return prefix + "-" + Date.now().toString(36).toUpperCase();
  }
  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function statusClass(value) {
    return String(value || "").toLowerCase().replace(/[^a-z]/g, "");
  }
  function formatTime(value) {
    const text = String(value || "").trim();
    if (!text || /AM|PM/i.test(text)) return text;
    const match = text.match(/^(\d{1,2}):(\d{2})$/);
    if (!match) return text;
    let hour = Number(match[1]);
    const suffix = hour >= 12 ? "PM" : "AM";
    hour = hour % 12 || 12;
    return String(hour).padStart(2, "0") + ":" + match[2] + " " + suffix;
  }
  function toast(message) {
    const el = document.getElementById("toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove("show"), 3000);
  }
  function pluralCount(collection) {
    return Array.isArray(collection) ? collection.length : 0;
  }

  function buildNav() {
    document.getElementById("sideNav").innerHTML = nav.map(item =>
      `<button class="nav-item${item[0] === currentPage ? " active" : ""}" data-page="${item[0]}"><span class="nav-icon">${item[1]}</span><span>${item[2]}</span></button>`
    ).join("");
  }

  function pageHead(title, description, action) {
    return `<div class="page-head"><div><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${action || ""}</div>`;
  }

  function dashboard() {
    const pending = db.appointments.filter(a => a.status === "Pending").length;
    const confirmed = db.appointments.filter(a => a.status === "Confirmed").length;
    const cards = [
      ["Appointments", db.appointments.length, "▦", "This month"],
      ["Today", db.appointments.filter(a => a.date === new Date().toISOString().slice(0, 10)).length, "◷", "Scheduled today"],
      ["Pending", pending, "!", "Needs confirmation"],
      ["Confirmed", confirmed, "✓", "Ready for visits"],
      ["Patients", db.patients.length, "♙", "Registered"],
      ["Treatments", db.treatments.filter(t => t.visible === "Yes").length, "◇", "Published"],
      ["Enquiries", db.enquiries.filter(e => e.status === "New").length, "✉", "New enquiries"],
      ["Revenue", "—", "$", "Billing configured later"]
    ];
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const values = months.map((_, i) => db.appointments.filter(a => a.date && Number(a.date.slice(5, 7)) === i + 1).length);
    const max = Math.max(1, ...values);
    const recent = db.appointments.slice(-5).reverse();
    return `${pageHead("Dashboard", "Clinic overview and recent activity")}
      <div class="stat-grid">${cards.slice(0, 8).map(c => `<article class="stat-card"><div class="stat-card-top"><small>${c[0]}</small><span class="stat-icon">${c[2]}</span></div><strong>${c[1]}</strong><em>${c[3]}</em></article>`).join("")}</div>
      <div class="dashboard-grid">
        <section class="panel"><div class="panel-head"><h2>Monthly appointments</h2><span class="status">${new Date().getFullYear()}</span></div><div class="chart"><div class="bars">${values.map(v => `<div class="bar-wrap"><div class="bar" style="height:${Math.max(6, v / max * 100)}%" title="${v} appointment(s)"></div></div>`).join("")}</div><div class="chart-labels">${months.map(m => `<span>${m}</span>`).join("")}</div></div></section>
        <section class="panel"><div class="panel-head"><h2>Upcoming appointments</h2></div><div class="schedule-list">${recent.length ? recent.map(a => `<div class="schedule-item"><div class="schedule-date">${esc((a.date || "--").slice(8, 10))}<br>${esc((a.date || "").slice(5, 7))}</div><div><strong>${esc(a.patient || "Patient")}</strong><span>${esc(a.treatment || "General check-up")} · ${esc(formatTime(a.time) || "Time pending")}</span></div><span class="status ${statusClass(a.status)}">${esc(a.status || "Pending")}</span></div>`).join("") : `<div class="empty">No appointments yet</div>`}</div></section>
      </div>
      <div class="dashboard-grid">
        <section class="panel"><div class="panel-head"><h2>Recent appointments</h2><button class="secondary-btn" data-jump="appointments">View all</button></div>${table("appointments", recent.slice(0, 5), ["patient","treatment","date","status"], false)}</section>
        <section class="panel"><div class="panel-head"><h2>Recent enquiries</h2><button class="secondary-btn" data-jump="enquiries">View all</button></div>${table("enquiries", db.enquiries.slice(-5).reverse(), ["name","subject","status"], false)}</section>
      </div>`;
  }

  function table(page, rows, fields, actions) {
    if (!rows.length) return `<div class="empty">No records found</div>`;
    return `<div class="table-wrap"><table><thead><tr>${fields.map(f => `<th>${esc(f === "patient" ? "Patient" : f.charAt(0).toUpperCase() + f.slice(1))}</th>`).join("")}${actions ? "<th>Actions</th>" : ""}</tr></thead><tbody>${rows.map(row => `<tr>${fields.map(f => {
      const value = row[f] == null ? "—" : (f === "time" ? formatTime(row[f]) : row[f]);
      const label = f === "patient" ? "Patient" : f.charAt(0).toUpperCase() + f.slice(1);
      return f === "status" ? `<td data-label="${esc(label)}"><span class="status ${statusClass(value)}">${esc(value)}</span></td>` : `<td data-label="${esc(label)}">${esc(value)}</td>`;
    }).join("")}${actions ? `<td data-label="Actions"><div class="row-actions"><button class="icon-action" title="Edit" data-edit="${row.id}" data-page="${page}">✎</button><button class="icon-action danger" title="Delete" data-delete="${row.id}" data-page="${page}">⌫</button></div></td>` : ""}</tr>`).join("")}</tbody></table></div>`;
  }

  const configs = {
    appointments: {
      title: "Appointments", description: "Manage appointment bookings and patient details.",
      fields: [
        ["patient","Patient Name","text"],["phone","Phone Number","tel"],["treatment","Treatment","text"],
        ["date","Appointment Date","date"],["time","Appointment Time","select",["09:00 AM","09:30 AM","10:00 AM","10:30 AM","11:00 AM","11:30 AM","12:00 PM","12:30 PM","01:00 PM","01:30 PM","02:00 PM","02:30 PM","03:00 PM","03:30 PM","04:00 PM","04:30 PM","05:00 PM","05:30 PM","06:00 PM","06:30 PM","07:00 PM"]],["message","Additional Message","textarea"]
      ], fieldsTable:["id","patient","phone","treatment","date","time"]
    },
    patients: {
      title: "Patients", description: "Patient profiles and visit records.",
      fields:[["name","Patient Name","text"],["age","Age","number"],["gender","Gender","select",["Female","Male","Other"]],["phone","Phone Number","tel"],["email","Email","email"],["address","Address","textarea"],["notes","Patient Notes","textarea"]],
      fieldsTable:["id","name","age","phone","email","address"]
    },
    doctors: {
      title: "Doctors", description: "Doctor profiles, availability and status.",
      fields:[["name","Doctor Name","text"],["image","Profile Image URL","text"],["qualification","Qualification","text"],["specialization","Specialization","text"],["experience","Experience","text"],["bio","Professional Bio","textarea"],["days","Available Days","text"],["timings","Available Timings","text"],["phone","Contact Information","text"],["status","Profile Status","select",["Active","Inactive"]]],
      fieldsTable:["name","qualification","specialization","experience","days","status"]
    },
    treatments: {
      title: "Treatments", description: "Manage treatments displayed on the public website.",
      fields:[["name","Treatment Name","text"],["image","Treatment Image URL","text"],["category","Treatment Category","text"],["short","Short Description","textarea"],["description","Detailed Description","textarea"],["benefits","Treatment Benefits","textarea"],["duration","Treatment Duration","text"],["price","Pricing","text"],["visible","Display on Website","select",["Yes","No"]],["status","Status","select",["Active","Inactive"]]],
      fieldsTable:["name","category","duration","price","visible","status"]
    },
    gallery: {
      title: "Gallery", description: "Clinic photos and before-and-after images.",
      fields:[["title","Image Title","text"],["image","Image URL","text"],["description","Image Description","textarea"],["category","Image Category","text"],["beforeAfter","Before / After","select",["No","Before","After","Before & After"]],["visibility","Gallery Visibility","select",["Visible","Hidden"]]],
      fieldsTable:["title","category","beforeAfter","visibility"]
    },
    testimonials: {
      title: "Testimonials & Reviews", description: "Patient feedback and publication control.",
      fields:[["name","Patient Name","text"],["image","Patient Image URL","text"],["review","Review","textarea"],["rating","Rating","select",["5","4","3","2","1"]],["date","Review Date","date"],["status","Approval Status","select",["Pending","Approved","Rejected"]],["published","Publish / Unpublish","select",["Published","Unpublished"]]],
      fieldsTable:["name","rating","date","status","published"]
    },
    enquiries: {
      title: "Enquiries", description: "Contact submissions and follow-up notes.",
      fields:[["name","Name","text"],["phone","Phone Number","tel"],["email","Email","email"],["subject","Subject","text"],["message","Message","textarea"],["date","Received Date","date"],["status","Enquiry Status","select",["New","Contacted","Resolved"]],["notes","Internal Notes","textarea"]],
      fieldsTable:["id","name","phone","subject","date","status"]
    },
    offers: {
      title: "Offers & Promotions", description: "Create and control clinic promotions.",
      fields:[["title","Offer Title","text"],["description","Offer Description","textarea"],["image","Offer Image URL","text"],["discount","Discount Details","text"],["start","Start Date","date"],["end","End Date","date"],["terms","Terms & Conditions","textarea"],["status","Status","select",["Active","Inactive"]]],
      fieldsTable:["title","discount","start","end","status"]
    },
    notifications: {
      title: "Notifications", description: "Admin alerts and notification history.",
      fields:[["title","Notification","text"],["message","Details","textarea"],["date","Date","date"],["type","Type","select",["Appointment","Patient","Enquiry","System"]],["status","Status","select",["Unread","Read"]]],
      fieldsTable:["title","type","date","status"]
    }
  };

  function collectionPage(page) {
    const c = configs[page];
    let rows = db[page] || [];
    const query = (document.getElementById("globalSearch")?.value || "").trim().toLowerCase().replace(/'/g,"");
    if (query) rows = rows.filter(row => Object.values(row).join(" ").toLowerCase().includes(query));
    const addText = "Add " + (page === "testimonials" ? "testimonial" : page === "enquiries" ? "enquiry" : page === "notifications" ? "notification" : page === "offers" ? "offer" : c.title.replace(/s$/, ""));
    return `${pageHead(c.title, c.description, `<button class="primary-btn" data-add="${page}">+ ${esc(addText)}</button>`)}
      <div class="toolbar"><div class="filters"><input id="localSearch" value="${esc(query)}" placeholder="Search ${esc(c.title.toLowerCase())}">${page === "appointments" ? "" : `<select id="statusFilter"><option value="">All statuses</option><option>Active</option><option>Pending</option><option>Confirmed</option><option>Completed</option><option>Cancelled</option><option>Published</option><option>Approved</option><option>New</option><option>Resolved</option></select>`}</div></div>
      ${table(page, rows, c.fieldsTable, true)}`;
  }

  function contentPage() {
    const c = db.content;
    return `${pageHead("Website Content", "Edit content that is used by the public website.")}
      <div class="settings-grid">
        <section class="panel settings-panel"><h2>Homepage</h2><div class="form-grid">
          ${settingField("heroHeading","Main Heading",c.heroHeading,"text")} ${settingField("heroSubheading","Subheading",c.heroSubheading,"text")}
          ${settingField("heroDescription","Description",c.heroDescription,"textarea","full")} ${settingField("heroImage","Hero Banner Image URL",c.heroImage,"text")}
          ${settingField("ctaText","CTA Button Text",c.ctaText,"text")} ${settingField("ctaLink","CTA Button Link",c.ctaLink,"text")}
        </div></section>
        <section class="panel settings-panel"><h2>About Us</h2><div class="form-grid">
          ${settingField("aboutHeading","About Heading",c.aboutHeading,"text")} ${settingField("clinicIntroduction","Clinic Introduction",c.clinicIntroduction,"textarea","full")}
          ${settingField("mission","Mission",c.mission,"textarea","full")} ${settingField("vision","Vision",c.vision,"textarea","full")}
        </div></section>
        <section class="panel settings-panel"><h2>Contact Information</h2><div class="form-grid">
          ${settingField("address","Clinic Address",c.address,"text")} ${settingField("phone","Phone Number",c.phone,"text")}
          ${settingField("email","Email",c.email,"email")} ${settingField("hours","Opening Hours",c.hours,"text")}
          ${settingField("mapUrl","Google Maps URL",c.mapUrl,"text","full")}
        </div></section>
        <section class="panel settings-panel"><h2>Footer & SEO</h2><div class="form-grid">
          ${settingField("instagram","Instagram",c.instagram,"text")} ${settingField("facebook","Facebook",c.facebook,"text")}
          ${settingField("youtube","YouTube",c.youtube,"text","full")} ${settingField("seoTitle","Website SEO Title",c.seoTitle,"text")}
          ${settingField("seoDescription","Meta Description",c.seoDescription,"textarea","full")}
        </div></section>
      </div><div class="save-bar"><button class="primary-btn" id="saveContent">Save website content</button></div>`;
  }

  function settingField(key, label, value, type, full) {
    const control = type === "textarea" ? `<textarea data-content-key="${key}">${esc(value)}</textarea>` : `<input data-content-key="${key}" type="${type}" value="${esc(value)}">`;
    return `<div class="field${full ? " " + full : ""}"><label>${esc(label)}</label>${control}</div>`;
  }

  function settingsPage() {
    const s = db.settings;
    return `${pageHead("Clinic Settings", "Clinic contact, location and website settings.")}
      <div class="settings-grid"><section class="panel settings-panel"><h2>Clinic Details</h2><div class="form-grid">
        ${settingField("clinicName","Clinic Name",s.clinicName,"text","full")}${settingField("address","Address",s.address,"text","full")}
        ${settingField("phone","Phone Number",s.phone,"text")}${settingField("email","Email Address",s.email,"email")}
        ${settingField("whatsapp","WhatsApp Number",s.whatsapp,"text")}${settingField("workingDays","Working Days",s.workingDays,"text")}
        ${settingField("workingHours","Working Hours",s.workingHours,"text","full")}
      </div></section><section class="panel settings-panel"><h2>Location & Social</h2><div class="form-grid">
        ${settingField("mapUrl","Google Maps URL",s.mapUrl,"text","full")}${settingField("instagram","Instagram",s.instagram,"text")}
        ${settingField("facebook","Facebook",s.facebook,"text")}${settingField("youtube","YouTube",s.youtube,"text","full")}
      </div></section><section class="panel settings-panel"><h2>SEO</h2><div class="form-grid">
        ${settingField("seoTitle","Website SEO Title",s.seoTitle,"text","full")}${settingField("seoDescription","Meta Description",s.seoDescription,"textarea","full")}
      </div></section></div><div class="save-bar"><button class="primary-btn" id="saveSettings">Save clinic settings</button></div>`;
  }

  function profilePage() {
    const p = db.profile;
    return `${pageHead("Admin Profile & Security", "Account details and login security.")}
      <div class="settings-grid"><section class="panel settings-panel"><h2>Profile</h2><div class="form-grid">
        ${settingField("name","Admin Name",p.name,"text","full")}${settingField("email","Email",p.email,"email","full")}
        ${settingField("role","User Role",p.role,"text","full")}
      </div><div class="save-bar"><button class="primary-btn" id="saveProfile">Save profile</button></div></section>
      <section class="panel settings-panel"><h2>Security</h2><div class="form-grid">
        ${settingField("currentPassword","Current Password","","password","full")}${settingField("newPassword","New Password","","password","full")}
      </div><div class="save-bar"><button class="primary-btn" id="changePassword">Change password</button></div></section>
      <section class="panel settings-panel"><h2>Login History</h2><div class="schedule-list">${p.loginHistory.map(h => `<div class="schedule-item"><div class="schedule-date">✓</div><div><strong>Admin login</strong><span>${esc(h)}</span></div></div>`).join("")}</div></section></div>`;
  }

  function reportsPage() {
    return `${pageHead("Reports & Analytics", "Appointment and patient performance.")}
      <div class="stat-grid">
        <article class="stat-card"><div class="stat-card-top"><small>Appointments</small><span class="stat-icon">▦</span></div><strong>${db.appointments.length}</strong><em>All time</em></article>
        <article class="stat-card"><div class="stat-card-top"><small>Patients</small><span class="stat-icon">♙</span></div><strong>${db.patients.length}</strong><em>Registered</em></article>
        <article class="stat-card"><div class="stat-card-top"><small>Popular Treatment</small><span class="stat-icon">◇</span></div><strong style="font-size:18px">${esc(db.treatments[0]?.name || "No data")}</strong><em>Most published</em></article>
        <article class="stat-card"><div class="stat-card-top"><small>Enquiries</small><span class="stat-icon">✉</span></div><strong>${db.enquiries.length}</strong><em>All time</em></article>
      </div>
      <div class="dashboard-grid"><section class="panel"><div class="panel-head"><h2>Appointment status</h2></div><div class="schedule-list">${["Pending","Confirmed","Completed","Cancelled"].map(s => `<div class="schedule-item"><div class="schedule-date">${db.appointments.filter(a => a.status === s).length}</div><div><strong>${s}</strong><span>${Math.round(db.appointments.length ? db.appointments.filter(a => a.status === s).length / db.appointments.length * 100 : 0)}% of appointments</span></div></div>`).join("")}</div></section><section class="panel"><div class="panel-head"><h2>Recent enquiry status</h2></div><div class="schedule-list">${["New","Contacted","Resolved"].map(s => `<div class="schedule-item"><div class="schedule-date">${db.enquiries.filter(e => e.status === s).length}</div><div><strong>${s}</strong><span>Enquiry records</span></div></div>`).join("")}</div></section></div>`;
  }

  function render() {
    buildNav();
    const main = document.getElementById("mainContent");
    if (currentPage === "dashboard") main.innerHTML = dashboard();
    else if (currentPage === "content") main.innerHTML = contentPage();
    else if (currentPage === "settings") main.innerHTML = settingsPage();
    else if (currentPage === "profile") main.innerHTML = profilePage();
    else if (currentPage === "reports") main.innerHTML = reportsPage();
    else if (configs[currentPage]) main.innerHTML = collectionPage(currentPage);
  }

  function openModal(page, id) {
    const config = configs[page];
    if (!config) return;
    const row = id ? db[page].find(item => String(item.id) === String(id)) : null;
    document.getElementById("modalTitle").textContent = (row ? "Edit " : "Add ") + config.title.replace(/s$/, "");
    document.getElementById("modalBody").innerHTML = `<div class="form-grid">${config.fields.map(field => {
      const key = field[0], label = field[1], type = field[2], options = field[3];
      let control;
      if (type === "textarea") control = `<textarea data-field="${key}" placeholder="${esc(label)}">${esc(row ? row[key] : "")}</textarea>`;
      else if (type === "select") control = `<select data-field="${key}">${options.map(option => `<option${row && row[key] === option ? " selected" : ""}>${esc(option)}</option>`).join("")}</select>`;
      else control = `<input data-field="${key}" type="${type}" value="${esc(row ? row[key] : "")}" placeholder="${esc(label)}">`;
      return `<div class="field${type === "textarea" ? " full" : ""}"><label>${esc(label)}</label>${control}</div>`;
    }).join("")}</div>`;
    document.getElementById("modalBackdrop").classList.add("open");
    document.getElementById("saveModal").dataset.page = page;
    document.getElementById("saveModal").dataset.id = row ? row.id : "";
  }

  function closeModal() {
    document.getElementById("modalBackdrop").classList.remove("open");
  }

  function deleteRow(page, id) {
    if (!confirm("Delete this record?")) return;
    db[page] = db[page].filter(row => String(row.id) !== String(id));
    saveDb();
    render();
    toast("Record deleted");
  }

  function exportCurrentModule() {
    let title = "DK-Dental";
    let rows = [];

    if (configs[currentPage] && Array.isArray(db[currentPage])) {
      title = configs[currentPage].title;
      rows = db[currentPage];
      if (currentPage === "appointments") {
        rows = rows.map(({ status, ...item }) => item);
      }
    } else if (currentPage === "dashboard") {
      title = "Dashboard";
      rows = db.appointments.map(item => ({
        id: item.id,
        patient: item.patient,
        phone: item.phone,
        treatment: item.treatment,
        date: item.date,
        time: formatTime(item.time),
        status: item.status
      }));
    } else if (currentPage === "content") {
      title = "Website-Content";
      rows = Object.entries(db.content).map(([field, value]) => ({ field, value }));
    } else if (currentPage === "settings") {
      title = "Clinic-Settings";
      rows = Object.entries(db.settings).map(([field, value]) => ({ field, value }));
    } else if (currentPage === "profile") {
      title = "Admin-Profile";
      rows = Object.entries(db.profile).map(([field, value]) => ({
        field,
        value: Array.isArray(value) ? value.join("; ") : value
      }));
    } else if (currentPage === "reports") {
      title = "Reports";
      rows = [
        { metric: "Appointments", value: db.appointments.length },
        { metric: "Patients", value: db.patients.length },
        { metric: "Treatments", value: db.treatments.length },
        { metric: "Enquiries", value: db.enquiries.length }
      ];
    }

    if (!rows.length) {
      toast("No data available to export");
      return;
    }

    const headers = Object.keys(rows[0]);
    const csvCell = value => {
      let text = String(value == null ? "" : value);
      if (/^[=+\-@]/.test(text)) text = "'" + text;
      return '"' + text.replace(/"/g, '""') + '"';
    };
    const csv = "\uFEFF" + [
      headers.map(csvCell).join(","),
      ...rows.map(row => headers.map(header => csvCell(row[header])).join(","))
    ].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = title.toLowerCase().replace(/\s+/g, "-") + "-" + new Date().toISOString().slice(0, 10) + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast("Excel export downloaded");
  }

  document.addEventListener("click", event => {
    const navItem = event.target.closest("[data-page]");
    if (navItem && navItem.classList.contains("nav-item")) {
      currentPage = navItem.dataset.page;
      document.getElementById("sidebar").classList.remove("open");
      render();
      return;
    }
    const jump = event.target.closest("[data-jump]");
    if (jump) { currentPage = jump.dataset.jump; render(); return; }
    const add = event.target.closest("[data-add]");
    if (add) { openModal(add.dataset.add, null); return; }
    const edit = event.target.closest("[data-edit]");
    if (edit) { openModal(edit.dataset.page, edit.dataset.edit); return; }
    const remove = event.target.closest("[data-delete]");
    if (remove) { deleteRow(remove.dataset.page, remove.dataset.delete); return; }
  });

  document.getElementById("menuBtn").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
  document.getElementById("closeModal").addEventListener("click", closeModal);
  document.getElementById("cancelModal").addEventListener("click", closeModal);
  document.getElementById("modalBackdrop").addEventListener("click", event => { if (event.target.id === "modalBackdrop") closeModal(); });
  document.getElementById("saveModal").addEventListener("click", () => {
    const button = document.getElementById("saveModal");
    const page = button.dataset.page;
    const id = button.dataset.id;
    const values = {};
    document.querySelectorAll("[data-field]").forEach(control => values[control.dataset.field] = control.value);
    if (!id) {
      values.id = uid(page);
      if (page === "appointments") values.status = values.status || "Pending";
      if (page === "enquiries") values.status = values.status || "New";
      if (page === "notifications") values.status = values.status || "Unread";
      db[page].push(values);
    } else {
      const index = db[page].findIndex(row => String(row.id) === String(id));
      if (index >= 0) db[page][index] = Object.assign({}, db[page][index], values);
    }
    saveDb();
    closeModal();
    render();
    toast(id ? "Changes saved" : "Record added");
  });

  document.addEventListener("input", event => {
    if (event.target.id === "localSearch") {
      document.getElementById("globalSearch").value = event.target.value;
      render();
    }
  });
  document.getElementById("globalSearch").addEventListener("input", () => render());
  document.addEventListener("change", event => {
    if (event.target.id === "statusFilter") {
      const filter = event.target.value.toLowerCase();
      const page = currentPage;
      if (!configs[page]) return;
      const rows = db[page].filter(row => !filter || String(row.status || row.visibility || row.published || "").toLowerCase().includes(filter));
      const main = document.getElementById("mainContent");
      const c = configs[page];
      main.innerHTML = `${pageHead(c.title,c.description,`<button class="primary-btn" data-add="${page}">+ Add ${esc(c.title.replace(/s$/,""))}</button>`)}<div class="toolbar"><div class="filters"><input id="localSearch" placeholder="Search ${esc(c.title.toLowerCase())}"><select id="statusFilter"><option value="">All statuses</option></select></div></div>${table(page, rows, c.fieldsTable, true)}`;
    }
  });

  document.addEventListener("click", event => {
    if (event.target.id === "saveContent") {
      document.querySelectorAll("[data-content-key]").forEach(control => db.content[control.dataset.contentKey] = control.value);
      saveDb(); toast("Website content saved");
    }
    if (event.target.id === "saveSettings") {
      document.querySelectorAll("[data-content-key]").forEach(control => db.settings[control.dataset.contentKey] = control.value);
      saveDb(); toast("Clinic settings saved");
    }
    if (event.target.id === "saveProfile") {
      document.querySelectorAll("[data-content-key]").forEach(control => {
        if (control.dataset.contentKey === "name") db.profile.name = control.value;
        if (control.dataset.contentKey === "email") db.profile.email = control.value;
        if (control.dataset.contentKey === "role") db.profile.role = control.value;
      });
      saveDb(); toast("Profile saved");
    }
    if (event.target.id === "changePassword") toast("Static demo password changes require backend security.");
  });

  document.getElementById("notificationBtn").addEventListener("click", () => { currentPage = "notifications"; render(); });
  document.getElementById("refreshBtn").addEventListener("click", () => {
    db = loadDb();
    render();
    toast("Admin data refreshed");
  });
  document.getElementById("excelBtn").addEventListener("click", exportCurrentModule);
  document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem(SESSION_KEY);
    document.getElementById("app").hidden = true;
    document.getElementById("loginScreen").hidden = false;
  });
  document.getElementById("loginForm").addEventListener("submit", event => {
    event.preventDefault();
    const username = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;
    if (username === "dk-dental" && password === "Dk#3210") {
      sessionStorage.setItem(SESSION_KEY, "active");
      db.profile.loginHistory.unshift(new Date().toLocaleString());
      saveDb();
      document.getElementById("loginScreen").hidden = true;
      document.getElementById("app").hidden = false;
      render();
    } else {
      document.getElementById("loginError").textContent = "Invalid username or password.";
    }
  });

  if (sessionStorage.getItem(SESSION_KEY)) {
    document.getElementById("loginScreen").hidden = true;
    document.getElementById("app").hidden = false;
  }
  render();
})();
