// Toko Buah Online - Main JavaScript File

// Global variables
let currentUser = null;
let cart = [];
let products = [];
let subscriptions = [];

// DOM elements
const authModal = document.getElementById('authModal');
const cartModal = document.getElementById('cartModal');
const productModal = document.getElementById('productModal');
const subscriptionModal = document.getElementById('subscriptionModal');
const checkoutModal = document.getElementById('checkoutModal');
const loginBtn = document.getElementById('loginBtn');
const cartBtn = document.getElementById('cartBtn');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const productsGrid = document.getElementById('productsGrid');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    loadProducts();
    loadCategories();
    setupEventListeners();
    updateCartDisplay();
});

// Authentication
function initAuth() {
    auth.onAuthStateChanged((user) => {
        currentUser = user;
        if (user) {
            loginBtn.innerHTML = `<i class="fas fa-user mr-2"></i>${user.displayName || user.email}`;
            loginBtn.onclick = () => auth.signOut();
            document.getElementById('analytics').classList.remove('hidden');
            loadAnalytics();
        } else {
            loginBtn.innerHTML = `<i class="fas fa-user mr-2"></i>Masuk`;
            loginBtn.onclick = () => showModal(authModal);
            document.getElementById('analytics').classList.add('hidden');
        }
    });
}

// Google Login
document.getElementById('googleLogin').addEventListener('click', async () => {
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        await auth.signInWithPopup(provider);
        showToast('Berhasil masuk dengan Google!');
        hideModal(authModal);
    } catch (error) {
        showToast('Gagal masuk: ' + error.message);
    }
});

// Email Login
document.getElementById('emailLogin').addEventListener('click', () => {
    const email = prompt('Masukkan email:');
    const password = prompt('Masukkan password:');
    if (email && password) {
        auth.signInWithEmailAndPassword(email, password)
            .then(() => {
                showToast('Berhasil masuk!');
                hideModal(authModal);
            })
            .catch((error) => {
                if (error.code === 'auth/user-not-found') {
                    // Register new user
                    auth.createUserWithEmailAndPassword(email, password)
                        .then((userCredential) => {
                            const name = prompt('Masukkan nama lengkap:');
                            userCredential.user.updateProfile({ displayName: name });
                            showToast('Akun berhasil dibuat!');
                            hideModal(authModal);
                        })
                        .catch((error) => showToast('Gagal membuat akun: ' + error.message));
                } else {
                    showToast('Gagal masuk: ' + error.message);
                }
            });
    }
});

// Anonymous Login
document.getElementById('anonymousLogin').addEventListener('click', () => {
    auth.signInAnonymously()
        .then(() => {
            showToast('Masuk sebagai tamu!');
            hideModal(authModal);
        })
        .catch((error) => showToast('Gagal masuk: ' + error.message));
});

// Load products from Firestore or use sample data
async function loadProducts() {
    try {
        const querySnapshot = await db.collection('products').get();
        products = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.log('Using sample products');
        products = getSampleProducts();
    }
    displayProducts();
}

// Sample products data
function getSampleProducts() {
    return [
        {
            id: '1',
            name: 'Apel Fuji',
            category: 'Buah Lokal',
            price: 45000,
            unit: 'kg',
            freshness: 'Very Fresh',
            nutrition: { calories: 52, vitaminC: '4.6mg', fiber: '2.4g' },
            origin: 'Local',
            organic: true,
            seasonal: false,
            image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=300'
        },
        {
            id: '2',
            name: 'Jeruk Mandarin',
            category: 'Buah Lokal',
            price: 35000,
            unit: 'kg',
            freshness: 'Fresh',
            nutrition: { calories: 53, vitaminC: '26.7mg', fiber: '2.4g' },
            origin: 'Local',
            organic: false,
            seasonal: true,
            image: 'https://images.unsplash.com/photo-1557800636-894a64c1696f?w=300'
        },
        {
            id: '3',
            name: 'Pisang Cavendish',
            category: 'Buah Lokal',
            price: 25000,
            unit: 'sikat',
            freshness: 'Ripe',
            nutrition: { calories: 89, vitaminC: '8.7mg', fiber: '2.6g' },
            origin: 'Local',
            organic: true,
            seasonal: false,
            image: 'https://images.unsplash.com/photo-1571771019784-3ff35f4f4277?w=300'
        },
        {
            id: '4',
            name: 'Semangka',
            category: 'Buah Lokal',
            price: 20000,
            unit: 'buah',
            freshness: 'Very Fresh',
            nutrition: { calories: 30, vitaminC: '8.1mg', fiber: '0.4g' },
            origin: 'Local',
            organic: false,
            seasonal: true,
            image: 'https://images.unsplash.com/photo-1582281298055-e25e7c2c1e4d?w=300'
        },
        {
            id: '5',
            name: 'Salad Buah',
            category: 'Buah Potong',
            price: 30000,
            unit: 'pack',
            freshness: 'Fresh',
            nutrition: { calories: 80, vitaminC: '50mg', fiber: '3g' },
            origin: 'Local',
            organic: true,
            seasonal: false,
            image: 'https://images.unsplash.com/photo-1490474418585-ba9afe97e2e5?w=300'
        },
        {
            id: '6',
            name: 'Jus Mix',
            category: 'Jus Buah',
            price: 15000,
            unit: 'bottle',
            freshness: 'Fresh',
            nutrition: { calories: 120, vitaminC: '30mg', fiber: '1g' },
            origin: 'Local',
            organic: false,
            seasonal: false,
            image: 'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=300'
        }
    ];
}

// Display products
function displayProducts() {
    productsGrid.innerHTML = '';
    products.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Create product card
function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition';
    card.innerHTML = `
        <img src="${product.image}" alt="${product.name}" class="w-full h-48 object-cover">
        <div class="p-6">
            <div class="flex justify-between items-start mb-2">
                <h4 class="text-lg font-semibold">${product.name}</h4>
                ${product.organic ? '<span class="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">Organic</span>' : ''}
            </div>
            <p class="text-sm text-gray-600 mb-2">${product.category}</p>
            <div class="freshness-meter ${getFreshnessClass(product.freshness)} mb-3">
                <div class="meter-fill"></div>
            </div>
            <p class="text-sm text-gray-600 mb-2">${product.freshness}</p>
            <div class="flex justify-between items-center mb-4">
                <span class="text-2xl font-bold text-green-600">Rp ${product.price.toLocaleString()}</span>
                <span class="text-sm text-gray-500">per ${product.unit}</span>
            </div>
            <button onclick="addToCart('${product.id}')" class="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                <i class="fas fa-cart-plus mr-2"></i>Tambah ke Keranjang
            </button>
        </div>
    `;
    return card;
}

// Get freshness class for meter
function getFreshnessClass(freshness) {
    switch (freshness) {
        case 'Very Fresh': return 'very-fresh';
        case 'Fresh': return 'fresh';
        case 'Ripe': return 'ripe';
        default: return 'fresh';
    }
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartDisplay();
    showToast(`${product.name} ditambahkan ke keranjang!`);
}

// Update cart display
function updateCartDisplay() {
    cartCount.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    cartTotal.textContent = `Rp ${cart.reduce((total, item) => total + (item.price * item.quantity), 0).toLocaleString()}`;
}

// Load categories
function loadCategories() {
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.querySelector('h4').textContent;
            filterProductsByCategory(category);
        });
    });
}

// Filter products by category
function filterProductsByCategory(category) {
    const filteredProducts = category === 'Semua' ? products : products.filter(p => p.category === category);
    displayFilteredProducts(filteredProducts);
}

// Display filtered products
function displayFilteredProducts(filteredProducts) {
    productsGrid.innerHTML = '';
    filteredProducts.forEach(product => {
        const productCard = createProductCard(product);
        productsGrid.appendChild(productCard);
    });
}

// Setup event listeners
function setupEventListeners() {
    // Modal controls
    document.getElementById('closeAuthModal').addEventListener('click', () => hideModal(authModal));
    document.getElementById('closeCartModal').addEventListener('click', () => hideModal(cartModal));
    document.getElementById('closeProductModal').addEventListener('click', () => hideModal(productModal));
    document.getElementById('closeSubscriptionModal').addEventListener('click', () => hideModal(subscriptionModal));
    document.getElementById('closeCheckoutModal').addEventListener('click', () => hideModal(checkoutModal));

    // Cart modal
    cartBtn.addEventListener('click', () => {
        displayCartItems();
        showModal(cartModal);
    });

    // Subscription
    document.getElementById('subscribeBtn').addEventListener('click', () => showModal(subscriptionModal));
    document.getElementById('subscriptionForm').addEventListener('submit', handleSubscription);

    // Checkout
    document.getElementById('checkoutBtn').addEventListener('click', () => showModal(checkoutModal));
    document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);

    // Close modals on outside click
    [authModal, cartModal, productModal, subscriptionModal, checkoutModal].forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) hideModal(modal);
        });
    });
}

// Display cart items
function displayCartItems() {
    const cartItems = document.getElementById('cartItems');
    cartItems.innerHTML = '';

    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="text-center text-gray-500">Keranjang kosong</p>';
        return;
    }

    cart.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'flex justify-between items-center p-4 bg-gray-50 rounded-lg';
        itemDiv.innerHTML = `
            <div class="flex-1">
                <h4 class="font-semibold">${item.name}</h4>
                <p class="text-sm text-gray-600">Rp ${item.price.toLocaleString()} x ${item.quantity}</p>
            </div>
            <div class="flex items-center space-x-2">
                <button onclick="updateQuantity(${index}, -1)" class="bg-gray-200 px-2 py-1 rounded">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity(${index}, 1)" class="bg-gray-200 px-2 py-1 rounded">+</button>
                <button onclick="removeFromCart(${index})" class="text-red-500 ml-2">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        cartItems.appendChild(itemDiv);
    });
}

// Update quantity
function updateQuantity(index, change) {
    cart[index].quantity += change;
    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }
    updateCartDisplay();
    displayCartItems();
}

// Remove from cart
function removeFromCart(index) {
    cart.splice(index, 1);
    updateCartDisplay();
    displayCartItems();
}

// Handle subscription
function handleSubscription(e) {
    e.preventDefault();
    if (!currentUser) {
        showToast('Silakan masuk terlebih dahulu!');
        return;
    }

    const packageType = document.getElementById('subscriptionPackage').value;
    const preferences = document.getElementById('fruitPreferences').value;

    const subscription = {
        userId: currentUser.uid,
        package: packageType,
        preferences: preferences,
        createdAt: new Date()
    };

    db.collection('subscriptions').add(subscription)
        .then(() => {
            showToast('Langganan berhasil didaftarkan!');
            hideModal(subscriptionModal);
        })
        .catch((error) => showToast('Gagal mendaftarkan langganan: ' + error.message));
}

// Handle checkout
function handleCheckout(e) {
    e.preventDefault();
    if (!currentUser) {
        showToast('Silakan masuk terlebih dahulu!');
        return;
    }

    if (cart.length === 0) {
        showToast('Keranjang kosong!');
        return;
    }

    const address = document.getElementById('deliveryAddress').value;
    const paymentMethod = document.getElementById('paymentMethod').value;
    const notes = document.getElementById('orderNotes').value;

    const order = {
        userId: currentUser.uid,
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        address: address,
        paymentMethod: paymentMethod,
        notes: notes,
        status: 'pending',
        createdAt: new Date()
    };

    db.collection('orders').add(order)
        .then(() => {
            showToast('Pesanan berhasil dibuat!');
            cart = [];
            updateCartDisplay();
            hideModal(checkoutModal);
            hideModal(cartModal);
        })
        .catch((error) => showToast('Gagal membuat pesanan: ' + error.message));
}

// Load analytics
async function loadAnalytics() {
    try {
        // Today's orders
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const ordersQuery = await db.collection('orders')
            .where('createdAt', '>=', today)
            .get();
        document.getElementById('todayOrders').textContent = ordersQuery.size;

        // Top fruit (simplified - would need more complex aggregation)
        document.getElementById('topFruit').textContent = 'Apel Fuji';

        // Freshness rate (mock data)
        document.getElementById('freshnessRate').textContent = '95%';
    } catch (error) {
        console.log('Analytics error:', error);
    }
}

// Modal functions
function showModal(modal) {
    modal.classList.remove('hidden');
}

function hideModal(modal) {
    modal.classList.add('hidden');
}

// Toast notification
function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Utility functions
function formatCurrency(amount) {
    return `Rp ${amount.toLocaleString()}`;
}

// Weight calculator (for future use)
function calculateWeight(pricePerKg, weight) {
    return pricePerKg * weight;
}

// Export functions for global access
window.addToCart = addToCart;
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;
