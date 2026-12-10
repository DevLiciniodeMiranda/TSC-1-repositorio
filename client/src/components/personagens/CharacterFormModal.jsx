import { useEffect, useState } from 'react';
import { AlertBanner } from '../ui/AlertBanner';
import { Button } from '../ui/Button';

export function CharacterFormModal({ aberto, personagemEdicao, onSubmit, onClose }) {
  const modoEdicao = Boolean(personagemEdicao);
  const [nome, setNome] = useState('');
  const [classe, setClasse] = useState('');
  const [erro, setErro] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setErro(null);
    if (personagemEdicao) {
      setNome(personagemEdicao.nome || '');
      setClasse(personagemEdicao.classe || '');
    } else {
      setNome('');
      setClasse('Guerreiro');
    }
  }, [aberto, personagemEdicao]);

  if (!aberto) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setErro(null);
    const detalhes = [];
    if (nome.trim().length < 2) detalhes.push('O nome deve ter pelo menos 2 caracteres.');
    if (classe.trim().length < 2) detalhes.push('A classe deve ter pelo menos 2 caracteres.');

    if (detalhes.length > 0) {
      setErro({ mensagem: 'Revise os campos do personagem.', detalhes });
      return;
    }

    setEnviando(true);
    try {
      await onSubmit({ nome: nome.trim(), classe: classe.trim() }, personagemEdicao?.id);
      onClose();
    } catch (err) {
      setErro({ mensagem: err.message, detalhes: err.detalhes || [] });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="nl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="char-form-title">
      <div className="nl-modal nl-modal--sm">
        <div className="nl-modal__header">
          <h3 id="char-form-title">
            {modoEdicao ? `Editar Personagem #${personagemEdicao.id}` : 'Criar Novo Personagem'}
          </h3>
          <button
            type="button"
            className="nl-icon-close"
            onClick={onClose}
            disabled={enviando}
            aria-label="Fechar"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="nl-modal__content nl-form-stack">
            {erro && (
              <AlertBanner
                tipo="error"
                titulo="Erro ao salvar personagem"
                mensagem={erro.mensagem}
                detalhes={erro.detalhes}
                onClose={() => setErro(null)}
              />
            )}

            <div className="nl-field">
              <label htmlFor="char-nome">Nome do Herói *</label>
              <input
                id="char-nome"
                type="text"
                placeholder="Ex: Lyra da Aurora"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                disabled={enviando}
                autoFocus
              />
            </div>

            <div className="nl-field">
              <label htmlFor="char-classe">Classe *</label>
              <input
                id="char-classe"
                type="text"
                placeholder="Ex: Mago, Guerreiro, Arqueiro"
                value={classe}
                onChange={(e) => setClasse(e.target.value)}
                disabled={enviando}
              />
            </div>
          </div>

          <div className="nl-modal__footer">
            <Button variant="ghost" onClick={onClose} disabled={enviando}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={enviando}>
              {enviando ? 'Salvando...' : modoEdicao ? 'Salvar' : 'Criar Personagem'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
