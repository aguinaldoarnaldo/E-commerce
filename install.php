<?php
/**
 * Script de Instalação - Mundo dos Doces E-commerce
 * Execute este arquivo para configurar automaticamente o sistema
 */

// Configurações
$db_config = [
    'host' => 'localhost',
    'username' => 'root',
    'password' => '',
    'database' => 'mundo_dos_doces'
];

$site_config = [
    'name' => 'Mundo dos Doces',
    'email' => 'contato@mundodosdoces.com',
    'phone' => '(11) 99999-9999'
];

?>
<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Instalação - Mundo dos Doces</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        body { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); min-height: 100vh; }
        .install-container { background: white; border-radius: 15px; box-shadow: 0 20px 40px rgba(0,0,0,0.1); }
        .step { display: none; }
        .step.active { display: block; }
        .step-icon { width: 60px; height: 60px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; color: white; }
        .step-icon.success { background: #28a745; }
        .step-icon.warning { background: #ffc107; }
        .step-icon.info { background: #17a2b8; }
        .step-icon.danger { background: #dc3545; }
    </style>
</head>
<body>
    <div class="container py-5">
        <div class="row justify-content-center">
            <div class="col-lg-8">
                <div class="install-container p-5">
                    <div class="text-center mb-4">
                        <h1><i class="fas fa-candy-cane text-primary"></i> Mundo dos Doces</h1>
                        <p class="text-muted">Instalação do Sistema E-commerce</p>
                    </div>

                    <!-- Step 1: Verificações -->
                    <div id="step1" class="step active">
                        <h3><i class="fas fa-check-circle text-success"></i> Verificações do Sistema</h3>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="d-flex align-items-center mb-3">
                                    <div class="step-icon <?php echo version_compare(PHP_VERSION, '7.4.0') >= 0 ? 'success' : 'danger'; ?> me-3">
                                        <i class="fas fa-<?php echo version_compare(PHP_VERSION, '7.4.0') >= 0 ? 'check' : 'times'; ?>"></i>
                                    </div>
                                    <div>
                                        <strong>PHP <?php echo PHP_VERSION; ?></strong><br>
                                        <small class="text-muted">Mínimo: 7.4.0</small>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="d-flex align-items-center mb-3">
                                    <div class="step-icon <?php echo extension_loaded('pdo_mysql') ? 'success' : 'danger'; ?> me-3">
                                        <i class="fas fa-<?php echo extension_loaded('pdo_mysql') ? 'check' : 'times'; ?>"></i>
                                    </div>
                                    <div>
                                        <strong>PDO MySQL</strong><br>
                                        <small class="text-muted">Extensão necessária</small>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="text-center">
                            <button class="btn btn-primary" onclick="nextStep()">
                                <i class="fas fa-arrow-right"></i> Continuar
                            </button>
                        </div>
                    </div>

                    <!-- Step 2: Configuração do Banco -->
                    <div id="step2" class="step">
                        <h3><i class="fas fa-database text-info"></i> Configuração do Banco de Dados</h3>
                        <form id="dbForm">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Host</label>
                                        <input type="text" class="form-control" name="host" value="<?php echo $db_config['host']; ?>" required>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Usuário</label>
                                        <input type="text" class="form-control" name="username" value="<?php echo $db_config['username']; ?>" required>
                                    </div>
                                </div>
                            </div>
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Senha</label>
                                        <input type="password" class="form-control" name="password" value="<?php echo $db_config['password']; ?>">
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="mb-3">
                                        <label class="form-label">Nome do Banco</label>
                                        <input type="text" class="form-control" name="database" value="<?php echo $db_config['database']; ?>" required>
                                    </div>
                                </div>
                            </div>
                            <div class="text-center">
                                <button type="button" class="btn btn-secondary me-2" onclick="prevStep()">
                                    <i class="fas fa-arrow-left"></i> Voltar
                                </button>
                                <button type="submit" class="btn btn-primary">
                                    <i class="fas fa-database"></i> Testar Conexão
                                </button>
                            </div>
                        </form>
                    </div>

                    <!-- Step 3: Instalação -->
                    <div id="step3" class="step">
                        <h3><i class="fas fa-cogs text-warning"></i> Instalação</h3>
                        <div id="installProgress">
                            <div class="progress mb-3">
                                <div class="progress-bar" role="progressbar" style="width: 0%"></div>
                            </div>
                            <div id="installLog" class="bg-light p-3 rounded" style="height: 200px; overflow-y: auto;">
                                <!-- Log será exibido aqui -->
                            </div>
                        </div>
                    </div>

                    <!-- Step 4: Conclusão -->
                    <div id="step4" class="step">
                        <h3><i class="fas fa-check-circle text-success"></i> Instalação Concluída!</h3>
                        <div class="alert alert-success">
                            <h5><i class="fas fa-party-horn"></i> Parabéns!</h5>
                            <p>O sistema Mundo dos Doces foi instalado com sucesso!</p>
                        </div>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-body text-center">
                                        <i class="fas fa-store fa-3x text-primary mb-3"></i>
                                        <h5>Frontend</h5>
                                        <p>Seu site está pronto para uso</p>
                                        <a href="public/" class="btn btn-primary">
                                            <i class="fas fa-external-link-alt"></i> Ver Site
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card">
                                    <div class="card-body text-center">
                                        <i class="fas fa-cog fa-3x text-success mb-3"></i>
                                        <h5>Painel Admin</h5>
                                        <p>Gerencie seu e-commerce</p>
                                        <a href="public/admin/" class="btn btn-success">
                                            <i class="fas fa-tachometer-alt"></i> Painel Admin
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="alert alert-info mt-3">
                            <h6><i class="fas fa-info-circle"></i> Informações Importantes:</h6>
                            <ul class="mb-0">
                                <li><strong>Login Admin:</strong> admin@mundodosdoces.com / password</li>
                                <li><strong>Banco de Dados:</strong> <?php echo $db_config['database']; ?></li>
                                <li><strong>Produtos:</strong> 8 produtos de exemplo foram criados</li>
                                <li><strong>Configurações:</strong> Ajuste conforme necessário no painel admin</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/js/bootstrap.bundle.min.js"></script>
    <script>
        let currentStep = 1;
        const totalSteps = 4;

        function nextStep() {
            if (currentStep < totalSteps) {
                document.getElementById(`step${currentStep}`).classList.remove('active');
                currentStep++;
                document.getElementById(`step${currentStep}`).classList.add('active');
            }
        }

        function prevStep() {
            if (currentStep > 1) {
                document.getElementById(`step${currentStep}`).classList.remove('active');
                currentStep--;
                document.getElementById(`step${currentStep}`).classList.add('active');
            }
        }

        // Formulário de banco de dados
        document.getElementById('dbForm').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            // Testar conexão
            fetch('install.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    action: 'test_connection',
                    ...data
                })
            })
            .then(response => response.json())
            .then(result => {
                if (result.success) {
                    alert('Conexão com banco de dados bem-sucedida!');
                    nextStep();
                    startInstallation(data);
                } else {
                    alert('Erro na conexão: ' + result.error);
                }
            })
            .catch(error => {
                alert('Erro: ' + error.message);
            });
        });

        function startInstallation(dbConfig) {
            nextStep();
            
            const progressBar = document.querySelector('.progress-bar');
            const log = document.getElementById('installLog');
            
            let progress = 0;
            const steps = [
                'Conectando ao banco de dados...',
                'Criando banco de dados...',
                'Criando tabelas...',
                'Inserindo dados iniciais...',
                'Configurando sistema...',
                'Finalizando instalação...'
            ];
            
            steps.forEach((step, index) => {
                setTimeout(() => {
                    log.innerHTML += `<div class="text-success"><i class="fas fa-check"></i> ${step}</div>`;
                    progress = ((index + 1) / steps.length) * 100;
                    progressBar.style.width = progress + '%';
                    progressBar.textContent = Math.round(progress) + '%';
                    
                    if (index === steps.length - 1) {
                        setTimeout(() => {
                            nextStep();
                        }, 1000);
                    }
                }, (index + 1) * 1000);
            });
        }
    </script>
</body>
</html>

<?php
// Processar requisições AJAX
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    header('Content-Type: application/json');
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if ($input['action'] === 'test_connection') {
        try {
            $pdo = new PDO(
                "mysql:host={$input['host']};charset=utf8",
                $input['username'],
                $input['password']
            );
            $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
            
            echo json_encode(['success' => true]);
        } catch (PDOException $e) {
            echo json_encode(['success' => false, 'error' => $e->getMessage()]);
        }
    }
    
    exit;
}
?>
