import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Import our beautiful UI components
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import ProductDetails from './pages/ProductDetails';
import Cart from './pages/Cart';

// We will build and import these pages in the next step!
const PlaceholderPage = ({ title }) => (
  <div className="min-h-screen flex items-center justify-center bg-gray-50">
    <div className="text-center">
      <h1 className="text-4xl font-bold text-brand mb-4">{title}</h1>
      <p className="text-gray-500">This page will be built in Step 9!</p>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      {/* Toast notifications handler placed at root level */}
      <ToastContainer position="top-right" autoClose={3000} />

      {/* Persistent Navigation Bar */}
      <Navbar />

      <main className="min-h-screen bg-gray-50">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />

          {/* Private Routes */}
          <Route path="/checkout" element={<PlaceholderPage title="Checkout" />} />
          <Route path="/profile" element={<PlaceholderPage title="User Profile" />} />

          {/* Role-based Routes */}
          <Route path="/seller/dashboard" element={<PlaceholderPage title="Seller Dashboard" />} />
          <Route path="/admin/dashboard" element={<PlaceholderPage title="Admin Dashboard" />} />

          {/* 404 Route */}
          <Route path="*" element={<PlaceholderPage title="404 - Page Not Found" />} />
        </Routes>
      </main>

      {/* 
         This is where our Footer will go.
         <Footer />
       */}
    </Router>
  );
}

export default App;
