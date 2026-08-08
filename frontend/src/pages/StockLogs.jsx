import { useEffect, useState } from 'react';
import api from '../api/axios';

const StockLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await api.get('/products/logs/all');
      setLogs(data);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <div>
      <h1>Stock Movement Logs</h1>
      {loading ? (
        <div className="page-center">Loading...</div>
      ) : (
        <div className="card">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>SKU</th>
                <th>Type</th>
                <th>Quantity</th>
                <th>Reason</th>
                <th>By</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 && (
                <tr><td colSpan={7} className="muted">No stock movements yet.</td></tr>
              )}
              {logs.map((log) => (
                <tr key={log._id}>
                  <td>{new Date(log.createdAt).toLocaleString()}</td>
                  <td>{log.product?.name || 'Deleted product'}</td>
                  <td>{log.product?.sku || '-'}</td>
                  <td>
                    <span className={`badge ${log.type === 'IN' ? 'badge-success' : 'badge-danger'}`}>
                      {log.type}
                    </span>
                  </td>
                  <td>{log.quantity}</td>
                  <td>{log.reason || '-'}</td>
                  <td>{log.performedBy?.name || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default StockLogs;
