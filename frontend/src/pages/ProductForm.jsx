import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';

const emptyForm = {
  name: '',
  sku: '',
  category: '',
  description: '',
  price: '',
  quantity: '',
  lowStockThreshold: 10,
  supplier: '',
};

const ProductForm = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get('/categories');
      setCategories(data);

      if (isEdit) {
        const res = await api.get(`/products/${id}`);
        const p = res.data;
        setForm({
          name: p.name,
          sku: p.sku,
          category: p.category?._id || '',
          description: p.description || '',
          price: p.price,
          quantity: p.quantity,
          lowStockThreshold: p.lowStockThreshold,
          supplier: p.supplier || '',
        });
      } else if (data.length) {
        setForm((f) => ({ ...f, category: data[0]._id }));
      }
    };
    load();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        quantity: Number(form.quantity),
        lowStockThreshold: Number(form.lowStockThreshold),
      };
      if (isEdit) {
        await api.put(`/products/${id}`, payload);
      } else {
        await api.post('/products', payload);
      }
      navigate('/products');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h1>{isEdit ? 'Edit Product' : 'Add Product'}</h1>
      <form className="card form-narrow" onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}

        <label>Product Name</label>
        <input name="name" value={form.name} onChange={handleChange} required />

        <label>SKU</label>
        <input name="sku" value={form.sku} onChange={handleChange} required />

        <label>Category</label>
        <select name="category" value={form.category} onChange={handleChange} required>
          <option value="">Select category</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>

        <label>Description</label>
        <textarea name="description" value={form.description} onChange={handleChange} rows={3} />

        <div className="form-row">
          <div>
            <label>Price ($)</label>
            <input type="number" step="0.01" min="0" name="price" value={form.price} onChange={handleChange} required />
          </div>
          <div>
            <label>Quantity</label>
            <input type="number" min="0" name="quantity" value={form.quantity} onChange={handleChange} required disabled={isEdit} />
          </div>
        </div>

        {isEdit && <p className="muted small">Use the "Stock" action on the Products page to change quantity.</p>}

        <div className="form-row">
          <div>
            <label>Low Stock Threshold</label>
            <input type="number" min="0" name="lowStockThreshold" value={form.lowStockThreshold} onChange={handleChange} />
          </div>
          <div>
            <label>Supplier</label>
            <input name="supplier" value={form.supplier} onChange={handleChange} />
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : isEdit ? 'Update Product' : 'Add Product'}
          </button>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/products')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
