document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  // =========================================================
  // 1. CONFIGURACIÓN DEL EVENTO
  // Edita estos datos para personalizar la invitación.
  // =========================================================

  const CONFIG = {
    nombre: "MI PRIMER AÑITO!",
    fechaISO: "2026-12-26",
    horaInicio: "15:00",
    lugar: "SALÓN NAYRIC",
    direccion: "-21.5272451, -64.7177981",
    whatsapp: "59177807470",
     mapsUrl: "https://www.google.com/maps/dir//-21.5272451,-64.7177981/@-21.5273836,-64.7179858,185m/data=!3m1!1e3!4m2!4m1!3e1?hl=es-BO&entry=ttu&g_ep=EgoyMDI2MTIxMy4wIKXMDSoASAFQAw%3D%3D",
    recomendaciones: [
      "Ropa cómoda para jugar.",
      "Tu gorra de explorador.",
      "Muchas ganas de divertirte."
    ]
  };

  // =========================================================
  // 2. ELEMENTOS PRINCIPALES
  // =========================================================

  const $ = (id) => document.getElementById(id);

  const intro = $("intro");
  const story = $("story");
  const startBtn = $("startBtn");
  const music = $("music");
  const musicBtn = $("musicBtn");
  const musicInput = $("musicInput");
  const photoInput = $("photoInput");
  const babyPhoto = $("babyPhoto");
  const photoPlaceholder = $("photoPlaceholder");

  let safariStarted = false;
  let musicPlaying = false;
  let countdownInterval = null;
  let soundEnabled = true;
  let audioContext = null;
  let ambientOscillator = null;
  let ambientGain = null;
  let galleryUrls = [];

  // =========================================================
  // 3. UTILIDADES
  // =========================================================

  function setText(id, value) {
    const element = $(id);
    if (element) element.textContent = value;
  }

function showElement(element) {
  if (!element) return;

  element.classList.remove("hidden");
  element.style.visibility = "visible";
  element.style.display = "block";
}

function hideElement(element) {
  if (!element) return;

  element.style.display = "none";
}

  function getEventDate() {
    if (!CONFIG.fechaISO) return null;

    const parts = CONFIG.fechaISO.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;

    const date = new Date(parts[0], parts[1] - 1, parts[2]);
    if (
      date.getFullYear() !== parts[0] ||
      date.getMonth() !== parts[1] - 1 ||
      date.getDate() !== parts[2]
    ) {
      return null;
    }

    return date;
  }

  function getEventDateTime() {
    const date = getEventDate();
    if (!date) return null;

    const [hours, minutes] = CONFIG.horaInicio.split(":").map(Number);
    if (
      !Number.isInteger(hours) ||
      !Number.isInteger(minutes) ||
      hours < 0 || hours > 23 ||
      minutes < 0 || minutes > 59
    ) return null;

    date.setHours(hours, minutes, 0, 0);
    return date;
  }

  function formatDate(date) {
    if (!date) return "Fecha por confirmar";

    return new Intl.DateTimeFormat("es-BO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(date);
  }

  // =========================================================
  // 4. CARGAR LOS DATOS DEL EVENTO
  // =========================================================

  function loadEventData() {
    setText("babyName", CONFIG.nombre);
    setText("eventDate", formatDate(getEventDate()));

    const horario = CONFIG.horaFin
      ? `${CONFIG.horaInicio} a ${CONFIG.horaFin}`
      : CONFIG.horaInicio;

    setText("eventTime", horario);
    setText("eventPlace", CONFIG.lugar);
    setText("locationAddress", CONFIG.direccion);

    const recommendations = document.querySelector(".recommendations-list");

    if (recommendations) {
      recommendations.innerHTML = "";

      CONFIG.recomendaciones.forEach((recommendation) => {
        const item = document.createElement("li");
        item.textContent = recommendation;
        recommendations.appendChild(item);
      });
    }
  }

  // =========================================================
  // 5. CUENTA REGRESIVA
  // =========================================================

  function updateCountdown() {
    const eventDate = getEventDateTime();

    if (!eventDate) {
      setText("countdownMessage", "Próximamente nuestra gran aventura");
      return;
    }

    const now = new Date();
    const difference = eventDate.getTime() - now.getTime();

    if (difference <= 0) {
      setText("countDays", "0");
      setText("countHours", "0");
      setText("countMinutes", "0");
      setText("countSeconds", "0");
      setText("countdownMessage", "¡La aventura ha comenzado!");
      return;
    }

    const days = Math.floor(difference / (1000 * 60 * 60 * 24));
    const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((difference / (1000 * 60)) % 60);
    const seconds = Math.floor((difference / 1000) % 60);

    setText("countDays", days);
    setText("countHours", hours);
    setText("countMinutes", minutes);
    setText("countSeconds", seconds);
    setText("countdownMessage", "¡Cada vez falta menos para la expedición!");
  }

  function startCountdown() {
    updateCountdown();

    if (countdownInterval) {
      clearInterval(countdownInterval);
    }

    countdownInterval = setInterval(updateCountdown, 1000);
  }

  // =========================================================
  // 6. BOTÓN DE WHATSAPP
  // =========================================================

  function setupWhatsApp() {
    const button = $("rsvpBtn");
    if (!button) return;

    button.addEventListener("click", () => {
      if (!CONFIG.whatsapp) {
        alert("Todavía falta configurar el número de WhatsApp en CONFIG.");
        return;
      }

      const message =
        `¡Hola! Confirmo mi asistencia a la aventura safari de ${CONFIG.nombre}.`;

      const phone = CONFIG.whatsapp.replace(/\D/g, "");
      const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // =========================================================
  // 7. GOOGLE MAPS
  // =========================================================

  function setupMaps() {
    const button = $("mapsBtn");
    if (!button) return;

    button.addEventListener("click", () => {
      if (!CONFIG.direccion || CONFIG.direccion.includes("DIRECCIÓN COMPLETA")) {
        alert("Primero configura la dirección del evento en CONFIG.");
        return;
      }

      const url =
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(CONFIG.direccion);

      window.open(url, "_blank", "noopener,noreferrer");
    });
  }

  // =========================================================
  // 8. DESCARGAR EVENTO PARA EL CALENDARIO (.ICS)
  // =========================================================

  function formatICSDate(date) {
    return (
      date.getFullYear() +
      String(date.getMonth() + 1).padStart(2, "0") +
      String(date.getDate()).padStart(2, "0") +
      "T" +
      String(date.getHours()).padStart(2, "0") +
      String(date.getMinutes()).padStart(2, "0") +
      "00"
    );
  }

  function escapeICS(value) {
    return String(value)
      .replace(/\\/g, "\\\\")
      .replace(/\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function setupCalendar() {
    const button = $("calendarBtn");
    if (!button) return;

    button.addEventListener("click", () => {
      const date = getEventDate();

      if (!date) {
        alert("Configura una fecha válida para el evento.");
        return;
      }

      const startParts = CONFIG.horaInicio.split(":").map(Number);
      const endParts = CONFIG.horaFin.split(":").map(Number);

      if (
        startParts.length !== 2 ||
        endParts.length !== 2 ||
        startParts.some(Number.isNaN) ||
        endParts.some(Number.isNaN)
      ) {
        alert("Revisa el horario configurado para el evento.");
        return;
      }

      const start = new Date(date);
      start.setHours(startParts[0], startParts[1], 0, 0);

      const end = new Date(date);
      end.setHours(endParts[0], endParts[1], 0, 0);

      if (end <= start) {
        alert("La hora de finalización debe ser posterior a la hora de inicio.");
        return;
      }

      const now = new Date();
      const ics = [
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "PRODID:-//Invitacion Safari//ES",
        "CALSCALE:GREGORIAN",
        "BEGIN:VEVENT",
        `UID:${Date.now()}@invitacion-safari`,
        `DTSTAMP:${formatICSDate(now)}`,
        `DTSTART:${formatICSDate(start)}`,
        `DTEND:${formatICSDate(end)}`,
        `SUMMARY:${escapeICS("Aventura Safari - " + CONFIG.nombre)}`,
        `LOCATION:${escapeICS(CONFIG.direccion)}`,
        `DESCRIPTION:${escapeICS("¡Te esperamos para vivir una gran aventura safari!")}`,
        "END:VEVENT",
        "END:VCALENDAR"
      ].join("\r\n");

      const blob = new Blob([ics], {
        type: "text/calendar;charset=utf-8"
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "aventura-safari.ics";
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);

      setText("calendarMessage", "¡Evento preparado para tu calendario!");
    });
  }

  // =========================================================
  // 9. SISTEMA DE SONIDOS
  // Los sonidos se generan desde el navegador.
  // No se necesitan archivos de audio adicionales.
  // =========================================================

  function getAudioContext() {
    if (!audioContext) {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextClass) return null;

      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    return audioContext;
  }

  function playTone(frequency, duration, type = "sine", volume = 0.08) {
    if (!soundEnabled) return;

    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);

    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      context.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }

  function playDiscoverySound() {
    if (!soundEnabled) return;

    playTone(660, 0.16, "sine", 0.07);

    setTimeout(() => {
      playTone(880, 0.22, "sine", 0.06);
    }, 130);
  }

  function playJeepSound() {
    if (!soundEnabled) return;

    const context = getAudioContext();
    if (!context) return;

    const oscillator = context.createOscillator();
    const gain = context.createGain();

    oscillator.type = "sawtooth";
    oscillator.frequency.setValueAtTime(85, context.currentTime);
    oscillator.frequency.linearRampToValueAtTime(
      48,
      context.currentTime + 1.1
    );

    gain.gain.setValueAtTime(0.001, context.currentTime);
    gain.gain.linearRampToValueAtTime(0.055, context.currentTime + 0.12);
    gain.gain.linearRampToValueAtTime(0.001, context.currentTime + 1.1);

    oscillator.connect(gain);
    gain.connect(context.destination);

    oscillator.start();
    oscillator.stop(context.currentTime + 1.1);
  }

  function startAmbientSound() {
    if (!soundEnabled || ambientOscillator) return;

    const context = getAudioContext();
    if (!context) return;

    ambientOscillator = context.createOscillator();
    ambientGain = context.createGain();

    ambientOscillator.type = "sine";
    ambientOscillator.frequency.value = 110;
    ambientGain.gain.value = 0.012;

    ambientOscillator.connect(ambientGain);
    ambientGain.connect(context.destination);
    ambientOscillator.start();
  }

  function stopAmbientSound() {
    if (ambientOscillator) {
      try {
        ambientOscillator.stop();
      } catch (error) {
        // El oscilador puede haberse detenido previamente.
      }

      ambientOscillator.disconnect();
      ambientOscillator = null;
      ambientGain = null;
    }
  }

  // =========================================================
  // 10. TRANSICIÓN DE INICIO
  // =========================================================

  function createTransitionOverlay() {
    let overlay = document.querySelector(".expedition-transition");

    if (overlay) return overlay;

    overlay = document.createElement("div");
    overlay.className = "expedition-transition";
    overlay.innerHTML = `
      <div class="transition-compass">
        <span>✦</span>
      </div>
      <p>PREPARANDO LA EXPEDICIÓN...</p>
    `;

    document.body.appendChild(overlay);
    return overlay;
  }

  function startAdventure() {
    if (safariStarted) return;

    safariStarted = true;

    // La música comienza al pulsar el botón de iniciar.
    // Esto permite cumplir las restricciones de reproducción
    // automática de los navegadores.

    if (music) {
      music.volume = 0.45;

      music.play()
        .then(() => {
          musicPlaying = true;
          updateMusicButton();
        })
        .catch(error => {
          musicPlaying = false;
          updateMusicButton();

          console.error("No se pudo iniciar la música:", error);
        });
    }

    if (startBtn) {
      startBtn.disabled = true;
      startBtn.classList.add("is-starting");
    }

    const overlay = createTransitionOverlay();

    playDiscoverySound();

    if (window.gsap) {
      const timeline = gsap.timeline();

      timeline
        .to(overlay, {
          opacity: 1,
          duration: 0.45,
          ease: "power2.out"
        })
        .to(".transition-compass", {
          rotation: 360,
          duration: 1.1,
          ease: "power2.inOut"
        })
        .to(overlay, {
          opacity: 0,
          duration: 0.5,
          delay: 0.2,
          onComplete: () => {
hideElement(intro);

story.classList.remove("hidden");
story.style.display = "block";
story.style.visibility = "visible";
story.style.opacity = "1";

overlay.remove();
startSafari();
          }
        });
    } else {
      overlay.classList.add("is-visible");

      setTimeout(() => {
        hideElement(intro);
        showElement(story);
        overlay.remove();
        startSafari();
      }, 1100);
    }
  }

  if (startBtn) {
    startBtn.addEventListener("click", startAdventure);
  }

  // =========================================================
  // 11. ANIMACIÓN DE LA AVENTURA
  // =========================================================

  function startSafari() {
    if (!story) return;

    const route = document.querySelector(".safari-route");
    const grass = document.querySelector(".route-grass");
    const jeep = $("jeepWrap");
    const detailsCard = $("detailsCard");
    const campSign = $("campSign");
    const titleBanner = document.querySelector(".title-banner");
    const forestMessage = document.querySelector(".forest-message");
    const topline = document.querySelector(".expedition-topline");
    const vines = document.querySelector(".scene-vines");
    const fireflies = document.querySelectorAll(".firefly");
    const trees = document.querySelectorAll(".background-trees span");
    const animals = $("animalStage");

    [
      route, grass, jeep, detailsCard, campSign,
      titleBanner, forestMessage, topline, vines, animals
    ].forEach(showElement);

    fireflies.forEach(showElement);

    if (!window.gsap) {
      [
        route, grass, jeep, detailsCard, campSign,
        titleBanner, forestMessage, topline, vines, animals
      ].forEach((element) => {
        if (element) {
          element.style.opacity = "1";
          element.style.visibility = "visible";
          element.style.transform = "none";
        }
      });

      trees.forEach((tree) => {
        tree.style.opacity = "1";
      });

      startAmbientSound();
      addForestLeaves();
      return;
    }

    gsap.set(
      [topline, vines, campSign, titleBanner, forestMessage, route, grass, animals, jeep, detailsCard],
      { opacity: 0 }
    );

    if (campSign) gsap.set(campSign, { y: -35 });
    if (titleBanner) gsap.set(titleBanner, { y: 25, scale: 0.92 });
    if (forestMessage) gsap.set(forestMessage, { y: 20 });
    if (animals) gsap.set(animals, { scale: 0.92 });
    if (jeep) gsap.set(jeep, { x: -window.innerWidth, opacity: 0 });
    if (detailsCard) gsap.set(detailsCard, { y: 35 });

    gsap.set(fireflies, { opacity: 0, scale: 0.4 });
    gsap.set(trees, { opacity: 0 });

    const timeline = gsap.timeline({
      defaults: { ease: "power2.out" }
    });

    timeline
      .to(topline, { opacity: 1, duration: 0.7 })
      .to(vines, { opacity: 1, duration: 0.8 }, "-=0.3")
      .to(trees, { opacity: 1, duration: 0.8, stagger: 0.12 }, "-=0.5")
      .to(campSign, { opacity: 1, y: 0, duration: 0.8 }, "-=0.4")
      .to(titleBanner, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.8
      }, "-=0.2")
      .to(forestMessage, {
        opacity: 1,
        y: 0,
        duration: 0.7
      }, "-=0.3")
      .to(route, { opacity: 1, duration: 0.8 }, "-=0.2")
      .to(grass, { opacity: 1, duration: 0.6 }, "-=0.5")
      .to(animals, {
        opacity: 1,
        scale: 1,
        duration: 0.9,
        ease: "back.out(1.4)"
      }, "-=0.2")
      .to(jeep, {
        x: 0,
        opacity: 1,
        duration: 2.2,
        ease: "power2.out",
        onStart: playJeepSound
      }, "-=0.1")
      .to(detailsCard, {
        opacity: 1,
        y: 0,
        duration: 0.9
      }, "-=0.2")
      .to(fireflies, {
        opacity: 1,
        scale: 1,
        duration: 0.5,
        stagger: 0.12
      }, "-=0.4");

    // Movimiento suave de las luciérnagas.
    fireflies.forEach((firefly, index) => {
      gsap.to(firefly, {
        y: index % 2 === 0 ? -12 : 12,
        x: index % 2 === 0 ? 8 : -8,
        duration: 2 + Math.random(),
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        delay: index * 0.15
      });
    });

    // Balanceo sutil de los animales, sin deformar su imagen.
    if (animals) {
      gsap.to(animals, {
        y: -5,
        duration: 2.5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    }

    // Movimiento discreto de los árboles.
    trees.forEach((tree, index) => {
      gsap.to(tree, {
        x: index % 2 === 0 ? 5 : -5,
        duration: 3 + index * 0.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });

    addForestLeaves();
    startAmbientSound();
  }

  // =========================================================
  // 12. HOJAS DECORATIVAS
  // =========================================================

  function addForestLeaves() {
    if (!story || story.querySelector(".leaf-decoration")) return;

    for (let i = 0; i < 12; i++) {
      const leaf = document.createElement("span");
      leaf.className = "leaf-decoration";
      leaf.setAttribute("aria-hidden", "true");
      leaf.textContent = "✦";

      leaf.style.left = `${Math.random() * 94 + 3}%`;
      leaf.style.top = `${Math.random() * 75 + 10}%`;
      leaf.style.animationDelay = `${Math.random() * 5}s`;

      story.appendChild(leaf);
    }
  }

  // =========================================================
  // 13. ANIMALES INTERACTIVOS
  // =========================================================

  function setupAnimalInteractions() {
    const animalStage = $("animalStage");
    const animalImage = document.querySelector(".animals-image");

    if (!animalStage || !animalImage) return;

    animalStage.classList.add("animals-interactive");
    animalStage.setAttribute("role", "button");
    animalStage.setAttribute("tabindex", "0");
    animalStage.setAttribute(
      "aria-label",
      "Toca los animales para descubrir una sorpresa"
    );

    function reactToAnimals() {
      animalStage.classList.remove("animal-reaction");
      void animalStage.offsetWidth;
      animalStage.classList.add("animal-reaction");

      playDiscoverySound();
      showSurprise("¡Has descubierto a los animales de la expedición!");
    }

    animalStage.addEventListener("click", reactToAnimals);

    animalStage.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        reactToAnimals();
      }
    });
  }

  // =========================================================
  // 14. SORPRESAS DE LA SELVA
  // =========================================================

  function showSurprise(message) {
    let toast = document.querySelector(".safari-surprise");

    if (!toast) {
      toast = document.createElement("div");
      toast.className = "safari-surprise";
      toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.add("is-visible");

    clearTimeout(toast.hideTimer);

    toast.hideTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2400);
  }

  function setupJungleSurprises() {
    const surpriseTargets = [
      document.querySelector(".scene-vines"),
      document.querySelector(".background-trees"),
      $("campSign")
    ];

    surpriseTargets.forEach((element, index) => {
      if (!element) return;

      element.classList.add("jungle-clickable");

      element.addEventListener("click", () => {
        element.classList.remove("jungle-reaction");
        void element.offsetWidth;
        element.classList.add("jungle-reaction");

        const messages = [
          "¡Una pista entre las lianas!",
          "¡La selva está llena de secretos!",
          "¡Has encontrado el campamento!"
        ];

        showSurprise(messages[index]);
        playDiscoverySound();
      });
    });
  }

  // =========================================================
  // 15. PASAPORTE DIGITAL
  // =========================================================

  function createPassport() {
    if (document.querySelector(".passport-modal")) return;

    const modal = document.createElement("div");
    modal.className = "passport-modal";
    modal.innerHTML = `
      <div class="passport-panel" role="dialog" aria-modal="true" aria-labelledby="passportTitle">
        <button class="passport-close" type="button" aria-label="Cerrar pasaporte">×</button>

        <div class="passport-cover">
          <div class="passport-emblem">✦</div>
          <p class="passport-kicker">DOCUMENTO OFICIAL</p>
          <h2 id="passportTitle">PASAPORTE DE EXPLORADOR</h2>
          <p class="passport-name"></p>
          <span class="passport-number">EXPEDICIÓN SAFARI</span>
        </div>

        <div class="passport-inside">
          <h3>MI RUTA DE EXPLORACIÓN</h3>
          <p>¡Completa tus sellos para convertirte en explorador!</p>

          <div class="passport-stamps">
            <button type="button" class="passport-stamp" data-stamp="1">
              <span>✦</span>
              <small>VALIENTE</small>
            </button>
            <button type="button" class="passport-stamp" data-stamp="2">
              <span>♧</span>
              <small>AVENTURERO</small>
            </button>
            <button type="button" class="passport-stamp" data-stamp="3">
              <span>★</span>
              <small>EXPLORADOR</small>
            </button>
          </div>

          <p class="passport-progress">0 de 3 sellos conseguidos</p>
          <p class="passport-complete"></p>
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    const name = modal.querySelector(".passport-name");
    if (name) name.textContent = CONFIG.nombre;

    const stamps = modal.querySelectorAll(".passport-stamp");
    const progress = modal.querySelector(".passport-progress");
    const complete = modal.querySelector(".passport-complete");

    stamps.forEach((stamp) => {
      stamp.addEventListener("click", () => {
        if (stamp.classList.contains("is-stamped")) return;

        stamp.classList.add("is-stamped");
        playDiscoverySound();

        const total = modal.querySelectorAll(".passport-stamp.is-stamped").length;
        progress.textContent = `${total} de 3 sellos conseguidos`;

        if (total === 3) {
          complete.textContent = "¡FELICIDADES! ¡ERES UN GRAN EXPLORADOR!";
          playDiscoverySound();
        }
      });
    });

    modal.querySelector(".passport-close").addEventListener("click", () => {
      modal.classList.remove("is-open");
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        modal.classList.remove("is-open");
      }
    });
  }

  function openPassport() {
    const modal = document.querySelector(".passport-modal");
    if (!modal) return;

    modal.classList.add("is-open");
    playDiscoverySound();
  }

function setupPassportButton() {
  // El pasaporte se crea como ventana independiente.
  // No se agrega ningún botón ni bloque a detailsCard.
  createPassport();
}

  // =========================================================
  // 16. GALERÍA DE FOTOGRAFÍAS
  // =========================================================



function setupGallery() {
  const photos = [
    "assets/fotos/foto-1.jpg",
    "assets/fotos/foto-2.jpg",
    "assets/fotos/foto-3.jpg",
    "assets/fotos/foto-4.jpg",
    "assets/fotos/foto-5.jpg"
  ];

  const modal = document.createElement("div");
  modal.className = "safari-gallery-modal";

  modal.innerHTML = `
    <div class="safari-gallery-panel">
      <button class="gallery-close" type="button" aria-label="Cerrar">×</button>

      <div class="gallery-heading">
        <span class="gallery-eyebrow">NUESTRA PEQUEÑA EXPLORADORA</span>
        <h2>MI ÁLBUM SAFARI</h2>
        <p>Pequeños momentos, grandes aventuras y recuerdos inolvidables.</p>
      </div>

      <div class="gallery-featured"></div>

      <h3 class="gallery-section-title">MIS MOMENTOS FAVORITOS</h3>
      <div class="gallery-grid"></div>

      <p class="gallery-footer">♡ Gracias por ser parte de mis recuerdos ♡</p>
    </div>
  `;

  document.body.appendChild(modal);

  const grid = modal.querySelector(".gallery-grid");
  const featured = modal.querySelector(".gallery-featured");

  photos.forEach((src, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-photo";

    const img = document.createElement("img");
    img.src = src;
    img.alt = `Fotografía de la cumpleañera ${index + 1}`;
    img.loading = "lazy";

    button.appendChild(img);

    button.addEventListener("click", () => openGalleryImage(src));

    if (index === 0) {
      const first = document.createElement("button");
      first.type = "button";
      first.className = "gallery-featured-photo";

      const mainImg = document.createElement("img");
      mainImg.src = src;
      mainImg.alt = "Fotografía destacada de la cumpleañera";

      first.appendChild(mainImg);
      first.addEventListener("click", () => openGalleryImage(src));
      featured.appendChild(first);
    } else {
      grid.appendChild(button);
    }

    img.addEventListener("error", () => button.remove());
  });

  // CERRAR GALERÍA CON LA X
  const closeBtn = modal.querySelector(".gallery-close");

  closeBtn.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();
    modal.classList.remove("is-open");
  });

  // CERRAR AL PULSAR FUERA DEL PANEL
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      modal.classList.remove("is-open");
    }
  });

  // ABRIR GALERÍA DESDE EL MENÚ FLOTANTE
  const floatingGalleryBtn = $("floatingGalleryBtn");

  if (floatingGalleryBtn) {
    floatingGalleryBtn.addEventListener("click", () => {
      modal.classList.add("is-open");
    });
  }
}




function openGalleryImage(url) {
  let viewer = document.querySelector(".gallery-viewer");

  if (!viewer) {
    viewer = document.createElement("div");
    viewer.className = "gallery-viewer";

    viewer.innerHTML = `
      <button type="button" class="gallery-viewer-close" aria-label="Cerrar">×</button>
      <img alt="Fotografía ampliada">
    `;

    document.body.appendChild(viewer);

    const closeButton = viewer.querySelector(".gallery-viewer-close");

    closeButton.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      viewer.classList.remove("is-open");
    });

    viewer.addEventListener("click", (event) => {
      if (event.target === viewer) {
        viewer.classList.remove("is-open");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        viewer.classList.remove("is-open");
      }
    });
  }

  const image = viewer.querySelector("img");

  image.src = url;
  viewer.classList.add("is-open");
}


  // =========================================================
  // 17. MAPA DE EXPEDICIÓN
  // =========================================================

 function setupExpeditionMap() {
  if (document.querySelector(".expedition-map-modal")) return;

  const modal = document.createElement("div");
  modal.className = "expedition-map-modal";

  modal.innerHTML = `
    <div class="expedition-map-panel" role="dialog" aria-modal="true">
      <button type="button" class="map-modal-close" aria-label="Cerrar">×</button>

      <div class="expedition-map-card">
        <div class="map-decoration">⌖</div>
        <div class="map-copy">
          <span class="map-kicker">SIGUE LA RUTA</span>
          <h3>MAPA DE EXPEDICIÓN</h3>
          <p class="map-place"></p>
          <p class="map-address"></p>
          <button type="button" class="map-open-button">
            ABRIR RUTA EN GOOGLE MAPS
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  modal.querySelector(".map-place").textContent = CONFIG.lugar;
  modal.querySelector(".map-address").textContent = CONFIG.direccion;

  modal.querySelector(".map-open-button").addEventListener("click", () => {
    const button = $("mapsBtn");

    if (button) {
      button.click();
    } else if (
      CONFIG.direccion &&
      !CONFIG.direccion.includes("DIRECCIÓN COMPLETA")
    ) {
      window.open(
        "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(CONFIG.direccion),
        "_blank",
        "noopener,noreferrer"
      );
    } else {
      alert("Primero configura la dirección del evento.");
    }
  });

  modal.querySelector(".map-modal-close").addEventListener("click", () => {
    modal.classList.remove("is-open");
  });

  modal.addEventListener("click", event => {
    if (event.target === modal) modal.classList.remove("is-open");
  });
}


/* =========================================
   MENÚ FLOTANTE DE ACTIVIDADES SAFARI
========================================= */
const floatingGalleryBtn = $("floatingGalleryBtn");
const floatingMapBtn = $("floatingMapBtn");
const floatingPassportBtn = $("floatingPassportBtn");

floatingGalleryBtn?.addEventListener("click", () => {
  document.querySelector(".safari-gallery-modal")?.classList.add("is-open");
});

floatingMapBtn?.addEventListener("click", () => {
  window.open(CONFIG.mapsUrl, "_blank", "noopener,noreferrer");
});

floatingPassportBtn?.addEventListener("click", () => {
  openPassport();
});

   // =========================================================
  // 18. FOTO PRINCIPAL DEL BEBÉ
  // Fotografía fija cargada desde la carpeta assets.
  // =========================================================

  function setupMainPhoto() {
    if (!babyPhoto) {
      console.error("No se encontró el elemento #babyPhoto.");
      return;
    }

    function showBabyPhoto() {
      showElement(babyPhoto);

      if (photoPlaceholder) {
        hideElement(photoPlaceholder);
      }
    }

    babyPhoto.addEventListener("load", showBabyPhoto);

    babyPhoto.addEventListener("error", () => {
      console.error(
        "No se pudo cargar la fotografía. Revisa assets/foto-bebe.jpg"
      );

      showElement(photoPlaceholder);
    });

    if (babyPhoto.complete && babyPhoto.naturalWidth > 0) {
      showBabyPhoto();
    }
  }

    // =========================================================
  // 19. MÚSICA PERSONALIZADA
  // Música fija desde la carpeta assets.
  // =========================================================

  function setupMusic() {
    if (!music) {
      console.error("No se encontró el reproductor de música.");
      return;
    }

    music.volume = 0.45;

    music.addEventListener("play", () => {
      musicPlaying = true;
      updateMusicButton();
    });

    music.addEventListener("pause", () => {
      musicPlaying = false;
      updateMusicButton();
    });

    music.addEventListener("ended", () => {
      musicPlaying = false;
      updateMusicButton();
    });

    if (musicBtn) {
      musicBtn.addEventListener("click", () => {
        if (music.paused) {
          music.play().catch(error => {
            console.error("No se pudo reproducir la música:", error);
          });
        } else {
          music.pause();
        }
      });
    }
  }

  function updateMusicButton() {
    if (!musicBtn) return;

    musicBtn.classList.toggle("is-playing", musicPlaying);

    musicBtn.setAttribute(
      "aria-label",
      musicPlaying ? "Pausar música" : "Reproducir música"
    );
  }
  // =========================================================
  // 20. INICIALIZACIÓN
  // =========================================================

  loadEventData();
  startCountdown();

  setupWhatsApp();
  setupMaps();
  setupCalendar();

  setupAnimalInteractions();
  setupJungleSurprises();

  setupPassportButton();
  setupGallery();
  setupExpeditionMap();

  setupMainPhoto();
  setupMusic();
});

/* CINTA ÀUREA: SOLO AL LLEGAR AL FINAL */
(function () {
    function iniciarCintaAurea() {
        const cinta = document.querySelector(".aurea-led");

        if (!cinta) return;

        function controlarCinta() {
            const desplazamiento = window.scrollY;
            const alturaDocumento = document.documentElement.scrollHeight;
            const alturaPantalla = window.innerHeight;

            const yaSalioDelInicio = desplazamiento > 50;

            const llegoAlFinal =
                desplazamiento + alturaPantalla >= alturaDocumento - 20;

            cinta.classList.toggle(
                "visible",
                yaSalioDelInicio && llegoAlFinal
            );
        }

        window.addEventListener("scroll", controlarCinta);
        window.addEventListener("resize", controlarCinta);

        controlarCinta();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", iniciarCintaAurea);
    } else {
        iniciarCintaAurea();
    }
})();