/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ConditionEC = 'Ativo' | 'Inativo';

export type EntryPeriodicity = 'Diária' | 'Semanal' | 'Mensal' | 'Anual' | 'Raramente';

export type IndividualFrequency = 'diário' | 'semanal' | 'mensal' | 'anual' | 'raramente';

export const INDIVIDUAL_FREQUENCY_OPTIONS: IndividualFrequency[] = [
  'diário',
  'semanal',
  'mensal',
  'anual',
  'raramente'
];

export type GeometryType = 
  | 'Cilíndrico Vertical'
  | 'Cilíndrico Horizontal'
  | 'Retangular / Cúbico'
  | 'Cônico'
  | 'Esférico'
  | 'Irregular';

export interface LotoPoint {
  id: string;
  type: 'Elétrico' | 'Elétrico CCM' | 'Mecânico' | 'Pneumático' | 'Outros';
  checked: boolean;
  notes: string;
  photoUrl?: string;
  photoDate?: string;
}

export const UNIT_OPTIONS = [
  'Industria',
  'ADM',
  'Agrícola',
  'GMA',
  'Posto de combustível',
  'Unidade de empacotamento'
] as const;

export type UnitType = typeof UNIT_OPTIONS[number];

export interface ConfinedSpace {
  id: string;
  // 1. Cabeçalho e Identificação do EC
  name: string; // Ex: Cozedor de Massa B
  multiplesQuantity: number; // Quantidade de Boca de visitas
  condition: ConditionEC;
  unit?: string; // Industria, ADM, Agrícola, GMA, Posto de combustível, Unidade de empacotamento
  sector?: string; // Setor específico
  unitSector: string; // Ex: Fabricação de Açúcar (ou Unidade - Setor)
  location: string; // Ex: Prédio da Evaporação - Piso 3
  equipmentTag: string; // Ex: COZ-MB-02
  surveyDate: string; // YYYY-MM-DD
  // 1. Responsável Elaboração (SST)
  inspectorName: string; // Responsável Elaboração (SST) - Nome
  inspectorRegistration?: string; // Registro / Cargo (ex: Téc. Seg. Trabalho / MTE)

  // 2. Responsável Técnico de espaço confinado (SST)
  technicalResponsibleName?: string; // Nome do Responsável Técnico de espaço confinado (SST)
  technicalResponsibleRegistration?: string; // Registro Profissional (CREA / CAU / MTE)
  
  // 3. Responsável da área pelo levantamento/ acompanhamento
  areaResponsibleName?: string; // Nome
  areaResponsibleRole?: string; // Função

  // 4. Gestor da área
  areaManagerName?: string; // Nome
  areaManagerRole?: string; // Função

  mainPhotoUrl?: string; // Foto de identificação

  // 2. Conteúdo, Finalidade e Acesso
  contentPurpose: string; // Ex: Cristalizar o xarope, transformar em açúcar
  accessReasons: string[]; // Limpeza Manual, Solda Elétrica, etc.
  accessReasonOther?: string;
  accessReasonFrequencies?: Record<string, IndividualFrequency>;
  entryPeriodicity: EntryPeriodicity;
  chemicalInvolved: boolean;
  chemicalProductName?: string;
  fispqLocation?: string;

  // 3. Descrição, Estrutura e LOTO
  description: string;
  sketchDataUrl?: string; // Desenho / Croqui gerado no celular
  attachedEquipments: string; // Ex: Agitador helicoidal, válvulas borboleta pneumáticas
  isSignposted: boolean; // Sim / Não
  structureMaterials: string[]; // Metal, Fibra de Vidro, Polipropileno, PVC, Outros
  structureMaterialOther?: string;
  lotoPoints: LotoPoint[];

  // 4. Dimensões e Características Físicas
  heightMeters: number;
  widthMeters: number;
  lengthMeters: number;
  geometry: GeometryType;
  volumeM3: number;
  volumeAutoCalculated: boolean;
  bvUpperDiameterMeters: number; // Boca de Visita Superior
  bvLowerDiameterMeters: number; // Boca de Visita Inferior
  bvQuantity: number;
  signageTypes: string[]; // PVC comum, Adesivo Alta temperatura, etc.
  signageTypeOther?: string;
  lightingType: string; // Externa, Interna, Ambas, Iluminação de Segurança 12V / 24V
  externalRisks: string[]; // Animais Peçonhentos, Queda, Batida contra, etc.
  externalRisksOther?: string;
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsAccuracyMeters?: number;
  gpsAddressHint?: string;
  generalObservations: string;

  // Bloco Completo de Identificação do Espaço Confinado (NR 33 Itens 33.3 e 33.4)
  identificationModule?: ConfinedSpaceIdentificationModule;

  // Metadados de Descaracterização (quando descaracterizado via SMS-F001)
  isDecharacterized?: boolean;
  decharacterizationId?: string;
  decharacterizationDate?: string;

  // Metadados do Sistema
  createdAt: string;
  updatedAt: string;
  syncStatus: 'synced' | 'pending';
}

// ====================================================================
// TIPOS DO MÓDULO DE IDENTIFICAÇÃO DE ESPAÇO CONFINADO (BLOCOS 1 A 5)
// ====================================================================

export interface AtmosphericLimits {
  o2MinPercent: number; // 19.5
  o2MaxPercent: number; // 23.0
  lelMaxPercent: number; // 0
  h2sPpmLimit: number; // 8 (NR-15) ou 10 (NIOSH)
  coPpmLimit: number; // 25 (ACGIH) ou 39 (NR-15)
  chemicalsDescription?: string;
}

export type ThermalCondition = 'Calor / Vapor' | 'Frio' | 'Normal';

export interface EnvironmentalRiskMatrix {
  fisicos: string[]; // Ruído, Calor, Vibração, Umidade, Radiações, etc.
  quimicos: string[]; // Fumos, Gases, Vapores, Poeiras, etc.
  biologicos: string[]; // Vírus, Bactérias, Fungos, etc.
  ergonomicos: string[]; // Esforço físico, Levantamento de peso, Postura inadequada, Repetitividade
  mecanicosAcidentes: string[]; // Queda de nível, Queda de altura, Choque elétrico, Arranjo inadequado, Caldo quente/queimaduras, Trânsito
}

export interface SpecialPermits {
  alturaMaior2m: boolean;
  trabalhoAQuente: boolean;
  outros: boolean;
  outrosDescricao?: string;
}

export type AccessPeriodicitySeason = 'Safra' | 'Entressafra' | 'Eventual';

export interface AuthorizedServiceItem {
  serviceName: string;
  requiredWorkersCount: number;
  authorized: boolean;
  roleSpecialty?: string;
}

export interface SpecialEquipmentSystem {
  communication: string[]; // 'Verbal', 'Rádio HT'
  ventilation: string[]; // 'Insuflador', 'Exaustor'
  lighting: string[]; // 'Tensão reduzida (24V)', 'À prova de explosão (Ex)', 'Refletores externos'
  airSupplyLifeline: string[]; // 'Sistema de Ar Mandado', 'Linha de vida', 'Sistema de Resgate'
}

export interface AccessAnchorageTechniques {
  techniques: string[]; // 'BV lateral com plataforma/andaime', 'Acesso vertical por escada fixa/móvel', 'Acesso por corda', 'Tripé/Monopé', etc.
  notes?: string;
}

export interface LotoDetailedProcedure {
  valvulasABloquear: string;
  necessidadeRaqueteamento: boolean;
  raqueteamentoDescricao?: string;
  travamentoPainelEletrico: boolean;
  integracaoCOI: boolean;
  painelEletricoTag?: string;
}

export interface SafeEntryStepChecklist {
  lockoutFeito: boolean;
  drenagemDespressurizacao: boolean;
  testeAtmosfericoSupervisor: boolean;
  instalacaoExaustaoInsuflacao: boolean;
  iluminacao24VInstalada: boolean;
  liberacaoPet: boolean;
  autorizacaoEntrada: boolean;
}

export interface SafeExitStepChecklist {
  desocupacaoTotal: boolean;
  retiradaMateriaisFerramentas: boolean;
  retiradaIluminacaoEquipamentos: boolean;
  retiradaBloqueiosLoto: boolean;
  baixaPetEncerramento: boolean;
}

export interface RescuePlanDetails {
  cenario1InteriorSemTrauma: boolean;
  cenario1Tecnica: string;
  cenario2SuspeitaTrauma: boolean;
  cenario2Tecnica: string;
  cenario3TetoCostado: boolean;
  cenario3Tecnica: string;
  equipamentosMinimos: string[];
  tempoRespostaMetaMinutos: number;
  telefonesEmergencia: {
    equipeMedica: string;
    centralEmergenciaCAE: string;
    radioCanalSST: string;
  };
}

export interface ConfinedSpaceIdentificationModule {
  atmosphericLimits: AtmosphericLimits;
  thermalCondition: ThermalCondition;
  environmentalRisks: EnvironmentalRiskMatrix;
  specialPermits: SpecialPermits;
  accessPeriodicitySeason: AccessPeriodicitySeason;
  authorizedServices: AuthorizedServiceItem[];
  specialEquipment: SpecialEquipmentSystem;
  accessAnchorage: AccessAnchorageTechniques;
  requiredEpiEpc: string[];
  lotoDetailed: LotoDetailedProcedure;
  safeEntrySteps: SafeEntryStepChecklist;
  safeExitSteps: SafeExitStepChecklist;
  rescuePlan: RescuePlanDetails;
}

// ====================================================================
// CADASTRO DE RESPONSÁVEL TÉCNICO E REPRESENTANTE LEGAL (NR 33)
// ====================================================================

export interface PersonRegistration {
  matricula: string;
  cpf: string;
  nome: string;
  cargo: string;
  registroProfissional: string; // Ex: CREA 148920/D, MTE 0048219-SP, etc.
  signatureUrl?: string; // Assinatura digital (canvas ou upload de imagem)
  signatureDate?: string;
}

export interface TechnicalResponsibleRecord {
  id: string;
  // Período de Responsabilidade
  startDate: string; // Data de Início (YYYY-MM-DD)
  endDate: string; // Data de Término (YYYY-MM-DD)
  isCurrent: boolean; // Se é a nomeação formal atualmente vigente
  status: 'Vigente' | 'Encerrado' | 'Em Análise';
  artNumber: string; // Anotação de Responsabilidade Técnica (ART)
  notes?: string;

  // Responsável Técnico de espaço confinado (SST)
  technicalResponsible: PersonRegistration;

  // Representante legal da empresa
  legalRepresentative: PersonRegistration;

  // Documento escaneado assinado fisicamente (PDF ou imagem)
  scannedPdf?: {
    fileName: string;
    fileSize: string;
    uploadDate: string;
    dataUrl: string; // Base64 dataUrl para visualização in-app e download
  };

  createdAt: string;
  updatedAt: string;
}

export const ACCESS_REASON_OPTIONS = [
  'Limpeza Manual',
  'Limpeza com Hidrojato',
  'Solda Elétrica',
  'Soldas Especiais',
  'Reparos Elétricos',
  'Impermeabilização',
  'Manutenção',
  'Inspeção Visual',
  'Oxicorte',
  'Reparos Mecânicos',
  'Limpeza com Prod. Químico',
  'Outros',
] as const;

export const STRUCTURE_OPTIONS = [
  'Metal (Aço Carbono / Inox)',
  'Fibra de Vidro (PRFV)',
  'Polipropileno',
  'PVC',
  'Alvenaria / Concreto',
  'Outros',
] as const;

export const SIGNAGE_OPTIONS = [
  'PVC comum (fotoluminescente)',
  'PVC Alta temperatura',
  'Adesivo comum',
  'Adesivo Alta temperatura',
  'Placa Metálica com relevo',
  'Outros',
] as const;

export const EXTERNAL_RISKS_OPTIONS = [
  'Queda com diferença de nível',
  'Batida contra estruturas',
  'Exposição a intempéries / Calor extremo',
  'Animais Peçonhentos / Vetores',
  'Ruído excessivo de equipamentos vizinhos',
  'Atmosferas explosivas ou tóxicas adjacentes',
  'Outros',
] as const;

// ====================================================================
// MÓDULO DE DESCARACTERIZAÇÃO DE ESPAÇO CONFINADO (SMS-F001-REV00)
// ====================================================================

export interface DigitalSignature {
  name: string;
  role: string;
  registration?: string; // CREA / MTE / Matrícula
  date: string;
  signatureDataUrl?: string; // Imagem vetorial/Base64 da assinatura coletada na tela touch
}

export interface DecharacterizationCriteria {
  // Pilar 1: Projetado para ocupação humana contínua?
  designedForContinuousHumanOccupancy: boolean;
  commentContinuousOccupancy: string;

  // Pilar 2: Possui meios limitados de entrada e saída?
  hasLimitedEntryExit: boolean;
  commentLimitedEntryExit: string;

  // Pilar 3: Existe ou possa existir atmosfera perigosa?
  hasDangerousAtmosphere: boolean;
  commentDangerousAtmosphere: string;

  // Trava de Segurança Obrigatória (NR 33 item 33.2.2.2):
  // Risco de armazenagem de material com potencial para engolfar ou afogar o trabalhador?
  hasEngulfmentRisk: boolean;
  commentEngulfmentRisk: string;
}

export type DecharUnit = 
  | 'ADM' 
  | 'Industria' 
  | 'Agrícola' 
  | 'GMA' 
  | 'Posto de combustível' 
  | 'Empacotamento';

export interface DecharacterizationForm {
  id: string;
  documentCode: 'SMS-F001-REV00';
  company: string;
  unidade?: DecharUnit;
  sector: string;
  equipmentTag: string;
  confinedSpaceLocation: string;
  applicantName: string;
  surveyDateTime: string;
  confinedSpaceId?: string;

  criteria: DecharacterizationCriteria;

  // Planos de Ação Requeridos
  actionPlanPopRequired: boolean;
  actionPlanPopNotes?: string;
  actionPlanAprPtRequired: boolean;
  actionPlanAprPtNotes?: string;

  // 3 Assinaturas Digitais Obrigatórias
  technicalResponsible: DigitalSignature;
  safetyTechnician: DigitalSignature;
  areaManager: DigitalSignature;

  // 2 Imagens Fotográficas do Espaço Confinado
  photo1Url?: string; // Foto 1: Entrada / Boca de Visita (Acesso Externo)
  photo2Url?: string; // Foto 2: Interior / Visão Geral do Espaço

  formalDeclarationText: string;
  status: 'Descaracterizado' | 'Em Análise' | 'Bloqueado por Engolfamento';
  createdAt: string;
  updatedAt: string;
}

