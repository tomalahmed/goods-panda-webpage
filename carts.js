const CART_STORAGE_KEY = 'goods-panda-cart';
const SHIPPING_FEE = 20;

const cartItemsContainer = document.querySelector('.cart-items');
const emptyState = document.querySelector('.empty-state');
const cartCountPill = document.querySelector('.cart-count-pill');
const summaryItems = document.querySelector('.summary-items');
const summarySubtotal = document.querySelector('.summary-subtotal');
const summaryShipping = document.querySelector('.summary-shipping');
const summaryTotal = document.querySelector('.summary-total');
const checkoutButton = document.querySelector('.checkout-btn');
const clearButton = document.querySelector('.clear-btn');
const checkoutMessage = document.querySelector('.checkout-message');
const toast = document.querySelector('.toast');

let toastTimeout = null;

function currency(value) {
    return `$${value.toFixed(2).replace(/\.00$/, '')}`;
}

function getCart() {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];

        if (!Array.isArray(parsed)) {
            return [];
        }

        return parsed.filter((item) => item && item.id && item.name);
    } catch (_error) {
        return [];
    }
}

function saveCart(items) {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

function showToast(message) {
    if (!toast) {
        return;
    }

    toast.textContent = message;
    toast.classList.add('show');

    if (toastTimeout) {
        clearTimeout(toastTimeout);
    }

    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 1600);
}

function getTotals(items) {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = itemCount > 0 ? SHIPPING_FEE : 0;

    return {
        itemCount,
        subtotal,
        shipping,
        total: subtotal + shipping
    };
}

function render() {
    if (!cartItemsContainer || !emptyState) {
        return;
    }

    const items = getCart();
    const { itemCount, subtotal, shipping, total } = getTotals(items);

    cartItemsContainer.innerHTML = '';

    if (items.length === 0) {
        emptyState.hidden = false;
    } else {
        emptyState.hidden = true;

        items.forEach((item) => {
            const li = document.createElement('li');
            li.className = 'cart-item';
            li.innerHTML = `
                <img src="${item.image || ''}" alt="${item.name}">
                <div>
                    <h3 class="item-name">${item.name}</h3>
                    <p class="item-price">${currency(item.price)}</p>
                    <div class="item-controls">
                        <button class="qty-btn" data-action="decrease" data-id="${item.id}" type="button" aria-label="Decrease quantity">-</button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" data-action="increase" data-id="${item.id}" type="button" aria-label="Increase quantity">+</button>
                    </div>
                    <button class="remove-btn" data-action="remove" data-id="${item.id}" type="button">Remove</button>
                </div>
                <p class="item-total">${currency(item.price * item.quantity)}</p>
            `;
            cartItemsContainer.appendChild(li);
        });
    }

    if (cartCountPill) {
        cartCountPill.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
    }

    if (summaryItems) {
        summaryItems.textContent = String(itemCount);
    }

    if (summarySubtotal) {
        summarySubtotal.textContent = currency(subtotal);
    }

    if (summaryShipping) {
        summaryShipping.textContent = currency(shipping);
    }

    if (summaryTotal) {
        summaryTotal.textContent = currency(total);
    }
}

function updateQuantity(id, delta) {
    const items = getCart();
    const target = items.find((item) => item.id === id);

    if (!target) {
        return;
    }

    target.quantity += delta;

    const nextItems = items.filter((item) => item.quantity > 0);
    saveCart(nextItems);
    render();
}

function removeItem(id) {
    const items = getCart().filter((item) => item.id !== id);
    saveCart(items);
    render();
    showToast('Item removed');
}

if (cartItemsContainer) {
    cartItemsContainer.addEventListener('click', (event) => {
        const target = event.target;

        if (!(target instanceof HTMLButtonElement)) {
            return;
        }

        const id = target.dataset.id;
        const action = target.dataset.action;

        if (!id || !action) {
            return;
        }

        if (action === 'increase') {
            updateQuantity(id, 1);
            return;
        }

        if (action === 'decrease') {
            updateQuantity(id, -1);
            return;
        }

        if (action === 'remove') {
            removeItem(id);
        }
    });
}

if (clearButton) {
    clearButton.addEventListener('click', () => {
        saveCart([]);
        checkoutMessage.textContent = '';
        render();
        showToast('Cart cleared');
    });
}

if (checkoutButton) {
    checkoutButton.addEventListener('click', () => {
        const items = getCart();

        if (items.length === 0) {
            checkoutMessage.textContent = 'Your cart is empty.';
            return;
        }

        const orderNumber = Math.floor(100000 + Math.random() * 900000);
        checkoutMessage.textContent = `Order #${orderNumber} placed successfully.`;
        saveCart([]);
        render();
        showToast('Checkout complete');
    });
}

render();
