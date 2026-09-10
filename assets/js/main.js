/**
 * ==========================================================================
 * FACHOLA TRANSPORTE CORPORATIVO - CORE LOGIC & EVENT DISPATCHER
 * Estándar de ingeniería y seguridad por Daniel Rocha
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  initFormHandling();
  initAnalyticsTracking();
  initSmoothScroll();
});

/**
 * Gestión y Validación Segura del Formulario de Captura
 */
function initFormHandling() {
  const form = document.getElementById('leadCaptureForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // 1. Verificación Honeypot (Anti-Bot sin fricción)
    const honeypot = document.getElementById('website_hp');
    if (honeypot && honeypot.value.trim() !== '') {
      console.warn('Bot detectado mediante trampa honeypot.');
      showFormFeedback(true, '¡Solicitud recibida con éxito! Un especialista en movilidad corporativa se contactará en menos de 15 minutos.');
      form.reset();
      return;
    }

    // 2. Validación nativa de Bootstrap
    if (!form.checkValidity()) {
      e.stopPropagation();
      form.classList.add('was-validated');
      return;
    }

    // 3. Extracción y sanitización básica de datos
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Procesando auditoría...';

    const formData = {
      nombre: sanitizeInput(document.getElementById('nombreCompleto').value),
      email: sanitizeInput(document.getElementById('correoCorp').value),
      telefono: sanitizeInput(document.getElementById('telefonoWhatsapp').value),
      empresa: sanitizeInput(document.getElementById('nombreEmpresa').value),
      cargo: sanitizeInput(document.getElementById('cargoEmpresa').value),
      volumen: sanitizeInput(document.getElementById('volumenPersonal').value),
      zona: sanitizeInput(document.getElementById('zonaIndustrial').value),
      website_hp: honeypot ? honeypot.value : '',
      timestamp: new Date().toISOString()
    };

    try {
      // Disparo de evento analítico de conversión MarOps (GTM / GA4)
      trackEvent('lp_audit_form_submit', {
        empresa: formData.empresa,
        cargo: formData.cargo,
        volumen: formData.volumen,
        zona: formData.zona
      });

      // 4. Envío al controlador PHP seguro (send-mail.php)
      const response = await fetch('https://www.tanzanitabranding.com/clients/send-mail.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (response.ok && result.success) {
        showFormFeedback(true, result.message || '¡Solicitud recibida con éxito! Un especialista en movilidad corporativa se contactará en menos de 15 minutos.');
        form.reset();
        form.classList.remove('was-validated');
      } else {
        throw new Error(result.message || 'Error en el servidor al enviar el correo.');
      }
    } catch (error) {
      console.error('Error al procesar la solicitud:', error);
      showFormFeedback(false, 'No se pudo enviar el correo en este momento. Por favor contáctanos directamente vía WhatsApp.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  });
}

/**
 * Sanitización de cadenas para mitigar inyecciones en el DOM
 */
function sanitizeInput(str) {
  if (!str) return '';
  return str.replace(/[&<>"']/g, (match) => {
    const escapeMap = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    };
    return escapeMap[match];
  }).trim();
}

/**
 * Feedback visual en la interfaz del formulario
 */
function showFormFeedback(isSuccess, message) {
  const alertContainer = document.getElementById('formFeedbackAlert');
  if (!alertContainer) return;

  alertContainer.className = `alert ${isSuccess ? 'alert-success' : 'alert-danger'} mt-3`;
  alertContainer.textContent = message;
  alertContainer.classList.remove('d-none');
  alertContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

/**
 * Seguimiento de Eventos MarOps (Google Tag Manager / GA4)
 */
function initAnalyticsTracking() {
  const heroCta = document.getElementById('heroCtaPrimary');
  if (heroCta) {
    heroCta.addEventListener('click', () => {
      trackEvent('lp_hero_cta_click', { cta_location: 'hero_section' });
    });
  }

  const brochureCta = document.getElementById('heroCtaSecondary');
  if (brochureCta) {
    brochureCta.addEventListener('click', () => {
      trackEvent('lp_brochure_download', { asset_id: 'LP-TRANSPORTE-ACT-V1' });
    });
  }
}

function trackEvent(eventName, params = {}) {
  if (window.dataLayer) {
    window.dataLayer.push({
      event: eventName,
      ...params
    });
  } else if (typeof gtag === 'function') {
    gtag('event', eventName, params);
  }
  console.log(`[Analytics Event] ${eventName}:`, params);
}

/**
 * Smooth scroll para anclas internas
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}
