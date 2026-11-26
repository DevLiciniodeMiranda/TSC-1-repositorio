export class AppError extends Error {
  constructor(status, mensagem, detalhes = []) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

export function traduzirErroBanco(err) {
  if (err instanceof AppError) {
    return err;
  }

  if (err && typeof err.code === 'string') {
    if (err.code === 'SQLITE_CONSTRAINT_FOREIGNKEY') {
      return new AppError(400, 'Referência inválida: o personagem informado não existe.', []);
    }
    if (err.code === 'SQLITE_CONSTRAINT_CHECK' || err.code === 'SQLITE_CONSTRAINT_NOTNULL') {
      return new AppError(400, 'Violação de restrição no banco de dados.', [err.message]);
    }
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return new AppError(409, 'Registro duplicado no banco de dados.', []);
    }
    if (err.code.startsWith('SQLITE_')) {
      return new AppError(500, 'Erro de persistência no banco de dados.', []);
    }
  }

  return new AppError(500, 'Erro interno no servidor da API.', []);
}