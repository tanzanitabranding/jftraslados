<?php
/**
 * ==========================================================================
 * FACHOLA TRANSPORTE - CONTROLADOR DE ENVÍO SEGURO DE PROSPECTOS (LEADS)
 * Estándar de ingeniería y sanitización por Daniel Rocha
 * ==========================================================================
 */

header('Content-Type: application/json; charset=utf-8');

// Configuración de orígenes permitidos (CORS)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

// --------------------------------------------------------------------------
// 1. CONFIGURACIÓN DE DESTINATARIOS
// --------------------------------------------------------------------------
// Aquí defines la casilla que recibirá todas las solicitudes de auditoría y cotización:
$destinatario_principal = 'contacto@javierfachola.com'; 
$copia_agencia          = 'tanzanitabranding@gmail.com'; // Opcional: copia para el equipo de Tanzanita

// --------------------------------------------------------------------------
// 2. LECTURA Y SANITIZACIÓN DE DATOS (JSON o POST tradicional)
// --------------------------------------------------------------------------
$inputJSON = file_get_contents('php://input');
$data = json_decode($inputJSON, true);

if (!$data) {
    $data = $_POST;
}

// Validación Anti-Spam: Verificación Honeypot
if (!empty($data['website_hp'])) {
    // Si el campo trampa tiene contenido, es un bot. Respondemos éxito falso para neutralizarlo.
    echo json_encode(['success' => true, 'message' => 'Solicitud procesada correctamente']);
    exit;
}

// Extracción y sanitización estricta de variables
$nombre    = filter_var(trim($data['nombre'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$email     = filter_var(trim($data['email'] ?? ''), FILTER_SANITIZE_EMAIL);
$telefono  = filter_var(trim($data['telefono'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$empresa   = filter_var(trim($data['empresa'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$cargo     = filter_var(trim($data['cargo'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$volumen   = filter_var(trim($data['volumen'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);
$zona      = filter_var(trim($data['zona'] ?? ''), FILTER_SANITIZE_SPECIAL_CHARS);

// Validaciones obligatorias
if (empty($nombre) || empty($email) || !filter_var($email, FILTER_VALIDATE_EMAIL) || empty($telefono) || empty($empresa)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Por favor completa todos los campos requeridos con datos válidos.']);
    exit;
}

// --------------------------------------------------------------------------
// 3. CONSTRUCCIÓN DEL CORREO CORPORATIVO (FORMATO HTML)
// --------------------------------------------------------------------------
$asunto = "🚀 Nuevo Lead B2B: Solicitud de Auditoría de Rutas — " . $empresa;

$cuerpo_html = "
<!DOCTYPE html>
<html lang='es'>
<head>
  <meta charset='UTF-8'>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; background-color: #f8fafc; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0; overflow: hidden; }
    .header { background: #0f2b48; color: #ffffff; padding: 20px; text-align: center; }
    .content { padding: 25px; }
    .field-row { margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid #f1f5f9; }
    .field-label { font-weight: bold; color: #0f2b48; font-size: 13px; text-transform: uppercase; }
    .field-value { font-size: 15px; margin-top: 4px; color: #334155; }
    .footer { background: #f1f5f9; padding: 15px; text-align: center; font-size: 12px; color: #64748b; }
    .badge-urgent { background: #f59e0b; color: #ffffff; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 11px; }
  </style>
</head>
<body>
  <div class='container'>
    <div class='header'>
      <h2 style='margin:0;'>JAVIER FACHOLA</h2>
      <p style='margin:5px 0 0; font-size: 14px;'>Solicitud de Auditoría de Rutas y Cotización B2B</p>
    </div>
    <div class='content'>
      <p><span class='badge-urgent'>SLA &lt; 15 MINUTOS</span> Un cliente corporativo ha solicitado cotización desde la landing page:</p>
      
      <div class='field-row'>
        <div class='field-label'>Empresa:</div>
        <div class='field-value'><strong>{$empresa}</strong></div>
      </div>
      <div class='field-row'>
        <div class='field-label'>Contacto:</div>
        <div class='field-value'>{$nombre} ({$cargo})</div>
      </div>
      <div class='field-row'>
        <div class='field-label'>Correo Corporativo:</div>
        <div class='field-value'><a href='mailto:{$email}'>{$email}</a></div>
      </div>
      <div class='field-row'>
        <div class='field-label'>Teléfono / WhatsApp:</div>
        <div class='field-value'><a href='https://wa.me/" . preg_replace('/[^0-9]/', '', $telefono) . "'>{$telefono}</a></div>
      </div>
      <div class='field-row'>
        <div class='field-label'>Volumen de Personal:</div>
        <div class='field-value'>{$volumen}</div>
      </div>
      <div class='field-row'>
        <div class='field-label'>Zona Industrial / Parque:</div>
        <div class='field-value'>{$zona}</div>
      </div>
      <div class='field-row'>
        <div class='field-label'>Fecha y Hora de Recepción:</div>
        <div class='field-value'>" . date('d/m/Y H:i:s') . " (Hora Local)</div>
      </div>
    </div>
    <div class='footer'>
      Este mensaje fue generado automáticamente por la Landing Page de Javier Fachola Transporte.<br>
      Estrategia y Desarrollo por Tanzanita Branding.
    </div>
  </div>
</body>
</html>
";

// Cabeceras del correo
$cabeceras  = "MIME-Version: 1.0\r\n";
$cabeceras .= "Content-type: text/html; charset=utf-8\r\n";
$cabeceras .= "From: Web Javier Fachola <no-reply@" . ($_SERVER['SERVER_NAME'] ?? 'javierfachola.com') . ">\r\n";
$cabeceras .= "Reply-To: {$email}\r\n";
if (!empty($copia_agencia)) {
    $cabeceras .= "Cc: {$copia_agencia}\r\n";
}

// --------------------------------------------------------------------------
// 4. DESPACHO DEL MENSAJE
// --------------------------------------------------------------------------
$enviado = @mail($destinatario_principal, $asunto, $cuerpo_html, $cabeceras);

if ($enviado) {
    echo json_encode([
        'success' => true,
        'message' => '¡Solicitud recibida con éxito! Un especialista en movilidad corporativa se contactará en menos de 15 minutos.'
    ]);
} else {
    // Si la función mail() del servidor no está habilitada o falla
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Error al despachar el correo desde el servidor. Por favor contáctanos vía WhatsApp.'
    ]);
}
