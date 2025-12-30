// Dados dos produtos
const products = [
    {
        id: 1,
        name: "Bolo de Chocolate",
        description: "Delicioso bolo de chocolate com cobertura de ganache e morangos frescos.",
        price: 2500.00,
        image: "uploads/produtos/bolo_chocolate.jpg",
        category: "bolos",
        badge: "Mais Vendido"
    },
    {
        id: 2,
        name: "Torta de Morango",
        description: "Torta cremosa com morangos frescos e chantilly caseiro.",
        price: 2100.00,
        image: "uploads/produtos/torta_morango.jpg",
        category: "tortas",
        badge: "Novidade"
    },
    {
        id: 3,
        name: "Cookies de Chocolate",
        description: "Cookies crocantes com gotas de chocolate belga.",
        price: 700.00,
        image: "uploads/produtos/cookies_chocolate.jpg",
        category: "cookies",
        badge: null
    },
    {
        id: 4,
        name: "Bolo de Cenoura",
        description: "Bolo de cenoura tradicional com cobertura de chocolate.",
        price: 2300.00,
        image: "uploads/produtos/bolo_cenoura.jpg",
        category: "bolos",
        badge: null
    },
    {
        id: 5,
        name: "Brigadeiro Gourmet",
        description: "Brigadeiros artesanais com sabores especiais.",
        price: 450.00,
        image: "uploads/produtos/brigadeiro_gourmet.jpg",
        category: "doces",
        badge: "Especial"
    },
    {
        id: 6,
        name: "Torta de Limão",
        description: "Torta refrescante de limão com merengue italiano.",
        price: 1950.00,
        image: "uploads/produtos/torta_limao.jpg",
        category: "tortas",
        badge: null
    },
    {
        id: 7,
        name: "Bolo Red Velvet",
        description: "Bolo aveludado com cream cheese e decoração elegante.",
        price: 3000.00,
        image: "uploads/produtos/bolo_red_velvet.jpg",
        category: "bolos",
        badge: "Premium"
    },
    {
        id: 8,
        name: "Macarons Coloridos",
        description: "Macarons franceses com recheios variados e cores vibrantes.",
        price: 850.00,
        image: "uploads/produtos/macarons_coloridos.jpg",
        category: "doces",
        badge: "Importado"
    }
];

// Carrinho de compras
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentCategory = 'all';

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    updateCartCount();
    updateCartDisplay();
    
    // Event listeners
    document.getElementById('searchInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchProducts();
        }
    });
});

// Carregar produtos
function loadProducts(filteredProducts = products) {
    const productsGrid = document.getElementById('productsGrid');
    
    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `
            <div class="col-12">
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Nenhum produto encontrado</h3>
                    <p>Tente ajustar sua busca ou filtro.</p>
                </div>
            </div>
        `;
        return;
    }
    
    productsGrid.innerHTML = filteredProducts.map(product => `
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

// Filtrar por categoria
function showCategory(category) {
    currentCategory = category;
    
    // Atualizar navegação ativa
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Filtrar produtos
    const filteredProducts = category === 'all' 
        ? products 
        : products.filter(product => product.category === category);
    
    loadProducts(filteredProducts);
}

// Buscar produtos
function searchProducts() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    
    const filteredProducts = products.filter(product => 
        product.name.toLowerCase().includes(searchTerm) ||
        product.description.toLowerCase().includes(searchTerm) ||
        product.category.toLowerCase().includes(searchTerm)
    );
    
    loadProducts(filteredProducts);
}

// Adicionar ao carrinho
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }
    
    // Salvar no localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Atualizar interface
    updateCartCount();
    updateCartDisplay();
    
    // Mostrar feedback
    showNotification(`${product.name} adicionado ao carrinho!`, 'success');
}

// Remover do carrinho
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
    showNotification('Produto removido do carrinho!', 'success');
}

// Atualizar quantidade
function updateQuantity(productId, change) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;
    
    item.quantity += change;
    
    if (item.quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    updateCartDisplay();
}

// Atualizar contador do carrinho
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = totalItems;
}


// Atualizar display do carrinho
function updateCartDisplay() {
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shopping-cart"></i>
                <h3>Carrinho vazio</h3>
                <p>Adicione alguns produtos!</p>
            </div>
        `;
        cartTotal.textContent = '0,00';
        return;
    }
    
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="cart-item-info">
                <div class="cart-item-title">${item.name}</div>
                <div class="cart-item-price">${item.price.toLocaleString('pt-AO')} Kz</div>
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <button class="cart-item-remove" onclick="removeFromCart(${item.id})" title="Remover">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `).join('');
    
    // Calcular total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = total.toLocaleString('pt-AO');
}

// Toggle carrinho
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const cartOverlay = document.getElementById('cartOverlay');
    
    cartSidebar.classList.toggle('open');
    cartOverlay.classList.toggle('show');
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        showNotification('Carrinho vazio!', 'error');
        return;
    }
    
    // Simular processo de checkout
    showNotification('Redirecionando para pagamento...', 'success');
    
    setTimeout(() => {
        // Aqui você pode integrar com um gateway de pagamento real
        alert('Funcionalidade de pagamento será implementada em breve!');
    }, 1500);
}

// Scroll para produtos
function scrollToProducts() {
    document.querySelector('.main-content').scrollIntoView({
        behavior: 'smooth'
    });
}

// Mostrar notificação
function showNotification(message, type = 'success') {
    // Remover notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Criar nova notificação
    const notification = document.createElement('div');
    notification.className = `notification alert alert-${type === 'success' ? 'success' : 'error'}`;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 10000;
        min-width: 300px;
        animation: slideIn 0.3s ease;
    `;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${message}
    `;
    
    document.body.appendChild(notification);
    
    // Remover após 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 300);
    }, 3000);
}

// Adicionar animações CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
    
    .notification {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 1rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
`;
document.head.appendChild(style);

// Função para obter produto por ID (para página de produto)
function getProductById(id) {
    return products.find(product => product.id === parseInt(id));
}

// Função para obter produtos relacionados
function getRelatedProducts(category, currentId, limit = 4) {
    return products
        .filter(product => product.category === category && product.id !== currentId)
        .slice(0, limit);
}

// Exportar funções para uso em outras páginas
window.getProductById = getProductById;
window.getRelatedProducts = getRelatedProducts;
window.addToCart = addToCart;
window.cart = cart;
