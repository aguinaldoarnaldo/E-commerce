<?php
/**
 * Teste de Conexão com Banco de Dados
 * Mundo dos Doces Angola - E-commerce
 */

echo "<h1>🔧 Teste de Conexão - Mundo dos Doces Angola</h1>";
echo "<hr>";

try {
    // Incluir arquivo de conexão
    require_once 'conexao.php';
    
    echo "<h2>✅ Conexão com Banco de Dados</h2>";
    echo "<p style='color: green;'>✓ Conexão estabelecida com sucesso!</p>";
    
    // Testar informações do banco
    $info = getInfoBanco();
    if ($info) {
        echo "<h3>📊 Informações do Banco:</h3>";
        echo "<ul>";
        echo "<li><strong>Banco:</strong> " . $info['banco'] . "</li>";
        echo "<li><strong>Versão MySQL:</strong> " . $info['versao'] . "</li>";
        echo "</ul>";
    }
    
    // Verificar tabelas
    $tabelas = verificarTabelas();
    if ($tabelas) {
        echo "<h3>📋 Tabelas Existentes:</h3>";
        echo "<ul>";
        foreach ($tabelas as $tabela) {
            echo "<li>✓ " . $tabela . "</li>";
        }
        echo "</ul>";
        
        if (count($tabelas) < 7) {
            echo "<p style='color: orange;'>⚠️ Algumas tabelas estão faltando. Execute o schema.sql</p>";
        }
    }
    
    // Testar estatísticas
    $stats = getEstatisticasBanco();
    if ($stats) {
        echo "<h3>📈 Estatísticas:</h3>";
        echo "<ul>";
        echo "<li><strong>Produtos:</strong> " . $stats['produtos'] . "</li>";
        echo "<li><strong>Categorias:</strong> " . $stats['categorias'] . "</li>";
        echo "<li><strong>Clientes:</strong> " . $stats['clientes'] . "</li>";
        echo "<li><strong>Pedidos:</strong> " . $stats['pedidos'] . "</li>";
        echo "</ul>";
    }
    
    // Testar API de categorias
    echo "<h3>🔗 Teste da API de Categorias:</h3>";
    $stmt = $pdo->query("SELECT * FROM categorias WHERE ativo = 1 ORDER BY nome ASC");
    $categorias = $stmt->fetchAll();
    
    if ($categorias) {
        echo "<p style='color: green;'>✓ Categorias encontradas:</p>";
        echo "<ul>";
        foreach ($categorias as $categoria) {
            echo "<li>" . $categoria['nome'] . " (ID: " . $categoria['id'] . ")</li>";
        }
        echo "</ul>";
    } else {
        echo "<p style='color: red;'>❌ Nenhuma categoria encontrada</p>";
    }
    
    // Testar API de produtos
    echo "<h3>🍰 Teste da API de Produtos:</h3>";
    $stmt = $pdo->query("SELECT COUNT(*) as total FROM produtos WHERE ativo = 1");
    $result = $stmt->fetch();
    
    if ($result['total'] > 0) {
        echo "<p style='color: green;'>✓ " . $result['total'] . " produtos encontrados</p>";
        
        // Mostrar alguns produtos
        $stmt = $pdo->query("SELECT nome, preco FROM produtos WHERE ativo = 1 LIMIT 3");
        $produtos = $stmt->fetchAll();
        
        echo "<ul>";
        foreach ($produtos as $produto) {
            echo "<li>" . $produto['nome'] . " - " . number_format($produto['preco'], 0, ',', '.') . " Kz</li>";
        }
        echo "</ul>";
    } else {
        echo "<p style='color: red;'>❌ Nenhum produto encontrado</p>";
    }
    
    echo "<hr>";
    echo "<h2>🎉 Teste Concluído com Sucesso!</h2>";
    echo "<p>O sistema está funcionando corretamente. Você pode:</p>";
    echo "<ul>";
    echo "<li><a href='public/'>Acessar o site</a></li>";
    echo "<li><a href='public/admin/'>Acessar o painel admin</a></li>";
    echo "<li><a href='public/api/categorias.php'>Testar API de categorias</a></li>";
    echo "</ul>";
    
} catch (Exception $e) {
    echo "<h2>❌ Erro na Conexão</h2>";
    echo "<p style='color: red;'>Erro: " . $e->getMessage() . "</p>";
    
    echo "<h3>🔧 Soluções Possíveis:</h3>";
    echo "<ul>";
    echo "<li>Verifique se o MySQL está rodando</li>";
    echo "<li>Confirme as credenciais no arquivo conexao.php</li>";
    echo "<li>Verifique se o banco 'mundo_dos_doces' existe</li>";
    echo "<li>Execute o arquivo database/schema.sql</li>";
    echo "</ul>";
}

echo "<hr>";
echo "<p><small>Teste realizado em: " . date('d/m/Y H:i:s') . "</small></p>";
?>