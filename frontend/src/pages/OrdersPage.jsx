import { Plus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatClpCurrency } from "../utils/currency";

const initialOrders = [
  {
    id: "ORD-1001",
    productName: "Teclado Mecanico",
    customerName: "Ana Perez",
    customerEmail: "ana@email.com",
    customerPhone: "+56 9 3333 4444",
    total: 89990,
    status: "Pagado"
  },
  {
    id: "ORD-1002",
    productName: "Mouse Gamer",
    customerName: "Luis Soto",
    customerEmail: "luis@email.com",
    customerPhone: "+56 9 7777 1111",
    total: 35990,
    status: "Pendiente"
  }
];

function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      setLoadingProducts(true);
      try {
        const response = await fetch("/api/products");
        if (!response.ok) {
          throw new Error("No se pudieron cargar los productos");
        }
        const body = await response.json();
        if (!cancelled) {
          setProducts(body);
          setSelectedProductId(body[0]?.id ? String(body[0].id) : "");
          setError("");
        }
      } catch (requestError) {
        if (!cancelled) {
          setError(requestError.message);
        }
      } finally {
        if (!cancelled) {
          setLoadingProducts(false);
        }
      }
    }

    loadProducts();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectedProduct = useMemo(
    () => products.find((item) => String(item.id) === selectedProductId),
    [products, selectedProductId]
  );

  function openModal() {
    setIsModalOpen(true);
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setError("");
  }

  function closeModal() {
    setIsModalOpen(false);
  }

  function nextOrderCode() {
    const numericValues = orders
      .map((order) => Number(order.id.replace("ORD-", "")))
      .filter((value) => Number.isFinite(value));
    const maxValue = numericValues.length ? Math.max(...numericValues) : 1000;
    return `ORD-${maxValue + 1}`;
  }

  function onCreateOrder(event) {
    event.preventDefault();

    if (!selectedProduct) {
      setError("Selecciona un producto para crear el pedido");
      return;
    }

    const trimmedName = customerName.trim();
    const trimmedEmail = customerEmail.trim().toLowerCase();
    const trimmedPhone = customerPhone.trim();

    if (!trimmedName || !trimmedEmail || !trimmedPhone) {
      setError("Completa nombre, correo y telefono del cliente");
      return;
    }

    const newOrder = {
      id: nextOrderCode(),
      productName: selectedProduct.name,
      customerName: trimmedName,
      customerEmail: trimmedEmail,
      customerPhone: trimmedPhone,
      total: Number(selectedProduct.price || 0),
      status: "Creado"
    };

    setOrders((current) => [newOrder, ...current]);
    setIsModalOpen(false);
  }

  return (
    <section className="page-grid">
      <article className="surface">
        <div className="surface-head">
          <h1>Pedidos</h1>
          <button
            className="btn btn-primary btn-icon"
            type="button"
            onClick={openModal}
            disabled={loadingProducts || products.length === 0}
          >
            <Plus size={16} />
            <span>Nuevo Pedido</span>
          </button>
        </div>
        {error && <p className="error-text">{error}</p>}

        {loadingProducts ? (
          <div className="loading-list">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="skeleton-row" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="muted">No hay productos. Crea uno antes de generar pedidos.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Producto</th>
                <th>Cliente</th>
                <th>Correo</th>
                <th>Telefono</th>
                <th>Total</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>{order.id}</td>
                  <td>{order.productName}</td>
                  <td>{order.customerName}</td>
                  <td>{order.customerEmail}</td>
                  <td>{order.customerPhone}</td>
                  <td>{formatClpCurrency(order.total)}</td>
                  <td>
                    <span className={`status-pill status-${order.status.toLowerCase()}`}>
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </article>

      {isModalOpen && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-order-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <h2 id="new-order-title">Nuevo Pedido</h2>
              <button className="btn btn-outline icon-only" type="button" onClick={closeModal}>
                <X size={16} />
              </button>
            </div>

            <form className="form-stack" onSubmit={onCreateOrder}>
              <label className="field">
                <span>Producto</span>
                <select
                  value={selectedProductId}
                  onChange={(event) => setSelectedProductId(event.target.value)}
                  required
                >
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.name} ({formatClpCurrency(product.price)})
                    </option>
                  ))}
                </select>
              </label>

              <label className="field">
                <span>Nombre Cliente</span>
                <input
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Nombre completo"
                  required
                />
              </label>

              <label className="field">
                <span>Correo Cliente</span>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(event) => setCustomerEmail(event.target.value)}
                  placeholder="cliente@email.com"
                  required
                />
              </label>

              <label className="field">
                <span>Telefono Cliente</span>
                <input
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(event.target.value)}
                  placeholder="+56 9 1234 5678"
                  required
                />
              </label>

              {selectedProduct && (
                <p className="muted">
                  Total del pedido: <strong>{formatClpCurrency(selectedProduct.price)}</strong>
                </p>
              )}

              {error && <p className="error-text">{error}</p>}

              <button className="btn btn-primary" type="submit">
                Crear Pedido
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default OrdersPage;
