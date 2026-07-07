<?php
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$base = dirname(__DIR__);
$secret = 'demo';

function fail($code, $message) {
  http_response_code($code);
  echo json_encode(['error' => $message], JSON_UNESCAPED_UNICODE);
  exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  fail(405, 'Method not allowed');
}

$token = $_SERVER['HTTP_X_CMS_TOKEN'] ?? $_GET['token'] ?? '';
if ($token !== $secret) {
  fail(401, 'Unauthorized');
}

$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (json_last_error() !== JSON_ERROR_NONE || !is_array($data)) {
  fail(400, 'Invalid JSON');
}

$content = $data['data'] ?? null;
if (!is_array($content) || empty($content)) {
  fail(400, 'Invalid content payload');
}

$target = $base . '/content.json';
$result = file_put_contents($target, json_encode($content, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
if ($result === false) {
  fail(500, 'Failed to write content.json');
}

touch($base . '/.cache-version');
$current = (string) max(time(), file_exists($base . '/.cache-version') ? (int)trim(@file_get_contents($base . '/.cache-version')) : 0);
file_put_contents($base . '/.cache-version', $current, LOCK_EX);

echo json_encode(['ok' => true, 'bytes' => $result, 'version' => $current], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
