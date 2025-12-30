// JavaScript para página de checkout
document.addEventListener('DOMContentLoaded', function() {
    loadOrderSummary();
    setupPaymentMethodListeners();
    setupFormValidation();
    
    // Verificar se há itens no carrinho
    if (cart.length === 0) {
        redirectToHome();
        return;
    }
});

// Carregar resumo do pedido
function loadOrderSummary() {
    const orderItems = document.getElementById('orderItems');
    const subtotal = document.getElementById('subtotal');
    const shipping = document.getElementById('shipping');
    const total = document.getElementById('total');
    
    if (cart.length === 0) {
        orderItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Carrinho vazio</p>
            </div>
        `;
        return;
    }
    
    // Renderizar itens
    orderItems.innerHTML = cart.map(item => `
        <div class="order-item">
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-details">
                <h4>${item.name}</h4>
                <p>Quantidade: ${item.quantity}</p>
                <span class="item-price">R$ ${(item.price * item.quantity).toFixed(2).replace('.', ',')}</span>
            </div>
        </div>
    `).join('');
    
    // Calcular totais
    const subtotalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shippingValue = subtotalValue >= 5000 ? 0 : 500; // Frete grátis acima de 5000 Kz
    const discountValue = 0; // Será calculado baseado no método de pagamento
    const totalValue = subtotalValue + shippingValue - discountValue;
    
    subtotal.textContent = `${subtotalValue.toLocaleString('pt-AO')} Kz`;
    shipping.textContent = shippingValue === 0 ? 'Grátis' : `${shippingValue.toLocaleString('pt-AO')} Kz`;
    total.textContent = `${totalValue.toLocaleString('pt-AO')} Kz`;
    
    // Atualizar desconto se PIX selecionado
    updateDiscount();
}

// Configurar listeners para métodos de pagamento
function setupPaymentMethodListeners() {
    const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
    paymentMethods.forEach(method => {
        method.addEventListener('change', updateDiscount);
    });
}

// Atualizar desconto baseado no método de pagamento
function updateDiscount() {
    const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');
    const discountLine = document.getElementById('discountLine');
    const discount = document.getElementById('discount');
    const total = document.getElementById('total');
    
    if (selectedMethod && selectedMethod.value === 'pix') {
        const subtotalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discountValue = subtotalValue * 0.05; // 5% de desconto
        const shippingValue = subtotalValue >= 50 ? 0 : 10;
        const totalValue = subtotalValue + shippingValue - discountValue;
        
        discountLine.style.display = 'flex';
        discount.textContent = `-${discountValue.toLocaleString('pt-AO')} Kz`;
        total.textContent = `${totalValue.toLocaleString('pt-AO')} Kz`;
    } else {
        discountLine.style.display = 'none';
        const subtotalValue = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const shippingValue = subtotalValue >= 5000 ? 0 : 500;
        const totalValue = subtotalValue + shippingValue;
        total.textContent = `${totalValue.toLocaleString('pt-AO')} Kz`;
    }
}

// Configurar validação do formulário
function setupFormValidation() {
    const form = document.getElementById('checkoutForm');
    const inputs = form.querySelectorAll('input[required], select[required]');
    
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearError);
    });
    
    form.addEventListener('submit', handleFormSubmit);
}

// Validar campo individual
function validateField(event) {
    const field = event.target;
    const value = field.value.trim();
    
    clearError(event);
    
    if (!value) {
        showFieldError(field, 'Este campo é obrigatório');
        return false;
    }
    
    // Validações específicas
    if (field.type === 'email' && !isValidEmail(value)) {
        showFieldError(field, 'E-mail inválido');
        return false;
    }
    
    if (field.type === 'tel' && !isValidPhone(value)) {
        showFieldError(field, 'Telefone inválido');
        return false;
    }
    
    if (field.id === 'zipCode' && !isValidZipCode(value)) {
        showFieldError(field, 'CEP inválido');
        return false;
    }
    
    return true;
}

// Limpar erro do campo
function clearError(event) {
    const field = event.target;
    const errorElement = field.parentNode.querySelector('.field-error');
    if (errorElement) {
        errorElement.remove();
    }
    field.classList.remove('is-invalid');
}

// Mostrar erro do campo
function showFieldError(field, message) {
    field.classList.add('is-invalid');
    
    const errorElement = document.createElement('div');
    errorElement.className = 'field-error';
    errorElement.textContent = message;
    
    field.parentNode.appendChild(errorElement);
}

// Validar e-mail
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Validar telefone
function isValidPhone(phone) {
    const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
    return phoneRegex.test(phone);
}

// Validar CEP
function isValidZipCode(zipCode) {
    const zipRegex = /^\d{5}-?\d{3}$/;
    return zipRegex.test(zipCode);
}

// Processar envio do formulário
function handleFormSubmit(event) {
    event.preventDefault();
    
    const form = event.target;
    const formData = new FormData(form);
    
    // Validar todos os campos
    const inputs = form.querySelectorAll('input[required], select[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!validateField({ target: input })) {
            isValid = false;
        }
    });
    
    if (!isValid) {
        showNotification('Por favor, corrija os erros no formulário', 'error');
        return;
    }
    
    // Processar pedido
    processOrder(formData);
}

// Processar pedido
function processOrder(formData) {
    const orderData = {
        customer: {
            firstName: formData.get('firstName'),
            lastName: formData.get('lastName'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            address: formData.get('address'),
            city: formData.get('city'),
            state: formData.get('state'),
            zipCode: formData.get('zipCode'),
            notes: formData.get('notes')
        },
        items: cart,
        paymentMethod: formData.get('paymentMethod'),
        subtotal: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        shipping: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) >= 50 ? 0 : 10,
        discount: formData.get('paymentMethod') === 'pix' ? cart.reduce((sum, item) => sum + (item.price * item.quantity), 0) * 0.05 : 0,
        total: calculateTotal()
    };
    
    // Mostrar loading
    showLoading();
    
    // Simular processamento
    setTimeout(() => {
        hideLoading();
        
        // Salvar pedido no localStorage (simulando backend)
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const orderId = Date.now();
        orders.push({
            id: orderId,
            ...orderData,
            status: 'pending',
            createdAt: new Date().toISOString()
        });
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Limpar carrinho
        cart = [];
        localStorage.setItem('cart', JSON.stringify(cart));
        
        // Redirecionar para confirmação
        window.location.href = `order-confirmation.html?id=${orderId}`;
    }, 2000);
}

// Calcular total
function calculateTotal() {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 50 ? 0 : 10;
    const selectedMethod = document.querySelector('input[name="paymentMethod"]:checked');
    const discount = selectedMethod && selectedMethod.value === 'pix' ? subtotal * 0.05 : 0;
    
    return subtotal + shipping - discount;
}

// Mostrar loading
function showLoading() {
    const submitBtn = document.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processando...';
}

// Esconder loading
function hideLoading() {
    const submitBtn = document.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.innerHTML = '<i class="fas fa-lock"></i> Finalizar Pedido';
}

// Redirecionar para home se carrinho vazio
function redirectToHome() {
    showNotification('Carrinho vazio! Adicione produtos antes de finalizar a compra.', 'error');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Adicionar estilos específicos para checkout
const checkoutStyles = document.createElement('style');
checkoutStyles.textContent = `
    .checkout-main {
        padding: 3rem 0;
        min-height: 70vh;
    }
    
    .checkout-steps {
        display: flex;
        gap: 1rem;
        align-items: center;
    }
    
    .step {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        background: rgba(255, 255, 255, 0.2);
        color: white;
        font-size: 0.9rem;
    }
    
    .step.active {
        background: rgba(255, 255, 255, 0.3);
        font-weight: bold;
    }
    
    .checkout-form {
        background: white;
        padding: 2rem;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        margin-bottom: 2rem;
    }
    
    .checkout-form h2 {
        margin-bottom: 2rem;
        color: #333;
        border-bottom: 2px solid #ff6b6b;
        padding-bottom: 0.5rem;
    }
    
    .checkout-form h3 {
        margin: 2rem 0 1rem 0;
        color: #333;
    }
    
    .form-group {
        margin-bottom: 1.5rem;
    }
    
    .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
        color: #333;
    }
    
    .form-control {
        border: 2px solid #dee2e6;
        border-radius: 8px;
        padding: 0.75rem;
        font-size: 1rem;
        transition: border-color 0.3s ease;
    }
    
    .form-control:focus {
        border-color: #ff6b6b;
        box-shadow: 0 0 0 0.2rem rgba(255, 107, 107, 0.25);
    }
    
    .form-control.is-invalid {
        border-color: #dc3545;
    }
    
    .field-error {
        color: #dc3545;
        font-size: 0.875rem;
        margin-top: 0.25rem;
    }
    
    .payment-methods {
        margin-bottom: 2rem;
    }
    
    .payment-option {
        margin-bottom: 1rem;
    }
    
    .payment-option input[type="radio"] {
        display: none;
    }
    
    .payment-option label {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        border: 2px solid #dee2e6;
        border-radius: 10px;
        cursor: pointer;
        transition: all 0.3s ease;
        background: white;
    }
    
    .payment-option input[type="radio"]:checked + label {
        border-color: #ff6b6b;
        background: #fff5f5;
    }
    
    .payment-option i {
        font-size: 1.5rem;
        color: #ff6b6b;
        width: 30px;
    }
    
    .payment-discount {
        background: #2ed573;
        color: white;
        padding: 0.25rem 0.75rem;
        border-radius: 15px;
        font-size: 0.8rem;
        font-weight: bold;
        margin-left: auto;
    }
    
    .checkout-actions {
        display: flex;
        gap: 1rem;
        justify-content: space-between;
        margin-top: 2rem;
    }
    
    .order-summary {
        background: white;
        padding: 2rem;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        position: sticky;
        top: 2rem;
    }
    
    .order-summary h3 {
        margin-bottom: 1.5rem;
        color: #333;
        border-bottom: 2px solid #ff6b6b;
        padding-bottom: 0.5rem;
    }
    
    .order-item {
        display: flex;
        gap: 1rem;
        padding: 1rem 0;
        border-bottom: 1px solid #eee;
    }
    
    .item-image {
        width: 60px;
        height: 60px;
        border-radius: 8px;
        overflow: hidden;
    }
    
    .item-image img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
    
    .item-details {
        flex: 1;
    }
    
    .item-details h4 {
        font-size: 1rem;
        margin-bottom: 0.25rem;
        color: #333;
    }
    
    .item-details p {
        font-size: 0.9rem;
        color: #666;
        margin-bottom: 0.25rem;
    }
    
    .item-price {
        font-weight: bold;
        color: #ff6b6b;
    }
    
    .order-totals {
        margin: 1.5rem 0;
        padding-top: 1rem;
        border-top: 1px solid #eee;
    }
    
    .total-line {
        display: flex;
        justify-content: space-between;
        margin-bottom: 0.5rem;
        color: #666;
    }
    
    .total-line.discount {
        color: #2ed573;
    }
    
    .total-line.final {
        font-size: 1.2rem;
        font-weight: bold;
        color: #333;
        border-top: 1px solid #eee;
        padding-top: 0.5rem;
        margin-top: 0.5rem;
    }
    
    .security-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: #666;
        font-size: 0.9rem;
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #eee;
    }
    
    .security-info i {
        color: #2ed573;
    }
    
    .empty-cart {
        text-align: center;
        padding: 2rem;
        color: #666;
    }
    
    .empty-cart i {
        font-size: 3rem;
        margin-bottom: 1rem;
        color: #ddd;
    }
    
    @media (max-width: 768px) {
        .checkout-steps {
            display: none;
        }
        
        .checkout-actions {
            flex-direction: column;
        }
        
        .order-summary {
            position: static;
            margin-top: 2rem;
        }
    }
`;
document.head.appendChild(checkoutStyles);
