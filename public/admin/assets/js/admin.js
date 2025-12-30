// JavaScript para painel administrativo
let currentPage = 'dashboard';

document.addEventListener('DOMContentLoaded', function() {
    // Verificar autenticação
    checkAuth();
    
    // Carregar dados iniciais
    loadDashboard();
    
    // Configurar formulários
    setupForms();
});

// Verificar autenticação
function checkAuth() {
    const token = localStorage.getItem('admin_token');
    if (!token) {
        // Simular login (em produção, implementar sistema de login real)
        localStorage.setItem('admin_token', 'admin_token_demo');
    }
}

// Mostrar página
function showPage(page) {
    // Esconder todas as páginas
    document.querySelectorAll('.page-content').forEach(p => {
        p.classList.remove('active');
    });
    
    // Mostrar página selecionada
    document.getElementById(page).classList.add('active');
    
    // Atualizar menu ativo
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${page}"]`).classList.add('active');
    
    // Atualizar título
    const titles = {
        'dashboard': 'Dashboard',
        'produtos': 'Produtos',
        'pedidos': 'Pedidos',
        'clientes': 'Clientes',
        'categorias': 'Categorias',
        'configuracoes': 'Configurações'
    };
    document.getElementById('pageTitle').textContent = titles[page];
    
    currentPage = page;
    
    // Carregar dados da página
    switch(page) {
        case 'dashboard':
            loadDashboard();
            break;
        case 'produtos':
            loadProdutos();
            break;
        case 'pedidos':
            loadPedidos();
            break;
        case 'clientes':
            loadClientes();
            break;
        case 'categorias':
            loadCategorias();
            break;
        case 'configuracoes':
            loadConfiguracoes();
            break;
    }
}

// Toggle sidebar
function toggleSidebar() {
    document.getElementById('adminSidebar').classList.toggle('collapsed');
}

// Carregar dashboard
function loadDashboard() {
    // Simular dados (em produção, fazer requisições reais para a API)
    document.getElementById('totalProdutos').textContent = '8';
    document.getElementById('totalPedidos').textContent = '24';
    document.getElementById('totalClientes').textContent = '12';
    document.getElementById('totalVendas').textContent = '68.750 Kz';
    
    // Carregar pedidos recentes
    loadPedidosRecentes();
    
    // Carregar produtos em destaque
    loadProdutosDestaque();
}

// Carregar pedidos recentes
function loadPedidosRecentes() {
    const pedidosRecentes = document.getElementById('pedidosRecentes');
    
    // Simular dados
    const pedidos = [
        { id: 1, cliente: 'João Silva', total: '2.500 Kz', status: 'pending', data: '2024-01-15' },
        { id: 2, cliente: 'Maria Santos', total: '2.100 Kz', status: 'processing', data: '2024-01-15' },
        { id: 3, cliente: 'Pedro Costa', total: '3.000 Kz', status: 'shipped', data: '2024-01-14' },
        { id: 4, cliente: 'Ana Oliveira', total: '700 Kz', status: 'delivered', data: '2024-01-14' }
    ];
    
    pedidosRecentes.innerHTML = pedidos.map(pedido => `
        <tr>
            <td>#${pedido.id}</td>
            <td>${pedido.cliente}</td>
            <td>${pedido.total}</td>
            <td><span class="badge bg-${getStatusColor(pedido.status)}">${getStatusText(pedido.status)}</span></td>
            <td>${formatDate(pedido.data)}</td>
        </tr>
    `).join('');
}

// Carregar produtos em destaque
function loadProdutosDestaque() {
    const produtosDestaque = document.getElementById('produtosDestaque');
    
    // Simular dados
    const produtos = [
        { nome: 'Bolo de Chocolate', vendas: 15, estoque: 8 },
        { nome: 'Torta de Morango', vendas: 12, estoque: 5 },
        { nome: 'Bolo Red Velvet', vendas: 8, estoque: 3 }
    ];
    
    produtosDestaque.innerHTML = produtos.map(produto => `
        <div class="d-flex justify-content-between align-items-center mb-2">
            <div>
                <strong>${produto.nome}</strong>
                <br>
                <small class="text-muted">${produto.vendas} vendas</small>
            </div>
            <span class="badge bg-${produto.estoque < 5 ? 'warning' : 'success'}">
                ${produto.estoque} em estoque
            </span>
        </div>
    `).join('');
}

// Carregar produtos
function loadProdutos() {
    const produtosTable = document.getElementById('produtosTable');
    
    // Simular dados
    /*const produtos = [
        { id: 1, nome: 'Bolo de Chocolate', preco: 2500.00, estoque: 8, categoria: 'Bolos', ativo: true, imagem: 'uploads/produtos/bolo_chocolate.jpg' },
        { id: 2, nome: 'Torta de Morango', preco: 2100.00, estoque: 5, categoria: 'Tortas', ativo: true, imagem: 'uploads/produtos/torta_morango.jpg' },
        { id: 3, nome: 'Cookies de Chocolate', preco: 700.00, estoque: 20, categoria: 'Cookies', ativo: true, imagem: 'uploads/produtos/cookies_chocolate.jpg' }
    ];*/
    
    produtosTable.innerHTML = produtos.map(produto => `
        <tr>
            <td>${produto.id}</td>
            <td><img src="${produto.imagem}" alt="${produto.nome}" class="table-image"></td>
            <td>${produto.nome}</td>
            <td>${produto.preco.toLocaleString('pt-AO')} Kz</td>
            <td><span class="badge bg-${produto.estoque < 5 ? 'warning' : 'success'}">${produto.estoque}</span></td>
            <td>${produto.categoria}</td>
            <td><span class="badge bg-${produto.ativo ? 'success' : 'secondary'}">${produto.ativo ? 'Ativo' : 'Inativo'}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="editProduto(${produto.id})">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteProduto(${produto.id})">
                    <i class="fas fa-trash"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Carregar pedidos
function loadPedidos() {
    const pedidosTable = document.getElementById('pedidosTable');
    
    // Simular dados
    const pedidos = [
        { id: 1, numero: 'MD202401150001', cliente: 'João Silva', total: 2500.00, status: 'pending', data: '2024-01-15' },
        { id: 2, numero: 'MD202401150002', cliente: 'Maria Santos', total: 2100.00, status: 'processing', data: '2024-01-15' },
        { id: 3, numero: 'MD202401140001', cliente: 'Pedro Costa', total: 3000.00, status: 'shipped', data: '2024-01-14' }
    ];
    
    pedidosTable.innerHTML = pedidos.map(pedido => `
        <tr>
            <td>${pedido.id}</td>
            <td>${pedido.numero}</td>
            <td>${pedido.cliente}</td>
            <td>${pedido.total.toLocaleString('pt-AO')} Kz</td>
            <td>
                <select class="form-select form-select-sm" onchange="updatePedidoStatus(${pedido.id}, this.value)">
                    <option value="pending" ${pedido.status === 'pending' ? 'selected' : ''}>Pendente</option>
                    <option value="processing" ${pedido.status === 'processing' ? 'selected' : ''}>Processando</option>
                    <option value="shipped" ${pedido.status === 'shipped' ? 'selected' : ''}>Enviado</option>
                    <option value="delivered" ${pedido.status === 'delivered' ? 'selected' : ''}>Entregue</option>
                    <option value="cancelled" ${pedido.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
                </select>
            </td>
            <td>${formatDate(pedido.data)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewPedido(${pedido.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Carregar clientes
function loadClientes() {
    const clientesTable = document.getElementById('clientesTable');
    
    // Simular dados
    const clientes = [
        { id: 1, nome: 'João Silva', email: 'joao@email.com', telefone: '+244 923 456 789', cidade: 'Luanda', data: '2024-01-10' },
        { id: 2, nome: 'Maria Santos', email: 'maria@email.com', telefone: '+244 924 567 890', cidade: 'Luanda', data: '2024-01-12' },
        { id: 3, nome: 'Pedro Costa', email: 'pedro@email.com', telefone: '+244 925 678 901', cidade: 'Benguela', data: '2024-01-14' }
    ];
    
    clientesTable.innerHTML = clientes.map(cliente => `
        <tr>
            <td>${cliente.id}</td>
            <td>${cliente.nome}</td>
            <td>${cliente.email}</td>
            <td>${cliente.telefone}</td>
            <td>${cliente.cidade}</td>
            <td>${formatDate(cliente.data)}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewCliente(${cliente.id})">
                    <i class="fas fa-eye"></i>
                </button>
            </td>
        </tr>
    `).join('');
}

// Carregar categorias
function loadCategorias() {
    const categoriasTable = document.getElementById('categoriasTable');
    
    fetch('../api/categorias.php')
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                categoriasTable.innerHTML = result.data.map(categoria => `
                    <tr>
                        <td>${categoria.id}</td>
                        <td>${categoria.nome}</td>
                        <td>${categoria.descricao || '-'}</td>
                        <td><span class="badge bg-${categoria.ativo ? 'success' : 'secondary'}">${categoria.ativo ? 'Ativa' : 'Inativa'}</span></td>
                        <td>
                            <button class="btn btn-sm btn-outline-primary" onclick="editCategoria(${categoria.id})">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger" onclick="deleteCategoria(${categoria.id})">
                                <i class="fas fa-trash"></i>
                            </button>
                        </td>
                    </tr>
                `).join('');
            } else {
                categoriasTable.innerHTML = `
                    <tr>
                        <td colspan="5" class="text-center text-danger">
                            Erro ao carregar categorias: ${result.error}
                        </td>
                    </tr>
                `;
            }
        })
        .catch(error => {
            categoriasTable.innerHTML = `
                <tr>
                    <td colspan="5" class="text-center text-danger">
                        Erro ao carregar categorias: ${error.message}
                    </td>
                </tr>
            `;
        });
}

// Carregar configurações
function loadConfiguracoes() {
    // Simular dados
    document.getElementById('frete_gratis_valor').value = '5000.00';
    document.getElementById('taxa_frete').value = '500.00';
    document.getElementById('desconto_pix').value = '5';
    document.getElementById('site_nome').value = 'Mundo dos Doces Angola';
    document.getElementById('site_email').value = 'contato@mundodosdoces.ao';
    document.getElementById('site_telefone').value = '+244 946 464 376';
}

// Configurar formulários
function setupForms() {
    // Formulário de configurações
    document.getElementById('configForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveConfiguracoes();
    });
}

// Salvar configurações
function saveConfiguracoes() {
    const configs = {
        frete_gratis_valor: document.getElementById('frete_gratis_valor').value,
        taxa_frete: document.getElementById('taxa_frete').value,
        desconto_pix: document.getElementById('desconto_pix').value,
        site_nome: document.getElementById('site_nome').value,
        site_email: document.getElementById('site_email').value,
        site_telefone: document.getElementById('site_telefone').value
    };
    
    // Simular salvamento
    showNotification('Configurações salvas com sucesso!', 'success');
}

// Mostrar modal de produto
function showProdutoModal(produto = null) {
    const modal = new bootstrap.Modal(document.getElementById('produtoModal'));
    const title = document.getElementById('produtoModalTitle');
    
    // Carregar categorias primeiro
    loadCategoriasForSelect().then(() => {
        if (produto) {
            title.textContent = 'Editar Produto';
            // Preencher formulário com dados do produto
            document.getElementById('produto_id').value = produto.id;
            document.getElementById('produto_nome').value = produto.nome;
            document.getElementById('produto_preco').value = produto.preco;
            document.getElementById('produto_descricao').value = produto.descricao;
            document.getElementById('produto_categoria').value = produto.categoria_id;
            document.getElementById('produto_estoque').value = produto.estoque;
            document.getElementById('produto_imagem').value = produto.imagem;
            document.getElementById('produto_badge').value = produto.badge || '';
            document.getElementById('produto_destaque').checked = produto.destaque;
            document.getElementById('produto_ativo').checked = produto.ativo;
        } else {
            title.textContent = 'Novo Produto';
            document.getElementById('produtoForm').reset();
            document.getElementById('produto_ativo').checked = true;
        }
        
        modal.show();
    });
}

// Carregar categorias para o select
function loadCategoriasForSelect() {
    return fetch('../api/categorias.php')
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                const select = document.getElementById('produto_categoria');
                select.innerHTML = '<option value="">Selecione uma categoria</option>';
                
                result.data.forEach(categoria => {
                    const option = document.createElement('option');
                    option.value = categoria.id;
                    option.textContent = categoria.nome;
                    select.appendChild(option);
                });
            } else {
                showNotification('Erro ao carregar categorias: ' + result.error, 'error');
            }
        })
        .catch(error => {
            showNotification('Erro ao carregar categorias: ' + error.message, 'error');
        });
}

// Salvar produto
function saveProduto() {
    const form = document.getElementById('produtoForm');
    
    // Validar formulário
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const imageFile = document.getElementById('produto_imagem').files[0];
    const produtoId = document.getElementById('produto_id').value;
    
    // Se é um novo produto e tem imagem, fazer upload primeiro
    if (!produtoId && imageFile) {
        uploadImage(imageFile).then(imageUrl => {
            saveProdutoData(imageUrl);
        }).catch(error => {
            showNotification('Erro ao fazer upload da imagem: ' + error, 'error');
        });
    } else {
        // Se é edição ou não tem imagem, salvar diretamente
        const currentImage = document.getElementById('produto_imagem').getAttribute('data-current-image') || '';
        saveProdutoData(currentImage);
    }
}

// Fazer upload da imagem
function uploadImage(file) {
    return new Promise((resolve, reject) => {
        const formData = new FormData();
        formData.append('image', file);
        
        fetch('../api/upload.php', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.text(); // Usar text() primeiro para debug
        })
        .then(text => {
            try {
                const result = JSON.parse(text);
                if (result.success) {
                    resolve(result.data.url);
                } else {
                    reject(result.error || 'Erro desconhecido');
                }
            } catch (e) {
                console.error('Erro ao fazer parse do JSON:', text);
                reject('Resposta inválida do servidor: ' + text.substring(0, 100));
            }
        })
        .catch(error => {
            console.error('Erro no upload:', error);
            reject(error.message || 'Erro de conexão');
        });
    });
}

// Salvar dados do produto
function saveProdutoData(imageUrl) {
    const produtoData = {
        id: document.getElementById('produto_id').value || null,
        nome: document.getElementById('produto_nome').value,
        descricao: document.getElementById('produto_descricao').value,
        preco: parseFloat(document.getElementById('produto_preco').value),
        categoria_id: parseInt(document.getElementById('produto_categoria').value),
        estoque: parseInt(document.getElementById('produto_estoque').value),
        imagem: imageUrl,
        badge: document.getElementById('produto_badge').value,
        destaque: document.getElementById('produto_destaque').checked,
        ativo: document.getElementById('produto_ativo').checked
    };
    
    // Simular salvamento (em produção, fazer requisição para API)
    showNotification('Produto salvo com sucesso!', 'success');
    
    // Fechar modal
    const modal = bootstrap.Modal.getInstance(document.getElementById('produtoModal'));
    modal.hide();
    
    // Recarregar lista
    loadProdutos();
}

// Preview da imagem
function previewImage(input) {
    const preview = document.getElementById('imagePreview');
    const previewImg = document.getElementById('previewImg');
    
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            previewImg.src = e.target.result;
            preview.style.display = 'block';
        };
        
        reader.readAsDataURL(input.files[0]);
    } else {
        preview.style.display = 'none';
    }
}

// Editar produto
function editProduto(id) {
    // Simular busca do produto
    const produto = {
        id: id,
        nome: 'Bolo de Chocolate',
        preco: 2500.00,
        descricao: 'Delicioso bolo de chocolate',
        categoria_id: 1,
        estoque: 8,
        imagem: 'https://example.com/image.jpg',
        badge: 'Mais Vendido',
        destaque: true,
        ativo: true
    };
    
    showProdutoModal(produto);
}

// Deletar produto
function deleteProduto(id) {
    if (confirm('Tem certeza que deseja deletar este produto?')) {
        showNotification('Produto deletado com sucesso!', 'success');
        loadProdutos();
    }
}

// Mostrar modal de categoria
function showCategoriaModal(categoria = null) {
    const modal = new bootstrap.Modal(document.getElementById('categoriaModal'));
    const title = document.getElementById('categoriaModalTitle');
    
    if (categoria) {
        title.textContent = 'Editar Categoria';
        document.getElementById('categoria_id').value = categoria.id;
        document.getElementById('categoria_nome').value = categoria.nome;
        document.getElementById('categoria_descricao').value = categoria.descricao || '';
        document.getElementById('categoria_ativo').checked = categoria.ativo;
    } else {
        title.textContent = 'Nova Categoria';
        document.getElementById('categoriaForm').reset();
        document.getElementById('categoria_ativo').checked = true;
    }
    
    modal.show();
}

// Salvar categoria
function saveCategoria() {
    const form = document.getElementById('categoriaForm');
    
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const categoriaData = {
        id: document.getElementById('categoria_id').value || null,
        nome: document.getElementById('categoria_nome').value,
        descricao: document.getElementById('categoria_descricao').value,
        ativo: document.getElementById('categoria_ativo').checked
    };
    
    const url = '../api/categorias.php';
    const method = categoriaData.id ? 'PUT' : 'POST';
    
    fetch(url, {
        method: method,
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(categoriaData)
    })
    .then(response => response.json())
    .then(result => {
        if (result.success) {
            showNotification(result.message || 'Categoria salva com sucesso!', 'success');
            
            const modal = bootstrap.Modal.getInstance(document.getElementById('categoriaModal'));
            modal.hide();
            
            loadCategorias();
        } else {
            showNotification('Erro ao salvar categoria: ' + result.error, 'error');
        }
    })
    .catch(error => {
        showNotification('Erro ao salvar categoria: ' + error.message, 'error');
    });
}

// Editar categoria
function editCategoria(id) {
    fetch('../api/categorias.php')
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                const categoria = result.data.find(c => c.id == id);
                if (categoria) {
                    showCategoriaModal(categoria);
                } else {
                    showNotification('Categoria não encontrada', 'error');
                }
            } else {
                showNotification('Erro ao carregar categoria: ' + result.error, 'error');
            }
        })
        .catch(error => {
            showNotification('Erro ao carregar categoria: ' + error.message, 'error');
        });
}

// Deletar categoria
function deleteCategoria(id) {
    if (confirm('Tem certeza que deseja deletar esta categoria?')) {
        fetch(`../api/categorias.php?id=${id}`, {
            method: 'DELETE'
        })
        .then(response => response.json())
        .then(result => {
            if (result.success) {
                showNotification(result.message || 'Categoria deletada com sucesso!', 'success');
                loadCategorias();
            } else {
                showNotification('Erro ao deletar categoria: ' + result.error, 'error');
            }
        })
        .catch(error => {
            showNotification('Erro ao deletar categoria: ' + error.message, 'error');
        });
    }
}

// Atualizar status do pedido
function updatePedidoStatus(id, status) {
    showNotification(`Status do pedido #${id} atualizado para ${getStatusText(status)}`, 'success');
}

// Ver pedido
function viewPedido(id) {
    showNotification(`Visualizando pedido #${id}`, 'info');
}

// Ver cliente
function viewCliente(id) {
    showNotification(`Visualizando cliente #${id}`, 'info');
}

// Logout
function logout() {
    if (confirm('Tem certeza que deseja sair?')) {
        localStorage.removeItem('admin_token');
        window.location.href = '../index.html';
    }
}

// Funções auxiliares
function getStatusColor(status) {
    const colors = {
        'pending': 'warning',
        'processing': 'info',
        'shipped': 'primary',
        'delivered': 'success',
        'cancelled': 'danger'
    };
    return colors[status] || 'secondary';
}

function getStatusText(status) {
    const texts = {
        'pending': 'Pendente',
        'processing': 'Processando',
        'shipped': 'Enviado',
        'delivered': 'Entregue',
        'cancelled': 'Cancelado'
    };
    return texts[status] || status;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

function showNotification(message, type = 'info') {
    // Criar elemento de notificação
    const notification = document.createElement('div');
    notification.className = `alert alert-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'info'} alert-dismissible fade show position-fixed`;
    notification.style.cssText = 'top: 20px; right: 20px; z-index: 9999; min-width: 300px;';
    notification.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    
    document.body.appendChild(notification);
    
    // Remover após 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Adicionar estilos específicos para admin
const adminStyles = document.createElement('style');
adminStyles.textContent = `
    .admin-body {
        background: #f8f9fa;
        margin: 0;
        padding: 0;
    }
    
    .admin-sidebar {
        position: fixed;
        top: 0;
        left: 0;
        width: 250px;
        height: 100vh;
        background: #2c3e50;
        color: white;
        z-index: 1000;
        transition: width 0.3s ease;
    }
    
    .admin-sidebar.collapsed {
        width: 60px;
    }
    
    .sidebar-header {
        padding: 1.5rem;
        border-bottom: 1px solid #34495e;
        text-align: center;
    }
    
    .sidebar-header h3 {
        margin: 0;
        font-size: 1.2rem;
    }
    
    .sidebar-menu {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    
    .menu-item {
        border-bottom: 1px solid #34495e;
    }
    
    .menu-item a {
        display: flex;
        align-items: center;
        padding: 1rem 1.5rem;
        color: white;
        text-decoration: none;
        transition: background 0.3s ease;
    }
    
    .menu-item a:hover,
    .menu-item.active a {
        background: #34495e;
        color: white;
    }
    
    .menu-item i {
        width: 20px;
        margin-right: 0.75rem;
    }
    
    .sidebar-footer {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 1rem;
        border-top: 1px solid #34495e;
    }
    
    .sidebar-footer .btn {
        width: 100%;
        margin-bottom: 0.5rem;
    }
    
    .admin-main {
        margin-left: 250px;
        min-height: 100vh;
        transition: margin-left 0.3s ease;
    }
    
    .admin-sidebar.collapsed + .admin-main {
        margin-left: 60px;
    }
    
    .admin-header {
        background: white;
        padding: 1rem 2rem;
        border-bottom: 1px solid #dee2e6;
        display: flex;
        justify-content: space-between;
        align-items: center;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    
    .header-left {
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .header-left h1 {
        margin: 0;
        font-size: 1.5rem;
        color: #333;
    }
    
    .admin-user {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #666;
    }
    
    .admin-content {
        padding: 2rem;
    }
    
    .page-content {
        display: none;
    }
    
    .page-content.active {
        display: block;
    }
    
    .page-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 2rem;
    }
    
    .page-header h2 {
        margin: 0;
        color: #333;
    }
    
    .stat-card {
        background: white;
        padding: 1.5rem;
        border-radius: 10px;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        display: flex;
        align-items: center;
        gap: 1rem;
    }
    
    .stat-icon {
        width: 60px;
        height: 60px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        color: white;
    }
    
    .stat-card:nth-child(1) .stat-icon { background: #3498db; }
    .stat-card:nth-child(2) .stat-icon { background: #e74c3c; }
    .stat-card:nth-child(3) .stat-icon { background: #2ecc71; }
    .stat-card:nth-child(4) .stat-icon { background: #f39c12; }
    
    .stat-info h3 {
        margin: 0;
        font-size: 2rem;
        font-weight: bold;
        color: #333;
    }
    
    .stat-info p {
        margin: 0;
        color: #666;
        font-size: 0.9rem;
    }
    
    .table-image {
        width: 50px;
        height: 50px;
        object-fit: cover;
        border-radius: 5px;
    }
    
    .card {
        border: none;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        border-radius: 10px;
    }
    
    .card-header {
        background: #f8f9fa;
        border-bottom: 1px solid #dee2e6;
        border-radius: 10px 10px 0 0 !important;
    }
    
    .card-header h5 {
        margin: 0;
        color: #333;
    }
    
    @media (max-width: 768px) {
        .admin-sidebar {
            width: 60px;
        }
        
        .admin-main {
            margin-left: 60px;
        }
        
        .admin-content {
            padding: 1rem;
        }
        
        .page-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 1rem;
        }
        
        .stat-card {
            flex-direction: column;
            text-align: center;
        }
    }
`;
document.head.appendChild(adminStyles);
