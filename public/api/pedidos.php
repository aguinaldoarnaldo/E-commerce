<?php
require_once '../../conexao.php';

// Configurar headers CORS
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, OPTIONS');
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
            getPedidos();
            break;
        case 'POST':
            criarPedido($input);
            break;
        case 'PUT':
            atualizarPedido($input);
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

function getPedidos() {
    $pedido_id = $_GET['id'] ?? null;
    $cliente_id = $_GET['cliente_id'] ?? null;
    
    global $pdo;
    
    if ($pedido_id) {
        // Buscar pedido específico
        $stmt = $pdo->prepare("
            SELECT p.*, c.nome as cliente_nome, c.email as cliente_email, c.telefone as cliente_telefone
            FROM pedidos p
            LEFT JOIN clientes c ON p.cliente_id = c.id
            WHERE p.id = ?
        ");
        $stmt->execute([$pedido_id]);
        $pedido = $stmt->fetch();
        
        if (!$pedido) {
            jsonResponse([
                'success' => false,
                'error' => 'Pedido não encontrado'
            ], 404);
        }
        
        // Buscar itens do pedido
        $stmt = $pdo->prepare("
            SELECT pi.*, pr.nome as produto_nome, pr.imagem as produto_imagem
            FROM pedido_itens pi
            LEFT JOIN produtos pr ON pi.produto_id = pr.id
            WHERE pi.pedido_id = ?
        ");
        $stmt->execute([$pedido_id]);
        $itens = $stmt->fetchAll();
        
        $pedido['itens'] = $itens;
        
        jsonResponse([
            'success' => true,
            'data' => $pedido
        ]);
    } else {
        // Buscar lista de pedidos
        $sql = "SELECT p.*, c.nome as cliente_nome FROM pedidos p LEFT JOIN clientes c ON p.cliente_id = c.id WHERE 1=1";
        $params = [];
        
        if ($cliente_id) {
            $sql .= " AND p.cliente_id = ?";
            $params[] = $cliente_id;
        }
        
        $sql .= " ORDER BY p.created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $pedidos = $stmt->fetchAll();
        
        jsonResponse([
            'success' => true,
            'data' => $pedidos
        ]);
    }
}

function criarPedido($data) {
    $required = ['cliente', 'itens', 'metodo_pagamento'];
    $missing = validateRequired($data, $required);
    
    if (!empty($missing)) {
        jsonResponse([
            'success' => false,
            'error' => 'Campos obrigatórios: ' . implode(', ', $missing)
        ], 400);
    }
    
    global $pdo;
    
    try {
        $pdo->beginTransaction();
        
        // Criar ou buscar cliente
        $cliente_id = criarOuBuscarCliente($data['cliente']);
        
        // Calcular totais
        $subtotal = 0;
        $frete_gratis_valor = (float)getConfig('frete_gratis_valor', 50);
        $taxa_frete = (float)getConfig('taxa_frete', 10);
        $desconto_pix = (float)getConfig('desconto_pix', 5);
        
        foreach ($data['itens'] as $item) {
            $stmt = $pdo->prepare("SELECT preco, estoque FROM produtos WHERE id = ? AND ativo = 1");
            $stmt->execute([$item['produto_id']]);
            $produto = $stmt->fetch();
            
            if (!$produto) {
                throw new Exception("Produto ID {$item['produto_id']} não encontrado");
            }
            
            if ($produto['estoque'] < $item['quantidade']) {
                throw new Exception("Estoque insuficiente para o produto ID {$item['produto_id']}");
            }
            
            $subtotal += $produto['preco'] * $item['quantidade'];
        }
        
        $frete = $subtotal >= $frete_gratis_valor ? 0 : $taxa_frete;
        $desconto = $data['metodo_pagamento'] === 'pix' ? $subtotal * ($desconto_pix / 100) : 0;
        $total = $subtotal + $frete - $desconto;
        
        // Gerar número do pedido
        $numero_pedido = 'MD' . date('Ymd') . str_pad(rand(1, 9999), 4, '0', STR_PAD_LEFT);
        
        // Criar pedido
        $stmt = $pdo->prepare("
            INSERT INTO pedidos (cliente_id, numero_pedido, subtotal, frete, desconto, total, metodo_pagamento, observacoes)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([
            $cliente_id,
            $numero_pedido,
            $subtotal,
            $frete,
            $desconto,
            $total,
            $data['metodo_pagamento'],
            $data['observacoes'] ?? null
        ]);
        
        $pedido_id = $pdo->lastInsertId();
        
        // Criar itens do pedido e atualizar estoque
        foreach ($data['itens'] as $item) {
            $stmt = $pdo->prepare("SELECT preco FROM produtos WHERE id = ?");
            $stmt->execute([$item['produto_id']]);
            $produto = $stmt->fetch();
            
            $preco_unitario = $produto['preco'];
            $subtotal_item = $preco_unitario * $item['quantidade'];
            
            $stmt = $pdo->prepare("
                INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario, subtotal)
                VALUES (?, ?, ?, ?, ?)
            ");
            $stmt->execute([
                $pedido_id,
                $item['produto_id'],
                $item['quantidade'],
                $preco_unitario,
                $subtotal_item
            ]);
            
            // Atualizar estoque
            $stmt = $pdo->prepare("UPDATE produtos SET estoque = estoque - ? WHERE id = ?");
            $stmt->execute([$item['quantidade'], $item['produto_id']]);
        }
        
        $pdo->commit();
        
        // Limpar carrinho da sessão
        unset($_SESSION['carrinho']);
        
        jsonResponse([
            'success' => true,
            'message' => 'Pedido criado com sucesso',
            'data' => [
                'pedido_id' => $pedido_id,
                'numero_pedido' => $numero_pedido,
                'total' => $total
            ]
        ]);
        
    } catch (Exception $e) {
        $pdo->rollBack();
        jsonResponse([
            'success' => false,
            'error' => $e->getMessage()
        ], 400);
    }
}

function atualizarPedido($data) {
    $pedido_id = $data['id'] ?? null;
    $status = $data['status'] ?? null;
    
    if (!$pedido_id || !$status) {
        jsonResponse([
            'success' => false,
            'error' => 'ID do pedido e status são obrigatórios'
        ], 400);
    }
    
    $status_validos = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!in_array($status, $status_validos)) {
        jsonResponse([
            'success' => false,
            'error' => 'Status inválido'
        ], 400);
    }
    
    global $pdo;
    
    $stmt = $pdo->prepare("UPDATE pedidos SET status = ? WHERE id = ?");
    $stmt->execute([$status, $pedido_id]);
    
    if ($stmt->rowCount() === 0) {
        jsonResponse([
            'success' => false,
            'error' => 'Pedido não encontrado'
        ], 404);
    }
    
    jsonResponse([
        'success' => true,
        'message' => 'Status do pedido atualizado'
    ]);
}

function criarOuBuscarCliente($dados_cliente) {
    global $pdo;
    
    $required = ['nome', 'email', 'telefone'];
    $missing = validateRequired($dados_cliente, $required);
    
    if (!empty($missing)) {
        throw new Exception('Dados do cliente incompletos: ' . implode(', ', $missing));
    }
    
    // Verificar se cliente já existe
    $stmt = $pdo->prepare("SELECT id FROM clientes WHERE email = ?");
    $stmt->execute([$dados_cliente['email']]);
    $cliente = $stmt->fetch();
    
    if ($cliente) {
        return $cliente['id'];
    }
    
    // Criar novo cliente
    $stmt = $pdo->prepare("
        INSERT INTO clientes (nome, email, telefone, endereco, cidade, estado, cep)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");
    $stmt->execute([
        $dados_cliente['nome'],
        $dados_cliente['email'],
        $dados_cliente['telefone'],
        $dados_cliente['endereco'] ?? null,
        $dados_cliente['cidade'] ?? null,
        $dados_cliente['estado'] ?? null,
        $dados_cliente['cep'] ?? null
    ]);
    
    return $pdo->lastInsertId();
}
?>
