<?php
/* PhyloEmoji : enregistre les avis envoyés par phyloemoji.html.
   À déposer dans le même dossier que le jeu.                              */

// ── RÉGLAGES ────────────────────────────────────────────────────────────
$EMAIL   = 'ton.adresse@exemple.fr';   // Prévenu à chaque avis. Vide = aucun e-mail.
$FICHIER = __DIR__ . '/phyloemoji-avis-donnees.php';   // Créé au premier avis.
$MAX     = 5 * 1024 * 1024;                            // Taille maximale du fichier (5 Mo).
// ────────────────────────────────────────────────────────────────────────

ini_set('display_errors', '0');
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function fin($code, $msg) {
    http_response_code($code);
    echo json_encode(['ok' => $code === 200, 'message' => $msg], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') fin(405, 'Méthode non autorisée.');

// N'accepte que les envois venant du même site.
$origine = isset($_SERVER['HTTP_ORIGIN']) ? parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST) : null;
$hote = preg_replace('/:\d+$/', '', isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '');
if (!$origine || strcasecmp($origine, $hote) !== 0) fin(403, 'Origine refusée.');

// Nettoie un champ : texte UTF-8, longueur limitée, inoffensif en PHP et dans un tableur.
function champ($nom, $max) {
    $v = isset($_POST[$nom]) && is_string($_POST[$nom]) ? $_POST[$nom] : '';
    if (!preg_match('//u', $v)) return '';
    $v = preg_replace('/[\x00-\x08\x0B-\x1F\x7F]/u', '', $v);
    $v = trim(preg_match('/^.{0,' . $max . '}/us', $v, $m) ? $m[0] : '');
    $v = str_replace('<?', '< ?', $v);
    return preg_match('/^[=+\-@\t]/', $v) ? "'" . $v : $v;
}

// Pièges à robots : champ caché rempli, ou envoi trop rapide. Réponse neutre, rien n'est gardé.
if (champ('site', 50) !== '' || (int) champ('duree', 9) < 3) fin(200, 'Merci !');

$types = ['avis' => 'Avis', 'erreur' => 'Erreur de contenu', 'bug' => 'Problème technique', 'idee' => 'Suggestion'];
$type = champ('type', 10);
if (!isset($types[$type])) fin(400, 'Type de message inconnu.');
$message = champ('message', 3000);
if ($message === '') fin(400, 'Le message est vide.');
$contact = champ('contact', 150);
if ($contact !== '' && !filter_var($contact, FILTER_VALIDATE_EMAIL)) fin(400, 'Adresse e-mail non valide.');
$question = champ('question', 800);

// Un envoi toutes les 20 secondes par visiteur. L'adresse IP n'est pas conservée avec l'avis.
$ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '';
$verrou = sys_get_temp_dir() . '/phyloemoji_' . hash('sha256', $ip . date('Y-m-d') . __FILE__);
if (@filemtime($verrou) > time() - 20) fin(429, 'Attends quelques secondes avant un nouvel envoi.');

clearstatcache();
if (@filesize($FICHIER) > $MAX) fin(507, 'La boîte à avis est pleine.');

// La première ligne empêche de lire le fichier depuis un navigateur.
$f = @fopen($FICHIER, 'a');
if (!$f || !flock($f, LOCK_EX)) fin(500, "L'avis n'a pas pu être enregistré.");
$stat = fstat($f);
if ($stat['size'] === 0) {
    fwrite($f, "<?php exit; ?>\n");
    fputcsv($f, ['date', 'type', 'message', 'question', 'contact'], ';', '"', '');
}
$ecrit = fputcsv($f, [date('Y-m-d H:i:s'), $types[$type], $message, $question, $contact], ';', '"', '');
fclose($f);
if (!$ecrit) fin(500, "L'avis n'a pas pu être enregistré.");
@touch($verrou);

if ($EMAIL !== '') {
    @mail($EMAIL, '=?UTF-8?B?' . base64_encode('PhyloEmoji : ' . $types[$type]) . '?=',
        "$message\n\nQuestion : $question\nContact : $contact\n",
        "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit");
}
fin(200, 'Merci, ton message est bien enregistré.');
