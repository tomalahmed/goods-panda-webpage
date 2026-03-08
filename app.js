const menuToggle = document.querySelector('.menu-toggle');
const headerNav = document.querySelector('.header-nav');
const categoryButtons = document.querySelectorAll('.category-card[data-filter]');
const filterStatus = document.querySelector('.filter-status');
const sectionsByCategory = {
	shoes: document.querySelector('.shoes[data-category="shoes"]'),
	backpack: document.querySelector('.backpack[data-category="backpack"]')
};
const buyButtons = document.querySelectorAll('.buy-btn, .hero-btn');
const cartCountElement = document.querySelector('.cart-count');
const newsletterForm = document.querySelector('.newsletter-form');
const newsletterInput = newsletterForm ? newsletterForm.querySelector('input[type="email"]') : null;
const newsletterMessage = document.querySelector('.newsletter-message');
const toast = document.querySelector('.toast');
const CART_STORAGE_KEY = 'goods-panda-cart';

let cartCount = 0;
let activeFilter = null;
let toastTimeout = null;

function normalizePrice(priceText) {
	return Number(priceText.replace(/[^0-9.]/g, '')) || 0;
}

function slugify(value) {
	return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

function getStoredCart() {
	try {
		const raw = localStorage.getItem(CART_STORAGE_KEY);
		if (!raw) {
			return [];
		}

		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) {
			return [];
		}

		return parsed;
	} catch (_error) {
		return [];
	}
}

function saveCart(items) {
	localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

function addToCart(product) {
	const items = getStoredCart();
	const existing = items.find((item) => item.id === product.id);

	if (existing) {
		existing.quantity += 1;
	} else {
		items.push({ ...product, quantity: 1 });
	}

	saveCart(items);
}

function getProductFromButton(button) {
	const card = button.closest('.product-card');

	if (card) {
		const nameElement = card.querySelector('.product-title');
		const priceElement = card.querySelector('.product-price');
		const imageElement = card.querySelector('img');
		const name = nameElement ? nameElement.textContent.trim() : 'Product';
		const price = normalizePrice(priceElement ? priceElement.textContent : '0');
		const image = imageElement ? imageElement.getAttribute('src') : '';

		return {
			id: slugify(name),
			name,
			price,
			image
		};
	}

	const heroTitle = document.querySelector('.hero-title');
	const heroPrice = document.querySelector('.hero-price');
	const heroImage = document.querySelector('.hero-image img');
	const name = heroTitle ? heroTitle.textContent.trim() : 'Mi LED TV 4A Pro 32';

	return {
		id: slugify(name),
		name,
		price: normalizePrice(heroPrice ? heroPrice.textContent : '0'),
		image: heroImage ? heroImage.getAttribute('src') : ''
	};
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
	}, 1800);
}

function updateCartCount() {
	const items = getStoredCart();
	cartCount = items.reduce((total, item) => total + (item.quantity || 0), 0);

	if (cartCountElement) {
		cartCountElement.textContent = String(cartCount);
	}
}

function setFilter(nextFilter) {
	activeFilter = nextFilter;

	categoryButtons.forEach((button) => {
		const isActive = button.dataset.filter === activeFilter;
		button.classList.toggle('is-active', isActive);
		button.setAttribute('aria-pressed', String(isActive));
	});

	const showAll = !activeFilter || activeFilter === 'watch';
	Object.entries(sectionsByCategory).forEach(([category, section]) => {
		if (!section) {
			return;
		}

		if (showAll) {
			section.classList.remove('section-hidden');
			return;
		}

		section.classList.toggle('section-hidden', category !== activeFilter);
	});

	if (!filterStatus) {
		return;
	}

	if (showAll) {
		filterStatus.textContent = 'Showing all products';
	} else {
		filterStatus.textContent = `Showing ${activeFilter} only`;
	}
}

if (menuToggle && headerNav) {
	menuToggle.addEventListener('click', () => {
		headerNav.classList.toggle('is-open');
	});

	document.addEventListener('click', (event) => {
		const target = event.target;
		if (!(target instanceof Node)) {
			return;
		}

		const clickedInsideMenu = headerNav.contains(target) || menuToggle.contains(target);
		if (!clickedInsideMenu) {
			headerNav.classList.remove('is-open');
		}
	});

	headerNav.querySelectorAll('a').forEach((link) => {
		link.addEventListener('click', () => {
			headerNav.classList.remove('is-open');
		});
	});
}

categoryButtons.forEach((button) => {
	button.addEventListener('click', () => {
		const selectedFilter = button.dataset.filter || null;
		const nextFilter = selectedFilter === activeFilter ? null : selectedFilter;
		setFilter(nextFilter);
	});
});

buyButtons.forEach((button) => {
	button.addEventListener('click', () => {
		const product = getProductFromButton(button);
		addToCart(product);
		updateCartCount();
		showToast(`${product.name} added to cart`);
	});
});

if (newsletterForm && newsletterInput && newsletterMessage) {
	newsletterForm.addEventListener('submit', (event) => {
		event.preventDefault();
		const email = newsletterInput.value.trim();

		newsletterMessage.textContent = `Thanks! We'll send updates to ${email}.`;
		newsletterForm.reset();
		showToast('Subscription successful');
	});
}

setFilter(null);
updateCartCount();
