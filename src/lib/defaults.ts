import type { Configuracoes } from './types'

export const CONFIGURACOES_PADRAO: Omit<Configuracoes, 'userId'> = {
  tituloRelatorio: 'CRONOGRAMA DE ATIVIDADES',
  logoUrl: '',
  legendaAssinatura2: 'Assinatura do Responsável',
  legendaAssinatura3: 'Assinatura do Coordenador',
  responsavelPadrao: '',
  cnpjPadrao: '',
  valorHoraPadrao: 0,
  lembreteAtivo: false,
  horaLembrete: '08:00',
  lembretePush: false,
  lembreteEmail: false,
}
