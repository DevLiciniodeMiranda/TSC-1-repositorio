import { useEffect, useState } from 'react';
import { buscarMissaoPorId } from '../../services/api';
import {
  formatarDataHora,
  obterRotuloDificuldade,
  obterRotuloFoco,
  obterRotuloStatus
} from '../../utils/formatters';
import { AlertBanner } from '../ui/AlertBanner';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { LoadingState } from '../ui/LoadingState';

export function MissionDetailModal({ missaoId, onClose, onEditar, onExcluir }) {
  const [missao, setMissao] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState(null);

  useEffect(() => {
    if (!missaoId) return undefined;
    let cancelado = false;

    async function carregarDetalhe() {
      setCarregando(true);
      setErro(null);
      try {
        const resposta = await buscarMissaoPorId(missaoId);
        if (!cancelado) {
          setMissao(resposta.dados);
        }
      } catch (err) {
        if (!cancelado) {
          setErro({ mensagem: err.message, detalhes: err.detalhes || [] });
        }
      } finally {
        if (!cancelado) {
          setCarregando(false);
        }
      }
    }

    carregarDetalhe();
    return () => {
      cancelado = true;
    };
  }, [missaoId]);

  if (!missaoId) return null;

  return (
    <div className="nl-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="detail-title">
      <div className="nl-modal">
        <div className="nl-modal__header">
          <h3 id="detail-title">Detalhes da Missão #{missaoId}</h3>
          <button type="button" className="nl-icon-close" onClick={onClose} aria-label="Fechar">
            ✕
          </button>
        </div>

        <div className="nl-modal__content">
          {carregando && <LoadingState mensagem="Buscando detalhes via GET /api/missoes/:id..." compacto />}

          {!carregando && erro && (
            <AlertBanner
              tipo="error"
              titulo="Falha ao carregar missão"
              mensagem={erro.mensagem}
              detalhes={erro.detalhes}
            />
          )}

          {!carregando && !erro && missao && (
            <div className="nl-detail-grid">
              <div className="nl-detail-hero">
                <h4>{missao.titulo}</h4>
                <div className="nl-mission-card__badges">
                  <Badge variant={missao.status}>{obterRotuloStatus(missao.status)}</Badge>
                  <Badge variant="primary">{obterRotuloFoco(missao.foco)}</Badge>
                  <Badge variant={missao.dificuldade}>
                    {obterRotuloDificuldade(missao.dificuldade)}
                  </Badge>
                </div>
              </div>

              <dl className="nl-detail-list">
                <div>
                  <dt>ID no Banco (SQLite)</dt>
                  <dd>#{missao.id}</dd>
                </div>
                <div>
                  <dt>Personagem Vinculado</dt>
                  <dd>
                    {missao.personagem_nome} (ID #{missao.personagem_id})
                  </dd>
                </div>
                <div>
                  <dt>Recompensa de Experiência</dt>
                  <dd>+{missao.recompensa_xp} XP</dd>
                </div>
                <div>
                  <dt>Recompensa em Ouro</dt>
                  <dd>+{missao.recompensa_ouro} moedas</dd>
                </div>
                <div>
                  <dt>Data de Criação</dt>
                  <dd>{formatarDataHora(missao.criado_em)}</dd>
                </div>
                <div>
                  <dt>Endpoint Consultado</dt>
                  <dd>
                    <code>GET /api/missoes/{missao.id}</code>
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>

        <div className="nl-modal__footer">
          <Button variant="ghost" onClick={onClose}>
            Fechar
          </Button>
          {missao && (
            <>
              <Button
                variant="danger"
                onClick={() => {
                  onClose();
                  onExcluir(missao);
                }}
              >
                Excluir
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onEditar(missao);
                }}
              >
                Editar Missão
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
