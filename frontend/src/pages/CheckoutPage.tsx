import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Check, Truck, CreditCard, MapPin } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { Header } from '../components/Header';

interface FormData {
  // Informações pessoais
  nome: string;
  email: string;
  telefone: string;
  
  // Endereço
  cep: string;
  rua: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  
  // Pagamento
  metodoPagamento: 'cartao' | 'transferencia' | 'pix';
  
  // Dados do cartão (se necessário)
  nomeCartao?: string;
  numeroCartao?: string;
  validade?: string;
  cvv?: string;
}

export const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart } = useCart();
  const [etapaAtual, setEtapaAtual] = useState<1 | 2 | 3>(1);
  const [carregandoCep, setCarregandoCep] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    email: '',
    telefone: '',
    cep: '',
    rua: '',
    numero: '',
    complemento: '',
    bairro: '',
    cidade: '',
    estado: 'SP',
    metodoPagamento: 'pix',
  });
  const [erros, setErros] = useState<Partial<FormData>>({});

  const WHATSAPP_NUMBER = (import.meta as any).env.VITE_WHATSAPP_NUMBER || '551199999999';

  // Buscar informações de CEP
  const buscarCep = async (cep: string) => {
    // Remover caracteres não numéricos
    const cepLimpo = cep.replace(/\D/g, '');
    
    if (cepLimpo.length !== 8) return;

    setCarregandoCep(true);
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
      const dados = await response.json();

      if (dados.erro) {
        setErros(prev => ({
          ...prev,
          cep: 'CEP não encontrado',
        }));
        setCarregandoCep(false);
        return;
      }

      // Preencher campos automaticamente
      setFormData(prev => ({
        ...prev,
        rua: dados.logradouro || '',
        bairro: dados.bairro || '',
        cidade: dados.localidade || '',
        estado: dados.uf || '',
      }));

      // Limpar erro de CEP
      setErros(prev => ({
        ...prev,
        cep: undefined,
      }));
    } catch (error) {
      setErros(prev => ({
        ...prev,
        cep: 'Erro ao buscar CEP',
      }));
    } finally {
      setCarregandoCep(false);
    }
  };

  // Validar etapa 1
  const validarEtapa1 = (): boolean => {
    const novosErros: Partial<FormData> = {};
    
    if (!formData.nome.trim()) novosErros.nome = 'Nome é obrigatório';
    if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      novosErros.email = 'Email inválido';
    }
    if (!formData.telefone.trim()) novosErros.telefone = 'Telefone é obrigatório';

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  // Validar etapa 2
  const validarEtapa2 = (): boolean => {
    const novosErros: Partial<FormData> = {};
    
    if (!formData.cep.trim()) novosErros.cep = 'CEP é obrigatório';
    if (!formData.rua.trim()) novosErros.rua = 'Rua é obrigatória';
    if (!formData.numero.trim()) novosErros.numero = 'Número é obrigatório';
    if (!formData.bairro.trim()) novosErros.bairro = 'Bairro é obrigatório';
    if (!formData.cidade.trim()) novosErros.cidade = 'Cidade é obrigatória';

    setErros(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleProxima = () => {
    if (etapaAtual === 1 && validarEtapa1()) {
      setEtapaAtual(2);
      setErros({});
    } else if (etapaAtual === 2 && validarEtapa2()) {
      setEtapaAtual(3);
      setErros({});
    }
  };

  const handleAnterior = () => {
    if (etapaAtual > 1) {
      setEtapaAtual((etapaAtual - 1) as 1 | 2 | 3);
      setErros({});
    }
  };

  const handleFinalizarPedido = () => {
    const mensagem = `*PEDIDO FINALIZADO*

*Dados do Cliente:*
Nome: ${formData.nome}
Email: ${formData.email}
Telefone: ${formData.telefone}

*Endereço de Entrega:*
${formData.rua}, ${formData.numero} ${formData.complemento ? '- ' + formData.complemento : ''}
${formData.bairro}, ${formData.cidade} - ${formData.estado}
CEP: ${formData.cep}

*Itens do Pedido:*
${cart.itens.map(item => `• ${item.produto.nome} (Qtd: ${item.quantidade}) - R$ ${(item.produto.preco * item.quantidade).toFixed(2)}`).join('\n')}

*Total: R$ ${cart.total.toFixed(2)}*

*Método de Pagamento:* ${
      formData.metodoPagamento === 'cartao' ? 'Cartão de Crédito' :
      formData.metodoPagamento === 'transferencia' ? 'Transferência Bancária' :
      'PIX'
    }

Por favor, confirme o pedido e envie os dados de pagamento.`;

    const mensagemCodificada = encodeURIComponent(mensagem);
    const linkWhatsApp = `https://wa.me/${WHATSAPP_NUMBER}?text=${mensagemCodificada}`;
    window.open(linkWhatsApp, '_blank');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Limpar erro ao editar
    if (erros[name as keyof FormData]) {
      setErros(prev => ({
        ...prev,
        [name]: undefined,
      }));
    }
    
    // Se for CEP, buscar informações
    if (name === 'cep' && value.replace(/\D/g, '').length === 8) {
      buscarCep(value);
    }
  };

  // Verificar se carrinho está vazio
  if (cart.itens.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
        <Header cartCount={0} onCartClick={() => navigate('/')} />
        <div className="max-w-7xl mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Carrinho Vazio</h2>
          <p className="text-gray-600 mb-6">Adicione produtos para fazer checkout</p>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Voltar para Produtos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      <Header cartCount={cart.itens.length} onCartClick={() => navigate('/')} />

      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* Botão Voltar */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8 font-medium transition"
        >
          <ChevronLeft size={20} />
          Voltar para Produtos
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulário */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6">
              {/* Indicador de Etapas */}
              <div className="flex gap-4 mb-8">
                {[1, 2, 3].map((etapa) => (
                  <div
                    key={etapa}
                    className={`flex items-center justify-center w-10 h-10 rounded-full font-bold transition ${
                      etapa < etapaAtual
                        ? 'bg-green-500 text-white'
                        : etapa === etapaAtual
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {etapa < etapaAtual ? <Check size={20} /> : etapa}
                  </div>
                ))}
              </div>

              <div className="space-y-6">
                {/* Etapa 1: Informações Pessoais */}
                {etapaAtual === 1 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                      <span className="text-blue-600 font-bold text-2xl">📋</span>
                      Informações Pessoais
                    </h3>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Nome Completo *
                      </label>
                      <input
                        type="text"
                        name="nome"
                        value={formData.nome}
                        onChange={handleChange}
                        placeholder="João Silva"
                        className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          erros.nome ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                      {erros.nome && <p className="text-red-500 text-sm mt-1">{erros.nome}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Email *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="joao@example.com"
                        className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          erros.email ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                      {erros.email && <p className="text-red-500 text-sm mt-1">{erros.email}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Telefone *
                      </label>
                      <input
                        type="tel"
                        name="telefone"
                        value={formData.telefone}
                        onChange={handleChange}
                        placeholder="(11) 99999-9999"
                        className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          erros.telefone ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                      {erros.telefone && <p className="text-red-500 text-sm mt-1">{erros.telefone}</p>}
                    </div>
                  </div>
                )}

                {/* Etapa 2: Endereço */}
                {etapaAtual === 2 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                      <MapPin size={24} className="text-blue-600" />
                      Endereço de Entrega
                    </h3>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        CEP *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="cep"
                          value={formData.cep}
                          onChange={handleChange}
                          placeholder="01234-567"
                          maxLength={9}
                          className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            erros.cep ? 'border-red-500' : 'border-gray-200'
                          }`}
                        />
                        {carregandoCep && (
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin">
                            <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                          </div>
                        )}
                      </div>
                      {erros.cep && <p className="text-red-500 text-sm mt-1">{erros.cep}</p>}
                      {formData.rua && !erros.cep && (
                        <p className="text-green-600 text-sm mt-1">✓ Endereço preenchido automaticamente</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Rua *
                      </label>
                      <input
                        type="text"
                        name="rua"
                        value={formData.rua}
                        onChange={handleChange}
                        placeholder="Rua Principal"
                        className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          erros.rua ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                      {erros.rua && <p className="text-red-500 text-sm mt-1">{erros.rua}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Número *
                        </label>
                        <input
                          type="text"
                          name="numero"
                          value={formData.numero}
                          onChange={handleChange}
                          placeholder="123"
                          className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            erros.numero ? 'border-red-500' : 'border-gray-200'
                          }`}
                        />
                        {erros.numero && <p className="text-red-500 text-sm mt-1">{erros.numero}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Complemento
                        </label>
                        <input
                          type="text"
                          name="complemento"
                          value={formData.complemento}
                          onChange={handleChange}
                          placeholder="Apto 101"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Bairro *
                      </label>
                      <input
                        type="text"
                        name="bairro"
                        value={formData.bairro}
                        onChange={handleChange}
                        placeholder="Centro"
                        className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          erros.bairro ? 'border-red-500' : 'border-gray-200'
                        }`}
                      />
                      {erros.bairro && <p className="text-red-500 text-sm mt-1">{erros.bairro}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Cidade *
                        </label>
                        <input
                          type="text"
                          name="cidade"
                          value={formData.cidade}
                          onChange={handleChange}
                          placeholder="São Paulo"
                          className={`w-full px-4 py-2.5 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                            erros.cidade ? 'border-red-500' : 'border-gray-200'
                          }`}
                        />
                        {erros.cidade && <p className="text-red-500 text-sm mt-1">{erros.cidade}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Estado
                        </label>
                        <select
                          name="estado"
                          value={formData.estado}
                          onChange={handleChange}
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="SP">São Paulo</option>
                          <option value="RJ">Rio de Janeiro</option>
                          <option value="MG">Minas Gerais</option>
                          <option value="BA">Bahia</option>
                          <option value="RS">Rio Grande do Sul</option>
                          <option value="PR">Paraná</option>
                          <option value="PE">Pernambuco</option>
                          <option value="CE">Ceará</option>
                          <option value="PA">Pará</option>
                          <option value="SC">Santa Catarina</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Etapa 3: Pagamento */}
                {etapaAtual === 3 && (
                  <div className="space-y-6">
                    <h3 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
                      <CreditCard size={24} className="text-blue-600" />
                      Método de Pagamento
                    </h3>

                    <div className="space-y-3">
                      {[
                        { id: 'pix', label: 'PIX', descricao: 'Pagamento instantâneo' },
                        { id: 'transferencia', label: 'Transferência Bancária', descricao: 'Para sua conta' },
                        { id: 'cartao', label: 'Cartão de Crédito', descricao: 'Visa, Mastercard, etc' },
                      ].map((metodo) => (
                        <label
                          key={metodo.id}
                          className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition ${
                            formData.metodoPagamento === metodo.id
                              ? 'border-blue-600 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          <input
                            type="radio"
                            name="metodoPagamento"
                            value={metodo.id}
                            checked={formData.metodoPagamento === metodo.id as any}
                            onChange={handleChange}
                            className="w-4 h-4 text-blue-600"
                          />
                          <span className="ml-3 flex-1">
                            <span className="font-semibold text-gray-900">{metodo.label}</span>
                            <span className="block text-sm text-gray-600">{metodo.descricao}</span>
                          </span>
                        </label>
                      ))}
                    </div>

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                      <p className="text-sm text-blue-900">
                        <strong>📝 Nota:</strong> Após clicar em "Finalizar Pedido", você será redirecionado para o WhatsApp para confirmar o pagamento e os detalhes da entrega.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Botões de Navegação */}
              <div className="flex gap-4 mt-8">
                {etapaAtual > 1 && (
                  <button
                    onClick={handleAnterior}
                    className="flex-1 px-6 py-3 border-2 border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
                  >
                    Anterior
                  </button>
                )}
                {etapaAtual < 3 && (
                  <button
                    onClick={handleProxima}
                    className="flex-1 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
                  >
                    Próxima
                  </button>
                )}
                {etapaAtual === 3 && (
                  <button
                    onClick={handleFinalizarPedido}
                    className="flex-1 px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2"
                  >
                    <Check size={20} />
                    Finalizar Pedido
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Resumo do Pedido */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-md border border-gray-100 p-6 sticky top-24">
              <h3 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Truck size={20} className="text-blue-600" />
                Resumo do Pedido
              </h3>

              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {cart.itens.map((item) => (
                  <div key={item.produto.id} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 line-clamp-2">{item.produto.nome}</p>
                      <p className="text-gray-500">Qtd: {item.quantidade}</p>
                    </div>
                    <p className="font-semibold text-gray-900 text-right">
                      R$ {(item.produto.preco * item.quantidade).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span>R$ {cart.total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Frete</span>
                  <span>A calcular</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-3 border-t border-gray-200">
                  <span>Total</span>
                  <span>R$ {cart.total.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/')}
                className="w-full mt-6 px-4 py-2 text-sm text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition font-medium"
              >
                Editar Carrinho
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
