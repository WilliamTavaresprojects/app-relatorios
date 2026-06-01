export interface Relatorio {
  id: string
  userId: string
  responsavel: string
  cnpj: string
  mes: number
  ano: number
  valorPorHora: number
  numeroEmpenho: string
  status: 'Em andamento' | 'Finalizado'
  atividades: Atividade[]
  assinaturas: Assinatura[]
  createdAt: string
  updatedAt: string
}

export interface Atividade {
  id: string
  data: string
  descricao: string
  horas: number
}

export interface Assinatura {
  id: string
  nome: string
  cargo: string
}

export interface Configuracoes {
  userId: string
  tituloRelatorio: string
  logoUrl: string
  legendaAssinatura2: string
  legendaAssinatura3: string
  responsavelPadrao: string
  cnpjPadrao: string
  valorHoraPadrao: number
  lembreteAtivo: boolean
  horaLembrete: string
  lembretePush: boolean
  lembreteEmail: boolean
}
