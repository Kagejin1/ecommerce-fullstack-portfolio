import { Pencil, RefreshCw, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  formatClpCurrency,
  formatClpInput,
  parseClpInput
} from "../utils/currency";

function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [name, setName] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPriceInput, setEditPriceInput] = useState("");
  const [error, setError] = useState("");
  const [editError, setEditError] = useState("");

  async function loadProducts() {
    setLoading(true);
    try {
      const response = await fetch("/api/products");
      if (!response.ok) {
        throw new Error("No se pudo obtener productos");
      }
      const body = await response.json();
      setProducts(body);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function onCreateProduct(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const parsedPrice = parseClpInput(priceInput);
      if (parsedPrice <= 0) {
        throw new Error("Ingresa un precio valido");
      }

      const payload = {
        name: name.trim(),
        price: parsedPrice
      };

      const response = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error("No se pudo crear el producto");
      }

      setName("");
      setPriceInput("");
      await loadProducts();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function onDeleteProduct(productId) {
    setDeletingId(productId);
    setError("");

    try {
      const response = await fetch(`/api/products/${productId}`, {
        method: "DELETE"
      });
      if (!response.ok) {
        throw new Error("No se pudo eliminar el producto");
      }

      setProducts((current) => current.filter((item) => item.id !== productId));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setDeletingId(null);
    }
  }

  function openEditModal(product) {
    setEditingProductId(product.id);
    setEditName(product.name);
    setEditPriceInput(formatClpInput(String(Math.round(Number(product.price || 0)))));
    setEditError("");
    setIsEditModalOpen(true);
  }

  function closeEditModal() {
    setIsEditModalOpen(false);
    setEditingProductId(null);
    setEditName("");
    setEditPriceInput("");
    setEditError("");
  }

  async function onUpdateProduct(event) {
    event.preventDefault();

    if (!editingProductId) {
      setEditError("Producto invalido");
      return;
    }

    setUpdating(true);
    setEditError("");

    try {
      const parsedPrice = parseClpInput(editPriceInput);
      if (parsedPrice <= 0) {
        throw new Error("Ingresa un precio valido");
      }

      const response = await fetch(`/api/products/${editingProductId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          price: parsedPrice
        })
      });

      if (!response.ok) {
        throw new Error("No se pudo editar el producto");
      }

      const updatedProduct = await response.json();
      setProducts((current) =>
        current.map((item) => (item.id === updatedProduct.id ? updatedProduct : item))
      );
      closeEditModal();
    } catch (requestError) {
      setEditError(requestError.message);
    } finally {
      setUpdating(false);
    }
  }

  return (
    <section className="page-grid">
      <article className="surface">
        <div className="surface-head">
          <h1>Productos</h1>
          <button className="btn btn-outline btn-icon" type="button" onClick={loadProducts}>
            <RefreshCw size={16} />
            <span>Actualizar</span>
          </button>
        </div>

        {loading ? (
          <div className="loading-list">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="skeleton-row" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="muted">No hay productos registrados.</p>
        ) : (
          <ul className="list product-list">
            {products.map((product) => (
              <li key={product.id}>
                <div>
                  <span className="product-name">{product.name}</span>
                  <strong className="product-price">{formatClpCurrency(product.price)}</strong>
                </div>
                <div className="product-actions">
                  <button
                    className="btn btn-outline btn-icon"
                    type="button"
                    onClick={() => openEditModal(product)}
                  >
                    <Pencil size={15} />
                    <span>Editar</span>
                  </button>
                  <button
                    className="btn btn-danger btn-icon"
                    type="button"
                    onClick={() => onDeleteProduct(product.id)}
                    disabled={deletingId === product.id}
                  >
                    <Trash2 size={15} />
                    <span>{deletingId === product.id ? "Eliminando..." : "Eliminar"}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </article>

      <article className="surface">
        <h2>Nuevo Producto</h2>
        <form className="form-inline product-form" onSubmit={onCreateProduct}>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Nombre"
            required
          />
          <input
            inputMode="numeric"
            value={priceInput}
            onChange={(event) => setPriceInput(formatClpInput(event.target.value))}
            placeholder="Precio (CLP)"
            required
          />
          <button className="btn btn-primary" disabled={saving} type="submit">
            {saving ? "Guardando..." : "Crear"}
          </button>
        </form>
        {priceInput && <p className="muted">Monto: {formatClpCurrency(parseClpInput(priceInput))}</p>}
        {error && <p className="error-text">{error}</p>}
      </article>

      {isEditModalOpen && (
        <div className="modal-backdrop" onClick={closeEditModal}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-product-title"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-head">
              <h2 id="edit-product-title">Editar Producto</h2>
              <button className="btn btn-outline icon-only" type="button" onClick={closeEditModal}>
                <X size={16} />
              </button>
            </div>

            <form className="form-stack" onSubmit={onUpdateProduct}>
              <label className="field">
                <span>Nombre</span>
                <input
                  value={editName}
                  onChange={(event) => setEditName(event.target.value)}
                  placeholder="Nombre del producto"
                  required
                />
              </label>

              <label className="field">
                <span>Precio (CLP)</span>
                <input
                  inputMode="numeric"
                  value={editPriceInput}
                  onChange={(event) => setEditPriceInput(formatClpInput(event.target.value))}
                  placeholder="Precio (CLP)"
                  required
                />
              </label>

              {editPriceInput && (
                <p className="muted">
                  Monto: {formatClpCurrency(parseClpInput(editPriceInput))}
                </p>
              )}
              {editError && <p className="error-text">{editError}</p>}

              <button className="btn btn-primary" disabled={updating} type="submit">
                {updating ? "Guardando..." : "Guardar Cambios"}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProductsPage;
