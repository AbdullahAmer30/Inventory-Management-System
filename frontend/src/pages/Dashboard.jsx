import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  const loadStats = async () => {
    try {
      const { data } = await api.get('/products/stats/summary');
      setStats(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return <div className="page-center">Loading dashboard...</div>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{stats.totalProducts}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Units in Stock</div>
          <div className="stat-value">{stats.totalUnits}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Inventory Value</div>
          <div className="stat-value">${stats.totalValue.toLocaleString()}</div>
        </div>
        <div className="stat-card stat-card-warning">
          <div className="stat-label">Low Stock Items</div>
          <div className="stat-value">{stats.lowStockCount}</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>Low Stock Alerts</h3>
          <Link to="/products?lowStock=true">View all</Link>
        </div>
        {stats.lowStockItems.length === 0 ? (
          <p className="muted">All products are sufficiently stocked.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Product</th>
                <th>SKU</th>
                <th>Quantity</th>
                <th>Threshold</th>
              </tr>
            </thead>
            <tbody>
              {stats.lowStockItems.map((p) => (
                <tr key={p._id}>
                  <td>{p.name}</td>
                  <td>{p.sku}</td>
                  <td className="danger-text">{p.quantity}</td>
                  <td>{p.lowStockThreshold}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
