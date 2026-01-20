// Данные о недвижимости
const properties = [
    {
        id: 1,
        images: [
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800',
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'
        ],
        area: 72,
        rooms: 2,
        address: 'ул. Тверская, д. 15, кв. 42',
        price: 18500000
    },
    {
        id: 2,
        images: [
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800',
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
        ],
        area: 45,
        rooms: 1,
        address: 'ул. Арбат, д. 23, кв. 8',
        price: 12000000
    },
    {
        id: 3,
        images: [
            'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800',
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'
        ],
        area: 95,
        rooms: 3,
        address: 'Ленинский пр-т, д. 78, кв. 156',
        price: 25000000
    },
    {
        id: 4,
        images: [
            'https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?w=800',
            'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'
        ],
        area: 58,
        rooms: 2,
        address: 'ул. Примерная, д. 1, кв. 11',
        price: 14500000
    },
    {
        id: 5,
        images: [
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800',
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800'
        ],
        area: 120,
        rooms: 4,
        address: 'Кутузовский пр-т, д. 45, кв. 201',
        price: 45000000
    },
    {
        id: 6,
        images: [
            'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800',
            'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'
        ],
        area: 38,
        rooms: 1,
        address: 'ул. Новая, д. 12, кв. 5',
        price: 8900000
    }
];

let currentIndex = 0;
let startX = 0;
let currentX = 0;
let isDragging = false;
let currentImageIndex = 0;
let favorites = [];

// DOM Elements
const cardsContainer = document.getElementById('cardsContainer');
const propertyInfo = document.getElementById('propertyInfo');
const filterBtn = document.getElementById('filterBtn');
const filterModal = document.getElementById('filterModal');
const closeModal = document.getElementById('closeModal');
const likeBtn = document.getElementById('likeBtn');
const dislikeBtn = document.getElementById('dislikeBtn');
const matchModal = document.getElementById('matchModal');
const continueBtn = document.getElementById('continueBtn');

// Инициализация
function init() {
    renderCards();
    updatePropertyInfo();
    setupEventListeners();
}

// Рендер карточек
function renderCards() {
    cardsContainer.innerHTML = '';
    
    if (currentIndex >= properties.length) {
        showNoMoreCards();
        return;
    }
    
    // Рендерим текущую и следующие 2 карточки
    for (let i = Math.min(currentIndex + 2, properties.length - 1); i >= currentIndex; i--) {
        const card = createCard(properties[i], i);
        cardsContainer.appendChild(card);
    }
}

// Создание карточки
function createCard(property, index) {
    const card = document.createElement('div');
    card.className = 'card';
    card.dataset.index = index;
    
    const offset = index - currentIndex;
    card.style.transform = `scale(${1 - offset * 0.05}) translateY(${offset * 10}px)`;
    card.style.zIndex = properties.length - offset;
    
    card.innerHTML = `
        <img class="card-image" src="${property.images[0]}" alt="Квартира">
        <div class="card-overlay like">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
        </div>
        <div class="card-overlay dislike">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
        </div>
        <div class="image-indicators">
            ${property.images.map((_, idx) => `
                <div class="indicator ${idx === 0 ? 'active' : ''}"></div>
            `).join('')}
        </div>
    `;
    
    if (index === currentIndex) {
        setupCardDrag(card);
        setupImageSwipe(card, property);
    }
    
    return card;
}

// Настройка перетаскивания карточки
function setupCardDrag(card) {
    card.addEventListener('mousedown', startDrag);
    card.addEventListener('touchstart', startDrag, { passive: true });
    
    document.addEventListener('mousemove', drag);
    document.addEventListener('touchmove', drag, { passive: true });
    
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('touchend', endDrag);
}

function startDrag(e) {
    if (e.target.closest('.image-indicators')) return;
    
    isDragging = true;
    startX = e.type === 'mousedown' ? e.clientX : e.touches[0].clientX;
    
    const card = e.currentTarget;
    card.style.transition = 'none';
}

function drag(e) {
    if (!isDragging) return;
    
    currentX = e.type === 'mousemove' ? e.clientX : e.touches[0].clientX;
    const diffX = currentX - startX;
    
    const card = cardsContainer.querySelector('.card[data-index="' + currentIndex + '"]');
    if (!card) return;
    
    const rotation = diffX * 0.1;
    card.style.transform = `translateX(${diffX}px) rotate(${rotation}deg)`;
    
    // Показ оверлея
    const likeOverlay = card.querySelector('.card-overlay.like');
    const dislikeOverlay = card.querySelector('.card-overlay.dislike');
    
    if (diffX > 50) {
        likeOverlay.style.opacity = Math.min((diffX - 50) / 100, 1);
        dislikeOverlay.style.opacity = 0;
    } else if (diffX < -50) {
        dislikeOverlay.style.opacity = Math.min((-diffX - 50) / 100, 1);
        likeOverlay.style.opacity = 0;
    } else {
        likeOverlay.style.opacity = 0;
        dislikeOverlay.style.opacity = 0;
    }
}

function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    
    const card = cardsContainer.querySelector('.card[data-index="' + currentIndex + '"]');
    if (!card) return;
    
    const diffX = currentX - startX;
    card.style.transition = 'transform 0.3s ease';
    
    if (diffX > 100) {
        swipeCard('right');
    } else if (diffX < -100) {
        swipeCard('left');
    } else {
        card.style.transform = 'translateX(0) rotate(0)';
        card.querySelector('.card-overlay.like').style.opacity = 0;
        card.querySelector('.card-overlay.dislike').style.opacity = 0;
    }
    
    startX = 0;
    currentX = 0;
}

// Свайп карточки
function swipeCard(direction) {
    const card = cardsContainer.querySelector('.card[data-index="' + currentIndex + '"]');
    if (!card) return;
    
    const flyX = direction === 'right' ? 500 : -500;
    const rotation = direction === 'right' ? 30 : -30;
    
    card.style.transition = 'transform 0.4s ease';
    card.style.transform = `translateX(${flyX}px) rotate(${rotation}deg)`;
    
    if (direction === 'right') {
        favorites.push(properties[currentIndex]);
        
        // Шанс мэтча (30%)
        if (Math.random() < 0.3) {
            setTimeout(() => showMatch(properties[currentIndex]), 400);
        }
    }
    
    setTimeout(() => {
        currentIndex++;
        currentImageIndex = 0;
        renderCards();
        updatePropertyInfo();
    }, 300);
}

// Свайп фото внутри карточки
function setupImageSwipe(card, property) {
    const img = card.querySelector('.card-image');
    const indicators = card.querySelectorAll('.indicator');
    
    card.addEventListener('click', (e) => {
        if (Math.abs(currentX - startX) > 10) return;
        
        const rect = card.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const cardWidth = rect.width;
        
        if (clickX > cardWidth / 2) {
            // Следующее фото
            if (currentImageIndex < property.images.length - 1) {
                currentImageIndex++;
            }
        } else {
            // Предыдущее фото
            if (currentImageIndex > 0) {
                currentImageIndex--;
            }
        }
        
        img.src = property.images[currentImageIndex];
        indicators.forEach((ind, idx) => {
            ind.classList.toggle('active', idx === currentImageIndex);
        });
    });
}

// Обновление информации о недвижимости
function updatePropertyInfo() {
    if (currentIndex >= properties.length) {
        propertyInfo.style.display = 'none';
        return;
    }
    
    const property = properties[currentIndex];
    propertyInfo.style.display = 'block';
    propertyInfo.innerHTML = `
        <div class="property-tags">
            <span class="tag area-tag">${property.area} кв.м</span>
            <span class="tag rooms-tag">${property.rooms} ${getRoomsWord(property.rooms)}</span>
        </div>
        <p class="property-address">${property.address}</p>
        <p class="property-price">${formatPrice(property.price)} ₽</p>
    `;
}

// Форматирование цены
function formatPrice(price) {
    return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Склонение слова "комната"
function getRoomsWord(count) {
    if (count === 1) return 'комната';
    if (count >= 2 && count <= 4) return 'комнаты';
    return 'комнат';
}

// Показать "нет карточек"
function showNoMoreCards() {
    cardsContainer.innerHTML = `
        <div class="no-cards">
            <div class="no-cards-icon">🏠</div>
            <h3>Объявления закончились</h3>
            <p>Попробуйте изменить фильтры или зайдите позже</p>
        </div>
    `;
    propertyInfo.style.display = 'none';
}

// Показать мэтч
function showMatch(property) {
    const matchImage = document.getElementById('matchImage');
    const matchAddress = document.getElementById('matchAddress');
    
    matchImage.src = property.images[0];
    matchAddress.textContent = property.address;
    
    matchModal.classList.add('active');
}

// Настройка событий
function setupEventListeners() {
    // Кнопки лайк/дизлайк
    likeBtn.addEventListener('click', () => swipeCard('right'));
    dislikeBtn.addEventListener('click', () => swipeCard('left'));
    
    // Модальное окно фильтров
    filterBtn.addEventListener('click', () => {
        filterModal.classList.add('active');
    });
    
    closeModal.addEventListener('click', () => {
        filterModal.classList.remove('active');
    });
    
    filterModal.addEventListener('click', (e) => {
        if (e.target === filterModal) {
            filterModal.classList.remove('active');
        }
    });
    
    // Кнопки фильтров
    document.querySelectorAll('.room-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
        });
    });
    
    document.querySelectorAll('.deal-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.deal-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    
    // Применить фильтры
    document.querySelector('.apply-filters-btn').addEventListener('click', () => {
        filterModal.classList.remove('active');
    });
    
    // Продолжить поиск после мэтча
    continueBtn.addEventListener('click', () => {
        matchModal.classList.remove('active');
    });
    
    // Навигация
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
        });
    });
    
    // Клавиатура
    document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') swipeCard('left');
        if (e.key === 'ArrowRight') swipeCard('right');
    });
}

// Запуск
init();
