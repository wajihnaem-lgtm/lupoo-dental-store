const searchInput = document.querySelector('#search-input');
const filterButtons = document.querySelectorAll('.filter-btn');
const productCards = document.querySelectorAll('.products-grid .product-card');
const emptyState = document.querySelector('#empty-state');
let activeFilter = 'all';

function updateVisibility() {
  const term = searchInput.value.trim().toLowerCase();
  let visible = 0;
  productCards.forEach((card) => {
    const name = (card.dataset.name || '').toLowerCase();
    const category = card.dataset.category || '';
    const show = (activeFilter === 'all' || category === activeFilter) && name.includes(term);
    card.classList.toggle('is-hidden', !show);
    if (show) visible += 1;
  });
  emptyState.classList.toggle('is-visible', visible === 0);
}
searchInput.addEventListener('input', updateVisibility);
filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    filterButtons.forEach((b) => b.classList.remove('is-active'));
    button.classList.add('is-active');
    activeFilter = button.dataset.filter;
    updateVisibility();
  });
});

let cart = [];
const cartBtn = document.querySelector('#cart-btn');
const cartCount = document.querySelector('#cart-count');
const cartDrawer = document.querySelector('#cart-drawer');
const cartOverlay = document.querySelector('#cart-overlay');
const cartClose = document.querySelector('#cart-close');
const cartItems = document.querySelector('#cart-items');
const cartEmpty = document.querySelector('#cart-empty');
const cartTotal = document.querySelector('#cart-total');
const checkoutBtn = document.querySelector('#checkout-btn');
const checkoutMessage = document.querySelector('#checkout-message');
const money = (n) => n.toLocaleString('en-US') + ' جنيه';

function renderCart() {
  cartCount.textContent = cart.reduce((s, i) => s + i.qty, 0);
  cartTotal.textContent = money(cart.reduce((s, i) => s + i.price * i.qty, 0));
  cartEmpty.classList.toggle('is-visible', cart.length === 0);
  cartItems.innerHTML = cart.map((item) => `
    <div class="cart-item">
      <div><p class="cart-item__name">${item.name}</p>
      <p class="cart-item__price">${money(item.price)} للقطعة</p></div>
      <div class="cart-item__qty">
        <button data-name="${item.name}" data-delta="-1" aria-label="تقليل الكمية">-</button>
        <span>${item.qty}</span>
        <button data-name="${item.name}" data-delta="1" aria-label="زيادة الكمية">+</button>
      </div>
    </div>`).join('');
  cartItems.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => changeQty(button.dataset.name, Number(button.dataset.delta)));
  });
}
function changeQty(name, delta) {
  const item = cart.find((i) => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter((i) => i.name !== name);
  renderCart();
}
function openCart() {
  cartDrawer.classList.add('is-open');
  cartOverlay.classList.add('is-open');
  cartDrawer.setAttribute('aria-hidden', 'false');
  cartClose.focus();
}
function closeCart() {
  cartDrawer.classList.remove('is-open');
  cartOverlay.classList.remove('is-open');
  cartDrawer.setAttribute('aria-hidden', 'true');
  cartBtn.focus();
}
document.querySelectorAll('.add-to-cart-btn').forEach((button) => {
  button.addEventListener('click', () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    const existing = cart.find((i) => i.name === name);
    if (existing) existing.qty += 1; else cart.push({ name, price, qty: 1 });
    checkoutMessage.textContent = '';
    renderCart();
    openCart();
  });
});
cartBtn.addEventListener('click', openCart);
cartClose.addEventListener('click', closeCart);
cartOverlay.addEventListener('click', closeCart);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && cartDrawer.classList.contains('is-open')) closeCart();
});
checkoutBtn.addEventListener('click', () => {
  const name = document.querySelector('#customer-name').value.trim();
  const phone = document.querySelector('#customer-phone').value.trim();
  if (cart.length === 0) { checkoutMessage.textContent = 'السلة فاضية.'; return; }
  if (!name || !/^[+0-9][0-9\s-]{7,}$/.test(phone)) {
    checkoutMessage.textContent = 'اكتب الاسم ورقم تليفون صحيح لإتمام الطلب.';
    return;
  }
  checkoutMessage.textContent = `تم استلام طلبك يا ${name}، هنتواصل معاك قريب على ${phone}.`;
  cart = [];
  renderCart();
});
renderCart();
