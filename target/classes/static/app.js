
const API = '/api';
const $ = (id) => document.getElementById(id);

let products = [];
let toastTimer;

function showToast(message) {
  const toast = $('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(
    () => toast.classList.remove('show'),
    2800
  );
}

function getCookie(name) {
  const prefix = name + '=';
  const part = document.cookie
    .split('; ')
    .find(row => row.startsWith(prefix));

  return part
    ? decodeURIComponent(part.substring(prefix.length))
    : '';
}

// Common API request function
async function request(url, options = {}) {
  const method = (options.method || 'GET').toUpperCase();

  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };

  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    const token = getCookie('XSRF-TOKEN');

    if (token) {
      headers['X-XSRF-TOKEN'] = token;
    }
  }

  const response = await fetch(API + url, {
    ...options,
    method,
    credentials: 'same-origin',
    headers
  });

  if (!response.ok) {
    let message = 'Something went wrong.';

    try {
      const data = await response.json();
      message = data.message || data.error || message;
    } catch (_) {
      message = (await response.text()) || message;
    }

    if (response.status === 401 || response.status === 403) {
      message = 'Please log in as an admin to manage inventory.';
    }

    throw new Error(message);
  }

  if (response.status === 204) return null;

  return response.json();
}

const money = value =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR'
  }).format(value || 0);

// Dashboard
async function loadAll() {
  try {
    await Promise.all([
      loadDashboard(),
      loadProducts(),
      loadMovements()
    ]);
  } catch (error) {
    showToast(
      error.message + ' Check that Spring Boot and MySQL are running.'
    );
  }
}

async function loadDashboard() {
  const data = await request('/dashboard');

  $('totalProducts').textContent = data.totalProducts;
  $('totalUnits').textContent = data.totalUnits;
  $('lowStock').textContent = data.lowStockProducts;
  $('stockValue').textContent = money(data.stockValue);
}

// Products
async function loadProducts() {
  products = await request('/products');

  renderProducts();

  const select = $('stockProduct');

  select.innerHTML = products.length
    ? products.map(p =>
        `<option value="${p.id}">
          ${escapeHtml(p.name)} (${p.quantity} available)
        </option>`
      ).join('')
    : '<option value="">Add a product first</option>';
}

function renderProducts() {
  const query = $('search').value.trim().toLowerCase();

  const filtered = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.sku.toLowerCase().includes(query)
  );

  $('productCount').textContent =
    `${filtered.length} product${filtered.length === 1 ? '' : 's'}`;

  $('productRows').innerHTML = filtered.length
    ? filtered.map(p => {
        const low = p.quantity <= p.reorderLevel;

        return `
          <tr>
            <td>${escapeHtml(p.name)}</td>
            <td class="sku">${escapeHtml(p.sku)}</td>
            <td>${escapeHtml(p.category)}</td>
            <td>${money(p.price)}</td>
            <td><b>${p.quantity}</b></td>
            <td>
              <span class="status ${low ? 'low' : 'ok'}">
                ${low ? 'Low stock' : 'In stock'}
              </span>
            </td>
            <td>
              <button class="action" data-edit="${p.id}">Edit</button>
              <button class="action delete" data-delete="${p.id}">
                Delete
              </button>
            </td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="7" class="empty">No products found. Add your first product.</td></tr>';

  $('productRows').querySelectorAll('[data-edit]').forEach(button => {
    button.addEventListener('click', () =>
      openEdit(Number(button.dataset.edit))
    );
  });

  $('productRows').querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', () =>
      deleteProduct(Number(button.dataset.delete))
    );
  });
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[ch]));
}

function openAdd() {
  $('productForm').reset();
  $('productId').value = '';
  $('reorderLevel').value = 5;
  $('dialogTitle').textContent = 'Add product';
  $('productDialog').showModal();
}

function openEdit(id) {
  const p = products.find(item => item.id === id);

  if (!p) return;

  $('productId').value = p.id;
  $('name').value = p.name;
  $('sku').value = p.sku;
  $('category').value = p.category;
  $('price').value = p.price;
  $('quantity').value = p.quantity;
  $('reorderLevel').value = p.reorderLevel;

  $('dialogTitle').textContent = 'Edit product';
  $('productDialog').showModal();
}

async function deleteProduct(id) {
  const product = products.find(p => p.id === id);

  if (
    !product ||
    !confirm(`Delete ${product.name}? Its movement history may also be affected.`)
  ) {
    return;
  }

  try {
    await request(`/products/${id}`, {
      method: 'DELETE'
    });

    showToast('Product deleted.');
    await loadAll();

  } catch (error) {
    showToast(error.message);
  }
}

// Add product button
$('addButton').addEventListener('click', openAdd);

$('closeDialog').addEventListener('click', () =>
  $('productDialog').close()
);

$('cancelDialog').addEventListener('click', () =>
  $('productDialog').close()
);

$('search').addEventListener('input', renderProducts);

// Add and update product
$('productForm').addEventListener('submit', async event => {
  event.preventDefault();

  const id = $('productId').value;

  const body = {
    name: $('name').value.trim(),
    sku: $('sku').value.trim(),
    category: $('category').value.trim(),
    price: Number($('price').value),
    quantity: Number($('quantity').value),
    reorderLevel: Number($('reorderLevel').value)
  };

  try {
    await request(
      id ? `/products/${id}` : '/products',
      {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(body)
      }
    );

    $('productDialog').close();

    showToast(id ? 'Product updated.' : 'Product added.');

    await loadAll();

  } catch (error) {
    showToast(error.message);
  }
});

// Stock movement
$('stockForm').addEventListener('submit', async event => {
  event.preventDefault();

  const productId = Number($('stockProduct').value);

  if (!productId) {
    return showToast('Please add a product first.');
  }

  const type = $('movementType').value;

  const body = {
    productId,
    quantity: Number($('stockQuantity').value),
    note: $('stockNote').value.trim()
  };

  try {
    await request(`/stock/${type}`, {
      method: 'POST',
      body: JSON.stringify(body)
    });

    $('stockQuantity').value = 1;
    $('stockNote').value = '';

    showToast(
      type === 'in'
        ? 'Stock added successfully.'
        : 'Stock reduced successfully.'
    );

    await loadAll();

  } catch (error) {
    showToast(error.message);
  }
});

// Stock movement history
async function loadMovements() {
  const movements = await request('/stock/movements');

  $('movementList').innerHTML = movements.length
    ? movements.map(m => `
        <div class="movement">
          <span>
            <b>${escapeHtml(m.product.name)}</b>
            · ${escapeHtml(m.note || 'No note')}
            · ${new Date(m.createdAt).toLocaleString()}
          </span>

          <span class="${m.type === 'IN' ? 'in-label' : 'out-label'}">
            ${m.type === 'IN' ? '+' : '−'}${m.quantity} ${m.type}
          </span>
        </div>
      `).join('')
    : '<p class="empty">No movements recorded yet.</p>';
}

// Logout - register only once
const logoutButton = $('logoutButton');

if (logoutButton) {
  logoutButton.addEventListener('click', async () => {
    try {
      const token = getCookie('XSRF-TOKEN');

      const headers = {};

      if (token) {
        headers['X-XSRF-TOKEN'] = token;
      }

      const response = await fetch('/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers
      });

      if (response.ok || response.redirected) {
        window.location.replace('/login?logout');
      } else {
        showToast('Unable to log out. Please refresh and try again.');
      }

    } catch (error) {
      showToast('Logout failed. Please try again.');
      console.error('Logout error:', error);
    }
  });
}

// Load application data once
loadAll();
