/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Persistent Storage Service for NR-33 Documents and Attachments
 * Uses native browser IndexedDB to support unlimited PDF, Word, Excel, and Photo storage (hundreds of MBs)
 * without the strict 5MB quota limit of localStorage.
 */

export interface AttachedFileItem {
  id: string;
  fileName: string;
  fileSize: string;
  uploadedAt: string;
  dataUrl: string;
  fileType: 'pdf' | 'word' | 'excel' | 'other';
  photoUrl?: string;
}

const DB_NAME = 'NR33_UISA_DOC_STORAGE_V1';
const DB_VERSION = 1;
const STORE_NAME = 'attached_documents';
const LS_FALLBACK_KEY = 'nr33_attached_pdfs_v2';

let dbInstance: IDBDatabase | null = null;

/**
 * Open or create the IndexedDB database
 */
function openDatabase(): Promise<IDBDatabase> {
  if (dbInstance) {
    return Promise.resolve(dbInstance);
  }

  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !window.indexedDB) {
      reject(new Error('IndexedDB não suportado neste navegador.'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'docKey' });
      }
    };

    request.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      console.error('Falha ao abrir IndexedDB:', (event.target as IDBOpenDBRequest).error);
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

export function inferFileType(fileName: string, mimeType?: string): 'pdf' | 'word' | 'excel' | 'other' {
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.pdf') || mimeType?.includes('pdf')) return 'pdf';
  if (lower.endsWith('.doc') || lower.endsWith('.docx') || mimeType?.includes('word') || mimeType?.includes('officedocument.wordprocessingml')) return 'word';
  if (lower.endsWith('.xls') || lower.endsWith('.xlsx') || lower.endsWith('.csv') || mimeType?.includes('excel') || mimeType?.includes('spreadsheetml')) return 'excel';
  return 'pdf';
}

export function normalizeFileItem(item: any, fallbackId?: string): AttachedFileItem {
  const fileName = item?.fileName || 'documento.pdf';
  return {
    id: item?.id || fallbackId || `file-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    fileName,
    fileSize: item?.fileSize || '0 KB',
    uploadedAt: item?.uploadedAt || new Date().toLocaleDateString('pt-BR'),
    dataUrl: item?.dataUrl || '',
    fileType: item?.fileType || inferFileType(fileName),
    photoUrl: item?.photoUrl || undefined,
  };
}

export const DEFAULT_OFFICIAL_ATTACHMENTS: Record<string, AttachedFileItem[]> = {
  procedimento: [
    {
      id: 'default-procedimento-1',
      fileName: 'SST.NP-027 Trabalho Espaço confinado.pdf',
      fileSize: '355.3 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  programa: [
    {
      id: 'default-programa-1',
      fileName: 'Programa de Espaço Confinado (PEC-UISA).pdf',
      fileSize: '280.5 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  analise_risco: [
    {
      id: 'default-analise-risco-1',
      fileName: 'APR-NR33 Mapeamento de Riscos (6 Áreas).pdf',
      fileSize: '420.0 KB',
      uploadedAt: 'Homologado UISA (Vigente)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  analise_risco_all: [
    {
      id: 'default-analise-risco-all-1',
      fileName: 'APR-NR33 Mapeamento Geral de Riscos.pdf',
      fileSize: '420.0 KB',
      uploadedAt: 'Homologado UISA (Vigente)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  analise_risco_Adm: [
    {
      id: 'default-analise-adm-1',
      fileName: 'APR-NR33 Área Administrativa.pdf',
      fileSize: '210.0 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  analise_risco_Industria: [
    {
      id: 'default-analise-ind-1',
      fileName: 'APR-NR33 Área Industrial (Açúcar & Etanol).pdf',
      fileSize: '520.0 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  analise_risco_Agricola: [
    {
      id: 'default-analise-agr-1',
      fileName: 'APR-NR33 Área Agrícola (Vinhaça & Pivôs).pdf',
      fileSize: '380.0 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  analise_risco_GMA: [
    {
      id: 'default-analise-gma-1',
      fileName: 'APR-NR33 Manutenção Automotiva GMA.pdf',
      fileSize: '290.0 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  'analise_risco_Posto de combustível': [
    {
      id: 'default-analise-posto-1',
      fileName: 'APR-NR33 Posto de Combustíveis & Tanques.pdf',
      fileSize: '250.0 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  'analise_risco_Unidade de empacotamento': [
    {
      id: 'default-analise-empac-1',
      fileName: 'APR-NR33 Unidade de Empacotamento.pdf',
      fileSize: '310.0 KB',
      uploadedAt: 'Homologado UISA (Rev. 01)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  carta_rt: [
    {
      id: 'default-carta-rt-1',
      fileName: 'ANEXO I – REGST. 1013 Carta responsável Técnico.pdf',
      fileSize: '195.2 KB',
      uploadedAt: 'Homologado UISA (REGST. 1013)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  ficha_descaracterizacao: [
    {
      id: 'default-ficha-descaracterizacao-1',
      fileName: 'SMS-F001 Ficha de descaracterização de Espaço confinado.pdf',
      fileSize: '215.8 KB',
      uploadedAt: 'Homologado UISA (SMS-F001)',
      dataUrl: '',
      fileType: 'pdf',
    }
  ],
  nr33_norma: [
    {
      id: 'default-nr33-norma-1',
      fileName: 'nNR 33 - Segurança e Saúde Nos Trabalhos Em Espaços Confinados.pdf',
      fileSize: '510.4 KB',
      uploadedAt: 'Portaria MTP 1.690/2022',
      dataUrl: '',
      fileType: 'pdf',
    }
  ]
};

/**
 * Synchronous initial read from localStorage for 0ms initial React render
 */
export function getInitialAttachmentsFromLocalStorage(): Record<string, AttachedFileItem[]> {
  const result: Record<string, AttachedFileItem[]> = { ...DEFAULT_OFFICIAL_ATTACHMENTS };
  if (typeof window === 'undefined') return result;
  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (!raw) return result;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      for (const [key, val] of Object.entries(parsed)) {
        if (Array.isArray(val) && val.length > 0) {
          result[key] = val.map((f, idx) => normalizeFileItem(f, `file-${key}-${idx}`));
        } else if (val && typeof val === 'object') {
          result[key] = [normalizeFileItem(val, `file-${key}-0`)];
        }
      }
    }
  } catch (err) {
    console.warn('Erro ao ler cache síncrono do localStorage:', err);
  }
  return result;
}

/**
 * Load all attachments from IndexedDB (persists across sessions, reloads, and route changes)
 */
export async function getAllAttachmentsFromStorage(): Promise<Record<string, AttachedFileItem[]>> {
  try {
    const db = await openDatabase();
    return new Promise((resolve) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.getAll();

      request.onsuccess = () => {
        const records = request.result as { docKey: string; files: AttachedFileItem[] }[];
        const result: Record<string, AttachedFileItem[]> = { ...DEFAULT_OFFICIAL_ATTACHMENTS };

        if (Array.isArray(records) && records.length > 0) {
          records.forEach((rec) => {
            if (rec && rec.docKey && Array.isArray(rec.files) && rec.files.length > 0) {
              result[rec.docKey] = rec.files.map((f, idx) => normalizeFileItem(f, `file-${rec.docKey}-${idx}`));
            }
          });
          // Also sync to localStorage cache if possible
          mirrorToLocalStorageQuietly(result);
          resolve(result);
        } else {
          // If IndexedDB was empty, attempt migration from localStorage or return defaults
          const fallback = getInitialAttachmentsFromLocalStorage();
          saveAllAttachmentsToIndexedDb(fallback).catch(() => {});
          resolve(fallback);
        }
      };

      request.onerror = () => {
        console.warn('Erro na consulta IndexedDB, retornando fallback do localStorage');
        resolve(getInitialAttachmentsFromLocalStorage());
      };
    });
  } catch (err) {
    console.warn('IndexedDB inacessível, utilizando localStorage:', err);
    return getInitialAttachmentsFromLocalStorage();
  }
}

/**
 * Save attachments for a specific docKey (e.g. "analise_risco_Posto de combustível", "procedimento")
 * Persists directly into IndexedDB without size limits, and mirrors to localStorage if within quota.
 */
export async function saveDocAttachmentsToStorage(
  docKey: string,
  files: AttachedFileItem[]
): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.put({ docKey, files, updatedAt: new Date().toISOString() });

      request.onsuccess = () => resolve();
      request.onerror = (e) => reject((e.target as IDBRequest).error);
    });

    // Also update localStorage cache if possible (catch quota exceeded gracefully)
    try {
      const current = getInitialAttachmentsFromLocalStorage();
      current[docKey] = files;
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(current));
    } catch {
      // Expected when files exceed 5MB localStorage limit; IndexedDB is already saved safely!
    }

    // Notify other components or tabs
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nr33_attachments_changed', { detail: { docKey } }));
    }
  } catch (err) {
    console.error(`Erro ao salvar anexos no IndexedDB para [${docKey}]:`, err);
    // Fallback to localStorage attempt
    try {
      const current = getInitialAttachmentsFromLocalStorage();
      current[docKey] = files;
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(current));
    } catch (lsErr) {
      console.error('Falha crítica de armazenamento (ambos IndexedDB e localStorage):', lsErr);
      throw lsErr;
    }
  }
}

/**
 * Remove an attachment or entire docKey
 */
export async function removeDocAttachmentFromStorage(
  docKey: string,
  fileId?: string
): Promise<AttachedFileItem[]> {
  const all = await getAllAttachmentsFromStorage();
  const currentList = all[docKey] || [];
  const updatedList = fileId ? currentList.filter((f) => f.id !== fileId) : [];

  await saveDocAttachmentsToStorage(docKey, updatedList);
  return updatedList;
}

/**
 * Save all attachments map to IndexedDB
 */
async function saveAllAttachmentsToIndexedDb(
  filesMap: Record<string, AttachedFileItem[]>
): Promise<void> {
  const db = await openDatabase();
  const transaction = db.transaction([STORE_NAME], 'readwrite');
  const store = transaction.objectStore(STORE_NAME);

  for (const [docKey, files] of Object.entries(filesMap)) {
    store.put({ docKey, files, updatedAt: new Date().toISOString() });
  }

  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = (e) => reject((e.target as IDBTransaction).error);
  });
}

/**
 * Mirror to localStorage without throwing QuotaExceededError
 */
function mirrorToLocalStorageQuietly(data: Record<string, AttachedFileItem[]>) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(data));
  } catch {
    // If quota exceeded, do nothing — IndexedDB holds the authoritative full data!
  }
}
