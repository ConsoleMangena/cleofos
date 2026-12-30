<?php
// Generates the 1200x630 Open Graph social card (WhatsApp/Facebook/link previews).
// Run AFTER scripts/optimize-images.mjs whenever the emblem changes:
//   php scripts/og-card.php
// Requires Windows fonts (Georgia/Arial) — adjust $F for other systems.

$root = dirname(__DIR__);
$W = 1200; $H = 630;
$img = imagecreatetruecolor($W, $H);

$ink    = imagecolorallocate($img, 0x19, 0x14, 0x30);
$gold   = imagecolorallocate($img, 0xC9, 0xA9, 0x6A);
$goldLt = imagecolorallocate($img, 0xD9, 0xBD, 0x88);
$white  = imagecolorallocate($img, 0xFF, 0xFF, 0xFF);
$lav    = imagecolorallocate($img, 0xC6, 0xAB, 0xE6);
$lavLt  = imagecolorallocate($img, 0xEF, 0xE8, 0xF9);
$purple = imagecolorallocate($img, 0x74, 0x43, 0xAB);

imagefill($img, 0, 0, $ink);
imagefilledrectangle($img, 0, 0, $W, 8, $gold);
imagefilledrectangle($img, 0, $H - 8, $W, $H, $purple);

// White emblem panel (left)
$px = 70; $py = 155; $pw = 320;
imagefilledrectangle($img, $px, $py, $px + $pw, $py + $pw, $white);
$emblem = imagecreatefrompng($root . '/public/images/emblem.png');
$es = 260;
imagecopyresampled($img, $emblem, $px + (int)(($pw - $es) / 2), $py + (int)(($pw - $es) / 2), 0, 0, $es, $es, imagesx($emblem), imagesy($emblem));

$F = 'C:/Windows/Fonts/';
function spaced($img, $size, $x, $y, $color, $font, $text, $spacing) {
    foreach (str_split($text) as $ch) {
        imagettftext($img, $size, 0, $x, $y, $color, $font, $ch);
        $box = imagettfbbox($size, 0, $font, $ch);
        $x += ($box[2] - $box[0]) + $spacing;
    }
}

$tx = 440;
imagettftext($img, 60, 0, $tx, 285, $white, $F . 'georgiab.ttf', 'CLEOFOS');
imagefilledrectangle($img, $tx + 4, 305, $tx + 500, 309, $gold);
spaced($img, 19, $tx + 4, 350, $goldLt, $F . 'arialbd.ttf', 'MINING & LAND SURVEYS', 5);
spaced($img, 15, $tx + 4, 385, $lav, $F . 'arial.ttf', '(PVT) LTD', 4);
imagettftext($img, 27, 0, $tx + 4, 460, $lavLt, $F . 'georgiai.ttf', 'Precision You Can Build On');
imagettftext($img, 15, 0, 70, 560, $lav, $F . 'arial.ttf', 'AMSZ Reg. No. ZW 3252   ·   7 Warwick Street, Kadoma, Zimbabwe   ·   077 660 5177   ·   cleofos26@gmail.com');

$out = $root . '/public/images/og-card.jpg';
imagejpeg($img, $out, 88);
echo 'og-card.jpg written: ' . round(filesize($out) / 1024) . "KB\n";
