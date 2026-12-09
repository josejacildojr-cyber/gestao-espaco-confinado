/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Technical Responsible & Legal Representative Storage Service
 * Manages appointments, periods of responsibility, digital signatures,
 * scanned signed PDF attachments, and live synchronization with Carta RT (Governança Documental).
 */

import { TechnicalResponsibleRecord, PersonRegistration } from '../types/nr33.ts';
import { getStoredTechnicalLetter, saveTechnicalLetter } from './revisionData.ts';
import { saveDocAttachmentsToStorage, getAllAttachmentsFromStorage, AttachedFileItem } from './attachmentStorage.ts';

const TR_STORAGE_KEY = 'nr33_technical_responsibles_v1';

export const INITIAL_TECHNICAL_RESPONSIBLES: TechnicalResponsibleRecord[] = [
  {
    id: 'tr-uisa-2026-jacildo',
    startDate: '2026-01-10',
    endDate: '2027-01-10',
    isCurrent: true,
    status: 'Vigente',
    artNumber: 'ART CREA-SP nº 2401829103821',
    notes: 'Indicação e Nomeação Formal de Responsabilidade Técnica perante a Portaria MTP 1.690 / NR 33 (subitem 33.3.1 alínea "a").',
    technicalResponsible: {
      matricula: '10482',
      cpf: '028.941.820-14',
      nome: 'José Jacildo',
      cargo: 'Engenheiro de Segurança do Trabalho',
      registroProfissional: 'CREA 118492/D',
      signatureDate: '10/01/2026 09:30',
    },
    legalRepresentative: {
      matricula: '04192',
      cpf: '182.492.019-33',
      nome: 'Rodrigo Ribeiro Gonçalves',
      cargo: 'Diretor de Gente, Inovação e Administração',
      registroProfissional: 'CRA-MT 004819-D / Procurador Legal',
      signatureDate: '10/01/2026 10:15',
    },
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-01-10T10:15:00.000Z',
  },
  {
    id: 'tr-uisa-2025-anterior',
    startDate: '2025-01-15',
    endDate: '2026-01-09',
    isCurrent: false,
    status: 'Encerrado',
    artNumber: 'ART CREA-SP nº 2101928374100',
    notes: 'Mandato anterior encerrado por renovação periódica regulamentar do Programa de Gestão.',
    technicalResponsible: {
      matricula: '08491',
      cpf: '119.482.910-44',
      nome: 'Carlos Eduardo Mendes',
      cargo: 'Engenheiro de Segurança do Trabalho',
      registroProfissional: 'CREA 148920/D',
      signatureDate: '15/01/2025 08:30',
    },
    legalRepresentative: {
      matricula: '04192',
      cpf: '182.492.019-33',
      nome: 'Rodrigo Ribeiro Gonçalves',
      cargo: 'Diretor de Gente, Inovação e Administração',
      registroProfissional: 'CRA-MT 004819-D / Procurador Legal',
      signatureDate: '15/01/2025 09:00',
    },
    createdAt: '2025-01-15T08:00:00.000Z',
    updatedAt: '2026-01-09T18:00:00.000Z',
  }
];

export function getStoredTechnicalResponsibles(): TechnicalResponsibleRecord[] {
  try {
    const raw = localStorage.getItem(TR_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(TR_STORAGE_KEY, JSON.stringify(INITIAL_TECHNICAL_RESPONSIBLES));
      return INITIAL_TECHNICAL_RESPONSIBLES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return INITIAL_TECHNICAL_RESPONSIBLES;
  } catch (err) {
    console.error('Erro ao ler responsáveis técnicos do localStorage:', err);
    return INITIAL_TECHNICAL_RESPONSIBLES;
  }
}

export function getCurrentTechnicalResponsible(): TechnicalResponsibleRecord {
  const list = getStoredTechnicalResponsibles();
  const current = list.find(r => r.isCurrent) || list[0];
  return current || INITIAL_TECHNICAL_RESPONSIBLES[0];
}

export function saveTechnicalResponsibleRecord(record: TechnicalResponsibleRecord): TechnicalResponsibleRecord[] {
  const currentList = getStoredTechnicalResponsibles();
  const index = currentList.findIndex(r => r.id === record.id);
  
  const updatedRecord: TechnicalResponsibleRecord = {
    ...record,
    updatedAt: new Date().toISOString(),
  };

  let newList: TechnicalResponsibleRecord[];

  // If this record is marked as current, unmark any other record as current
  if (updatedRecord.isCurrent) {
    const sanitizedList = currentList.map(r => ({
      ...r,
      isCurrent: r.id === updatedRecord.id,
      status: r.id === updatedRecord.id ? ('Vigente' as const) : (r.status === 'Vigente' ? ('Encerrado' as const) : r.status)
    }));
    if (index >= 0) {
      sanitizedList[index] = updatedRecord;
      newList = sanitizedList;
    } else {
      newList = [updatedRecord, ...sanitizedList];
    }
  } else {
    if (index >= 0) {
      newList = [...currentList];
      newList[index] = updatedRecord;
    } else {
      newList = [updatedRecord, ...currentList];
    }
  }

  try {
    localStorage.setItem(TR_STORAGE_KEY, JSON.stringify(newList));
    
    // Sincronização automática com a Carta de Responsável Técnico em Governança Documental
    if (updatedRecord.isCurrent) {
      syncWithGovernanceCartaRT(updatedRecord);
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nr33_technical_responsible_updated', { detail: updatedRecord }));
    }
  } catch (e) {
    console.error('Erro ao salvar responsável técnico:', e);
  }

  return newList;
}

export function deleteTechnicalResponsibleRecord(id: string): TechnicalResponsibleRecord[] {
  const currentList = getStoredTechnicalResponsibles();
  const filtered = currentList.filter(r => r.id !== id);
  // Ensure at least one is current if available
  if (filtered.length > 0 && !filtered.some(r => r.isCurrent)) {
    filtered[0].isCurrent = true;
    filtered[0].status = 'Vigente';
    syncWithGovernanceCartaRT(filtered[0]);
  }
  localStorage.setItem(TR_STORAGE_KEY, JSON.stringify(filtered));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nr33_technical_responsible_updated'));
  }
  return filtered;
}

export function clearTechnicalResponsibleHistory(onlyNonCurrent = true): TechnicalResponsibleRecord[] {
  const currentList = getStoredTechnicalResponsibles();
  let remaining: TechnicalResponsibleRecord[];
  if (onlyNonCurrent) {
    // Keep only the current active record
    remaining = currentList.filter(r => r.isCurrent);
    if (remaining.length === 0 && currentList.length > 0) {
      remaining = [{ ...currentList[0], isCurrent: true, status: 'Vigente' }];
    }
  } else {
    remaining = [];
  }
  localStorage.setItem(TR_STORAGE_KEY, JSON.stringify(remaining));
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nr33_technical_responsible_updated'));
  }
  return remaining;
}


/**
 * Synchronize current technical responsible and legal representative with Carta RT in revisionData
 */
export function syncWithGovernanceCartaRT(record: TechnicalResponsibleRecord): void {
  try {
    const currentDoc = getStoredTechnicalLetter();
    const updated = {
      ...currentDoc,
      issueDate: record.startDate ? formatDatePt(record.startDate) : currentDoc.issueDate,
      validUntil: record.endDate ? formatDatePt(record.endDate) : currentDoc.validUntil,
      technicalResponsible: record.technicalResponsible.nome,
      technicalResponsibleRole: `${record.technicalResponsible.cargo} - ${record.technicalResponsible.registroProfissional}`,
      technicalResponsibleMatricula: record.technicalResponsible.matricula,
      technicalResponsibleCpf: record.technicalResponsible.cpf,
      technicalResponsibleRegistro: record.technicalResponsible.registroProfissional,
      artNumber: record.artNumber || currentDoc.artNumber,
      legalRepresentative: record.legalRepresentative.nome,
      legalRepresentativeRole: record.legalRepresentative.cargo,
      legalRepresentativeMatricula: record.legalRepresentative.matricula,
      legalRepresentativeCpf: record.legalRepresentative.cpf,
      legalRepresentativeRegistro: record.legalRepresentative.registroProfissional,
      signatureUrlRT: record.technicalResponsible.signatureUrl,
      signatureDateRT: record.technicalResponsible.signatureDate,
      signatureUrlLegal: record.legalRepresentative.signatureUrl,
      signatureDateLegal: record.legalRepresentative.signatureDate,
      scannedPdf: record.scannedPdf,
    };
    saveTechnicalLetter(updated);

    // If scanned PDF exists, automatically link it to Carta RT attachments
    const scanned = record.scannedPdf;
    if (scanned?.dataUrl) {
      getAllAttachmentsFromStorage().then(allAttachments => {
        const cartaFiles = allAttachments['carta_rt'] || [];
        const existingIdx = cartaFiles.findIndex(f => f.fileName.includes('Escaneado') || f.fileName === scanned.fileName);
        const item: AttachedFileItem = {
          id: `scanned-carta-rt-${record.id}`,
          fileName: scanned.fileName || `Carta_RT_Assinada_Escaneada_${record.technicalResponsible.matricula}.pdf`,
          fileSize: scanned.fileSize || '1.2 MB',
          uploadedAt: scanned.uploadDate || new Date().toLocaleDateString('pt-BR'),
          dataUrl: scanned.dataUrl,
          fileType: 'pdf',
        };
        let updatedFiles: AttachedFileItem[];
        if (existingIdx >= 0) {
          updatedFiles = [...cartaFiles];
          updatedFiles[existingIdx] = item;
        } else {
          updatedFiles = [item, ...cartaFiles];
        }
        saveDocAttachmentsToStorage('carta_rt', updatedFiles);
      }).catch(err => console.error('Erro ao sincronizar anexo escaneado com carta_rt:', err));
    }
  } catch (err) {
    console.error('Erro ao sincronizar Carta RT:', err);
  }
}

function formatDatePt(dateStr: string): string {
  if (!dateStr) return '';
  if (dateStr.includes('/')) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Save digital signature for either Technical Responsible or Legal Representative
 */
export function saveSignatureToCurrent(
  role: 'rt' | 'legal',
  signatureDataUrl: string
): TechnicalResponsibleRecord {
  const current = getCurrentTechnicalResponsible();
  const dateStr = new Date().toLocaleString('pt-BR');
  
  if (role === 'rt') {
    current.technicalResponsible.signatureUrl = signatureDataUrl;
    current.technicalResponsible.signatureDate = dateStr;
  } else {
    current.legalRepresentative.signatureUrl = signatureDataUrl;
    current.legalRepresentative.signatureDate = dateStr;
  }
  
  saveTechnicalResponsibleRecord(current);
  return current;
}

/**
 * Upload and save scanned signed physical PDF document
 */
export async function uploadScannedPdfToCurrent(file: File): Promise<TechnicalResponsibleRecord> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const current = getCurrentTechnicalResponsible();
      current.scannedPdf = {
        fileName: file.name,
        fileSize: `${(file.size / 1024).toFixed(1)} KB`,
        uploadDate: new Date().toLocaleDateString('pt-BR'),
        dataUrl,
      };
      saveTechnicalResponsibleRecord(current);
      resolve(current);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}
