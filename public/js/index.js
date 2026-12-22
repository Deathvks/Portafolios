document.addEventListener("DOMContentLoaded", () => {
  initStickyNav();
  initMobileMenu();
  initCvDropdown();
  initScrollAnimations();
  initAccordions();
  initPhoneCopy();
});

// --- Frosted daylight navbar on scroll + active section tracking ---
function initStickyNav() {
  const nav = document.getElementById("site-nav");
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  if (!nav) return;

  const update = () => {
    nav.classList.toggle("scrolled", window.scrollY > 16);

    let currentId = "";
    sections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - window.innerHeight * 0.35) {
        currentId = section.id;
      }
    });

    links.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

// --- Responsive mobile menu ---
function initMobileMenu() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-links");
  if (!toggle || !menu) return;

  const closeMenu = () => {
    menu.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  };

  toggle.addEventListener("click", () => {
    const isOpen = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.innerHTML = isOpen
      ? '<i class="fa-solid fa-xmark" aria-hidden="true"></i>'
      : '<i class="fa-solid fa-bars" aria-hidden="true"></i>';
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
      closeMenu();
    }
  });
}

// --- Navbar dual CV dropdown ---
function initCvDropdown() {
  const dropdown = document.getElementById("cv-dropdown");
  const trigger = document.getElementById("cv-dropdown-trigger");
  const menu = document.getElementById("cv-dropdown-menu");
  if (!dropdown || !trigger || !menu) return;

  const setOpen = (isOpen) => {
    dropdown.classList.toggle("open", isOpen);
    trigger.setAttribute("aria-expanded", String(isOpen));
  };

  trigger.addEventListener("click", (event) => {
    event.stopPropagation();
    setOpen(!dropdown.classList.contains("open"));
  });

  menu.querySelectorAll("a").forEach((item) => {
    item.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (!dropdown.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });
}

// --- Scroll-triggered reveals ---
function initScrollAnimations() {
  const sections = document.querySelectorAll(".fade-in-section");
  if (sections.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    sections.forEach((el) => el.classList.add("visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );

  sections.forEach((section) => observer.observe(section));
}

// --- Smooth FAQ-style accordions (grid-template-rows transition) ---
function initAccordions() {
  const items = document.querySelectorAll(".accordion-item");
  items.forEach((item) => {
    const trigger = item.querySelector(".accordion-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const willOpen = !item.classList.contains("open");
      item.classList.toggle("open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });
  });
}

// --- Copy phone number with daylight toast ---
function initPhoneCopy() {
  const phoneBtn = document.getElementById("phone-link");
  if (!phoneBtn) return;

  const phoneNumber = "+34722813535";

  phoneBtn.addEventListener("click", () => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(phoneNumber)
        .then(() => showToast("Teléfono copiado: +34 722 81 35 35"))
        .catch(() => showToast("Teléfono: +34 722 81 35 35"));
    } else {
      showToast("Teléfono: +34 722 81 35 35");
    }
  });
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }

  toast.textContent = message;
  toast.classList.add("visible");

  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("visible");
  }, 3000);
}
