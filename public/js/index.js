document.addEventListener("DOMContentLoaded", () => {
  history.scrollRestoration = "manual";

  initScrollAnimations();
  initPhoneCopy();
  initTimelineNavigation();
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

// --- Pequeña utilidad para notificaciones ---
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

  // Animar entrada
  setTimeout(() => {
    notification.style.opacity = "1";
    notification.style.transform = "translate(-50%, 0)";
  }, 20);

  // Animar salida y eliminar
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translate(-50%, 10px)";
    setTimeout(() => document.body.removeChild(notification), 400);
  }, 3000);
}

// --- Lógica de la navegación lateral (Timeline) ---
function initTimelineNavigation() {
  const timelineItems = document.querySelectorAll("#timeline-nav .timeline-item");
  // Seleccionamos las secciones específicas a las que apunta la línea de tiempo
  const sections = document.querySelectorAll("#header-container, #project-section-container, #skills-section-container, #experience-section-container");

  if (timelineItems.length === 0 || sections.length === 0) return;

  // 1. Scroll suave al hacer clic en un punto del timeline
  timelineItems.forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const targetId = item.getAttribute("href");
      const targetSection = document.querySelector(targetId);
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // 2. Resaltar el punto activo comprobando la posición real del scroll
  window.addEventListener("scroll", () => {
    let currentSectionId = "header-container"; // Por defecto, el inicio

    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      
      // Si el usuario ha bajado lo suficiente para que la sección asome
      // (ajustamos un tercio de la altura de la pantalla para activarlo antes)
      if (window.scrollY >= sectionTop - window.innerHeight / 3) {
        currentSectionId = section.getAttribute("id");
      }
    });

    // Actualizamos las clases visuales de los puntos
    timelineItems.forEach((item) => {
      item.classList.remove("active");
      if (item.getAttribute("href") === `#${currentSectionId}`) {
        item.classList.add("active");
      }
    });
  });
  
  // Disparamos el evento una vez al cargar para marcar la sección inicial correcta
  window.dispatchEvent(new Event("scroll"));
}