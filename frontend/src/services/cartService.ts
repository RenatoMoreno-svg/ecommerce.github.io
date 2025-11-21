import { Produto, Cart, CartItem } from '../types/products';

const CART_STORAGE_KEY = 'multsystems_cart';

export function getCartFromStorage(): Cart {
  try {
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    if (!stored) {
      return {
        itens: [],
        total: 0,
        quantidade_total: 0,
      };
    }
    return JSON.parse(stored);
  } catch {
    return {
      itens: [],
      total: 0,
      quantidade_total: 0,
    };
  }
}

export function saveCartToStorage(cart: Cart): void {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

export function calculateCartTotals(itens: CartItem[]): { total: number; quantidade_total: number } {
  const total = itens.reduce((acc, item) => acc + item.produto.preco * item.quantidade, 0);
  const quantidade_total = itens.reduce((acc, item) => acc + item.quantidade, 0);
  
  return {
    total: parseFloat(total.toFixed(2)),
    quantidade_total,
  };
}

export function addItemToCart(cart: Cart, produto: Produto, quantidade: number = 1): Cart {
  const itemExistente = cart.itens.find(item => item.produto.id === produto.id);

  let novoCart: Cart;
  
  if (itemExistente) {
    novoCart = {
      ...cart,
      itens: cart.itens.map(item =>
        item.produto.id === produto.id
          ? { ...item, quantidade: Math.min(item.quantidade + quantidade, produto.estoque) }
          : item
      ),
    };
  } else {
    novoCart = {
      ...cart,
      itens: [...cart.itens, { produto, quantidade: Math.min(quantidade, produto.estoque) }],
    };
  }

  const totals = calculateCartTotals(novoCart.itens);
  novoCart.total = totals.total;
  novoCart.quantidade_total = totals.quantidade_total;

  return novoCart;
}

export function removeItemFromCart(cart: Cart, produtoId: string): Cart {
  const novoCart = {
    ...cart,
    itens: cart.itens.filter(item => item.produto.id !== produtoId),
  };

  const totals = calculateCartTotals(novoCart.itens);
  novoCart.total = totals.total;
  novoCart.quantidade_total = totals.quantidade_total;

  return novoCart;
}

export function updateItemQuantity(cart: Cart, produtoId: string, quantidade: number): Cart {
  if (quantidade <= 0) {
    return removeItemFromCart(cart, produtoId);
  }

  const novoCart = {
    ...cart,
    itens: cart.itens.map(item =>
      item.produto.id === produtoId
        ? { ...item, quantidade: Math.min(quantidade, item.produto.estoque) }
        : item
    ),
  };

  const totals = calculateCartTotals(novoCart.itens);
  novoCart.total = totals.total;
  novoCart.quantidade_total = totals.quantidade_total;

  return novoCart;
}

export function clearCart(): Cart {
  return {
    itens: [],
    total: 0,
    quantidade_total: 0,
  };
}
