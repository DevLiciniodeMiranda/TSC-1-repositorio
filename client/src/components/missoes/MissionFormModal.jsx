import { useEffect, useState } from 'react';
import {
  DIFICULDADES,
  FOCOS,
  STATUS_MISSAO,
  obterRecompensaPorDificuldade
} from '../../utils/formatters';
import { AlertBanner } from '../ui/AlertBanner';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

export function MissionFormModal({
  aberto,
  missaoEdicao,
  personagens,
  personagemPadraoId,
  onSubmit,
  onClose
}) {
  const modoEdicao = Boolean(missaoEdicao);

  const [titulo, setTitulo] = useState('');
  const [personagemId, setPersonagemId] = useState('');
  const [foco, setFoco] = useState('estudos');
  const [dificuldade, setDificuldade] = useState('medio');
  const [status, setStatus] = useState('pendente');
  const [erroFormulario, setErroFormulario] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    setErroFormulario(null);
    if (missaoEdicao) {
      setTitulo(missaoEdicao.titulo || '');
      setPersonagemId(String(missaoEdicao.personagem_id || ''));
      setFoco(missaoEdicao.foco || 'estudos');
      setDificuldade(missaoEdicao.dificuldade || 'facil');
      setStatus(missaoEdicao.status || 'pendente');
    } else {
      setTitulo('');
      setPersonagemId(String(personagemPadraoId || personagens[0]?.id || ''));
      setFoco('estudos');
      setDificuldade('medio');
      setStatus('pendente');
    }
  }, [aberto, missaoEdicao, personagemPadraoId, personagens]);

  if (!aberto) return null;

  const recompensa = obterRecompensaPorDificuldade(dificuldade);

  async function handleSubmit(event) {
    event.preventDefault();
    setErroFormulario(null);

    const tituloLimpo = titulo.trim();
    const detalhesLocal = [];

    if (tituloLimpo.length < 3) {
      detalhesLocal.push('O título da missão deve ter pelo menos 3 caracteres.');
    }
    if (!modoEdicao && (!personagemId || Number(personagemId) <= 0)) {
      detalhesLocal.push('Selecione um personagem válido para vincular a missão.');
    }

    if (detalhesLocal.length > 0) {
      setErroFormulario({
        mensagem: 'Revise os campos do formulário antes de enviar.',
        detalhes: detalhesLocal
      });
      return;
    }

    setEnviando(true);
    try {
      const payload = modoEdicao
        ? { titulo: tituloLimpo, foco, dificuldade, status }
        : {
            personagem_id: Number(personagemId),
            titulo: tituloLimpo,
            foco,
            dificuldade,
            status
          };

      await onSubmit(payload, missaoEdicao?.id);
      onClose();
    } catch (err) {
      setErroFormulario({
        mensagem: err.message || 'Erro ao salvar a missão.',
        detalhes: err.detalhes || []
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="nl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="form-mission-title">
      <div className="nl-modal">
        <div className="nl-modal__header">
          <h3 id="form-mission-title">
            {modoEdicao ? `Editar Missão #${missaoEdicao.id}` : 'Forjar Nova Missão'}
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
            {erroFormulario && (
              <AlertBanner
                tipo="error"
                titulo="Não foi possível salvar"
                mensagem={erroFormulario.mensagem}
                detalhes={erroFormulario.detalhes}
                onClose={() => setErroFormulario(null)}
              />
            )}

            <div className="nl-field">
              <label htmlFor="missao-titulo">Título da Missão *</label>
              <input
                id="missao-titulo"
                type="text"
                placeholder="Ex: Estudar Hooks do React por 1h"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                disabled={enviando}
                autoFocus
              />
              <small className="nl-help">Mínimo de 3 caracteres.</small>
            </div>

            {!modoEdicao && (
              <div className="nl-field">
                <label htmlFor="missao-personagem">Personagem Responsável *</label>
                <select
                  id="missao-personagem"
                  value={personagemId}
                  onChange={(e) => setPersonagemId(e.target.value)}
                  disabled={enviando}
                >
                  {personagens.length === 0 && (
                    <option value="">Nenhum personagem cadastrado</option>
                  )}
                  {personagens.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.nome} — {p.classe} (Nível {p.nivel})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="nl-form-row">
              <div className="nl-field">
                <label htmlFor="missao-foco">Foco da Jornada</label>
                <select
                  id="missao-foco"
                  value={foco}
                  onChange={(e) => setFoco(e.target.value)}
                  disabled={enviando}
                >
                  {FOCOS.map((item) => (
                    <option key={item.valor} value={item.valor}>
                      {item.rotulo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="nl-field">
                <label htmlFor="missao-dificuldade">Dificuldade</label>
                <select
                  id="missao-dificuldade"
                  value={dificuldade}
                  onChange={(e) => setDificuldade(e.target.value)}
                  disabled={enviando}
                >
                  {DIFICULDADES.map((item) => (
                    <option key={item.valor} value={item.valor}>
                      {item.rotulo} (+{item.xp} XP / +{item.ouro} Ouro)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="nl-field">
              <label htmlFor="missao-status">Status</label>
              <select
                id="missao-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                disabled={enviando}
              >
                {STATUS_MISSAO.map((item) => (
                  <option key={item.valor} value={item.valor}>
                    {item.rotulo}
                  </option>
                ))}
              </select>
            </div>

            <div className="nl-reward-preview">
              <span>Recompensa prevista pela dificuldade:</span>
              <Badge variant="gold">
                +{recompensa.xp} XP • +{recompensa.ouro} Ouro
              </Badge>
            </div>
          </div>

          <div className="nl-modal__footer">
            <Button variant="ghost" onClick={onClose} disabled={enviando}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" loading={enviando}>
              {enviando
                ? 'Salvando...'
                : modoEdicao
                  ? 'Salvar Alterações'
                  : 'Criar Missão'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
