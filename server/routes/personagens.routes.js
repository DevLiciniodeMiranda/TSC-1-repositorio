import { Router } from 'express';
import {
  atualizarPersonagemService,
  buscarPersonagemPorIdService,
  criarPersonagemService,
  listarPersonagensService,
  removerPersonagemService
} from '../services/personagens.service.js';

const router = Router();

router.get('/', (req, res, next) => {
  try {
    res.status(200).json(listarPersonagensService());
  } catch (err) {
    next(err);
  }
});

router.get('/:id', (req, res, next) => {
  try {
    res.status(200).json(buscarPersonagemPorIdService(req.params.id));
  } catch (err) {
    next(err);
  }
});

router.post('/', (req, res, next) => {
  try {
    res.status(201).json(criarPersonagemService(req.body));
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', (req, res, next) => {
  try {
    res.status(200).json(atualizarPersonagemService(req.params.id, req.body));
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', (req, res, next) => {
  try {
    res.status(200).json(removerPersonagemService(req.params.id));
  } catch (err) {
    next(err);
  }
});

export default router;