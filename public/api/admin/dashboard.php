<?php
require_once '../../../conexao.php';

// Configurar headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Verificar método HTTP
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    jsonResponse([
        'success' => false,
        'error' => 'Método não permitido'
    ], 405);
}

try {
    global $pdo;
    
    // Estatísticas gerais
    $stats = [];
    
    // Total de produtos
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM produtos WHERE ativo = 1");
    $stats['total_produtos'] = $stmt->fetch()['total'];
    
    // Total de pedidos
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM pedidos");
    $stats['total_pedidos'] = $stmt->fetch()['total'];
    
    // Total de clientes
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM clientes WHERE ativo = 1");
    $stats['total_clientes'] = $stmt->fetch()['total'];
    
    // Total de vendas
    $stmt = $pdo->query("SELECT SUM(total) as total FROM pedidos WHERE status != 'cancelled'");
    $result = $stmt->fetch();
    $stats['total_vendas'] = $result['total'] ?? 0;
    
    // Pedidos recentes
    $stmt = $pdo->prepare("
        SELECT p.*, c.nome as cliente_nome 
        FROM pedidos p 
        LEFT JOIN clientes c ON p.cliente_id = c.id 
        ORDER BY p.created_at DESC 
        LIMIT 5
    ");
    $stmt->execute();
    $pedidos_recentes = $stmt->fetchAll();
    
    // Produtos em destaque
    $stmt = $pdo->prepare("
        SELECT p.*, c.nome as categoria_nome,
               (SELECT COUNT(*) FROM pedido_itens pi WHERE pi.produto_id = p.id) as vendas
        FROM produtos p 
        LEFT JOIN categorias c ON p.categoria_id = c.id 
        WHERE p.destaque = 1 AND p.ativo = 1
        ORDER BY vendas DESC
        LIMIT 5
    ");
    $stmt->execute();
    $produtos_destaque = $stmt->fetchAll();
    
    // Vendas por mês (últimos 6 meses)
    $stmt = $pdo->prepare("
        SELECT 
            DATE_FORMAT(created_at, '%Y-%m') as mes,
            COUNT(*) as pedidos,
            SUM(total) as vendas
        FROM pedidos 
        WHERE status != 'cancelled' 
        AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(created_at, '%Y-%m')
        ORDER BY mes
    ");
    $stmt->execute();
    $vendas_mensais = $stmt->fetchAll();
    
    // Status dos pedidos
    $stmt = $pdo->query("
        SELECT status, COUNT(*) as total 
        FROM pedidos 
        GROUP BY status
    ");
    $status_pedidos = $stmt->fetchAll();
    
    jsonResponse([
        'success' => true,
        'data' => [
            'stats' => $stats,
            'pedidos_recentes' => $pedidos_recentes,
            'produtos_destaque' => $produtos_destaque,
            'vendas_mensais' => $vendas_mensais,
            'status_pedidos' => $status_pedidos
        ]
    ]);
    
} catch (Exception $e) {
    jsonResponse([
        'success' => false,
        'error' => 'Erro interno: ' . $e->getMessage()
    ], 500);
}
?>
