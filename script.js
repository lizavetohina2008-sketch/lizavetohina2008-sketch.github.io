 const productsData = {
    1: { 
        name: "Платье Одри", 
        price: 15000, 
        decade: "50-е", 
        img: "платье.jpg", 
        size: "S (42-44)", 
        fabric: "100% натуральный шёлк", 
        desc: "Легендарный силуэт New Look 1954 года. Платье найдено в Париже, пуговицы заменены на аутентичные костяные." 
    },
    2: { 
        name: "Сумка Реноме", 
        price: 8000, 
        decade: "60-е", 
        img: "сумка.jpg", 
        size: "25x18 см", 
        fabric: "Телячья кожа, латунь", 
        desc: "Классический ридикюль 1962 года. Идеальное состояние фурнитуры, подкладка из плотного атласа." 
    },
    3: { 
        name: "Пиджак Диско", 
        price: 12000, 
        decade: "70-е", 
        img: "пиджак.jpg", 
        size: "L (50-52)", 
        fabric: "Винтажный вельвет", 
        desc: "Стиль Студии 54. Широкие лацканы и приталенный крой. Настоящий дух свободы 70-х." 
    },
    4: { 
        name: "Шляпа Роса", 
        price: 4500, 
        decade: "50-е", 
        img: "шляпа.jpg", 
        size: "56", 
        fabric: "Фетр, вуаль", 
        desc: "Элегантная шляпка-таблетка. Вуаль восстановлена по старым лекалам в нашей мастерской." 
    },
    5: { 
        name: "Брошь Антик", 
        price: 3200, 
        decade: "60-е", 
        img: "брошь.jpg", 
        size: "5 см", 
        fabric: "Сплав, кристаллы", 
        desc: "Австрийские кристаллы с радужным напылением Aurora Borealis. Редкий экземпляр." 
    },
    6: { 
        name: "Очки Авиатор", 
        price: 5500, 
        decade: "70-е", 
        img: "очки.jpg", 
        size: "Универсальный", 
        fabric: "Металл, стекло", 
        desc: "Оригинал 1974 года. Позолоченная оправа, стеклянные линзы с градиентом." 
    }
};

let cart = JSON.parse(localStorage.getItem('vintage_cart')) || [];

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.current-year').forEach(el => el.textContent = new Date().getFullYear());
    
    updateCartUI();
    
    if (document.querySelector('.grid')) {
        renderProducts();
        initFilters();
        initSearch();
    }
    
    initBeforeAfterSlider();
    
    initCartSidebar();
    
    initClickHandlers();
    
    initBackToTop();
});

function initBeforeAfterSlider() {
    const slider = document.getElementById('before-after-slider');
    const afterWrapper = document.querySelector('.img-after-wrapper');
    const sliderLine = document.querySelector('.slider-line');
    
    if (slider && afterWrapper && sliderLine) {
        function updateSlider(value) {
            afterWrapper.style.width = value + '%';
            sliderLine.style.left = value + '%';
        }
        
        slider.addEventListener('input', (e) => {
            updateSlider(e.target.value);
        });
        
        slider.addEventListener('touchmove', (e) => {
            const rect = slider.getBoundingClientRect();
            const x = e.touches[0].clientX - rect.left;
            const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
            updateSlider(percentage);
            slider.value = percentage;
        });
        
        updateSlider(slider.value);
    }
}

function initFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const decade = btn.dataset.decade;
            const searchValue = document.querySelector('.search-input')?.value || '';
            renderProducts(decade, searchValue);
        });
    });
}

function initSearch() {
    const searchInput = document.querySelector('.search-input');
    if (!searchInput) return;
    searchInput.addEventListener('input', (e) => {
        const activeDecade = document.querySelector('.filter-btn.active')?.dataset.decade || 'all';
        renderProducts(activeDecade, e.target.value);
    });
}

function initCartSidebar() {
    const cartTrigger = document.querySelector('.cart-trigger');
    const cartSidebar = document.getElementById('cart-sidebar');
    const closeCart = document.querySelector('.close-cart');

    if (cartTrigger && cartSidebar) {
        cartTrigger.addEventListener('click', (e) => {
            e.preventDefault();
            cartSidebar.classList.add('active');
        });
    }
    
    if (closeCart && cartSidebar) {
        closeCart.addEventListener('click', () => {
            cartSidebar.classList.remove('active');
        });
    }
}

function initClickHandlers() {
    document.addEventListener('click', (e) => {
        const target = e.target;

        if (target.classList.contains('add-btn')) {
            e.preventDefault();
            e.stopPropagation();
            const id = target.dataset.id;
            if (id) {
                addToCart(id);
                showAddToCartFeedback(target);
            }
            return;
        }

        const card = target.closest('.card');
        if (card && card.dataset.id) {
            e.preventDefault();
            openDescription(card.dataset.id);
            return;
        }

        if (target.classList.contains('modal') || target.classList.contains('close-modal')) {
            e.preventDefault();
            closeAllModals();
        }

        if (target.classList.contains('close-cart')) {
            e.preventDefault();
            document.getElementById('cart-sidebar')?.classList.remove('active');
        }
    });
}

function showAddToCartFeedback(button) {
    const originalText = button.textContent;
    button.textContent = "✓ В корзине!";
    button.style.background = "#4CAF50";
    setTimeout(() => {
        button.textContent = originalText;
        button.style.background = "";
    }, 1200);
}

function initBackToTop() {
    const btt = document.getElementById('backToTop');
    if (!btt) return;
    window.addEventListener('scroll', () => {
        btt.style.display = window.scrollY > 400 ? "block" : "none";
    });
    btt.addEventListener('click', (e) => {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function renderProducts(decade = 'all', search = '') {
    const grid = document.querySelector('.grid');
    if (!grid) return;
    grid.innerHTML = '';
    let found = false;

    Object.keys(productsData).forEach(id => {
        const p = productsData[id];
        const matchesDecade = (decade === 'all' || p.decade === decade);
        const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());

        if (matchesDecade && matchesSearch) {
            found = true;
            grid.innerHTML += createProductCard(id, p);
        }
    });

    if (!found) {
        grid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #777; padding: 40px;">😔 По вашему запросу ничего не найдено</p>`;
    }
}

function createProductCard(id, product) {
    return `
        <div class="card" data-id="${id}" tabindex="0">
            <p style="font-size:10px; color:#999; margin-bottom:5px; text-transform:uppercase; letter-spacing:1px;">
                Нажмите для подробностей
            </p>
            <img src="${product.img}" alt="${product.name}" onerror="this.src='https://via.placeholder.com/300x400?text=No+Image'">
            <p style="color:#A63A3A; font-weight:bold; font-size:14px; margin:10px 0 5px;">${product.decade}</p>
            <h3 style="margin:0 0 10px; font-size:1.1rem;">${product.name}</h3>
            <p style="text-align:center; font-weight:bold; font-size:1.2rem; margin:10px 0; color:#3D3126;">
                ${product.price.toLocaleString()} ₽
            </p>
            <button class="btn add-btn" data-id="${id}">Купить</button>
        </div>
    `;
}

function openDescription(id) {
    const product = productsData[id];
    const modal = document.getElementById('description-modal');
    
    if (!product || !modal) return;

    modal.querySelector('.product-details').innerHTML = `
        <div style="display:flex; gap:30px; flex-wrap:wrap; align-items:start;">
            <img src="${product.img}" alt="${product.name}" 
                 style="width:100%; max-width:350px; border-radius:8px; object-fit:cover;"
                 onerror="this.src='https://via.placeholder.com/350x450?text=Product+Image'">
            <div style="flex:1; min-width:280px; text-align:left;">
                <h2 style="text-align:left; margin-bottom:15px; color:#3D3126;">${product.name}</h2>
                <p><strong>Эпоха:</strong> ${product.decade}</p>
                <p><strong>Размер:</strong> ${product.size}</p>
                <p><strong>Материал:</strong> ${product.fabric}</p>
                <div style="margin:20px 0; padding:15px 0; border-top:1px solid #eee; border-bottom:1px solid #eee;">
                    <p style="margin:0;">${product.desc}</p>
                </div>
                <h3 style="text-align:left; color:#A63A3A; font-size:1.5rem; margin:15px 0;">
                    ${product.price.toLocaleString()} ₽
                </h3>
                <button class="btn add-btn" data-id="${id}" style="width:100%; margin-top:10px;">
                    Добавить в корзину
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closeAllModals();
        document.getElementById('cart-sidebar')?.classList.remove('active');
    }
});

function addToCart(id) {
    const product = productsData[id];
    if (!product) return;
    
    cart.push({ ...product, cartId: Date.now() });
    saveCart();
    updateCartUI();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('vintage_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const list = document.getElementById('cart-items-list');
    const totalEl = document.getElementById('cart-total');
    const countEl = document.getElementById('cart-count');
    
    if (countEl) {
        countEl.textContent = cart.length;
        countEl.style.display = cart.length > 0 ? 'inline-block' : 'none';
    }
    
    if (!list) return;
    
    list.innerHTML = '';
    
    if (cart.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:#777; padding:20px;">Корзина пуста 🛍️</p>';
        if (totalEl) totalEl.textContent = '0';
        return;
    }

    let total = 0;
    
    cart.forEach((item, index) => {
        total += item.price;
        list.innerHTML += `
            <div class="cart-item" style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid #eee; gap:10px;">
                <div style="text-align:left; min-width:0;">
                    <p style="margin:0 0 4px; font-weight:600; font-size:0.95rem;">${item.name}</p>
                    <small style="color:#666;">${item.price.toLocaleString()} ₽</small>
                </div>
                <button onclick="removeFromCart(${index})" 
                        aria-label="Удалить из корзины"
                        style="background:none; border:none; color:#A63A3A; cursor:pointer; font-size:22px; padding:0 5px; line-height:1; transition:0.2s;">
                    &times;
                </button>
            </div>
        `;
    });
    
    if (totalEl) {
        totalEl.textContent = total.toLocaleString();
    }
}

function openCheckout() {
    if (cart.length === 0) {
        alert("Ваша корзина пуста! Добавьте товары, чтобы оформить заказ.");
        return;
    }
    
    const modal = document.getElementById('checkout-modal');
    const sidebar = document.getElementById('cart-sidebar');
    
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    if (sidebar) {
        sidebar.classList.remove('active');
    }
}

function handleOrder(e) {
    e.preventDefault();
    alert("🎉 Благодарим за заказ!\n\nМы свяжемся с вами в течение 30 минут для подтверждения доставки.");
    cart = [];
    saveCart();
    updateCartUI();
    closeAllModals();
    e.target.reset();
}