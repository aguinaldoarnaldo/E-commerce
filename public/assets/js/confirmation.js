// JavaScript para página de confirmação de pedido
document.addEventListener('DOMContentLoaded', function() {
    loadOrderConfirmation();
});

// Carregar confirmação do pedido
function loadOrderConfirmation() {
    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('id');
    
    if (!orderId) {
        showError('Pedido não encontrado');
        return;
    }
    
    // Buscar pedido no localStorage
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id == orderId);
    
    if (!order) {
        showError('Pedido não encontrado');
        return;
    }
    
    // Preencher informações do pedido
    document.getElementById('orderNumber').textContent = `#${order.id}`;
    document.getElementById('orderDate').textContent = formatDate(order.createdAt);
    document.getElementById('deliveryDate').textContent = calculateDeliveryDate(order.createdAt);
    document.getElementById('paymentMethod').textContent = getPaymentMethodName(order.paymentMethod);
    
    // Carregar itens do pedido
    loadOrderItems(order.items);
    
    // Carregar totais
    loadOrderTotals(order);
    
    // Carregar informações de entrega
    loadDeliveryDetails(order.customer);
}

// Carregar itens do pedido
function loadOrderItems(items) {
    const orderItems = document.getElementById('orderItems');
    
    orderItems.innerHTML = items.map(item => `
        <div class="order-item">
            <div class="item-image">
                <img src="${item.image}" alt="${item.name}">
            </div>
            <div class="item-details">
                <h4>${item.name}</h4>
                <p>Quantidade: ${item.quantity}</p>
                <span class="item-price">${(item.price * item.quantity).toLocaleString('pt-AO')} Kz</span>
            </div>
        </div>
    `).join('');
}

// Carregar totais do pedido
function loadOrderTotals(order) {
    document.getElementById('subtotal').textContent = `${order.subtotal.toLocaleString('pt-AO')} Kz`;
    document.getElementById('shipping').textContent = order.shipping === 0 ? 'Grátis' : `${order.shipping.toLocaleString('pt-AO')} Kz`;
    document.getElementById('total').textContent = `${order.total.toLocaleString('pt-AO')} Kz`;
    
    if (order.discount > 0) {
        document.getElementById('discountLine').style.display = 'flex';
        document.getElementById('discount').textContent = `-${order.discount.toLocaleString('pt-AO')} Kz`;
    }
}

// Carregar detalhes de entrega
function loadDeliveryDetails(customer) {
    const deliveryDetails = document.getElementById('deliveryDetails');
    
    deliveryDetails.innerHTML = `
        <div class="delivery-address">
            <strong>${customer.firstName} ${customer.lastName}</strong><br>
            ${customer.address}<br>
            ${customer.city} - ${customer.state}<br>
            CEP: ${customer.zipCode}
        </div>
        <div class="delivery-contact">
            <p><i class="fas fa-envelope"></i> ${customer.email}</p>
            <p><i class="fas fa-phone"></i> ${customer.phone}</p>
        </div>
        ${customer.notes ? `
            <div class="delivery-notes">
                <strong>Observações:</strong>
                <p>${customer.notes}</p>
            </div>
        ` : ''}
    `;
}

// Formatar data
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Calcular data de entrega
function calculateDeliveryDate(orderDate) {
    const date = new Date(orderDate);
    date.setDate(date.getDate() + 1); // Entrega no dia seguinte
    
    return date.toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

// Obter nome do método de pagamento
function getPaymentMethodName(method) {
    const methods = {
        'pix': 'PIX',
        'creditCard': 'Cartão de Crédito',
        'debitCard': 'Cartão de Débito',
        'cash': 'Dinheiro'
    };
    
    return methods[method] || method;
}

// Imprimir pedido
function printOrder() {
    window.print();
}

// Mostrar erro
function showError(message) {
    const confirmationCard = document.querySelector('.confirmation-card');
    confirmationCard.innerHTML = `
        <div class="error-state">
            <i class="fas fa-exclamation-triangle"></i>
            <h2>Erro</h2>
            <p>${message}</p>
            <a href="index.html" class="btn btn-primary">
                <i class="fas fa-home"></i>
                Voltar ao Início
            </a>
        </div>
    `;
}

// Adicionar estilos específicos para confirmação
const confirmationStyles = document.createElement('style');
confirmationStyles.textContent = `
    .confirmation-main {
        padding: 3rem 0;
        min-height: 70vh;
    }
    
    .order-status {
        display: flex;
        justify-content: flex-end;
    }
    
    .status-badge {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 20px;
        font-weight: bold;
        color: white;
    }
    
    .status-badge.success {
        background: #2ed573;
    }
    
    .confirmation-card {
        background: white;
        padding: 3rem;
        border-radius: 15px;
        box-shadow: 0 10px 30px rgba(0,0,0,0.1);
        text-align: center;
    }
    
    .success-icon {
        margin-bottom: 2rem;
    }
    
    .success-icon i {
        font-size: 4rem;
        color: #2ed573;
    }
    
    .confirmation-card h1 {
        color: #333;
        margin-bottom: 1rem;
        font-size: 2.5rem;
    }
    
    .confirmation-message {
        font-size: 1.2rem;
        color: #666;
        margin-bottom: 2rem;
    }
    
    .order-info {
        background: #f8f9fa;
        padding: 2rem;
        border-radius: 10px;
        margin-bottom: 2rem;
        text-align: left;
    }
    
    .info-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
        padding-bottom: 1rem;
        border-bottom: 1px solid #dee2e6;
    }
    
    .info-item:last-child {
        margin-bottom: 0;
        padding-bottom: 0;
        border-bottom: none;
    }
    
    .info-item i {
        font-size: 1.5rem;
        color: #ff6b6b;
        width: 30px;
    }
    
    .order-summary {
        background: #f8f9fa;
        padding: 2rem;
        border-radius: 10px;
        margin-bottom: 2rem;
        text-align: left;
    }
    
    .order-summary h3 {
        margin-bottom: 1.5rem;
        color: #333;
        text-align: center;
    }
    
    .order-item {
        display: flex;
        gap: 1rem;
        padding: 1rem 0;
        border-bottom: 1px solid #dee2e6;
    }
    
    .order-item:last-child {
        border-bottom: none;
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
        margin-top: 1.5rem;
        padding-top: 1rem;
        border-top: 1px solid #dee2e6;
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
        border-top: 1px solid #dee2e6;
        padding-top: 0.5rem;
        margin-top: 0.5rem;
    }
    
    .delivery-info {
        background: #f8f9fa;
        padding: 2rem;
        border-radius: 10px;
        margin-bottom: 2rem;
        text-align: left;
    }
    
    .delivery-info h3 {
        margin-bottom: 1.5rem;
        color: #333;
        text-align: center;
    }
    
    .delivery-address {
        margin-bottom: 1rem;
        line-height: 1.6;
    }
    
    .delivery-contact {
        margin-bottom: 1rem;
    }
    
    .delivery-contact p {
        margin-bottom: 0.5rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .delivery-contact i {
        color: #ff6b6b;
        width: 20px;
    }
    
    .delivery-notes {
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid #dee2e6;
    }
    
    .next-steps {
        margin-bottom: 2rem;
    }
    
    .next-steps h3 {
        margin-bottom: 1.5rem;
        color: #333;
    }
    
    .steps {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
    }
    
    .step {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.5rem;
        flex: 1;
        min-width: 120px;
    }
    
    .step i {
        font-size: 2rem;
        color: #2ed573;
    }
    
    .step span {
        font-size: 0.9rem;
        text-align: center;
        color: #666;
    }
    
    .confirmation-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
    }
    
    .error-state {
        text-align: center;
        padding: 2rem;
    }
    
    .error-state i {
        font-size: 4rem;
        color: #ff4757;
        margin-bottom: 1rem;
    }
    
    .error-state h2 {
        color: #333;
        margin-bottom: 1rem;
    }
    
    .error-state p {
        color: #666;
        margin-bottom: 2rem;
    }
    
    @media (max-width: 768px) {
        .confirmation-card {
            padding: 2rem 1rem;
        }
        
        .confirmation-card h1 {
            font-size: 2rem;
        }
        
        .steps {
            flex-direction: column;
        }
        
        .step {
            flex-direction: row;
            justify-content: flex-start;
            width: 100%;
        }
        
        .confirmation-actions {
            flex-direction: column;
        }
    }
    
    @media print {
        .header,
        .footer,
        .confirmation-actions {
            display: none !important;
        }
        
        .confirmation-card {
            box-shadow: none;
            border: 1px solid #ddd;
        }
    }
`;
document.head.appendChild(confirmationStyles);
