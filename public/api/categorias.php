<?php
require_once '../../conexao.php';

// Configurar headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

try {
    switch ($method) {
        case 'GET':
            getCategorias();
            break;
        case 'POST':
            criarCategoria($input);
            break;
        case 'PUT':
            atualizarCategoria($input);
            break;
        case 'DELETE':
            deletarCategoria();
            break;
        default:
            jsonResponse([
                'success' => false,
                'error' => 'Método não permitido'
            ], 405);
    }
} catch (Exception $e) {
    jsonResponse([
        'success' => false,
        'error' => 'Erro interno: ' . $e->getMessage()
    ], 500);
}

function getCategorias() {
    global $pdo;
    
    $stmt = $pdo->prepare("SELECT * FROM categorias WHERE ativo = 1 ORDER BY nome ASC");
    $stmt->execute();
    $categorias = $stmt->fetchAll();
    
    // Formatar dados
    foreach ($categorias as &$categoria) {
        $categoria['ativo'] = (bool)$categoria['ativo'];
    }
    
    jsonResponse([
        'success' => true,
        'data' => $categorias
    ]);
}

function criarCategoria($data) {
    $required = ['nome'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    global $pdo;
    
    $stmt = $pdo->prepare("
        INSERT INTO categorias (nome, descricao, ativo)
        VALUES (?, ?, ?)
    ");
    
    $stmt->execute([
        sanitize($data['nome']),
        sanitize($data['descricao'] ?? ''),
        (bool)($data['ativo'] ?? true)
    ]);
    
    $categoria_id = $pdo->lastInsertId();
    
    jsonResponse([
        'success' => true,
        'message' => 'Categoria criada com sucesso',
        'data' => ['id' => $categoria_id]
    ]);
}

function atualizarCategoria($data) {
    $categoria_id = $data['id'] ?? null;
    
    if (!$categoria_id) {
        jsonResponse([
            'success' => false,
            'error' => 'ID da categoria é obrigatório'
        ], 400);
    }
    
    $required = ['nome'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    global $pdo;
    
    $stmt = $pdo->prepare("
        UPDATE categorias 
        SET nome = ?, descricao = ?, ativo = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ");
    
    $stmt->execute([
        sanitize($data['nome']),
        sanitize($data['descricao'] ?? ''),
        (bool)($data['ativo'] ?? true),
        $categoria_id
    ]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse([
            'success' => false,
            'error' => 'Categoria não encontrada'
        ], 404);
    }
    
    jsonResponse([
        'success' => true,
        'message' => 'Categoria atualizada com sucesso'
    ]);
}

function deletarCategoria() {
    $categoria_id = $_GET['id'] ?? null;
    
    if (!$categoria_id) {
        jsonResponse([
            'success' => false,
            'error' => 'ID da categoria é obrigatório'
        ], 400);
    }
    
    global $pdo;
    
    // Verificar se categoria está sendo usada em produtos
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM produtos WHERE categoria_id = ?");
    $stmt->execute([$categoria_id]);
    $result = $stmt->fetch();
    
    if ($result['count'] > 0) {
        // Se está sendo usada, apenas desativar
        $stmt = $pdo->prepare("UPDATE categorias SET ativo = 0 WHERE id = ?");
        $stmt->execute([$categoria_id]);
        
        jsonResponse([
            'success' => true,
            'message' => 'Categoria desativada (está sendo usada em produtos)'
        ]);
    } else {
        // Se não está sendo usada, deletar
        $stmt = $pdo->prepare("DELETE FROM categorias WHERE id = ?");
        $stmt->execute([$categoria_id]);
        
        if ($stmt->rowCount() === 0) {
            jsonResponse([
                'success' => false,
                'error' => 'Categoria não encontrada'
            ], 404);
        }
        
        jsonResponse([
            'success' => true,
            'message' => 'Categoria deletada com sucesso'
        ]);
    }
}

// Funções auxiliares (se não estiverem no config.php)
function jsonResponse($data, $status = 200) {
    http_response_code($status);
    header('Content-Type: application/json');
    echo json_encode($data);
    exit;
}

function validateRequired($data, $required) {
    $missing = [];
    foreach ($required as $field) {
        if (!isset($data[$field]) || empty($data[$field])) {
            $missing[] = $field;
        }
    }
    return $missing;
}

function sanitize($data) {
    if (is_array($data)) {
        return array_map('sanitize', $data);
    }
    return htmlspecialchars(strip_tags(trim($data)));
}
?>
