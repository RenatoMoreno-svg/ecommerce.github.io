import { useState } from 'react';
import { ProdutosPage } from './pages/ProdutosEcomPage';
import { CheckoutPage } from './pages/CheckoutPage';

function App() {
  const [pagina, setPagina] = useState<'produtos' | 'checkout'>('produtos');

  return (
    <div className="min-h-screen bg-gray-50 overflow-hidden">
      {pagina === 'produtos' && (
        <ProdutosPage onCheckout={() => setPagina('checkout')} />
      )}
      {pagina === 'checkout' && (
        <CheckoutPage onBack={() => setPagina('produtos')} />
      )}
    </div>
  );
}

export default App;
