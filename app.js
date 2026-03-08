// ─── Mobile Menu Toggle ───────────────────────────────────────────────────────
const menuToggle = document.getElementById('menu-toggle');
const nav = document.getElementById('nav');

menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('nav-open');
    menuToggle.setAttribute('aria-expanded', isOpen);
});

// Close the nav when a nav link is clicked (mobile only)
nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
        if (window.innerWidth <= 640) {
            nav.classList.remove('nav-open');
            menuToggle.setAttribute('aria-expanded', 'false');
        }
    });
});

// ─── Toast Notification ───────────────────────────────────────────────────────
const toast = document.getElementById('toast');

const showToast = (() => {
    let timer;
    return function showToast(message, type = '') {
        clearTimeout(timer);
        toast.textContent = message;
        toast.className = 'toast' + (type ? ' toast-' + type : '');
        // Trigger reflow so animation restarts if toast is already visible
        void toast.offsetWidth;
        toast.classList.add('toast-show');
        timer = setTimeout(() => {
            toast.classList.remove('toast-show');
        }, 3000);
    };
})();

// ─── "Buy Now" Buttons ────────────────────────────────────────────────────────
document.querySelectorAll('.btn-dark').forEach(btn => {
    btn.addEventListener('click', () => {
        const card = btn.closest('.product-card');
        const productName = card?.querySelector('.product-title')?.textContent || 'Item';
        showToast(`"${productName}" added to cart!`, 'success');
    });
});

// ─── Newsletter Form ──────────────────────────────────────────────────────────
const newsletterForm = document.querySelector('.newsletter-form');

newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const emailInput = newsletterForm.querySelector('input[type="email"]');
    const email = emailInput.value.trim();

    if (email) {
        showToast('Thank you for subscribing! 🎉', 'success');
        emailInput.value = '';
    }
});
