# Backend - MultSystems E-Commerce

API RESTful para gerenciamento de produtos da MultSystems.

## 🚀 Tecnologias

- **Node.js** com TypeScript
- **Express.js** - Framework HTTP
- **CSV Parser** - Leitura de produtos
- **CORS** - Compartilhamento de recursos
- **Dotenv** - Variáveis de ambiente

## 📦 Instalação

```bash
cd backend
npm install
```

## ⚙️ Configuração

1. Crie um arquivo `.env` na raiz do backend:

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
WHATSAPP_NUMBER=551199999999
```

## 🏃 Executar

### Desenvolvimento (com hot reload)
```bash
npm run dev
```

### Produção
```bash
npm run build
npm start
```

## 📚 API Endpoints

### Listar todos os produtos
```http
GET /api/produtos
GET /api/produtos?categoria=TECLADOS
GET /api/produtos?search=mouse
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "0000024",
      "cod_produto": "0000024",
      "nome": "PLACA DE VIDEO HADEON HD4550 1GB DDR2 XFX",
      "categoria": "PLACA DE VIDEO",
      "preco": 130.00,
      "preco_original": 153.00,
      "estoque": 67,
      "sku": "778656054042",
      "imagem": "https://multsystems.com.br/focus/0000024.png",
      "desconto": 15
    }
  ],
  "total": 1
}
```

### Obter produto por ID
```http
GET /api/produtos/:id
```

**Exemplo:**
```http
GET /api/produtos/0000024
```

### Filtrar por categoria
```http
GET /api/produtos/categoria/:categoria
```

**Exemplo:**
```http
GET /api/produtos/categoria/TECLADOS
```

### Buscar produtos
```http
GET /api/buscar?termo=mouse
```

### Health check
```http
GET /health
```

## 🏗️ Arquitetura

```
src/
├── controllers/       # Controladores (lógica de requisição/resposta)
├── services/         # Serviços (lógica de negócio)
├── utils/            # Utilitários (CSV, erros)
└── server.ts         # Ponto de entrada
```

## 📝 Estrutura do CSV

O arquivo `produtos.csv` deve conter:
- `cod_produto` - ID único do produto
- `nome` - Nome do produto
- `categoria` - Categoria
- `preco` - Preço de venda
- `preco_original` - Preço original
- `estoque` - Quantidade em estoque
- `sku` - SKU do produto
- `imagem` - URL da imagem

## 🔄 Cache

Produtos são carregados em cache por 5 minutos. Para recarregar, reinicie o servidor.

## ⚠️ Tratamento de Erros

Todos os erros retornam formato padronizado:

```json
{
  "success": false,
  "error": "Mensagem de erro"
}
```

## 📱 WhatsApp

A configuração do número do WhatsApp é feita via `.env`:
```env
WHATSAPP_NUMBER=551199999999
```

Este número será usado pelo frontend para gerar links de orçamento via WhatsApp.
