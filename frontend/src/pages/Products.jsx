import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Products = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lowStock, setLowStock] = useState(searchParams.get('lowStock') === 'true');
  const [loading, setLoading] = useState(true);
  const [stockModal, setStockModal] = useState(null); // product being adjusted

  const loadCategories = async () => {
    const { data } = await api.get('/categories');
    setCategories(data);
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (lowStock) params.lowStock = 'true';
      const { data } = await api.get('/products', { params });
      setProducts(data.products);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, category, lowStock]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    loadProducts();
  };

  const toggleLowStock = () => {
    const next = !lowStock;
    setLowStock(next);
    setSearchParams(next ? { lowStock: 'true' } : {});
  };

  return (
    <div>
      <div className="page-header">
        <h1>Products</h1>
        {isAdmin && <Link to="/products/new" className="btn btn-primary">+ Add Product</Link>}
      </div>

      <div className="filters">
        <input
          placeholder="Search by name or SKU..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <label className="checkbox-label">
          <input type="checkbox" checked={lowStock} onChange={toggleLowStock} />
          Low stock only
        </label>
      </div>

      {loading ? (
        <div className="page-center">Loading...</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Category</th>
                <th>Price</th>
                <th>Quantity</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 && (
                <tr><td colSpan={7} className="muted">No products found.</td></tr>
              )}
              {products.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td><code>{p.sku}</code></td>
                  <td>{p.category?.name || '-'}</td>
                  <td>${p.price.toFixed(2)}</td>
                  <td>{p.quantity}</td>
                  <td>
                    {p.quantity <= p.lowStockThreshold ? (
                      <span className="badge badge-warning">Low Stock</span>
                    ) : (
                      <span className="badge badge-success">In Stock</span>
                    )}
                  </td>
                  <td className="row-actions">
                    <button className="btn btn-sm btn-outline" onClick={() => setStockModal(p)}>Stock</button>
                    {isAdmin && (
                      <>
                        <Link className="btn btn-sm btn-outline" to={`/products/${p._id}/edit`}>Edit</Link>
                        <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p._id)}>Delete</button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {stockModal && (
        <StockModal
          product={stockModal}
          onClose={() => setStockModal(null)}
          onSaved={() => {
            setStockModal(null);
            loadProducts();
          }}
        />
      )}
    </div>
  );
};

const StockModal = ({ product, onClose, onSaved }) => {
  const [type, setType] = useState('IN');
  const [quantity, setQuantity] = useState(1);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.patch(`/products/${product._id}/stock`, { type, quantity: Number(quantity), reason });
      onSaved();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to adjust stock');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit}>
        <h3>Adjust Stock — {product.name}</h3>
        <p className="muted">Current quantity: {product.quantity}</p>
        {error && <div className="alert alert-error">{error}</div>}
        <label>Type</label>
        <select value={type} onChange={(e) => setType(e.target.value)}>
          <option value="IN">Stock In (add)</option>
          <option value="OUT">Stock Out (remove)</option>
        </select>
        <label>Quantity</label>
        <input type="number" min={1} value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
        <label>Reason (optional)</label>
        <input value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. new shipment, sale, damage" />
        <div className="form-actions">
          <button className="btn btn-primary" type="submit">Save</button>
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default Products;
