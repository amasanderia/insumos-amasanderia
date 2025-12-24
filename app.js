/* ===============================
   NOTIFICACIONES
================================ */
function requestNotificationPermission() {
  if ("Notification" in window && Notification.permission !== "granted") {
    Notification.requestPermission();
  }
}
requestNotificationPermission();

function sendLowStockNotification(product) {
  if (!("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  navigator.serviceWorker.getRegistration().then(reg => {
    if (!reg) return;

    reg.showNotification("⚠️ Bajo stock", {
      body: `${product.name} (${product.unit})\nStock: ${product.stock}`,
      icon: "icon-192.png",
      vibrate: [300, 200, 300],
      tag: `low-stock-${product.id}`
    });
  });
}

/* ===============================
   PRODUCTOS
================================ */
function addProduct() {
  const nameInput = document.getElementById("name");
  const minInput = document.getElementById("minStock");

  const name = nameInput.value.trim();
  const unit = document.getElementById("unit").value;
  const minStock = Number(minInput.value);

  if (!name || minStock < 0) {
    alert("Completa todos los campos correctamente");
    return;
  }

  products.push({
    id: Date.now(),
    name,
    unit,
    stock: 0,
    min: minStock
  });

  saveDB();
  renderProducts();

  nameInput.value = "";
  minInput.value = "";
}

/* ===============================
   STOCK
================================ */
function addStock(id) {
  const qty = Number(prompt("Cantidad a ingresar:"));
  if (!qty || qty <= 0) return;

  const p = products.find(p => p.id === id);
  if (!p) return;

  p.stock += qty;

  logMovement({
    productId: p.id,
    productName: p.name,
    type: "entrada",
    qty,
    unit: p.unit
  });

  saveDB();
  renderProducts();
}

function removeStock(id) {
  const qty = Number(prompt("Cantidad a retirar:"));
  if (!qty || qty <= 0) return;

  const p = products.find(p => p.id === id);
  if (!p) return;

  if (p.stock < qty) {
    alert("Stock insuficiente");
    return;
  }

  p.stock -= qty;

  logMovement({
    productId: p.id,
    productName: p.name,
    type: "salida",
    qty,
    unit: p.unit
  });

  saveDB();
  renderProducts();
}

function deleteProduct(id) {
  const p = products.find(p => p.id === id);
  if (!p) return;
  if (!confirm("¿Eliminar insumo?")) return;

  logMovement({
    productId: p.id,
    productName: p.name,
    type: "eliminado",
    qty: p.stock,
    unit: p.unit
  });

  products = products.filter(p => p.id !== id);
  saveDB();
  renderProducts();
}

/* ===============================
   RENDER PRODUCTOS
================================ */
function renderProducts() {
  const tbody = document.getElementById("productList");
  tbody.innerHTML = "";

  products.forEach(p => {
    const estado = p.stock <= p.min ? "⚠ Bajo" : "✅ OK";
    const clase = p.stock <= p.min ? "low" : "ok";

    tbody.innerHTML += `
      <tr class="${clase}">
        <td>${p.name} (${p.unit})</td>
        <td>${p.stock}</td>
        <td>${p.min}</td>
        <td>${estado}</td>
        <td>
          <button onclick="addStock(${p.id})">➕</button>
          <button onclick="removeStock(${p.id})">➖</button>
          <button onclick="deleteProduct(${p.id})">🗑️</button>
        </td>
      </tr>
    `;
  });

  renderHistory();
}

/* ===============================
   HISTORIAL
================================ */
function renderHistory() {
  const tbody = document.getElementById("historyList");
  tbody.innerHTML = "";

  if (history.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; opacity:.6">
          Sin movimientos
        </td>
      </tr>
    `;
    return;
  }

  history.slice().reverse().forEach(h => {
    tbody.innerHTML += `
      <tr>
        <td>${h.date}</td>
        <td>${h.productName}</td>
        <td class="${h.type}">${h.type}</td>
        <td>${h.qty} ${h.unit}</td>
      </tr>
    `;
  });
}

/* ===============================
   EXPORTAR EXCEL
================================ */
function exportHistoryCSV() {
  if (history.length === 0) {
    alert("No hay historial");
    return;
  }

  let csv = "Fecha,Insumo,Tipo,Cantidad\n";
  history.forEach(h => {
    csv += `"${h.date}","${h.productName}","${h.type}","${h.qty} ${h.unit}"\n`;
  });

  const blob = new Blob([csv], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "historial_inventario.csv";
  link.click();
}

/* ===============================
   PDF (PRINT)
================================ */
function printHistory() {
  window.print();
}

/* ===============================
   BORRAR HISTORIAL
================================ */
function clearHistory() {
  if (!confirm("¿Borrar todo el historial?")) return;

  history = [];
  localStorage.removeItem("history");
  renderHistory();
}

/* ===============================
   INIT
================================ */
renderProducts();
renderHistory();
