document.addEventListener("DOMContentLoaded", () => {
  history.scrollRestoration = "manual";

  initScrollAnimations();
  initPhoneCopy();
  initTimelineNavigation();
  initMobileHeader();
});

// --- Animación de secciones al hacer scroll ---
function initScrollAnimations() {
  const sectionsToAnimate = document.querySelectorAll(".fade-in-section");
  if (sectionsToAnimate.length === 0) return;

  const observer = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );

  sectionsToAnimate.forEach((section) => observer.observe(section));
}

// --- Funcionalidad para copiar teléfono ---
function initPhoneCopy() {
  const phoneLink = document.getElementById("phone-link");
  if (!phoneLink) return;

  const phoneNumber = "+34722813535";

  phoneLink.addEventListener("click", (event) => {
    event.preventDefault();
    navigator.clipboard.writeText(phoneNumber).then(() => {
      showNotification("¡Teléfono copiado al portapapeles!");
    }).catch((err) => {
      console.error("Error al copiar el teléfono:", err);
    });
  });
}

// --- Utilidad para notificaciones ---
function showNotification(message) {
  const notification = document.createElement("div");
  notification.textContent = message;

  Object.assign(notification.style, {
    position: "fixed",
    bottom: "20px",
    left: "50%",
    transform: "translate(-50%, 10px)",
    padding: "12px 25px",
    backgroundColor: "rgba(30, 30, 40, 0.85)",
    color: "#e5e7eb",
    borderRadius: "10px",
    zIndex: "1000",
    boxShadow: "0 5px 20px rgba(0, 0, 0, 0.25)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    backdropFilter: "blur(10px)",
    transition: "opacity 0.4s ease, transform 0.4s ease",
    opacity: "0",
  });

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translate(-50%, 0)";
  }, 20);

  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translate(-50%, 10px)";
    setTimeout(() => document.body.removeChild(notification), 400);
  }, 3000);
}

// --- Lógica de la navegación lateral (Timeline) ---
function initTimelineNavigation() {
  const timelineItems = document.querySelectorAll("#timeline-nav .timeline-item");
  const sections = document.querySelectorAll("#header-container, #project-section-container, #skills-section-container, #experience-section-container");

  if (timelineItems.length === 0 || sections.length === 0) return;

  timelineItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const targetSection = document.querySelector(item.getAttribute("href"));
      if (targetSection) targetSection.scrollIntoView({ behavior: "smooth" });
    });
  });

  window.addEventListener("scroll", () => {
    let currentSectionId = "header-container";

    sections.forEach((section) => {
      if (window.scrollY >= section.offsetTop - window.innerHeight / 3) {
        currentSectionId = section.getAttribute("id");
      }
    });

    timelineItems.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("href") === `#${currentSectionId}`);
    });
  });
  
  window.dispatchEvent(new Event("scroll"));
}

// --- Lógica de la navegación en Móvil ---
function initMobileHeader() {
  const mobileHeader = document.getElementById("mobile-header");
  const mobileItems = document.querySelectorAll(".mobile-item");
  const sections = document.querySelectorAll("#header-container, #project-section-container, #skills-section-container, #experience-section-container");

  if (!mobileHeader) return;

  mobileHeader.style.transition = "transform 0.3s ease-in-out";
  let lastScrollY = window.scrollY;

  // Manejar Scroll: ocultar/mostrar y resaltar menú activo
  window.addEventListener("scroll", () => {
    const currentScrollY = window.scrollY;

    // Ocultar si bajamos (y no estamos arriba del todo), mostrar si subimos
    if (currentScrollY > lastScrollY && currentScrollY > 70) {
      mobileHeader.style.transform = "translateY(-100%)";
    } else {
      mobileHeader.style.transform = "translateY(0)";
    }
    lastScrollY = currentScrollY;

    // Resaltar sección activa
    let currentSectionId = "header-container";
    sections.forEach((section) => {
      if (currentScrollY >= section.offsetTop - window.innerHeight / 3) {
        currentSectionId = section.getAttribute("id");
      }
    });

    mobileItems.forEach((item) => {
      item.classList.toggle("active", item.getAttribute("href") === `#${currentSectionId}`);
    });
  });

  // Navegación fluida con offset para que el header no tape el título
  mobileItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const targetSection = document.querySelector(item.getAttribute("href"));

      if (targetSection) {
        const headerOffset = 70; // Altura aproximada del nav en móvil
        const offsetPosition = targetSection.getBoundingClientRect().top + window.scrollY - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: "smooth"
        });
      }
    });
  });
}