export const FOCOS = [
  { valor: 'estudos', rotulo: 'Estudos' },
  { valor: 'academia', rotulo: 'Academia' },
  { valor: 'nextlevel', rotulo: 'Hard (NextLevel)' }
];

export const DIFICULDADES = [
  { valor: 'facil', rotulo: 'Fácil', xp: 15, ouro: 10 },
  { valor: 'medio', rotulo: 'Médio', xp: 25, ouro: 15 },
  { valor: 'dificil', rotulo: 'Difícil', xp: 40, ouro: 25 }
];

export const STATUS_MISSAO = [
  { valor: 'pendente', rotulo: 'Pendente' },
  { valor: 'concluida', rotulo: 'Concluída' },
  { valor: 'falhada', rotulo: 'Falhada' }
];

export function obterRotuloFoco(valor) {
  return FOCOS.find((item) => item.valor === valor)?.rotulo ?? valor;
}

export function obterRotuloDificuldade(valor) {
  return DIFICULDADES.find((item) => item.valor === valor)?.rotulo ?? valor;
}

export function obterRotuloStatus(valor) {
  return STATUS_MISSAO.find((item) => item.valor === valor)?.rotulo ?? valor;
}

export function obterRecompensaPorDificuldade(valor) {
  const encontrada = DIFICULDADES.find((item) => item.valor === valor);
  return encontrada ? { xp: encontrada.xp, ouro: encontrada.ouro } : { xp: 15, ouro: 10 };
}

export function formatarDataHora(textoData) {
  if (!textoData) return '—';
  const normalizada = textoData.includes('T') ? textoData : `${textoData.replace(' ', 'T')}Z`;
  const data = new Date(normalizada);
  if (Number.isNaN(data.getTime())) return textoData;
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short'
  }).format(data);
}

export function calcularProgressoNivel(xp = 0, nivel = 1) {
  const metaNivel = Math.max(100, nivel * 100);
  const percentual = Math.min(100, Math.round((xp / metaNivel) * 100));
  return { metaNivel, percentual };
}
