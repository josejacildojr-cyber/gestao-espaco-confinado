/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface RevisionRecord {
  id: string;
  revisionNumber: string; // e.g. "Rev. 04"
  date: string;
  author: string;
  authorRole: string;
  technicalResponsible: string;
  technicalResponsibleRole: string;
  descriptionOfChanges: string;
  status: 'Vigente' | 'Aprovado' | 'Em Revisão' | 'Histórico';
  scopeOrSection?: string;
  approvalDate?: string;
}

export interface RiskItem {
  id: string;
  category: 'Físico' | 'Químico' | 'Biológico' | 'Ergonômico' | 'Mecânico / Acidente' | 'Atmosférico';
  hazard: string; // Perigo / Fonte geradora
  consequence: string; // Efeito / Consequência
  initialRiskLevel: 'Baixo' | 'Médio' | 'Alto' | 'Crítico';
  controlMeasures: string[]; // Medidas Preventivas / EPCs
  requiredPPE: string[]; // EPIs aplicáveis
  residualRiskLevel: 'Baixo' | 'Médio' | 'Controlado';
}

export type AreaKey = 'Adm' | 'Industria' | 'Agricola' | 'GMA' | 'Posto de combustível' | 'Unidade de empacotamento';

export interface AreaRiskAssessment {
  areaKey: AreaKey;
  areaName: string;
  code: string;
  description: string;
  typicalEquipment: string[];
  criticalAtmosphericLimits: {
    gas: string;
    safeRange: string;
    actionThreshold: string;
  }[];
  risks: RiskItem[];
  revisions: RevisionRecord[];
}

export interface ProcedureDocument {
  code: string;
  title: string;
  subtitle: string;
  currentRevision: string;
  lastUpdated: string;
  nextReviewDate: string;
  technicalResponsible: string;
  sstResponsible: string;
  objectives: string[];
  mandatorySteps: {
    stage: '1. Pré-Entrada & Liberação' | '2. Execução dos Trabalhos' | '3. Conclusão & Encerramento';
    items: string[];
  }[];
  goldenRules: string[];
  revisions: RevisionRecord[];
}

export interface ProgramDocument {
  code: string;
  title: string;
  subtitle: string;
  currentRevision: string;
  lastUpdated: string;
  coordinator: string;
  technicalResponsible: string;
  pillars: {
    title: string;
    description: string;
    metrics: string;
    status: 'Conforme' | 'Em Andamento' | 'Programado';
  }[];
  auditSchedule: {
    quarter: string;
    focus: string;
    status: string;
    auditor: string;
  }[];
  revisions: RevisionRecord[];
}

export interface TechnicalLetterDocument {
  code: string;
  title: string;
  subtitle: string;
  currentRevision: string;
  issueDate: string;
  validUntil: string;
  technicalResponsible: string;
  technicalResponsibleRole: string;
  technicalResponsibleMatricula?: string;
  technicalResponsibleCpf?: string;
  technicalResponsibleRegistro?: string;
  artNumber: string;
  sstResponsible: string;
  sstResponsibleRole: string;
  legalCompany: string;
  companyCnpj: string;
  companyUnit: string;
  legalRepresentative: string;
  legalRepresentativeRole?: string;
  legalRepresentativeMatricula?: string;
  legalRepresentativeCpf?: string;
  legalRepresentativeRegistro?: string;
  legalBasis: string;
  duties: string[];
  signatureUrlRT?: string;
  signatureDateRT?: string;
  signatureUrlLegal?: string;
  signatureDateLegal?: string;
  scannedPdf?: {
    fileName: string;
    fileSize: string;
    uploadDate: string;
    dataUrl: string;
  };
  revisions: RevisionRecord[];
}

export interface DecharacterizationControlDocument {
  code: string;
  title: string;
  subtitle: string;
  currentRevision: string;
  lastUpdated: string;
  nextReviewDate: string;
  technicalResponsible: string;
  sstResponsible: string;
  regulatoryCriteria: {
    rule: string;
    description: string;
    mandatoryRequirement: string;
  }[];
  signatoriesRequirement: string[];
  revisions: RevisionRecord[];
}

export const INITIAL_TECHNICAL_LETTER: TechnicalLetterDocument = {
  code: 'C-RT-SST-033/2026',
  title: 'Carta de Designação do Responsável Técnico de Espaço Confinado',
  subtitle: 'Indicação e Nomeação Formal de Responsabilidade Técnica perante a Portaria MTP 1.690 / NR 33 (subitem 33.3.1)',
  currentRevision: 'Rev. 02',
  issueDate: '10/01/2026',
  validUntil: '10/01/2027',
  technicalResponsible: 'José Jacildo',
  technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho - CREA 118492/D',
  artNumber: 'ART CREA-SP nº 2401829103821',
  sstResponsible: 'José Jacildo',
  sstResponsibleRole: 'Técnico de Segurança do Trabalho - MTE 0048219-SP',
  legalCompany: 'UISA Bioenergia S/A',
  companyCnpj: '04.281.942/0001-19',
  companyUnit: 'Complexo Agroindustrial UISA',
  legalRepresentative: 'Diretoria Executiva de Operações & Gente e Gestão UISA',
  legalBasis: 'Portaria MTP 1.690, NR-33 item 33.3.1 alínea "a" (Designação Formal Obrigatória)',
  duties: [
    'Identificar os espaços confinados existentes em todas as unidades do complexo UISA e manter permanentemente atualizado o Cadastro Geral do Inventário de Espaços Confinados.',
    'Adaptar o modelo corporativo de Permissão de Entrada e Trabalho (PET) e emitir as diretrizes técnicas mandatórias para sua emissão, acompanhamento e encerramento.',
    'Elaborar, homologar e manter revisados os Procedimentos Operacionais Padrão (SST.NP-027) e os Planos de Atendimento a Emergências e Resgate Industrial em Espaços Confinados.',
    'Indicar, coordenar e homologar a matriz de capacitação dos Supervisores de Entrada (40h), Vigias (16h) e Trabalhadores Autorizados (16h), bem como os reciclagens periódicas anuais.',
    'Coordenar o Programa de Gestão de Espaços Confinados (PEC) e assegurar a execução e auditoria dos simulados semestrais de resgate técnico com a Brigada de Emergência.',
    'Analisar, emitir parecer técnico circunstanciado e subscrever as Fichas de Descaracterização de Espaço Confinado (SMS-F001) em conjunto com o Responsável da Área e Gestor da Área.',
    'Determinar a imediata interrupção e evacuação de qualquer espaço confinado sempre que for constatada condição de risco grave e iminente ou falha nos sistemas de controle.',
  ],
  revisions: [
    {
      id: 'crt-rev-02',
      revisionNumber: 'Rev. 02',
      date: '10/01/2026',
      author: 'José Jacildo',
      authorRole: 'Responsável Elaboração (SST) - TST MTE 0048219-SP',
      technicalResponsible: 'José Jacildo',
      technicalResponsibleRole: 'Responsável Técnico (SST) - Eng. Seg. CREA 118492/D',
      descriptionOfChanges: 'Indicação e Nomeação Formal de Responsabilidade Técnica perante a Portaria MTP 1.690 / NR 33 (subitem 33.3.1) com recolhimento da ART CREA-SP nº 2401829103821.',
      status: 'Vigente',
      approvalDate: '10/01/2026',
      scopeOrSection: 'Designação Corporativa Geral UISA',
    },
    {
      id: 'crt-rev-01',
      revisionNumber: 'Rev. 01',
      date: '15/01/2025',
      author: 'José Jacildo',
      authorRole: 'Técnico de Segurança do Trabalho - MTE 0048219-SP',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho - CREA 148920/D',
      descriptionOfChanges: 'Emissão inicial da Carta Formal de Indicação de Responsável Técnico em conformidade com o novo texto revisado da NR 33.',
      status: 'Histórico',
      approvalDate: '15/01/2025',
      scopeOrSection: 'Designação Inicial',
    },
  ],
};

export const INITIAL_DECHAR_CONTROL: DecharacterizationControlDocument = {
  code: 'SMS-F001',
  title: 'Ficha de Descaracterização de Espaço Confinado',
  subtitle: '',
  currentRevision: 'Rev. 00',
  lastUpdated: '05/01/2026',
  nextReviewDate: '05/01/2027',
  technicalResponsible: 'Carlos Eduardo Mendes - Eng. de Segurança do Trabalho (CREA 148920/D)',
  sstResponsible: 'José Jacildo - Técnico em Segurança do Trabalho (MTE 0048219-SP)',
  regulatoryCriteria: [
    {
      rule: 'NR 33.2.1',
      description: 'Configuração Geométrica e Finalidade',
      mandatoryRequirement: 'Ambiente que não foi projetado para ocupação humana contínua e possui meios limitados de entrada e saída. Se o local tiver portas normais e ventilação permanente livre, pode ser avaliado.',
    },
    {
      rule: 'NR 33.2.2',
      description: 'Ausência Permanente de Atmosfera Perigosa',
      mandatoryRequirement: 'Comprovação técnica contínua e certificada de que não há e não haverá acúmulo de gases tóxicos, asfixiantes, inflamáveis nem deficiência/enriquecimento de oxigênio (19,5% a 23,0%).',
    },
    {
      rule: 'NR 33.3.2',
      description: 'Inexistência Absoluta de Risco de Engolfamento ou Afogamento',
      mandatoryRequirement: 'Eliminação física e definitiva de qualquer risco de soterramento por grãos, bagaço de cana, caldo, água, condensados ou materiais particulados móveis.',
    },
    {
      rule: 'NR 33.3.2.1',
      description: 'Ventilação Natural Plena e Desobstruída',
      mandatoryRequirement: 'O local deve dispor de aberturas amplas permanentes que assegurem circulação convectiva natural sem dependência de ventiladores artificiais sob risco de pane elétrica.',
    },
  ],
  signatoriesRequirement: [
    'Responsável Técnico de Espaço Confinado (SST) - Engenheiro de Segurança do Trabalho legalmente habilitado com ART.',
    'Responsável da Área pelo Levantamento / Acompanhamento - Encarregado ou Líder Operacional do setor.',
    'Gestor da Área do Equipamento - Coordenador ou Gerente responsável pela instalação.',
  ],
  revisions: [
    {
      id: 'dechar-rev-00',
      revisionNumber: 'Rev. 00',
      date: '05/01/2026',
      author: 'José Jacildo',
      authorRole: 'Responsável Elaboração (SST) - TST MTE 0048219-SP',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Responsável Técnico (SST) - Eng. Seg. CREA 148920/D',
      descriptionOfChanges: 'Implantação do documento corporativo SMS-F001 com a nova matriz regulamentar de descaracterização com 3 signatários e checklist de verificação de engolfamento e atmosfera.',
      status: 'Vigente',
      approvalDate: '05/01/2026',
      scopeOrSection: 'Procedimento Geral UISA',
    },
  ],
};

// Initial Data for Procedimento de Espaço Confinado
export const INITIAL_PROCEDURE: ProcedureDocument = {
  code: 'SST.NP-027',
  title: 'SST.NP-027 — TRABALHO EM ESPAÇO CONFINADO',
  subtitle: 'Norma de Procedimento Operacional: Diretrizes Técnicas de Acesso, Bloqueio de Energias (LOTO), Monitoramento Atmosférico e Resgate em Conformidade com a NR-33 (Portaria MTP 1.690)',
  currentRevision: 'Rev. 04',
  lastUpdated: '15/01/2026',
  nextReviewDate: '15/01/2027',
  technicalResponsible: 'Carlos Eduardo Mendes - Eng. de Segurança do Trabalho (CREA 148920/D)',
  sstResponsible: 'José Jacildo - Técnico em Segurança do Trabalho (MTE 0048219-SP)',
  objectives: [
    'Padronizar de forma obrigatória todos os critérios de reconhecimento, avaliação e controle de riscos para entrada em qualquer espaço confinado no complexo UISA.',
    'Garantir a emissão sistemática da Permissão de Entrada e Trabalho (PET) com validade restrita a cada turno e equipe designada.',
    'Definir atribuições intransferíveis do Supervisor de Entrada, Vigia de Espaço Confinado, Trabalhadores Autorizados e Equipe de Resgate Industrial.',
    'Assegurar o estado de energia zero (Zero Energy State) mediante aplicação estrita do procedimento LOTO (Lockout / Tagout) e raqueteamento de linhas.',
  ],
  goldenRules: [
    'Nenhuma pessoa pode adentrar sem emissão, validação presencial e assinatura prévia da PET pelo Supervisor de Entrada.',
    'O Vigia NUNCA deve abandonar a boca de visita (BV) nem adentrar o espaço confinado sob nenhuma circunstância, mantendo contato visual ou via rádio contínuo.',
    'Ventilação mecânica forçada contínua é obrigatória durante todo o tempo de permanência de trabalhadores, antes e durante o acesso.',
    'Avaliação atmosférica deve ser realizada no topo, meio e fundo do espaço antes de autorizar a primeira entrada e mantida em monitoramento contínuo.',
    'Linhas de fluidos, gases pressurizados, vapor, bagaço ou caldo devem estar raqueteadas fisicamente com flanges cegas e travadas com cadeados de segurança.',
  ],
  mandatorySteps: [
    {
      stage: '1. Pré-Entrada & Liberação',
      items: [
        'Inspeção prévia da área e verificação do cadastro no Inventário de ECs UISA.',
        'Desenergização e bloqueio físico (LOTO) elétrico, pneumático, hidráulico e mecânico (travamento de pás, misturadores e esteiras).',
        'Purga, lavagem com vapor ou água e desaeração prévia do equipamento.',
        'Instalação de insufladores de ar fresco captado em área limpa e isenta de contaminantes (mínimo de 20 renovações/hora).',
        'Teste do detector multigás portátil (Bump Test diário) e calibração RBC válida.',
        'Medição de atmosfera estratificada: O2 (19,5% a 23,0%), Inflamabilidade (LIE < 10% para trabalho a frio; LIE = 0% para trabalho a quente), CO (< 25 ppm), H2S (< 10 ppm), Vapores Orgânicos.',
        'Preenchimento dos dados da PET no local da boca de visita e assinatura de todos os trabalhadores aptos (com ASO e NR-33 em dia).',
      ],
    },
    {
      stage: '2. Execução dos Trabalhos',
      items: [
        'Fixação da PET original plastificada visível na entrada principal da Boca de Visita.',
        'Vigia posicionado na BV portando rádio comunicador intrinsecamente seguro, megafone de alerta e botão de pânico.',
        'Trabalhadores portando detector individual multigás contínuo e cinto de segurança paraquedista com pontos de resgate dorsal/ombros.',
        'Uso de iluminação de segurança extrabaixa tensão (< 24V DC) ou luminárias com certificação Ex (à prova de explosão).',
        'Registro horário das leituras de gases no verso da PET.',
        'Interrupção imediata dos serviços caso qualquer alarme sonoro/vibratório do detector seja acionado ou surja qualquer anomalia.',
      ],
    },
    {
      stage: '3. Conclusão & Encerramento',
      items: [
        'Retirada completa de ferramentas, materiais, extensões e cabos do interior do espaço.',
        'Contagem e conferência nominal de todos os trabalhadores que saíram pelo Vigia.',
        'Remoção de resíduos e limpeza final do fundo do equipamento.',
        'Fechamento e aparafusamento da boca de visita com junta de vedação apropriada.',
        'Desbloqueio progressivo do LOTO e retirada dos cadeados e etiquetas pelo responsável autorizado.',
        'Assinatura de encerramento da PET pelo Supervisor de Entrada e arquivamento por 5 anos no arquivo digital do SST.',
      ],
    },
  ],
  revisions: [
    {
      id: 'rev-pop-04',
      revisionNumber: 'Rev. 04',
      date: '15/01/2026',
      author: 'José Jacildo',
      authorRole: 'Técnico em Segurança do Trabalho (TST)',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho (CREA 148920/D)',
      descriptionOfChanges: 'Adequação integral às novas exigências da Portaria MTP 1.690/2022 (NR-33), inclusão do protocolo de Bump Test obrigatório diário em detectores de 4 gases e padronização do tempo de ventilação mecânica prévia de 20 trocas/hora.',
      status: 'Vigente',
      approvalDate: '18/01/2026',
    },
    {
      id: 'rev-pop-03',
      revisionNumber: 'Rev. 03',
      date: '20/01/2025',
      author: 'José Jacildo',
      authorRole: 'Técnico em Segurança do Trabalho (TST)',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
      descriptionOfChanges: 'Inclusão da matriz de responsabilidade para Vigias e Supervisores de Entrada, implementação do checklist de trabalho a quente interno em tanques de etanol e exigência de iluminação intrinsecamente segura Ex d.',
      status: 'Histórico',
      approvalDate: '23/01/2025',
    },
    {
      id: 'rev-pop-02',
      revisionNumber: 'Rev. 02',
      date: '10/02/2024',
      author: 'Equipe SST UISA',
      authorRole: 'Engenharia e Medicina do Trabalho',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
      descriptionOfChanges: 'Revisão dos fluxos de resgate industrial sem entrada de socorrista utilizando tripé de resgate com guincho mecânico retrátil.',
      status: 'Histórico',
      approvalDate: '15/02/2024',
    },
    {
      id: 'rev-pop-01',
      revisionNumber: 'Rev. 01',
      date: '15/03/2023',
      author: 'José Jacildo',
      authorRole: 'Técnico em Segurança do Trabalho (TST)',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
      descriptionOfChanges: 'Primeira revisão geral após auditoria interna de conformidade de normas regulamentadoras.',
      status: 'Histórico',
      approvalDate: '20/03/2023',
    },
  ],
};

// Initial Data for Programa de Espaço Confinado
export const INITIAL_PROGRAM: ProgramDocument = {
  code: 'PEC-UISA-2026',
  title: 'Programa de Gestão de Espaços Confinados (PEC)',
  subtitle: 'Estrutura de Gestão, Governança Preventiva, Matriz de Treinamentos, Calibração e Plano de Emergência - NR-33 Item 33.3.2',
  currentRevision: 'Rev. 03',
  lastUpdated: '10/01/2026',
  coordinator: 'José Jacildo - Técnico em Segurança do Trabalho',
  technicalResponsible: 'Carlos Eduardo Mendes - Engenheiro de Segurança do Trabalho',
  pillars: [
    {
      title: 'Inventário Contínuo de Espaços Confinados',
      description: 'Mapeamento georreferenciado, identificação por TAG, cadastro de dimensões, volume, croquis técnicos e classificação de perigos por setor.',
      metrics: '100% dos ECs catalogados com sinalização fotoluminescente e QR code',
      status: 'Conforme',
    },
    {
      title: 'Capacitação, Treinamento & ASO NR-33',
      description: 'Treinamento de 16h para Trabalhadores Autorizados e Vigias com reciclagem anual de 8h; 40h para Supervisores de Entrada; exames complementares de aptidão física/psicológica.',
      metrics: '284 colaboradores qualificados e certificados vigentes em 2026',
      status: 'Conforme',
    },
    {
      title: 'Gestão Metrológica de Detectores de Gases',
      description: 'Calibração semestral em laboratório acreditado pela RBC/Inmetro com rastreabilidade, e bump test (teste de resposta) diário registrado antes do uso.',
      metrics: '18 detectores multigás calibrados e ativos no almoxarifado SST',
      status: 'Conforme',
    },
    {
      title: 'Plano de Emergência e Resgate Técnico',
      description: 'Equipe de resgate treinada, tripés de alumínio anodizado, guinchos retráteis com cabo de aço inox, conjuntos autônomos de ar respirável e macas envelopadas (SKED).',
      metrics: 'Tempo de resposta médio nos simulados: 3m 40s (meta < 4 min)',
      status: 'Conforme',
    },
    {
      title: 'Auditoria Anual do Sistema e Integração ao PGR',
      description: 'Verificação da conformidade das PETs emitidas, conformidade de sinalização nos locais, análise de quase-acidentes e atualização da matriz de riscos.',
      metrics: 'Auditoria realizada em Dezembro/2025 - 0 não-conformidades críticas',
      status: 'Conforme',
    },
  ],
  auditSchedule: [
    { quarter: '1º Tri 2026', focus: 'Auditoria de PETs emitidas e checagem de bump test diário de detectores', status: 'Concluído (100% aderente)', auditor: 'José Jacildo' },
    { quarter: '2º Tri 2026', focus: 'Simulado de Resgate em Dorna de Fermentação e Caldeira de Biomassa', status: 'Programado para Maio/2026', auditor: 'Brigada de Emergência & SST' },
    { quarter: '3º Tri 2026', focus: 'Inspeção física de sinalização e integridade de bocas de visita no campo', status: 'Programado para Agosto/2026', auditor: 'Comitê SST NR-33' },
    { quarter: '4º Tri 2026', focus: 'Recertificação metrológica RBC de detectores e revisão anual do inventário', status: 'Programado para Nov/2026', auditor: 'Carlos Mendes' },
  ],
  revisions: [
    {
      id: 'rev-pec-03',
      revisionNumber: 'Rev. 03',
      date: '10/01/2026',
      author: 'José Jacildo',
      authorRole: 'Técnico em Segurança do Trabalho (TST)',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
      descriptionOfChanges: 'Revisão do ciclo anual do PEC 2026: inclusão de novos cenários na frota agrícola e posto de combustível, integração com novo inventário mobile e métricas de prontidão da brigada.',
      status: 'Vigente',
      approvalDate: '15/01/2026',
    },
    {
      id: 'rev-pec-02',
      revisionNumber: 'Rev. 02',
      date: '08/01/2025',
      author: 'José Jacildo',
      authorRole: 'Técnico em Segurança do Trabalho (TST)',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
      descriptionOfChanges: 'Ajuste das metas de tempo de resposta para resgate industrial (< 4 minutos) e expansão da bancada de calibração própria de detectores.',
      status: 'Histórico',
      approvalDate: '12/01/2025',
    },
    {
      id: 'rev-pec-01',
      revisionNumber: 'Rev. 01',
      date: '15/01/2024',
      author: 'Equipe SST UISA',
      authorRole: 'Engenharia de Segurança',
      technicalResponsible: 'Carlos Eduardo Mendes',
      technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
      descriptionOfChanges: 'Elaboração e implantação inicial do Programa de Espaços Confinados consolidado conforme revisão da NR-33.',
      status: 'Histórico',
      approvalDate: '20/01/2024',
    },
  ],
};

// Initial Data for Análise de Risco de Espaço Confinado across the 5 specific areas
export const INITIAL_AREA_RISKS: Record<string, AreaRiskAssessment> = {
  Adm: {
    areaKey: 'Adm',
    areaName: 'Administrativo (Adm)',
    code: 'APR-EC-ADM-01',
    description: 'Análise Preliminar de Riscos de Espaços Confinados no setor Administrativo, Prédio Central, Ambulatório, RH e Subestações Auxiliares.',
    typicalEquipment: [
      'Caixa d\'Água Superior do Prédio Central (Capacidade: 20.000 L)',
      'Cisterna Enterrada de Água Potável do RH / Ambulatório (Capacidade: 45.000 L)',
      'Poços de Passagem de Cabeamento de Rede e Telefonia Subterrânea',
      'Galerias Pluviais Subterrâneas e Caixas de Passagem Predial',
      'Porão Técnico de Climatização e Bombas do Prédio Administrativo',
    ],
    criticalAtmosphericLimits: [
      { gas: 'Oxigênio (O2)', safeRange: '19,5% a 23,0%', actionThreshold: '< 19,5% (Asfixia) ou > 23,0% (Hiperóxia)' },
      { gas: 'Monóxido de Carbono (CO)', safeRange: '0 a 25 ppm', actionThreshold: '> 25 ppm (Alarme TWA) / > 200 ppm (Evacuação)' },
      { gas: 'Gás Sulfídrico (H2S)', safeRange: '0 a 1 ppm', actionThreshold: '> 1 ppm (Alerta) / > 10 ppm (Alarme Crítico)' },
      { gas: 'Gases Inflamáveis (LIE)', safeRange: '0% a 5%', actionThreshold: '>= 10% (Proibição Total de Entrada)' },
    ],
    risks: [
      {
        id: 'adm-r1',
        category: 'Atmosférico',
        hazard: 'Deficiência de Oxigênio (O2 < 19,5%) por confinamento prolongado e oxidação biológica em cisterna/caixa d\'água.',
        consequence: 'Vertigem, perda de consciência, desmaio súbito e morte por asfixia.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Ventilação mecânica forçada contínua de no mínimo 15 minutos antes de adentrar.',
          'Medição contínua com detector multigás de 4 vias calibrado.',
          'Presença contínua de Vigia na abertura da boca de visita com rádio e comunicação visual.',
        ],
        requiredPPE: ['Cinto de segurança tipo paraquedista com pontos de ancoragem dorsal', 'Capacete com jugular', 'Óculos de proteção', 'Luvas de vaqueta'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'adm-r2',
        category: 'Biológico',
        hazard: 'Presença de animais peçonhentos (aranhas, escorpiões), vetores (ratos, baratas) e fungos em galerias subterrâneas e caixas.',
        consequence: 'Picadas venenosas, leptospirose, micoses cutâneas e reações alérgicas agudas.',
        initialRiskLevel: 'Médio',
        controlMeasures: [
          'Inspeção visual preliminar com lanterna intrinsecamente segura antes de descer.',
          'Aplicação de controle de pragas regular e desinfecção prévia com hipoclorito quando necessário.',
          'Uso obrigatório de perneiras de proteção e luvas de punho longo.',
        ],
        requiredPPE: ['Perneira de segurança em raspa/couro', 'Luvas nitrílicas ou de vaqueta reforçada', 'Bota de segurança de PVC cano longo'],
        residualRiskLevel: 'Baixo',
      },
      {
        id: 'adm-r3',
        category: 'Físico',
        hazard: 'Queda em diferença de nível durante descida por escada marinheiro vertical em caixa d\'água superior/cisterna.',
        consequence: 'Traumatismos, fraturas ósseas, traumatismo cranioencefálico (TCE) e incapacidade.',
        initialRiskLevel: 'Alto',
        controlMeasures: [
          'Instalação de linha de vida vertical e trava-quedas de cabo de aço/corda.',
          'Inspeção prévia dos degraus da escada marinheiro contra corrosão e umidade escorregadia.',
          'Uso de tripé com guincho mecânico de descida e retenção de queda.',
        ],
        requiredPPE: ['Cinto paraquedista com ponto frontal e dorsal', 'Trava-quedas para linha rígida/flexível', 'Talabarte duplo com absorvedor de energia'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'adm-r4',
        category: 'Mecânico / Acidente',
        hazard: 'Acionamento inadvertido do sistema automatizado de bombeamento de água enquanto houver operador na cisterna.',
        consequence: 'Afogamento, choque hidráulico e pânico.',
        initialRiskLevel: 'Alto',
        controlMeasures: [
          'Desligamento elétrico no painel de comando do barramento das bombas com cadeado LOTO e etiqueta do eletricista.',
          'Fechamento e travamento das válvulas manuais de entrada de água da rede pública/poço com corrente e cadeado.',
        ],
        requiredPPE: ['Luvas de isolamento elétrico no desarme', 'Cadeado individual LOTO vermelho com chave única'],
        residualRiskLevel: 'Controlado',
      },
    ],
    revisions: [
      {
        id: 'rev-apr-adm-02',
        revisionNumber: 'Rev. 02',
        date: '14/01/2026',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Revisão dos riscos de espaços de passagem de cabos subterrâneos e inclusão do procedimento de verificação de animais peçonhentos.',
        status: 'Vigente',
        approvalDate: '16/01/2026',
      },
      {
        id: 'rev-apr-adm-01',
        revisionNumber: 'Rev. 01',
        date: '10/02/2024',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Criação da Análise de Risco Preliminar para caixas d\'água prediais e cisternas de água potável.',
        status: 'Histórico',
        approvalDate: '15/02/2024',
      },
    ],
  },
  Industria: {
    areaKey: 'Industria',
    areaName: 'Indústria (Açúcar, Etanol, Cogeração e Caldeiras)',
    code: 'APR-EC-IND-02',
    description: 'Análise de Riscos Críticos em Espaços Confinados de Alta Complexidade da Usina: Moenda, Dornas de Fermentação, Cozedores, Cristalizadores, Caldeiras de Biomassa e Silos.',
    typicalEquipment: [
      'Dornas de Fermentação A, B e C (Volume: 650.000 L cada - Risco Crítico de CO2 e Etanol)',
      'Cozedores de Massa Cozida A e B (Volume: 45 m³ - Vácuo e Vapor Saturado a 120°C)',
      'Caldeiras de Biomassa 01 e 02 (Tubulão de Vapor, Tubulão de Lama e Fornalha de Bagaço)',
      'Cristalizadores Horizontais de Massa e Tanques Pulmão de Caldo Clarificado',
      'Silos Verticais de Armazenamento de Açúcar Refinado e Secadores Rotativos',
      'Chutes de Alimentação de Bagaço e Poços de Moenda de Cana',
    ],
    criticalAtmosphericLimits: [
      { gas: 'Dióxido de Carbono (CO2)', safeRange: '0 a 0,5% (5000 ppm)', actionThreshold: '> 0,5% (Alarme TWA) / > 3,0% (Evacuação Imediata IPVS)' },
      { gas: 'Vapores de Etanol (LIE)', safeRange: '0% (Trabalho a Quente) / < 10% (A frio)', actionThreshold: '> 0% se houver solda / >= 10% Interdição' },
      { gas: 'Monóxido de Carbono (CO)', safeRange: '0 a 25 ppm', actionThreshold: '> 25 ppm (Alarme) / > 200 ppm (Risco Fatal)' },
      { gas: 'Oxigênio (O2)', safeRange: '19,5% a 23,0%', actionThreshold: '< 19,5% ou > 23,0%' },
    ],
    risks: [
      {
        id: 'ind-r1',
        category: 'Atmosférico',
        hazard: 'Atmosfera Imediatamente Perigosa à Vida e à Saúde (IPVS) por acúmulo massivo de Dióxido de Carbono (CO2) e vapores de etanol no fundo de dornas de fermentação.',
        consequence: 'Incapacitação e colapso respiratório em menos de 30 segundos, parada cardiorrespiratória e morte imediata.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Exaustão forçada de fundo através do mangote de fundo da dorna e insuflação contínua de ar no topo durante 2 horas antes de entrar.',
          'Teste de atmosfera com detector multigás equipado com sensor de CO2 por infravermelho (NDIR) e sensor de VOC/PID.',
          'Uso obrigatório de equipamento autônomo de respiração ou sistema de ar mandado com cilindro de escape se houver resíduo fermentável.',
          'Dois vigias capacitados permanentemente na boca de visita com rádio intrinsecamente seguro ligado à Central de Emergência.',
        ],
        requiredPPE: ['Sistema de linha de ar mandado respirável com cilindro de fuga de 10 min', 'Cinto paraquedista com anéis de resgate nos ombros', 'Detector multigás individual de 5 gases'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'ind-r2',
        category: 'Físico',
        hazard: 'Energia térmica residual em caldeiras e cozedores (temperatura de superfícies internas > 60°C, tubulações com vapor pressurizado a 14 bar).',
        consequence: 'Queimaduras de 2º e 3º grau graves, desidratação severa, choque térmico e síncope por calor.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Resfriamento forçado contínuo até que a temperatura interna esteja abaixo de 35°C (medida com termômetro calibrado).',
          'Raqueteamento físico com flanges cegas e despressurização de todas as linhas de vapor, condensado e purga com travamento LOTO.',
          'Revezamento obrigatório de trabalhadores (máximo de 30 minutos contínuos no interior com 30 minutos de hidratação externa).',
        ],
        requiredPPE: ['Vestimenta de proteção térmica aluminizada ou macacão antichama Proban', 'Luvas de vaqueta com forro térmico', 'Protetor auricular tipo concha'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'ind-r3',
        category: 'Mecânico / Acidente',
        hazard: 'Engolfamento e soterramento por colapso de crostas de açúcar granulado em silos de armazenamento ou calhaus em chutes de bagaço.',
        consequence: 'Asfixia mecânica por soterramento de vias aéreas, compressão torácica e óbito.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Proibição absoluta de caminhar sobre pilhas de açúcar ou bagaço com vácuo ou tremonha inferior aberta.',
          'Uso obrigatório de tripé com trava-quedas retrátil mantido tensionado e cabo de segurança com linha de vida estaiada.',
          'Derrubada remota prévia de crostas suspensas através de bastões prolongadores antes da descida de operadores.',
        ],
        requiredPPE: ['Cinto de segurança tipo paraquedista', 'Máscara semifacial PFF2 contra poeiras', 'Óculos de ampla visão vedados'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'ind-r4',
        category: 'Químico',
        hazard: 'Queimaduras químicas e vapores ácidos por resíduos de Soda Cáustica (NaOH) e Ácido Sulfúrico usados na limpeza química CIP de evaporadores.',
        consequence: 'Queimaduras químicas oculares severas, cegueira, dermatites de contato corrosivas e edema pulmonar.',
        initialRiskLevel: 'Alto',
        controlMeasures: [
          'Enxágue exaustivo com água até neutralização do pH (pH verificado entre 6,5 e 7,5 por fita colorimétrica antes da liberação da PET).',
          'Drenagem total de fundos e bolsas de condensado.',
          'Uso obrigatório de chuveiro lava-olhos de emergência montado a menos de 10 metros da boca de visita.',
        ],
        requiredPPE: ['Macacão impermeável em Tychem / PVC', 'Protetor facial de policarbonato', 'Luvas nitrílicas longas de cano alto', 'Botas de borracha de segurança'],
        residualRiskLevel: 'Controlado',
      },
    ],
    revisions: [
      {
        id: 'rev-apr-ind-05',
        revisionNumber: 'Rev. 05',
        date: '20/02/2026',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Inclusão de exigência expressa de sensor NDIR para medição direta de CO2 nas dornas de fermentação e calibração de tempo de resfriamento térmico das caldeiras.',
        status: 'Vigente',
        approvalDate: '24/02/2026',
      },
      {
        id: 'rev-apr-ind-04',
        revisionNumber: 'Rev. 04',
        date: '18/07/2025',
        author: 'Carlos Eduardo Mendes',
        authorRole: 'Engenheiro de Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Ajuste das regras de LOTO para o cozedor contínuo e cristalizadores durante a entressafra.',
        status: 'Histórico',
        approvalDate: '22/07/2025',
      },
      {
        id: 'rev-apr-ind-03',
        revisionNumber: 'Rev. 03',
        date: '10/01/2025',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Revisão periódica anual com atualização de procedimentos para solda interna em silos de açúcar.',
        status: 'Histórico',
        approvalDate: '15/01/2025',
      },
    ],
  },
  Agricola: {
    areaKey: 'Agricola',
    areaName: 'Agrícola (Operações Agrícolas, Irrigação e Campo)',
    code: 'APR-EC-AGR-03',
    description: 'Análise de Riscos de Espaços Confinados no Setor Agrícola: Tanques de Vinhaça, Canais Fechados de Irrigação, Cisternas de Pivôs e Caixas de Válvulas Adutoras.',
    typicalEquipment: [
      'Tanques Pulmão de Distribuição de Vinhaça para Fertirrigação (Volume: 120.000 L)',
      'Cisternas Enterradas de Captação e Sucção de Pivôs Centrais de Irrigação',
      'Caixas de Passagem e Válvulas de Retenção de Grandes Adutoras Agrícolas',
      'Reservatórios de Calda de Calagem e Defensivos Agrícolas em Caminhões Pipa',
      'Canais Tubulados de Drenagem e Travessias Fechadas de Estradas Vicinais',
    ],
    criticalAtmosphericLimits: [
      { gas: 'Gás Sulfídrico (H2S - Gás de Vinhaça)', safeRange: '0 a 1 ppm', actionThreshold: '> 1 ppm (Alerta) / > 5 ppm (Paralisação) / > 10 ppm (Perigo Crítico)' },
      { gas: 'Metano (CH4 / Inflamabilidade)', safeRange: '0% LIE', actionThreshold: '>= 5% LIE (Risco de Explosão por Biogás)' },
      { gas: 'Oxigênio (O2)', safeRange: '19,5% a 23,0%', actionThreshold: '< 19,5% (Asfixia Imediata por Decomposição Orgânica)' },
      { gas: 'Monóxido de Carbono (CO)', safeRange: '0 a 25 ppm', actionThreshold: '> 25 ppm' },
    ],
    risks: [
      {
        id: 'agr-r1',
        category: 'Atmosférico',
        hazard: 'Intoxicação aguda letal por Ácido Sulfídrico (H2S) e Metano gerados pela fermentação anaeróbica da vinhaça e biomassa residual.',
        consequence: 'Paralisia olfativa rápida (o trabalhador perde a capacidade de sentir o odor de ovo podre), edema agudo de pulmão e síncope fatal.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Lavagem prévia e drenagem com caminhão hidrojato e vácuo antes de qualquer tentativa de entrada humana.',
          'Detecção multigás com sensor eletroquímico de H2S calibrado posicionado na zona de respiração.',
          'Ventilação forçada com gerador a combustão mantido a favor do vento e a pelo menos 15 metros da boca de visita (para evitar que os gases de escapamento entrem no insuflador).',
          'Obrigatoriedade de cilindro de ar respirável autônomo para intervenções em tanques de vinhaça não totalmente purgados.',
        ],
        requiredPPE: ['Conjunto de respiração autônoma de ar comprimido (SCBA)', 'Detector multigás 4 gases individual no peito', 'Cinto paraquedista com alças de resgate'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'agr-r2',
        category: 'Físico',
        hazard: 'Isolamento geográfico e distância de socorro em áreas remotas de talhões agrícolas (tempo de ambulância superior a 30 minutos).',
        consequence: 'Agravamento irreversível de lesões, atraso no socorro de emergência e óbito por falta de suporte avançado de vida.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Presença obrigatória de veículo de apoio com rádio VHF conectado direto à base do Corpo de Bombeiros UISA SST na área do serviço.',
          'Kit de primeiros socorros de campo com cilindro de oxigenoterapia e máscara de reanimação presente no local da boca de visita.',
          'Tripé montado com guincho mecânico regulado para permitir extração imediata pelo vigia sem necessidade de entrar.',
        ],
        requiredPPE: ['Rádio comunicador VHF homologado com canal de emergência dedicado', 'Tripé de resgate com guincho mecânico de descida e subida'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'agr-r3',
        category: 'Biológico',
        hazard: 'Exposição a cobras venenosas (jararacas, cascavéis), enxames de abelhas africanizadas e carrapatos-estrela em caixas de adutoras no campo.',
        consequence: 'Choque anafilático por picadas de insetos, acidentes ofídicos graves com necrose tecidual e febre maculosa.',
        initialRiskLevel: 'Alto',
        controlMeasures: [
          'Inspeção do perímetro externo e abertura lenta da tampa com vara de afastamento e lanterna.',
          'Limpeza e roçagem da vegetação num raio de 5 metros ao redor da caixa de adutora antes de iniciar os trabalhos.',
          'Aplicação de fumaça repelente se houver colmeia nas proximidades por brigadista treinado.',
        ],
        requiredPPE: ['Perneira de segurança em raspa com tala de aço', 'Luvas de vaqueta de cano longo', 'Capacete com protetor facial'],
        residualRiskLevel: 'Controlado',
      },
    ],
    revisions: [
      {
        id: 'rev-apr-agr-03',
        revisionNumber: 'Rev. 03',
        date: '05/01/2026',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Adequação dos limites operacionais de H2S nos tanques de fertirrigação para tolerância zero de entrada sem ar mandado quando resíduos de vinhaça estiverem presentes.',
        status: 'Vigente',
        approvalDate: '09/01/2026',
      },
      {
        id: 'rev-apr-agr-02',
        revisionNumber: 'Rev. 02',
        date: '12/03/2025',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Inclusão do protocolo de radiocomunicação móvel em áreas de sombra de sinal celular no canavial.',
        status: 'Histórico',
        approvalDate: '15/03/2025',
      },
    ],
  },
  GMA: {
    areaKey: 'GMA',
    areaName: 'GMA (Gerência de Manutenção Automotiva / Oficinas)',
    code: 'APR-EC-GMA-04',
    description: 'Análise de Riscos de Espaços Confinados na Manutenção de Frotas Pesadas: Valas Fechadas de Troca de Óleo, Tanques de Lavagem de Peças com Solventes, Caixas de SAO e Tanques de Caminhões.',
    typicalEquipment: [
      'Valas Profundas e Fechadas de Manutenção Mecânica de Caminhões Canavieiros e Tratores',
      'Tanques Fechados de Lavagem e Desengraxe de Transmissões e Motores Pesados',
      'Caixa Separadora de Água e Óleo (SAO Mecânica) e Decantadores da Lavagem de Máquinas',
      'Tanques Isotérmicos e Tanques de Vácuo de Caminhões Comboio e Limpa-Fossa',
      'Cabine de Pintura e Estufa Fechada de Máquinas Agrícolas',
    ],
    criticalAtmosphericLimits: [
      { gas: 'Vapores Orgânicos e Solventes (VOCs)', safeRange: '< 50 ppm', actionThreshold: '> 50 ppm (Uso de Máscara A2P3) / > 200 ppm (Evacuação)' },
      { gas: 'Gases Inflamáveis de Óleo Diesel / Solventes (LIE)', safeRange: '0% LIE (Com Solda) / < 5% LIE', actionThreshold: '>= 10% LIE (Interdição)' },
      { gas: 'Monóxido de Carbono (CO dos Motores)', safeRange: '0 a 25 ppm', actionThreshold: '> 25 ppm' },
      { gas: 'Oxigênio (O2)', safeRange: '19,5% a 23,0%', actionThreshold: '< 19,5% ou > 23,0%' },
    ],
    risks: [
      {
        id: 'gma-r1',
        category: 'Químico',
        hazard: 'Acúmulo de vapores orgânicos pesados de solventes, desengraxantes clorados e vapores de óleo diesel no fundo da vala ou interior de tanques.',
        consequence: 'Narcose, tontura severa, perda de equilíbrio, arritmia cardíaca e toxicidade hepática.',
        initialRiskLevel: 'Alto',
        controlMeasures: [
          'Exaustor mecânico à prova de explosão instalado com duto captador rente ao piso da vala (gases mais densos que o ar).',
          'Ventilação cruzada antes e durante qualquer permanência de mecânicos.',
          'Substituição de desengraxantes aromáticos por solventes biodegradáveis à base de água.',
        ],
        requiredPPE: ['Máscara facial inteira com filtro combinado contra vapores orgânicos e névoas (A2P3)', 'Luvas de borracha nitrílica reforçada'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'gma-r2',
        category: 'Físico',
        hazard: 'Risco de explosão e incêndio durante trabalhos a quente (solda MIG/elétrica e esmerilhamento) em peças impregnadas de óleo combustível.',
        consequence: 'Queimaduras extensas, detonação, trauma acústico e destruição patrimonial.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Emissão obrigatória de Permissão de Trabalho a Quente (PTQ) conjunta com a PET.',
          'Teste rigoroso de explosividade: LIE deve ser 0,0% antes da ignição de qualquer arco elétrico.',
          'Aterramento eletrostático de todas as carcaças e peças metálicas.',
          'Extintor de incêndio PQS de 12 kg pressurizado mantido a menos de 2 metros da entrada com vigia treinado.',
        ],
        requiredPPE: ['Máscara de solda com filtro eletrônico de escurecimento automático', 'Avental e mangote de raspa de couro', 'Luvas de vaqueta para soldador'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'gma-r3',
        category: 'Mecânico / Acidente',
        hazard: 'Movimentação inadvertida de caminhão ou trator posicionado sobre a vala de serviço com mecânico em seu interior.',
        consequence: 'Esmagamento fatal, politraumatismo e decapitação.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Chave de ignição do veículo retirada e guardada no cofre LOTO do mecânico responsável.',
          'Colocação obrigatória de calços de roda de poliuretano nas rodas dianteiras e traseiras do caminhão.',
          'Placa vermelha de bloqueio "VEÍCULO EM MANUTENÇÃO - NÃO ACIONE" afixada no volante.',
        ],
        requiredPPE: ['Capacete de segurança com jugular', 'Óculos de proteção anti-impacto', 'Calçado de segurança com biqueira de composite'],
        residualRiskLevel: 'Controlado',
      },
    ],
    revisions: [
      {
        id: 'rev-apr-gma-03',
        revisionNumber: 'Rev. 03',
        date: '18/02/2026',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Revisão das normas para trabalho a quente dentro e sob as valas mecânicas da oficina pesada e padronização do kit LOTO automotivo.',
        status: 'Vigente',
        approvalDate: '22/02/2026',
      },
      {
        id: 'rev-apr-gma-02',
        revisionNumber: 'Rev. 02',
        date: '10/06/2025',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Inclusão das caixas separadoras de água e óleo (SAO) da lavagem de frotas agrícolas na matriz de riscos confinados.',
        status: 'Histórico',
        approvalDate: '15/06/2025',
      },
    ],
  },
  'Posto de combustível': {
    areaKey: 'Posto de combustível',
    areaName: 'Posto de Combustível (Abastecimento e Lubrificação)',
    code: 'APR-EC-POSTO-05',
    description: 'Análise de Riscos de Espaços Confinados de Alta Periculosidade no Posto Interno: Caixas de Calçada de Tanques Subterrâneos, Bocas de Descarga de Etanol e Diesel, Caixas SAO e Tanques Aéreos.',
    typicalEquipment: [
      'Caixas de Calçada e Câmaras de Contenção (Sumps) de Tanques Subterrâneos de Diesel S10 e S500',
      'Sumps de Bombas de Abastecimento de Alta Vazão e Bocas de Descarga Selada',
      'Tanques Aéreos Verticais de Armazenamento de Etanol e Arla 32',
      'Caixa Separadora de Água e Óleo Central (SAO Posto de Combustíveis)',
      'Poços de Monitoramento Ambiental e Detecção de Vazamento de Lençol Freático',
    ],
    criticalAtmosphericLimits: [
      { gas: 'Gases Inflamáveis de Hidrocarbonetos / Etanol (LIE)', safeRange: '0% LIE (Trabalho a Quente) / < 5% LIE', actionThreshold: '>= 10% LIE (Evacuação Imediata e Corte de Energia)' },
      { gas: 'Benzeno, Tolueno, Xilenos (BTEX)', safeRange: '< 1 ppm', actionThreshold: '> 1 ppm (Proibido sem máscara autônoma)' },
      { gas: 'Oxigênio (O2)', safeRange: '19,5% a 23,0%', actionThreshold: '< 19,5% ou > 23,0%' },
      { gas: 'Monóxido de Carbono (CO)', safeRange: '0 a 25 ppm', actionThreshold: '> 25 ppm' },
    ],
    risks: [
      {
        id: 'posto-r1',
        category: 'Atmosférico',
        hazard: 'Atmosfera explosiva com saturação de vapores de etanol anidro e diesel acumulados nas caixas de contenção (sumps) subterrâneas.',
        consequence: 'Deflagração, explosão em massa, onda de choque térmica, queimaduras de 3º grau e morte de trabalhadores.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Desgaseificação completa prévia com ar comprimido ou vapor isento de eletricidade estática.',
          'Uso exclusivo de ferramentas manuais antifaiscantes de liga Cobre-Berílio ou bronze.',
          'Proibição absoluta de telefones celulares, rádios não certificados Ex ou qualquer fonte de centelha.',
          'Vestimentas 100% algodão antiestáticas (proibição total de tecidos sintéticos como poliéster e nylon).',
          'Calçados de segurança com solado antiestático / condutivo testados antes de ingressar.',
          'Exaustor mecânico à prova de explosão classe 1 zona 0 aterrado com cabo e garra de cobre.',
        ],
        requiredPPE: ['Vestimenta antiestática 100% algodão antichama', 'Calçado condutivo de segurança com biqueira de composite', 'Detector multigás certificado Ex ia', 'Óculos de proteção antiestáticos'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'posto-r2',
        category: 'Químico',
        hazard: 'Inalação de hidrocarbonetos voláteis e compostos carcinogênicos (Benzeno BTEX presente nos combustíveis).',
        consequence: 'Intoxicação aguda do sistema nervoso central, leucopenia e risco carcinogênico a longo prazo.',
        initialRiskLevel: 'Alto',
        controlMeasures: [
          'Ventilação insufladora contínua de ar fresco captado em ponto elevado a barlavento.',
          'Máscara facial inteira com filtro multigas/vapores orgânicos de alta eficiência (A2B2E2K2P3).',
          'Monitoramento de VOC com detector por fotoionização (PID) calibrado com isobutileno.',
        ],
        requiredPPE: ['Máscara facial inteira com visor de policarbonato e filtro especial para vapores orgânicos', 'Luvas de borracha de nitrila de alta espessura'],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'posto-r3',
        category: 'Mecânico / Acidente',
        hazard: 'Atropelamento ou colisão de caminhões-tanque ou tratores em manobra na pista do posto sobre a boca de visita aberta.',
        consequence: 'Esmagamento físico, queda de veículo sobre o trabalhador no sump e vazamento catastrófico.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Isolamento total da pista de abastecimento correspondente com cones refletivos de 75cm e fita zebrada a pelo menos 10 metros.',
          'Desligamento das bombas do circuito no botão de emergência central do posto com cadeado LOTO no painel.',
          'Vigia devidamente uniformizado com colete refletivo classe 3 posicionado como sentinela na borda externa.',
        ],
        requiredPPE: ['Colete refletivo fluorescente de alta visibilidade classe 3', 'Capacete com jugular', 'Botas com palmilha antiperfuro'],
        residualRiskLevel: 'Controlado',
      },
    ],
    revisions: [
      {
        id: 'rev-apr-posto-04',
        revisionNumber: 'Rev. 04',
        date: '10/02/2026',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Revisão das exigências de condutividade eletrostática e inclusão do ensaio prévio com calçado antiestático para entrada em sumps subterrâneos.',
        status: 'Vigente',
        approvalDate: '14/02/2026',
      },
      {
        id: 'rev-apr-posto-03',
        revisionNumber: 'Rev. 03',
        date: '20/08/2025',
        author: 'Carlos Eduardo Mendes',
        authorRole: 'Engenheiro de Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Atualização dos parâmetros de VOC e Benzeno em conformidade com o Anexo II da NR-09 / NR-20.',
        status: 'Histórico',
        approvalDate: '25/08/2025',
      },
    ],
  },
  'Unidade de empacotamento': {
    areaKey: 'Unidade de empacotamento',
    areaName: 'Unidade de Empacotamento (UEP - Ensaque, Silos e Paletização)',
    code: 'APR-EC-UEP-06',
    description: 'Análise Preliminar de Riscos de Espaços Confinados na Unidade de Empacotamento de Açúcar: Silos Pulmão de Açúcar Cristal e Refinado, Elevadores de Canecas Fechados, Moegas de Recepção, Túneis de Pesagem e Linhas Automatizadas de Big Bags.',
    typicalEquipment: [
      'Silos Pulmão de Açúcar Cristal 01 e 02 (Capacidade: 80 toneladas - Risco de Engolfamento)',
      'Elevadores de Canecas Enclausurados das Linhas de Ensaque de 50 kg',
      'Moegas de Alimentação e Rosca Transportadora Helicoidal Fechada de Açúcar',
      'Silos Pulmão da Linha de Big Bags (1.000 kg e 1.250 kg) e Chutes de Descarga',
      'Túneis Subterrâneos de Correias Transportadoras do Depósito de Açúcar Ensacado',
      'Câmaras de Filtro de Mangas e Sistema de Despoeiramento de Açúcar (Ciclones e Coletores)',
    ],
    criticalAtmosphericLimits: [
      { gas: 'Oxigênio (O2)', safeRange: '19,5% a 23,0%', actionThreshold: '< 19,5% (Asfixia) ou > 23,0% (Enriquecimento)' },
      { gas: 'Poeira Combustível em Suspensão (Kst)', safeRange: '< 30 g/m³ (Abaixo do LIE de Poeira de Açúcar)', actionThreshold: '>= 30 g/m³ (Risco Iminente de Explosão Primária/Secundária)' },
      { gas: 'Monóxido de Carbono (CO)', safeRange: '0 a 25 ppm', actionThreshold: '> 25 ppm (Alarme TWA)' },
      { gas: 'Gases Inflamáveis / LIE', safeRange: '0% LIE', actionThreshold: '>= 5% LIE' },
    ],
    risks: [
      {
        id: 'uep-r1',
        category: 'Mecânico / Acidente',
        hazard: 'Engolfamento e sufocamento por desmoronamento de massa de açúcar cristal compactado no interior de silos pulmão ou moegas.',
        consequence: 'Soterramento completo das vias aéreas, asfixia mecânica em menos de 2 minutos e óbito por compressão torácica.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Proibição terminante de entrada sobre o leito de açúcar com equipamento em operação ou silos com bolsões de ar suspensos.',
          'Esvaziamento prévio total do silo ou instalação de plataforma móvel de sustentação e andaime interno inspecionado.',
          'Uso obrigatório de tripé com guincho de resgate trava-quedas acoplado permanentemente ao cinto paraquedista do trabalhador.',
          'Desarme elétrico e travamento LOTO da gaveta dos motores das roscas alimentadoras e esteiras de fundo com cadeado vermelho.',
          'Dois vigias de prontidão na boca de visita com sistema de ancoragem e rádio dedicado.',
        ],
        requiredPPE: [
          'Cinto de segurança tipo paraquedista com ponto de conexão dorsal e nos ombros para resgate',
          'Capacete com jugular de 3 pontos',
          'Detector multigás portátil',
          'Óculos de vedação total contra poeiras',
        ],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'uep-r2',
        category: 'Físico',
        hazard: 'Explosão de poeiras combustíveis de açúcar (Dust Explosion) em suspensão no interior de elevadores de canecas, filtros de mangas e silos durante limpeza ou manutenção.',
        consequence: 'Detonação com onda de choque de alta pressão, queimaduras severas por chama flash e destruição estrutural.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Uso exclusivo de equipamentos, luminárias e ferramentas intrinsecamente seguros (Certificação Ex tD para Zona 20/21/22 - Poeiras Combustíveis).',
          'Aterramento eletrostático de todas as estruturas metálicas e mangotes de aspiração de pó.',
          'Ventilação e exaustão contínua com filtros coletores em operação e umidificação controlada antes de varrição mecânica (não utilizar ar comprimido para espanar poeira).',
          'Permissão de Trabalho a Quente (PTQ) com limpeza prévia num raio de 15 metros.',
        ],
        requiredPPE: [
          'Vestimenta 100% algodão antiestática',
          'Calçado com solado condutivo e palmilha antiperfuro',
          'Máscara PFF3 com válvula para poeiras tóxicas e combustíveis',
        ],
        residualRiskLevel: 'Controlado',
      },
      {
        id: 'uep-r3',
        category: 'Mecânico / Acidente',
        hazard: 'Partida inadvertida de partes móveis rotativas: rosca sem-fim, eixos agitadores, correntes e pás de canecas dos elevadores fechados durante manutenção.',
        consequence: 'Amputação traumática de membros superiores e inferiores, lacerações profundas e esmagamento mortal.',
        initialRiskLevel: 'Crítico',
        controlMeasures: [
          'Aplicação estrita do Procedimento LOTO no CCM da Unidade de Empacotamento: desligamento do disjuntor principal, teste de energia zero (Try-out) e bloqueio físico das polias com pino mecânico travado.',
          'Travamento manual do eixo do elevador de canecas com contra-recuo mecânico para evitar descida por gravidade das canecas carregadas.',
        ],
        requiredPPE: [
          'Cadeado individual LOTO vermelho com chave em posse do executante',
          'Etiqueta de advertência personalizada com foto',
          'Luvas de vaqueta de couro hidrofugado',
        ],
        residualRiskLevel: 'Controlado',
      },
    ],
    revisions: [
      {
        id: 'rev-apr-uep-02',
        revisionNumber: 'Rev. 02',
        date: '26/01/2026',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Revisão da análise de risco para engolfamento em silos de açúcar cristal e padronização dos bloqueios mecânicos dos elevadores de canecas da linha de big bags.',
        status: 'Vigente',
        approvalDate: '28/01/2026',
      },
      {
        id: 'rev-apr-uep-01',
        revisionNumber: 'Rev. 01',
        date: '15/04/2024',
        author: 'José Jacildo',
        authorRole: 'Técnico em Segurança do Trabalho',
        technicalResponsible: 'Carlos Eduardo Mendes',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho',
        descriptionOfChanges: 'Elaboração inicial da Análise Preliminar de Risco de Espaços Confinados da Unidade de Empacotamento de Açúcar (UEP).',
        status: 'Histórico',
        approvalDate: '20/04/2024',
      },
    ],
  },
};

// Storage helper functions
const PROCEDURE_STORAGE_KEY = 'nr33_procedure_data_v1';
const PROGRAM_STORAGE_KEY = 'nr33_program_data_v1';
const AREA_RISKS_STORAGE_KEY = 'nr33_area_risks_data_v1';

export function getStoredProcedure(): ProcedureDocument {
  try {
    const raw = localStorage.getItem(PROCEDURE_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PROCEDURE_STORAGE_KEY, JSON.stringify(INITIAL_PROCEDURE));
      return INITIAL_PROCEDURE;
    }
    const parsed = JSON.parse(raw);
    parsed.code = INITIAL_PROCEDURE.code;
    parsed.title = INITIAL_PROCEDURE.title;
    parsed.subtitle = INITIAL_PROCEDURE.subtitle;
    parsed.technicalResponsible = INITIAL_PROCEDURE.technicalResponsible;
    parsed.sstResponsible = INITIAL_PROCEDURE.sstResponsible;
    parsed.nextReviewDate = INITIAL_PROCEDURE.nextReviewDate;
    localStorage.setItem(PROCEDURE_STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  } catch (err) {
    console.error('Erro ao ler procedimento:', err);
    return INITIAL_PROCEDURE;
  }
}

export function saveProcedure(data: ProcedureDocument): void {
  try {
    localStorage.setItem(PROCEDURE_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Erro ao salvar procedimento:', err);
  }
}

export function getStoredProgram(): ProgramDocument {
  try {
    const raw = localStorage.getItem(PROGRAM_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify(INITIAL_PROGRAM));
      return INITIAL_PROGRAM;
    }
    const parsed = JSON.parse(raw);
    parsed.code = INITIAL_PROGRAM.code;
    parsed.title = INITIAL_PROGRAM.title;
    parsed.subtitle = INITIAL_PROGRAM.subtitle;
    parsed.currentRevision = INITIAL_PROGRAM.currentRevision;
    parsed.lastUpdated = INITIAL_PROGRAM.lastUpdated;
    parsed.coordinator = INITIAL_PROGRAM.coordinator;
    parsed.technicalResponsible = INITIAL_PROGRAM.technicalResponsible;
    parsed.pillars = INITIAL_PROGRAM.pillars;
    parsed.auditSchedule = INITIAL_PROGRAM.auditSchedule;
    localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  } catch (err) {
    console.error('Erro ao ler programa:', err);
    return INITIAL_PROGRAM;
  }
}

export function saveProgram(data: ProgramDocument): void {
  try {
    localStorage.setItem(PROGRAM_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Erro ao salvar programa:', err);
  }
}

export function getStoredAreaRisks(): Record<string, AreaRiskAssessment> {
  try {
    const raw = localStorage.getItem(AREA_RISKS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(AREA_RISKS_STORAGE_KEY, JSON.stringify(INITIAL_AREA_RISKS));
      return INITIAL_AREA_RISKS;
    }
    const parsed = JSON.parse(raw);
    let needsUpdate = false;
    for (const key of Object.keys(INITIAL_AREA_RISKS)) {
      if (!parsed[key]) {
        parsed[key] = INITIAL_AREA_RISKS[key];
        needsUpdate = true;
      }
    }
    if (needsUpdate) {
      localStorage.setItem(AREA_RISKS_STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch (err) {
    console.error('Erro ao ler análises de risco:', err);
    return INITIAL_AREA_RISKS;
  }
}

export function saveAreaRisks(data: Record<string, AreaRiskAssessment>): void {
  try {
    localStorage.setItem(AREA_RISKS_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Erro ao salvar análises de risco:', err);
  }
}

const TECHNICAL_LETTER_STORAGE_KEY = 'nr33_technical_letter_data_v1';
const DECHAR_DOC_STORAGE_KEY = 'nr33_dechar_doc_data_v1';

export function getStoredTechnicalLetter(): TechnicalLetterDocument {
  try {
    const raw = localStorage.getItem(TECHNICAL_LETTER_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TECHNICAL_LETTER_STORAGE_KEY, JSON.stringify(INITIAL_TECHNICAL_LETTER));
      return INITIAL_TECHNICAL_LETTER;
    }
    const parsed = JSON.parse(raw);
    parsed.technicalResponsible = INITIAL_TECHNICAL_LETTER.technicalResponsible;
    parsed.technicalResponsibleRole = INITIAL_TECHNICAL_LETTER.technicalResponsibleRole;
    parsed.artNumber = INITIAL_TECHNICAL_LETTER.artNumber;
    parsed.sstResponsible = INITIAL_TECHNICAL_LETTER.sstResponsible;
    parsed.sstResponsibleRole = INITIAL_TECHNICAL_LETTER.sstResponsibleRole;
    parsed.legalCompany = INITIAL_TECHNICAL_LETTER.legalCompany;
    parsed.companyCnpj = INITIAL_TECHNICAL_LETTER.companyCnpj;
    parsed.companyUnit = INITIAL_TECHNICAL_LETTER.companyUnit;
    parsed.subtitle = INITIAL_TECHNICAL_LETTER.subtitle;
    parsed.legalBasis = INITIAL_TECHNICAL_LETTER.legalBasis;
    if (!parsed.duties || parsed.duties.length !== 7) {
      parsed.duties = INITIAL_TECHNICAL_LETTER.duties;
    }
    localStorage.setItem(TECHNICAL_LETTER_STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  } catch (err) {
    console.error('Erro ao ler carta do responsável técnico:', err);
    return INITIAL_TECHNICAL_LETTER;
  }
}

export function saveTechnicalLetter(data: TechnicalLetterDocument): void {
  try {
    localStorage.setItem(TECHNICAL_LETTER_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Erro ao salvar carta do responsável técnico:', err);
  }
}

export function getStoredDecharDoc(): DecharacterizationControlDocument {
  try {
    const raw = localStorage.getItem(DECHAR_DOC_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DECHAR_DOC_STORAGE_KEY, JSON.stringify(INITIAL_DECHAR_CONTROL));
      return INITIAL_DECHAR_CONTROL;
    }
    const parsed = JSON.parse(raw);
    parsed.subtitle = '';
    localStorage.setItem(DECHAR_DOC_STORAGE_KEY, JSON.stringify(parsed));
    return parsed;
  } catch (err) {
    console.error('Erro ao ler controle de descaracterização:', err);
    return INITIAL_DECHAR_CONTROL;
  }
}

export function saveDecharDoc(data: DecharacterizationControlDocument): void {
  try {
    localStorage.setItem(DECHAR_DOC_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error('Erro ao salvar controle de descaracterização:', err);
  }
}

