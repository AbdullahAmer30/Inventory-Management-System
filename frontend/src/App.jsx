import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute from './components/PrivateRoute';
import AdminRoute from './components/AdminRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Categories from './pages/Categories';
import StockLogs from './pages/StockLogs';
import Users from './pages/Users';

function App() {
  return (
    <AuthProvider>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/products" element={<PrivateRoute><Products /></PrivateRoute>} />
          <Route path="/logs" element={<PrivateRoute><StockLogs /></PrivateRoute>} />

          {/* Admin-only: catalog management and user administration */}
          <Route path="/products/new" element={<AdminRoute><ProductForm /></AdminRoute>} />
          <Route path="/products/:id/edit" element={<AdminRoute><ProductForm /></AdminRoute>} />
          <Route path="/categories" element={<AdminRoute><Categories /></AdminRoute>} />
          <Route path="/users" element={<AdminRoute><Users /></AdminRoute>} />
        </Routes>
      </main>
    </AuthProvider>
  );
}

export default App;
