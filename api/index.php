<?php
/**
 * ============================================================================
 * LILI CODE — API Ligera de Métricas Online, Descargas y Tablón Comunitario
 * ============================================================================
 * Diseñada para Hosting Web con PHP (cPanel / Apache / LiteSpeed) sin
 * configuración manual ("subir carpeta y listo"):
 *  - Auto-crea almacenamiento protegido en `api/storage/` con SQLite (`PDO`)
 *    y respaldo automático en JSON bloqueado (`flock`) si SQLite no estuviera
 *    habilitado en el servidor.
 *  - Privacidad escolar por diseño: nunca almacena direcciones IP reales,
 *    correos electrónicos ni datos sensibles de estudiantes (usa hashes SHA-256
 *    anónimos con sal local).
 *  - Moderación y métricas detalladas protegidas con clave de administrador
 *    (`password_hash` + token firmado HMAC-SHA256 compatible con CGI/FastCGI).
 * ============================================================================
 */
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

// Permitir peticiones del mismo sitio o embebidos de Lili Code
$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';
header('Access-Control-Allow-Origin: ' . $origin);
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Lili-Admin-Token');

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// --- Utilidades de respuesta JSON ---
function respondJson(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST ?: [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : ($_POST ?: []);
}

function cleanText(string $value, int $maxLen): string
{
    $trimmed = trim(str_replace(["\r\n", "\r"], "\n", $value));
    // Eliminar caracteres de control excepto saltos de línea y tabulación
    $cleaned = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $trimmed);
    if ($cleaned === null) {
        $cleaned = $trimmed;
    }
    if (function_exists('mb_substr')) {
        return mb_substr($cleaned, 0, $maxLen, 'UTF-8');
    }
    return substr($cleaned, 0, $maxLen);
}

function textLength(string $value): int
{
    if (function_exists('mb_strlen')) {
        return mb_strlen($value, 'UTF-8');
    }
    return strlen($value);
}

// --- Inicialización del directorio protegido `storage/` ---
$envStorage = getenv('LILI_STORAGE_DIR');
$storageDir = ($envStorage !== false && trim($envStorage) !== '')
    ? rtrim($envStorage, "/\\")
    : (__DIR__ . DIRECTORY_SEPARATOR . 'storage');

if (!is_dir($storageDir)) {
    @mkdir($storageDir, 0755, true);
}

$htaccessPath = $storageDir . DIRECTORY_SEPARATOR . '.htaccess';
if (!file_exists($htaccessPath)) {
    @file_put_contents(
        $htaccessPath,
        "# Proteger base de datos SQLite y llaves locales\n" .
        "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n" .
        "<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n"
    );
}

$indexGuardPath = $storageDir . DIRECTORY_SEPARATOR . 'index.html';
if (!file_exists($indexGuardPath)) {
    @file_put_contents($indexGuardPath, "<!DOCTYPE html><title>Acceso restringido</title>");
}

$secretPath = $storageDir . DIRECTORY_SEPARATOR . 'secret.key';
if (!file_exists($secretPath)) {
    try {
        $randomKey = bin2hex(random_bytes(32));
    } catch (Throwable $e) {
        $randomKey = hash('sha256', uniqid('lili_', true) . microtime(true));
    }
    @file_put_contents($secretPath, $randomKey);
}
$installationSecret = trim((string) @file_get_contents($secretPath));
if ($installationSecret === '') {
    $installationSecret = hash('sha256', __DIR__ . '|lili-fallback-secret');
}

function getVisitorHash(string $secret, string $sessionId = ''): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $ua = substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 120);
    $seed = $sessionId !== '' ? ($ip . '|' . $sessionId) : ($ip . '|' . $ua);
    return substr(hash_hmac('sha256', $seed, $secret), 0, 32);
}

function getIpRateHash(string $secret): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return substr(hash_hmac('sha256', 'ip|' . $ip, $secret), 0, 32);
}

// --- Tokens firmados HMAC para administración (sin depender de sesiones PHP de servidor) ---
function createAdminToken(string $secret, string $passwordHash): string
{
    $exp = time() + (12 * 3600); // 12 horas
    $fingerprint = substr(hash('sha256', $passwordHash), 0, 16);
    $payload = base64_encode((string) json_encode(['exp' => $exp, 'fp' => $fingerprint]));
    $sig = hash_hmac('sha256', $payload, $secret);
    return $payload . '.' . $sig;
}

function verifyAdminToken(string $token, string $secret, ?string $passwordHash): bool
{
    if ($token === '' || $passwordHash === null || $passwordHash === '') {
        return false;
    }
    $parts = explode('.', $token, 2);
    if (count($parts) !== 2) {
        return false;
    }
    [$payload, $sig] = $parts;
    $expected = hash_hmac('sha256', $payload, $secret);
    if (!hash_equals($expected, $sig)) {
        return false;
    }
    $decoded = json_decode((string) base64_decode($payload, true), true);
    if (!is_array($decoded) || empty($decoded['exp']) || (int) $decoded['exp'] < time()) {
        return false;
    }
    $fingerprint = substr(hash('sha256', $passwordHash), 0, 16);
    return isset($decoded['fp']) && hash_equals($fingerprint, (string) $decoded['fp']);
}

function extractAdminTokenFromRequest(array $body): string
{
    if (!empty($_SERVER['HTTP_X_LILI_ADMIN_TOKEN'])) {
        return trim((string) $_SERVER['HTTP_X_LILI_ADMIN_TOKEN']);
    }
    $auth = $_SERVER['HTTP_AUTHORIZATION'] ?? ($_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '');
    if (is_string($auth) && preg_match('/^Bearer\s+(.+)$/i', trim($auth), $m)) {
        return trim($m[1]);
    }
    if (!empty($body['adminToken']) && is_string($body['adminToken'])) {
        return trim($body['adminToken']);
    }
    if (!empty($_GET['adminToken']) && is_string($_GET['adminToken'])) {
        return trim((string) $_GET['adminToken']);
    }
    return '';
}

// ============================================================================
// CAPA DE PERSISTENCIA: SQLite (PDO) con respaldo JSON automático
// ============================================================================

interface PortalStore
{
    public function getSetting(string $key): ?string;
    public function setSetting(string $key, string $value): void;
    public function checkRateLimit(string $bucket, string $actorHash, int $maxHits, int $windowSec): bool;
    public function recordEvent(string $event, string $target, string $sessionHash, string $visitorHash): bool;
    public function getPublicStats(): array;
    public function getDetailedMetrics(): array;
    public function listPosts(string $filter, int $limit, bool $includeHidden): array;
    public function createPost(array $post): array;
    public function votePost(int $postId, string $voterHash): ?array;
    public function moderatePost(int $postId, string $op, array $data): ?array;
    public function saveSharedSnippet(array $snippet): string;
    public function getSharedSnippet(string $slug): ?array;
}

final class SqlitePortalStore implements PortalStore
{
    private PDO $pdo;

    public function __construct(string $dbPath)
    {
        $this->pdo = new PDO('sqlite:' . $dbPath, null, null, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        ]);
        $this->pdo->exec('PRAGMA journal_mode = WAL;');
        $this->pdo->exec('PRAGMA busy_timeout = 5000;');
        $this->pdo->exec('PRAGMA foreign_keys = ON;');
        $this->initSchema();
    }

    private function initSchema(): void
    {
        $this->pdo->exec("
            CREATE TABLE IF NOT EXISTS settings (
                k TEXT PRIMARY KEY,
                v TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS rate_limits (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                bucket TEXT NOT NULL,
                actor_hash TEXT NOT NULL,
                ts INTEGER NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_rate_lookup ON rate_limits(bucket, actor_hash, ts);

            CREATE TABLE IF NOT EXISTS metrics_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                target_label TEXT NOT NULL DEFAULT '',
                session_hash TEXT NOT NULL,
                visitor_hash TEXT NOT NULL,
                day_date TEXT NOT NULL,
                created_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_metrics_type ON metrics_events(event_type);
            CREATE INDEX IF NOT EXISTS idx_metrics_day ON metrics_events(day_date);
            CREATE INDEX IF NOT EXISTS idx_metrics_session_day ON metrics_events(event_type, session_hash, day_date);

            CREATE TABLE IF NOT EXISTS board_posts (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL DEFAULT 'comentario',
                author TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'estudiante',
                message TEXT NOT NULL,
                code_context TEXT NOT NULL DEFAULT '',
                app_version TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'abierto',
                admin_reply TEXT NOT NULL DEFAULT '',
                admin_replied_at TEXT NOT NULL DEFAULT '',
                votes INTEGER NOT NULL DEFAULT 0,
                is_hidden INTEGER NOT NULL DEFAULT 0,
                author_hash TEXT NOT NULL DEFAULT '',
                created_at TEXT NOT NULL
            );
            CREATE INDEX IF NOT EXISTS idx_board_visible ON board_posts(is_hidden, kind, id DESC);

            CREATE TABLE IF NOT EXISTS board_votes (
                post_id INTEGER NOT NULL,
                voter_hash TEXT NOT NULL,
                created_at TEXT NOT NULL,
                PRIMARY KEY (post_id, voter_hash),
                FOREIGN KEY (post_id) REFERENCES board_posts(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS shared_snippets (
                slug TEXT PRIMARY KEY,
                file_name TEXT NOT NULL,
                code TEXT NOT NULL,
                libraries_json TEXT NOT NULL DEFAULT '[]',
                auto_run INTEGER NOT NULL DEFAULT 0,
                views INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );
        ");
    }

    public function getSetting(string $key): ?string
    {
        $st = $this->pdo->prepare('SELECT v FROM settings WHERE k = :k LIMIT 1');
        $st->execute([':k' => $key]);
        $row = $st->fetch();
        return $row ? (string) $row['v'] : null;
    }

    public function setSetting(string $key, string $value): void
    {
        $now = gmdate('Y-m-d\TH:i:s\Z');
        $st = $this->pdo->prepare('
            INSERT INTO settings (k, v, updated_at) VALUES (:k, :v, :u)
            ON CONFLICT(k) DO UPDATE SET v = excluded.v, updated_at = excluded.updated_at
        ');
        $st->execute([':k' => $key, ':v' => $value, ':u' => $now]);
    }

    public function checkRateLimit(string $bucket, string $actorHash, int $maxHits, int $windowSec): bool
    {
        $now = time();
        $cutoff = $now - $windowSec;
        // Limpieza ligera ocasional
        $del = $this->pdo->prepare('DELETE FROM rate_limits WHERE ts < :cutoff');
        $del->execute([':cutoff' => $now - 3600]);

        $st = $this->pdo->prepare('SELECT COUNT(*) AS c FROM rate_limits WHERE bucket = :b AND actor_hash = :a AND ts >= :c');
        $st->execute([':b' => $bucket, ':a' => $actorHash, ':c' => $cutoff]);
        $count = (int) (($st->fetch()['c']) ?? 0);
        if ($count >= $maxHits) {
            return false;
        }

        $ins = $this->pdo->prepare('INSERT INTO rate_limits (bucket, actor_hash, ts) VALUES (:b, :a, :ts)');
        $ins->execute([':b' => $bucket, ':a' => $actorHash, ':ts' => $now]);
        return true;
    }

    public function recordEvent(string $event, string $target, string $sessionHash, string $visitorHash): bool
    {
        $day = gmdate('Y-m-d');
        $now = gmdate('Y-m-d\TH:i:s\Z');

        // Deduplicar inicio de sesión una vez por sesión/día para no inflar visitas con F5
        if ($event === 'session_start') {
            $chk = $this->pdo->prepare('
                SELECT id FROM metrics_events
                WHERE event_type = :e AND session_hash = :s AND day_date = :d
                LIMIT 1
            ');
            $chk->execute([':e' => 'session_start', ':s' => $sessionHash, ':d' => $day]);
            if ($chk->fetch()) {
                return false;
            }
        }

        $ins = $this->pdo->prepare('
            INSERT INTO metrics_events (event_type, target_label, session_hash, visitor_hash, day_date, created_at)
            VALUES (:e, :t, :s, :v, :d, :c)
        ');
        $ins->execute([
            ':e' => $event,
            ':t' => $target,
            ':s' => $sessionHash,
            ':v' => $visitorHash,
            ':d' => $day,
            ':c' => $now,
        ]);
        return true;
    }

    public function getPublicStats(): array
    {
        $runs = (int) $this->pdo->query("
            SELECT COUNT(*) FROM metrics_events WHERE event_type IN ('program_run', 'player_run')
        ")->fetchColumn();

        $downloads = (int) $this->pdo->query("
            SELECT COUNT(*) FROM metrics_events WHERE event_type LIKE 'download_%'
        ")->fetchColumn();

        $visitors = (int) $this->pdo->query("
            SELECT COUNT(DISTINCT session_hash) FROM metrics_events
        ")->fetchColumn();

        $posts = (int) $this->pdo->query("
            SELECT COUNT(*) FROM board_posts WHERE is_hidden = 0
        ")->fetchColumn();

        return [
            'totalRuns' => $runs,
            'totalDownloads' => $downloads,
            'totalVisitors' => $visitors,
            'totalPosts' => $posts,
        ];
    }

    public function getDetailedMetrics(): array
    {
        $public = $this->getPublicStats();

        $uniqueVisitors = (int) $this->pdo->query("
            SELECT COUNT(DISTINCT visitor_hash) FROM metrics_events
        ")->fetchColumn();

        $byEventRows = $this->pdo->query("
            SELECT event_type, COUNT(*) AS total
            FROM metrics_events
            GROUP BY event_type
            ORDER BY total DESC
        ")->fetchAll();

        $byEvent = [];
        foreach ($byEventRows as $r) {
            $byEvent[(string) $r['event_type']] = (int) $r['total'];
        }

        $topExamples = $this->pdo->query("
            SELECT target_label AS label, COUNT(*) AS total
            FROM metrics_events
            WHERE event_type = 'example_open' AND target_label != ''
            GROUP BY target_label
            ORDER BY total DESC
            LIMIT 8
        ")->fetchAll();

        $targetDownloads = $this->pdo->query("
            SELECT target_label AS label, COUNT(*) AS total
            FROM metrics_events
            WHERE event_type IN ('download_target', 'target_view') AND target_label != ''
            GROUP BY target_label
            ORDER BY total DESC
            LIMIT 8
        ")->fetchAll();

        // Serie diaria de los últimos 14 días
        $startDay = gmdate('Y-m-d', time() - (13 * 86400));
        $dailyRows = $this->pdo->prepare("
            SELECT
                day_date,
                SUM(CASE WHEN event_type = 'session_start' THEN 1 ELSE 0 END) AS sessions,
                SUM(CASE WHEN event_type IN ('program_run', 'player_run') THEN 1 ELSE 0 END) AS runs,
                SUM(CASE WHEN event_type LIKE 'download_%' THEN 1 ELSE 0 END) AS downloads
            FROM metrics_events
            WHERE day_date >= :start
            GROUP BY day_date
            ORDER BY day_date ASC
        ");
        $dailyRows->execute([':start' => $startDay]);
        $mapDaily = [];
        foreach ($dailyRows->fetchAll() as $row) {
            $mapDaily[(string) $row['day_date']] = [
                'date' => (string) $row['day_date'],
                'sessions' => (int) $row['sessions'],
                'runs' => (int) $row['runs'],
                'downloads' => (int) $row['downloads'],
            ];
        }

        $dailySeries = [];
        for ($i = 13; $i >= 0; $i--) {
            $d = gmdate('Y-m-d', time() - ($i * 86400));
            $dailySeries[] = $mapDaily[$d] ?? [
                'date' => $d,
                'sessions' => 0,
                'runs' => 0,
                'downloads' => 0,
            ];
        }

        $openErrors = (int) $this->pdo->query("
            SELECT COUNT(*) FROM board_posts WHERE kind = 'error' AND status != 'resuelto' AND is_hidden = 0
        ")->fetchColumn();

        $resolvedErrors = (int) $this->pdo->query("
            SELECT COUNT(*) FROM board_posts WHERE kind = 'error' AND status = 'resuelto' AND is_hidden = 0
        ")->fetchColumn();

        $totalComments = (int) $this->pdo->query("
            SELECT COUNT(*) FROM board_posts WHERE kind = 'comentario' AND is_hidden = 0
        ")->fetchColumn();

        return [
            'totals' => [
                'onlineSessions' => (int) ($byEvent['session_start'] ?? $public['totalVisitors']),
                'uniqueVisitors' => $uniqueVisitors,
                'programRuns' => (int) ($byEvent['program_run'] ?? 0),
                'playerRuns' => (int) ($byEvent['player_run'] ?? 0),
                'totalRuns' => $public['totalRuns'],
                'totalDownloads' => $public['totalDownloads'],
                'openErrors' => $openErrors,
                'resolvedErrors' => $resolvedErrors,
                'totalComments' => $totalComments,
                'sharedLinks' => (int) ($byEvent['share_create'] ?? 0),
                'pwaInstalls' => (int) ($byEvent['pwa_install'] ?? 0),
            ],
            'downloadsByType' => [
                'lili' => (int) ($byEvent['download_lili'] ?? 0),
                'target' => (int) ($byEvent['download_target'] ?? 0),
                'html' => (int) ($byEvent['download_html'] ?? 0),
                'runtime' => (int) ($byEvent['download_runtime'] ?? 0),
                'db' => (int) ($byEvent['download_db'] ?? 0),
                'history' => (int) ($byEvent['download_history'] ?? 0),
            ],
            'byEvent' => $byEvent,
            'topExamples' => array_map(fn($r) => ['label' => (string) $r['label'], 'total' => (int) $r['total']], $topExamples),
            'topLanguages' => array_map(fn($r) => ['label' => (string) $r['label'], 'total' => (int) $r['total']], $targetDownloads),
            'dailySeries' => $dailySeries,
            'engine' => 'sqlite',
        ];
    }

    public function listPosts(string $filter, int $limit, bool $includeHidden): array
    {
        $clauses = [];
        $params = [];
        if (!$includeHidden) {
            $clauses[] = 'is_hidden = 0';
        }
        if ($filter === 'comentario' || $filter === 'error') {
            $clauses[] = 'kind = :kind';
            $params[':kind'] = $filter;
        }
        $whereSql = count($clauses) > 0 ? ('WHERE ' . implode(' AND ', $clauses)) : '';
        $safeLimit = max(1, min(100, $limit));

        $st = $this->pdo->prepare("
            SELECT id, kind, author, role, message, code_context, app_version,
                   status, admin_reply, admin_replied_at, votes, is_hidden, created_at
            FROM board_posts
            {$whereSql}
            ORDER BY id DESC
            LIMIT {$safeLimit}
        ");
        $st->execute($params);
        $rows = $st->fetchAll();

        return array_map([$this, 'formatPostRow'], $rows);
    }

    public function createPost(array $post): array
    {
        $now = gmdate('Y-m-d\TH:i:s\Z');
        $st = $this->pdo->prepare("
            INSERT INTO board_posts
                (kind, author, role, message, code_context, app_version, status, votes, is_hidden, author_hash, created_at)
            VALUES
                (:kind, :author, :role, :message, :ctx, :ver, 'abierto', 0, 0, :hash, :now)
        ");
        $st->execute([
            ':kind' => $post['kind'],
            ':author' => $post['author'],
            ':role' => $post['role'],
            ':message' => $post['message'],
            ':ctx' => $post['codeContext'],
            ':ver' => $post['version'],
            ':hash' => $post['authorHash'],
            ':now' => $now,
        ]);
        $id = (int) $this->pdo->lastInsertId();
        return $this->getPostById($id) ?? [];
    }

    public function votePost(int $postId, string $voterHash): ?array
    {
        $post = $this->getPostById($postId);
        if (!$post || $post['hidden']) {
            return null;
        }
        $now = gmdate('Y-m-d\TH:i:s\Z');
        $ins = $this->pdo->prepare('
            INSERT OR IGNORE INTO board_votes (post_id, voter_hash, created_at)
            VALUES (:p, :v, :c)
        ');
        $ins->execute([':p' => $postId, ':v' => $voterHash, ':c' => $now]);

        if ($ins->rowCount() > 0) {
            $upd = $this->pdo->prepare('UPDATE board_posts SET votes = votes + 1 WHERE id = :id');
            $upd->execute([':id' => $postId]);
        }
        return $this->getPostById($postId);
    }

    public function moderatePost(int $postId, string $op, array $data): ?array
    {
        $existing = $this->getPostById($postId);
        if (!$existing) {
            return null;
        }

        if ($op === 'delete') {
            $del = $this->pdo->prepare('DELETE FROM board_posts WHERE id = :id');
            $del->execute([':id' => $postId]);
            return ['deleted' => true, 'id' => $postId];
        }

        if ($op === 'status') {
            $status = in_array($data['status'] ?? '', ['abierto', 'revision', 'resuelto'], true)
                ? $data['status']
                : 'abierto';
            $upd = $this->pdo->prepare('UPDATE board_posts SET status = :s WHERE id = :id');
            $upd->execute([':s' => $status, ':id' => $postId]);
        } elseif ($op === 'reply') {
            $reply = cleanText((string) ($data['reply'] ?? ''), 1200);
            $repliedAt = $reply !== '' ? gmdate('Y-m-d\TH:i:s\Z') : '';
            $newStatus = (!empty($data['status']) && in_array($data['status'], ['abierto', 'revision', 'resuelto'], true))
                ? $data['status']
                : $existing['status'];
            $upd = $this->pdo->prepare('
                UPDATE board_posts
                SET admin_reply = :r, admin_replied_at = :at, status = :st
                WHERE id = :id
            ');
            $upd->execute([':r' => $reply, ':at' => $repliedAt, ':st' => $newStatus, ':id' => $postId]);
        } elseif ($op === 'toggle_hide') {
            $nextHidden = $existing['hidden'] ? 0 : 1;
            $upd = $this->pdo->prepare('UPDATE board_posts SET is_hidden = :h WHERE id = :id');
            $upd->execute([':h' => $nextHidden, ':id' => $postId]);
        }

        return $this->getPostById($postId);
    }

    private function getPostById(int $id): ?array
    {
        $st = $this->pdo->prepare("
            SELECT id, kind, author, role, message, code_context, app_version,
                   status, admin_reply, admin_replied_at, votes, is_hidden, created_at
            FROM board_posts WHERE id = :id LIMIT 1
        ");
        $st->execute([':id' => $id]);
        $row = $st->fetch();
        return $row ? $this->formatPostRow($row) : null;
    }

    private function formatPostRow(array $r): array
    {
        return [
            'id' => (int) $r['id'],
            'kind' => (string) $r['kind'],
            'author' => (string) $r['author'],
            'role' => (string) $r['role'],
            'message' => (string) $r['message'],
            'codeContext' => (string) $r['code_context'],
            'version' => (string) $r['app_version'],
            'status' => (string) $r['status'],
            'adminReply' => (string) $r['admin_reply'],
            'adminRepliedAt' => (string) $r['admin_replied_at'],
            'votes' => (int) $r['votes'],
            'hidden' => ((int) $r['is_hidden']) === 1,
            'createdAt' => (string) $r['created_at'],
        ];
    }

    public function saveSharedSnippet(array $snippet): string
    {
        $slug = $snippet['slug'];
        $now = gmdate('Y-m-d\TH:i:s\Z');
        $st = $this->pdo->prepare("
            INSERT OR IGNORE INTO shared_snippets
                (slug, file_name, code, libraries_json, auto_run, views, created_at)
            VALUES
                (:slug, :fn, :code, :libs, :run, 0, :now)
        ");
        $st->execute([
            ':slug' => $slug,
            ':fn' => $snippet['fileName'],
            ':code' => $snippet['code'],
            ':libs' => (string) json_encode($snippet['libraries'] ?? [], JSON_UNESCAPED_UNICODE),
            ':run' => !empty($snippet['autoRun']) ? 1 : 0,
            ':now' => $now,
        ]);
        return $slug;
    }

    public function getSharedSnippet(string $slug): ?array
    {
        $st = $this->pdo->prepare('
            SELECT slug, file_name, code, libraries_json, auto_run, views, created_at
            FROM shared_snippets WHERE slug = :slug LIMIT 1
        ');
        $st->execute([':slug' => $slug]);
        $row = $st->fetch();
        if (!$row) {
            return null;
        }
        $upd = $this->pdo->prepare('UPDATE shared_snippets SET views = views + 1 WHERE slug = :slug');
        $upd->execute([':slug' => $slug]);

        $libs = json_decode((string) $row['libraries_json'], true);
        return [
            'slug' => (string) $row['slug'],
            'fileName' => (string) $row['file_name'],
            'code' => (string) $row['code'],
            'libraries' => is_array($libs) ? $libs : [],
            'autoRun' => ((int) $row['auto_run']) === 1,
            'views' => ((int) $row['views']) + 1,
            'createdAt' => (string) $row['created_at'],
        ];
    }
}

/**
 * Respaldo automático en archivo JSON con bloqueo `flock` si el hosting no tuviera `pdo_sqlite`.
 */
final class JsonPortalStore implements PortalStore
{
    private string $filePath;

    public function __construct(string $filePath)
    {
        $this->filePath = $filePath;
        if (!file_exists($this->filePath)) {
            $initial = [
                'settings' => [],
                'rate_limits' => [],
                'metrics_events' => [],
                'board_posts' => [],
                'board_votes' => [],
                'last_post_id' => 0,
            ];
            @file_put_contents($this->filePath, json_encode($initial, JSON_UNESCAPED_UNICODE));
        }
    }

    private function withLock(callable $fn)
    {
        $fp = fopen($this->filePath, 'c+');
        if ($fp === false) {
            throw new RuntimeException('No se pudo abrir el almacenamiento local.');
        }
        try {
            flock($fp, LOCK_EX);
            $raw = stream_get_contents($fp);
            $data = ($raw !== false && trim($raw) !== '') ? json_decode($raw, true) : null;
            if (!is_array($data)) {
                $data = [
                    'settings' => [],
                    'rate_limits' => [],
                    'metrics_events' => [],
                    'board_posts' => [],
                    'board_votes' => [],
                    'last_post_id' => 0,
                ];
            }
            $dirty = false;
            $result = $fn($data, $dirty);
            if ($dirty) {
                ftruncate($fp, 0);
                rewind($fp);
                fwrite($fp, (string) json_encode($data, JSON_UNESCAPED_UNICODE));
                fflush($fp);
            }
            flock($fp, LOCK_UN);
            return $result;
        } finally {
            fclose($fp);
        }
    }

    public function getSetting(string $key): ?string
    {
        return $this->withLock(function (array &$data) use ($key) {
            return isset($data['settings'][$key]) ? (string) $data['settings'][$key] : null;
        });
    }

    public function setSetting(string $key, string $value): void
    {
        $this->withLock(function (array &$data, bool &$dirty) use ($key, $value) {
            $data['settings'][$key] = $value;
            $dirty = true;
        });
    }

    public function checkRateLimit(string $bucket, string $actorHash, int $maxHits, int $windowSec): bool
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($bucket, $actorHash, $maxHits, $windowSec) {
            $now = time();
            $cutoff = $now - $windowSec;
            $data['rate_limits'] = array_values(array_filter(
                $data['rate_limits'],
                fn($r) => ($r['ts'] ?? 0) >= ($now - 3600)
            ));
            $hits = 0;
            foreach ($data['rate_limits'] as $r) {
                if ($r['bucket'] === $bucket && $r['actor'] === $actorHash && $r['ts'] >= $cutoff) {
                    $hits++;
                }
            }
            if ($hits >= $maxHits) {
                $dirty = true;
                return false;
            }
            $data['rate_limits'][] = ['bucket' => $bucket, 'actor' => $actorHash, 'ts' => $now];
            $dirty = true;
            return true;
        });
    }

    public function recordEvent(string $event, string $target, string $sessionHash, string $visitorHash): bool
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($event, $target, $sessionHash, $visitorHash) {
            $day = gmdate('Y-m-d');
            if ($event === 'session_start') {
                foreach ($data['metrics_events'] as $ev) {
                    if ($ev['e'] === 'session_start' && $ev['s'] === $sessionHash && $ev['d'] === $day) {
                        return false;
                    }
                }
            }
            $data['metrics_events'][] = [
                'e' => $event,
                't' => $target,
                's' => $sessionHash,
                'v' => $visitorHash,
                'd' => $day,
                'c' => gmdate('Y-m-d\TH:i:s\Z'),
            ];
            $dirty = true;
            return true;
        });
    }

    public function getPublicStats(): array
    {
        return $this->withLock(function (array &$data) {
            $runs = 0;
            $downloads = 0;
            $sessions = [];
            foreach ($data['metrics_events'] as $ev) {
                if ($ev['e'] === 'program_run' || $ev['e'] === 'player_run') {
                    $runs++;
                }
                if (strpos($ev['e'], 'download_') === 0) {
                    $downloads++;
                }
                $sessions[$ev['s']] = true;
            }
            $posts = 0;
            foreach ($data['board_posts'] as $p) {
                if (empty($p['hidden'])) {
                    $posts++;
                }
            }
            return [
                'totalRuns' => $runs,
                'totalDownloads' => $downloads,
                'totalVisitors' => count($sessions),
                'totalPosts' => $posts,
            ];
        });
    }

    public function getDetailedMetrics(): array
    {
        $public = $this->getPublicStats();
        return $this->withLock(function (array &$data) use ($public) {
            $byEvent = [];
            $visitors = [];
            $exCounts = [];
            $langCounts = [];
            $dailyMap = [];

            foreach ($data['metrics_events'] as $ev) {
                $e = $ev['e'];
                $byEvent[$e] = ($byEvent[$e] ?? 0) + 1;
                $visitors[$ev['v']] = true;
                if ($e === 'example_open' && $ev['t'] !== '') {
                    $exCounts[$ev['t']] = ($exCounts[$ev['t']] ?? 0) + 1;
                }
                if (($e === 'download_target' || $e === 'target_view') && $ev['t'] !== '') {
                    $langCounts[$ev['t']] = ($langCounts[$ev['t']] ?? 0) + 1;
                }
                $d = $ev['d'];
                if (!isset($dailyMap[$d])) {
                    $dailyMap[$d] = ['date' => $d, 'sessions' => 0, 'runs' => 0, 'downloads' => 0];
                }
                if ($e === 'session_start') {
                    $dailyMap[$d]['sessions']++;
                }
                if ($e === 'program_run' || $e === 'player_run') {
                    $dailyMap[$d]['runs']++;
                }
                if (strpos($e, 'download_') === 0) {
                    $dailyMap[$d]['downloads']++;
                }
            }

            arsort($exCounts);
            arsort($langCounts);

            $topExamples = [];
            foreach (array_slice($exCounts, 0, 8, true) as $k => $v) {
                $topExamples[] = ['label' => (string) $k, 'total' => (int) $v];
            }
            $topLanguages = [];
            foreach (array_slice($langCounts, 0, 8, true) as $k => $v) {
                $topLanguages[] = ['label' => (string) $k, 'total' => (int) $v];
            }

            $dailySeries = [];
            for ($i = 13; $i >= 0; $i--) {
                $d = gmdate('Y-m-d', time() - ($i * 86400));
                $dailySeries[] = $dailyMap[$d] ?? ['date' => $d, 'sessions' => 0, 'runs' => 0, 'downloads' => 0];
            }

            $openErrors = 0;
            $resolvedErrors = 0;
            $totalComments = 0;
            foreach ($data['board_posts'] as $p) {
                if (!empty($p['hidden'])) {
                    continue;
                }
                if ($p['kind'] === 'error') {
                    if ($p['status'] === 'resuelto') {
                        $resolvedErrors++;
                    } else {
                        $openErrors++;
                    }
                } else {
                    $totalComments++;
                }
            }

            return [
                'totals' => [
                    'onlineSessions' => (int) ($byEvent['session_start'] ?? $public['totalVisitors']),
                    'uniqueVisitors' => count($visitors),
                    'programRuns' => (int) ($byEvent['program_run'] ?? 0),
                    'playerRuns' => (int) ($byEvent['player_run'] ?? 0),
                    'totalRuns' => $public['totalRuns'],
                    'totalDownloads' => $public['totalDownloads'],
                    'openErrors' => $openErrors,
                    'resolvedErrors' => $resolvedErrors,
                    'totalComments' => $totalComments,
                    'sharedLinks' => (int) ($byEvent['share_create'] ?? 0),
                    'pwaInstalls' => (int) ($byEvent['pwa_install'] ?? 0),
                ],
                'downloadsByType' => [
                    'lili' => (int) ($byEvent['download_lili'] ?? 0),
                    'target' => (int) ($byEvent['download_target'] ?? 0),
                    'html' => (int) ($byEvent['download_html'] ?? 0),
                    'runtime' => (int) ($byEvent['download_runtime'] ?? 0),
                    'db' => (int) ($byEvent['download_db'] ?? 0),
                    'history' => (int) ($byEvent['download_history'] ?? 0),
                ],
                'byEvent' => $byEvent,
                'topExamples' => $topExamples,
                'topLanguages' => $topLanguages,
                'dailySeries' => $dailySeries,
                'engine' => 'json',
            ];
        });
    }

    public function listPosts(string $filter, int $limit, bool $includeHidden): array
    {
        return $this->withLock(function (array &$data) use ($filter, $limit, $includeHidden) {
            $items = array_reverse($data['board_posts']);
            $out = [];
            foreach ($items as $p) {
                if (!$includeHidden && !empty($p['hidden'])) {
                    continue;
                }
                if (($filter === 'comentario' || $filter === 'error') && $p['kind'] !== $filter) {
                    continue;
                }
                $out[] = $p;
                if (count($out) >= $limit) {
                    break;
                }
            }
            return $out;
        });
    }

    public function createPost(array $post): array
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($post) {
            $id = ((int) ($data['last_post_id'] ?? 0)) + 1;
            $data['last_post_id'] = $id;
            $entry = [
                'id' => $id,
                'kind' => $post['kind'],
                'author' => $post['author'],
                'role' => $post['role'],
                'message' => $post['message'],
                'codeContext' => $post['codeContext'],
                'version' => $post['version'],
                'status' => 'abierto',
                'adminReply' => '',
                'adminRepliedAt' => '',
                'votes' => 0,
                'hidden' => false,
                'createdAt' => gmdate('Y-m-d\TH:i:s\Z'),
            ];
            $data['board_posts'][] = $entry;
            $dirty = true;
            return $entry;
        });
    }

    public function votePost(int $postId, string $voterHash): ?array
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($postId, $voterHash) {
            $voteKey = $postId . ':' . $voterHash;
            foreach ($data['board_posts'] as &$p) {
                if ($p['id'] === $postId && empty($p['hidden'])) {
                    if (empty($data['board_votes'][$voteKey])) {
                        $data['board_votes'][$voteKey] = true;
                        $p['votes'] = ((int) $p['votes']) + 1;
                        $dirty = true;
                    }
                    return $p;
                }
            }
            return null;
        });
    }

    public function moderatePost(int $postId, string $op, array $dataArg): ?array
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($postId, $op, $dataArg) {
            foreach ($data['board_posts'] as $idx => &$p) {
                if ($p['id'] !== $postId) {
                    continue;
                }
                if ($op === 'delete') {
                    array_splice($data['board_posts'], $idx, 1);
                    $dirty = true;
                    return ['deleted' => true, 'id' => $postId];
                }
                if ($op === 'status') {
                    $st = in_array($dataArg['status'] ?? '', ['abierto', 'revision', 'resuelto'], true)
                        ? $dataArg['status']
                        : 'abierto';
                    $p['status'] = $st;
                } elseif ($op === 'reply') {
                    $reply = cleanText((string) ($dataArg['reply'] ?? ''), 1200);
                    $p['adminReply'] = $reply;
                    $p['adminRepliedAt'] = $reply !== '' ? gmdate('Y-m-d\TH:i:s\Z') : '';
                    if (!empty($dataArg['status']) && in_array($dataArg['status'], ['abierto', 'revision', 'resuelto'], true)) {
                        $p['status'] = $dataArg['status'];
                    }
                } elseif ($op === 'toggle_hide') {
                    $p['hidden'] = empty($p['hidden']);
                }
                $dirty = true;
                return $p;
            }
            return null;
        });
    }

    public function saveSharedSnippet(array $snippet): string
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($snippet) {
            if (!isset($data['shared_snippets']) || !is_array($data['shared_snippets'])) {
                $data['shared_snippets'] = [];
            }
            $slug = $snippet['slug'];
            if (!isset($data['shared_snippets'][$slug])) {
                $data['shared_snippets'][$slug] = [
                    'slug' => $slug,
                    'fileName' => $snippet['fileName'],
                    'code' => $snippet['code'],
                    'libraries' => $snippet['libraries'] ?? [],
                    'autoRun' => !empty($snippet['autoRun']),
                    'views' => 0,
                    'createdAt' => gmdate('Y-m-d\TH:i:s\Z'),
                ];
                $dirty = true;
            }
            return $slug;
        });
    }

    public function getSharedSnippet(string $slug): ?array
    {
        return $this->withLock(function (array &$data, bool &$dirty) use ($slug) {
            if (empty($data['shared_snippets'][$slug])) {
                return null;
            }
            $data['shared_snippets'][$slug]['views'] = ((int) ($data['shared_snippets'][$slug]['views'] ?? 0)) + 1;
            $dirty = true;
            return $data['shared_snippets'][$slug];
        });
    }
}

// Instanciar motor SQLite (o JSON si el servidor no tiene pdo_sqlite)
try {
    if (extension_loaded('pdo_sqlite')) {
        $store = new SqlitePortalStore($storageDir . DIRECTORY_SEPARATOR . 'lili_portal.sqlite');
    } else {
        $store = new JsonPortalStore($storageDir . DIRECTORY_SEPARATOR . 'lili_portal.json');
    }
} catch (Throwable $e) {
    $store = new JsonPortalStore($storageDir . DIRECTORY_SEPARATOR . 'lili_portal.json');
}

// ============================================================================
// ENRUTADOR DE ACCIONES (`api/index.php?action=...`)
// ============================================================================

$action = strtolower(trim((string) ($_GET['action'] ?? 'summary')));
$method = strtoupper((string) ($_SERVER['REQUEST_METHOD'] ?? 'GET'));
$body = ($method === 'POST') ? readJsonBody() : [];

$adminPasswordHash = $store->getSetting('admin_password_hash');
$envAdminHash = getenv('LILI_ADMIN_PASSWORD_HASH');
if ($envAdminHash !== false && trim($envAdminHash) !== '') {
    $adminPasswordHash = trim($envAdminHash);
}
$adminConfigured = ($adminPasswordHash !== null && $adminPasswordHash !== '');
$reqAdminToken = extractAdminTokenFromRequest($body);
$isAdmin = $adminConfigured && verifyAdminToken($reqAdminToken, $installationSecret, $adminPasswordHash);

$ALLOWED_EVENTS = [
    'session_start',
    'program_run',
    'player_run',
    'example_open',
    'target_view',
    'docs_open',
    'share_create',
    'share_open',
    'pwa_install',
    'download_lili',
    'download_target',
    'download_html',
    'download_runtime',
    'download_db',
    'download_history',
];

// 1. Resumen público discreto
if ($action === 'summary') {
    respondJson([
        'ok' => true,
        'serverOnline' => true,
        'adminConfigured' => $adminConfigured,
        'isAdmin' => $isAdmin,
        'publicStats' => $store->getPublicStats(),
    ]);
}

// 2. Descarga directa contabilizada del intérprete autónomo `lili.js`
if ($action === 'download_runtime') {
    $bundleFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'lili.js';
    if (!file_exists($bundleFile)) {
        respondJson(['ok' => false, 'error' => 'El paquete lili.js no se encuentra en el servidor.'], 404);
    }
    $visitorHash = getVisitorHash($installationSecret);
    $store->recordEvent('download_runtime', 'lili.js', $visitorHash, $visitorHash);

    header('Content-Type: application/javascript; charset=UTF-8');
    header('Content-Disposition: attachment; filename="lili.js"');
    header('Content-Length: ' . (string) filesize($bundleFile));
    readfile($bundleFile);
    exit;
}

// 3. Registro de métricas de uso online y descargas
if ($action === 'track') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST para registrar eventos.'], 405);
    }

    $ipRateHash = getIpRateHash($installationSecret);
    if (!$store->checkRateLimit('track', $ipRateHash, 180, 60)) {
        respondJson(['ok' => false, 'error' => 'Límite temporal de eventos alcanzado.'], 429);
    }

    $rawEvents = [];
    if (isset($body['events']) && is_array($body['events'])) {
        $rawEvents = array_slice($body['events'], 0, 20);
    } elseif (!empty($body['event'])) {
        $rawEvents = [$body];
    }

    $recorded = 0;
    foreach ($rawEvents as $item) {
        if (!is_array($item)) {
            continue;
        }
        $evName = strtolower(trim((string) ($item['event'] ?? '')));
        if (!in_array($evName, $ALLOWED_EVENTS, true)) {
            continue;
        }
        $target = cleanText((string) ($item['target'] ?? ''), 80);
        $rawSession = cleanText((string) ($item['sessionId'] ?? ''), 64);
        $visitorHash = getVisitorHash($installationSecret);
        $sessionHash = $rawSession !== ''
            ? substr(hash_hmac('sha256', 'sess|' . $rawSession, $installationSecret), 0, 32)
            : $visitorHash;

        if ($store->recordEvent($evName, $target, $sessionHash, $visitorHash)) {
            $recorded++;
        }
    }

    respondJson([
        'ok' => true,
        'recorded' => $recorded,
        'publicStats' => $store->getPublicStats(),
    ]);
}

// 4. Listar mensajes del tablón público (o completo si es administrador)
if ($action === 'board_list') {
    $filter = strtolower(trim((string) ($_GET['filter'] ?? 'all')));
    $limit = (int) ($_GET['limit'] ?? 40);
    $posts = $store->listPosts($filter, $limit > 0 ? $limit : 40, $isAdmin);

    respondJson([
        'ok' => true,
        'adminConfigured' => $adminConfigured,
        'isAdmin' => $isAdmin,
        'posts' => $posts,
        'publicStats' => $store->getPublicStats(),
    ]);
}

// 5. Publicar un comentario o reporte de error en el tablón
if ($action === 'board_create') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST para publicar en el tablón.'], 405);
    }

    // Honeypot invisible contra bots automáticos
    if (!empty($body['website'])) {
        respondJson(['ok' => true, 'ignored' => true]);
    }

    $ipRateHash = getIpRateHash($installationSecret);
    if (!$store->checkRateLimit('board_create', $ipRateHash, 6, 600)) {
        respondJson([
            'ok' => false,
            'error' => 'Has enviado varios mensajes seguidos. Espera unos minutos antes de publicar otro.',
        ], 429);
    }

    $kind = strtolower(trim((string) ($body['kind'] ?? 'comentario')));
    if (!in_array($kind, ['comentario', 'error'], true)) {
        $kind = 'comentario';
    }

    $role = strtolower(trim((string) ($body['role'] ?? 'estudiante')));
    if (!in_array($role, ['estudiante', 'docente', 'visitante'], true)) {
        $role = 'estudiante';
    }

    $author = cleanText((string) ($body['author'] ?? ''), 45);
    if ($author === '') {
        $author = $role === 'docente' ? 'Docente' : ($role === 'visitante' ? 'Visitante' : 'Estudiante');
    }

    $message = cleanText((string) ($body['message'] ?? ''), 1500);
    if (textLength($message) < 4) {
        respondJson([
            'ok' => false,
            'error' => 'Escribe un mensaje de al menos 4 caracteres para que podamos ayudarte.',
        ], 400);
    }

    $codeContext = cleanText((string) ($body['codeContext'] ?? ''), 1200);
    $version = cleanText((string) ($body['version'] ?? ''), 32);

    $created = $store->createPost([
        'kind' => $kind,
        'author' => $author,
        'role' => $role,
        'message' => $message,
        'codeContext' => $codeContext,
        'version' => $version,
        'authorHash' => $ipRateHash,
    ]);

    respondJson([
        'ok' => true,
        'post' => $created,
        'publicStats' => $store->getPublicStats(),
    ], 201);
}

// 6. Votar comentario o confirmar reporte ("Me pasa igual / Útil")
if ($action === 'board_vote') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST.'], 405);
    }
    $postId = (int) ($body['postId'] ?? 0);
    if ($postId <= 0) {
        respondJson(['ok' => false, 'error' => 'Identificador de mensaje inválido.'], 400);
    }
    $rawSession = cleanText((string) ($body['sessionId'] ?? ''), 64);
    $voterHash = getVisitorHash($installationSecret, $rawSession);
    $updated = $store->votePost($postId, $voterHash);
    if (!$updated) {
        respondJson(['ok' => false, 'error' => 'Mensaje no encontrado.'], 404);
    }
    respondJson(['ok' => true, 'post' => $updated]);
}

// 7. Configuración inicial de clave de administrador (solo la primera vez)
if ($action === 'admin_setup') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST.'], 405);
    }
    if ($adminConfigured) {
        respondJson([
            'ok' => false,
            'error' => 'La clave de administrador ya fue configurada en este servidor.',
        ], 403);
    }
    $password = trim((string) ($body['password'] ?? ''));
    if (textLength($password) < 6) {
        respondJson([
            'ok' => false,
            'error' => 'Elige una clave de administrador de al menos 6 caracteres.',
        ], 400);
    }
    $hash = password_hash($password, PASSWORD_DEFAULT);
    $store->setSetting('admin_password_hash', $hash);
    $token = createAdminToken($installationSecret, $hash);

    respondJson([
        'ok' => true,
        'adminConfigured' => true,
        'token' => $token,
    ]);
}

// 8. Inicio de sesión de administrador
if ($action === 'admin_login') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST.'], 405);
    }
    if (!$adminConfigured || $adminPasswordHash === null) {
        respondJson([
            'ok' => false,
            'needsSetup' => true,
            'error' => 'Aún no se ha configurado una clave de administrador.',
        ], 400);
    }

    $ipRateHash = getIpRateHash($installationSecret);
    if (!$store->checkRateLimit('admin_login', $ipRateHash, 8, 600)) {
        respondJson([
            'ok' => false,
            'error' => 'Demasiados intentos fallidos. Espera 10 minutos e inténtalo de nuevo.',
        ], 429);
    }

    $password = trim((string) ($body['password'] ?? ''));
    if (!password_verify($password, $adminPasswordHash)) {
        respondJson(['ok' => false, 'error' => 'Clave de administrador incorrecta.'], 401);
    }

    $token = createAdminToken($installationSecret, $adminPasswordHash);
    respondJson([
        'ok' => true,
        'token' => $token,
    ]);
}

// 9. Cambio de clave de administrador
if ($action === 'admin_change_password') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST.'], 405);
    }
    if (!$isAdmin || $adminPasswordHash === null) {
        respondJson(['ok' => false, 'error' => 'Sesión de administrador no válida.'], 401);
    }
    if ($envAdminHash !== false && trim($envAdminHash) !== '') {
        respondJson(['ok' => false, 'error' => 'La clave está fijada mediante variable de entorno en el servidor.'], 400);
    }
    $currentPass = trim((string) ($body['currentPassword'] ?? ''));
    $newPass = trim((string) ($body['newPassword'] ?? ''));
    if (!password_verify($currentPass, $adminPasswordHash)) {
        respondJson(['ok' => false, 'error' => 'La clave actual no coincide.'], 401);
    }
    if (textLength($newPass) < 6) {
        respondJson(['ok' => false, 'error' => 'La nueva clave debe tener al menos 6 caracteres.'], 400);
    }
    $newHash = password_hash($newPass, PASSWORD_DEFAULT);
    $store->setSetting('admin_password_hash', $newHash);
    $token = createAdminToken($installationSecret, $newHash);
    respondJson(['ok' => true, 'token' => $token]);
}

// 10. Panel detallado de métricas (solo administrador)
if ($action === 'admin_metrics') {
    if (!$isAdmin) {
        respondJson(['ok' => false, 'error' => 'Se requiere clave de administrador para ver las métricas detalladas.'], 401);
    }
    respondJson([
        'ok' => true,
        'metrics' => $store->getDetailedMetrics(),
    ]);
}

// 11. Exportar métricas en CSV compatible con Excel (solo administrador)
if ($action === 'admin_export_csv') {
    if (!$isAdmin) {
        respondJson(['ok' => false, 'error' => 'No autorizado.'], 401);
    }
    $metrics = $store->getDetailedMetrics();
    $lines = [];
    $lines[] = 'Seccion,Indicador,Valor';
    foreach ($metrics['totals'] as $k => $v) {
        $lines[] = 'Totales,' . $k . ',' . $v;
    }
    foreach ($metrics['downloadsByType'] as $k => $v) {
        $lines[] = 'Descargas,' . $k . ',' . $v;
    }
    $lines[] = '';
    $lines[] = 'Fecha,Sesiones_Online,Ejecuciones,Descargas';
    foreach ($metrics['dailySeries'] as $day) {
        $lines[] = sprintf('%s,%d,%d,%d', $day['date'], $day['sessions'], $day['runs'], $day['downloads']);
    }

    $csv = "\xEF\xBB\xBF" . implode("\r\n", $lines) . "\r\n";
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="metricas_lilicode_' . gmdate('Y-m-d') . '.csv"');
    echo $csv;
    exit;
}

// 12. Moderación del tablón (responder, cambiar estado, ocultar o eliminar)
if ($action === 'admin_moderate') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST.'], 405);
    }
    if (!$isAdmin) {
        respondJson(['ok' => false, 'error' => 'Se requiere sesión de administrador.'], 401);
    }

    $postId = (int) ($body['postId'] ?? 0);
    $op = strtolower(trim((string) ($body['op'] ?? '')));
    if ($postId <= 0 || !in_array($op, ['status', 'reply', 'toggle_hide', 'delete'], true)) {
        respondJson(['ok' => false, 'error' => 'Parámetros de moderación inválidos.'], 400);
    }

    $res = $store->moderatePost($postId, $op, $body);
    if (!$res) {
        respondJson(['ok' => false, 'error' => 'Publicación no encontrada.'], 404);
    }

    respondJson([
        'ok' => true,
        'result' => $res,
        'publicStats' => $store->getPublicStats(),
    ]);
}

// 13. Crear enlace corto Playground (`?p=<slug>`) almacenado en SQLite
if ($action === 'share_create') {
    if ($method !== 'POST') {
        respondJson(['ok' => false, 'error' => 'Usa método POST para crear un enlace compartido.'], 405);
    }

    $ipRateHash = getIpRateHash($installationSecret);
    if (!$store->checkRateLimit('share_create', $ipRateHash, 20, 600)) {
        respondJson(['ok' => false, 'error' => 'Has generado muchos enlaces seguidos. Espera unos minutos.'], 429);
    }

    $code = str_replace(["\r\n", "\r"], "\n", (string) ($body['code'] ?? ''));
    if (trim($code) === '') {
        respondJson(['ok' => false, 'error' => 'El programa está vacío.'], 400);
    }
    if (strlen($code) > 65536) {
        respondJson(['ok' => false, 'error' => 'El programa supera el tamaño máximo para enlace corto (64 KB).'], 400);
    }

    $fileName = cleanText((string) ($body['fileName'] ?? 'programa.lili'), 60);
    if ($fileName === '') {
        $fileName = 'programa.lili';
    }
    if (!preg_match('/\.lili$/i', $fileName)) {
        $fileName .= '.lili';
    }

    $autoRun = !empty($body['autoRun']);
    $rawLibs = isset($body['libraries']) && is_array($body['libraries']) ? array_slice($body['libraries'], 0, 6) : [];
    $cleanLibs = [];
    $totalLibBytes = 0;
    foreach ($rawLibs as $lib) {
        if (!is_array($lib) || empty($lib['code'])) {
            continue;
        }
        $lName = cleanText((string) ($lib['name'] ?? 'libreria.lili'), 60);
        $lCode = str_replace(["\r\n", "\r"], "\n", (string) $lib['code']);
        $totalLibBytes += strlen($lCode);
        if ($totalLibBytes > 49152) {
            break;
        }
        $cleanLibs[] = ['name' => $lName, 'code' => $lCode];
    }

    $canonical = json_encode([
        'f' => $fileName,
        'c' => $code,
        'l' => $cleanLibs,
        'r' => $autoRun ? 1 : 0,
    ], JSON_UNESCAPED_UNICODE);

    $slug = substr(hash('sha256', (string) $canonical), 0, 10);
    $store->saveSharedSnippet([
        'slug' => $slug,
        'fileName' => $fileName,
        'code' => $code,
        'libraries' => $cleanLibs,
        'autoRun' => $autoRun,
    ]);

    $visitorHash = getVisitorHash($installationSecret);
    $store->recordEvent('share_create', $slug, $visitorHash, $visitorHash);

    respondJson([
        'ok' => true,
        'slug' => $slug,
    ], 201);
}

// 14. Obtener un programa compartido mediante enlace corto (`?p=<slug>`)
if ($action === 'share_get') {
    $slug = strtolower(trim((string) ($_GET['id'] ?? ($_GET['slug'] ?? ''))));
    if ($slug === '' || !preg_match('/^[a-z0-9_-]{4,24}$/', $slug)) {
        respondJson(['ok' => false, 'error' => 'Código de enlace compartido inválido.'], 400);
    }
    $found = $store->getSharedSnippet($slug);
    if (!$found) {
        respondJson(['ok' => false, 'error' => 'Este enlace compartido no existe o expiró.'], 404);
    }

    $visitorHash = getVisitorHash($installationSecret);
    $store->recordEvent('share_open', $slug, $visitorHash, $visitorHash);

    respondJson([
        'ok' => true,
        'share' => $found,
    ]);
}

respondJson(['ok' => false, 'error' => 'Acción no reconocida en la API de Lili Code.'], 404);
