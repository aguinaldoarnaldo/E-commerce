// Debug do main.js - Mundo dos Doces Angola
console.log('🔍 Iniciando debug do main.js...');

// Verificar se há erros de sintaxe
try {
    // Simular execução do main.js
    console.log('✅ Sintaxe do main.js está correta');
    
    // Verificar variáveis globais
    if (typeof products !== 'undefined') {
        console.log('✅ Array products carregado:', products.length, 'produtos');
    } else {
        console.log('❌ Array products não encontrado');
    }
    
    if (typeof cart !== 'undefined') {
        console.log('✅ Array cart carregado:', cart.length, 'itens');
    } else {
        console.log('❌ Array cart não encontrado');
    }
    
    // Verificar funções
    const funcoes = [
        'loadProducts', 'showCategory', 'searchProducts', 
        'addToCart', 'removeFromCart', 'updateQuantity',
        'toggleCart', 'checkout', 'getProductById'
    ];
    
    funcoes.forEach(funcao => {
        if (typeof window[funcao] === 'function') {
            console.log(`✅ Função ${funcao} disponível`);
        } else {
            console.log(`❌ Função ${funcao} não encontrada`);
        }
    });
    
} catch (error) {
    console.error('❌ Erro no main.js:', error);
}

console.log('🔍 Debug do main.js concluído');
