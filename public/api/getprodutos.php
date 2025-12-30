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
    // Parâmetros de filtro
    $categoria = $_GET['categoria'] ?? null;
    $busca = $_GET['busca'] ?? null;
    $destaque = $_GET['destaque'] ?? null;
    $limite = $_GET['limite'] ?? null;
    
    // Construir query
    $sql = "SELECT p.*, c.nome as categoria_nome 
            FROM produtos p 
            LEFT JOIN categorias c ON p.categoria_id = c.id 
            WHERE p.ativo = 1";
    $params = [];
    
    if ($categoria && $categoria !== 'all') {
        $sql .= " AND c.nome = ?";
        $params[] = $categoria;
    }
    
    if ($busca) {
        $sql .= " AND (p.nome LIKE ? OR p.descricao LIKE ?)";
        $params[] = "%$busca%";
        $params[] = "%$busca%";
    }
    
    if ($destaque) {
        $sql .= " AND p.destaque = 1";
    }
    
    $sql .= " ORDER BY p.destaque DESC, p.created_at DESC";
    
    if ($limite) {
        $sql .= " LIMIT ?";
        $params[] = (int)$limite;
    }
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $produtos = $stmt->fetchAll();
    
    // Formatar preços
    foreach ($produtos as &$produto) {
        $produto['preco'] = (float)$produto['preco'];
        $produto['estoque'] = (int)$produto['estoque'];
        $produto['destaque'] = (bool)$produto['destaque'];
        $produto['ativo'] = (bool)$produto['ativo'];
    }
    
    jsonResponse([
        'success' => true,
        'data' => $produtos,
        'total' => count($produtos)
    ]);
    
} catch(PDOException $e) {
    jsonResponse([
        'success' => false,
        'error' => 'Erro ao buscar produtos: ' . $e->getMessage()
    ], 500);
}
?>
