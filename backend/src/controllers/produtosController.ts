import { Request, Response } from 'express';
import { produtosService } from '../services/produtosService.js';
import { handleError, HTTP_STATUS } from '../utils/errors.js';

export class ProdutosController {
  async listarTodos(req: Request, res: Response): Promise<void> {
    try {
      const { categoria, search, page = '1', pageSize = '24' } = req.query;
      
      const resultado = await produtosService.getTodosProdutos(
        categoria as string | undefined,
        search as string | undefined,
        parseInt(page as string),
        parseInt(pageSize as string)
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: resultado.data,
        pagination: {
          page: resultado.page,
          pageSize: resultado.pageSize,
          total: resultado.total,
          totalPages: resultado.totalPages,
        },
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }

  async obterPorId(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const produto = await produtosService.getProdutoById(id);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: produto,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }

  async obterPorCategoria(req: Request, res: Response): Promise<void> {
    try {
      const { categoria } = req.params;
      const { page = '1', pageSize = '24' } = req.query;

      const resultado = await produtosService.getProdutosByCategoria(
        categoria,
        parseInt(page as string),
        parseInt(pageSize as string)
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: resultado.data,
        pagination: {
          page: resultado.page,
          pageSize: resultado.pageSize,
          total: resultado.total,
          totalPages: resultado.totalPages,
        },
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }

  async obterPorSKU(req: Request, res: Response): Promise<void> {
    try {
      const { sku } = req.params;
      const produto = await produtosService.getProdutoBySKU(sku);

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: produto,
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }

  async buscar(req: Request, res: Response): Promise<void> {
    try {
      const { termo, page = '1', pageSize = '24' } = req.query;

      if (!termo) {
        res.status(400).json({
          success: false,
          error: 'Parâmetro "termo" é obrigatório',
        });
        return;
      }

      const resultado = await produtosService.searchProdutos(
        termo as string,
        parseInt(page as string),
        parseInt(pageSize as string)
      );

      res.status(HTTP_STATUS.OK).json({
        success: true,
        data: resultado.data,
        pagination: {
          page: resultado.page,
          pageSize: resultado.pageSize,
          total: resultado.total,
          totalPages: resultado.totalPages,
        },
      });
    } catch (error) {
      const { statusCode, message } = handleError(error);
      res.status(statusCode).json({
        success: false,
        error: message,
      });
    }
  }
}

export const produtosController = new ProdutosController();
