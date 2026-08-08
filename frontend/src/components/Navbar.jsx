import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user.role === 'admin';

  return (
    <nav className="navbar">
      <div className="navbar-brand">📦 Inventory MS</div>
      <div className="navbar-links">
        <Link to="/">Dashboard</Link>
        <Link to="/products">Products</Link>
        {isAdmin && <Link to="/categories">Categories</Link>}
        <Link to="/logs">Stock Logs</Link>
        {isAdmin && <Link to="/users">Users</Link>}
      </div>
      <div className="navbar-user">
        <span className={`role-pill ${isAdmin ? 'role-pill-admin' : 'role-pill-staff'}`}>{user.role}</span>
        <span>{user.name}</span>
        <button onClick={handleLogout} className="btn btn-outline">Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;
