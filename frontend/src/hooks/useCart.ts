import { useState, useCallback, useEffect } from 'react';
import { Cart, CartItem, Produto } from '../types/products';
import {
  getCartFromStorage,
  saveCartToStorage,
  addItemToCart,
  removeItemFromCart,
  updateItemQuantity,
  clearCart,
} from '../services/cartService';

export function useCart() {
  const [cart, setCart] = useState<Cart>(() => getCartFromStorage());

  useEffect(() => {
    saveCartToStorage(cart);
  }, [cart]);

  const adicionarItem = useCallback((produto: Produto, quantidade: number = 1) => {
    setCart(prevCart => addItemToCart(prevCart, produto, quantidade));
  }, []);

  const removerItem = useCallback((produtoId: string) => {
    setCart(prevCart => removeItemFromCart(prevCart, produtoId));
  }, []);

  const atualizarQuantidade = useCallback((produtoId: string, quantidade: number) => {
    setCart(prevCart => updateItemQuantity(prevCart, produtoId, quantidade));
  }, []);

  const limparCarrinho = useCallback(() => {
    setCart(clearCart());
  }, []);

  const verificarEstoque = useCallback((produto: Produto): boolean => {
    // Garantir que estoque é um número válido
    const estoqueValido = Math.max(0, Number(produto.estoque) || 0);
    const itemNoCarrinho = cart.itens.find(item => item.produto.id === produto.id);
    const quantidadeNoCarrinho = itemNoCarrinho?.quantidade || 0;
    return quantidadeNoCarrinho < estoqueValido;
  }, [cart.itens]);

  const gerarMensagemOrcamento = useCallback((): string => {
    if (cart.itens.length === 0) {
      return 'Olá! Gostaria de um orçamento.';
    }

    const itemsText = cart.itens
      .map((item: CartItem) => {
        const subtotal = (item.produto.preco * item.quantidade).toFixed(2);
        return `• ${item.produto.nome}\n  Qtd: ${item.quantidade} x R$ ${item.produto.preco.toFixed(2)} = R$ ${subtotal}`;
      })
      .join('\n');

    const totalFormatado = cart.total.toFixed(2);
    
    return `Olá! Gostaria de um orçamento para os seguintes itens:\n\n${itemsText}\n\n*Total: R$ ${totalFormatado}*\n\nPor favor, confirme a disponibilidade e o prazo de entrega.`;
  }, [cart]);

  const gerarLinkWhatsApp = useCallback((numeroWhatsApp: string): string => {
    const mensagem = gerarMensagemOrcamento();
    const mensagemCodificada = encodeURIComponent(mensagem);
    return `https://wa.me/${numeroWhatsApp}?text=${mensagemCodificada}`;
  }, [gerarMensagemOrcamento]);

  return {
    cart,
    adicionarItem,
    removerItem,
    atualizarQuantidade,
    limparCarrinho,
    verificarEstoque,
    gerarMensagemOrcamento,
    gerarLinkWhatsApp,
  };
}
