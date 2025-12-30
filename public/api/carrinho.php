<?php
require_once '../../conexao.php';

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
            getCarrinho();
            break;
        case 'POST':
            adicionarAoCarrinho($input);
            break;
        case 'PUT':
            atualizarCarrinho($input);
            break;
        case 'DELETE':
            removerDoCarrinho($input);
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

function getCarrinho() {
    // Simular carrinho baseado em sessão ou token
    $carrinho = $_SESSION['carrinho'] ?? [];
    
    // Buscar dados completos dos produtos
    if (!empty($carrinho)) {
        $ids = array_column($carrinho, 'id');
        $placeholders = str_repeat('?,', count($ids) - 1) . '?';
        
        global $pdo;
        $stmt = $pdo->prepare("SELECT * FROM produtos WHERE id IN ($placeholders) AND ativo = 1");
        $stmt->execute($ids);
        $produtos = $stmt->fetchAll();
        
        // Combinar dados do carrinho com dados dos produtos
        foreach ($carrinho as &$item) {
            $produto = array_filter($produtos, function($p) use ($item) {
                return $p['id'] == $item['id'];
            });
            $produto = reset($produto);
            
            if ($produto) {
                $item['nome'] = $produto['nome'];
                $item['preco'] = (float)$produto['preco'];
                $item['imagem'] = $produto['imagem'];
                $item['subtotal'] = $item['quantidade'] * $produto['preco'];
            }
        }
    }
    
    $total = array_sum(array_column($carrinho, 'subtotal'));
    
    jsonResponse([
        'success' => true,
        'data' => [
            'itens' => $carrinho,
            'total' => $total,
            'quantidade_total' => array_sum(array_column($carrinho, 'quantidade'))
        ]
    ]);
}

function adicionarAoCarrinho($data) {
    $required = ['produto_id', 'quantidade'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    $produto_id = (int)$data['produto_id'];
    $quantidade = (int)$data['quantidade'];
    
    if ($quantidade <= 0) {
        jsonResponse([
            'success' => false,
            'error' => 'Quantidade deve ser maior que zero'
        ], 400);
    }
    
    // Verificar se produto existe e está ativo
    global $pdo;
    $stmt = $pdo->prepare("SELECT * FROM produtos WHERE id = ? AND ativo = 1");
    $stmt->execute([$produto_id]);
    $produto = $stmt->fetch();
    
    if (!$produto) {
        jsonResponse([
            'success' => false,
            'error' => 'Produto não encontrado'
        ], 404);
    }
    
    // Verificar estoque
    if ($produto['estoque'] < $quantidade) {
        jsonResponse([
            'success' => false,
            'error' => 'Estoque insuficiente. Disponível: ' . $produto['estoque']
        ], 400);
    }
    
    // Inicializar carrinho se não existir
    if (!isset($_SESSION['carrinho'])) {
        $_SESSION['carrinho'] = [];
    }
    
    // Verificar se produto já está no carrinho
    $index = array_search($produto_id, array_column($_SESSION['carrinho'], 'id'));
    
    if ($index !== false) {
        // Atualizar quantidade
        $_SESSION['carrinho'][$index]['quantidade'] += $quantidade;
    } else {
        // Adicionar novo item
        $_SESSION['carrinho'][] = [
            'id' => $produto_id,
            'quantidade' => $quantidade
        ];
    }
    
    jsonResponse([
        'success' => true,
        'message' => 'Produto adicionado ao carrinho',
        'data' => [
            'produto' => $produto['nome'],
            'quantidade' => $quantidade
        ]
    ]);
}

function atualizarCarrinho($data) {
    $required = ['produto_id', 'quantidade'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    $produto_id = (int)$data['produto_id'];
    $quantidade = (int)$data['quantidade'];
    
    if (!isset($_SESSION['carrinho'])) {
        jsonResponse([
            'success' => false,
            'error' => 'Carrinho vazio'
        ], 400);
    }
    
    $index = array_search($produto_id, array_column($_SESSION['carrinho'], 'id'));
    
    if ($index === false) {
        jsonResponse([
            'success' => false,
            'error' => 'Produto não encontrado no carrinho'
        ], 404);
    }
    
    if ($quantidade <= 0) {
        // Remover item se quantidade for zero ou negativa
        unset($_SESSION['carrinho'][$index]);
        $_SESSION['carrinho'] = array_values($_SESSION['carrinho']); // Reindexar array
    } else {
        // Verificar estoque
        global $pdo;
        $stmt = $pdo->prepare("SELECT estoque FROM produtos WHERE id = ?");
        $stmt->execute([$produto_id]);
        $produto = $stmt->fetch();
        
        if ($produto && $produto['estoque'] < $quantidade) {
            jsonResponse([
                'success' => false,
                'error' => 'Estoque insuficiente. Disponível: ' . $produto['estoque']
            ], 400);
        }
        
        $_SESSION['carrinho'][$index]['quantidade'] = $quantidade;
    }
    
    jsonResponse([
        'success' => true,
        'message' => 'Carrinho atualizado'
    ]);
}

function removerDoCarrinho($data) {
    $produto_id = $data['produto_id'] ?? null;
    
    if (!$produto_id) {
        jsonResponse([
            'success' => false,
            'error' => 'ID do produto é obrigatório'
        ], 400);
    }
    
    if (!isset($_SESSION['carrinho'])) {
        jsonResponse([
            'success' => false,
            'error' => 'Carrinho vazio'
        ], 400);
    }
    
    $index = array_search($produto_id, array_column($_SESSION['carrinho'], 'id'));
    
    if ($index === false) {
        jsonResponse([
            'success' => false,
            'error' => 'Produto não encontrado no carrinho'
        ], 404);
    }
    
    unset($_SESSION['carrinho'][$index]);
    $_SESSION['carrinho'] = array_values($_SESSION['carrinho']); // Reindexar array
    
    jsonResponse([
        'success' => true,
        'message' => 'Produto removido do carrinho'
    ]);
}
?>
