const DB_NAME = 'CoffeeShopDB';
const DB_VERSION = 2;
const STORE_NAME = 'products';
const ORDERS_STORE = 'orders';

let db;
let currentOrderItems = [];


function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
            db = request.result;
            resolve(db);
        };

        request.onupgradeneeded = (event) => {
            const database = event.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                const store = database.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
                store.createIndex('name', 'name', { unique: false });
                store.createIndex('category', 'category', { unique: false });
            }
            if (!database.objectStoreNames.contains(ORDERS_STORE)) {
                const ordersStore = database.createObjectStore(ORDERS_STORE, { keyPath: 'id', autoIncrement: true });
                ordersStore.createIndex('date', 'date', { unique: false });
                ordersStore.createIndex('customer', 'customer', { unique: false });
            }
        };
    });
}


function saveProduct(product) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        
        if (product.id) {
            const request = store.put(product);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        } else {
            const request = store.add(product);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        }
    });
}


function getAllProducts() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}


function getProduct(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}


function deleteProduct(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
}


function clearAllProducts() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.clear();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
}


function searchProductsByCategory(category) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const index = store.index('category');
        const request = index.getAll(category);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}


function getProductStatus(product) {
    if (product.currentStock === 0) {
        return 'out-of-stock';
    } else if (product.currentStock <= product.minimumLevel) {
        return 'low-stock';
    }
    return 'in-stock';
}



function saveOrder(order) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([ORDERS_STORE], 'readwrite');
        const store = transaction.objectStore(ORDERS_STORE);
        
        if (order.id) {
            const request = store.put(order);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        } else {
            const request = store.add(order);
            request.onerror = () => reject(request.error);
            request.onsuccess = () => resolve(request.result);
        }
    });
}

function getAllOrders() {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([ORDERS_STORE], 'readonly');
        const store = transaction.objectStore(ORDERS_STORE);
        const request = store.getAll();

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

function getOrder(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([ORDERS_STORE], 'readonly');
        const store = transaction.objectStore(ORDERS_STORE);
        const request = store.get(id);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(request.result);
    });
}

function deleteOrder(id) {
    return new Promise((resolve, reject) => {
        const transaction = db.transaction([ORDERS_STORE], 'readwrite');
        const store = transaction.objectStore(ORDERS_STORE);
        const request = store.delete(id);

        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve();
    });
}



document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        const sectionId = e.currentTarget.dataset.section;
        
        
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        e.currentTarget.classList.add('active');
        
        
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');
        
        
        if (sectionId === 'dashboard') refreshDashboard();
        if (sectionId === 'orders') refreshOrders();
        if (sectionId === 'inventory') refreshInventory();
        if (sectionId === 'low-stock') refreshLowStock();
        if (sectionId === 'reports') refreshReports();
    });
});


document.getElementById('productForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const product = {
        name: document.getElementById('productName').value,
        category: document.getElementById('category').value,
        unitPrice: parseFloat(document.getElementById('unitPrice').value),
        currentStock: parseInt(document.getElementById('currentStock').value),
        minimumLevel: parseInt(document.getElementById('minimumLevel').value),
        supplier: document.getElementById('supplier').value,
        description: document.getElementById('description').value,
        dateAdded: new Date().toLocaleString()
    };

    try {
        await saveProduct(product);
        alert(' Product added successfully!');
        document.getElementById('productForm').reset();
        refreshDashboard();
        refreshInventory();
    } catch (error) {
        alert(' Error adding product: ' + error);
    }
});


document.getElementById('editProductForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const productId = parseInt(document.getElementById('editProductId').value);
    const existingProduct = await getProduct(productId);

    const product = {
        id: productId,
        name: document.getElementById('editProductName').value,
        category: document.getElementById('editCategory').value,
        unitPrice: parseFloat(document.getElementById('editUnitPrice').value),
        currentStock: parseInt(document.getElementById('editCurrentStock').value),
        minimumLevel: parseInt(document.getElementById('editMinimumLevel').value),
        supplier: document.getElementById('editSupplier').value,
        description: document.getElementById('editDescription').value,
        dateAdded: existingProduct.dateAdded
    };

    try {
        await saveProduct(product);
        alert(' Product updated successfully!');
        closeEditModal();
        refreshDashboard();
        refreshInventory();
        refreshLowStock();
    } catch (error) {
        alert(' Error updating product: ' + error);
    }
});


document.getElementById('stockUpdateForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const productId = parseInt(document.getElementById('stockProductId').value);
    const newStock = parseInt(document.getElementById('stockQuantity').value);

    try {
        const product = await getProduct(productId);
        product.currentStock = newStock;
        await saveProduct(product);
        alert(' Stock updated successfully!');
        closeStockModal();
        refreshDashboard();
        refreshInventory();
        refreshLowStock();
    } catch (error) {
        alert('❌ Error updating stock: ' + error);
    }
});


document.getElementById('categoryFilter').addEventListener('change', refreshInventory);
document.getElementById('statusFilter').addEventListener('change', refreshInventory);


document.getElementById('searchInput').addEventListener('input', async (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const products = await getAllProducts();
    
    const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.category.toLowerCase().includes(searchTerm) ||
        p.supplier.toLowerCase().includes(searchTerm)
    );

    displayInventoryTable(filtered);
});


async function refreshDashboard() {
    const products = await getAllProducts();

    
    const totalProducts = products.length;
    const totalStockValue = products.reduce((sum, p) => sum + (p.currentStock * p.unitPrice), 0);
    const lowStockItems = products.filter(p => p.currentStock > 0 && p.currentStock <= p.minimumLevel).length;
    const outOfStock = products.filter(p => p.currentStock === 0).length;

    
    document.getElementById('totalProducts').textContent = totalProducts;
    document.getElementById('totalStockValue').textContent = '₱' + totalStockValue.toFixed(2);
    document.getElementById('lowStockCount').textContent = lowStockItems;
    document.getElementById('outOfStockCount').textContent = outOfStock;

    
    displayDashboardTable(products);
}

function displayDashboardTable(products) {
    const tbody = document.getElementById('dashboardTableBody');

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No products yet</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(p => {
        const status = getProductStatus(p);
        const statusClass = `status-${status.replace('-', '-')}`;
        const statusText = status === 'out-of-stock' ? 'Out of Stock' : 
                          status === 'low-stock' ? 'Low Stock' : 'In Stock';

        return `
            <tr>
                <td>${p.name}</td>
                <td>${p.category}</td>
                <td>${p.currentStock}</td>
                <td>₱${p.unitPrice.toFixed(2)}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
            </tr>
        `;
    }).join('');
}


async function refreshInventory() {
    const products = await getAllProducts();
    
    const categoryFilter = document.getElementById('categoryFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;

    let filtered = products;

    if (categoryFilter) {
        filtered = filtered.filter(p => p.category === categoryFilter);
    }

    if (statusFilter) {
        filtered = filtered.filter(p => getProductStatus(p) === statusFilter);
    }

    displayInventoryTable(filtered);
}

function displayInventoryTable(products) {
    const tbody = document.getElementById('inventoryTableBody');

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No products found</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(p => {
        const status = getProductStatus(p);
        const statusClass = `status-${status.replace('-', '-')}`;
        const statusText = status === 'out-of-stock' ? ' Out of Stock' : 
                          status === 'low-stock' ? ' Low Stock' : ' In Stock';

        return `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td>${p.currentStock}</td>
                <td>${p.minimumLevel}</td>
                <td>₱${p.unitPrice.toFixed(2)}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>
                    <button class="btn btn-small btn-update" onclick="openStockModal(${p.id})"> Update</button>
                    <button class="btn btn-small btn-edit" onclick="openEditModal(${p.id})">✏️ Edit</button>
                    <button class="btn btn-small btn-delete" onclick="deleteProductConfirm(${p.id})"> Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}


async function refreshLowStock() {
    const products = await getAllProducts();
    
    const lowStockItems = products.filter(p => p.currentStock > 0 && p.currentStock <= p.minimumLevel);
    const outOfStockItems = products.filter(p => p.currentStock === 0);

    displayLowStockTable(lowStockItems);
    displayOutOfStockTable(outOfStockItems);
}

function displayLowStockTable(products) {
    const tbody = document.getElementById('lowStockTableBody');

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No low stock items</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(p => {
        const shortage = p.minimumLevel - p.currentStock;
        return `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.currentStock}</td>
                <td>${p.minimumLevel}</td>
                <td>${shortage}</td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="openStockModal(${p.id})">📦 Restock</button>
                </td>
            </tr>
        `;
    }).join('');
}

function displayOutOfStockTable(products) {
    const tbody = document.getElementById('outOfStockTableBody');

    if (products.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No out of stock items</td></tr>';
        return;
    }

    tbody.innerHTML = products.map(p => {
        return `
            <tr>
                <td><strong>${p.name}</strong></td>
                <td>${p.category}</td>
                <td>₱${p.unitPrice.toFixed(2)}</td>
                <td>${p.minimumLevel}</td>
                <td>
                    <button class="btn btn-small btn-primary" onclick="openStockModal(${p.id})\">📦 Restock</button>
                </td>
            </tr>
        `;
    }).join('');
}


async function refreshReports() {
    const products = await getAllProducts();

    const inStock = products.filter(p => p.currentStock > p.minimumLevel).length;
    const lowStock = products.filter(p => p.currentStock > 0 && p.currentStock <= p.minimumLevel).length;
    const outOfStock = products.filter(p => p.currentStock === 0).length;
    const totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.unitPrice), 0);
    const avgValue = products.length > 0 ? totalValue / products.length : 0;

    
    let highestItem = '-';
    if (products.length > 0) {
        const highest = products.reduce((prev, current) => 
            (prev.currentStock * prev.unitPrice) > (current.currentStock * current.unitPrice) ? prev : current
        );
        highestItem = `${highest.name} (₱${(highest.currentStock * highest.unitPrice).toFixed(2)})`;
    }

    
    document.getElementById('reportTotalProducts').textContent = products.length;
    document.getElementById('reportInStock').textContent = inStock;
    document.getElementById('reportLowStock').textContent = lowStock;
    document.getElementById('reportOutOfStock').textContent = outOfStock;
    document.getElementById('reportTotalValue').textContent = '₱' + totalValue.toFixed(2);
    document.getElementById('reportAvgValue').textContent = '₱' + avgValue.toFixed(2);
    document.getElementById('reportHighestItem').textContent = highestItem;
    document.getElementById('reportTurnover').textContent = products.length > 0 ? (totalValue / products.length).toFixed(2) + '%' : '-';

    
    const categories = {};
    products.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + 1;
    });

    const categoryBreakdown = document.getElementById('categoryBreakdown');
    if (Object.keys(categories).length === 0) {
        categoryBreakdown.innerHTML = '<p class="no-data">No data yet</p>';
    } else {
        categoryBreakdown.innerHTML = Object.entries(categories).map(([cat, count]) => `
            <div class="category-item">
                <span class="category-item-name">${cat}</span>
                <span class="category-item-count">${count} products</span>
            </div>
        `).join('');
    }
}


async function openEditModal(id) {
    const product = await getProduct(id);

    document.getElementById('editProductId').value = product.id;
    document.getElementById('editProductName').value = product.name;
    document.getElementById('editCategory').value = product.category;
    document.getElementById('editUnitPrice').value = product.unitPrice;
    document.getElementById('editCurrentStock').value = product.currentStock;
    document.getElementById('editMinimumLevel').value = product.minimumLevel;
    document.getElementById('editSupplier').value = product.supplier;
    document.getElementById('editDescription').value = product.description;

    document.getElementById('editModal').classList.add('show');
}

function closeEditModal() {
    document.getElementById('editModal').classList.remove('show');
}

function openStockModal(id) {
    document.getElementById('stockProductId').value = id;
    document.getElementById('stockQuantity').value = '';
    document.getElementById('stockUpdateModal').classList.add('show');
}

function closeStockModal() {
    document.getElementById('stockUpdateModal').classList.remove('show');
}


window.addEventListener('click', (event) => {
    const editModal = document.getElementById('editModal');
    const stockModal = document.getElementById('stockUpdateModal');
    
    if (event.target === editModal) {
        editModal.classList.remove('show');
    }
    if (event.target === stockModal) {
        stockModal.classList.remove('show');
    }
});


async function deleteProductConfirm(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        try {
            await deleteProduct(id);
            alert('✅ Product deleted successfully!');
            refreshDashboard();
            refreshInventory();
            refreshLowStock();
        } catch (error) {
            alert(' Error deleting product: ' + error);
        }
    }
}


async function clearAllData() {
    if (confirm(' Are you sure you want to delete ALL products? This action cannot be undone!')) {
        if (confirm('This is irreversible. Click OK to confirm.')) {
            try {
                await clearAllProducts();
                alert('✅ All data cleared!');
                refreshDashboard();
                refreshInventory();
                refreshLowStock();
                refreshReports();
            } catch (error) {
                alert(' Error clearing data: ' + error);
            }
        }
    }
}


async function exportData() {
    const products = await getAllProducts();
    
    let csv = 'Product Name,Category,Current Stock,Minimum Level,Unit Price,Stock Value,Status,Supplier,Date Added\n';
    
    products.forEach(p => {
        const stockValue = (p.currentStock * p.unitPrice).toFixed(2);
        const status = getProductStatus(p);
        const statusText = status === 'out-of-stock' ? 'Out of Stock' : 
                          status === 'low-stock' ? 'Low Stock' : 'In Stock';
        
        csv += `"${p.name}","${p.category}",${p.currentStock},${p.minimumLevel},${p.unitPrice},₱${stockValue},"${statusText}","${p.supplier}","${p.dateAdded}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `coffee-shop-inventory-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}




// Refresh Orders Section
async function refreshOrders() {
    await updateProductSelect();
    await displayOrderHistory();
}

// Update Product Select Dropdown
async function updateProductSelect() {
    const products = await getAllProducts();
    const select = document.getElementById('orderProductSelect');
    select.innerHTML = '<option value="">-- Select a product --</option>';
    
    products.forEach(p => {
        if (p.currentStock > 0) {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = `${p.name} (${p.currentStock} in stock) - ₱${p.unitPrice.toFixed(2)}`;
            select.appendChild(option);
        }
    });
}


async function addItemToOrder() {
    const productId = parseInt(document.getElementById('orderProductSelect').value);
    const quantity = parseInt(document.getElementById('orderQuantity').value);
    
    if (!productId || !quantity || quantity <= 0) {
        alert('Please select a product and enter valid quantity');
        return;
    }

    const product = await getProduct(productId);
    
    if (product.currentStock < quantity) {
        alert(`Not enough stock. Available: ${product.currentStock}`);
        return;
    }

    
    const existingItem = currentOrderItems.find(item => item.id === productId);
    if (existingItem) {
        if (existingItem.quantity + quantity > product.currentStock) {
            alert(`Not enough stock for total quantity requested`);
            return;
        }
        existingItem.quantity += quantity;
    } else {
        currentOrderItems.push({
            id: productId,
            name: product.name,
            price: product.unitPrice,
            quantity: quantity,
            notes: document.getElementById('orderNotes').value
        });
    }

    displayOrderItems();
    document.getElementById('orderProductSelect').value = '';
    document.getElementById('orderQuantity').value = '1';
    document.getElementById('orderNotes').value = '';
}


function displayOrderItems() {
    const tbody = document.getElementById('orderItemsTableBody');
    
    if (currentOrderItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="no-data">No items added yet</td></tr>';
        document.getElementById('completeOrderBtn').disabled = true;
        updateOrderSummary();
        return;
    }

    tbody.innerHTML = currentOrderItems.map((item, index) => {
        const subtotal = item.price * item.quantity;
        return `
            <tr>
                <td>${item.name}</td>
                <td>₱${item.price.toFixed(2)}</td>
                <td>${item.quantity}</td>
                <td>₱${subtotal.toFixed(2)}</td>
                <td>
                    <button class="btn btn-small btn-delete" onclick="removeOrderItem(${index})">Remove</button>
                </td>
            </tr>
        `;
    }).join('');

    document.getElementById('completeOrderBtn').disabled = false;
    updateOrderSummary();
}


function removeOrderItem(index) {
    currentOrderItems.splice(index, 1);
    displayOrderItems();
}


function updateOrderSummary() {
    const subtotal = currentOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const tax = subtotal * 0.10;
    const total = subtotal + tax;

    document.getElementById('orderSubtotal').textContent = '₱' + subtotal.toFixed(2);
    document.getElementById('orderTax').textContent = '₱' + tax.toFixed(2);
    document.getElementById('orderTotal').textContent = '₱' + total.toFixed(2);
}


async function completeOrder() {
    const customerName = document.getElementById('orderCustomerName').value.trim();
    
    if (!customerName) {
        alert('Please enter customer name');
        return;
    }

    if (currentOrderItems.length === 0) {
        alert('Please add items to order');
        return;
    }

    try {
        const subtotal = currentOrderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const tax = subtotal * 0.10;
        const total = subtotal + tax;

        const order = {
            customer: customerName,
            items: currentOrderItems,
            subtotal: subtotal,
            tax: tax,
            total: total,
            date: new Date().toLocaleString(),
            status: 'completed'
        };

        await saveOrder(order);

        
        for (const item of currentOrderItems) {
            const product = await getProduct(item.id);
            product.currentStock -= item.quantity;
            await saveProduct(product);
        }

        alert(' Order completed successfully!');
        clearOrderForm();
        refreshDashboard();
        refreshInventory();
        displayOrderHistory();
    } catch (error) {
        alert(' Error completing order: ' + error);
    }
}


function clearOrderForm() {
    currentOrderItems = [];
    document.getElementById('orderCustomerName').value = '';
    document.getElementById('orderProductSelect').value = '';
    document.getElementById('orderQuantity').value = '1';
    document.getElementById('orderNotes').value = '';
    displayOrderItems();
}


async function displayOrderHistory() {
    const orders = await getAllOrders();
    const tbody = document.getElementById('orderHistoryTableBody');

    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="no-data">No orders yet</td></tr>';
        return;
    }

    tbody.innerHTML = orders.reverse().map(order => {
        const itemCount = order.items.length;
        return `
            <tr>
                <td>#${order.id}</td>
                <td>${order.customer}</td>
                <td>${order.date}</td>
                <td>${itemCount} items</td>
                <td>₱${order.total.toFixed(2)}</td>
                <td><span class="status-badge status-in-stock">${order.status}</span></td>
                <td>
                    <button class="btn btn-small btn-edit" onclick="viewOrderDetails(${order.id})">View</button>
                    <button class="btn btn-small btn-delete" onclick="deleteOrderConfirm(${order.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}


async function viewOrderDetails(orderId) {
    const order = await getOrder(orderId);
    let itemsList = order.items.map(item => 
        `${item.name} x${item.quantity} = ₱${(item.price * item.quantity).toFixed(2)}`
    ).join('\n');
    
    alert(`Order #${orderId}\nCustomer: ${order.customer}\nDate: ${order.date}\n\nItems:\n${itemsList}\n\nSubtotal: ₱${order.subtotal.toFixed(2)}\nTax: ₱${order.tax.toFixed(2)}\nTotal: ₱${order.total.toFixed(2)}`);
}


async function deleteOrderConfirm(orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        try {
            await deleteOrder(orderId);
            alert(' Order deleted!');
            displayOrderHistory();
        } catch (error) {
            alert(' Error deleting order: ' + error);
        }
    }
}

async function initializeApp() {
    try {
        await initDB();
        console.log(' Database initialized successfully');
        
        
        const products = await getAllProducts();
        if (products.length === 0) {
            const sampleProducts = [
                {
                    name: 'Espresso Beans',
                    category: 'Coffee',
                    unitPrice: 150.00,
                    currentStock: 50,
                    minimumLevel: 20,
                    supplier: 'Premium Coffee Co.',
                    description: 'High-quality arabica espresso beans',
                    dateAdded: new Date().toLocaleString()
                },
                {
                    name: 'Cappuccino Cup',
                    category: 'Supplies',
                    unitPrice: 100.00,
                    currentStock: 100,
                    minimumLevel: 50,
                    supplier: 'Cup Supplies Inc.',
                    description: 'Standard 12oz ceramic cup',
                    dateAdded: new Date().toLocaleString()
                },
                {
                    name: 'Whole Milk',
                    category: 'Beverages',
                    unitPrice: 130.00,
                    currentStock: 20,
                    minimumLevel: 30,
                    supplier: 'Local Dairy',
                    description: 'Fresh whole milk',
                    dateAdded: new Date().toLocaleString()
                },
                {
                    name: 'Croissants',
                    category: 'Food',
                    unitPrice: 40.00,
                    currentStock: 0,
                    minimumLevel: 15,
                    supplier: 'Bakery Fresh',
                    description: 'Freshly baked croissants',
                    dateAdded: new Date().toLocaleString()
                }
            ];

            for (const product of sampleProducts) {
                await saveProduct(product);
            }
            console.log(' Sample products added');
        }

        
        refreshDashboard();
    } catch (error) {
        console.error(' Error initializing app:', error);
        alert('Error initializing the application');
    }
}


document.addEventListener('DOMContentLoaded', initializeApp);
