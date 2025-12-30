<?php
/**
 * Arquivo de Conexão com Banco de Dados
 * Mundo dos Doces Angola - E-commerce
 */

// Configurações do banco de dados
$host = 'localhost';
$dbname = 'mundo_dos_doces';
$username = 'root';
$password = '';

try {
    // Criar conexão PDO
    $pdo = new PDO("mysql:host=$host;dbname=$dbname;charset=utf8", $username, $password);
    
    // Configurar atributos do PDO
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
    
    // Definir timezone para Angola
    $pdo->exec("SET time_zone = '+01:00'");
    
} catch(PDOException $e) {
    // Log do erro (em produção, usar sistema de logs)
    error_log("Erro na conexão com banco de dados: " . $e->getMessage());
    
    // Retornar erro amigável
    die("Erro na conexão com o banco de dados. Tente novamente mais tarde.");
}

// Função para testar conexão
function testarConexao() {
    global $pdo;
    try {
        $stmt = $pdo->query("SELECT 1");
        return true;
    } catch(PDOException $e) {
        return false;
    }
}

// Função para obter informações do banco
function getInfoBanco() {
    global $pdo;
    try {
        $stmt = $pdo->query("SELECT VERSION() as versao, DATABASE() as banco");
        return $stmt->fetch();
    } catch(PDOException $e) {
        return false;
    }
}

// Função para verificar se tabelas existem
function verificarTabelas() {
    global $pdo;
    try {
        $tabelas = ['produtos', 'categorias', 'clientes', 'pedidos', 'pedido_itens', 'administradores', 'configuracoes'];
        $existentes = [];
        
        foreach ($tabelas as $tabela) {
            $stmt = $pdo->query("SHOW TABLES LIKE '$tabela'");
            if ($stmt->rowCount() > 0) {
                $existentes[] = $tabela;
            }
        }
        
        return $existentes;
    } catch(PDOException $e) {
        return false;
    }
}

// Função para obter estatísticas do banco
function getEstatisticasBanco() {
    global $pdo;
    try {
        $stats = [];
        
        // Contar produtos
        $stmt = $pdo->query("SELECT COUNT(*) as total FROM produtos WHERE ativo = 1");
        $stats['produtos'] = $stmt->fetch()['total'];
        
        // Contar categorias
        $stmt = $pdo->query("SELECT COUNT(*) as total FROM categorias WHERE ativo = 1");
        $stats['categorias'] = $stmt->fetch()['total'];
        
        // Contar clientes
        $stmt = $pdo->query("SELECT COUNT(*) as total FROM clientes WHERE ativo = 1");
        $stats['clientes'] = $stmt->fetch()['total'];
        
        // Contar pedidos
        $stmt = $pdo->query("SELECT COUNT(*) as total FROM pedidos");
        $stats['pedidos'] = $stmt->fetch()['total'];
        
        return $stats;
    } catch(PDOException $e) {
        return false;
    }
}

// Função para backup simples (em produção, usar ferramentas específicas)
function fazerBackupSimples() {
    global $pdo, $dbname;
    try {
        $backupFile = "backup_" . date('Y-m-d_H-i-s') . ".sql";
        $command = "mysqldump -h localhost -u root -p$password $dbname > $backupFile";
        
        // Em produção, usar exec() com cuidado
        // exec($command);
        
        return $backupFile;
    } catch(Exception $e) {
        return false;
    }
}

// Função para limpar cache (se necessário)
function limparCache() {
    global $pdo;
    try {
        $pdo->query("FLUSH TABLES");
        $pdo->query("FLUSH LOGS");
        return true;
    } catch(PDOException $e) {
        return false;
    }
}

// Verificar se a conexão está funcionando
if (!testarConexao()) {
    die("Erro: Não foi possível conectar ao banco de dados. Verifique as configurações.");
}

// Log de conexão bem-sucedida (apenas em desenvolvimento)
if (defined('DEBUG') && DEBUG) {
    error_log("Conexão com banco de dados estabelecida com sucesso");
}
?>
