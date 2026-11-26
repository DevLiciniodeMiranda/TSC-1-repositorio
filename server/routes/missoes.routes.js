import { Router } from 'express';
import {
  atualizarMissaoService,
  buscarMissaoPorIdService,
  criarMissaoService,
  listarMissoesService,
  removerMissaoService
} from '../services/missoes.service.js';

const router = Router();

router.get('/', (req, res, next) => {
  try {
    const resultado = listarMissoesService(req.query);
    res.status(200).json(resultado);
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    const resultado = buscarMissaoPorIdService(req.params.id);
    res.status(200).json(resultado);
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    const resultado = criarMissaoService(req.body);
    res.status(201).json(resultado);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', (req, res, next) => {
  try {
    const resultado = atualizarMissaoService(req.params.id, req.body);
    res.status(200).json(resultado);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    const resultado = removerMissaoService(req.params.id);
    res.status(200).json(resultado);
  } catch (err) {
    next(err);
  }
});

export default router;