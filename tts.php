<?php
declare(strict_types=1);

$raw = isset($_GET['q']) ? (string)$_GET['q'] : '';
$text = trim(preg_replace('/\s+/u', ' ', $raw) ?? '');

if ($text === '') {
    http_response_code(400);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Parameter q kosong.';
    exit;
}

if (function_exists('mb_substr')) {
    $text = mb_substr($text, 0, 220, 'UTF-8');
} else {
    $text = substr($text, 0, 220);
}

$cacheDir = sys_get_temp_dir() . DIRECTORY_SEPARATOR . 'abi_tts_cache';
if (!is_dir($cacheDir)) {
    @mkdir($cacheDir, 0777, true);
}

$cacheFile = $cacheDir . DIRECTORY_SEPARATOR . sha1($text) . '.mp3';

if (is_file($cacheFile) && filesize($cacheFile) > 256) {
    header('Content-Type: audio/mpeg');
    header('Cache-Control: public, max-age=86400');
    readfile($cacheFile);
    exit;
}

$url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=id&q=' . rawurlencode($text);
$audioData = false;
$httpCode = 0;

if (function_exists('curl_init')) {
    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 6,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_USERAGENT => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    ]);
    $result = curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if (is_string($result) && $httpCode === 200 && strlen($result) > 256) {
        $audioData = $result;
    }
}

if ($audioData === false) {
    http_response_code(502);
    header('Content-Type: text/plain; charset=utf-8');
    echo 'Gagal mengambil audio TTS.';
    exit;
}

@file_put_contents($cacheFile, $audioData, LOCK_EX);

header('Content-Type: audio/mpeg');
header('Cache-Control: public, max-age=86400');
echo $audioData;
