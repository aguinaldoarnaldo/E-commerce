// JavaScript específico para página de produto
document.addEventListener('DOMContentLoaded', function() {
    // Obter ID do produto da URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (productId) {
        loadProduct(productId);
    } else {
        showError('Produto não encontrado');
    }
    
    // Inicializar carrinho
    updateCartCount();
    updateCartDisplay();
});

// Carregar produto específico
function loadProduct(productId) {
    const product = getProductById(parseInt(productId));
    
    if (!product) {
        showError('Produto não encontrado');
        return;
    }
    
    // Atualizar título da página
    document.title = `${product.name} - Mundo dos Doces`;
    
    // Atualizar breadcrumb
    document.getElementById('breadcrumbProduct').textContent = product.name;
    
    // Carregar produto
    const productContainer = document.getElementById('productContainer');
    productContainer.innerHTML = `
        <div class="col-lg-6">
            <div class="product-image-large">
                <img src="${product.image}" alt="${product.name}" class="img-fluid rounded">
                ${product.badge ? `<div class="product-badge-large">${product.badge}</div>` : ''}
            </div>
        </div>
        <div class="col-lg-6">
            <div class="product-details">
                <h1 class="product-title-large">${product.name}</h1>
                <div class="product-price-large">${product.price.toLocaleString('pt-AO')} Kz</div>
                <div class="product-description-large">
                    <p>${product.description}</p>
                </div>
                
                <div class="product-features">
                    <h4>Características:</h4>
                    <ul>
                        <li><i class="fas fa-check"></i> Ingredientes selecionados</li>
                        <li><i class="fas fa-check"></i> Feito artesanalmente</li>
                        <li><i class="fas fa-check"></i> Fresco e saboroso</li>
                        <li><i class="fas fa-check"></i> Entrega rápida</li>
                    </ul>
                </div>
                
                <div class="product-actions-large">
                    <div class="quantity-selector">
                        <label for="quantity">Quantidade:</label>
                        <div class="quantity-controls">
                            <button class="quantity-btn" onclick="decreaseQuantity()">-</button>
                            <input type="number" id="productQuantity" value="1" min="1" max="10">
                            <button class="quantity-btn" onclick="increaseQuantity()">+</button>
                        </div>
                    </div>
                    
                    <button class="btn btn-primary btn-lg add-to-cart-large" onclick="addToCartFromProduct(${product.id})">
                        <i class="fas fa-shopping-cart"></i>
                        Adicionar ao Carrinho
                    </button>
                    
                    <button class="btn btn-outline-primary btn-lg" onclick="buyNow(${product.id})">
                        <i class="fas fa-bolt"></i>
                        Comprar Agora
                    </button>
                </div>
                
                <div class="product-info">
                    <div class="info-item">
                        <i class="fas fa-truck"></i>
                        <span>Frete grátis para pedidos acima de R$ 50,00</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-shield-alt"></i>
                        <span>Garantia de qualidade</span>
                    </div>
                    <div class="info-item">
                        <i class="fas fa-clock"></i>
                        <span>Entrega em até 2 horas</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Carregar produtos relacionados
    loadRelatedProducts(product.category, product.id);
}

// Carregar produtos relacionados
function loadRelatedProducts(category, currentId) {
    const relatedProducts = getRelatedProducts(category, currentId, 4);
    const relatedGrid = document.getElementById('relatedProductsGrid');
    
    if (relatedProducts.length === 0) {
        relatedGrid.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="fas fa-info-circle"></i>
                    <h3>Nenhum produto relacionado encontrado</h3>
                </div>
            </div>
        `;
        return;
    }
    
    relatedGrid.innerHTML = relatedProducts.map(product => `
        <div class="product-card">
            ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}" loading="lazy">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-price">${product.price.toLocaleString('pt-AO')} Kz</div>
                <div class="product-actions">
                    <button class="btn-add-cart" onclick="addToCart(${product.id})">
                        <i class="fas fa-shopping-cart"></i>
                        Adicionar
                    </button>
                    <a href="produto.html?id=${product.id}" class="btn-view">
                        <i class="fas fa-eye"></i>
                        Ver
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

// Controles de quantidade
function increaseQuantity() {
    const quantityInput = document.getElementById('productQuantity');
    const currentValue = parseInt(quantityInput.value);
    if (currentValue < 10) {
        quantityInput.value = currentValue + 1;
    }
}

function decreaseQuantity() {
    const quantityInput = document.getElementById('productQuantity');
    const currentValue = parseInt(quantityInput.value);
    if (currentValue > 1) {
        quantityInput.value = currentValue - 1;
    }
}

// Adicionar ao carrinho com quantidade específica
function addToCartFromProduct(productId) {
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const product = getProductById(productId);
    
    if (!product) return;
    
    // Adicionar a quantidade especificada
    for (let i = 0; i < quantity; i++) {
        addToCart(productId);
    }
    
    showNotification(`${quantity}x ${product.name} adicionado(s) ao carrinho!`, 'success');
}

// Comprar agora
function buyNow(productId) {
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const product = getProductById(productId);
    
    if (!product) return;
    
    // Limpar carrinho e adicionar apenas este produto
    cart = [];
    
    // Adicionar a quantidade especificada
    for (let i = 0; i < quantity; i++) {
        addToCart(productId);
    }
    
    // Ir para checkout
    setTimeout(() => {
        checkout();
    }, 500);
}

// Mostrar erro
function showError(message) {
    const productContainer = document.getElementById('productContainer');
    productContainer.innerHTML = `
        <div class="col-12">
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Erro</h3>
                <p>${message}</p>
                <a href="index.html" class="btn btn-primary">
                    <i class="fas fa-home"></i>
                    Voltar ao Início
                </a>
            </div>
        </div>
    `;
}

// Buscar produtos (redirecionar para index)
function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value;
    if (searchTerm.trim()) {
        window.location.href = `index.html?search=${encodeURIComponent(searchTerm)}`;
    }
}

// Adicionar estilos específicos para página de produto
const productStyles = document.createElement('style');
productStyles.textContent = `
    .breadcrumb-nav {
        background: #f8f9fa;
        padding: 1rem 0;
        border-bottom: 1px solid #dee2e6;
    }
    
    .breadcrumb {
        margin: 0;
        background: none;
        padding: 0;
    }
    
    .breadcrumb-item a {
        color: #ff6b6b;
        text-decoration: none;
    }
    
    .breadcrumb-item a:hover {
        text-decoration: underline;
    }
    
    .product-detail {
        padding: 3rem 0;
    }
    
    .product-image-large {
        position: relative;
        border-radius: 15px;
        overflow: hidden;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
    }
    
    .product-image-large img {
        width: 100%;
        height: 500px;
        object-fit: cover;
    }
    
    .product-badge-large {
        position: absolute;
        top: 20px;
        left: 20px;
        background: #ff4757;
        color: white;
        padding: 0.5rem 1rem;
        border-radius: 25px;
        font-weight: bold;
        font-size: 0.9rem;
    }
    
    .product-details {
        padding: 2rem;
    }
    
    .product-title-large {
        font-size: 2.5rem;
        font-weight: bold;
        margin-bottom: 1rem;
        color: #333;
    }
    
    .product-price-large {
        font-size: 2rem;
        font-weight: bold;
        color: #ff6b6b;
        margin-bottom: 1.5rem;
    }
    
    .product-description-large {
        font-size: 1.1rem;
        line-height: 1.6;
        color: #666;
        margin-bottom: 2rem;
    }
    
    .product-features {
        margin-bottom: 2rem;
    }
    
    .product-features h4 {
        margin-bottom: 1rem;
        color: #333;
    }
    
    .product-features ul {
        list-style: none;
        padding: 0;
    }
    
    .product-features li {
        margin-bottom: 0.5rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .product-features i {
        color: #2ed573;
        font-size: 0.9rem;
    }
    
    .product-actions-large {
        margin-bottom: 2rem;
    }
    
    .quantity-selector {
        margin-bottom: 1.5rem;
    }
    
    .quantity-selector label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: #333;
    }
    
    .quantity-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .quantity-controls input {
        width: 80px;
        text-align: center;
        border: 2px solid #dee2e6;
        border-radius: 8px;
        padding: 0.5rem;
        font-weight: bold;
    }
    
    .quantity-controls .quantity-btn {
        width: 40px;
        height: 40px;
        border: 2px solid #ff6b6b;
        background: white;
        color: #ff6b6b;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-weight: bold;
        transition: all 0.3s ease;
    }
    
    .quantity-controls .quantity-btn:hover {
        background: #ff6b6b;
        color: white;
    }
    
    .add-to-cart-large {
        width: 100%;
        margin-bottom: 1rem;
        padding: 1rem;
        font-size: 1.1rem;
    }
    
    .product-info {
        border-top: 1px solid #dee2e6;
        padding-top: 1.5rem;
    }
    
    .info-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 1rem;
        color: #666;
    }
    
    .info-item i {
        color: #ff6b6b;
        width: 20px;
    }
    
    .related-products {
        padding: 3rem 0;
        background: #f8f9fa;
    }
    
    @media (max-width: 768px) {
        .product-title-large {
            font-size: 2rem;
        }
        
        .product-price-large {
            font-size: 1.5rem;
        }
        
        .product-image-large img {
            height: 300px;
        }
        
        .product-details {
            padding: 1rem;
        }
    }
`;
document.head.appendChild(productStyles);
