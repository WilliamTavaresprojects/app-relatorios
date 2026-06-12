export type Empresa = 'camaqua' | 'chuvisca'

export const EMPRESAS: Empresa[] = ['camaqua', 'chuvisca']
export const NOME_EMPRESA: Record<Empresa, string> = {
  camaqua: 'Camaquã',
  chuvisca: 'Chuvisca',
}

export interface Relatorio {
  id: string
  userId: string
  empresa: Empresa
  responsavel: string
  cnpj: string
  mes: number
  ano: number
  valorPorHora: number
  numeroEmpenho: string
  status: 'Em andamento' | 'Finalizado'
  atividades: Atividade[]
  assinaturas: Assinatura[]
  tituloRelatorio?: string
  logoUrl?: string
  legendaAssinatura2?: string
  legendaAssinatura3?: string
  createdAt: string
  updatedAt: string
}

export interface Atividade {
  id: string
  data: string
  descricao: string
  horas: string
}

export interface Assinatura {
  id: string
  nome: string
  cargo: string
}

export interface DadosEmpresa {
  logoUrl: string
  responsavelPadrao: string
  cnpjPadrao: string
  valorHoraPadrao: number
  numeroEmpenhoPadrao: string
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
  camaqua: DadosEmpresa
  chuvisca: DadosEmpresa
  lembreteAtivo: boolean
  horaLembrete: string
  lembretePush: boolean
  lembreteEmail: boolean
}
