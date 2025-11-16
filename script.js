// localStorage Keys
const STORAGE_KEYS = {
    MENU: 'icecream_menu',
    CART: 'icecream_cart',
    SALES: 'icecream_sales'
};

// Default menu items with actual image URLs
const DEFAULT_MENU_ITEMS = [
    {
        id: 1,
        name: 'Chocobar',
        price: 50,
        image: 'https://images.unsplash.com/photo-1570197788417-0e82375c9371?w=400&h=400&fit=crop&q=80'
    },
    {
        id: 2,
        name: 'Vanilla Cone',
        price: 40,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&q=80'
    },
    {
        id: 3,
        name: 'Casata',
        price: 80,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&q=80'
    },
    {
        id: 4,
        name: 'Kulfi',
        price: 60,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&q=80'
    },
    {
        id: 5,
        name: 'Gulabjamun Icecream',
        price: 70,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&q=80'
    },
    {
        id: 6,
        name: 'Blueberry',
        price: 65,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&q=80'
    },
    {
        id: 7,
        name: 'Red Velvet',
        price: 75,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop&q=80'
    }
];

// Initialize localStorage
function initStorage() {
    if (!localStorage.getItem(STORAGE_KEYS.MENU)) {
        localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(DEFAULT_MENU_ITEMS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CART)) {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify([]));
    }
}

// Get data from localStorage
function getMenuItems() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.MENU) || '[]');
}

function getCart() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]');
}

function getSales() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SALES) || '[]');
}

// Save data to localStorage
function saveMenuItems(items) {
    localStorage.setItem(STORAGE_KEYS.MENU, JSON.stringify(items));
}

function saveCart(cart) {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
}

function saveSales(sales) {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
}

// Tab Navigation
function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTab = button.getAttribute('data-tab');
            
            // Remove active class from all buttons and contents
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            button.classList.add('active');
            document.getElementById(targetTab).classList.add('active');
            
            // Refresh content when switching tabs
            if (targetTab === 'cart') {
                displayCart();
            } else if (targetTab === 'manage') {
                displayMenuList();
            } else if (targetTab === 'sales') {
                initSalesReport();
            }
        });
    });
}

// Display Menu
function displayMenu() {
    const menuGrid = document.getElementById('menu-grid');
    const menuItems = getMenuItems();
    
    menuGrid.innerHTML = '';
    
    menuItems.forEach(item => {
        const menuItemCard = document.createElement('div');
        menuItemCard.className = 'menu-item';
        menuItemCard.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="menu-item-image" onerror="this.src='https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop'">
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-price">₹${item.price}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${item.id})">Add to Cart</button>
            </div>
        `;
        menuGrid.appendChild(menuItemCard);
    });
}

// Cart Management
function addToCart(itemId) {
    const cart = getCart();
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    
    if (!item) return;
    
    const existingItem = cart.find(c => c.itemId === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            itemId: itemId,
            quantity: 1
        });
    }
    
    saveCart(cart);
    displayCart();
    
    // Show notification
    showNotification(`${item.name} added to cart!`);
}

function removeFromCart(itemId) {
    const cart = getCart();
    const newCart = cart.filter(c => c.itemId !== itemId);
    saveCart(newCart);
    displayCart();
}

function updateQuantity(itemId, change) {
    const cart = getCart();
    const item = cart.find(c => c.itemId === itemId);
    
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            saveCart(cart);
            displayCart();
        }
    }
}

function clearCart() {
    if (confirm('Are you sure you want to clear the cart?')) {
        saveCart([]);
        displayCart();
        showNotification('Cart cleared!');
    }
}

function displayCart() {
    const cartContainer = document.getElementById('cart-items');
    const cart = getCart();
    const menuItems = getMenuItems();
    
    if (cart.length === 0) {
        cartContainer.innerHTML = '<div class="empty-cart">Your cart is empty. Add some delicious ice cream!</div>';
        document.getElementById('cart-total').textContent = '0';
        document.getElementById('pay-now-btn').disabled = true;
        document.getElementById('print-bill-btn').disabled = true;
        return;
    }
    
    document.getElementById('pay-now-btn').disabled = false;
    document.getElementById('print-bill-btn').disabled = false;
    
    cartContainer.innerHTML = '';
    let total = 0;
    
    cart.forEach(cartItem => {
        const menuItem = menuItems.find(m => m.id === cartItem.itemId);
        if (!menuItem) return;
        
        const itemTotal = menuItem.price * cartItem.quantity;
        total += itemTotal;
        
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <div class="cart-item-info">
                <img src="${menuItem.image}" alt="${menuItem.name}" class="cart-item-image" onerror="this.src='https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop'">
                <div class="cart-item-details">
                    <div class="cart-item-name">${menuItem.name}</div>
                    <div class="cart-item-price">₹${menuItem.price} each</div>
                </div>
            </div>
            <div class="cart-item-controls">
                <div class="quantity-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${cartItem.itemId}, -1)">-</button>
                    <span class="quantity">${cartItem.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${cartItem.itemId}, 1)">+</button>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${cartItem.itemId})">Remove</button>
            </div>
            <div class="cart-item-total">₹${itemTotal}</div>
        `;
        cartContainer.appendChild(cartItemElement);
    });
    
    document.getElementById('cart-total').textContent = total.toFixed(2);
}

// Menu Management (CRUD)
function displayMenuList() {
    const menuListContainer = document.getElementById('menu-list-items');
    const menuItems = getMenuItems();
    
    menuListContainer.innerHTML = '';
    
    if (menuItems.length === 0) {
        menuListContainer.innerHTML = '<p>No menu items. Add some items to get started!</p>';
        return;
    }
    
    menuItems.forEach(item => {
        const listItem = document.createElement('div');
        listItem.className = 'menu-list-item';
        listItem.innerHTML = `
            <div class="menu-list-item-info">
                <div class="menu-list-item-name">${item.name}</div>
                <div class="menu-list-item-price">₹${item.price}</div>
            </div>
            <div class="menu-list-item-actions">
                <button class="btn-edit" onclick="editMenuItem(${item.id})">Edit</button>
                <button class="btn-delete" onclick="deleteMenuItem(${item.id})">Delete</button>
            </div>
        `;
        menuListContainer.appendChild(listItem);
    });
}

function addMenuItem(event) {
    event.preventDefault();
    
    const name = document.getElementById('item-name').value.trim();
    const price = parseFloat(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value.trim() || 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400&h=400&fit=crop';
    const itemId = document.getElementById('item-id').value;
    
    const menuItems = getMenuItems();
    
    if (itemId) {
        // Update existing item
        const index = menuItems.findIndex(i => i.id === parseInt(itemId));
        if (index !== -1) {
            menuItems[index].name = name;
            menuItems[index].price = price;
            menuItems[index].image = image;
        }
        showNotification('Menu item updated!');
    } else {
        // Add new item
        const newId = menuItems.length > 0 ? Math.max(...menuItems.map(i => i.id)) + 1 : 1;
        menuItems.push({
            id: newId,
            name: name,
            price: price,
            image: image
        });
        showNotification('Menu item added!');
    }
    
    saveMenuItems(menuItems);
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Item';
    document.getElementById('submit-btn').textContent = 'Add Item';
    document.getElementById('cancel-btn').style.display = 'none';
    
    displayMenuList();
    displayMenu();
}

function editMenuItem(itemId) {
    const menuItems = getMenuItems();
    const item = menuItems.find(i => i.id === itemId);
    
    if (!item) return;
    
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image;
    document.getElementById('form-title').textContent = 'Edit Item';
    document.getElementById('submit-btn').textContent = 'Update Item';
    document.getElementById('cancel-btn').style.display = 'inline-block';
    
    // Scroll to form
    document.querySelector('.menu-form').scrollIntoView({ behavior: 'smooth' });
}

function deleteMenuItem(itemId) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    const menuItems = getMenuItems();
    const newMenuItems = menuItems.filter(i => i.id !== itemId);
    saveMenuItems(newMenuItems);
    
    displayMenuList();
    displayMenu();
    showNotification('Menu item deleted!');
}

function cancelEdit() {
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Item';
    document.getElementById('submit-btn').textContent = 'Add Item';
    document.getElementById('cancel-btn').style.display = 'none';
}

// Billing and Payment
function showQRCode() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const total = calculateCartTotal();
    document.getElementById('modal-total').textContent = total.toFixed(2);
    
    const modal = document.getElementById('qr-modal');
    modal.style.display = 'block';
    
    // Generate QR code
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';
    
    // QR code data - you can customize this
    const qrData = `UPI Payment\nAmount: ₹${total.toFixed(2)}\nPay to: icecream@pay\nTransaction ID: ${Date.now()}`;
    
    QRCode.toCanvas(qrContainer, qrData, {
        width: 200,
        margin: 2,
        color: {
            dark: '#764ba2',
            light: '#ffffff'
        }
    }, function (error) {
        if (error) {
            console.error(error);
            qrContainer.innerHTML = '<p>QR Code generation failed. Please try again.</p>';
        }
    });
}

function confirmPayment() {
    const cart = getCart();
    if (cart.length === 0) return;
    
    const menuItems = getMenuItems();
    const total = calculateCartTotal();
    
    // Create transaction
    const transaction = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: cart.map(cartItem => {
            const menuItem = menuItems.find(m => m.id === cartItem.itemId);
            return {
                name: menuItem.name,
                quantity: cartItem.quantity,
                price: menuItem.price,
                total: menuItem.price * cartItem.quantity
            };
        }),
        total: total
    };
    
    // Save to sales
    const sales = getSales();
    sales.push(transaction);
    saveSales(sales);
    
    // Clear cart
    saveCart([]);
    displayCart();
    
    // Close modal
    document.getElementById('qr-modal').style.display = 'none';
    
    showNotification('Payment successful! Thank you for your purchase.');
    
    // Switch to sales report
    document.querySelector('[data-tab="sales"]').click();
}

function calculateCartTotal() {
    const cart = getCart();
    const menuItems = getMenuItems();
    let total = 0;
    
    cart.forEach(cartItem => {
        const menuItem = menuItems.find(m => m.id === cartItem.itemId);
        if (menuItem) {
            total += menuItem.price * cartItem.quantity;
        }
    });
    
    return total;
}

// Bill Printing
function printBill() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }
    
    const menuItems = getMenuItems();
    const billItemsBody = document.getElementById('bill-items-body');
    const now = new Date();
    
    document.getElementById('bill-date').textContent = now.toLocaleDateString();
    document.getElementById('bill-time').textContent = now.toLocaleTimeString();
    
    billItemsBody.innerHTML = '';
    let total = 0;
    
    cart.forEach(cartItem => {
        const menuItem = menuItems.find(m => m.id === cartItem.itemId);
        if (!menuItem) return;
        
        const itemTotal = menuItem.price * cartItem.quantity;
        total += itemTotal;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${menuItem.name}</td>
            <td>${cartItem.quantity}</td>
            <td>₹${menuItem.price}</td>
            <td>₹${itemTotal.toFixed(2)}</td>
        `;
        billItemsBody.appendChild(row);
    });
    
    document.getElementById('bill-total').textContent = total.toFixed(2);
    
    window.print();
}

// Sales Report
function initSalesReport() {
    const sales = getSales();
    
    // Generate month options
    const monthSelect = document.getElementById('month-select');
    monthSelect.innerHTML = '<option value="all">All Time</option>';
    
    const months = new Set();
    sales.forEach(sale => {
        const date = new Date(sale.date);
        const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        months.add(monthKey);
    });
    
    const sortedMonths = Array.from(months).sort().reverse();
    sortedMonths.forEach(monthKey => {
        const [year, month] = monthKey.split('-');
        const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
        const option = document.createElement('option');
        option.value = monthKey;
        option.textContent = monthName;
        monthSelect.appendChild(option);
    });
    
    monthSelect.addEventListener('change', () => {
        displaySalesReport(monthSelect.value);
    });
    
    displaySalesReport('all');
}

function displaySalesReport(monthFilter) {
    const sales = getSales();
    let filteredSales = sales;
    
    if (monthFilter !== 'all') {
        const [year, month] = monthFilter.split('-');
        filteredSales = sales.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate.getFullYear() == year && saleDate.getMonth() + 1 == month;
        });
    }
    
    // Calculate totals
    const totalSales = filteredSales.reduce((sum, sale) => sum + sale.total, 0);
    const totalTransactions = filteredSales.length;
    
    document.getElementById('total-sales').textContent = totalSales.toFixed(2);
    document.getElementById('total-transactions').textContent = totalTransactions;
    
    // Item-wise sales
    const itemSales = {};
    filteredSales.forEach(sale => {
        sale.items.forEach(item => {
            if (!itemSales[item.name]) {
                itemSales[item.name] = { quantity: 0, revenue: 0 };
            }
            itemSales[item.name].quantity += item.quantity;
            itemSales[item.name].revenue += item.total;
        });
    });
    
    const itemSalesList = document.getElementById('item-sales-list');
    itemSalesList.innerHTML = '';
    
    if (Object.keys(itemSales).length === 0) {
        itemSalesList.innerHTML = '<p>No sales data available for this period.</p>';
    } else {
        Object.entries(itemSales)
            .sort((a, b) => b[1].revenue - a[1].revenue)
            .forEach(([name, data]) => {
                const salesItem = document.createElement('div');
                salesItem.className = 'sales-item';
                salesItem.innerHTML = `
                    <div>
                        <strong>${name}</strong><br>
                        <small>Quantity: ${data.quantity}</small>
                    </div>
                    <div style="text-align: right;">
                        <strong>₹${data.revenue.toFixed(2)}</strong>
                    </div>
                `;
                itemSalesList.appendChild(salesItem);
            });
    }
    
    // Transaction history
    const transactionList = document.getElementById('transaction-list');
    transactionList.innerHTML = '';
    
    if (filteredSales.length === 0) {
        transactionList.innerHTML = '<p>No transactions found for this period.</p>';
    } else {
        filteredSales
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .forEach(transaction => {
                const transactionItem = document.createElement('div');
                transactionItem.className = 'transaction-item';
                
                const date = new Date(transaction.date);
                const itemsList = transaction.items.map(item => 
                    `${item.name} (${item.quantity}x)`
                ).join(', ');
                
                transactionItem.innerHTML = `
                    <div class="transaction-date">${date.toLocaleString()}</div>
                    <div class="transaction-items">${itemsList}</div>
                    <div class="transaction-total">Total: ₹${transaction.total.toFixed(2)}</div>
                `;
                transactionList.appendChild(transactionItem);
            });
    }
}

// Modal close
function closeModal() {
    document.getElementById('qr-modal').style.display = 'none';
}

// Notification
function showNotification(message) {
    // Simple alert for now, can be enhanced with a toast notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #28a745;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 15px rgba(0,0,0,0.2);
        z-index: 2000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initStorage();
    initTabs();
    displayMenu();
    displayCart();
    displayMenuList();
    
    // Event listeners
    document.getElementById('menu-form').addEventListener('submit', addMenuItem);
    document.getElementById('cancel-btn').addEventListener('click', cancelEdit);
    document.getElementById('pay-now-btn').addEventListener('click', showQRCode);
    document.getElementById('confirm-payment-btn').addEventListener('click', confirmPayment);
    document.getElementById('clear-cart-btn').addEventListener('click', clearCart);
    document.getElementById('print-bill-btn').addEventListener('click', printBill);
    
    // Modal close
    document.querySelector('.close').addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('qr-modal');
        if (e.target === modal) {
            closeModal();
        }
    });
});

