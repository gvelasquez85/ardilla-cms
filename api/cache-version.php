<?php
header('Content-Type: application/json; charset=UTF-8');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$base = dirname(__DIR__);
$override = $base . '/.cache-version';
$tracked = [
  $base . '/content.json',
  $base . '/templates/home.html',
  $base . '/js/template-engine.js',
  $base . '/js/site-cache.js',
  $base . '/api/save.php'
];

function current_version($tracked, $override) {
  $latest = 0;
  $files = [];
  foreach ($tracked as $path) {
    if (file_exists($path)) {
      $mtime = filemtime($path);
      $files[] = ['path' => ltrim(str_replace(dirname(__DIR__) . '/', '', $path), '/'), 'mtime' => $mtime];
      if ($mtime > $latest) $latest = $mtime;
    }
  }
  if (file_exists($override)) {
    $latest = max($latest, (int)trim(@file_get_contents($override)));
  }
  if ($latest <= 0) $latest = time();
  return [$latest, $files];
}

function bump($override, $current) {
  $next = max(time(), (int)$current + 1);
  file_put_contents($override, (string)$next, LOCK_EX);
  return $next;
}

list($version, $files) = current_version($tracked, $override);

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
  $token = $_SERVER['HTTP_X_CMS_TOKEN'] ?? $_GET['token'] ?? '';
  if ($token !== 'demo') {
    http_response_code(401);
    echo json_encode(['error' => 'Unauthorized']);
    exit;
  }

  $input = json_decode(file_get_contents('php://input'), true);
  $action = $input['action'] ?? 'bump';
  if ($action === 'bump' || $action === 'refresh') {
    $version = bump($override, $version);
    echo json_encode([
      'ok' => true,
      'version' => (string)$version,
      'updated_at' => gmdate(DATE_ATOM, $version),
      'files' => $files
    ], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
    exit;
  }

  http_response_code(400);
  echo json_encode(['error' => 'Invalid action']);
  exit;
}

echo json_encode([
  'version' => (string)$version,
  'updated_at' => gmdate(DATE_ATOM, $version),
  'files' => $files
], JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
