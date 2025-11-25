import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ProdutosPage } from './pages/ProdutosEcomPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50 overflow-hidden">
        <Routes>
          <Route path="/" element={<ProdutosPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
