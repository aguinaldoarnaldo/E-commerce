<?php
require_once '../../../conexao.php';

// Configurar headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

$method = $_SERVER['REQUEST_METHOD'];
$input = json_decode(file_get_contents('php://input'), true);

try {
    switch ($method) {
        case 'GET':
            getProdutos();
            break;
        case 'POST':
            criarProduto($input);
            break;
        case 'PUT':
            atualizarProduto($input);
            break;
        case 'DELETE':
            deletarProduto();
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

function getProdutos() {
    global $pdo;
    
    $stmt = $pdo->prepare("
        SELECT p.*, c.nome as categoria_nome 
        FROM produtos p 
        LEFT JOIN categorias c ON p.categoria_id = c.id 
        ORDER BY p.created_at DESC
    ");
    $stmt->execute();
    $produtos = $stmt->fetchAll();
    
    // Formatar dados
    foreach ($produtos as &$produto) {
        $produto['preco'] = (float)$produto['preco'];
        $produto['estoque'] = (int)$produto['estoque'];
        $produto['destaque'] = (bool)$produto['destaque'];
        $produto['ativo'] = (bool)$produto['ativo'];
    }
    
    jsonResponse([
        'success' => true,
        'data' => $produtos
    ]);
}

function criarProduto($data) {
    $required = ['nome', 'preco', 'categoria_id'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    global $pdo;
    
    $stmt = $pdo->prepare("
        INSERT INTO produtos (nome, descricao, preco, imagem, categoria_id, estoque, destaque, badge, ativo)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ");
    
    $stmt->execute([
        sanitize($data['nome']),
        sanitize($data['descricao'] ?? ''),
        (float)$data['preco'],
        sanitize($data['imagem'] ?? ''),
        (int)$data['categoria_id'],
        (int)($data['estoque'] ?? 0),
        (bool)($data['destaque'] ?? false),
        sanitize($data['badge'] ?? ''),
        (bool)($data['ativo'] ?? true)
    ]);
    
    $produto_id = $pdo->lastInsertId();
    
    jsonResponse([
        'success' => true,
        'message' => 'Produto criado com sucesso',
        'data' => ['id' => $produto_id]
    ]);
}

function atualizarProduto($data) {
    $produto_id = $data['id'] ?? null;
    
    if (!$produto_id) {
        jsonResponse([
            'success' => false,
            'error' => 'ID do produto é obrigatório'
        ], 400);
    }
    
    $required = ['nome', 'preco', 'categoria_id'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    global $pdo;
    
    $stmt = $pdo->prepare("
        UPDATE produtos 
        SET nome = ?, descricao = ?, preco = ?, imagem = ?, categoria_id = ?, 
            estoque = ?, destaque = ?, badge = ?, ativo = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    ");
    
    $stmt->execute([
        sanitize($data['nome']),
        sanitize($data['descricao'] ?? ''),
        (float)$data['preco'],
        sanitize($data['imagem'] ?? ''),
        (int)$data['categoria_id'],
        (int)($data['estoque'] ?? 0),
        (bool)($data['destaque'] ?? false),
        sanitize($data['badge'] ?? ''),
        (bool)($data['ativo'] ?? true),
        $produto_id
    ]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse([
            'success' => false,
            'error' => 'Produto não encontrado'
        ], 404);
    }
    
    jsonResponse([
        'success' => true,
        'message' => 'Produto atualizado com sucesso'
    ]);
}

function deletarProduto() {
    $produto_id = $_GET['id'] ?? null;
    
    if (!$produto_id) {
        jsonResponse([
            'success' => false,
            'error' => 'ID do produto é obrigatório'
        ], 400);
    }
    
    global $pdo;
    
    // Verificar se produto está em algum pedido
    $stmt = $pdo->prepare("SELECT COUNT(*) as count FROM pedido_itens WHERE produto_id = ?");
    $stmt->execute([$produto_id]);
    $result = $stmt->fetch();
    
    if ($result['count'] > 0) {
        // Se está em pedidos, apenas desativar
        $stmt = $pdo->prepare("UPDATE produtos SET ativo = 0 WHERE id = ?");
        $stmt->execute([$produto_id]);
        
        jsonResponse([
            'success' => true,
            'message' => 'Produto desativado (está em pedidos)'
        ]);
    } else {
        // Se não está em pedidos, deletar
        $stmt = $pdo->prepare("DELETE FROM produtos WHERE id = ?");
        $stmt->execute([$produto_id]);
        
        if ($stmt->rowCount() === 0) {
            jsonResponse([
                'success' => false,
                'error' => 'Produto não encontrado'
            ], 404);
        }
        
        jsonResponse([
            'success' => true,
            'message' => 'Produto deletado com sucesso'
        ]);
    }
}
?>
