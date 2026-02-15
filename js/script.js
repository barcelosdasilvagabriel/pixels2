// --- 1. CONFIGURAÇÕES E ÁUDIO ---
const sfxClick = new Audio('assets/click.mp3');
const sfxBuy = new Audio('assets/buy.mp3');
sfxClick.volume = 0.4;
sfxBuy.volume = 0.6;

function playSound(type) {
    if (type === 'click') { sfxClick.currentTime = 0; sfxClick.play().catch(e => {}); }
    else if (type === 'buy') { sfxBuy.currentTime = 0; sfxBuy.play().catch(e => {}); }
}

// --- 2. BANCO DE DADOS DE PRODUTOS (LOOT REAL) ---
const products = [
    { 
        id: 1, 
        name: "Luminária Katana Neon RGB", 
        price: 189.90, 
        category: "setup", 
        image: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=600",
        description: "Transforme seu setup em um dojo futurista. LED de alta densidade com 16 cores controladas por controle remoto."
    },
    { 
        id: 2, 
        name: "Teclado Mecânico Cyber-Ghost", 
        price: 347.00, 
        category: "hardware", 
        image: "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?auto=format&fit=crop&q=80&w=600",
        description: "Switch Blue de resposta ultra-rápida. Keycaps transparentes para o máximo brilho do seu RGB."
    },
    { 
        id: 3, 
        name: "Action Figure Gohan Beast", 
        price: 259.50, 
        category: "anime", 
        image: "https://images.unsplash.com/photo-1594732832278-abd644401426?auto=format&fit=crop&q=80&w=600",
        description: "Edição limitada. Pintura premium feita à mão. O item que falta na estante de qualquer guerreiro Z."
    },
    { 
        id: 4, 
        name: "Mousepad XXL World Map Neon", 
        price: 112.00, 
        category: "setup", 
        image: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=600",
        description: "90x40cm de pura precisão. Bordas com fibra óptica RGB e base emborrachada antiderrapante."
    },
    { 
        id: 5, 
        name: "Mouse Gamer Pulsar Wireless", 
        price: 289.90, 
        category: "hardware", 
        image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=600",
        description: "Sensor Pixart de 16k DPI. Peso ultra-leve (60g) para movimentos dignos de um pro-player."
    },
    { 
        id: 6, 
        name: "Luminária Logo PlayStation", 
        price: 155.00, 
        category: "setup", 
        image: "https://images.unsplash.com/photo-1605902711622-cfb43c4437b5?auto=format&fit=crop&q=80&w=600",
        description: "Ícones clássicos com 3 modos de luz: estática, pulsação e reação ao ritmo da música."
    }
];

// --- 3. ESTADO E SELETORES ---
let cart = JSON.parse(localStorage.getItem('pixels2_cart')) || [];
const productList = document.getElementById('product-list');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotal = document.getElementById('cart-total');
const cartDrawer = document.getElementById('cart-drawer');
const cartOverlay = document.getElementById('cart-overlay');

// --- 4. RENDERIZAÇÃO ---
function renderProducts(productsToRender = products) {
    if(!productList) return;
    productList.innerHTML = productsToRender.map(product => `
        <div class="product-card">
            <div class="product-img-placeholder" 
                 style="background: url('${product.image}') center/cover; cursor: zoom-in;" 
                 onclick="openProductView(${product.id})">
            </div>
            <h3>${product.name}</h3>
            <p class="price">R$ ${product.price.toFixed(2).replace('.', ',')}</p>
            <button class="buy-btn" onclick="addToCart(${product.id})">ADICIONAR</button>
        </div>
    `).join('');
}

// --- 5. CARRINHO E MODAIS ---
function toggleCart() {
    playSound('click');
    cartDrawer.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

function addToCart(productId) {
    playSound('buy');
    const product = products.find(p => p.id === productId);
    cart.push({...product, cartId: Date.now()});
    saveAndUpdate();
    
    // Efeito visual no ícone
    const icon = document.querySelector('.cart-icon-container');
    icon.classList.add('bump');
    setTimeout(() => icon.classList.remove('bump'), 300);

    if (!cartDrawer.classList.contains('active')) toggleCart();
}

function saveAndUpdate() {
    localStorage.setItem('pixels2_cart', JSON.stringify(cart));
    updateCartUI();
}

function updateCartUI() {
    cartCount.innerText = cart.length;
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">Seu inventário está vazio...</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item" style="display: flex; align-items: center; gap: 10px; margin-bottom: 15px;">
                <img src="${item.image}" style="width: 40px; height: 40px; border: 1px solid var(--neon-blue);">
                <div style="flex-grow: 1;">
                    <h4 style="font-size: 0.7rem; margin: 0;">${item.name}</h4>
                    <p style="color: var(--neon-blue); font-size: 0.8rem; margin: 0;">R$ ${item.price.toFixed(2)}</p>
                </div>
                <button onclick="removeFromCart(${item.cartId})" style="background:none; border:none; color:var(--neon-pink); cursor:pointer;">×</button>
            </div>
        `).join('');
    }
    const total = cart.reduce((acc, item) => acc + item.price, 0);
    cartTotal.innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

function removeFromCart(cartId) {
    cart = cart.filter(item => item.cartId !== cartId);
    saveAndUpdate();
}

// --- 6. BUSCA E FILTROS ---
function searchProducts() {
    const term = document.getElementById('search-input').value.toLowerCase();
    const filtered = products.filter(p => p.name.toLowerCase().includes(term));
    renderProducts(filtered);
}

function filterProducts(category) {
    playSound('click');
    const buttons = document.querySelectorAll('.cat-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    // Lógica para marcar o botão ativo
    event.currentTarget.classList.add('active');

    const filtered = category === 'all' ? products : products.filter(p => p.category === category);
    renderProducts(filtered);
}

// --- 7. MODAIS (PRODUTO E CHECKOUT) ---
function openProductView(productId) {
    const product = products.find(p => p.id === productId);
    document.getElementById('view-name').innerText = product.name;
    document.getElementById('view-category').innerText = `Classe: ${product.category}`;
    document.getElementById('view-price').innerText = `R$ ${product.price.toFixed(2).replace('.', ',')}`;
    document.getElementById('view-desc-text').innerText = product.description;
    document.getElementById('view-image').style.backgroundImage = `url('${product.image}')`;
    
    document.getElementById('view-add-btn').onclick = () => {
        addToCart(product.id);
        toggleProductModal();
    };

    toggleProductModal();
}

function toggleProductModal() {
    const modal = document.getElementById('product-modal');
    modal.style.display = (modal.style.display === 'flex') ? 'none' : 'flex';
}

// --- CORREÇÃO DO CHECKOUT ---

// 1. Função para abrir/fechar o Modal de Checkout
function toggleCheckout() {
    const modal = document.getElementById('checkout-modal');
    
    // Se o modal estiver escondido, a gente mostra e renderiza o resumo
    if (modal.style.display === 'none' || modal.style.display === '') {
        if (cart.length === 0) {
            alert("⚠️ Seu inventário está vazio! Adicione itens antes de prosseguir.");
            return;
        }
        renderSummary();
        modal.style.display = 'block';
        // Fecha o carrinho lateral para não atrapalhar
        cartDrawer.classList.remove('active');
        cartOverlay.classList.remove('active');
        playSound('click');
    } else {
        modal.style.display = 'none';
    }
}

// 2. Lógica de submissão do formulário
document.getElementById('order-form').addEventListener('submit', function(e) {
    e.preventDefault(); // Impede a página de recarregar

    // Pega o nome do operador para a mensagem personalizada
    const nome = this.querySelector('input[type="text"]').value;

    // Simulação de processamento
    const btn = document.querySelector('.pay-btn');
    btn.innerText = "PROCESSANDO...";
    btn.style.opacity = "0.5";
    btn.disabled = true;

    setTimeout(() => {
        playSound('buy');
        alert(`🚀 MISSÃO CONCLUÍDA, ${nome.toUpperCase()}!\n\nSeu pedido foi enviado para nossa central em Neo-Tokyo. Verifique seu e-mail para o código de rastreio.`);
        
        // Limpa o carrinho após a compra
        cart = [];
        saveAndUpdate();
        
        // Fecha o modal e reseta o botão
        toggleCheckout();
        btn.innerText = "CONFIRMAR PAGAMENTO";
        btn.style.opacity = "1";
        btn.disabled = false;
        this.reset(); // Limpa o formulário
    }, 2000);
});

// 3. Garantir que o botão "Finalizar Missão" do carrinho funcione
// Adicione isso dentro do seu document.addEventListener('DOMContentLoaded', ...)
document.querySelector('.checkout-btn').addEventListener('click', toggleCheckout);
function renderSummary() {
    const summaryItems = document.getElementById('summary-items');
    summaryItems.innerHTML = cart.map(item => `
        <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
            <span>${item.name}</span>
            <span>R$ ${item.price.toFixed(2)}</span>
        </div>
    `).join('');
    const total = cart.reduce((acc, item) => acc + item.price, 0);
    document.getElementById('summary-total-value').innerText = `R$ ${total.toFixed(2).replace('.', ',')}`;
}

// --- 8. RASTREIO SIMULADO ---
function trackOrder() {
    const code = document.getElementById('tracking-code').value;
    if(code.length < 5) return alert("Código inválido!");
    
    const res = document.getElementById('tracking-result');
    res.style.display = 'block';
    document.getElementById('progress-fill').style.width = "75%";
    document.getElementById('status-text').innerText = "EM TRÂNSITO";
    document.getElementById('status-detail').innerText = "Carga vinda de Neo-Tokyo passou pela alfândega.";
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
});
