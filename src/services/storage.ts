/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ConfinedSpace } from '../types/nr33.ts';
import { INITIAL_CONFINED_SPACES } from '../data/initialData.ts';

const STORAGE_KEY = 'nr33_confined_spaces_v1';
const PENDING_SYNC_KEY = 'nr33_pending_sync_queue';

export function getStoredConfinedSpaces(): ConfinedSpace[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_CONFINED_SPACES));
      return INITIAL_CONFINED_SPACES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      // Ensure the official UISA croqui and photo are present
      const coz = parsed.find((s: ConfinedSpace) => s.id === 'ec-cozedor-massa-b');
      if (coz) {
        let changed = false;
        if (!coz.sketchDataUrl || coz.mainPhotoUrl?.includes('unsplash')) {
          coz.mainPhotoUrl = '/assets/aistudio/image_f24d798b.png';
          coz.sketchDataUrl = '/assets/aistudio/image_924a2fc7.png';
          changed = true;
        }
        if (!coz.areaResponsibleName) {
          coz.areaResponsibleName = 'Marcos Vinícius Silva';
          coz.areaResponsibleRole = 'Supervisor de Produção e Extração';
          changed = true;
        }
        if (!coz.areaManagerName) {
          coz.areaManagerName = 'Roberto Alves de Toledo';
          coz.areaManagerRole = 'Gerente Industrial da Unidade';
          changed = true;
        }
        if (changed) {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        }
      }
      return parsed;
    }
    return INITIAL_CONFINED_SPACES;
  } catch (err) {
    console.error('Erro ao ler armazenamento local:', err);
    return INITIAL_CONFINED_SPACES;
  }
}

export function saveConfinedSpaces(spaces: ConfinedSpace[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(spaces));
  } catch (err) {
    console.error('Erro ao salvar no armazenamento local:', err);
  }
}

export function saveSingleConfinedSpace(space: ConfinedSpace): ConfinedSpace[] {
  const current = getStoredConfinedSpaces();
  const index = current.findIndex(s => s.id === space.id);
  
  const updatedSpace: ConfinedSpace = {
    ...space,
    updatedAt: new Date().toISOString(),
    syncStatus: navigator.onLine ? 'synced' : 'pending',
  };

  let updatedList: ConfinedSpace[];
  if (index >= 0) {
    updatedList = [...current];
    updatedList[index] = updatedSpace;
  } else {
    updatedList = [updatedSpace, ...current];
  }

  saveConfinedSpaces(updatedList);
  return updatedList;
}

export function deleteConfinedSpace(id: string): ConfinedSpace[] {
  const current = getStoredConfinedSpaces();
  const filtered = current.filter(s => s.id !== id);
  saveConfinedSpaces(filtered);
  return filtered;
}

export function clearAllConfinedSpaces(): ConfinedSpace[] {
  saveConfinedSpaces([]);
  return [];
}

export function exportDatabaseJSON(): string {
  const spaces = getStoredConfinedSpaces();
  return JSON.stringify(spaces, null, 2);
}

export function importDatabaseJSON(jsonString: string): boolean {
  try {
    const parsed = JSON.parse(jsonString);
    if (Array.isArray(parsed)) {
      saveConfinedSpaces(parsed);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function resetToSeedData(): ConfinedSpace[] {
  saveConfinedSpaces(INITIAL_CONFINED_SPACES);
  localStorage.setItem(DECHAR_STORAGE_KEY, JSON.stringify(INITIAL_DECHARACTERIZATIONS));
  return INITIAL_CONFINED_SPACES;
}

// ====================================================================
// STORAGE: FICHA DE DESCARACTERIZAÇÃO (SMS-F001-REV00)
// ====================================================================

import { DecharacterizationForm } from '../types/nr33.ts';

const DECHAR_STORAGE_KEY = 'nr33_decharacterizations_sms_f001_v1';

export const INITIAL_DECHARACTERIZATIONS: DecharacterizationForm[] = [
  {
    id: 'desc-tq-vent-12',
    documentCode: 'SMS-F001-REV00',
    company: 'Usinas Itamarati S/A - UISA',
    unidade: 'Industria',
    sector: 'Tratamento de Água Industrial (ETA)',
    equipmentTag: 'TQ-VENT-12',
    confinedSpaceLocation: 'Estação de Tratamento de Água - Pátio de Decantadores',
    applicantName: 'Engenharia de Manutenção / José Jacildo',
    surveyDateTime: '2026-10-23T09:30:00.000Z',
    criteria: {
      designedForContinuousHumanOccupancy: false,
      commentContinuousOccupancy: 'Construção original cilíndrica vertical sem iluminação predial permanente.',
      hasLimitedEntryExit: false,
      commentLimitedEntryExit: 'Abertura de porta lateral industrial de 2,20m x 1,80m com rota de fuga desimpedida ao nível do solo.',
      hasDangerousAtmosphere: false,
      commentDangerousAtmosphere: 'Equipamento desativado, lavado, com bloqueio cego nas tubulações e medição contínua de O2 em 20,9%.',
      hasEngulfmentRisk: false,
      commentEngulfmentRisk: 'Sem armazenamento ou manuseio de materiais granulados, particulados ou fluidos acumuláveis.',
    },
    actionPlanPopRequired: true,
    actionPlanPopNotes: 'Procedimento POP-ETA-019 aprovado para atividades de inspeção interna sem obrigatoriedade de PET.',
    actionPlanAprPtRequired: true,
    actionPlanAprPtNotes: 'Emissão de Permissão de Trabalho (PT) convencional para serviços a quente e eletricidade.',
    technicalResponsible: {
      name: 'Carlos Eduardo Mendes',
      role: 'Responsável Técnico (Eng. Segurança)',
      registration: 'CREA 148920/D',
      date: '23/10/2026 10:15',
    },
    safetyTechnician: {
      name: 'José Jacildo',
      role: 'Técnico em Segurança do Trabalho (TST)',
      registration: 'MTE 0048219-SP',
      date: '23/10/2026 10:30',
    },
    areaManager: {
      name: 'Marcos Aurelio Silveira',
      role: 'Gestor da Área Operacional',
      registration: 'Matrícula 88412',
      date: '23/10/2026 11:00',
    },
    formalDeclarationText:
      'Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área. Ressaltamos a obrigatoriedade da elaboração/revisão de Procedimento Operacional Padrão (POP) e Análise Preliminar de Risco (APR) ou Permissão de Trabalho (PT) contemplando riscos remanescentes.',
    status: 'Descaracterizado',
    createdAt: '2026-10-23T09:30:00.000Z',
    updatedAt: '2026-10-23T11:00:00.000Z',
  },
  {
    id: 'desc-dique-lub-01',
    documentCode: 'SMS-F001-REV00',
    company: 'Usinas Itamarati S/A - UISA',
    unidade: 'Posto de combustível',
    sector: 'Pista e Dique de Contenção',
    equipmentTag: 'DIQUE-POSTO-01',
    confinedSpaceLocation: 'Dique de contenção de óleo lubrificante ao lado da bomba 03',
    applicantName: 'Rogério Lima (Líder Posto)',
    surveyDateTime: '2026-10-25T14:00:00.000Z',
    criteria: {
      designedForContinuousHumanOccupancy: false,
      commentContinuousOccupancy: 'Bacia de contenção aberta.',
      hasLimitedEntryExit: false,
      commentLimitedEntryExit: 'Acesso por escada metálica permanente de 80 cm de largura sem restrição.',
      hasDangerousAtmosphere: false,
      commentDangerousAtmosphere: 'Ambiente totalmente aberto, sem acúmulo de vapores e ventilação natural plena.',
      hasEngulfmentRisk: false,
      commentEngulfmentRisk: 'Não há sólidos a granel nem líquidos em nível que causem afogamento.',
    },
    actionPlanPopRequired: true,
    actionPlanPopNotes: 'Procedimento POP-POSTO-004 para limpeza periódica com EPC de proteção contra quedas.',
    actionPlanAprPtRequired: false,
    technicalResponsible: {
      name: 'Carlos Eduardo Mendes',
      role: 'Responsável Técnico (Eng. Segurança)',
      registration: 'CREA 148920/D',
      date: '25/10/2026 15:00',
    },
    safetyTechnician: {
      name: 'José Jacildo',
      role: 'Técnico em Segurança do Trabalho (TST)',
      registration: 'MTE 0048219-SP',
      date: '25/10/2026 15:20',
    },
    areaManager: {
      name: 'Alexandre Pires',
      role: 'Gestor da Área Operacional',
      registration: 'Matrícula 77219',
      date: '25/10/2026 16:00',
    },
    formalDeclarationText:
      'Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área.',
    status: 'Descaracterizado',
    createdAt: '2026-10-25T14:00:00.000Z',
    updatedAt: '2026-10-25T16:00:00.000Z',
  },
  {
    id: 'desc-canal-irrig-04',
    documentCode: 'SMS-F001-REV00',
    company: 'Usinas Itamarati S/A - UISA',
    unidade: 'Agrícola',
    sector: 'Vinhaça & Fertirrigação',
    equipmentTag: 'CANAL-VINH-04',
    confinedSpaceLocation: 'Canal aberto de distribuição de fertirrigação - Talhão 42',
    applicantName: 'Equipe Agrícola / Vinhaça',
    surveyDateTime: '2026-10-26T11:00:00.000Z',
    criteria: {
      designedForContinuousHumanOccupancy: false,
      commentContinuousOccupancy: 'Vala aberta a céu aberto.',
      hasLimitedEntryExit: false,
      commentLimitedEntryExit: 'Acesso por talude suave com desnível de apenas 1 metro.',
      hasDangerousAtmosphere: false,
      commentDangerousAtmosphere: 'Área externa aberta com dispersão atmosférica imediata.',
      hasEngulfmentRisk: false,
      commentEngulfmentRisk: 'Canal seco em período de entressafra sem fluxo líquido.',
    },
    actionPlanPopRequired: true,
    actionPlanPopNotes: 'POP Agrícola 012 para manutenção de taludes.',
    actionPlanAprPtRequired: true,
    actionPlanAprPtNotes: 'APR de trabalho a céu aberto e proteção contra animais peçonhentos.',
    technicalResponsible: {
      name: 'Carlos Eduardo Mendes',
      role: 'Responsável Técnico (Eng. Segurança)',
      registration: 'CREA 148920/D',
      date: '26/10/2026 11:30',
    },
    safetyTechnician: {
      name: 'José Jacildo',
      role: 'Técnico em Segurança do Trabalho (TST)',
      registration: 'MTE 0048219-SP',
      date: '26/10/2026 11:45',
    },
    areaManager: {
      name: 'Danilo Rezende',
      role: 'Gestor da Área Agrícola',
      registration: 'Matrícula 91044',
      date: '26/10/2026 12:00',
    },
    formalDeclarationText:
      'Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área.',
    status: 'Descaracterizado',
    createdAt: '2026-10-26T11:00:00.000Z',
    updatedAt: '2026-10-26T12:00:00.000Z',
  }
];

export function getStoredDecharacterizations(): DecharacterizationForm[] {
  try {
    const raw = localStorage.getItem(DECHAR_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(DECHAR_STORAGE_KEY, JSON.stringify(INITIAL_DECHARACTERIZATIONS));
      return INITIAL_DECHARACTERIZATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_DECHARACTERIZATIONS;
  } catch (err) {
    console.error('Erro ao ler descaracterizações:', err);
    return INITIAL_DECHARACTERIZATIONS;
  }
}

export function saveSingleDecharacterization(form: DecharacterizationForm): DecharacterizationForm[] {
  const current = getStoredDecharacterizations();
  const index = current.findIndex(f => f.id === form.id);
  let updatedList: DecharacterizationForm[];

  const updatedForm: DecharacterizationForm = {
    ...form,
    updatedAt: new Date().toISOString(),
  };

  if (index >= 0) {
    updatedList = [...current];
    updatedList[index] = updatedForm;
  } else {
    updatedList = [updatedForm, ...current];
  }

  try {
    localStorage.setItem(DECHAR_STORAGE_KEY, JSON.stringify(updatedList));

    // Regra de Negócio NR 33: Ao preencher uma ficha de descaracterização e identificar a TAG do Equipamento,
    // o mesmo deve ser retirado da lista de ativo de inventário de ECs e destinado à lista de descaracterização
    try {
      const spaces = getStoredConfinedSpaces();
      let spaceChanged = false;
      const formTagClean = (updatedForm.equipmentTag || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const photoToSync = updatedForm.photo1Url || updatedForm.photo2Url;

      spaces.forEach((s) => {
        const sTagClean = (s.equipmentTag || (s as any).tag || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        const isTagMatch = Boolean(formTagClean && (sTagClean === formTagClean || sTagClean.includes(formTagClean) || formTagClean.includes(sTagClean)));
        const isIdMatch = Boolean(updatedForm.confinedSpaceId && s.id === updatedForm.confinedSpaceId);

        if (isTagMatch || isIdMatch) {
          // Desativa o equipamento do inventário de ativos e vincula à descaracterização
          s.condition = 'Inativo';
          s.isDecharacterized = true;
          s.decharacterizationId = updatedForm.id;
          s.decharacterizationDate = updatedForm.surveyDateTime || new Date().toISOString();
          
          if (photoToSync) {
            s.mainPhotoUrl = photoToSync;
          }
          spaceChanged = true;
        }
      });

      if (spaceChanged) {
        saveConfinedSpaces(spaces);
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('nr33_space_updated'));
        }
      }
    } catch (err) {
      console.error('Erro ao retirar equipamento do inventário ativo de ECs:', err);
    }
  } catch (e) {
    console.error('Erro ao salvar descaracterização:', e);
  }
  return updatedList;
}

export function importMultipleSpaces(incomingSpaces: ConfinedSpace[]): ConfinedSpace[] {
  const current = getStoredConfinedSpaces();
  const existingMap = new Map(current.map(s => [s.id, s]));

  incomingSpaces.forEach(newSpace => {
    // If equipmentTag exists, update it, otherwise add new
    const existingIndex = current.findIndex(
      s => s.id === newSpace.id || (newSpace.equipmentTag && s.equipmentTag.toUpperCase() === newSpace.equipmentTag.toUpperCase())
    );
    if (existingIndex >= 0) {
      current[existingIndex] = {
        ...current[existingIndex],
        ...newSpace,
        updatedAt: new Date().toISOString(),
      };
    } else {
      current.unshift(newSpace);
    }
  });

  saveConfinedSpaces(current);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nr33_space_updated'));
  }
  return current;
}

export function deleteDecharacterization(id: string): DecharacterizationForm[] {
  const current = getStoredDecharacterizations();
  const filtered = current.filter(f => f.id !== id);
  localStorage.setItem(DECHAR_STORAGE_KEY, JSON.stringify(filtered));
  return filtered;
}

