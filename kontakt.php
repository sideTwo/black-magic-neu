<?php
// sideTwo-Kontaktformular – Standard: Brain/04 Standards/Kontaktformular-Standard.md
// Nie über einen Mail-App-Link. Absender = Postfach der KUNDENDOMAIN (im KAS anlegen), Besucher kommt in Reply-To.
// Black Magic: Die Formularseite ist index.html. Das Token holt app.js per GET kontakt.php?token direkt vor dem Senden,
// die Sitzung (Cookie) entsteht also nur, wenn jemand den E-Mail-Weg nutzt. WhatsApp läuft ohne diesen Server.
declare(strict_types=1);

$EMPFAENGER = 'info@black-magic-detailer.de';
$ABSENDER   = 'info@black-magic-detailer.de';   // einziges Postfach der Domain (Bilal, 2026-12-20); Besucher steht in Reply-To
$BETREFF    = 'Neue Anfrage über die Website';
$DANKE_SEITE = 'danke.html';
$MAX_PRO_STUNDE = 5;                   // bei Spam zuerst auf 2 senken
$SPEICHER   = __DIR__ . '/.formular-tmp';
$TOKEN_PFLICHT = true;

$FELDER = [
    'name'        => 'name',
    'email'       => 'email',
    'telefon'     => 'telefon',
    'betreff'     => 'betreff',
    'nachricht'   => 'nachricht',
    'datenschutz' => 'datenschutz',
    'honigtopf'   => 'webseite',
];
$PFLICHT_NACHRICHT = true;
$PFLICHT_TELEFON   = false;
// Diese Felder stecken schon in der vorbereiteten Nachricht
$IGNORIEREN = ['car', 'year', 'condition', 'services', 'wish', 'kanal'];

$istAjax = isset($_SERVER['HTTP_X_REQUESTED_WITH']);

function antwort(bool $ok, string $text, int $code = 200, array $mehr = []): void {
    global $istAjax, $DANKE_SEITE;
    header('Cache-Control: no-store');
    if ($istAjax) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok, 'text' => $text] + $mehr, JSON_UNESCAPED_UNICODE);
    } elseif ($ok) { header('Location: ' . $DANKE_SEITE, true, 303); }
    else { http_response_code($code); echo htmlspecialchars($text, ENT_QUOTES, 'UTF-8'); }
    exit;
}
// Erkannte Bots sehen „Erfolg“, nie eine Fehlermeldung
function stillSchlucken(): void { antwort(true, 'Danke! Deine Anfrage ist bei Tim angekommen.'); }

// Token für den E-Mail-Weg ausgeben (einmal gültig)
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['token'])) {
    if (!$TOKEN_PFLICHT) { antwort(true, '', 200, ['token' => '']); }
    session_start();
    $_SESSION['form_token'] = bin2hex(random_bytes(16));
    antwort(true, '', 200, ['token' => $_SESSION['form_token']]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { antwort(false, 'Methode nicht erlaubt.', 405); }
if ($TOKEN_PFLICHT) { session_start(); }

// Zeilenumbrüche raus – sonst Mail-Header-Injection
function feld(string $n, int $max = 200): string {
    $w = trim((string)($_POST[$n] ?? ''));
    return mb_substr(str_replace(["\r", "\n", "\t"], ' ', $w), 0, $max);
}

function schluessel(string $n): string { return str_replace([' ', '.'], '_', $n); }
$F = array_map('schluessel', $FELDER);

$name = feld($F['name'], 80); $email = feld($F['email']); $telefon = feld($F['telefon'], 50);
$betreff = feld($F['betreff'], 120);
$nachricht = mb_substr(trim((string)($_POST[$F['nachricht']] ?? '')), 0, 5000);

$bekannt = array_merge(array_values($F), ['ts', 'token'], array_map('schluessel', $IGNORIEREN));
$extra = [];
foreach ($_POST as $k => $v) {
    if (in_array($k, $bekannt, true) || !is_string($v) || str_starts_with((string)$k, '_')) { continue; }
    $w = feld((string)$k, 300);
    if ($w !== '' && count($extra) < 15) { $extra[ucfirst(str_replace(['_', '-'], ' ', (string)$k))] = $w; }
}

// 1 – Honigtopf
if ($F['honigtopf'] !== '' && feld($F['honigtopf']) !== '') { stillSchlucken(); }

// 2 – Zeitprüfung
$ts = (int)($_POST['ts'] ?? 0);
if ($ts > 0 && (time() - $ts) < 3) { stillSchlucken(); }

// 3 – Sitzungstoken, einmal gültig. Echte Besucher (fetch) bekommen eine Meldung statt stiller Ablage,
// damit keine Anfrage unbemerkt verloren geht; Bots ohne fetch-Header sehen weiter „Erfolg“.
if ($TOKEN_PFLICHT) {
    $token = feld('token', 64);
    if (empty($_SESSION['form_token']) || !hash_equals($_SESSION['form_token'], $token)) {
        if ($istAjax) { antwort(false, 'Die Anfrage wurde nicht gesendet. Bitte lade die Seite neu und versuche es noch einmal – oder schreib Tim per WhatsApp.', 403); }
        stillSchlucken();
    }
}

// 4 – Ratenbremse: IP nur gehasht, Löschung nach 1 Stunde
function rateLimit(string $ordner, int $max): bool {
    if (!is_dir($ordner)) {
        @mkdir($ordner, 0700, true);
        @file_put_contents($ordner . '/.htaccess', "Require all denied\n");
    }
    $datei = $ordner . '/' . hash('sha256', ($_SERVER['REMOTE_ADDR'] ?? '0') . date('YmdH')) . '.cnt';
    foreach (glob($ordner . '/*.cnt') ?: [] as $alt) {
        if (filemtime($alt) < time() - 3600) { @unlink($alt); }
    }
    $n = (int)@file_get_contents($datei);
    if ($n >= $max) { return false; }
    @file_put_contents($datei, (string)($n + 1), LOCK_EX);
    return true;
}
if (!rateLimit($SPEICHER, $MAX_PRO_STUNDE)) {
    antwort(false, 'Es wurden bereits mehrere Anfragen gesendet. Bitte versuch es später noch einmal oder ruf Tim an: 0178 5104313.', 429);
}

// 5 – Inhaltsfilter
$alles = mb_strtolower($name . ' ' . $betreff . ' ' . $nachricht . ' ' . implode(' ', $extra));
if (preg_match_all('~https?://|www\.~i', $alles) > 1) { stillSchlucken(); }
if (preg_match('~\[url|<a\s+href~i', $alles)) { stillSchlucken(); }
foreach (['seo service','guest post','backlink','crypto','casino','viagra','binary option','loan offer','bitcoin'] as $w) {
    if (str_contains($alles, $w)) { stillSchlucken(); }
}
if ($nachricht !== '' && !str_contains(trim($nachricht), ' ')) { stillSchlucken(); }

// Prüfung
$fehler = [];
if ($name === '')                     $fehler[] = 'Bitte gib deinen Namen an.';
if ($PFLICHT_NACHRICHT && $nachricht === '') $fehler[] = 'Bitte beschreib kurz dein Anliegen.';
if ($PFLICHT_TELEFON && $telefon === '')     $fehler[] = 'Bitte gib deine Telefonnummer an.';
if ($email === '')                    $fehler[] = 'Bitte gib deine E-Mail-Adresse an, damit Tim dir antworten kann.';
if ($email !== '' && !filter_var($email, FILTER_VALIDATE_EMAIL)) $fehler[] = 'Die E-Mail-Adresse sieht nicht richtig aus.';
if ($F['datenschutz'] !== '' && !isset($_POST[$F['datenschutz']])) $fehler[] = 'Bitte bestätige den Hinweis zum Datenschutz.';
if ($fehler) { antwort(false, implode(' ', $fehler), 422); }

// Mail
$text = "Neue Anfrage über die Website\n" . str_repeat('-', 40) . "\n\n"
      . "Name:     $name\nE-Mail:   $email\nTelefon:  " . ($telefon ?: '—')
      . "\nFahrzeug: " . ($betreff ?: '—') . "\n"
      . implode('', array_map(fn($k, $v) => str_pad($k . ':', 10) . "$v\n", array_keys($extra), $extra))
      . "\nNachricht:\n" . $nachricht . "\n\n"
      . str_repeat('-', 40) . "\nGesendet am " . date('d.m.Y \u\m H:i') . " Uhr\n"
      . "Antworten geht direkt an $email.\n";

$header = [
    'From: ' . mb_encode_mimeheader('Website Black Magic') . ' <' . $ABSENDER . '>',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'Reply-To: ' . mb_encode_mimeheader($name) . ' <' . $email . '>',
];

$ok = @mail($EMPFAENGER, mb_encode_mimeheader($BETREFF . ($betreff ? ': ' . $betreff : '')),
            $text, implode("\r\n", $header), '-f' . $ABSENDER);

if ($TOKEN_PFLICHT) { unset($_SESSION['form_token']); }   // kein Doppelversand

if (!$ok) { antwort(false, 'Die Anfrage konnte gerade nicht gesendet werden. Bitte ruf Tim kurz an (0178 5104313) oder schreib ihm per WhatsApp.', 500); }
antwort(true, 'Danke! Deine Anfrage ist bei Tim angekommen. Er antwortet dir per E-Mail.');
