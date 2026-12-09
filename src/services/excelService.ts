/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Excel Spreadsheet Import and Export Service (SheetJS / XLSX)
 * Full support for NR-33 Confined Spaces Inventory, Decharacterization Forms,
 * Technical Responsible Records, and Gas Detectors.
 */

import * as XLSX from 'xlsx';
import { ConfinedSpace, GeometryType, ConditionEC, DecharacterizationForm, TechnicalResponsibleRecord } from '../types/nr33.ts';

/**
 * Helper to normalize string for comparison (removes accents, casing, special chars)
 */
function cleanKey(str: string): string {
  return (str || '')
    .toString()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

// ====================================================================
// 1. INVENTÁRIO DE ESPAÇOS CONFINADOS (NR-33)
// ====================================================================

export function exportSpacesToExcel(spaces: ConfinedSpace[]): void {
  const rows = spaces.map(s => ({
    'TAG do Equipamento': s.equipmentTag || '',
    'Nome do Espaço Confinado': s.name || '',
    'Unidade': s.unit || 'Industria',
    'Setor': s.sector || s.unitSector || '',
    'Localização': s.location || '',
    'Condição': s.condition || 'Ativo',
    'Status Descaracterizado': s.isDecharacterized ? 'Descaracterizado (SMS-F001)' : 'Ativo NR-33',
    'Geometria': s.geometry || 'Cilíndrico Vertical',
    'Volume (m³)': s.volumeM3 || 0,
    'Altura (m)': s.heightMeters || 0,
    'Largura / Diâmetro (m)': s.widthMeters || 0,
    'Comprimento (m)': s.lengthMeters || 0,
    'Qtd Bocas de Visita': s.multiplesQuantity || s.bvQuantity || 1,
    'Diâmetro BV Sup (m)': s.bvUpperDiameterMeters || 0,
    'Diâmetro BV Inf (m)': s.bvLowerDiameterMeters || 0,
    'Conteúdo e Finalidade': s.contentPurpose || '',
    'Motivos de Acesso': (s.accessReasons || []).join('; '),
    'Periodicidade de Entrada': s.entryPeriodicity || 'Mensal',
    'Materiais Estruturais': (s.structureMaterials || []).join('; '),
    'Riscos Externos': (s.externalRisks || []).join('; '),
    'Possui Sinalização': s.isSignposted ? 'Sim' : 'Não',
    'Tipo de Iluminação': s.lightingType || 'Externa',
    'Produto Químico Envolvido': s.chemicalInvolved ? 'Sim' : 'Não',
    'Nome do Produto Químico': s.chemicalProductName || '',
    'Localização da FISPQ': s.fispqLocation || '',
    'Pontos de Bloqueio LOTO': (s.lotoPoints || []).map(p => `[${p.type}] ${p.notes}`).join(' | '),
    'Responsável SST (Elaboração)': s.inspectorName || '',
    'Registro SST': s.inspectorRegistration || '',
    'Responsável Técnico (SST)': s.technicalResponsibleName || '',
    'Registro RT': s.technicalResponsibleRegistration || '',
    'Responsável da Área': s.areaResponsibleName || '',
    'Gestor da Área': s.areaManagerName || '',
    'Data do Levantamento': s.surveyDate || '',
    'Latitude GPS': s.gpsLatitude || '',
    'Longitude GPS': s.gpsLongitude || '',
    'Observações Gerais': s.generalObservations || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Set column widths
  worksheet['!cols'] = [
    { wch: 18 }, // TAG
    { wch: 28 }, // Nome
    { wch: 15 }, // Unidade
    { wch: 22 }, // Setor
    { wch: 30 }, // Localização
    { wch: 12 }, // Condição
    { wch: 25 }, // Status Descaracterizado
    { wch: 22 }, // Geometria
    { wch: 14 }, // Volume
    { wch: 12 }, // Altura
    { wch: 18 }, // Largura
    { wch: 16 }, // Comprimento
    { wch: 18 }, // Qtd BV
    { wch: 18 }, // BV Sup
    { wch: 18 }, // BV Inf
    { wch: 35 }, // Conteúdo
    { wch: 30 }, // Motivos
    { wch: 20 }, // Periodicidade
    { wch: 25 }, // Materiais
    { wch: 30 }, // Riscos
    { wch: 15 }, // Sinalizado
    { wch: 18 }, // Iluminação
    { wch: 18 }, // Químico
    { wch: 30 }, // Nome Químico
    { wch: 25 }, // FISPQ
    { wch: 45 }, // LOTO
    { wch: 25 }, // Inspetor
    { wch: 20 }, // Registro SST
    { wch: 25 }, // RT
    { wch: 20 }, // Registro RT
    { wch: 25 }, // Resp Área
    { wch: 25 }, // Gestor
    { wch: 18 }, // Data
    { wch: 15 }, // Lat
    { wch: 15 }, // Long
    { wch: 40 }, // Obs
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Inventário ECs NR33');

  const today = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `UISA_Inventario_Espacos_Confinados_NR33_${today}.xlsx`);
}

/**
 * Downloads a pre-formatted empty or sample spreadsheet template for easy bulk onboarding
 */
export function downloadSpacesTemplateExcel(): void {
  const templateRows = [
    {
      'TAG do Equipamento': 'TQ-CALDO-01',
      'Nome do Espaço Confinado': 'Tanque de Caldo Clarificado',
      'Unidade': 'Industria',
      'Setor': 'Extração e Tratamento de Caldo',
      'Localização': 'Pátio de Tanques - Cota +4.5m',
      'Condição': 'Ativo',
      'Geometria': 'Cilíndrico Vertical',
      'Altura (m)': 6.5,
      'Largura / Diâmetro (m)': 4.2,
      'Comprimento (m)': 4.2,
      'Volume (m³)': 90.0,
      'Qtd Bocas de Visita': 2,
      'Diâmetro BV Sup (m)': 0.60,
      'Diâmetro BV Inf (m)': 0.60,
      'Conteúdo e Finalidade': 'Armazenamento temporário de caldo clarificado para decantação',
      'Motivos de Acesso': 'Limpeza com Hidrojato; Inspeção Visual; Manutenção',
      'Periodicidade de Entrada': 'Mensal',
      'Materiais Estruturais': 'Metal (Aço Carbono / Inox)',
      'Riscos Externos': 'Queda com diferença de nível; Batida contra estruturas',
      'Possui Sinalização': 'Sim',
      'Tipo de Iluminação': 'Iluminação de Segurança 12V / 24V',
      'Produto Químico Envolvido': 'Não',
      'Nome do Produto Químico': '',
      'Responsável SST (Elaboração)': 'José Jacildo',
      'Registro SST': 'Téc. Seg. Trabalho · MTE 0048219-SP',
      'Responsável Técnico (SST)': 'Carlos Eduardo Mendes',
      'Registro RT': 'CREA 148920/D',
      'Gestor da Área': 'Marcos Vinícius Silva',
      'Data do Levantamento': new Date().toISOString().split('T')[0],
      'Observações Gerais': 'Exige ventilação forçada mecânica por no mínimo 30 min antes da entrada e raqueteamento das tubulações de entrada.'
    },
    {
      'TAG do Equipamento': 'COZ-MA-01',
      'Nome do Espaço Confinado': 'Cozedor de Massa A nº 01',
      'Unidade': 'Industria',
      'Setor': 'Fabricação de Açúcar',
      'Localização': 'Prédio da Cristalização - Piso +12m',
      'Condição': 'Ativo',
      'Geometria': 'Cilíndrico Vertical',
      'Altura (m)': 5.2,
      'Largura / Diâmetro (m)': 3.8,
      'Comprimento (m)': 3.8,
      'Volume (m³)': 58.9,
      'Qtd Bocas de Visita': 2,
      'Diâmetro BV Sup (m)': 0.60,
      'Diâmetro BV Inf (m)': 0.60,
      'Conteúdo e Finalidade': 'Cristalização de sacarose sob vácuo',
      'Motivos de Acesso': 'Limpeza Manual; Solda Elétrica; Inspeção Visual',
      'Periodicidade de Entrada': 'Mensal',
      'Materiais Estruturais': 'Metal (Aço Carbono / Inox)',
      'Riscos Externos': 'Exposição a intempéries / Calor extremo; Batida contra estruturas',
      'Possui Sinalização': 'Sim',
      'Tipo de Iluminação': 'Externa',
      'Produto Químico Envolvido': 'Sim',
      'Nome do Produto Químico': 'Soda Cáustica (NaOH 50%) para desincrustação',
      'Responsável SST (Elaboração)': 'José Jacildo',
      'Registro SST': 'MTE 0048219-SP',
      'Responsável Técnico (SST)': 'Carlos Eduardo Mendes',
      'Registro RT': 'CREA 148920/D',
      'Gestor da Área': 'Roberto Alves de Toledo',
      'Data do Levantamento': new Date().toISOString().split('T')[0],
      'Observações Gerais': 'Bloqueio LOTO elétrico no motor do agitador e raqueteamento de vapor obrigatórios.'
    }
  ];

  const worksheet = XLSX.utils.json_to_sheet(templateRows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Modelo Importacao ECs');

  XLSX.writeFile(workbook, 'Modelo_Importacao_Planilha_Inventario_NR33_UISA.xlsx');
}

/**
 * Parses an Excel (.xlsx / .xls / .csv) file and converts rows into ConfinedSpace objects
 */
export async function parseSpacesFromExcel(file: File): Promise<{
  spaces: ConfinedSpace[];
  count: number;
  errors: string[];
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        const errors: string[] = [];
        const spaces: ConfinedSpace[] = [];

        rawRows.forEach((row, index) => {
          // Normalize row keys for flexible matching
          const normalizedRow: Record<string, any> = {};
          Object.keys(row).forEach(key => {
            normalizedRow[cleanKey(key)] = row[key];
          });

          // Helper to extract value from multiple possible header variants
          const getVal = (...keys: string[]): string => {
            for (const k of keys) {
              const clean = cleanKey(k);
              if (normalizedRow[clean] !== undefined && normalizedRow[clean] !== '') {
                return String(normalizedRow[clean]).trim();
              }
            }
            return '';
          };

          const getNum = (...keys: string[]): number => {
            const val = getVal(...keys);
            if (!val) return 0;
            const parsed = parseFloat(val.replace(',', '.'));
            return isNaN(parsed) ? 0 : parsed;
          };

          // Mandatory or core identifiers
          let tag = getVal('tag', 'tagdoequipamento', 'ntag', 'notag', 'codigo', 'cod', 'identificacao');
          let name = getVal('nome', 'nomedoespacoconfinado', 'equipamento', 'espacoconfinado', 'descricao', 'titulo');
          
          if (!tag && !name) {
            // Ignore completely empty lines
            return;
          }

          if (!tag && name) {
            tag = `TAG-${cleanKey(name).substring(0, 8).toUpperCase()}`;
          }
          if (!name && tag) {
            name = `Equipamento ${tag}`;
          }

          const unit = getVal('unidade', 'unid', 'planta') || 'Industria';
          const sector = getVal('setor', 'area', 'areaoperacional', 'departamento') || 'Operacional Geral';
          const location = getVal('localizacao', 'local', 'cota', 'predio', 'pavimento') || 'Área Operacional UISA';

          const conditionRaw = getVal('condicao', 'status', 'ativo') || 'Ativo';
          const condition: ConditionEC = conditionRaw.toLowerCase().includes('inativo') ? 'Inativo' : 'Ativo';

          let geometryRaw = getVal('geometria', 'formato', 'tipoformato');
          let geometry: GeometryType = 'Cilíndrico Vertical';
          if (geometryRaw.toLowerCase().includes('horizontal')) geometry = 'Cilíndrico Horizontal';
          else if (geometryRaw.toLowerCase().includes('retangular') || geometryRaw.toLowerCase().includes('cubico')) geometry = 'Retangular / Cúbico';
          else if (geometryRaw.toLowerCase().includes('conico') || geometryRaw.toLowerCase().includes('cônico')) geometry = 'Cônico';
          else if (geometryRaw.toLowerCase().includes('esferico') || geometryRaw.toLowerCase().includes('esférico')) geometry = 'Esférico';
          else if (geometryRaw.toLowerCase().includes('irregular')) geometry = 'Irregular';

          const heightMeters = getNum('altura', 'alturam', 'alt');
          const widthMeters = getNum('largura', 'larguram', 'diametro', 'diametrom');
          const lengthMeters = getNum('comprimento', 'comprimentom', 'profundidade');
          
          let volumeM3 = getNum('volume', 'volumem3', 'capacidade');
          let volumeAutoCalculated = false;

          // Auto-calculate volume if dimensions exist and volume wasn't specified
          if (volumeM3 <= 0 && heightMeters > 0 && widthMeters > 0) {
            volumeAutoCalculated = true;
            if (geometry === 'Cilíndrico Vertical' || geometry === 'Cilíndrico Horizontal') {
              const radius = widthMeters / 2;
              volumeM3 = Math.round(Math.PI * radius * radius * (geometry === 'Cilíndrico Vertical' ? heightMeters : (lengthMeters || heightMeters)) * 10) / 10;
            } else if (geometry === 'Retangular / Cúbico') {
              volumeM3 = Math.round(heightMeters * widthMeters * (lengthMeters || widthMeters) * 10) / 10;
            } else {
              volumeM3 = Math.round(heightMeters * widthMeters * (lengthMeters || widthMeters) * 0.7 * 10) / 10;
            }
          }

          const multiplesQuantity = Math.max(1, Math.round(getNum('qtdbocasdevisita', 'bocasdevisita', 'bocadevisita', 'qtdbv', 'bv') || 1));
          const bvUpperDiameterMeters = getNum('diametrobvsup', 'bvsuperior', 'bvsup') || 0.60;
          const bvLowerDiameterMeters = getNum('diametrobvinf', 'bvinferior', 'bvinf') || 0.60;

          const contentPurpose = getVal('conteudoeinalidade', 'conteudo', 'finalidade', 'uso') || 'Operações industriais UISA';
          
          const accessReasonsRaw = getVal('motivosdeacesso', 'motivos', 'acesso', 'motivo');
          const accessReasons = accessReasonsRaw
            ? accessReasonsRaw.split(/[;,|]/).map(s => s.trim()).filter(Boolean)
            : ['Limpeza Manual', 'Inspeção Visual'];

          const entryPeriodicityRaw = getVal('periodicidadedeentrada', 'periodicidade', 'frequencia') || 'Mensal';
          const entryPeriodicity = (['Diária', 'Semanal', 'Mensal', 'Anual', 'Raramente'].includes(entryPeriodicityRaw)
            ? entryPeriodicityRaw
            : 'Mensal') as any;

          const structureMaterialsRaw = getVal('materiaisestruturais', 'materiais', 'material', 'estrutura');
          const structureMaterials = structureMaterialsRaw
            ? structureMaterialsRaw.split(/[;,|]/).map(s => s.trim()).filter(Boolean)
            : ['Metal (Aço Carbono / Inox)'];

          const externalRisksRaw = getVal('riscosexternos', 'riscos', 'perigos');
          const externalRisks = externalRisksRaw
            ? externalRisksRaw.split(/[;,|]/).map(s => s.trim()).filter(Boolean)
            : ['Queda com diferença de nível', 'Batida contra estruturas'];

          const isSignpostedRaw = getVal('possuisinalizacao', 'sinalizado', 'placa');
          const isSignposted = isSignpostedRaw.toLowerCase().includes('nao') || isSignpostedRaw.toLowerCase().includes('não') ? false : true;

          const lightingType = getVal('tipodeiluminacao', 'iluminacao') || 'Iluminação de Segurança 12V / 24V';

          const chemicalInvolvedRaw = getVal('produtoquimicoenvolvido', 'quimico', 'quimicos');
          const chemicalInvolved = chemicalInvolvedRaw.toLowerCase().includes('sim') || chemicalInvolvedRaw.toLowerCase().includes('true');
          const chemicalProductName = getVal('nomedoprodutoquimico', 'produtoquimico', 'substancia');
          const fispqLocation = getVal('localizacaodafispq', 'fispq');

          const inspectorName = getVal('responsavelsst', 'inspetor', 'tecnico', 'elaborador') || 'José Jacildo';
          const inspectorRegistration = getVal('registrosst', 'registroinspetor') || 'Téc. Seg. Trabalho · MTE 0048219-SP';

          const technicalResponsibleName = getVal('responsaveltecnico', 'rt', 'engenheiro') || 'Carlos Eduardo Mendes';
          const technicalResponsibleRegistration = getVal('registrort', 'creart') || 'CREA 148920/D';

          const areaResponsibleName = getVal('responsaveldaarea', 'resparea');
          const areaManagerName = getVal('gestordaarea', 'gerente', 'gestor') || 'Roberto Alves de Toledo';

          const surveyDate = getVal('datadolevantamento', 'data') || new Date().toISOString().split('T')[0];
          const generalObservations = getVal('observacoesgerais', 'observacoes', 'obs', 'nota');

          const gpsLatitude = getNum('latitudegps', 'latitude', 'lat');
          const gpsLongitude = getNum('longitudegps', 'longitude', 'long');

          const spaceItem: ConfinedSpace = {
            id: `ec-imported-${Date.now()}-${index}`,
            name,
            equipmentTag: tag.toUpperCase(),
            unit,
            sector,
            unitSector: `${unit} - ${sector}`,
            location,
            condition,
            surveyDate,
            inspectorName,
            inspectorRegistration,
            technicalResponsibleName,
            technicalResponsibleRegistration,
            areaResponsibleName,
            areaManagerName,
            contentPurpose,
            accessReasons,
            entryPeriodicity,
            chemicalInvolved,
            chemicalProductName: chemicalInvolved ? chemicalProductName : undefined,
            fispqLocation,
            description: `${name} (${tag}) localizado em ${location}.`,
            attachedEquipments: '',
            isSignposted,
            structureMaterials,
            lotoPoints: [
              {
                id: `loto-imp-${index}-1`,
                type: 'Mecânico',
                checked: true,
                notes: 'Bloqueio de válvulas e raqueteamento de tubulações conforme procedimento padrão UISA.'
              },
              {
                id: `loto-imp-${index}-2`,
                type: 'Elétrico',
                checked: true,
                notes: 'Desligamento e travamento com cadeado e garra múltipla LOTO na chave geral/CCM.'
              }
            ],
            heightMeters,
            widthMeters,
            lengthMeters,
            geometry,
            volumeM3,
            volumeAutoCalculated,
            multiplesQuantity,
            bvUpperDiameterMeters,
            bvLowerDiameterMeters,
            bvQuantity: multiplesQuantity,
            signageTypes: ['PVC comum (fotoluminescente)', 'Placa Metálica com relevo'],
            lightingType,
            externalRisks,
            gpsLatitude: gpsLatitude !== 0 ? gpsLatitude : undefined,
            gpsLongitude: gpsLongitude !== 0 ? gpsLongitude : undefined,
            generalObservations,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            syncStatus: 'synced',
          };

          spaces.push(spaceItem);
        });

        resolve({ spaces, count: spaces.length, errors });
      } catch (err: any) {
        console.error('Erro ao processar planilha Excel:', err);
        reject(new Error(`Falha ao ler arquivo Excel: ${err?.message || err}`));
      }
    };

    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}

// ====================================================================
// 2. FICHAS DE DESCARACTERIZAÇÃO (SMS-F001)
// ====================================================================

export function exportDecharsToExcel(dechars: DecharacterizationForm[]): void {
  const rows = dechars.map(d => ({
    'Código Documento': d.documentCode,
    'TAG do Equipamento': d.equipmentTag,
    'Status': d.status,
    'Unidade': d.unidade || 'Industria',
    'Setor': d.sector,
    'Local do Espaço': d.confinedSpaceLocation,
    'Solicitante': d.applicantName,
    'Data Avaliação': d.surveyDateTime ? new Date(d.surveyDateTime).toLocaleDateString('pt-BR') : '',
    'Pilar 1: Ocupação Contínua': d.criteria.designedForContinuousHumanOccupancy ? 'Sim' : 'Não',
    'Pilar 2: Meios Limitados Entrada/Saída': d.criteria.hasLimitedEntryExit ? 'Sim' : 'Não',
    'Pilar 3: Atmosfera Perigosa': d.criteria.hasDangerousAtmosphere ? 'Sim' : 'Não',
    'Trava: Risco de Engolfamento/Afogamento': d.criteria.hasEngulfmentRisk ? 'Sim (Bloqueia)' : 'Não',
    'Requer POP': d.actionPlanPopRequired ? 'Sim' : 'Não',
    'Requer APR/PT': d.actionPlanAprPtRequired ? 'Sim' : 'Não',
    'Responsável Técnico': d.technicalResponsible.name,
    'Registro RT': d.technicalResponsible.registration || '',
    'Técnico SST': d.safetyTechnician.name,
    'Registro SST': d.safetyTechnician.registration || '',
    'Gestor da Área': d.areaManager.name,
    'Declaração Formal': d.formalDeclarationText,
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 18 }, { wch: 18 }, { wch: 20 }, { wch: 15 }, { wch: 22 },
    { wch: 30 }, { wch: 20 }, { wch: 15 }, { wch: 25 }, { wch: 28 },
    { wch: 25 }, { wch: 30 }, { wch: 14 }, { wch: 14 }, { wch: 25 },
    { wch: 18 }, { wch: 22 }, { wch: 18 }, { wch: 22 }, { wch: 45 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Descaracterizações SMS-F001');

  const today = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `UISA_Fichas_Descaracterizacao_NR33_${today}.xlsx`);
}

// ====================================================================
// 3. RESPONSÁVEIS TÉCNICOS E REPRESENTANTES LEGAIS
// ====================================================================

export function exportTechnicalResponsiblesToExcel(records: TechnicalResponsibleRecord[]): void {
  const rows = records.map(r => ({
    'Status': r.status,
    'Vigência Atual': r.isCurrent ? 'Sim (Vigente)' : 'Não (Histórico)',
    'Data de Início': r.startDate,
    'Data de Término': r.endDate || 'Vigente',
    'Nº ART': r.artNumber,
    // RT
    'RT - Matrícula': r.technicalResponsible.matricula,
    'RT - CPF': r.technicalResponsible.cpf,
    'RT - Nome Completo': r.technicalResponsible.nome,
    'RT - Cargo': r.technicalResponsible.cargo,
    'RT - Registro Profissional': r.technicalResponsible.registroProfissional,
    'RT - Data Assinatura Digital': r.technicalResponsible.signatureDate || 'Pendente',
    // Legal
    'Representante Legal - Matrícula': r.legalRepresentative.matricula,
    'Representante Legal - CPF': r.legalRepresentative.cpf,
    'Representante Legal - Nome': r.legalRepresentative.nome,
    'Representante Legal - Cargo': r.legalRepresentative.cargo,
    'Representante Legal - Registro': r.legalRepresentative.registroProfissional,
    'Representante Legal - Data Assinatura': r.legalRepresentative.signatureDate || 'Pendente',
    'Documento Escaneado Anexado': r.scannedPdf ? `Sim (${r.scannedPdf.fileName})` : 'Não',
    'Observações': r.notes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 14 }, { wch: 25 },
    { wch: 14 }, { wch: 16 }, { wch: 25 }, { wch: 28 }, { wch: 20 }, { wch: 22 },
    { wch: 14 }, { wch: 16 }, { wch: 25 }, { wch: 30 }, { wch: 22 }, { wch: 22 },
    { wch: 25 }, { wch: 40 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Responsáveis Técnicos NR33');

  const today = new Date().toISOString().split('T')[0];
  XLSX.writeFile(workbook, `UISA_Responsaveis_Tecnicos_NR33_${today}.xlsx`);
}

export async function parseTechnicalResponsiblesFromExcel(file: File): Promise<{
  records: TechnicalResponsibleRecord[];
  count: number;
}> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const buffer = e.target?.result as ArrayBuffer;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const rawRows: Record<string, any>[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

        const records: TechnicalResponsibleRecord[] = [];

        rawRows.forEach((row, idx) => {
          const normalized: Record<string, any> = {};
          Object.keys(row).forEach(k => {
            normalized[cleanKey(k)] = row[k];
          });

          const getVal = (...keys: string[]): string => {
            for (const k of keys) {
              const clean = cleanKey(k);
              if (normalized[clean] !== undefined && normalized[clean] !== '') {
                return String(normalized[clean]).trim();
              }
            }
            return '';
          };

          const rtNome = getVal('rtnomecompleto', 'rtnome', 'nome', 'responsaveltecnico');
          if (!rtNome) return;

          const rec: TechnicalResponsibleRecord = {
            id: `tr-imp-${Date.now()}-${idx}`,
            startDate: getVal('datadeinicio', 'inicio', 'data') || new Date().toISOString().split('T')[0],
            endDate: getVal('datadetermino', 'termino', 'fim') || '',
            isCurrent: idx === 0,
            status: idx === 0 ? 'Vigente' : 'Encerrado',
            artNumber: getVal('noart', 'art', 'artnumber') || 'ART CREA-SP Pendente',
            notes: getVal('observacoes', 'obs', 'notas') || 'Importado via planilha Excel',
            technicalResponsible: {
              matricula: getVal('rtmatricula', 'matricula') || '00000',
              cpf: getVal('rtcpf', 'cpf') || '000.000.000-00',
              nome: rtNome,
              cargo: getVal('rtcargo', 'cargo') || 'Engenheiro de Segurança do Trabalho',
              registroProfissional: getVal('rtregistroprofissional', 'registro', 'crea') || 'CREA',
            },
            legalRepresentative: {
              matricula: getVal('representantelegalmatricula', 'repmatricula') || '00000',
              cpf: getVal('representantelegalcpf', 'repcpf') || '000.000.000-00',
              nome: getVal('representantelegalnome', 'representantelegal', 'repnome') || 'Diretoria UISA',
              cargo: getVal('representantelegalcargo', 'repcargo') || 'Diretor Executivo',
              registroProfissional: getVal('representantelegalregistro', 'repregistro') || 'Procurador Legal',
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          records.push(rec);
        });

        resolve({ records, count: records.length });
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
}
