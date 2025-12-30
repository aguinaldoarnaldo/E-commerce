<?php
require_once '../../conexao.php';

// Configurar headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Método não permitido'
    ]);
    exit;
}

try {
    // Verificar se arquivo foi enviado
    if (!isset($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Nenhum arquivo foi enviado ou erro no upload'
        ]);
        exit;
    }
    
    $file = $_FILES['image'];
    
    // Verificar tipo de arquivo
    $allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    $fileType = mime_content_type($file['tmp_name']);
    
    if (!in_array($fileType, $allowedTypes)) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Tipo de arquivo não permitido. Use JPG, PNG, GIF ou WebP'
        ]);
        exit;
    }
    
    // Verificar tamanho do arquivo (máximo 5MB)
    $maxSize = 5 * 1024 * 1024; // 5MB
    if ($file['size'] > $maxSize) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Arquivo muito grande. Máximo permitido: 5MB'
        ]);
        exit;
    }
    
    // Criar diretório se não existir
    $uploadDir = '../../uploads/produtos/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }
    
    // Gerar nome único para o arquivo
    $extension = pathinfo($file['name'], PATHINFO_EXTENSION);
    $fileName = uniqid() . '_' . time() . '.' . $extension;
    $filePath = $uploadDir . $fileName;
    
    // Mover arquivo para diretório de upload
    if (move_uploaded_file($file['tmp_name'], $filePath)) {
        // Retornar URL do arquivo
        $fileUrl = 'uploads/produtos/' . $fileName;
        
        echo json_encode([
            'success' => true,
            'message' => 'Imagem enviada com sucesso',
            'data' => [
                'url' => $fileUrl,
                'filename' => $fileName,
                'size' => $file['size'],
                'type' => $fileType
            ]
        ]);
        exit;
    } else {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'Erro ao salvar arquivo'
        ]);
        exit;
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Erro interno: ' . $e->getMessage()
    ]);
    exit;
}
?>
