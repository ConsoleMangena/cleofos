<?php
// Cleofos backup script — copies the SQLite database and uploaded files
// (enquiry attachments, job documents) into a timestamped folder.
//
// Usage:   php scripts/backup.php [targetDir]
// Default target: <project>/backups
// Schedule daily via Windows Task Scheduler or cron. Keeps the 14 most recent backups.

$root = dirname(__DIR__);
$target = $argv[1] ?? $root.'/backups';
$stamp = date('Ymd-His');
$dest = $target.'/'.$stamp;

if (! is_dir($dest) && ! mkdir($dest, 0777, true)) {
    fwrite(STDERR, "Cannot create $dest\n");
    exit(1);
}

// 1. Database
if (file_exists($root.'/database/database.sqlite')) {
    copy($root.'/database/database.sqlite', $dest.'/database.sqlite');
    echo "DB:      database.sqlite copied\n";
}

// 2. Uploaded files (storage/app holds enquiry attachments + job documents)
function rcopy(string $src, string $dst): void
{
    if (! is_dir($src)) {
        return;
    }
    mkdir($dst, 0777, true);
    foreach (scandir($src) as $entry) {
        if ($entry === '.' || $entry === '..') {
            continue;
        }
        $s = $src.'/'.$entry;
        $d = $dst.'/'.$entry;
        is_dir($s) ? rcopy($s, $d) : copy($s, $d);
    }
}
rcopy($root.'/storage/app', $dest.'/storage-app');
echo "Files:   storage/app copied\n";

// 3. Retention — keep the 14 most recent backups
function rrmdir(string $dir): void
{
    foreach (scandir($dir) as $entry) {
        if ($entry === '.' || $entry === '..') {
            continue;
        }
        $p = $dir.'/'.$entry;
        is_dir($p) ? rrmdir($p) : unlink($p);
    }
    rmdir($dir);
}
$backups = glob($target.'/*', GLOB_ONLYDIR) ?: [];
sort($backups);
while (count($backups) > 14) {
    rrmdir(array_shift($backups));
}

echo "Backup complete: $dest\n";
