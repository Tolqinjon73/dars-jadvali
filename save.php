<?php

header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode([
        'success' => false,
        'message' => "Noto'g'ri so'rov"
    ]);
    exit;
}

$data = $_POST['data'] ?? '';

$file = __DIR__ . '/darslar.txt';

if (file_put_contents($file, $data, LOCK_EX) !== false) {

    echo json_encode([
        'success' => true,
        'message' => "Ma'lumotlar saqlandi"
    ]);

} else {

    echo json_encode([
        'success' => false,
        'message' => "darslar.txt fayliga yozib bo'lmadi"
    ]);
}
?>
