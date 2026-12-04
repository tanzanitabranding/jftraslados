/**
 * ============================================================================
 * JAVIER FACHOLA TRASLADOS - PROCESAMIENTO AJAX DE FORMULARIO B2B
 * ============================================================================
 */
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('leadCaptureForm');
  const feedbackAlert = document.getElementById('formFeedbackAlert');

  if (!form || !feedbackAlert) return;

  const submitBtn = form.querySelector('button[type="submit"]');
  const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';

  const showFeedback = (type, message) => {
    feedbackAlert.className = `alert alert-${type} mt-3`;
    feedbackAlert.textContent = message;
    feedbackAlert.classList.remove('d-none');
    feedbackAlert.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const setLoading = (isLoading) => {
    if (!submitBtn) return;
    submitBtn.disabled = isLoading;
    submitBtn.innerHTML = isLoading
    ? '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span> Enviando solicitud...'
    : originalBtnHtml;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    feedbackAlert.classList.add('d-none');

    // Validación visual nativa de Bootstrap 5
    if (!form.checkValidity()) {
      event.stopPropagation();
      form.classList.add('was-validated');
                        showFeedback('warning', 'Por favor completa todos los campos obligatorios antes de enviar.');
      return;
    }

    const payload = {
      website_hp: document.getElementById('website_hp')?.value.trim() || '',
                        nombre: document.getElementById('nombreCompleto')?.value.trim() || '',
                        email: document.getElementById('correoCorp')?.value.trim() || '',
                        telefono: document.getElementById('telefonoWhatsapp')?.value.trim() || '',
                        empresa: document.getElementById('nombreEmpresa')?.value.trim() || '',
                        cargo: document.getElementById('cargoEmpresa')?.value || '',
                        volumen: document.getElementById('volumenPersonal')?.value || '',
                        zona: document.getElementById('zonaIndustrial')?.value.trim() || '',
    };

    setLoading(true);

    try {
      const response = await fetch('https://tanzanitabranding.com/userphp/jftraslados/send-mail.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        const errorMsg =
        result?.message ||
        'No pudimos procesar tu solicitud en este momento. Por favor contáctanos vía WhatsApp.';
          showFeedback('danger', errorMsg);
          return;
      }

      const whatsappText = [
        'Hola, solicito cotización corporativa:',
        `• Empresa: ${payload.empresa}`,
        `• Nombre: ${payload.nombre} (${payload.cargo})`,
                        `• Email: ${payload.email}`,
                        `• Teléfono: ${payload.telefono}`,
                        `• Personal: ${payload.volumen}`,
                        `• Zona: ${payload.zona}`,
      ].join('\n');

      const whatsappUrl = `https://wa.me/59891060469?text=${encodeURIComponent(whatsappText)}`;

      feedbackAlert.className = 'alert alert-success mt-3';
      feedbackAlert.innerHTML = `
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2">
      <span>${result.message}</span>
      <a href="${whatsappUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-success btn-sm fw-semibold text-nowrap">
      <i class="bi bi-whatsapp me-1"></i> Enviar también por WhatsApp
      </a>
      </div>
      `;
      feedbackAlert.classList.remove('d-none');

      // Intenta abrir WhatsApp automáticamente tras el envío del correo
      window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

      form.reset();
                        form.classList.remove('was-validated');

                        // Mantener marcado el checkbox de privacidad por defecto tras el reset
                        const checkPrivacidad = document.getElementById('checkPrivacidad');
      if (checkPrivacidad) checkPrivacidad.checked = true;
    } catch (error) {
      console.error('Error en envío AJAX:', error);
      showFeedback(
        'danger',
        'Error de conexión con el servidor. Verifica tu internet o escríbenos por WhatsApp.'
      );
    } finally {
      setLoading(false);
    }
  });
});
