<?php
declare(strict_types=1);

// Reenvía /api/* al backend de Railway preservando método, headers, body y cookies.
$path   = preg_replace('#^/api#', '', $_SERVER['REDIRECT_URL'] ?? '/');
$qs     = ($_SERVER['QUERY_STRING'] ?? '') !== '' ? '?' . $_SERVER['QUERY_STRING'] : '';
$target = 'https://aventura-huillin.up.railway.app/api' . $path . $qs;

$method = $_SERVER['REQUEST_METHOD'];
$body   = in_array($method, ['POST', 'PUT', 'PATCH', 'DELETE'], true)
            ? file_get_contents('php://input')
            : null;

// Reenviar solo los headers necesarios
$forward = [];
foreach (getallheaders() as $name => $value) {
    $lower = strtolower($name);
    if ($lower === 'content-type' || $lower === 'x-requested-with' || $lower === 'cookie') {
        $forward[] = "$name: $value";
    }
}

$ch = curl_init();
curl_setopt_array($ch, [
    CURLOPT_URL            => $target,
    CURLOPT_CUSTOMREQUEST  => $method,
    CURLOPT_POSTFIELDS     => $body,
    CURLOPT_HTTPHEADER     => $forward,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HEADER         => true,
    CURLOPT_FOLLOWLOCATION => false,
    CURLOPT_TIMEOUT        => 30,
]);

$raw     = curl_exec($ch);
$hdrSize = curl_getinfo($ch, CURLINFO_HEADER_SIZE);
$status  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error   = curl_error($ch);
curl_close($ch);

if ($error || $raw === false) {
    http_response_code(502);
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Error de conexión con el servidor']);
    exit;
}

$respHeaders = substr($raw, 0, $hdrSize);
$respBody    = substr($raw, $hdrSize);

http_response_code($status);

// Reenviar Set-Cookie y Content-Type de Railway al navegador
foreach (explode("\r\n", $respHeaders) as $h) {
    if (preg_match('/^(Content-Type|Set-Cookie|Cache-Control):/i', $h)) {
        header($h, false);
    }
}

echo $respBody;
