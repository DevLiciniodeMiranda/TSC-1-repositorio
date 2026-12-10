export function MissionSummary({ missoes }) {
  const total = missoes.length;
  const pendentes = missoes.filter((m) => m.status === 'pendente').length;
  const concluidas = missoes.filter((m) => m.status === 'concluida').length;
  const xpConquistado = missoes
    .filter((m) => m.status === 'concluida')
    .reduce((acc, m) => acc + Number(m.recompensa_xp || 0), 0);

  const cards = [
    { label: 'Missões listadas', valor: total, destaque: 'primary' },
    { label: 'Pendentes', valor: pendentes, destaque: 'warning' },
    { label: 'Concluídas', valor: concluidas, destaque: 'success' },
    { label: 'XP conquistado', valor: `${xpConquistado} XP`, destaque: 'gold' }
  ];

  return (
    <section className="nl-summary-grid" aria-label="Resumo das missões">
      {cards.map((card) => (
        <div key={card.label} className={`nl-stat-card nl-stat-card--${card.destaque}`}>
          <span className="nl-stat-card__label">{card.label}</span>
          <strong className="nl-stat-card__value">{card.valor}</strong>
        </div>
      ))}
    </section>
  );
}
