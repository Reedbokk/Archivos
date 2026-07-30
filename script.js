/* =========================================================
   PULSO GRIPS — SCRIPT.JS
   Índice:
   1. Utilidades
   2. Loader
   3. Header (scroll + menú móvil)
   4. Scroll suave / link activo
   5. Animaciones Intersection Observer
   6. Carrusel de galería
   7. Modal flotante de producto
   8. Formulario de personalización -> WhatsApp
   9. Campos condicionales del formulario
   10. Botón flotante de WhatsApp
   11. Footer (año dinámico)
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ============ 1. UTILIDADES ============ */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ============ 2. LOADER ============ */
  const pageLoader = $('#pageLoader');
  const hideLoader = () => pageLoader && pageLoader.classList.add('is-hidden');

  // Ocultar apenas el DOM está listo (no depende de fuentes/íconos externos,
  // que pueden tardar o fallar según la red del usuario).
  setTimeout(hideLoader, 400);
  // Red de seguridad: si algo lo bloquea, se oculta sí o sí.
  setTimeout(hideLoader, 2500);

  /* ============ 3. HEADER: SCROLL + MENÚ MÓVIL ============ */
  const header = $('#header');
  const menuToggle = $('#menuToggle');
  const headerNav = $('#headerNav');

  const handleHeaderScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };
  handleHeaderScroll();
  window.addEventListener('scroll', handleHeaderScroll, { passive: true });

  if (menuToggle && headerNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = headerNav.classList.toggle('is-open');
      menuToggle.classList.toggle('is-open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    $$('.header__link', headerNav).forEach(link => {
      link.addEventListener('click', () => {
        headerNav.classList.remove('is-open');
        menuToggle.classList.remove('is-open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ============ 4. SCROLL SUAVE / LINK ACTIVO ============ */
  const sections = $$('main section[id], main[id]');
  const navLinks = $$('.header__link');

  const setActiveLink = () => {
    const scrollPos = window.scrollY + 140;
    let currentId = sections[0] ? sections[0].id : '';

    sections.forEach(section => {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    });

    navLinks.forEach(link => {
      const target = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active-link', target === currentId);
    });
  };
  setActiveLink();
  window.addEventListener('scroll', setActiveLink, { passive: true });

  /* ============ 5. ANIMACIONES INTERSECTION OBSERVER ============ */
  const animatedEls = $$('[data-anim]');

  if ('IntersectionObserver' in window && animatedEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    animatedEls.forEach(el => observer.observe(el));
  } else {
    animatedEls.forEach(el => el.classList.add('in-view'));
  }

  /* ============ 6. CARRUSEL DE GALERÍA ============ */
  const track = $('#carouselTrack');
  const dotsWrap = $('#carouselDots');
  const prevBtn = $('#carouselPrev');
  const nextBtn = $('#carouselNext');

  if (track && dotsWrap) {
    const slides = $$('.carousel__slide', track);
    let current = 0;
    let autoplayId = null;
    const AUTOPLAY_MS = 4200;

    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.classList.add('carousel__dot');
      dot.setAttribute('aria-label', `Ir a la imagen ${i + 1}`);
      if (i === 0) dot.classList.add('is-active');
      dot.addEventListener('click', () => goTo(i));
      dotsWrap.appendChild(dot);
    });
    const dots = $$('.carousel__dot', dotsWrap);

    function goTo(index) {
      current = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    }

    function next() { goTo(current + 1); }
    function prev() { goTo(current - 1); }

    function startAutoplay() {
      stopAutoplay();
      autoplayId = setInterval(next, AUTOPLAY_MS);
    }
    function stopAutoplay() {
      if (autoplayId) clearInterval(autoplayId);
    }

    nextBtn && nextBtn.addEventListener('click', () => { next(); startAutoplay(); });
    prevBtn && prevBtn.addEventListener('click', () => { prev(); startAutoplay(); });

    const carouselEl = $('.carousel');
    carouselEl.addEventListener('mouseenter', stopAutoplay);
    carouselEl.addEventListener('mouseleave', startAutoplay);

    // Soporte táctil básico (swipe)
    let touchStartX = 0;
    carouselEl.addEventListener('touchstart', (e) => {
      touchStartX = e.touches[0].clientX;
      stopAutoplay();
    }, { passive: true });
    carouselEl.addEventListener('touchend', (e) => {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (deltaX > 40) prev();
      else if (deltaX < -40) next();
      startAutoplay();
    }, { passive: true });

    goTo(0);
    startAutoplay();
  }

  /* ============ 7. MODAL FLOTANTE DE PRODUCTO ============ */
  const productModal = $('#productModal');
  const modalBackdrop = $('#modalBackdrop');
  const modalClose = $('#modalClose');
  const modalImg = $('#modalImg');
  const modalTag = $('#modalTag');
  const modalTitle = $('#modalTitle');
  const modalDesc = $('#modalDesc');
  const productCards = $$('.product-card');

  let lastFocusedEl = null;

  function openProductModal(card) {
    if (!productModal) return;

    modalImg.src = card.dataset.img || '';
    modalImg.alt = card.dataset.title || '';
    modalTag.textContent = card.dataset.tag || '';
    modalTitle.textContent = card.dataset.title || '';
    modalDesc.textContent = card.dataset.desc || '';

    lastFocusedEl = document.activeElement;

    productModal.classList.add('is-open');
    productModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    modalClose && modalClose.focus();
  }

  function closeProductModal() {
    if (!productModal) return;
    productModal.classList.remove('is-open');
    productModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (lastFocusedEl) lastFocusedEl.focus();
  }

  productCards.forEach(card => {
    card.addEventListener('click', (e) => {
      // No abrir el modal si se hizo clic en el botón "Personalizar"
      if (e.target.closest('[data-no-modal]')) return;
      openProductModal(card);
    });

    // Accesibilidad: abrir con teclado (Enter / Espacio)
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-no-modal]')) {
        e.preventDefault();
        openProductModal(card);
      }
    });
  });

  modalClose && modalClose.addEventListener('click', closeProductModal);
  modalBackdrop && modalBackdrop.addEventListener('click', closeProductModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && productModal && productModal.classList.contains('is-open')) {
      closeProductModal();
    }
  });

  // Cerrar el modal al elegir "Personalizar este puño" (que navega al formulario)
  const modalCta = $('#modalCta');
  modalCta && modalCta.addEventListener('click', closeProductModal);

  /* ============ 8 & 9. FORMULARIO DE PERSONALIZACIÓN ============ */
  const form = $('#customForm');

  // Mostrar/ocultar campos condicionales (nombre / número a grabar)
  $$('[data-toggle]').forEach(radio => {
    radio.addEventListener('change', () => {
      const targetId = radio.getAttribute('data-toggle');
      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;
      const shouldShow = radio.value === 'Sí' && radio.checked;
      targetEl.hidden = !shouldShow;
      if (!shouldShow) {
        const input = $('input, textarea', targetEl);
        if (input) input.value = '';
      }
    });
  });

  const WHATSAPP_NUMBER = '5490000000000'; // TODO: reemplazar por el número real (con código de país, sin +, sin espacios)

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const getValue = (name) => {
        const el = form.elements[name];
        if (!el) return '';
        if (el instanceof RadioNodeList) {
          const checked = Array.from(el).find(item => item.checked);
          return checked ? checked.value : '';
        }
        return el.value || '';
      };

      const nombre = getValue('nombre');
      const apellido = getValue('apellido');
      const ciudad = getValue('ciudad');
      const provincia = getValue('provincia');
      const pais = getValue('pais');
      const whatsapp = getValue('whatsapp');
      const correo = getValue('correo');
      const vehiculo = getValue('vehiculo');
      const uso = getValue('uso');
      const grosor = getValue('grosor');
      const longitud = getValue('longitud');
      const colorPrincipal = getValue('colorPrincipal');
      const colorSecundario = getValue('colorSecundario');
      const colorTerciario = getValue('colorTerciario');
      const textura = getValue('textura');
      const logotipo = getValue('logotipo');
      const agregarNombre = getValue('agregarNombre');
      const campoNombre = getValue('campoNombre');
      const agregarNumero = getValue('agregarNumero');
      const campoNumero = getValue('campoNumero');
      const agregarImagen = getValue('agregarImagen');
      const descripcion = getValue('descripcion');
      const observaciones = getValue('observaciones');

      // Validación mínima
      if (!nombre || !apellido || !whatsapp) {
        alert('Por favor completá al menos tu nombre, apellido y WhatsApp para poder contactarte.');
        return;
      }

      const lineas = [
        'Hola.',
        'Quiero solicitar un presupuesto.',
        '',
        'Mis datos son:',
        '',
        `Nombre: ${nombre} ${apellido}`,
        `Ciudad: ${ciudad || '-'}`,
        `Provincia: ${provincia || '-'}`,
        `País: ${pais || '-'}`,
        `WhatsApp: ${whatsapp}`,
        `Correo: ${correo || '-'}`,
        '',
        `Vehículo: ${vehiculo}`,
        `Uso: ${uso}`,
        `Grosor: ${grosor}`,
        `Longitud: ${longitud}`,
        `Colores: Principal ${colorPrincipal} / Secundario ${colorSecundario} / Terciario ${colorTerciario}`,
        `Textura: ${textura}`,
        `Logotipo: ${logotipo}`,
        `Nombre grabado: ${agregarNombre}${agregarNombre === 'Sí' && campoNombre ? ` (${campoNombre})` : ''}`,
        `Número grabado: ${agregarNumero}${agregarNumero === 'Sí' && campoNumero ? ` (${campoNumero})` : ''}`,
        `Imagen adicional: ${agregarImagen}`,
        '',
        'Descripción:',
        descripcion || '-',
        '',
        'Observaciones:',
        observaciones || '-',
        '',
        'Gracias.'
      ];

      const mensaje = lineas.join('\n');
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ============ 10. BOTÓN FLOTANTE DE WHATSAPP ============ */
  const whatsappFloat = $('#whatsappFloat');
  if (whatsappFloat) {
    whatsappFloat.addEventListener('click', (e) => {
      e.preventDefault();
      const empresa = 'PULSO Grips';
      const mensaje = `Gracias por comunicarte con ${empresa}. Somos especialistas en fabricar puños personalizados para motos y bicicletas. Contanos cómo te gustaría diseñarlos y con gusto te ayudaremos.`;
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ============ 11. FOOTER: AÑO DINÁMICO ============ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});