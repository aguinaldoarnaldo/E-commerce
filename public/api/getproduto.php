<?php
require_once '../../conexao.php';

// Configurar headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

try {
    $id = $_GET['id'] ?? null;
    
    if (!$id) {
        jsonResponse([
            'success' => false,
            'error' => 'ID do produto é obrigatório'
        ], 400);
    }
    
    $stmt = $pdo->prepare("
        SELECT p.*, c.nome as categoria_nome 
        FROM produtos p 
        LEFT JOIN categorias c ON p.categoria_id = c.id 
        WHERE p.id = ? AND p.ativo = 1
    ");
    $stmt->execute([$id]);
    $produto = $stmt->fetch();
    
    if (!$produto) {
        jsonResponse([
            'success' => false,
            'error' => 'Produto não encontrado'
        ], 404);
    }
    
    // Formatar dados
    $produto['preco'] = (float)$produto['preco'];
    $produto['estoque'] = (int)$produto['estoque'];
    $produto['destaque'] = (bool)$produto['destaque'];
    $produto['ativo'] = (bool)$produto['ativo'];
    
    // Buscar produtos relacionados
    $stmt = $pdo->prepare("
        SELECT p.*, c.nome as categoria_nome 
        FROM produtos p 
        LEFT JOIN categorias c ON p.categoria_id = c.id 
        WHERE p.categoria_id = ? AND p.id != ? AND p.ativo = 1 
        ORDER BY p.destaque DESC, p.created_at DESC 
        LIMIT 4
    ");
    $stmt->execute([$produto['categoria_id'], $id]);
    $relacionados = $stmt->fetchAll();
    
    // Formatar produtos relacionados
    foreach ($relacionados as &$relacionado) {
        $relacionado['preco'] = (float)$relacionado['preco'];
        $relacionado['estoque'] = (int)$relacionado['estoque'];
        $relacionado['destaque'] = (bool)$relacionado['destaque'];
        $relacionado['ativo'] = (bool)$relacionado['ativo'];
    }
    
    jsonResponse([
        'success' => true,
        'data' => $produto,
        'relacionados' => $relacionados
    ]);
    
} catch(PDOException $e) {
    jsonResponse([
        'success' => false,
        'error' => 'Erro ao buscar produto: ' . $e->getMessage()
    ], 500);
}
?>
