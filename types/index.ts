// Types for CEAD/UPM Contract Management System
import { ObjectId } from 'mongodb'

// ===================
// Contract Templates
// ===================

export type TipoTemplate = 'tutor_especialidade' | 'colaborador' | 'outro'

export type PlaceholderTipo = 'texto' | 'data' | 'numero' | 'lista' | 'tabela'

export interface PlaceholderDefinition {
  nome: string
  tipo: PlaceholderTipo
  obrigatorio: boolean
  descricao?: string
  valor_exemplo?: string
}

export interface ContractTemplate {
  _id?: ObjectId
  nome: string
  descricao?: string
  tipo: TipoTemplate
  html_content: string
  placeholders: PlaceholderDefinition[]
  versao: number
  activo: boolean
  created_at: Date
  updated_at: Date
}

// Sistema de placeholders padrao
export const PLACEHOLDERS_PADRAO: PlaceholderDefinition[] = [
  // Contrato
  { nome: 'numero_processo', tipo: 'texto', obrigatorio: true, descricao: 'Numero do processo', valor_exemplo: '001/CEAD/2024' },
  { nome: 'data_contrato', tipo: 'data', obrigatorio: true, descricao: 'Data do contrato', valor_exemplo: '15 de Janeiro de 2024' },
  { nome: 'ano_lectivo', tipo: 'texto', obrigatorio: true, descricao: 'Ano lectivo', valor_exemplo: '2024' },
  { nome: 'data_inicio', tipo: 'data', obrigatorio: false, descricao: 'Data de inicio do contrato' },
  { nome: 'data_fim', tipo: 'data', obrigatorio: false, descricao: 'Data de fim do contrato' },
  
  // Docente
  { nome: 'docente_nome', tipo: 'texto', obrigatorio: true, descricao: 'Nome completo do docente', valor_exemplo: 'Dr. Joao Manuel Silva' },
  { nome: 'docente_bi', tipo: 'texto', obrigatorio: true, descricao: 'Numero do BI do docente', valor_exemplo: '123456789A' },
  { nome: 'docente_nuit', tipo: 'texto', obrigatorio: true, descricao: 'NUIT do docente', valor_exemplo: '123456789' },
  { nome: 'docente_nivel', tipo: 'texto', obrigatorio: true, descricao: 'Nivel academico do docente', valor_exemplo: 'Mestre' },
  { nome: 'docente_nacionalidade', tipo: 'texto', obrigatorio: true, descricao: 'Nacionalidade do docente', valor_exemplo: 'Mocambicana' },
  { nome: 'docente_categoria', tipo: 'texto', obrigatorio: false, descricao: 'Categoria do docente' },
  
  // Assinante
  { nome: 'assinante_nome', tipo: 'texto', obrigatorio: true, descricao: 'Nome do assinante', valor_exemplo: 'Prof. Dr. Antonio Jose' },
  { nome: 'assinante_cargo', tipo: 'texto', obrigatorio: true, descricao: 'Cargo do assinante', valor_exemplo: 'Director do CEAD' },
  { nome: 'assinante_titulo', tipo: 'texto', obrigatorio: false, descricao: 'Titulo academico do assinante', valor_exemplo: 'Professor Catedratico' },
  
  // Instituicao
  { nome: 'instituicao_nome', tipo: 'texto', obrigatorio: true, descricao: 'Nome da instituicao', valor_exemplo: 'Universidade Pedagogica de Maputo' },
  { nome: 'instituicao_endereco', tipo: 'texto', obrigatorio: false, descricao: 'Endereco da instituicao' },
  { nome: 'numero_despacho', tipo: 'texto', obrigatorio: false, descricao: 'Numero do despacho de competencias' },
  
  // Tabelas e calculos
  { nome: 'tabela_modulos', tipo: 'tabela', obrigatorio: true, descricao: 'Tabela HTML de modulos/cadeiras' },
  { nome: 'total_horas', tipo: 'numero', obrigatorio: true, descricao: 'Total de horas contratadas', valor_exemplo: '120' },
  { nome: 'valor_hora', tipo: 'numero', obrigatorio: true, descricao: 'Valor por hora em MT', valor_exemplo: '500.00' },
  { nome: 'valor_total', tipo: 'numero', obrigatorio: true, descricao: 'Valor total bruto em MT', valor_exemplo: '60,000.00' },
]

export interface Instituicao {
  id: string
  nome: string
  logo_url?: string
  endereco?: string
  telefone?: string
  fax?: string
  numero_despacho?: string
  created_at: string
}

export interface Departamento {
  id: string
  nome: string
  sigla?: string
  descricao?: string
  logo_url?: string
  created_at: string
}

export interface Assinante {
  id: string
  nome_completo: string
  titulo?: string
  cargo: string
  departamento_id?: string
  departamento?: Departamento
  assinatura_url?: string
  activo: boolean
  created_at: string
}

export interface CentroRecursos {
  id: string
  nome: string
  is_campus_principal: boolean
  created_at: string
}

export type NivelAcademico = 'licenciado' | 'mestre' | 'doutorado'

export interface TabelaSalario {
  id: string
  nivel_academico: NivelAcademico
  valor_hora_mt: number
  bonus_conectividade_pct: number
  abono_dia_sem_pernoita: number
  abono_dia_com_pernoita: number
  updated_at: string
}

export type Semestre = 'I' | 'II' | 'I e II'

export interface Cadeira {
  id: string
  nome: string
  horas_contacto: number
  curso: string
  ano: number
  semestre: Semestre
  created_at: string
}

export interface Docente {
  id: string
  nome_completo: string
  bi_numero?: string
  nuit?: string
  nivel_academico: NivelAcademico
  nacionalidade: string
  categoria?: string
  email?: string
  telefone?: string
  created_at: string
}

export type EstadoContrato = 'rascunho' | 'gerado' | 'assinado' | 'visado' | 'arquivado'

export interface Contrato {
  id: string
  numero_processo?: string
  docente_id: string
  docente?: Docente
  assinante_id: string
  assinante?: Assinante
  departamento_id?: string
  departamento?: Departamento
  ano_lectivo: string
  data_contrato: string
  data_inicio?: string
  data_fim?: string
  total_horas?: number
  valor_hora_mt?: number
  valor_total_bruto?: number
  estado: EstadoContrato
  data_visto_ta?: string
  numero_visto_ta?: string
  observacoes?: string
  created_at: string
  updated_at: string
  cadeiras?: ContratoCadeira[]
}

export interface ContratoCadeira {
  id: string
  contrato_id: string
  cadeira_id: string
  cadeira?: Cadeira
  centro_recursos_id?: string
  centro_recursos?: CentroRecursos
  horas_override?: number
  created_at: string
}

export interface Clausula {
  id: string
  numero: number
  titulo: string
  conteudo: string
  activa: boolean
  versao: number
  created_at: string
}

// Helper types for forms
export interface ContratoFormData {
  numero_processo: string
  docente_id: string
  assinante_id: string
  departamento_id: string
  ano_lectivo: string
  data_contrato: string
  cadeiras: {
    cadeira_id: string
    centro_recursos_id: string
    horas_override?: number
  }[]
}

// Stats for dashboard
export interface DashboardStats {
  totalContratos: number
  contratosPendentes: number
  docentesActivos: number
  cadeirasCadastradas: number
}
