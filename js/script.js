/* ======================
   ESTADO GLOBAL
====================== */

let cart = [];
let current = {};

let selected = {
  temp: "",
  milk: "",
  size: "",
  flavor: ""
};

/* ======================
   ACCORDION
====================== */

document.querySelectorAll('.accordion-header').forEach(header => {
  header.addEventListener('click', () => {
    header.parentElement.classList.toggle('open');
  });
});

/* ======================
   MOSTRAR DIRECCIÓN SEGÚN ENTREGA
====================== */

document.getElementById('delivery').addEventListener('change', function () {
  const addressInput = document.getElementById('address');

  if (this.value === 'Envío a domicilio') {
    addressInput.style.display = 'block';
  } else {
    addressInput.style.display = 'none';
    addressInput.value = '';
  }
});

/* ======================
   CARRITO
====================== */

function toggleCart() {
  const modal = document.getElementById('cart-modal');
  modal.style.display = modal.style.display === 'flex' ? 'none' : 'flex';
  renderCart();
}

function renderCart() {
  const box = document.getElementById('cart-items');
  box.innerHTML = '';

  let total = 0;
  let count = 0;

  cart.forEach((item, index) => {
    total += item.price * item.qty;
    count += item.qty;

    box.innerHTML += `
      <div class="cart-item">
        <div>
          ${item.name}<br>
          $${item.price * item.qty}
        </div>
        <div class="qty-controls">
          <button class="minus" onclick="changeQty(${index}, -1)">−</button>
          <span>${item.qty}</span>
          <button class="plus" onclick="changeQty(${index}, 1)">+</button>
          <button class="delete" onclick="removeItem(${index})">🗑️</button>
        </div>
      </div>
    `;
  });

  document.getElementById('cart-total').textContent = total;
  document.getElementById('cart-count').textContent = count;
}

function changeQty(index, amount) {
  cart[index].qty += amount;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  renderCart();
}

/* ======================
   BEBIDAS
====================== */

function openDrink(
  name,
  price,
  hasTemp = true,
  hasMilk = true,
  hasSize = true,
  hasFlavor = false,
  tempOptions = ['Caliente', 'Frío', 'Frappe'],
  flavorOptions = []
) {
  current = {
    name,
    price,
    hasTemp,
    hasMilk,
    hasSize,
    hasFlavor,
    tempOptions,
    flavorOptions
  };

  selected = { temp: "", milk: "", size: "", flavor: "" };

  document.getElementById('drink-title').textContent = name;
  document.getElementById('drink-modal').style.display = 'flex';

  toggleGroup('temp-options', hasTemp);
  toggleGroup('milk-options', hasMilk);
  toggleGroup('size-options', hasSize);
  toggleGroup('flavor-options', hasFlavor);

  if (hasTemp) renderOptions('temp-options', tempOptions, 'temp');
  if (hasMilk) renderOptions('milk-options', ['Entera', 'Deslactosada', 'Almendra'], 'milk');
  if (hasSize) renderOptions('size-options', ['Chico', 'Grande'], 'size');
  if (hasFlavor) renderOptions('flavor-options', flavorOptions, 'flavor');
}

function toggleGroup(containerId, show) {
  const options = document.getElementById(containerId);
  const title = options.previousElementSibling;

  options.style.display = show ? 'grid' : 'none';
  if (title) title.style.display = show ? 'block' : 'none';
}

function renderOptions(containerId, options, group) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  options.forEach(opt => {
    const div = document.createElement('div');
    div.className = 'option';
    div.textContent = opt;

    div.onclick = () => {
      document
        .querySelectorAll(`#${containerId} .option`)
        .forEach(o => o.classList.remove('active'));

      div.classList.add('active');
      selected[group] = opt;
    };

    container.appendChild(div);
  });
}

function addDrink() {
  if (
    (current.hasTemp && !selected.temp) ||
    (current.hasMilk && !selected.milk) ||
    (current.hasSize && !selected.size) ||
    (current.hasFlavor && !selected.flavor)
  ) {
    alert('Selecciona todas las opciones');
    return;
  }

  let price = current.price;
  if (selected.size === 'Grande') price += 14;

  let details = [];
  if (selected.temp) details.push(selected.temp);
  if (selected.milk) details.push(selected.milk);
  if (selected.size) details.push(selected.size);
  if (selected.flavor) details.push(selected.flavor);

  let name = `${current.name} (${details.join(', ')})`;

  addToCart(name, price);
  closeDrink();
}

function closeDrink() {
  document.getElementById('drink-modal').style.display = 'none';
}

/* ======================
   COMIDA
====================== */

function openFood(name, price) {
  current = { name, price };
  document.getElementById('food-title').textContent = name;
  document.getElementById('food-notes').value = '';
  document.getElementById('food-modal').style.display = 'flex';
}

function addFood() {
  const notes = document.getElementById('food-notes').value.trim();
  const name = current.name + (notes ? ` (${notes})` : '');

  addToCart(name, current.price);
  closeFood();
}

function closeFood() {
  document.getElementById('food-modal').style.display = 'none';
}

/* ======================
   ADD TO CART
====================== */

function addToCart(name, price) {
  const existing = cart.find(p => p.name === name);

  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  renderCart();
}

/* ======================
   WHATSAPP
====================== */

function sendWhatsApp() {
  if (cart.length === 0) {
    alert('El carrito está vacío');
    return;
  }

  const name = document.getElementById('customer-name').value.trim();
  const delivery = document.getElementById('delivery').value;
  const payment = document.getElementById('payment').value;
  const address = document.getElementById('address').value.trim();

  if (!name) {
    alert('Por favor escribe tu nombre');
    return;
  }

  if (!delivery) {
    alert('Selecciona tipo de entrega');
    return;
  }

  if (delivery === 'Envío a domicilio' && !address) {
    alert('Por favor escribe la dirección');
    return;
  }

  if (!payment) {
    alert('Selecciona forma de pago');
    return;
  }

  let msg = '🧾 Pedido Azúcar Morena\n\n';

  msg += `👤 Cliente: ${name}\n`;
  msg += `🚚 Entrega: ${delivery}\n`;

  if (delivery === 'Envío a domicilio') {
    msg += `📍 Dirección: ${address}\n`;
  }

  msg += `💳 Pago: ${payment}\n\n`;

  cart.forEach(item => {
    msg += `${item.qty}x ${item.name} - $${item.price * item.qty}\n`;
  });

  msg += `\n💰 Total: $${document.getElementById('cart-total').textContent}`;

  if (payment === 'Transferencia') {
    msg += `\n\n🏦 Datos de transferencia:\nClave: 722969069702272004\nBanco: Mercado Pago\nBeneficiario: Azúcar Morena Coffee Shop`;
  }

  const phone = '524611122579';

  window.open(
    `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`,
    '_blank'
  );

  cart = [];
  renderCart();
  toggleCart();

  document.getElementById('customer-name').value = '';
  document.getElementById('delivery').value = '';
  document.getElementById('payment').value = '';
  document.getElementById('address').value = '';
  document.getElementById('address').style.display = 'none';

  const success = document.getElementById('success');
  success.style.display = 'block';
  setTimeout(() => success.style.display = 'none', 3000);
}
