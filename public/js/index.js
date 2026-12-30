document.addEventListener("DOMContentLoaded", () => {
  initThemeToggle();
  initStickyNav();
  initScrollspy();
  initMobileMenu();
  initCvDropdown();
  initScrollAnimations();
  initPhoneCopy();
});

// --- Two-state over three-state color scheme toggle synced with <meta name="color-scheme"> ---
function initThemeToggle() {
  const toggle = document.getElementById("theme-toggle");
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const metaTheme = document.getElementById("meta-theme-color");
  const root = document.documentElement;
  const media = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
  const STORAGE_KEY = "color-scheme";

  const getSavedScheme = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch {
      return null;
    }
  };

  const getSystemTheme = () => (media && media.matches ? "dark" : "light");

  const getResolvedTheme = (scheme) =>
    scheme === "dark" || scheme === "light" ? scheme : getSystemTheme();

  const applyScheme = (scheme, animate = false) => {
    if (animate) {
      root.classList.add("theme-transition");
      clearTimeout(applyScheme._timer);
      applyScheme._timer = setTimeout(() => root.classList.remove("theme-transition"), 300);
    }

    const effectiveScheme = scheme === "dark" || scheme === "light" ? scheme : "light dark";
    if (metaScheme) metaScheme.content = effectiveScheme;

    const isDark = getResolvedTheme(effectiveScheme) === "dark";
    if (metaTheme) {
      metaTheme.setAttribute("content", isDark ? "#0b111b" : "#ebf5ff");
    }

    if (toggle) {
      const label = isDark ? "Activar modo claro" : "Activar modo oscuro";
      toggle.setAttribute("aria-label", label);
      toggle.setAttribute("title", label);
      toggle.setAttribute("aria-pressed", String(isDark));
      const icon = toggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-moon", !isDark);
        icon.classList.toggle("fa-sun", isDark);
      }
    }
  };

  const currentMeta = metaScheme ? metaScheme.content : null;
  applyScheme(getSavedScheme() || currentMeta || "light dark", false);

  if (toggle) {
    toggle.addEventListener("click", () => {
      const currentScheme = metaScheme ? metaScheme.content : "light dark";
      const target = getResolvedTheme(currentScheme) === "dark" ? "light" : "dark";
      const nextScheme = target === getSystemTheme() ? "light dark" : target;

      try {
        if (nextScheme === "light dark") {
          localStorage.removeItem(STORAGE_KEY);
        } else {
          localStorage.setItem(STORAGE_KEY, nextScheme);
        }
      } catch {}

      applyScheme(nextScheme, true);
    });
  }

  if (media && media.addEventListener) {
    media.addEventListener("change", () => {
      const activeScheme = metaScheme ? metaScheme.content : "light dark";
      if (activeScheme === "light dark") {
        applyScheme("light dark", true);
      }
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      const next = event.newValue === "dark" || event.newValue === "light" ? event.newValue : "light dark";
      applyScheme(next, true);
    }
  });
}

// --- Hide header on scroll down, reveal on scroll up ---
function initStickyNav() {
  const nav = document.getElementById("site-nav");
  const cvDropdown = document.getElementById("cv-dropdown");
  const mobileMenu = document.getElementById("nav-links");

  if (!nav) return;

  let lastScrollY = window.scrollY;
  const threshold = 6;

  const update = () => {
    const currentY = Math.max(window.scrollY, 0);
    const delta = currentY - lastScrollY;
    const isMenuOpen =
      (cvDropdown && cvDropdown.classList.contains("open")) ||
      (mobileMenu && mobileMenu.classList.contains("open"));

    nav.classList.toggle("scrolled", currentY > 16);

    if (currentY <= 72 || isMenuOpen) {
      nav.classList.remove("nav-hidden");
    } else if (delta > threshold) {
      nav.classList.add("nav-hidden");
    } else if (delta < -threshold) {
      nav.classList.remove("nav-hidden");
    }

    lastScrollY = currentY;
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

// --- Modern CSS scroll-target-group scrollspy with IntersectionObserver fallback ---
function initScrollspy() {
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if (navLinks.length === 0) return;

  if (typeof CSS !== "undefined" && CSS.supports && CSS.supports("scroll-target-group: auto")) {
    const syncAriaCurrent = () => {
      const currentLink = document.querySelector('.nav-links a:target-current');
      navLinks.forEach((link) => {
        link.setAttribute("aria-current", link === currentLink ? "true" : "false");
      });
    };
    syncAriaCurrent();
    document.addEventListener("scrollend", syncAriaCurrent, { passive: true });
    return;
  }

  const sections = document.querySelectorAll("main section[id]");
  if (sections.length === 0 || !("IntersectionObserver" in window)) return;

  const setActiveById = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("target-current", isActive);
      link.setAttribute("aria-current", isActive ? "true" : "false");
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveById(entry.target.id);
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

// --- Responsive mobile menu ---
function initMobileMenu() {
  const toggle = document.getElementById("nav-toggle");
  const menu = document.getElementById("nav-links");
  if (!toggle || !menu) return;

  const icon = toggle.querySelector("i");

  const setOpen = (isOpen) => {
    menu.classList.toggle("open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    if (icon) {
      icon.classList.toggle("fa-bars", !isOpen);
      icon.classList.toggle("fa-xmark", isOpen);
    }
  };

  toggle.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(!menu.classList.contains("open"));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("click", (event) => {
    if (!menu.contains(event.target) && !toggle.contains(event.target)) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setOpen(false);
    }
  });
}

// --- Navbar dual CV dropdown (instant, deterministic click toggle) ---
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
    event.preventDefault();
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

  // Use threshold: 0 so very tall sections (e.g. #proyectos on mobile) still trigger
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -24px 0px" }
  );

  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      section.classList.add("visible");
    } else {
      observer.observe(section);
    }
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
