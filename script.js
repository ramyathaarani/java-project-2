const form = document.getElementById('productForm');
const nameInput = document.getElementById('productName');
const priceInput = document.getElementById('productPrice');
const quantityInput = document.getElementById('productQuantity');
const unitInput = document.getElementById('productUnit');
const tableBody = document.getElementById('productTable');
const bestBuyBox = document.getElementById('bestBuy');
const message = document.getElementById('formMessage');
const clearButton = document.getElementById('clearButton');

let products = [];
let nextId = 1;

// Convert quantities to a common base unit so kg/g and L/ml can be compared.
const unitInfo = {
  kg: { type: 'weight', factor: 1000, base: 'g' },
  g: { type: 'weight', factor: 1, base: 'g' },
  L: { type: 'volume', factor: 1000, base: 'ml' },
  ml: { type: 'volume', factor: 1, base: 'ml' },
  piece: { type: 'count', factor: 1, base: 'piece' }
};

function getUnitPrice(product) {
  const info = unitInfo[product.unit];
  const baseQuantity = product.quantity * info.factor;
  return product.price / baseQuantity;
}

function formatRupees(value) {
  return '₹' + value.toFixed(2);
}

form.addEventListener('submit', function (event) {
  event.preventDefault();

  const name = nameInput.value.trim();
  const price = Number(priceInput.value);
  const quantity = Number(quantityInput.value);
  const unit = unitInput.value;

  if (!name || !Number.isFinite(price) || !Number.isFinite(quantity) || price <= 0 || quantity <= 0) {
    message.textContent = 'Please enter a product name, a price and a quantity greater than zero.';
    return;
  }

  products.push({ id: nextId++, name, price, quantity, unit });
  message.textContent = '';
  form.reset();
  nameInput.focus();
  renderProducts();
});

function getBestProduct() {
  if (products.length < 2) return null;

  // Products are compared only when their measurement type matches.
  const groups = {};
  products.forEach(product => {
    const type = unitInfo[product.unit].type;
    if (!groups[type]) groups[type] = [];
    groups[type].push(product);
  });

  // Show a winner only if at least one category has two products.
  const comparableGroups = Object.values(groups).filter(group => group.length >= 2);
  if (comparableGroups.length === 0) return null;

  const candidates = comparableGroups.flat();
  return candidates.reduce((best, current) =>
    getUnitPrice(current) < getUnitPrice(best) ? current : best
  );
}

function renderProducts() {
  tableBody.innerHTML = '';

  if (products.length === 0) {
    tableBody.innerHTML = '<tr class="empty-row"><td colspan="6">Your products will appear here.</td></tr>';
    bestBuyBox.className = 'best-buy empty-state';
    bestBuyBox.innerHTML = '<div class="trophy">★</div><div><span class="best-label">BEST BUY</span><h3>No products added yet</h3><p>Add at least two products with matching units to compare.</p></div>';
    return;
  }

  const best = getBestProduct();

  if (best) {
    const base = unitInfo[best.unit].base;
    bestBuyBox.className = 'best-buy';
    bestBuyBox.innerHTML = `<div class="trophy">★</div><div><span class="best-label">BEST BUY · LOWEST UNIT PRICE</span><h3>${escapeHTML(best.name)}</h3><p>${formatRupees(getUnitPrice(best))} per ${base}</p></div>`;
  } else {
    bestBuyBox.className = 'best-buy empty-state';
    bestBuyBox.innerHTML = '<div class="trophy">↔</div><div><span class="best-label">COMPARISON NEEDED</span><h3>Add another matching product</h3><p>At least two products of the same type are needed for a fair comparison.</p></div>';
  }

  products.forEach(product => {
    const isBest = best && product.id === best.id;
    const info = unitInfo[product.unit];
    const row = document.createElement('tr');
    if (isBest) row.className = 'best-row';

    row.innerHTML = `
      <td>${escapeHTML(product.name)}</td>
      <td>${formatRupees(product.price)}</td>
      <td>${product.quantity} ${product.unit}</td>
      <td class="unit-price">${formatRupees(getUnitPrice(product))} / ${info.base}</td>
      <td><span class="status ${isBest ? 'best' : ''}">${isBest ? 'Best buy' : 'Compared'}</span></td>
      <td><button class="delete-button" type="button" aria-label="Delete ${escapeHTML(product.name)}" title="Delete">×</button></td>
    `;

    row.querySelector('.delete-button').addEventListener('click', () => {
      products = products.filter(item => item.id !== product.id);
      renderProducts();
    });
    tableBody.appendChild(row);
  });
}

function escapeHTML(value) {
  return value.replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[char]);
}

clearButton.addEventListener('click', () => {
  products = [];
  message.textContent = '';
  renderProducts();
});

renderProducts();
