// ===============================
// PRODUCTOS
// ===============================
let products = JSON.parse(localStorage.getItem("products")) || [];

function saveDB() {
  localStorage.setItem("products", JSON.stringify(products));
}

// ===============================
// HISTORIAL DE MOVIMIENTOS
// ===============================
let history = JSON.parse(localStorage.getItem("history")) || [];

function saveHistory() {
  localStorage.setItem("history", JSON.stringify(history));
}

// ===============================
// REGISTRAR MOVIMIENTO
// ===============================
function logMovement({ productId, productName, type, qty, unit }) {
  history.push({
    id: Date.now(),
    productId,
    productName,
    type,        // "entrada" | "salida"
    qty,
    unit,
    date: new Date().toLocaleString()
  });

  saveHistory();
}
