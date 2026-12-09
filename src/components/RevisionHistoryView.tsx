/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  History, 
  Building2, 
  Factory, 
  Tractor, 
  Wrench, 
  Fuel, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Printer, 
  ArrowLeft, 
  Search, 
  Calendar, 
  User, 
  FileCheck, 
  Wind, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  Shield,
  Award,
  Layers,
  FileSpreadsheet,
  Upload,
  Download,
  Eye,
  Trash2,
  X,
  FileUp,
  Paperclip,
  Pencil,
  Edit3,
  Save,
  Check,
  FileDown,
  Package,
  Camera,
  MapPin,
  Tag
} from 'lucide-react';
import { 
  getStoredProcedure, 
  saveProcedure, 
  getStoredProgram, 
  saveProgram, 
  getStoredAreaRisks, 
  saveAreaRisks, 
  getStoredTechnicalLetter,
  saveTechnicalLetter,
  getStoredDecharDoc,
  saveDecharDoc,
  ProcedureDocument, 
  ProgramDocument, 
  AreaRiskAssessment, 
  AreaKey,
  TechnicalLetterDocument,
  DecharacterizationControlDocument,
  RevisionRecord 
} from '../services/revisionData.ts';
import { getStoredDecharacterizations, getStoredConfinedSpaces } from '../services/storage.ts';
import { ConfinedSpace } from '../types/nr33.ts';
import { 
  getAllAttachmentsFromStorage, 
  saveDocAttachmentsToStorage, 
  getInitialAttachmentsFromLocalStorage,
  AttachedFileItem 
} from '../services/attachmentStorage.ts';

interface RevisionHistoryViewProps {
  onBackToInventory: () => void;
  onNavigateToForm?: () => void;
  onNavigateToDecharacterization?: () => void;
  onNavigateToDecharacterizationForm?: () => void;
  initialTab?: 'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao';
}

export const RevisionHistoryView: React.FC<RevisionHistoryViewProps> = ({
  onBackToInventory,
  onNavigateToForm,
  onNavigateToDecharacterization,
  onNavigateToDecharacterizationForm,
  initialTab = 'procedimento',
}) => {
  // Main Top-level Tabs (The 5 modules)
  const [activeMainTab, setActiveMainTab] = useState<'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveMainTab(initialTab);
    }
  }, [initialTab]);
  
  // Sub-tab for Análise de Risco (The 6 requested areas)
  const [selectedArea, setSelectedArea] = useState<AreaKey>('Industria');

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Persistent States
  const [procedure, setProcedure] = useState<ProcedureDocument>(getStoredProcedure);
  const [program, setProgram] = useState<ProgramDocument>(getStoredProgram);
  const [areaRisks, setAreaRisks] = useState<Record<string, AreaRiskAssessment>>(getStoredAreaRisks);
  const [technicalLetter, setTechnicalLetter] = useState<TechnicalLetterDocument>(getStoredTechnicalLetter);
  const [decharDoc, setDecharDoc] = useState<DecharacterizationControlDocument>(getStoredDecharDoc);
  const [decharList] = useState(getStoredDecharacterizations);

  // Modal to Add / Edit Revision
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [targetDoc, setTargetDoc] = useState<'procedimento' | 'programa' | 'area_risco' | 'carta_rt' | 'ficha_descaracterizacao'>('procedimento');
  const [editingRevId, setEditingRevId] = useState<string | null>(null);
  const [newRevNumber, setNewRevNumber] = useState('');
  const [newRevDate, setNewRevDate] = useState('');
  const [newRevAuthor, setNewRevAuthor] = useState('José Jacildo');
  const [newRevAuthorRole, setNewRevAuthorRole] = useState('Responsável Elaboração (SST) - TST MTE 0048219-SP');
  const [newRevTech, setNewRevTech] = useState('Carlos Eduardo Mendes');
  const [newRevTechRole, setNewRevTechRole] = useState('Responsável Técnico (SST) - Eng. Seg. CREA 148920/D');
  const [newRevDesc, setNewRevDesc] = useState('');
  const [newRevStatus, setNewRevStatus] = useState<'Vigente' | 'Em Revisão' | 'Aprovado' | 'Histórico'>('Vigente');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Document Text Editor State
  const [isDocEditorOpen, setIsDocEditorOpen] = useState(false);
  const [editingDocKind, setEditingDocKind] = useState<'procedimento' | 'programa' | 'carta_rt' | 'ficha_descaracterizacao'>('procedimento');
  const [docEditForm, setDocEditForm] = useState({
    code: '',
    title: '',
    subtitle: '',
    currentRevision: '',
    lastUpdated: '',
    nextReviewDate: '',
    technicalResponsible: '',
    technicalResponsibleRole: '',
    sstResponsible: '',
    sstResponsibleRole: '',
    coordinator: '',
    artNumber: '',
    legalCompany: '',
    companyCnpj: '',
    companyUnit: '',
    validUntil: '',
    objectivesText: '',
    goldenRulesText: '',
    mandatoryStepsStage1: '',
    mandatoryStepsStage2: '',
    mandatoryStepsStage3: '',
    dutiesText: '',
    signatoriesText: '',
    regulatoryCriteriaText: '',
    pillarsText: '',
  });

  // Official Document Print & Export Modal State
  const [docExportModal, setDocExportModal] = useState<{ kind: 'procedimento' | 'programa' | 'carta_rt' | 'ficha_descaracterizacao'; title: string } | null>(null);

  // Attachment State (PDF, Word, Excel)
  const PDF_STORAGE_KEY = 'nr33_attached_pdfs_v2';
  
  interface AttachedPdf {
    id: string;
    fileName: string;
    fileSize: string;
    uploadedAt: string;
    dataUrl: string;
    fileType: 'pdf' | 'word' | 'excel' | 'other';
    photoUrl?: string;
  }

  const [spaces] = useState<ConfinedSpace[]>(getStoredConfinedSpaces);

  const getFileType = (fileName: string, mimeType?: string): 'pdf' | 'word' | 'excel' | 'other' => {
    const lower = fileName.toLowerCase();
    if (lower.endsWith('.pdf') || mimeType?.includes('pdf')) return 'pdf';
    if (lower.endsWith('.doc') || lower.endsWith('.docx') || mimeType?.includes('word') || mimeType?.includes('officedocument.wordprocessingml')) return 'word';
    if (lower.endsWith('.xls') || lower.endsWith('.xlsx') || lower.endsWith('.csv') || mimeType?.includes('excel') || mimeType?.includes('spreadsheetml')) return 'excel';
    return 'other';
  };

  const isValidFileType = (file: File): boolean => {
    return getFileType(file.name, file.type) !== 'other';
  };

  const normalizePdfs = (raw: any): Record<string, AttachedPdf[]> => {
    if (!raw || typeof raw !== 'object') return {};
    const normalized: Record<string, AttachedPdf[]> = {};
    for (const key of Object.keys(raw)) {
      const val = raw[key];
      if (Array.isArray(val)) {
        normalized[key] = val.map((item, idx) => ({
          id: item.id || `pdf-${key}-${Date.now()}-${idx}`,
          fileName: item.fileName || 'documento.pdf',
          fileSize: item.fileSize || '0 KB',
          uploadedAt: item.uploadedAt || new Date().toLocaleDateString('pt-BR'),
          dataUrl: item.dataUrl || '',
          fileType: item.fileType || getFileType(item.fileName || ''),
          photoUrl: item.photoUrl || undefined,
        }));
      } else if (val && typeof val === 'object' && val.fileName) {
        normalized[key] = [{
          id: val.id || `pdf-${key}-${Date.now()}`,
          fileName: val.fileName,
          fileSize: val.fileSize || '0 KB',
          uploadedAt: val.uploadedAt || new Date().toLocaleDateString('pt-BR'),
          dataUrl: val.dataUrl || '',
          fileType: val.fileType || getFileType(val.fileName || ''),
          photoUrl: val.photoUrl || undefined,
        }];
      } else {
        normalized[key] = [];
      }
    }
    return normalized;
  };

  const evaluateFileInfo = (fileName: string, ft: string) => {
    const tagMatch = fileName.match(/(PC[-_ ]?\d+|COZ[-_ ]?[A-Z0-9-]+|SMS[-_ ]?[A-Z0-9-]+|SST[-_ ]?[A-Z0-9-]+|TQ[-_ ]?\d+|TANQUE[-_ ]?\d+)/i);
    const tag = tagMatch ? tagMatch[0].replace(/_/g, '-').toUpperCase() : null;

    const matchedSpace = spaces.find(s => {
      if (tag && s.equipmentTag?.toUpperCase() === tag) return true;
      if (tag && s.name?.toUpperCase().includes(tag)) return true;
      const cleanFileName = fileName.toLowerCase();
      const cleanSpaceName = (s.equipmentTag || s.name).toLowerCase();
      return cleanFileName.includes(cleanSpaceName);
    });

    const lower = fileName.toLowerCase();
    let equipmentType = 'Espaço Confinado';
    let description = 'Documento e memorial técnico oficial de caracterização e segurança conforme NR-33.';

    if (lower.includes('tanque') || lower.includes('tq')) {
      if (lower.includes('diesel') || lower.includes('s10') || lower.includes('s500')) {
        equipmentType = 'Tanque de Diesel';
        description = 'Tanque de combustível líquido (Diesel). Risco de atmosfera asfixiante e inflamável.';
      } else if (lower.includes('etanol') || lower.includes('alcool')) {
        equipmentType = 'Tanque de Etanol';
        description = 'Tanque de etanol anidro/hidratado. Zona 0 de alta inflamabilidade e risco de explosão.';
      } else if (lower.includes('arla')) {
        equipmentType = 'Tanque de Arla 32';
        description = 'Tanque de estocagem de Arla 32 (solução aquosa de ureia). Espaço confinado fechado.';
      } else if (lower.includes('separador') || lower.includes('sao') || lower.includes('se_') || lower.includes('se-')) {
        equipmentType = 'Caixa Separadora (SAO)';
        description = 'Caixa separadora de água e óleo e sumps de decantação. Risco de vapores e biológico.';
      } else {
        equipmentType = 'Tanque de Armazenamento';
        description = 'Tanque de armazenamento operacional do complexo industrial / posto.';
      }
    } else if (lower.includes('deposito')) {
      equipmentType = 'Depósito Fechado';
      description = 'Depósito fechado de insumos e óleos lubrificantes.';
    } else if (lower.includes('sump') || lower.includes('camara')) {
      equipmentType = 'Câmara de Contenção (Sump)';
      description = 'Câmara estanque subterrânea de contenção de bombas ou boca de descarga selada.';
    } else if (lower.includes('cozedor')) {
      equipmentType = 'Cozedor de Massa';
      description = 'Vaso de pressão cilíndrico a vácuo com calandra multitubular de vapor saturado.';
    } else if (lower.includes('dorna')) {
      equipmentType = 'Dorna de Fermentação';
      description = 'Dorna de fermentação alcoólica com risco crítico de gás carbônico (CO2).';
    } else if (lower.includes('silo')) {
      equipmentType = 'Silo de Açúcar';
      description = 'Silo vertical de açúcar cristal. Risco de engolfamento e poeira combustível.';
    } else if (lower.includes('procedimento') || lower.includes('np-027') || lower.includes('pop')) {
      equipmentType = 'Procedimento Operacional';
      description = 'Instrução e procedimento padronizado de trabalho seguro em espaços confinados.';
    } else if (lower.includes('programa') || lower.includes('pec')) {
      equipmentType = 'Programa de Gestão (PEC)';
      description = 'Programa anual corporativo de gestão de espaços confinados da unidade.';
    } else if (lower.includes('carta') || lower.includes('rt')) {
      equipmentType = 'Carta Designação RT';
      description = 'Termo de indicação e homologação formal do Responsável Técnico perante o CREA.';
    } else if (lower.includes('descaracterizacao') || lower.includes('sms-f001')) {
      equipmentType = 'Ficha Descaracterização';
      description = 'Formulário tripartite de descaracterização técnica de espaço confinado.';
    }

    let hazardSummary = 'Avaliação NR-33';
    if (lower.includes('diesel') || lower.includes('etanol') || lower.includes('combustivel')) {
      hazardSummary = 'Atmosfera Inflamável';
    } else if (lower.includes('sao') || lower.includes('sump') || lower.includes('esgoto')) {
      hazardSummary = 'Vapores & Contaminação';
    } else if (lower.includes('cozedor') || lower.includes('dorna')) {
      hazardSummary = 'Calor & Vácuo';
    } else if (lower.includes('procedimento') || lower.includes('pop')) {
      hazardSummary = 'Procedimento Geral';
    }

    return {
      tag,
      equipmentType,
      description,
      hazardSummary,
      matchedSpace,
      defaultPhoto: matchedSpace?.mainPhotoUrl,
    };
  };

  const [attachedPdfs, setAttachedPdfs] = useState<Record<string, AttachedPdf[]>>(getInitialAttachmentsFromLocalStorage);

  // Load persistently from IndexedDB on mount to prevent data loss on exit or reload
  useEffect(() => {
    let isMounted = true;
    getAllAttachmentsFromStorage().then(files => {
      if (isMounted && files && Object.keys(files).length > 0) {
        setAttachedPdfs(prev => {
          const merged = { ...prev };
          for (const [k, v] of Object.entries(files)) {
            if (Array.isArray(v) && v.length > 0) {
              merged[k] = v;
            }
          }
          return merged;
        });
      }
    });

    const handleExternalChange = () => {
      getAllAttachmentsFromStorage().then(files => {
        if (isMounted && files) {
          setAttachedPdfs(files);
        }
      });
    };

    window.addEventListener('nr33_attachments_changed', handleExternalChange);
    return () => {
      isMounted = false;
      window.removeEventListener('nr33_attachments_changed', handleExternalChange);
    };
  }, []);

  interface ViewingPdfState {
    blobUrl: string;
    dataUrl: string;
    title: string;
    fileName: string;
    activeFileId: string;
    allFiles: AttachedPdf[];
    docKey: string;
    fileType: 'pdf' | 'word' | 'excel' | 'other';
  }

  const [viewingPdf, setViewingPdf] = useState<ViewingPdfState | null>(null);

  const createBlobUrl = (dataUrl: string, mimeOverride?: string): string => {
    if (!dataUrl) return '';
    if (dataUrl.startsWith('blob:')) return dataUrl;
    try {
      const parts = dataUrl.split(',');
      const mimeMatch = parts[0]?.match(/:(.*?);/);
      const mime = mimeOverride || (mimeMatch ? mimeMatch[1] : 'application/pdf');
      const bstr = atob(parts[1]);
      let n = bstr.length;
      const u8arr = new Uint8Array(n);
      while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
      }
      const blob = new Blob([u8arr], { type: mime });
      return URL.createObjectURL(blob);
    } catch (err) {
      console.warn('Erro ao criar Blob URL a partir do base64:', err);
      return dataUrl;
    }
  };

  const handleOpenViewer = (file: AttachedPdf, docTitle: string, docKey: string, fileList: AttachedPdf[]) => {
    const fType = file.fileType || getFileType(file.fileName);
    const blobUrl = createBlobUrl(file.dataUrl, fType === 'pdf' ? 'application/pdf' : undefined);
    setViewingPdf({
      blobUrl,
      dataUrl: file.dataUrl,
      title: docTitle,
      fileName: file.fileName,
      activeFileId: file.id,
      allFiles: fileList,
      docKey,
      fileType: fType,
    });
  };

  const handleSwitchViewingPdf = (newFile: AttachedPdf) => {
    if (!viewingPdf) return;
    const fType = newFile.fileType || getFileType(newFile.fileName);
    const newBlobUrl = createBlobUrl(newFile.dataUrl, fType === 'pdf' ? 'application/pdf' : undefined);
    setViewingPdf({
      ...viewingPdf,
      blobUrl: newBlobUrl,
      dataUrl: newFile.dataUrl,
      fileName: newFile.fileName,
      activeFileId: newFile.id,
      fileType: fType,
    });
  };

  const handleOpenCartaRtInNewTab = () => {
    const cartaPdfs = attachedPdfs['carta_rt'] || [];
    const targetFile = cartaPdfs.find(f => f.fileName.toLowerCase().endsWith('.pdf')) || cartaPdfs[0];
    if (targetFile && targetFile.dataUrl) {
      const blobUrl = createBlobUrl(targetFile.dataUrl, 'application/pdf');
      if (blobUrl) {
        window.open(blobUrl, '_blank');
        return;
      }
    }

    // Standalone printable Carta RT document
    const fullHtml = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Carta de Designação do Responsável Técnico - UISA</title>
        <style>
          body { background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; margin: 0; padding: 24px; }
          .container { max-width: 850px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); border: 1px solid #e2e8f0; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #007960; padding-bottom: 14px; margin-bottom: 20px; }
          .toolbar { display: flex; justify-content: flex-end; gap: 10px; margin-bottom: 16px; }
          .btn { background: #007960; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer; }
          @media print { .no-print { display: none !important; } body { padding: 0 !important; background: white !important; } .container { box-shadow: none !important; border: none !important; } }
        </style>
      </head>
      <body>
        <div class="no-print toolbar" style="max-width: 850px; margin: 0 auto 12px auto;">
          <button class="btn" onclick="window.print()">🖨️ Imprimir / Salvar em PDF</button>
        </div>
        <div class="container">
          <div class="header">
            <img src="/assets/aistudio/UISA_8f51f7be.png" alt="UISA" style="height: 48px; width: auto; object-fit: contain; max-width: 150px;"/>
            <div style="text-align: center; font-weight: 900; font-size: 14px; text-transform: uppercase;">Nomeação de Profissional Legalmente Habilitado</div>
            <div style="font-family: monospace; font-size: 11px; font-weight: bold; color: #475569;">${technicalLetter.code}</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px 14px; margin-bottom: 20px; font-size: 12px; display: flex; justify-content: space-between;">
            <div><strong>Empresa:</strong> ${technicalLetter.legalCompany} • CNPJ: ${technicalLetter.companyCnpj}</div>
            <div><strong>Emissão:</strong> ${technicalLetter.issueDate} • <strong>Validade:</strong> ${technicalLetter.validUntil}</div>
          </div>
          <div style="font-size: 13px; line-height: 1.8; text-align: justify; margin-bottom: 24px;">
            A empresa <strong>${technicalLetter.legalCompany}</strong>, inscrita no CNPJ sob nº <strong>${technicalLetter.companyCnpj}</strong>, vem indicar formalmente o profissional legalmente habilitado (Engenheiro de Segurança do Trabalho) responsável técnico pela <strong>NR-33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS</strong>.
          </div>
          <div style="border: 2px solid #007960; border-radius: 6px; padding: 16px; margin-bottom: 24px; background: #f0fdf4;">
            <div style="font-size: 11px; font-weight: bold; color: #007960; text-transform: uppercase;">Dados do Responsável Técnico Designado:</div>
            <div style="font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 4px;">${technicalLetter.technicalResponsible}</div>
            <div style="font-size: 13px; color: #334155; margin-top: 2px;">Cargo / Registro: ${technicalLetter.technicalResponsibleRole}</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 2px;">ART / RRT de Cargo e Função: ${technicalLetter.artNumber}</div>
          </div>
          <div style="font-size: 13px; margin-bottom: 20px;">
            <strong>Atribuições do Responsável Técnico (NR 33 item 33.3.1):</strong>
            <ul style="padding-left: 20px; margin-top: 8px; line-height: 1.6;">
              ${technicalLetter.duties.map((r: string) => `<li>${r}</li>`).join('')}
            </ul>
          </div>
          <div style="margin-top: 40px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; text-align: center; font-size: 12px;">
            <div>
              <div style="border-top: 1px solid #475569; padding-top: 6px; font-weight: bold;">${technicalLetter.legalCompany}</div>
              <div style="color: #64748b;">Diretoria de Operações & Gente</div>
            </div>
            <div>
              <div style="border-top: 1px solid #475569; padding-top: 6px; font-weight: bold;">${technicalLetter.technicalResponsible}</div>
              <div style="color: #64748b;">Responsável Técnico • CREA 148920/D</div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    try {
      const win = window.open(url, '_blank');
      if (!win || win.closed || typeof win.closed === 'undefined') {
        const a = document.createElement('a');
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } catch {
      const a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleUploadPdfs = (docKey: string, fileList: FileList | File[]) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const allowedFiles = files.filter(isValidFileType);

    if (allowedFiles.length === 0) {
      alert('Por favor, selecione arquivo(s) nos formatos permitidos: PDF (.pdf), Word (.doc, .docx) ou Excel (.xls, .xlsx).');
      return;
    }

    let processedCount = 0;
    const newUploadedItems: AttachedPdf[] = [];

    allowedFiles.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const sizeInKb = (file.size / 1024).toFixed(1);
        const sizeStr = file.size > 1024 * 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` 
          : `${sizeInKb} KB`;

        const fType = getFileType(file.name, file.type);

        newUploadedItems.push({
          id: `file-${Date.now()}-${index}-${Math.random().toString(36).substring(2, 7)}`,
          fileName: file.name,
          fileSize: sizeStr,
          uploadedAt: `${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
          dataUrl,
          fileType: fType,
        });

        processedCount++;
        if (processedCount === allowedFiles.length) {
          setAttachedPdfs(prev => {
            const currentList = prev[docKey] || [];
            const updatedList = [...currentList, ...newUploadedItems];
            const updated = { ...prev, [docKey]: updatedList };
            // Persist into IndexedDB without size quota limitation
            saveDocAttachmentsToStorage(docKey, updatedList).catch(err => {
              console.error('Falha ao salvar anexos no IndexedDB:', err);
            });
            return updated;
          });

          if (allowedFiles.length === 1) {
            showToast(`Arquivo "${allowedFiles[0].name}" gravado com sucesso no banco de dados permanente.`);
          } else {
            showToast(`${allowedFiles.length} arquivos gravados com sucesso no banco de dados permanente.`);
          }
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePdf = (docKey: string, fileId?: string, fileName?: string) => {
    setAttachedPdfs(prev => {
      const currentList = prev[docKey] || [];
      const updatedList = fileId ? currentList.filter(f => f.id !== fileId) : [];
      const updated = { ...prev, [docKey]: updatedList };
      saveDocAttachmentsToStorage(docKey, updatedList).catch(err => {
        console.error('Falha ao remover anexo no IndexedDB:', err);
      });
      return updated;
    });
    showToast(fileName ? `Arquivo "${fileName}" removido com sucesso.` : 'Arquivo removido com sucesso.');
  };

  const handleDownloadPdf = (pdf: { fileName: string; dataUrl: string }) => {
    const link = document.createElement('a');
    link.href = pdf.dataUrl;
    link.download = pdf.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAttachPhotoToPdf = (docKey: string, fileId: string, photoFile: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const photoUrl = e.target?.result as string;
      setAttachedPdfs(prev => {
        const currentList = prev[docKey] || [];
        const updatedList = currentList.map(f => f.id === fileId ? { ...f, photoUrl } : f);
        const updated = { ...prev, [docKey]: updatedList };
        saveDocAttachmentsToStorage(docKey, updatedList).catch(err => {
          console.error('Falha ao salvar foto no IndexedDB:', err);
        });
        return updated;
      });
      showToast('Foto do equipamento vinculada e salva no banco de dados permanente!');
    };
    reader.readAsDataURL(photoFile);
  };

  const getActiveDocKey = () => {
    if (activeMainTab === 'analise_risco') return `analise_risco_${selectedArea}`;
    return activeMainTab;
  };

  const getActiveDocTitle = () => {
    switch (activeMainTab) {
      case 'procedimento':
        return 'Procedimento SST.NP-027 — TRABALHO EM ESPAÇO CONFINADO';
      case 'programa':
        return 'Programa de Gestão de Espaços Confinados (PEC-UISA-2026)';
      case 'analise_risco':
        return `Análise de Risco de Espaço Confinado — Área: ${selectedArea}`;
      case 'carta_rt':
        return 'Carta de Designação do Responsável Técnico (C-RT-SST-033)';
      case 'ficha_descaracterizacao':
        return 'Ficha de Descaracterização de E.C (SMS-F001)';
      default:
        return 'Documentos e Anexos Oficiais';
    }
  };

  const handleOpenAddRevision = (docType: 'procedimento' | 'programa' | 'area_risco' | 'carta_rt' | 'ficha_descaracterizacao') => {
    setTargetDoc(docType);
    setEditingRevId(null);
    let nextNum = 'Rev. 05';
    if (docType === 'procedimento') {
      const last = procedure.revisions[0]?.revisionNumber || 'Rev. 04';
      const num = parseInt(last.replace(/\D/g, ''), 10) || 4;
      nextNum = `Rev. ${String(num + 1).padStart(2, '0')}`;
    } else if (docType === 'programa') {
      const last = program.revisions[0]?.revisionNumber || 'Rev. 03';
      const num = parseInt(last.replace(/\D/g, ''), 10) || 3;
      nextNum = `Rev. ${String(num + 1).padStart(2, '0')}`;
    } else if (docType === 'carta_rt') {
      const last = technicalLetter.revisions[0]?.revisionNumber || 'Rev. 02';
      const num = parseInt(last.replace(/\D/g, ''), 10) || 2;
      nextNum = `Rev. ${String(num + 1).padStart(2, '0')}`;
    } else if (docType === 'ficha_descaracterizacao') {
      const last = decharDoc.revisions[0]?.revisionNumber || 'Rev. 00';
      const num = parseInt(last.replace(/\D/g, ''), 10) || 0;
      nextNum = `Rev. ${String(num + 1).padStart(2, '0')}`;
    } else {
      const currentArea = areaRisks[selectedArea];
      const last = currentArea?.revisions[0]?.revisionNumber || 'Rev. 03';
      const num = parseInt(last.replace(/\D/g, ''), 10) || 3;
      nextNum = `Rev. ${String(num + 1).padStart(2, '0')}`;
    }
    setNewRevNumber(nextNum);
    setNewRevDate(new Date().toLocaleDateString('pt-BR'));
    setNewRevDesc('');
    setNewRevStatus('Vigente');
    setIsAddModalOpen(true);
  };

  const handleEditRevision = (
    rev: RevisionRecord,
    docType: 'procedimento' | 'programa' | 'area_risco' | 'carta_rt' | 'ficha_descaracterizacao'
  ) => {
    setTargetDoc(docType);
    setEditingRevId(rev.id);
    setNewRevNumber(rev.revisionNumber);
    setNewRevDate(rev.date);
    setNewRevAuthor(rev.author);
    setNewRevAuthorRole(rev.authorRole);
    setNewRevTech(rev.technicalResponsible);
    setNewRevTechRole(rev.technicalResponsibleRole);
    setNewRevDesc(rev.descriptionOfChanges);
    setNewRevStatus(rev.status);
    setIsAddModalOpen(true);
  };

  // In-app Delete Confirmation State (Bypasses iframe window.confirm blocking)
  const [deleteConfirmState, setDeleteConfirmState] = useState<{
    revId: string;
    docType: 'procedimento' | 'programa' | 'area_risco' | 'carta_rt' | 'ficha_descaracterizacao';
    revNumber: string;
    docLabel: string;
  } | null>(null);

  const promptDeleteRevision = (
    revId: string,
    docType: 'procedimento' | 'programa' | 'area_risco' | 'carta_rt' | 'ficha_descaracterizacao',
    revNumber: string,
    docLabel: string
  ) => {
    setDeleteConfirmState({ revId, docType, revNumber, docLabel });
  };

  const executeDeleteRevision = () => {
    if (!deleteConfirmState) return;
    const { revId, docType, revNumber } = deleteConfirmState;

    if (docType === 'procedimento') {
      const updatedRevs = procedure.revisions.filter(r => r.id !== revId);
      const updated: ProcedureDocument = {
        ...procedure,
        currentRevision: updatedRevs[0]?.revisionNumber || procedure.currentRevision,
        revisions: updatedRevs,
      };
      setProcedure(updated);
      saveProcedure(updated);
    } else if (docType === 'programa') {
      const updatedRevs = program.revisions.filter(r => r.id !== revId);
      const updated: ProgramDocument = {
        ...program,
        currentRevision: updatedRevs[0]?.revisionNumber || program.currentRevision,
        revisions: updatedRevs,
      };
      setProgram(updated);
      saveProgram(updated);
    } else if (docType === 'carta_rt') {
      const updatedRevs = technicalLetter.revisions.filter(r => r.id !== revId);
      const updated: TechnicalLetterDocument = {
        ...technicalLetter,
        currentRevision: updatedRevs[0]?.revisionNumber || technicalLetter.currentRevision,
        revisions: updatedRevs,
      };
      setTechnicalLetter(updated);
      saveTechnicalLetter(updated);
    } else if (docType === 'ficha_descaracterizacao') {
      const updatedRevs = decharDoc.revisions.filter(r => r.id !== revId);
      const updated: DecharacterizationControlDocument = {
        ...decharDoc,
        currentRevision: updatedRevs[0]?.revisionNumber || decharDoc.currentRevision,
        revisions: updatedRevs,
      };
      setDecharDoc(updated);
      saveDecharDoc(updated);
    } else {
      const currentArea = areaRisks[selectedArea];
      const updatedRevs = currentArea.revisions.filter(r => r.id !== revId);
      const updatedArea: AreaRiskAssessment = {
        ...currentArea,
        revisions: updatedRevs,
      };
      const updatedAll = {
        ...areaRisks,
        [selectedArea]: updatedArea,
      };
      setAreaRisks(updatedAll);
      saveAreaRisks(updatedAll);
    }

    setDeleteConfirmState(null);
    showToast(`Revisão ${revNumber} excluída com sucesso.`);
  };

  const handleSaveRevision = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRevNumber || !newRevDesc) {
      alert('Por favor, preencha o número da revisão e a descrição das alterações.');
      return;
    }

    const today = newRevDate || new Date().toLocaleDateString('pt-BR');
    const isEdit = Boolean(editingRevId);

    const recordToSave: RevisionRecord = {
      id: editingRevId || `rev-${Date.now()}`,
      revisionNumber: newRevNumber,
      date: today,
      author: newRevAuthor,
      authorRole: newRevAuthorRole,
      technicalResponsible: newRevTech,
      technicalResponsibleRole: newRevTechRole,
      descriptionOfChanges: newRevDesc,
      status: newRevStatus,
      approvalDate: newRevStatus === 'Vigente' ? today : undefined,
    };

    if (targetDoc === 'procedimento') {
      let updatedRevisions: RevisionRecord[];
      if (isEdit) {
        updatedRevisions = procedure.revisions.map(r => r.id === editingRevId ? recordToSave : r);
      } else {
        updatedRevisions = [recordToSave, ...procedure.revisions];
      }
      const updatedProcedure: ProcedureDocument = {
        ...procedure,
        currentRevision: newRevStatus === 'Vigente' ? newRevNumber : procedure.currentRevision,
        lastUpdated: today,
        revisions: updatedRevisions,
      };
      setProcedure(updatedProcedure);
      saveProcedure(updatedProcedure);
      showToast(isEdit ? `Revisão ${newRevNumber} atualizada com sucesso.` : `Nova revisão ${newRevNumber} registrada com sucesso.`);
    } else if (targetDoc === 'programa') {
      let updatedRevisions: RevisionRecord[];
      if (isEdit) {
        updatedRevisions = program.revisions.map(r => r.id === editingRevId ? recordToSave : r);
      } else {
        updatedRevisions = [recordToSave, ...program.revisions];
      }
      const updatedProgram: ProgramDocument = {
        ...program,
        currentRevision: newRevStatus === 'Vigente' ? newRevNumber : program.currentRevision,
        lastUpdated: today,
        revisions: updatedRevisions,
      };
      setProgram(updatedProgram);
      saveProgram(updatedProgram);
      showToast(isEdit ? `Revisão ${newRevNumber} do PEC atualizada com sucesso.` : `Nova revisão ${newRevNumber} do PEC registrada com sucesso.`);
    } else if (targetDoc === 'carta_rt') {
      let updatedRevisions: RevisionRecord[];
      if (isEdit) {
        updatedRevisions = technicalLetter.revisions.map(r => r.id === editingRevId ? recordToSave : r);
      } else {
        updatedRevisions = [recordToSave, ...technicalLetter.revisions];
      }
      const updatedLetter: TechnicalLetterDocument = {
        ...technicalLetter,
        currentRevision: newRevStatus === 'Vigente' ? newRevNumber : technicalLetter.currentRevision,
        issueDate: today,
        revisions: updatedRevisions,
      };
      setTechnicalLetter(updatedLetter);
      saveTechnicalLetter(updatedLetter);
      showToast(isEdit ? `Revisão ${newRevNumber} da Carta RT atualizada com sucesso.` : `Nova revisão ${newRevNumber} da Carta RT registrada.`);
    } else if (targetDoc === 'ficha_descaracterizacao') {
      let updatedRevisions: RevisionRecord[];
      if (isEdit) {
        updatedRevisions = decharDoc.revisions.map(r => r.id === editingRevId ? recordToSave : r);
      } else {
        updatedRevisions = [recordToSave, ...decharDoc.revisions];
      }
      const updatedDecharDoc: DecharacterizationControlDocument = {
        ...decharDoc,
        currentRevision: newRevStatus === 'Vigente' ? newRevNumber : decharDoc.currentRevision,
        lastUpdated: today,
        revisions: updatedRevisions,
      };
      setDecharDoc(updatedDecharDoc);
      saveDecharDoc(updatedDecharDoc);
      showToast(isEdit ? `Revisão ${newRevNumber} da Ficha SMS-F001 atualizada com sucesso.` : `Nova revisão ${newRevNumber} da Ficha SMS-F001 registrada.`);
    } else {
      const currentArea = areaRisks[selectedArea];
      let updatedRevisions: RevisionRecord[];
      if (isEdit) {
        updatedRevisions = currentArea.revisions.map(r => r.id === editingRevId ? recordToSave : r);
      } else {
        updatedRevisions = [recordToSave, ...currentArea.revisions];
      }
      const updatedArea: AreaRiskAssessment = {
        ...currentArea,
        revisions: updatedRevisions,
      };
      const updatedAll = {
        ...areaRisks,
        [selectedArea]: updatedArea,
      };
      setAreaRisks(updatedAll);
      saveAreaRisks(updatedAll);
      showToast(isEdit ? `Revisão ${newRevNumber} da Análise de Risco atualizada com sucesso.` : `Nova revisão ${newRevNumber} da Análise de Risco registrada.`);
    }

    setEditingRevId(null);
    setIsAddModalOpen(false);
  };

  // Open Document Content Form Editor
  const handleOpenDocEditor = (kind: 'procedimento' | 'programa' | 'carta_rt' | 'ficha_descaracterizacao') => {
    setEditingDocKind(kind);
    if (kind === 'procedimento') {
      const step1 = procedure.mandatorySteps.find(s => s.stage.includes('Pré-Entrada'))?.items.join('\n') || '';
      const step2 = procedure.mandatorySteps.find(s => s.stage.includes('Execução'))?.items.join('\n') || '';
      const step3 = procedure.mandatorySteps.find(s => s.stage.includes('Conclusão'))?.items.join('\n') || '';
      setDocEditForm({
        code: procedure.code || 'SST.NP-027',
        title: procedure.title || 'SST.NP-027 — TRABALHO EM ESPAÇO CONFINADO',
        subtitle: procedure.subtitle || '',
        currentRevision: procedure.currentRevision || 'Rev. 04',
        lastUpdated: procedure.lastUpdated || '',
        nextReviewDate: procedure.nextReviewDate || '',
        technicalResponsible: procedure.technicalResponsible || '',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho - CREA 148920/D',
        sstResponsible: procedure.sstResponsible || '',
        sstResponsibleRole: 'Técnico de Segurança do Trabalho - MTE 0048219-SP',
        coordinator: '',
        artNumber: '',
        legalCompany: 'UISA Bioenergia S/A',
        companyCnpj: '04.281.942/0001-19',
        companyUnit: 'Complexo Agroindustrial UISA',
        validUntil: '',
        objectivesText: procedure.objectives.join('\n'),
        goldenRulesText: procedure.goldenRules.join('\n'),
        mandatoryStepsStage1: step1,
        mandatoryStepsStage2: step2,
        mandatoryStepsStage3: step3,
        dutiesText: '',
        signatoriesText: '',
        regulatoryCriteriaText: '',
        pillarsText: '',
      });
    } else if (kind === 'programa') {
      const pillarsStr = program.pillars.map(p => `${p.title} | ${p.description} | ${p.metrics}`).join('\n');
      setDocEditForm({
        code: program.code || 'PEC-UISA-2026',
        title: program.title || 'Programa de Gestão de Espaços Confinados (PEC)',
        subtitle: program.subtitle || '',
        currentRevision: program.currentRevision || 'Rev. 03',
        lastUpdated: program.lastUpdated || '',
        nextReviewDate: '10/01/2027',
        technicalResponsible: program.technicalResponsible || '',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho - CREA 148920/D',
        sstResponsible: program.coordinator || '',
        sstResponsibleRole: 'Técnico de Segurança do Trabalho - MTE 0048219-SP',
        coordinator: program.coordinator || '',
        artNumber: '',
        legalCompany: 'UISA Bioenergia S/A',
        companyCnpj: '04.281.942/0001-19',
        companyUnit: 'Complexo Agroindustrial UISA',
        validUntil: '',
        objectivesText: '',
        goldenRulesText: '',
        mandatoryStepsStage1: '',
        mandatoryStepsStage2: '',
        mandatoryStepsStage3: '',
        dutiesText: '',
        signatoriesText: '',
        regulatoryCriteriaText: '',
        pillarsText: pillarsStr,
      });
    } else if (kind === 'carta_rt') {
      setDocEditForm({
        code: technicalLetter.code || 'C-RT-SST-033/2026',
        title: technicalLetter.title || 'Carta de Designação do Responsável Técnico de Espaço Confinado',
        subtitle: technicalLetter.subtitle || '',
        currentRevision: technicalLetter.currentRevision || 'Rev. 02',
        lastUpdated: technicalLetter.issueDate || '',
        nextReviewDate: technicalLetter.validUntil || '',
        technicalResponsible: technicalLetter.technicalResponsible || '',
        technicalResponsibleRole: technicalLetter.technicalResponsibleRole || '',
        sstResponsible: technicalLetter.sstResponsible || '',
        sstResponsibleRole: technicalLetter.sstResponsibleRole || '',
        coordinator: '',
        artNumber: technicalLetter.artNumber || '',
        legalCompany: technicalLetter.legalCompany || '',
        companyCnpj: technicalLetter.companyCnpj || '',
        companyUnit: technicalLetter.companyUnit || '',
        validUntil: technicalLetter.validUntil || '',
        objectivesText: '',
        goldenRulesText: '',
        mandatoryStepsStage1: '',
        mandatoryStepsStage2: '',
        mandatoryStepsStage3: '',
        dutiesText: technicalLetter.duties.join('\n'),
        signatoriesText: '',
        regulatoryCriteriaText: '',
        pillarsText: '',
      });
    } else if (kind === 'ficha_descaracterizacao') {
      const criteriaStr = decharDoc.regulatoryCriteria.map(c => `${c.rule} | ${c.description} | ${c.mandatoryRequirement}`).join('\n');
      setDocEditForm({
        code: decharDoc.code || 'SMS-F001',
        title: decharDoc.title || 'Ficha de Descaracterização de Espaço Confinado',
        subtitle: decharDoc.subtitle || '',
        currentRevision: decharDoc.currentRevision || 'Rev. 00',
        lastUpdated: decharDoc.lastUpdated || '',
        nextReviewDate: decharDoc.nextReviewDate || '',
        technicalResponsible: decharDoc.technicalResponsible || '',
        technicalResponsibleRole: 'Engenheiro de Segurança do Trabalho - CREA 148920/D',
        sstResponsible: decharDoc.sstResponsible || '',
        sstResponsibleRole: 'Técnico de Segurança do Trabalho - MTE 0048219-SP',
        coordinator: '',
        artNumber: '',
        legalCompany: 'UISA Bioenergia S/A',
        companyCnpj: '04.281.942/0001-19',
        companyUnit: 'Complexo Agroindustrial UISA',
        validUntil: '',
        objectivesText: '',
        goldenRulesText: '',
        mandatoryStepsStage1: '',
        mandatoryStepsStage2: '',
        mandatoryStepsStage3: '',
        dutiesText: '',
        signatoriesText: decharDoc.signatoriesRequirement.join('\n'),
        regulatoryCriteriaText: criteriaStr,
        pillarsText: '',
      });
    }
    setIsDocEditorOpen(true);
  };

  const handleSaveDocEditor = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingDocKind === 'procedimento') {
      const updated: ProcedureDocument = {
        ...procedure,
        code: docEditForm.code || 'SST.NP-027',
        title: docEditForm.title || 'SST.NP-027 — TRABALHO EM ESPAÇO CONFINADO',
        subtitle: docEditForm.subtitle,
        currentRevision: docEditForm.currentRevision,
        nextReviewDate: docEditForm.nextReviewDate,
        technicalResponsible: docEditForm.technicalResponsible,
        sstResponsible: docEditForm.sstResponsible,
        objectives: docEditForm.objectivesText.split('\n').map(s => s.trim()).filter(Boolean),
        goldenRules: docEditForm.goldenRulesText.split('\n').map(s => s.trim()).filter(Boolean),
        mandatorySteps: [
          {
            stage: '1. Pré-Entrada & Liberação',
            items: docEditForm.mandatoryStepsStage1.split('\n').map(s => s.trim()).filter(Boolean),
          },
          {
            stage: '2. Execução dos Trabalhos',
            items: docEditForm.mandatoryStepsStage2.split('\n').map(s => s.trim()).filter(Boolean),
          },
          {
            stage: '3. Conclusão & Encerramento',
            items: docEditForm.mandatoryStepsStage3.split('\n').map(s => s.trim()).filter(Boolean),
          },
        ],
      };
      setProcedure(updated);
      saveProcedure(updated);
      showToast('Procedimento SST.NP-027 revisado e salvo com sucesso!');
    } else if (editingDocKind === 'programa') {
      const parsedPillars = docEditForm.pillarsText.split('\n').map(line => {
        const parts = line.split('|').map(s => s.trim());
        return {
          title: parts[0] || 'Pilar de Gestão',
          description: parts[1] || 'Diretrizes do Programa',
          metrics: parts[2] || 'Conforme requisitos NR-33',
          status: 'Conforme' as const,
        };
      }).filter(p => Boolean(p.title));

      const updated: ProgramDocument = {
        ...program,
        code: docEditForm.code || 'PEC-UISA-2026',
        title: docEditForm.title || 'Programa de Gestão de Espaços Confinados (PEC)',
        subtitle: docEditForm.subtitle,
        currentRevision: docEditForm.currentRevision,
        coordinator: docEditForm.coordinator || docEditForm.sstResponsible,
        technicalResponsible: docEditForm.technicalResponsible,
        pillars: parsedPillars.length > 0 ? parsedPillars : program.pillars,
      };
      setProgram(updated);
      saveProgram(updated);
      showToast('Programa de Gestão (PEC) revisado e salvo com sucesso!');
    } else if (editingDocKind === 'carta_rt') {
      const updated: TechnicalLetterDocument = {
        ...technicalLetter,
        code: docEditForm.code || 'C-RT-SST-033/2026',
        title: docEditForm.title || 'Carta de Designação do Responsável Técnico de Espaço Confinado',
        subtitle: docEditForm.subtitle,
        currentRevision: docEditForm.currentRevision,
        technicalResponsible: docEditForm.technicalResponsible,
        technicalResponsibleRole: docEditForm.technicalResponsibleRole,
        artNumber: docEditForm.artNumber,
        sstResponsible: docEditForm.sstResponsible,
        sstResponsibleRole: docEditForm.sstResponsibleRole,
        validUntil: docEditForm.validUntil,
        legalCompany: docEditForm.legalCompany,
        companyCnpj: docEditForm.companyCnpj,
        companyUnit: docEditForm.companyUnit,
        duties: docEditForm.dutiesText.split('\n').map(s => s.trim()).filter(Boolean),
      };
      setTechnicalLetter(updated);
      saveTechnicalLetter(updated);
      showToast('Carta do Responsável Técnico atualizada com sucesso!');
    } else if (editingDocKind === 'ficha_descaracterizacao') {
      const parsedCriteria = docEditForm.regulatoryCriteriaText.split('\n').map(line => {
        const parts = line.split('|').map(s => s.trim());
        return {
          rule: parts[0] || 'NR 33',
          description: parts[1] || 'Critério de Não Enquadramento',
          mandatoryRequirement: parts[2] || 'Requisito mandatório cumprido',
        };
      }).filter(c => Boolean(c.rule));

      const updated: DecharacterizationControlDocument = {
        ...decharDoc,
        code: docEditForm.code || 'SMS-F001',
        title: docEditForm.title || 'Ficha de Descaracterização de Espaço Confinado',
        subtitle: docEditForm.subtitle,
        currentRevision: docEditForm.currentRevision,
        technicalResponsible: docEditForm.technicalResponsible,
        sstResponsible: docEditForm.sstResponsible,
        nextReviewDate: docEditForm.nextReviewDate,
        signatoriesRequirement: docEditForm.signatoriesText.split('\n').map(s => s.trim()).filter(Boolean),
        regulatoryCriteria: parsedCriteria.length > 0 ? parsedCriteria : decharDoc.regulatoryCriteria,
      };
      setDecharDoc(updated);
      saveDecharDoc(updated);
      showToast('Ficha de Descaracterização SMS-F001 revisada e salva com sucesso!');
    }
    setIsDocEditorOpen(false);
  };

  // Download official document as formatted Word / Text file
  const handleDownloadDocFile = (kind: 'procedimento' | 'programa' | 'carta_rt' | 'ficha_descaracterizacao', format: 'doc' | 'txt' = 'doc') => {
    let content = '';
    let fileName = '';

    if (kind === 'procedimento') {
      fileName = `${procedure.code}_TRABALHO_ESPACO_CONFINADO_${procedure.currentRevision.replace(/\s+/g, '_')}`;
      if (format === 'doc') {
        content = `
          <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head><meta charset='utf-8'><title>${procedure.code}</title></head>
          <body style="font-family: Calibri, Arial, sans-serif; padding: 25px; line-height: 1.5;">
            <div style="border-bottom: 3px solid #007960; padding-bottom: 12px; margin-bottom: 20px;">
              <h3 style="color: #007960; margin: 0; font-size: 14pt;">UISA BIOENERGIA S/A — GESTÃO DE SEGURANÇA E SAÚDE NO TRABALHO</h3>
              <h1 style="color: #111; margin: 5px 0 0; font-size: 18pt;">${procedure.code} — ${procedure.title}</h1>
              <p style="color: #555; margin: 4px 0 0; font-size: 10pt;">${procedure.subtitle}</p>
              <p style="margin: 6px 0 0; font-size: 10pt; font-weight: bold; color: #F58220;">Versão Vigente: ${procedure.currentRevision} | Última Revisão: ${procedure.lastUpdated} | Próxima Revisão: ${procedure.nextReviewDate}</p>
            </div>
            <h2 style="color: #007960; font-size: 13pt;">1. OBJETIVOS MANDATÓRIOS</h2>
            <ul>${procedure.objectives.map(o => `<li>${o}</li>`).join('')}</ul>
            <h2 style="color: #007960; font-size: 13pt;">2. REGRAS DE OURO UISA (NR-33)</h2>
            <ol>${procedure.goldenRules.map(r => `<li><strong>${r}</strong></li>`).join('')}</ol>
            <h2 style="color: #007960; font-size: 13pt;">3. ETAPAS OPERACIONAIS PADRONIZADAS</h2>
            ${procedure.mandatorySteps.map(s => `
              <h3 style="color: #222; font-size: 11pt; margin-top: 10px;">${s.stage}</h3>
              <ul>${s.items.map(it => `<li>${it}</li>`).join('')}</ul>
            `).join('')}
            <div style="margin-top: 40px; border-top: 1px solid #ccc; padding-top: 20px;">
              <table style="width: 100%; text-align: center;">
                <tr>
                  <td style="width: 50%;">
                    <div style="font-weight: bold;">${procedure.technicalResponsible}</div>
                    <div style="font-size: 9pt; color: #555;">Responsável Técnico de Espaço Confinado (NR-33.3.1)</div>
                  </td>
                  <td style="width: 50%;">
                    <div style="font-weight: bold;">${procedure.sstResponsible}</div>
                    <div style="font-size: 9pt; color: #555;">Responsável Elaboração (SST)</div>
                  </td>
                </tr>
              </table>
            </div>
          </body></html>
        `;
        const blob = new Blob([content], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Documento ${procedure.code} baixado em formato Word (.doc).`);
        return;
      }
    } else if (kind === 'programa') {
      fileName = `${program.code}_PROGRAMA_GESTAO_PEC_${program.currentRevision.replace(/\s+/g, '_')}`;
      if (format === 'doc') {
        content = `
          <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head><meta charset='utf-8'><title>${program.code}</title></head>
          <body style="font-family: Calibri, Arial, sans-serif; padding: 25px; line-height: 1.5;">
            <div style="border-bottom: 3px solid #007960; padding-bottom: 12px; margin-bottom: 20px;">
              <h3 style="color: #007960; margin: 0; font-size: 14pt;">UISA BIOENERGIA S/A — GESTÃO DE SEGURANÇA E SAÚDE NO TRABALHO</h3>
              <h1 style="color: #111; margin: 5px 0 0; font-size: 18pt;">${program.code} — ${program.title}</h1>
              <p style="color: #555; margin: 4px 0 0; font-size: 10pt;">${program.subtitle}</p>
              <p style="margin: 6px 0 0; font-size: 10pt; font-weight: bold; color: #F58220;">Versão Vigente: ${program.currentRevision} | Ciclo: ${program.lastUpdated}</p>
            </div>
            <h2 style="color: #007960; font-size: 13pt;">1. PILARES ESTRUTURAIS DO PROGRAMA DE GESTÃO</h2>
            ${program.pillars.map(p => `
              <div style="margin-bottom: 15px;">
                <h3 style="color: #222; font-size: 11pt; margin-bottom: 2px;">• ${p.title}</h3>
                <p style="margin: 0; font-size: 10pt; color: #444;">${p.description}</p>
                <p style="margin: 2px 0 0; font-size: 9pt; color: #007960; font-weight: bold;">Métrica / Meta: ${p.metrics}</p>
              </div>
            `).join('')}
            <h2 style="color: #007960; font-size: 13pt;">2. CRONOGRAMA DE AUDITORIAS E SIMULADOS</h2>
            <table border="1" style="width: 100%; border-collapse: collapse; font-size: 9pt; text-align: left;">
              <tr style="background: #f0f0f0;">
                <th style="padding: 6px;">Trimestre</th>
                <th style="padding: 6px;">Foco da Auditoria</th>
                <th style="padding: 6px;">Auditor / Responsável</th>
                <th style="padding: 6px;">Status</th>
              </tr>
              ${program.auditSchedule.map(a => `
                <tr>
                  <td style="padding: 6px; font-weight: bold;">${a.quarter}</td>
                  <td style="padding: 6px;">${a.focus}</td>
                  <td style="padding: 6px;">${a.auditor}</td>
                  <td style="padding: 6px; color: #007960; font-weight: bold;">${a.status}</td>
                </tr>
              `).join('')}
            </table>
          </body></html>
        `;
        const blob = new Blob([content], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Documento ${program.code} baixado em formato Word (.doc).`);
        return;
      }
    } else if (kind === 'carta_rt') {
      fileName = `${technicalLetter.code.replace(/[\/\\]/g, '_')}_CARTA_DESIGNACAO_RT`;
      if (format === 'doc') {
        content = `
          <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head><meta charset='utf-8'><title>${technicalLetter.code}</title></head>
          <body style="font-family: Calibri, Arial, sans-serif; padding: 25px; line-height: 1.6;">
            <div style="border-bottom: 3px solid #007960; padding-bottom: 12px; margin-bottom: 20px; text-align: center;">
              <h3 style="color: #007960; margin: 0; font-size: 13pt;">${technicalLetter.legalCompany.toUpperCase()} — SEGURANÇA E SAÚDE NO TRABALHO</h3>
              <h1 style="color: #111; margin: 6px 0; font-size: 15pt;">${technicalLetter.title.toUpperCase()}</h1>
              <p style="color: #555; margin: 0; font-size: 9pt;">${technicalLetter.code} | Versão: ${technicalLetter.currentRevision} | Emissão: ${technicalLetter.issueDate} | Validade: ${technicalLetter.validUntil}</p>
            </div>
            <p style="text-align: justify; font-size: 11pt;">
              A <strong>${technicalLetter.legalCompany}</strong>, CNPJ <strong>${technicalLetter.companyCnpj}</strong>, localizada no <strong>${technicalLetter.companyUnit}</strong>, por meio de sua ${technicalLetter.legalRepresentative}, em estrito cumprimento à <strong>Norma Regulamentadora nº 33 (Portaria MTP 1.690/2022, subitem 33.3.1)</strong>, designa formalmente o Engenheiro de Segurança do Trabalho <strong>${technicalLetter.technicalResponsible}</strong> (${technicalLetter.technicalResponsibleRole}), portador da <strong>${technicalLetter.artNumber}</strong>, como Responsável Técnico de Espaço Confinado.
            </p>
            <h3 style="color: #007960; font-size: 12pt;">ATRIBUIÇÕES REGULAMENTARES MANDATÓRIAS (NR-33.3.1):</h3>
            <ol>${technicalLetter.duties.map(d => `<li style="margin-bottom: 6px;">${d}</li>`).join('')}</ol>
            <div style="margin-top: 50px; text-align: center;">
              <div style="width: 300px; border-top: 1px solid #333; margin: 0 auto; padding-top: 6px;">
                <strong>${technicalLetter.technicalResponsible}</strong><br/>
                <span style="font-size: 9pt; color: #555;">${technicalLetter.technicalResponsibleRole}</span>
              </div>
            </div>
          </body></html>
        `;
        const blob = new Blob([content], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Carta do RT baixada em formato Word (.doc).`);
        return;
      }
    } else if (kind === 'ficha_descaracterizacao') {
      fileName = `${decharDoc.code}_PROCEDIMENTO_DESCARACTERIZACAO_${decharDoc.currentRevision.replace(/\s+/g, '_')}`;
      if (format === 'doc') {
        content = `
          <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head><meta charset='utf-8'><title>${decharDoc.code}</title></head>
          <body style="font-family: Calibri, Arial, sans-serif; padding: 25px; line-height: 1.5;">
            <div style="border-bottom: 3px solid #007960; padding-bottom: 12px; margin-bottom: 20px;">
              <h3 style="color: #007960; margin: 0; font-size: 13pt;">UISA BIOENERGIA S/A — GESTÃO DE SEGURANÇA E SAÚDE NO TRABALHO</h3>
              <h1 style="color: #111; margin: 6px 0; font-size: 16pt;">${decharDoc.code} — ${decharDoc.title}</h1>
              <p style="color: #555; margin: 0; font-size: 10pt;">${decharDoc.subtitle}</p>
            </div>
            <h2 style="color: #007960; font-size: 12pt;">CRITÉRIOS REGULAMENTARES DE NÃO ENQUADRAMENTO (NR-33):</h2>
            ${decharDoc.regulatoryCriteria.map(c => `
              <div style="margin-bottom: 10px;">
                <strong>${c.rule} — ${c.description}</strong>
                <p style="margin: 2px 0 0; color: #444; font-size: 10pt;">${c.mandatoryRequirement}</p>
              </div>
            `).join('')}
            <h2 style="color: #007960; font-size: 12pt; margin-top: 20px;">SIGNATÁRIOS TRIPARTIDOS MANDATÓRIOS:</h2>
            <ul>${decharDoc.signatoriesRequirement.map(s => `<li>${s}</li>`).join('')}</ul>
          </body></html>
        `;
        const blob = new Blob([content], { type: 'application/msword;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${fileName}.doc`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast(`Documento ${decharDoc.code} baixado em formato Word (.doc).`);
        return;
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const currentAreaObj = areaRisks[selectedArea] || areaRisks['Industria'];

  // Filter risks based on search
  const filteredRisks = currentAreaObj.risks.filter(r => 
    r.hazard.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.consequence.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.controlMeasures.some(m => m.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const renderPdfAttachmentCard = (
    docKey: string, 
    docTitle: string, 
    docDescription: string,
    allowMultiple: boolean = true
  ) => {
    const fileList = attachedPdfs[docKey] || [];
    const hasFiles = fileList.length > 0;

    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <input
          id={`pdf-file-input-${docKey}`}
          type="file"
          accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
          multiple={allowMultiple}
          className="hidden"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleUploadPdfs(docKey, e.target.files);
              e.target.value = '';
            }
          }}
        />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
              <Paperclip className="w-5 h-5 text-[#007960]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Documentos e Anexos Oficiais (PDF, Word, Excel)
                </h3>
                {hasFiles ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    {fileList.length > 1 ? `${fileList.length} Arquivos Anexados` : '1 Arquivo Anexado'}
                  </span>
                ) : (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                    Nenhum arquivo anexado
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {docDescription}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto flex-wrap">
            {hasFiles && (
              <button
                onClick={() => handleOpenViewer(fileList[0], docTitle, docKey, fileList)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs transition-all shadow-xs"
                title="Visualizar documento anexado"
              >
                <Eye className="w-3.5 h-3.5 text-[#007960]" />
                <span>Visualizar ({(fileList[0]?.fileType || getFileType(fileList[0]?.fileName || '') || 'PDF').toUpperCase()})</span>
              </button>
            )}
            <button
              onClick={() => {
                const el = document.getElementById(`pdf-file-input-${docKey}`);
                if (el) el.click();
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-xs"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                {hasFiles ? '+ Anexar Arquivo' : 'Importar Arquivos (PDF / Word / Excel)'}
              </span>
            </button>
          </div>
        </div>

        {hasFiles ? (
          <div className="space-y-3.5">
            {fileList.map((file, idx) => {
              const fType = file.fileType || getFileType(file.fileName);
              const evalInfo = evaluateFileInfo(file.fileName, fType);
              const displayPhoto = file.photoUrl || evalInfo.defaultPhoto || evalInfo.matchedSpace?.mainPhotoUrl;
              const photoInputId = `photo-upload-${docKey}-${file.id || idx}`;

              return (
                <div
                  key={file.id || idx}
                  className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-md transition-all flex flex-col md:flex-row gap-4 sm:gap-5 items-start md:items-center justify-between"
                >
                  {/* Left: Document & Equipment Photo Thumbnail */}
                  <div className="flex items-start sm:items-center gap-4 w-full md:w-auto flex-1 min-w-0">
                    <div className="relative group shrink-0">
                      {displayPhoto ? (
                        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border-2 border-emerald-500/40 shadow-sm bg-slate-900">
                          <img
                            src={displayPhoto}
                            alt={`Foto ${file.fileName}`}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded bg-emerald-600/90 text-white font-black text-[9px] tracking-wide uppercase shadow-xs">
                            Foto
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              const input = document.getElementById(photoInputId);
                              if (input) input.click();
                            }}
                            className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white text-[11px] font-bold transition-opacity gap-1"
                            title="Trocar foto do equipamento"
                          >
                            <Camera className="w-4 h-4 text-emerald-300" />
                            <span>Trocar Foto</span>
                          </button>
                        </div>
                      ) : (
                        <div className={`relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl border flex flex-col items-center justify-between p-2 shadow-xs transition-transform group-hover:scale-[1.02] ${
                          fType === 'excel'
                            ? 'bg-gradient-to-b from-emerald-50 to-emerald-100 border-emerald-300'
                            : fType === 'word'
                            ? 'bg-gradient-to-b from-blue-50 to-blue-100 border-blue-300'
                            : 'bg-gradient-to-b from-rose-50 to-rose-100 border-rose-300'
                        }`}>
                          <div className="w-full flex items-center justify-between">
                            <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shadow-2xs ${
                              fType === 'excel'
                                ? 'bg-emerald-600 text-white'
                                : fType === 'word'
                                ? 'bg-blue-600 text-white'
                                : 'bg-rose-600 text-white'
                            }`}>
                              {fType}
                            </span>
                            <span className="text-[9px] font-mono font-bold text-slate-500">NR-33</span>
                          </div>

                          <div className="flex flex-col items-center my-auto">
                            {fType === 'excel' ? (
                              <FileSpreadsheet className="w-8 h-8 text-emerald-600" />
                            ) : fType === 'word' ? (
                              <FileText className="w-8 h-8 text-blue-600" />
                            ) : (
                              <FileText className="w-8 h-8 text-rose-600" />
                            )}
                            <span className="text-[10px] font-bold text-slate-700 mt-1 uppercase tracking-tight text-center line-clamp-1">
                              {evalInfo.tag || 'DOCUMENTO'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              const input = document.getElementById(photoInputId);
                              if (input) input.click();
                            }}
                            className="w-full py-1 rounded bg-white/90 hover:bg-white text-slate-700 hover:text-emerald-700 font-bold text-[10px] border border-slate-200/80 shadow-2xs flex items-center justify-center gap-1 transition-colors"
                            title="Vincular foto real deste equipamento ou tanque"
                          >
                            <Camera className="w-3 h-3 text-emerald-600" />
                            <span>+ Foto</span>
                          </button>
                        </div>
                      )}

                      <input
                        id={photoInputId}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleAttachPhotoToPdf(docKey, file.id, f);
                          e.target.value = '';
                        }}
                      />
                    </div>

                    {/* Middle: Complete file name without truncation + Technical Assessment */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        {evalInfo.tag && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-900 font-black text-xs border border-emerald-300">
                            <Tag className="w-3 h-3 text-emerald-700" />
                            {evalInfo.tag}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-800 font-bold text-xs border border-slate-200">
                          <Package className="w-3 h-3 text-slate-600" />
                          {evalInfo.equipmentType}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase ${
                          fType === 'excel'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : fType === 'word'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {fType}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          {evalInfo.hazardSummary}
                        </span>
                      </div>

                      {/* Full file name displayed completely with no truncation */}
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 break-words leading-snug">
                        {file.fileName}
                      </h4>

                      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                        {evalInfo.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-y-1 gap-x-3 text-[11px] text-slate-500 mt-2 font-medium">
                        <span className="font-mono font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                          {file.fileSize}
                        </span>
                        <span>•</span>
                        <span>Importado em: {file.uploadedAt}</span>
                        {evalInfo.matchedSpace && (
                          <>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1 text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded font-semibold border border-emerald-200/60">
                              <MapPin className="w-3 h-3 text-emerald-600" />
                              Localização: {evalInfo.matchedSpace.location || evalInfo.matchedSpace.unitSector || evalInfo.matchedSpace.unit || 'Área Operacional'}
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto justify-end">
                    <button
                      onClick={() => handleOpenViewer(file, docTitle, docKey, fileList)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs transition-all shadow-xs hover:border-[#007960] hover:text-[#007960] cursor-pointer"
                      title="Visualizar documento em tela cheia com alternador"
                    >
                      <Eye className="w-4 h-4 text-[#007960]" />
                      <span>Visualizar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (docKey === 'carta_rt') {
                          handleOpenCartaRtInNewTab();
                          return;
                        }
                        const targetUrl = file.dataUrl ? createBlobUrl(file.dataUrl, 'application/pdf') : null;
                        if (targetUrl) {
                          window.open(targetUrl, '_blank');
                        } else {
                          handleOpenViewer(file, docTitle, docKey, fileList);
                        }
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 text-blue-800 font-bold text-xs transition-all shadow-xs cursor-pointer"
                      title="Abrir este documento em uma Nova Aba do navegador"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                      <span>Nova Aba</span>
                    </button>
                    <button
                      onClick={() => handleDownloadPdf(file)}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-800 font-bold text-xs transition-all shadow-xs hover:border-[#F58220] hover:text-[#F58220] cursor-pointer"
                      title="Baixar arquivo original"
                    >
                      <Download className="w-4 h-4 text-[#F58220]" />
                      <span>Baixar</span>
                    </button>
                    <button
                      onClick={() => {
                        const input = document.getElementById(photoInputId);
                        if (input) input.click();
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                      title={displayPhoto ? "Trocar foto vinculada" : "Adicionar foto do equipamento"}
                    >
                      <Camera className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="hidden sm:inline">{displayPhoto ? 'Foto' : '+ Foto'}</span>
                    </button>
                    <button
                      onClick={() => handleRemovePdf(docKey, file.id, file.fileName)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-1"
                      title="Excluir este arquivo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}

            <div
              onClick={() => {
                const el = document.getElementById(`pdf-file-input-${docKey}`);
                if (el) el.click();
              }}
              className="border-2 border-dashed border-slate-200 hover:border-[#007960] hover:bg-emerald-50/30 rounded-xl p-3 text-center cursor-pointer transition-all flex items-center justify-center gap-2 text-xs font-bold text-slate-700 hover:text-[#007960] mt-2"
            >
              <Plus className="w-4 h-4 text-[#007960]" />
              <span>+ Anexar outro arquivo (PDF, Word .doc/.docx ou Excel .xls/.xlsx)</span>
            </div>
          </div>
        ) : (
          <div
            onClick={() => {
              const el = document.getElementById(`pdf-file-input-${docKey}`);
              if (el) el.click();
            }}
            className="border-2 border-dashed border-slate-200 hover:border-[#007960] hover:bg-emerald-50/20 rounded-xl p-6 text-center cursor-pointer transition-all group"
          >
            <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-emerald-100 flex items-center justify-center mx-auto mb-2 text-slate-400 group-hover:text-[#007960] transition-colors">
              <Upload className="w-5 h-5" />
            </div>
            <p className="text-xs font-bold text-slate-700">
              Clique aqui para importar e anexar arquivos em PDF, Word (.doc, .docx) ou Excel (.xls, .xlsx)
            </p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-md mx-auto">
              Permite anexar e manter múltiplos arquivos oficiais simultaneamente para este tópico.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-3 sm:p-5 md:p-8 space-y-6 pb-28">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#004d3c] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border border-emerald-400/50 animate-in fade-in slide-in-from-top-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Page Banner (Unified UISA Gradient) */}
      <div className="bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] text-white p-5 sm:p-6 rounded-2xl shadow-lg border-b-4 border-[#F58220] flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={onBackToInventory}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white hover:text-emerald-100 bg-white/10 hover:bg-white/20 px-2.5 py-1 rounded-lg transition-colors border border-white/20 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Inventário</span>
            </button>
            <span className="text-white/40">/</span>
            <span className="px-2 py-0.5 rounded-full bg-[#F58220] text-white text-[10px] font-black uppercase tracking-wider">
              NR 33 · ITEM 33.3.2
            </span>
            <span className="text-emerald-200 text-xs font-semibold">
              Governança Documental, Programa de Gestão (PEC) & Normas
            </span>
          </div>
          
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5 pt-1">
            <History className="w-6 h-6 text-amber-400" />
            <span>Histórico de Revisão & Controle de Documentos</span>
          </h1>
        </div>

        {/* Quick Header Actions */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all shadow-xs cursor-pointer"
            title="Imprimir documento ou salvar em PDF"
          >
            <Printer className="w-4 h-4 text-amber-300" />
            <span className="hidden sm:inline">Imprimir / PDF</span>
          </button>

          {attachedPdfs[getActiveDocKey()] && attachedPdfs[getActiveDocKey()].length > 0 && (
            <button
              onClick={() => {
                const files = attachedPdfs[getActiveDocKey()];
                handleOpenViewer(files[0], getActiveDocTitle(), getActiveDocKey(), files);
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all shadow-xs cursor-pointer"
              title="Visualizar documento(s) em PDF deste tópico"
            >
              <Eye className="w-4 h-4 text-amber-300" />
              <span>Visualizar PDF {attachedPdfs[getActiveDocKey()].length > 1 ? `(${attachedPdfs[getActiveDocKey()].length})` : ''}</span>
            </button>
          )}

          <button
            onClick={() => {
              const docKey = getActiveDocKey();
              const fileInput = document.getElementById(`pdf-file-input-${docKey}`) as HTMLInputElement;
              if (fileInput) fileInput.click();
            }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/20 transition-all shadow-xs cursor-pointer"
            title="Importar / Anexar arquivo PDF oficial para este tópico"
          >
            <Upload className="w-4 h-4 text-amber-300" />
            <span>Importar PDF</span>
          </button>

          <button
            onClick={() => {
              if (activeMainTab === 'procedimento') handleOpenAddRevision('procedimento');
              else if (activeMainTab === 'programa') handleOpenAddRevision('programa');
              else if (activeMainTab === 'analise_risco') handleOpenAddRevision('area_risco');
              else if (activeMainTab === 'carta_rt') handleOpenAddRevision('carta_rt');
              else if (activeMainTab === 'ficha_descaracterizacao') handleOpenAddRevision('ficha_descaracterizacao');
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F58220] hover:bg-[#e07519] text-white text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer ring-2 ring-orange-300/40"
          >
            <Plus className="w-4 h-4 text-white" />
            <span>Registrar Revisão</span>
          </button>
        </div>
      </div>

      {/* The 5 Core Navigation Tabs Container */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-3 sm:p-4 no-print">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <button
            onClick={() => setActiveMainTab('procedimento')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs ${
              activeMainTab === 'procedimento'
                ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <FileText className={`w-4 h-4 ${activeMainTab === 'procedimento' ? 'text-[#F58220]' : 'text-slate-500'}`} />
            <span>Procedimento de Espaço Confinado</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
              activeMainTab === 'procedimento' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {procedure.currentRevision}
            </span>
            {attachedPdfs['procedimento'] && attachedPdfs['procedimento'].length > 0 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-rose-500 text-white flex items-center gap-0.5 shadow-2xs" title={`${attachedPdfs['procedimento'].length} PDF(s) anexado(s)`}>
                <Paperclip className="w-2.5 h-2.5" />
                {attachedPdfs['procedimento'].length > 1 ? `${attachedPdfs['procedimento'].length} PDFs` : 'PDF'}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveMainTab('programa')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs ${
              activeMainTab === 'programa'
                ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className={`w-4 h-4 ${activeMainTab === 'programa' ? 'text-[#F58220]' : 'text-slate-500'}`} />
            <span>Programa de Espaço Confinado</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
              activeMainTab === 'programa' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {program.currentRevision}
            </span>
            {attachedPdfs['programa'] && attachedPdfs['programa'].length > 0 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-rose-500 text-white flex items-center gap-0.5 shadow-2xs" title={`${attachedPdfs['programa'].length} PDF(s) anexado(s)`}>
                <Paperclip className="w-2.5 h-2.5" />
                {attachedPdfs['programa'].length > 1 ? `${attachedPdfs['programa'].length} PDFs` : 'PDF'}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveMainTab('analise_risco')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs ${
              activeMainTab === 'analise_risco'
                ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className={`w-4 h-4 ${activeMainTab === 'analise_risco' ? 'text-[#F58220]' : 'text-slate-500'}`} />
            <span>Análise de Risco de Espaço Confinado</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
              activeMainTab === 'analise_risco' ? 'bg-[#F58220] text-white' : 'bg-amber-100 text-amber-800'
            }`}>
              6 Áreas
            </span>
            {(() => {
              const totalAreaPdfs = (['Adm', 'Industria', 'Agricola', 'GMA', 'Posto de combustível', 'Unidade de empacotamento'] as const).reduce(
                (acc, a) => acc + (attachedPdfs[`analise_risco_${a}`]?.length || 0),
                0
              );
              if (totalAreaPdfs === 0) return null;
              return (
                <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-rose-500 text-white flex items-center gap-0.5 shadow-2xs" title={`${totalAreaPdfs} PDF(s) anexado(s) nas áreas`}>
                  <Paperclip className="w-2.5 h-2.5" />
                  {totalAreaPdfs > 1 ? `${totalAreaPdfs} PDFs` : 'PDF'}
                </span>
              );
            })()}
          </button>

          <button
            onClick={() => setActiveMainTab('carta_rt')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs ${
              activeMainTab === 'carta_rt'
                ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <Award className={`w-4 h-4 ${activeMainTab === 'carta_rt' ? 'text-[#F58220]' : 'text-slate-500'}`} />
            <span>Carta Responsável Técnico</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
              activeMainTab === 'carta_rt' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {technicalLetter.currentRevision}
            </span>
            {attachedPdfs['carta_rt'] && attachedPdfs['carta_rt'].length > 0 && (
              <span 
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveMainTab('carta_rt');
                  const cartaPdfs = attachedPdfs['carta_rt'] || [];
                  const targetFile = cartaPdfs.find(f => f.fileName.toLowerCase().endsWith('.pdf')) || cartaPdfs[0];
                  if (targetFile) {
                    handleOpenViewer(targetFile, 'Carta de Responsável Técnico', 'carta_rt', cartaPdfs);
                  }
                }}
                className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-rose-500 hover:bg-rose-600 text-white flex items-center gap-0.5 shadow-2xs cursor-pointer hover:scale-105 transition-transform" 
                title="Clique para visualizar o PDF da Carta do Responsável Técnico"
              >
                <Paperclip className="w-2.5 h-2.5" />
                <span>Visualizar PDF</span>
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveMainTab('ficha_descaracterizacao')}
            className={`flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all shadow-xs ${
              activeMainTab === 'ficha_descaracterizacao'
                ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
            }`}
          >
            <FileCheck className={`w-4 h-4 ${activeMainTab === 'ficha_descaracterizacao' ? 'text-[#F58220]' : 'text-slate-500'}`} />
            <span>Ficha de Descaracterização de E.C</span>
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
              activeMainTab === 'ficha_descaracterizacao' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
            }`}>
              {decharDoc.currentRevision}
            </span>
            {attachedPdfs['ficha_descaracterizacao'] && attachedPdfs['ficha_descaracterizacao'].length > 0 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded font-bold bg-rose-500 text-white flex items-center gap-0.5 shadow-2xs" title={`${attachedPdfs['ficha_descaracterizacao'].length} PDF(s) anexado(s)`}>
                <Paperclip className="w-2.5 h-2.5" />
                {attachedPdfs['ficha_descaracterizacao'].length > 1 ? `${attachedPdfs['ficha_descaracterizacao'].length} PDFs` : 'PDF'}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PROCEDIMENTO DE ESPAÇO CONFINADO (SST.NP-027) */}
      {/* ========================================================================= */}
      {activeMainTab === 'procedimento' && (
        <div className="space-y-6">
          {/* PDF Attachment Card */}
          {renderPdfAttachmentCard(
            'procedimento',
            'Procedimento de Espaço Confinado (SST.NP-027)',
            'Arquivo oficial do procedimento SST.NP-027 (Trabalho em Espaço Confinado) assinado e homologado pelo Responsável Técnico e Elaborador SST.'
          )}

          {/* Revision History Log Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#007960]" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Controle Histórico de Revisões — {procedure.code}
                </h3>
              </div>
              <button
                onClick={() => handleOpenAddRevision('procedimento')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-xs transition-colors border border-emerald-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar Revisão</span>
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="py-2.5 px-3">Revisão</th>
                    <th className="py-2.5 px-3">Data</th>
                    <th className="py-2.5 px-3">Responsável Elaboração</th>
                    <th className="py-2.5 px-3">Responsável Técnico</th>
                    <th className="py-2.5 px-3">Descrição Detalhada das Alterações</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                    <th className="py-2.5 px-3 text-center no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-normal">
                  {procedure.revisions.map((rev) => (
                    <tr key={rev.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {rev.revisionNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {rev.date}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.author}</span>
                        <span className="text-[10px] text-slate-500">{rev.authorRole}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.technicalResponsible}</span>
                        <span className="text-[10px] text-slate-500">{rev.technicalResponsibleRole}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 max-w-md leading-relaxed">
                        {rev.descriptionOfChanges}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rev.status === 'Vigente'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : rev.status === 'Em Revisão'
                            ? 'bg-amber-100 text-amber-800 border border-amber-300'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {rev.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap no-print">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditRevision(rev, 'procedimento')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-[11px] border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Editar esta revisão"
                          >
                            <Pencil className="w-3 h-3 text-[#007960]" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDeleteRevision(rev.id, 'procedimento', rev.revisionNumber, 'Procedimento SST.NP-027')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 font-bold text-[11px] border border-rose-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Excluir esta revisão"
                          >
                            <Trash2 className="w-3 h-3 text-rose-600" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: PROGRAMA DE ESPAÇO CONFINADO (PEC-UISA-2026) */}
      {/* ========================================================================= */}
      {activeMainTab === 'programa' && (
        <div className="space-y-6">
          {/* PDF Attachment Card (Permite múltiplos arquivos para o PEC) */}
          {renderPdfAttachmentCard(
            'programa',
            'Programa de Gestão de Espaços Confinados (PEC-UISA-2026)',
            'Arquivos oficiais do Programa de Gestão de Espaços Confinados (PEC), cronogramas anuais, planos de emergência e resgate, relatórios de auditoria e simulados homologados.',
            true
          )}

          {/* Program Revision Table */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#007960]" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Histórico de Revisões e Ciclos Anuais do PEC
                </h3>
              </div>
              <button
                onClick={() => handleOpenAddRevision('programa')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-xs transition-colors border border-emerald-200"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nova Revisão Anual</span>
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="py-2.5 px-3">Revisão</th>
                    <th className="py-2.5 px-3">Data</th>
                    <th className="py-2.5 px-3">Coordenador / Elaboração</th>
                    <th className="py-2.5 px-3">Responsável Técnico</th>
                    <th className="py-2.5 px-3">Alterações & Resultados da Auditoria</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                    <th className="py-2.5 px-3 text-center no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-normal">
                  {program.revisions.map((rev) => (
                    <tr key={rev.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {rev.revisionNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {rev.date}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.author}</span>
                        <span className="text-[10px] text-slate-500">{rev.authorRole}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.technicalResponsible}</span>
                        <span className="text-[10px] text-slate-500">{rev.technicalResponsibleRole}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 max-w-md leading-relaxed">
                        {rev.descriptionOfChanges}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rev.status === 'Vigente'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {rev.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap no-print">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditRevision(rev, 'programa')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-[11px] border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Editar esta revisão do PEC"
                          >
                            <Pencil className="w-3 h-3 text-[#007960]" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDeleteRevision(rev.id, 'programa', rev.revisionNumber, 'Programa de Espaço Confinado (PEC)')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 font-bold text-[11px] border border-rose-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Excluir esta revisão do PEC"
                          >
                            <Trash2 className="w-3 h-3 text-rose-600" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: ANÁLISE DE RISCO DE ESPAÇO CONFINADO (5 ÁREAS OPERACIONAIS) */}
      {/* ========================================================================= */}
      {activeMainTab === 'analise_risco' && (
        <div className="space-y-6">
          {/* Area Selector Banner (The 5 requested areas) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#F58220]">
                  Mapeamento de Riscos Setoriais NR-33
                </span>
                <h3 className="text-base sm:text-lg font-black text-slate-900">
                  Selecione a Área Operacional para Visualizar a Análise de Risco
                </h3>
              </div>
              <span className="text-xs text-slate-500 font-medium">
                6 Áreas Cadastradas na UISA
              </span>
            </div>

            {/* The 6 Area Selector Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
              {/* 1. Adm */}
              <button
                onClick={() => setSelectedArea('Adm')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedArea === 'Adm'
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Building2 className={`w-5 h-5 mb-1 ${selectedArea === 'Adm' ? 'text-[#F58220]' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">Adm</span>
                <span className={`text-[10px] ${selectedArea === 'Adm' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Administrativo
                </span>
              </button>

              {/* 2. Industria */}
              <button
                onClick={() => setSelectedArea('Industria')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedArea === 'Industria'
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Factory className={`w-5 h-5 mb-1 ${selectedArea === 'Industria' ? 'text-[#F58220]' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">Indústria</span>
                <span className={`text-[10px] ${selectedArea === 'Industria' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Açúcar & Etanol
                </span>
              </button>

              {/* 3. Agrícola */}
              <button
                onClick={() => setSelectedArea('Agricola')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedArea === 'Agricola'
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Tractor className={`w-5 h-5 mb-1 ${selectedArea === 'Agricola' ? 'text-[#F58220]' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">Agrícola</span>
                <span className={`text-[10px] ${selectedArea === 'Agricola' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Vinhaça & Pivôs
                </span>
              </button>

              {/* 4. GMA */}
              <button
                onClick={() => setSelectedArea('GMA')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedArea === 'GMA'
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Wrench className={`w-5 h-5 mb-1 ${selectedArea === 'GMA' ? 'text-[#F58220]' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">GMA</span>
                <span className={`text-[10px] ${selectedArea === 'GMA' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Manut. Automotiva
                </span>
              </button>

              {/* 5. Posto de combustível */}
              <button
                onClick={() => setSelectedArea('Posto de combustível')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedArea === 'Posto de combustível'
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Fuel className={`w-5 h-5 mb-1 ${selectedArea === 'Posto de combustível' ? 'text-[#F58220]' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">Posto Combustível</span>
                <span className={`text-[10px] ${selectedArea === 'Posto de combustível' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Tanques & Sumps
                </span>
              </button>

              {/* 6. Unidade de empacotamento */}
              <button
                onClick={() => setSelectedArea('Unidade de empacotamento')}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all ${
                  selectedArea === 'Unidade de empacotamento'
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <Package className={`w-5 h-5 mb-1 ${selectedArea === 'Unidade de empacotamento' ? 'text-[#F58220]' : 'text-slate-500'}`} />
                <span className="font-bold text-xs">Empacotamento</span>
                <span className={`text-[10px] ${selectedArea === 'Unidade de empacotamento' ? 'text-emerald-100' : 'text-slate-400'}`}>
                  Silos & Big Bags
                </span>
              </button>
            </div>
          </div>

          {/* PDF Attachment Card for Selected Area */}
          {renderPdfAttachmentCard(
            `analise_risco_${selectedArea}`,
            `Análise de Risco de Espaço Confinado — Área: ${selectedArea}`,
            `Arquivo oficial em PDF da Matriz e Análise de Risco homologada para a área operacional ${selectedArea}.`
          )}

          {/* Revision History for this specific Area */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-[#007960]" />
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                  Histórico de Revisões da APR — Área: {currentAreaObj.areaName} ({currentAreaObj.code})
                </h4>
              </div>
              <button
                onClick={() => handleOpenAddRevision('area_risco')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-xs transition-colors border border-emerald-200 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#F58220]" />
                <span>Nova Revisão ({currentAreaObj.areaKey})</span>
              </button>
            </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                      <th className="py-2.5 px-3">Revisão</th>
                      <th className="py-2.5 px-3">Data</th>
                      <th className="py-2.5 px-3">Responsável Elaboração</th>
                      <th className="py-2.5 px-3">Responsável Técnico</th>
                      <th className="py-2.5 px-3">Alterações Realizadas</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                      <th className="py-2.5 px-3 text-center no-print">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal">
                    {currentAreaObj.revisions.map((rev) => (
                      <tr key={rev.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                          {rev.revisionNumber}
                        </td>
                        <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                          {rev.date}
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-900 block">{rev.author}</span>
                          <span className="text-[10px] text-slate-500">{rev.authorRole}</span>
                        </td>
                        <td className="py-3 px-3">
                          <span className="font-semibold text-slate-900 block">{rev.technicalResponsible}</span>
                          <span className="text-[10px] text-slate-500">{rev.technicalResponsibleRole}</span>
                        </td>
                        <td className="py-3 px-3 text-slate-700 max-w-md leading-relaxed">
                          {rev.descriptionOfChanges}
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            rev.status === 'Vigente'
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-100 text-slate-600 border border-slate-200'
                          }`}>
                            {rev.status}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-center whitespace-nowrap no-print">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEditRevision(rev, 'area_risco')}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-[11px] border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                              title="Editar esta revisão da Análise de Risco"
                            >
                              <Pencil className="w-3 h-3 text-[#007960]" />
                              <span>Editar</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => promptDeleteRevision(rev.id, 'area_risco', rev.revisionNumber, `Análise de Risco — Área ${currentAreaObj.areaName}`)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 font-bold text-[11px] border border-rose-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                              title="Excluir esta revisão da Análise de Risco"
                            >
                              <Trash2 className="w-3 h-3 text-rose-600" />
                              <span>Excluir</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

      {/* ========================================================================= */}
      {/* TAB 4: CARTA RESPONSÁVEL TÉCNICO (C-RT-SST-033 / NR 33.3.1) */}
      {/* ========================================================================= */}
      {activeMainTab === 'carta_rt' && (
        <div className="space-y-6">
          {/* PDF Attachment Card */}
          {renderPdfAttachmentCard(
            'carta_rt',
            'Carta de Designação do Responsável Técnico (C-RT-SST-033)',
            'Arquivo oficial em PDF da Carta de Nomeação assinada pela Diretoria UISA com ART CREA registrada.'
          )}

          {/* Revision History Table for Carta RT */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#007960] flex items-center justify-center text-white">
                  <History className="w-4 h-4 text-[#F58220]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Histórico de Revisões — Carta do Responsável Técnico
                  </h3>
                  <p className="text-xs text-slate-500">
                    Registro de renovações anuais e emissão de ART
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="py-2.5 px-3">Revisão</th>
                    <th className="py-2.5 px-3">Data</th>
                    <th className="py-2.5 px-3">Responsável Elaboração</th>
                    <th className="py-2.5 px-3">Responsável Técnico</th>
                    <th className="py-2.5 px-3">Alterações / Motivo</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                    <th className="py-2.5 px-3 text-center no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-normal">
                  {technicalLetter.revisions.map((rev) => (
                    <tr key={rev.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {rev.revisionNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {rev.date}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.author}</span>
                        <span className="text-[10px] text-slate-500">{rev.authorRole}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.technicalResponsible}</span>
                        <span className="text-[10px] text-slate-500">{rev.technicalResponsibleRole}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 max-w-md leading-relaxed">
                        {rev.descriptionOfChanges}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rev.status === 'Vigente'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {rev.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap no-print">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditRevision(rev, 'carta_rt')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-[11px] border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Editar esta revisão da Carta RT"
                          >
                            <Pencil className="w-3 h-3 text-[#007960]" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDeleteRevision(rev.id, 'carta_rt', rev.revisionNumber, 'Carta de Designação do Responsável Técnico')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 font-bold text-[11px] border border-rose-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Excluir esta revisão da Carta RT"
                          >
                            <Trash2 className="w-3 h-3 text-rose-600" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: FICHA DE DESCARACTERIZAÇÃO DE E.C (SMS-F001) */}
      {/* ========================================================================= */}
      {activeMainTab === 'ficha_descaracterizacao' && (
        <div className="space-y-6">
          {/* PDF Attachment Card */}
          {renderPdfAttachmentCard(
            'ficha_descaracterizacao',
            'Ficha de Descaracterização de Espaço Confinado (SMS-F001)',
            'Arquivo oficial em PDF do procedimento e modelo corporativo SMS-F001 assinado.'
          )}

          {/* Revision History Table for SMS-F001 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#007960] flex items-center justify-center text-white">
                  <History className="w-4 h-4 text-[#F58220]" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    Histórico de Revisões — Ficha de Descaracterização (SMS-F001)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Controle de versões e alterações do documento padrão corporativo
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                    <th className="py-2.5 px-3">Revisão</th>
                    <th className="py-2.5 px-3">Data</th>
                    <th className="py-2.5 px-3">Responsável Elaboração</th>
                    <th className="py-2.5 px-3">Responsável Técnico</th>
                    <th className="py-2.5 px-3">Alterações Realizadas</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                    <th className="py-2.5 px-3 text-center no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-normal">
                  {decharDoc.revisions.map((rev) => (
                    <tr key={rev.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {rev.revisionNumber}
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">
                        {rev.date}
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.author}</span>
                        <span className="text-[10px] text-slate-500">{rev.authorRole}</span>
                      </td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-slate-900 block">{rev.technicalResponsible}</span>
                        <span className="text-[10px] text-slate-500">{rev.technicalResponsibleRole}</span>
                      </td>
                      <td className="py-3 px-3 text-slate-700 max-w-md leading-relaxed">
                        {rev.descriptionOfChanges}
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          rev.status === 'Vigente'
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}>
                          {rev.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap no-print">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditRevision(rev, 'ficha_descaracterizacao')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-[11px] border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Editar esta revisão da Ficha SMS-F001"
                          >
                            <Pencil className="w-3 h-3 text-[#007960]" />
                            <span>Editar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => promptDeleteRevision(rev.id, 'ficha_descaracterizacao', rev.revisionNumber, 'Ficha de Descaracterização SMS-F001')}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 font-bold text-[11px] border border-rose-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                            title="Excluir esta revisão da Ficha SMS-F001"
                          >
                            <Trash2 className="w-3 h-3 text-rose-600" />
                            <span>Excluir</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REGISTRAR / EDITAR REVISÃO DOCUMENTAL */}
      {/* ========================================================================= */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto no-print">
          <div className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#007960] text-white flex items-center justify-center">
                  {editingRevId ? <Pencil className="w-4 h-4 text-[#F58220]" /> : <History className="w-4 h-4 text-[#F58220]" />}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    {editingRevId ? 'Editar Registro de Revisão Oficial' : 'Registrar Nova Revisão Documental'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {targetDoc === 'procedimento' && 'Procedimento de Espaço Confinado (SST.NP-027)'}
                    {targetDoc === 'programa' && 'Programa de Espaço Confinado (PEC-UISA-2026)'}
                    {targetDoc === 'area_risco' && `Análise de Risco — Área: ${selectedArea}`}
                    {targetDoc === 'carta_rt' && 'Carta de Designação do Responsável Técnico (C-RT-SST-033)'}
                    {targetDoc === 'ficha_descaracterizacao' && 'Ficha de Descaracterização de Espaço Confinado (SMS-F001)'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  setEditingRevId(null);
                  setIsAddModalOpen(false);
                }}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveRevision} className="mt-4 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Número da Revisão *
                  </label>
                  <input
                    type="text"
                    required
                    value={newRevNumber}
                    onChange={(e) => setNewRevNumber(e.target.value)}
                    placeholder="Ex: Rev. 05"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Data da Revisão *
                  </label>
                  <input
                    type="text"
                    required
                    value={newRevDate}
                    onChange={(e) => setNewRevDate(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Status da Revisão
                  </label>
                  <select
                    value={newRevStatus}
                    onChange={(e) => setNewRevStatus(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  >
                    <option value="Vigente">Vigente (Aprovada e Ativa)</option>
                    <option value="Em Revisão">Em Revisão (Minuta)</option>
                    <option value="Aprovado">Aprovado</option>
                    <option value="Histórico">Histórico</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Responsável Elaboração (SST) *
                </label>
                <input
                  type="text"
                  required
                  value={newRevAuthor}
                  onChange={(e) => setNewRevAuthor(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                />
                <input
                  type="text"
                  value={newRevAuthorRole}
                  onChange={(e) => setNewRevAuthorRole(e.target.value)}
                  className="w-full px-3 py-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg mt-1 focus:outline-none"
                  placeholder="Cargo / Registro (ex: Técnico de Segurança)"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Responsável Técnico de Espaço Confinado (SST) *
                </label>
                <input
                  type="text"
                  required
                  value={newRevTech}
                  onChange={(e) => setNewRevTech(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                />
                <input
                  type="text"
                  value={newRevTechRole}
                  onChange={(e) => setNewRevTechRole(e.target.value)}
                  className="w-full px-3 py-1.5 text-[11px] text-slate-500 border border-slate-200 rounded-lg mt-1 focus:outline-none"
                  placeholder="Cargo / Registro CREA"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Descrição Detalhada das Alterações / Justificativa Técnica *
                </label>
                <textarea
                  required
                  rows={4}
                  value={newRevDesc}
                  onChange={(e) => setNewRevDesc(e.target.value)}
                  placeholder="Descreva as alterações normativas, novos cenários de perigo adicionados, controles LOTO atualizados ou exigências de EPIs incluídas..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setEditingRevId(null);
                    setIsAddModalOpen(false);
                  }}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold shadow-md transition-all active:scale-95"
                >
                  {editingRevId ? 'Salvar Alterações da Revisão' : 'Salvar Revisão Oficial'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REVISAR / REESCREVER FORMULÁRIO DO DOCUMENTO OFICIAL */}
      {/* ========================================================================= */}
      {isDocEditorOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#007960] text-white flex items-center justify-center shadow-xs">
                  <Edit3 className="w-5 h-5 text-[#F58220]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Revisar & Reescrever Formulário Oficial
                  </h3>
                  <p className="text-xs text-slate-500">
                    {editingDocKind === 'procedimento' && 'Procedimento SST.NP-027 — Trabalho em Espaço Confinado'}
                    {editingDocKind === 'programa' && 'Programa de Gestão de Espaços Confinados (PEC)'}
                    {editingDocKind === 'carta_rt' && 'Carta de Designação do Responsável Técnico de Espaço Confinado'}
                    {editingDocKind === 'ficha_descaracterizacao' && 'Procedimento SMS-F001 — Ficha de Descaracterização de EC'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDocEditorOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSaveDocEditor} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Código do Documento *
                  </label>
                  <input
                    type="text"
                    required
                    value={docEditForm.code}
                    onChange={(e) => setDocEditForm({ ...docEditForm, code: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Título Oficial do Documento *
                  </label>
                  <input
                    type="text"
                    required
                    value={docEditForm.title}
                    onChange={(e) => setDocEditForm({ ...docEditForm, title: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-bold border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Subtítulo / Objetivo Geral
                </label>
                <textarea
                  rows={2}
                  value={docEditForm.subtitle}
                  onChange={(e) => setDocEditForm({ ...docEditForm, subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Versão / Revisão Vigente
                  </label>
                  <input
                    type="text"
                    value={docEditForm.currentRevision}
                    onChange={(e) => setDocEditForm({ ...docEditForm, currentRevision: e.target.value })}
                    className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Próxima Revisão Obrigatória
                  </label>
                  <input
                    type="text"
                    value={docEditForm.nextReviewDate}
                    onChange={(e) => setDocEditForm({ ...docEditForm, nextReviewDate: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Responsável Técnico (SST)
                  </label>
                  <input
                    type="text"
                    value={docEditForm.technicalResponsible}
                    onChange={(e) => setDocEditForm({ ...docEditForm, technicalResponsible: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {editingDocKind === 'programa' ? 'Coordenador do Programa / Elaborador' : 'Responsável Elaboração (SST)'}
                  </label>
                  <input
                    type="text"
                    value={docEditForm.sstResponsible}
                    onChange={(e) => setDocEditForm({ ...docEditForm, sstResponsible: e.target.value, coordinator: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
              </div>

              {/* Specific Fields for Procedimento SST.NP-027 */}
              {editingDocKind === 'procedimento' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Objetivos Mandatórios (1 item por linha)
                    </label>
                    <textarea
                      rows={3}
                      value={docEditForm.objectivesText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, objectivesText: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Regras de Ouro UISA (1 item por linha)
                    </label>
                    <textarea
                      rows={3}
                      value={docEditForm.goldenRulesText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, goldenRulesText: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Etapa 1: Pré-Entrada (linhas)
                      </label>
                      <textarea
                        rows={3}
                        value={docEditForm.mandatoryStepsStage1}
                        onChange={(e) => setDocEditForm({ ...docEditForm, mandatoryStepsStage1: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Etapa 2: Execução (linhas)
                      </label>
                      <textarea
                        rows={3}
                        value={docEditForm.mandatoryStepsStage2}
                        onChange={(e) => setDocEditForm({ ...docEditForm, mandatoryStepsStage2: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Etapa 3: Conclusão (linhas)
                      </label>
                      <textarea
                        rows={3}
                        value={docEditForm.mandatoryStepsStage3}
                        onChange={(e) => setDocEditForm({ ...docEditForm, mandatoryStepsStage3: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Specific Fields for Carta RT */}
              {editingDocKind === 'carta_rt' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Número da ART CREA
                      </label>
                      <input
                        type="text"
                        value={docEditForm.artNumber}
                        onChange={(e) => setDocEditForm({ ...docEditForm, artNumber: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Período de Validade
                      </label>
                      <input
                        type="text"
                        value={docEditForm.validUntil}
                        onChange={(e) => setDocEditForm({ ...docEditForm, validUntil: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Atribuições Regulamentares Mandatórias (1 item por linha)
                    </label>
                    <textarea
                      rows={5}
                      value={docEditForm.dutiesText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, dutiesText: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                </div>
              )}

              {/* Specific Fields for Programa PEC */}
              {editingDocKind === 'programa' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pilares Obrigatórios de Gestão (Formato: Título | Descrição | Métrica)
                    </label>
                    <textarea
                      rows={5}
                      value={docEditForm.pillarsText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, pillarsText: e.target.value })}
                      placeholder="Identificação e Cadastro | Inventário contínuo e mapeamento 100% | 100% dos ECs catalogados no ConfinApp"
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                </div>
              )}

              {/* Specific Fields for Ficha de Descaracterização */}
              {editingDocKind === 'ficha_descaracterizacao' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Critérios Regulamentares de Descaracterização (Formato: Norma | Critério | Requisito Mandatório)
                    </label>
                    <textarea
                      rows={4}
                      value={docEditForm.regulatoryCriteriaText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, regulatoryCriteriaText: e.target.value })}
                      placeholder="NR 33.2.1 | Não Configuração de Espaço Confinado | Presença de aberturas de acesso amplas..."
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Signatários Tripartidos Mandatórios (1 por linha)
                    </label>
                    <textarea
                      rows={3}
                      value={docEditForm.signatoriesText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, signatoriesText: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                </div>
              )}

              {/* Actions Footer */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => handleDownloadDocFile(editingDocKind, 'doc')}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors w-full sm:w-auto justify-center"
                >
                  <FileDown className="w-4 h-4 text-[#F58220]" />
                  <span>Baixar Documento (.doc)</span>
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsDocEditorOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold shadow-md transition-all active:scale-95"
                  >
                    <Save className="w-4 h-4 text-[#F58220]" />
                    <span>Salvar Alterações do Documento</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CONFIRMAÇÃO DE EXCLUSÃO DE REVISÃO */}
      {/* ========================================================================= */}
      {deleteConfirmState && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto no-print animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                <Trash2 className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Excluir Registro de Revisão
                </h3>
                <p className="text-xs text-slate-500">
                  {deleteConfirmState.docLabel}
                </p>
              </div>
            </div>

            <div className="py-4 space-y-3">
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                Tem certeza de que deseja excluir permanentemente o registro da revisão{' '}
                <strong className="text-slate-900 font-mono font-bold bg-slate-100 px-1.5 py-0.5 rounded">
                  {deleteConfirmState.revNumber}
                </strong>?
              </p>
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <span>
                  Esta ação removerá a linha da tabela de governança oficial e recalculará a versão vigente caso necessário.
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setDeleteConfirmState(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={executeDeleteRevision}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Sim, Excluir Revisão</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: VISUALIZADOR DE DOCUMENTOS (PDF, WORD, EXCEL) */}
      {viewingPdf && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 no-print animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl border border-slate-300 overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 overflow-hidden">
                {viewingPdf.fileType === 'excel' ? (
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                    XLS
                  </div>
                ) : viewingPdf.fileType === 'word' ? (
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                    DOC
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
                    PDF
                  </div>
                )}
                <div className="truncate">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {viewingPdf.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700">{viewingPdf.fileName}</span>
                    <span className="font-mono text-[10px] uppercase px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                      {viewingPdf.fileType}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (viewingPdf.docKey === 'carta_rt') {
                      handleOpenCartaRtInNewTab();
                      return;
                    }
                    const targetUrl = viewingPdf.blobUrl || viewingPdf.dataUrl;
                    if (targetUrl) {
                      try {
                        const win = window.open(targetUrl, '_blank');
                        if (!win || win.closed || typeof win.closed === 'undefined') {
                          const a = document.createElement('a');
                          a.href = targetUrl;
                          a.target = '_blank';
                          a.rel = 'noopener noreferrer';
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                        }
                      } catch {
                        const a = document.createElement('a');
                        a.href = targetUrl;
                        a.target = '_blank';
                        a.rel = 'noopener noreferrer';
                        document.body.appendChild(a);
                        a.click();
                        document.body.removeChild(a);
                      }
                    } else {
                      showToast('Visualizando documento oficial padrão.');
                    }
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-bold transition-all shadow-xs cursor-pointer"
                  title="Abrir este documento em uma nova aba do navegador"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                  <span>Nova Aba</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf({ fileName: viewingPdf.fileName, dataUrl: viewingPdf.dataUrl })}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold transition-all shadow-xs"
                >
                  <Download className="w-3.5 h-3.5 text-[#F58220]" />
                  <span>Baixar Arquivo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingPdf(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors"
                  title="Fechar visualizador"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Multi-file Tabs inside Viewer if multiple files exist */}
            {viewingPdf.allFiles && viewingPdf.allFiles.length > 1 && (
              <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto shrink-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                  Arquivos do tópico ({viewingPdf.allFiles.length}):
                </span>
                {viewingPdf.allFiles.map((f, idx) => {
                  const ft = f.fileType || getFileType(f.fileName);
                  return (
                    <button
                      key={f.id || idx}
                      type="button"
                      onClick={() => handleSwitchViewingPdf(f)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                        viewingPdf.activeFileId === f.id
                          ? ft === 'excel'
                            ? 'bg-emerald-600 text-white shadow-xs font-bold'
                            : ft === 'word'
                            ? 'bg-blue-600 text-white shadow-xs font-bold'
                            : 'bg-rose-600 text-white shadow-xs font-bold'
                          : 'bg-white text-slate-700 hover:bg-slate-200/80 border border-slate-200'
                      }`}
                    >
                      <Paperclip className="w-3 h-3" />
                      <span className="max-w-[180px] truncate">{f.fileName}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Viewer Content with Object / Embed for PDF, and Rich Card for Word/Excel */}
            <div className="flex-1 bg-slate-200/80 p-2 sm:p-4 overflow-y-auto flex flex-col">
              {viewingPdf.fileType === 'pdf' ? (
                (viewingPdf.blobUrl || (viewingPdf.dataUrl && viewingPdf.dataUrl.length > 50)) ? (
                  <object
                    data={viewingPdf.blobUrl || viewingPdf.dataUrl}
                    type="application/pdf"
                    className="w-full flex-1 rounded-xl border border-slate-300 bg-white shadow-inner"
                  >
                    <embed
                      src={viewingPdf.blobUrl || viewingPdf.dataUrl}
                      type="application/pdf"
                      className="w-full h-full rounded-xl"
                    />
                    <iframe
                      src={viewingPdf.blobUrl || viewingPdf.dataUrl}
                      className="w-full h-full rounded-xl"
                      title={viewingPdf.title}
                    />
                  </object>
                ) : (
                  /* Formato Oficial Folha A4 Integrado para Visualização Imediata */
                  <div className="flex-1 overflow-y-auto flex justify-center p-2 sm:p-4">
                    <div className="w-full max-w-4xl bg-white rounded-xl shadow-xl border border-slate-300 p-6 sm:p-10 space-y-6 text-slate-900">
                      {/* Document Top Bar */}
                      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b-2 border-[#007960]">
                        <img
                          src="/assets/aistudio/UISA_8f51f7be.png"
                          alt="UISA"
                          className="h-10 sm:h-12 w-auto object-contain"
                        />
                        <div className="text-center sm:text-right">
                          <span className="font-mono text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {technicalLetter.code} • REGST. 1013
                          </span>
                          <div className="text-[11px] text-slate-500 font-semibold mt-0.5">
                            Portaria MTP 1.690/2022 · NR 33 Item 33.3.1
                          </div>
                        </div>
                      </div>

                      {/* Header Title */}
                      <div className="text-center space-y-1">
                        <span className="text-xs font-extrabold uppercase tracking-widest text-[#007960] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                          Documento Oficial Homologado
                        </span>
                        <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight pt-2">
                          CARTA DE DESIGNAÇÃO DO RESPONSÁVEL TÉCNICO
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-2xl mx-auto">
                          Nomeação formal de Profissional Legalmente Habilitado conforme requisitos da Norma Regulamentadora NR-33.
                        </p>
                      </div>

                      {/* Metadata Table */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Empresa</span>
                          <span className="font-bold text-slate-900">{technicalLetter.legalCompany}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">CNPJ</span>
                          <span className="font-mono font-bold text-slate-900">{technicalLetter.companyCnpj}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Data Emissão</span>
                          <span className="font-bold text-slate-900">{technicalLetter.issueDate}</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block uppercase">Validade</span>
                          <span className="font-bold text-emerald-800">{technicalLetter.validUntil}</span>
                        </div>
                      </div>

                      {/* Designated Engineer Card */}
                      <div className="p-4 sm:p-5 rounded-xl border-2 border-emerald-600 bg-emerald-50/60 space-y-3">
                        <div className="text-xs font-black text-emerald-900 uppercase tracking-wider flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-emerald-700" />
                          <span>Profissional Legalmente Habilitado (RT) Designado</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                          <div className="sm:col-span-1">
                            <span className="text-[10px] text-emerald-700 font-bold block uppercase">Nome Completo</span>
                            <span className="font-black text-sm text-slate-900">{technicalLetter.technicalResponsible}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-emerald-700 font-bold block uppercase">Função / Registro</span>
                            <span className="font-bold text-slate-800">{technicalLetter.technicalResponsibleRole}</span>
                          </div>
                          <div>
                            <span className="text-[10px] text-emerald-700 font-bold block uppercase">ART CREA / RRT</span>
                            <span className="font-mono font-bold text-slate-800">{technicalLetter.artNumber}</span>
                          </div>
                        </div>
                      </div>

                      {/* 7 Statutory Responsibilities per NR-33 Item 33.3.1 */}
                      <div className="space-y-2">
                        <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#007960]" />
                          <span>Atribuições Legais Mandatórias do Responsável Técnico (NR 33 item 33.3.1)</span>
                        </h4>
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white overflow-hidden text-xs">
                          {technicalLetter.duties.map((duty, idx) => (
                            <div key={idx} className="p-3 flex items-start gap-2.5">
                              <span className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-black flex items-center justify-center shrink-0 mt-0.5">
                                {idx + 1}
                              </span>
                              <span className="text-slate-800 leading-relaxed font-medium">
                                {duty}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Signatures Section */}
                      <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center text-xs">
                        <div className="space-y-1">
                          <div className="h-12 flex items-end justify-center">
                            <span className="font-mono text-xs font-bold text-slate-600 italic">Carlos Eduardo Mendes</span>
                          </div>
                          <div className="border-t border-slate-400 pt-1.5">
                            <span className="font-bold text-slate-900 block">{technicalLetter.technicalResponsible}</span>
                            <span className="text-slate-500 text-[11px]">Responsável Técnico · CREA 148920/D</span>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <div className="h-12 flex items-end justify-center">
                            <span className="font-mono text-xs font-bold text-slate-600 italic">Diretoria Industrial & Agrícola</span>
                          </div>
                          <div className="border-t border-slate-400 pt-1.5">
                            <span className="font-bold text-slate-900 block">{technicalLetter.legalCompany}</span>
                            <span className="text-slate-500 text-[11px]">Diretoria de Operações & SESMT Corporativo</span>
                          </div>
                        </div>
                      </div>

                      {/* Action Bar inside View */}
                      <div className="pt-4 flex flex-wrap items-center justify-center gap-3 border-t border-slate-200">
                        <button
                          type="button"
                          onClick={handleOpenCartaRtInNewTab}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4 text-amber-300" />
                          <span>Abrir em Nova Aba</span>
                        </button>
                        <button
                          type="button"
                          onClick={handlePrint}
                          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
                        >
                          <Printer className="w-4 h-4 text-amber-300" />
                          <span>Imprimir Carta A4</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl border border-slate-300 p-6 sm:p-10 text-center">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-4 shadow-md ${
                    viewingPdf.fileType === 'excel' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-blue-50 text-blue-600 border border-blue-200'
                  }`}>
                    {viewingPdf.fileType === 'excel' ? (
                      <FileSpreadsheet className="w-10 h-10" />
                    ) : (
                      <FileText className="w-10 h-10" />
                    )}
                  </div>

                  <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 ${
                    viewingPdf.fileType === 'excel' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    Arquivo {viewingPdf.fileType === 'excel' ? 'Microsoft Excel' : 'Microsoft Word'}
                  </span>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 max-w-lg truncate mb-1">
                    {viewingPdf.fileName}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md leading-relaxed mb-6">
                    Este arquivo está pronto para uso e edição. Devido às diretrizes de segurança dos navegadores, arquivos .doc/.docx e .xls/.xlsx são abertos nativamente através do Microsoft Office, LibreOffice ou Google Docs.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadPdf({ fileName: viewingPdf.fileName, dataUrl: viewingPdf.dataUrl })}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold shadow-md transition-all active:scale-95"
                    >
                      <Download className="w-4 h-4 text-[#F58220]" />
                      <span>Baixar {viewingPdf.fileName}</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="text-center pt-2 text-[11px] text-slate-500 flex items-center justify-center gap-3">
                <span>Visualização integrada de documento oficial.</span>
                <button
                  type="button"
                  onClick={() => handleDownloadPdf({ fileName: viewingPdf.fileName, dataUrl: viewingPdf.dataUrl })}
                  className="text-[#007960] font-bold underline hover:text-[#005040]"
                >
                  Baixar arquivo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
