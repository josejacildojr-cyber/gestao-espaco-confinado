/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  AlertTriangle, 
  Award, 
  FileCheck, 
  Paperclip, 
  Eye, 
  Download, 
  Upload, 
  Edit3, 
  Save, 
  X, 
  Printer, 
  ExternalLink, 
  CheckCircle2, 
  Plus, 
  Trash2, 
  FileSpreadsheet, 
  FileDown, 
  Calendar, 
  Sparkles, 
  ChevronRight, 
  ChevronDown, 
  History,
  Building2,
  Factory,
  Tractor,
  Wrench,
  Fuel,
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
  DecharacterizationControlDocument 
} from '../services/revisionData.ts';
import { getStoredConfinedSpaces } from '../services/storage.ts';
import { 
  getAllAttachmentsFromStorage, 
  saveDocAttachmentsToStorage, 
  getInitialAttachmentsFromLocalStorage,
  AttachedFileItem 
} from '../services/attachmentStorage.ts';
import { ConfinedSpace } from '../types/nr33.ts';

interface HomeDocumentHubProps {
  onOpenFullRevisionHistory?: (initialTab?: 'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao') => void;
  onOpenDecharacterizationList?: () => void;
  onOpenDecharacterizationForm?: () => void;
}

export const HomeDocumentHub: React.FC<HomeDocumentHubProps> = ({
  onOpenFullRevisionHistory,
  onOpenDecharacterizationList,
  onOpenDecharacterizationForm,
}) => {
  // Active Tab matching the 5 modules requested in screenshot
  const [activeTab, setActiveTab] = useState<'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao'>('procedimento');
  const [selectedArea, setSelectedArea] = useState<AreaKey>('Industria');
  const [isExpanded, setIsExpanded] = useState(true);

  // Stored Document Data
  // Stored Document Data
  const [procedure, setProcedure] = useState<ProcedureDocument>(getStoredProcedure);
  const [program, setProgram] = useState<ProgramDocument>(getStoredProgram);
  const [areaRisks, setAreaRisks] = useState<Record<string, AreaRiskAssessment>>(getStoredAreaRisks);
  const [technicalLetter, setTechnicalLetter] = useState<TechnicalLetterDocument>(getStoredTechnicalLetter);
  const [decharDoc, setDecharDoc] = useState<DecharacterizationControlDocument>(getStoredDecharDoc);
  const [spaces, setSpaces] = useState<ConfinedSpace[]>(getStoredConfinedSpaces);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Attachments State (PDF, Word, Excel)
  const PDF_STORAGE_KEY = 'nr33_attached_pdfs_v2';
  
  interface AttachedFile {
    id: string;
    fileName: string;
    fileSize: string;
    uploadedAt: string;
    dataUrl: string;
    fileType: 'pdf' | 'word' | 'excel' | 'other';
    photoUrl?: string;
  }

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

  const normalizeFiles = (raw: any): Record<string, AttachedFile[]> => {
    if (!raw || typeof raw !== 'object') return {};
    const normalized: Record<string, AttachedFile[]> = {};
    for (const key of Object.keys(raw)) {
      const val = raw[key];
      if (Array.isArray(val)) {
        normalized[key] = val.map((item, idx) => ({
          id: item.id || `file-${key}-${Date.now()}-${idx}`,
          fileName: item.fileName || 'documento.pdf',
          fileSize: item.fileSize || '0 KB',
          uploadedAt: item.uploadedAt || new Date().toLocaleDateString('pt-BR'),
          dataUrl: item.dataUrl || '',
          fileType: item.fileType || getFileType(item.fileName || ''),
          photoUrl: item.photoUrl || undefined,
        }));
      } else if (val && typeof val === 'object' && val.fileName) {
        normalized[key] = [{
          id: val.id || `file-${key}-${Date.now()}`,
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

    return {
      tag,
      equipmentType,
      description,
      matchedSpace,
      defaultPhoto: matchedSpace?.mainPhotoUrl,
    };
  };

  const [attachedFiles, setAttachedFiles] = useState<Record<string, AttachedFileItem[]>>(getInitialAttachmentsFromLocalStorage);

  // Load from persistent IndexedDB asynchronously to guarantee persistence without 5MB limit
  useEffect(() => {
    let isMounted = true;
    getAllAttachmentsFromStorage().then(files => {
      if (isMounted && files && Object.keys(files).length > 0) {
        setAttachedFiles(prev => {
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
          setAttachedFiles(files);
        }
      });
    };

    window.addEventListener('nr33_attachments_changed', handleExternalChange);
    return () => {
      isMounted = false;
      window.removeEventListener('nr33_attachments_changed', handleExternalChange);
    };
  }, []);

  // Re-read storage on window focus or storage event
  useEffect(() => {
    const handleStorageChange = () => {
      setProcedure(getStoredProcedure());
      setProgram(getStoredProgram());
      setAreaRisks(getStoredAreaRisks());
      setTechnicalLetter(getStoredTechnicalLetter());
      setDecharDoc(getStoredDecharDoc());
      getAllAttachmentsFromStorage().then(files => {
        if (files) setAttachedFiles(files);
      });
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Viewer State
  interface ViewingFileState {
    blobUrl: string;
    dataUrl: string;
    title: string;
    fileName: string;
    activeFileId: string;
    allFiles: AttachedFile[];
    docKey: string;
    fileType: 'pdf' | 'word' | 'excel' | 'other';
  }

  const [viewingFile, setViewingFile] = useState<ViewingFileState | null>(null);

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
      console.warn('Erro ao criar Blob URL:', err);
      return dataUrl;
    }
  };

  const handleOpenViewer = (file: AttachedFile, docTitle: string, docKey: string, fileList: AttachedFile[]) => {
    const fType = file.fileType || getFileType(file.fileName);
    const blobUrl = createBlobUrl(file.dataUrl, fType === 'pdf' ? 'application/pdf' : undefined);
    setViewingFile({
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

  const handleSwitchViewingFile = (newFile: AttachedFile) => {
    if (!viewingFile) return;
    const fType = newFile.fileType || getFileType(newFile.fileName);
    const newBlobUrl = createBlobUrl(newFile.dataUrl, fType === 'pdf' ? 'application/pdf' : undefined);
    setViewingFile({
      ...viewingFile,
      blobUrl: newBlobUrl,
      dataUrl: newFile.dataUrl,
      fileName: newFile.fileName,
      activeFileId: newFile.id,
      fileType: fType,
    });
  };

  const handleUploadFiles = (docKey: string, fileList: FileList | File[]) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const allowedFiles = files.filter(isValidFileType);

    if (allowedFiles.length === 0) {
      showToast('Por favor, selecione arquivo(s) nos formatos permitidos: PDF (.pdf), Word (.doc, .docx) ou Excel (.xls, .xlsx).');
      return;
    }

    let processedCount = 0;
    const newUploadedItems: AttachedFile[] = [];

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
          setAttachedFiles(prev => {
            const currentList = prev[docKey] || [];
            const updatedList = [...currentList, ...newUploadedItems];
            const updated = { ...prev, [docKey]: updatedList };
            saveDocAttachmentsToStorage(docKey, updatedList).catch(err => {
              console.error('Falha ao salvar anexos no IndexedDB:', err);
            });
            return updated;
          });

          showToast(`${allowedFiles.length === 1 ? `Arquivo "${allowedFiles[0].name}"` : `${allowedFiles.length} arquivos`} salvo(s) no banco permanente com sucesso.`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveFile = (docKey: string, fileId?: string, fileName?: string) => {
    setAttachedFiles(prev => {
      const currentList = prev[docKey] || [];
      const updatedList = fileId ? currentList.filter(f => f.id !== fileId) : [];
      const updated = { ...prev, [docKey]: updatedList };
      saveDocAttachmentsToStorage(docKey, updatedList).catch(err => {
        console.error('Falha ao remover no IndexedDB:', err);
      });
      return updated;
    });
    showToast(fileName ? `Arquivo "${fileName}" removido com sucesso.` : 'Arquivo removido com sucesso.');
  };

  const handleDownloadFile = (file: { fileName: string; dataUrl: string }) => {
    const link = document.createElement('a');
    link.href = file.dataUrl;
    link.download = file.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAttachPhotoToFile = (docKey: string, fileId: string, photoFile: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const photoUrl = e.target?.result as string;
      setAttachedFiles(prev => {
        const currentList = prev[docKey] || [];
        const updatedList = currentList.map(f => f.id === fileId ? { ...f, photoUrl } : f);
        const updated = { ...prev, [docKey]: updatedList };
        saveDocAttachmentsToStorage(docKey, updatedList).catch(err => {
          console.error('Falha ao salvar foto no IndexedDB:', err);
        });
        return updated;
      });
      showToast('Foto do equipamento vinculada e salva no banco permanente!');
    };
    reader.readAsDataURL(photoFile);
  };

  // Document Editor State
  const [isDocEditorOpen, setIsDocEditorOpen] = useState(false);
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

  const handleOpenDocEditor = () => {
    if (activeTab === 'procedimento') {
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
    } else if (activeTab === 'programa') {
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
    } else if (activeTab === 'carta_rt') {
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
    } else if (activeTab === 'ficha_descaracterizacao') {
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
    if (activeTab === 'procedimento') {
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
      showToast('Procedimento SST.NP-027 atualizado com sucesso!');
    } else if (activeTab === 'programa') {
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
      showToast('Programa de Gestão (PEC) atualizado com sucesso!');
    } else if (activeTab === 'carta_rt') {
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
    } else if (activeTab === 'ficha_descaracterizacao') {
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
      showToast('Ficha de Descaracterização SMS-F001 atualizada com sucesso!');
    }
    setIsDocEditorOpen(false);
  };

  // Download Word file
  const handleDownloadDoc = (kind: 'procedimento' | 'programa' | 'carta_rt' | 'ficha_descaracterizacao') => {
    let content = '';
    let fileName = '';

    if (kind === 'procedimento') {
      fileName = `${procedure.code}_TRABALHO_ESPACO_CONFINADO_${procedure.currentRevision.replace(/\s+/g, '_')}`;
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
    } else if (kind === 'programa') {
      fileName = `${program.code}_PROGRAMA_GESTAO_PEC_${program.currentRevision.replace(/\s+/g, '_')}`;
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
          <div style="margin-top: 40px; border-top: 1px solid #ccc; padding-top: 20px;">
            <table style="width: 100%; text-align: center;">
              <tr>
                <td style="width: 50%;">
                  <div style="font-weight: bold;">${program.technicalResponsible}</div>
                  <div style="font-size: 9pt; color: #555;">Responsável Técnico (SST)</div>
                </td>
                <td style="width: 50%;">
                  <div style="font-weight: bold;">${program.coordinator}</div>
                  <div style="font-size: 9pt; color: #555;">Coordenador do PEC</div>
                </td>
              </tr>
            </table>
          </div>
        </body></html>
      `;
    } else if (kind === 'carta_rt') {
      fileName = `${technicalLetter.code}_CARTA_DESIGNACAO_RT_${technicalLetter.currentRevision.replace(/\s+/g, '_')}`;
      content = `
        <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
        <head><meta charset='utf-8'><title>${technicalLetter.code}</title></head>
        <body style="font-family: Calibri, Arial, sans-serif; padding: 25px; line-height: 1.5;">
          <div style="border-bottom: 3px solid #007960; padding-bottom: 12px; margin-bottom: 20px;">
            <h3 style="color: #007960; margin: 0; font-size: 14pt;">UISA BIOENERGIA S/A — GESTÃO DE SEGURANÇA E SAÚDE NO TRABALHO</h3>
            <h1 style="color: #111; margin: 5px 0 0; font-size: 16pt;">${technicalLetter.title}</h1>
            <p style="color: #555; margin: 0; font-size: 10pt;">${technicalLetter.code} — ${technicalLetter.currentRevision}</p>
          </div>
          <p>
            A <strong>${technicalLetter.legalCompany}</strong>, CNPJ <strong>${technicalLetter.companyCnpj}</strong>, designa formalmente o Eng. <strong>${technicalLetter.technicalResponsible}</strong> (${technicalLetter.technicalResponsibleRole}, ART ${technicalLetter.artNumber}) como Responsável Técnico pelo cumprimento da NR-33.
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
    } else if (kind === 'ficha_descaracterizacao') {
      fileName = `${decharDoc.code}_PROCEDIMENTO_DESCARACTERIZACAO_${decharDoc.currentRevision.replace(/\s+/g, '_')}`;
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
    }

    const blob = new Blob([content], { type: 'application/msword;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${fileName}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`Documento baixado em formato Word (.doc).`);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  // Current active doc key
  const activeDocKey = activeTab === 'analise_risco' ? `analise_risco_${selectedArea}` : activeTab;
  const currentFiles = attachedFiles[activeDocKey] || [];
  const currentAreaObj = areaRisks[selectedArea] || areaRisks['Industria'];

  const getDocTitle = () => {
    if (activeTab === 'procedimento') return procedure.title;
    if (activeTab === 'programa') return program.title;
    if (activeTab === 'carta_rt') return technicalLetter.title;
    if (activeTab === 'ficha_descaracterizacao') return decharDoc.title;
    return `Análise de Risco de Espaço Confinado — Área: ${selectedArea}`;
  };

  const getDocCode = () => {
    if (activeTab === 'procedimento') return procedure.code;
    if (activeTab === 'programa') return program.code;
    if (activeTab === 'carta_rt') return technicalLetter.code;
    if (activeTab === 'ficha_descaracterizacao') return decharDoc.code;
    return currentAreaObj.code;
  };

  const getDocRev = () => {
    if (activeTab === 'procedimento') return procedure.currentRevision;
    if (activeTab === 'programa') return program.currentRevision;
    if (activeTab === 'carta_rt') return technicalLetter.currentRevision;
    if (activeTab === 'ficha_descaracterizacao') return decharDoc.currentRevision;
    return currentAreaObj.revisions[0]?.revisionNumber || 'Rev. 01';
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 transition-all no-print">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-[#004d3c] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 text-xs font-semibold border border-emerald-400/50 animate-in fade-in slide-in-from-top-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Hidden file input */}
      <input
        id={`home-doc-hub-file-input-${activeDocKey}`}
        type="file"
        accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleUploadFiles(activeDocKey, e.target.files);
            e.target.value = '';
          }
        }}
      />

      {/* Section Header with Expand/Collapse */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#007960] text-white flex items-center justify-center shadow-xs">
            <History className="w-4 h-4 text-[#F58220]" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
              <span>Documentos e Histórico de Revisão Oficial</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300">
                NR-33 / Portaria MTP 1.690
              </span>
            </h2>
            <p className="text-[11px] text-slate-500">
              Acesso rápido aos procedimentos, programa PEC, análises de risco, carta do RT e fichas, com visualização em PDF, edição e exportação em Word.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title={isExpanded ? 'Recolher painel' : 'Expandir painel'}
        >
          {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
        </button>
      </div>

      {/* The 5 Navigation Tabs strictly matching user's image image_71ea1c37.png */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 pt-1">
        {/* Tab 1: Procedimento */}
        <button
          onClick={() => setActiveTab('procedimento')}
          className={`flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
            activeTab === 'procedimento'
              ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
              : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
          }`}
        >
          <FileText className={`w-4 h-4 ${activeTab === 'procedimento' ? 'text-[#F58220]' : 'text-slate-500'}`} />
          <span>Procedimento de Espaço Confinado</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
            activeTab === 'procedimento' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
          }`}>
            {procedure.currentRevision}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-rose-600 text-white flex items-center gap-0.5 shadow-2xs">
            <Paperclip className="w-2.5 h-2.5" />
            <span>PDF</span>
          </span>
        </button>

        {/* Tab 2: Programa PEC */}
        <button
          onClick={() => setActiveTab('programa')}
          className={`flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
            activeTab === 'programa'
              ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
              : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
          }`}
        >
          <ShieldCheck className={`w-4 h-4 ${activeTab === 'programa' ? 'text-[#F58220]' : 'text-slate-500'}`} />
          <span>Programa de Espaço Confinado</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
            activeTab === 'programa' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
          }`}>
            {program.currentRevision}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-rose-600 text-white flex items-center gap-0.5 shadow-2xs">
            <Paperclip className="w-2.5 h-2.5" />
            <span>PDF</span>
          </span>
        </button>

        {/* Tab 3: Análise de Risco */}
        <button
          onClick={() => setActiveTab('analise_risco')}
          className={`flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
            activeTab === 'analise_risco'
              ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
              : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
          }`}
        >
          <AlertTriangle className={`w-4 h-4 ${activeTab === 'analise_risco' ? 'text-[#F58220]' : 'text-slate-500'}`} />
          <span>Análise de Risco de Espaço Confinado</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${
            activeTab === 'analise_risco' ? 'bg-[#F58220] text-white' : 'bg-amber-100 text-amber-800'
          }`}>
            6 ÁREAS
          </span>
        </button>

        {/* Tab 4: Carta Responsável Técnico */}
        <button
          onClick={() => setActiveTab('carta_rt')}
          className={`flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
            activeTab === 'carta_rt'
              ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
              : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
          }`}
        >
          <Award className={`w-4 h-4 ${activeTab === 'carta_rt' ? 'text-[#F58220]' : 'text-slate-500'}`} />
          <span>Carta Responsável Técnico</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
            activeTab === 'carta_rt' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
          }`}>
            {technicalLetter.currentRevision}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-rose-600 text-white flex items-center gap-0.5 shadow-2xs">
            <Paperclip className="w-2.5 h-2.5" />
            <span>PDF</span>
          </span>
        </button>

        {/* Tab 5: Ficha de Descaracterização de E.C */}
        <button
          onClick={() => setActiveTab('ficha_descaracterizacao')}
          className={`flex items-center gap-2 px-3 py-2 sm:px-3.5 sm:py-2.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer ${
            activeTab === 'ficha_descaracterizacao'
              ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220]'
              : 'bg-slate-100/90 text-slate-700 hover:bg-slate-200/80 hover:text-slate-900'
          }`}
        >
          <FileCheck className={`w-4 h-4 ${activeTab === 'ficha_descaracterizacao' ? 'text-[#F58220]' : 'text-slate-500'}`} />
          <span>Ficha de Descaracterização de E.C</span>
          <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-bold ${
            activeTab === 'ficha_descaracterizacao' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600'
          }`}>
            {decharDoc.currentRevision}
          </span>
          <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold bg-rose-600 text-white flex items-center gap-0.5 shadow-2xs">
            <Paperclip className="w-2.5 h-2.5" />
            <span>PDF</span>
          </span>
        </button>
      </div>

      {/* Expanded Document Control & Editing Panel */}
      {isExpanded && (
        <div className="mt-4 pt-4 border-t border-slate-100 space-y-4 animate-in fade-in">
          {/* Sub-selector for Análise de Risco (6 Áreas) */}
          {activeTab === 'analise_risco' && (
            <div className="bg-slate-50 rounded-xl p-2.5 border border-slate-200 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 uppercase mr-1">Área Operacional:</span>
              {(['Adm', 'Industria', 'Agricola', 'GMA', 'Posto de combustível', 'Unidade de empacotamento'] as const).map((area) => (
                <button
                  key={area}
                  onClick={() => setSelectedArea(area)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    selectedArea === area
                      ? 'bg-[#007960] text-white shadow-xs'
                      : 'bg-white text-slate-700 hover:bg-slate-200/80 border border-slate-200'
                  }`}
                >
                  {area === 'Adm' && <Building2 className="w-3.5 h-3.5" />}
                  {area === 'Industria' && <Factory className="w-3.5 h-3.5" />}
                  {area === 'Agricola' && <Tractor className="w-3.5 h-3.5" />}
                  {area === 'GMA' && <Wrench className="w-3.5 h-3.5" />}
                  {area === 'Posto de combustível' && <Fuel className="w-3.5 h-3.5" />}
                  {area === 'Unidade de empacotamento' && <Package className="w-3.5 h-3.5" />}
                  <span>{area === 'Posto de combustível' ? 'Posto' : area === 'Unidade de empacotamento' ? 'Empacotamento' : area}</span>
                </button>
              ))}
            </div>
          )}

          {/* Active Document Header Card */}
          <div className="bg-slate-50/80 rounded-xl p-4 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {getDocCode()}
                </span>
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#F58220]/20 text-[#004d3c] border border-[#F58220]/40">
                  {getDocRev()} (Vigente)
                </span>
                <span className="text-[11px] text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  {activeTab === 'procedimento' && `Atualização: ${procedure.lastUpdated}`}
                  {activeTab === 'programa' && `Ciclo: ${program.lastUpdated}`}
                  {activeTab === 'carta_rt' && `Emissão: ${technicalLetter.issueDate}`}
                  {activeTab === 'ficha_descaracterizacao' && `Atualização: ${decharDoc.lastUpdated}`}
                  {activeTab === 'analise_risco' && `Área: ${selectedArea}`}
                </span>
              </div>
              <h3 className="text-base font-extrabold text-slate-900">
                {getDocTitle()}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 line-clamp-2 max-w-2xl">
                {activeTab === 'procedimento' && procedure.subtitle}
                {activeTab === 'programa' && program.subtitle}
                {activeTab === 'carta_rt' && technicalLetter.subtitle}
                {activeTab === 'ficha_descaracterizacao' && decharDoc.subtitle}
                {activeTab === 'analise_risco' && currentAreaObj.description}
              </p>
            </div>

            {/* Quick Action Buttons for Document Editing & Saving in Word/PDF */}
            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {activeTab !== 'analise_risco' && (
                <button
                  onClick={handleOpenDocEditor}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white font-bold text-xs shadow-xs transition-all active:scale-95 cursor-pointer"
                  title="Editar/revisar informações e textos deste documento"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#F58220]" />
                  <span>Revisar / Editar</span>
                </button>
              )}

              {activeTab !== 'analise_risco' && (
                <button
                  onClick={() => handleDownloadDoc(activeTab as any)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs border border-slate-300 shadow-xs transition-all active:scale-95 cursor-pointer"
                  title="Salvar / baixar este documento em formato Word (.doc)"
                >
                  <FileDown className="w-3.5 h-3.5 text-[#F58220]" />
                  <span>Salvar Word</span>
                </button>
              )}

              <button
                onClick={handlePrintPdf}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs border border-slate-300 shadow-xs transition-all active:scale-95 cursor-pointer"
                title="Salvar em PDF ou imprimir documento oficial"
              >
                <Printer className="w-3.5 h-3.5 text-slate-600" />
                <span>Salvar PDF</span>
              </button>

              {onOpenFullRevisionHistory && (
                <button
                  onClick={() => onOpenFullRevisionHistory(activeTab)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-xs border border-emerald-300 shadow-xs transition-all cursor-pointer"
                  title="Abrir histórico detalhado com todas as revisões e auditorias"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>Histórico</span>
                </button>
              )}
            </div>
          </div>

          {/* Attached Files Strip (PDF, Word, Excel) */}
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-[#007960]" />
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Anexos Oficiais ({currentFiles.length}):
                </h4>
                {currentFiles.length === 0 ? (
                  <span className="text-[11px] text-slate-400">Nenhum arquivo anexado para este tópico</span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                    {currentFiles.length} arquivo(s) disponível(is)
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                {currentFiles.length > 0 && (
                  <button
                    onClick={() => handleOpenViewer(currentFiles[0], getDocTitle(), activeDocKey, currentFiles)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs border border-emerald-300 shadow-2xs transition-all cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#007960]" />
                    <span>Visualizar ({(currentFiles[0]?.fileType || getFileType(currentFiles[0]?.fileName || '') || 'PDF').toUpperCase()})</span>
                  </button>
                )}

                <button
                  onClick={() => {
                    const el = document.getElementById(`home-doc-hub-file-input-${activeDocKey}`);
                    if (el) el.click();
                  }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-2xs transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>+ Anexar Arquivo (PDF / Word / Excel)</span>
                </button>
              </div>
            </div>

            {/* Files List in full-width vertical stacked row format */}
            {currentFiles.length > 0 && (
              <div className="space-y-3 pt-1">
                {currentFiles.map((f, idx) => {
                  const ft = f.fileType || getFileType(f.fileName);
                  const evalInfo = evaluateFileInfo(f.fileName, ft);
                  const photoToDisplay = f.photoUrl || evalInfo.defaultPhoto;

                  return (
                    <div
                      key={f.id || idx}
                      className="p-3.5 sm:p-4 rounded-xl border border-slate-200 bg-white hover:border-[#007960] hover:shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-3.5"
                    >
                      {/* Left: Foto / Document Thumbnail + Complete File Name & Evaluation */}
                      <div className="flex items-start sm:items-center gap-3.5 flex-1 min-w-0">
                        {/* Visual Photo / Thumbnail Box (approx 3:4 document aspect) */}
                        <div className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0 shadow-2xs group flex items-center justify-center">
                          {photoToDisplay ? (
                            <img
                              src={photoToDisplay}
                              alt={f.fileName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform cursor-pointer"
                              onClick={() => handleOpenViewer(f, getDocTitle(), activeDocKey, currentFiles)}
                              title="Clique para visualizar o arquivo completo"
                            />
                          ) : (
                            /* Miniature Document Representation */
                            <div
                              onClick={() => handleOpenViewer(f, getDocTitle(), activeDocKey, currentFiles)}
                              className="w-full h-full bg-white flex flex-col p-1.5 cursor-pointer hover:bg-slate-50 transition-colors"
                              title="Clique para visualizar o arquivo completo"
                            >
                              <div className={`h-4 rounded-xs flex items-center justify-between px-1 text-[8px] font-black text-white ${
                                ft === 'excel' ? 'bg-emerald-600' : ft === 'word' ? 'bg-blue-600' : 'bg-rose-600'
                              }`}>
                                <span>{ft.toUpperCase()}</span>
                                <span className="text-[7px] opacity-80">NR-33</span>
                              </div>
                              <div className="flex-1 py-1 space-y-1 overflow-hidden">
                                <div className="w-3/4 h-1 bg-slate-400 rounded-full"></div>
                                <div className="w-full h-0.5 bg-slate-200 rounded-full"></div>
                                <div className="w-5/6 h-0.5 bg-slate-200 rounded-full"></div>
                                <div className="w-4/5 h-0.5 bg-slate-200 rounded-full"></div>
                                <div className="w-2/3 h-0.5 bg-slate-200 rounded-full"></div>
                              </div>
                              {evalInfo.tag && (
                                <div className="text-[8px] font-black text-center bg-slate-100 text-slate-800 rounded py-0.5 border border-slate-200">
                                  {evalInfo.tag}
                                </div>
                              )}
                            </div>
                          )}

                          {/* Format badge tag */}
                          <span className={`absolute top-1 left-1 text-[8px] font-black px-1.5 py-0.5 rounded shadow-xs text-white ${
                            ft === 'excel' ? 'bg-emerald-600' : ft === 'word' ? 'bg-blue-600' : 'bg-rose-600'
                          }`}>
                            {ft.toUpperCase()}
                          </span>

                          {/* Quick hover eye */}
                          <button
                            type="button"
                            onClick={() => handleOpenViewer(f, getDocTitle(), activeDocKey, currentFiles)}
                            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity cursor-pointer"
                            title="Visualizar documento"
                          >
                            <Eye className="w-5 h-5 drop-shadow" />
                          </button>
                        </div>

                        {/* Description, Full Name (No truncation) & Technical Interpretation */}
                        <div className="flex-1 min-w-0">
                          {/* Badges strip */}
                          <div className="flex items-center gap-1.5 flex-wrap mb-1">
                            {evalInfo.tag && (
                              <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                                {evalInfo.tag}
                              </span>
                            )}
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                              {evalInfo.equipmentType}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                              <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600" />
                              Avaliação NR-33
                            </span>
                          </div>

                          {/* Complete File Name without truncation */}
                          <h4
                            onClick={() => handleOpenViewer(f, getDocTitle(), activeDocKey, currentFiles)}
                            className="text-sm sm:text-base font-extrabold text-slate-900 break-words leading-snug cursor-pointer hover:text-[#007960] transition-colors"
                            title="Clique para abrir e visualizar o arquivo"
                          >
                            {f.fileName}
                          </h4>

                          {/* Description and Technical Context */}
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {evalInfo.description}
                          </p>

                          {/* Metadata: size, date, linked space */}
                          <div className="flex items-center gap-2.5 text-[11px] text-slate-400 font-medium flex-wrap mt-1.5">
                            <span className="font-mono font-semibold text-slate-600">{f.fileSize}</span>
                            <span>•</span>
                            <span>Importado em: {f.uploadedAt}</span>
                            {evalInfo.matchedSpace && (
                              <>
                                <span>•</span>
                                <span className="text-[#007960] font-semibold flex items-center gap-1">
                                  <MapPin className="w-3 h-3" />
                                  Espaço Confinado: {evalInfo.matchedSpace.name} ({evalInfo.matchedSpace.location})
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions (Visualizar, Baixar, Vincular Foto, Excluir) */}
                      <div className="flex items-center gap-2 shrink-0 self-end md:self-center flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleOpenViewer(f, getDocTitle(), activeDocKey, currentFiles)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-[#007960] font-bold text-xs border border-emerald-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                          title="Visualizar documento em tela cheia com zoom"
                        >
                          <Eye className="w-4 h-4 text-[#007960]" />
                          <span>Visualizar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadFile(f)}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs border border-slate-300 shadow-2xs transition-all active:scale-95 cursor-pointer"
                          title="Baixar arquivo original"
                        >
                          <Download className="w-4 h-4 text-[#F58220]" />
                          <span>Baixar</span>
                        </button>

                        {/* Upload / Change Photo Input */}
                        <label
                          className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs border border-slate-300 shadow-2xs transition-all cursor-pointer"
                          title="Vincular ou alterar foto do tanque / equipamento"
                        >
                          <Camera className="w-4 h-4 text-slate-500" />
                          <span className="hidden sm:inline">{photoToDisplay ? 'Trocar Foto' : '+ Foto'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleAttachPhotoToFile(activeDocKey, f.id, e.target.files[0]);
                                e.target.value = '';
                              }
                            }}
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => handleRemoveFile(activeDocKey, f.id, f.fileName)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Remover arquivo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Content Snippet according to active tab */}
          {activeTab === 'procedimento' && (
            <div className="bg-amber-50/60 rounded-xl p-3 border border-amber-200/80 text-xs text-slate-800">
              <div className="font-black text-amber-950 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
                <span>Regras de Ouro UISA (SST.NP-027)</span>
              </div>
              <ul className="grid sm:grid-cols-2 gap-1.5 text-[11px] text-slate-700">
                {procedure.goldenRules.slice(0, 4).map((rule, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-[#F58220] font-bold">•</span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {activeTab === 'programa' && (
            <div className="bg-emerald-50/60 rounded-xl p-3 border border-emerald-200/80 text-xs text-slate-800">
              <div className="font-black text-emerald-950 uppercase tracking-wider flex items-center gap-1.5 mb-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#007960]" />
                <span>Pilares de Gestão da NR-33 (Item 33.3.2)</span>
              </div>
              <div className="grid sm:grid-cols-3 gap-2 text-[11px]">
                {program.pillars.slice(0, 3).map((p, idx) => (
                  <div key={idx} className="bg-white p-2 rounded-lg border border-emerald-200">
                    <div className="font-bold text-slate-900">{p.title}</div>
                    <div className="text-[10px] text-slate-600 mt-0.5">{p.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'carta_rt' && (
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs text-slate-800">
              <div className="font-bold text-slate-900 mb-1 flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#007960]" />
                <span>Designação Formal Obrigatória:</span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                Responsável Técnico: <strong>{technicalLetter.technicalResponsible}</strong> ({technicalLetter.technicalResponsibleRole}, ART {technicalLetter.artNumber}). Responsável Elaboração SST: <strong>{technicalLetter.sstResponsible}</strong>.
              </p>
            </div>
          )}

          {activeTab === 'ficha_descaracterizacao' && (
            <div className="bg-amber-50/60 rounded-xl p-3 border border-amber-200/80 text-xs text-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="font-bold text-amber-950 mb-0.5">Procedimento SMS-F001 — Descaracterização de Espaço Confinado</div>
                <div className="text-[11px] text-slate-600">Requer laudo técnico com parecer unânime dos 3 signatários tripartidos.</div>
              </div>
              {onOpenDecharacterizationForm && (
                <button
                  onClick={onOpenDecharacterizationForm}
                  className="px-3 py-1.5 rounded-lg bg-[#F58220] hover:bg-[#e07210] text-white font-bold text-xs shadow-2xs self-start sm:self-auto cursor-pointer"
                >
                  + Nova Ficha
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REVISAR / EDITAR CONTEÚDO DO DOCUMENTO (INCLUIR/RETIRAR INFORMAÇÃO) */}
      {/* ========================================================================= */}
      {isDocEditorOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto no-print">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 overflow-hidden">
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#007960] text-white flex items-center justify-center shadow-xs">
                  <Edit3 className="w-5 h-5 text-[#F58220]" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Revisar & Editar Conteúdo do Documento
                  </h3>
                  <p className="text-xs text-slate-500">
                    {activeTab === 'procedimento' && 'Procedimento SST.NP-027 — Trabalho em Espaço Confinado'}
                    {activeTab === 'programa' && 'Programa de Gestão de Espaços Confinados (PEC)'}
                    {activeTab === 'carta_rt' && 'Carta de Designação do Responsável Técnico de Espaço Confinado'}
                    {activeTab === 'ficha_descaracterizacao' && 'Procedimento SMS-F001 — Ficha de Descaracterização de EC'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsDocEditorOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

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
                  Subtítulo / Descrição Geral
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
                    {activeTab === 'programa' ? 'Coordenador do Programa / Elaborador' : 'Responsável Elaboração (SST)'}
                  </label>
                  <input
                    type="text"
                    value={docEditForm.sstResponsible}
                    onChange={(e) => setDocEditForm({ ...docEditForm, sstResponsible: e.target.value, coordinator: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
              </div>

              {/* Specific fields for Procedimento SST.NP-027 */}
              {activeTab === 'procedimento' && (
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
                      <label className="block text-xs font-bold text-slate-700 mb-1">Etapa 1: Pré-Entrada</label>
                      <textarea
                        rows={3}
                        value={docEditForm.mandatoryStepsStage1}
                        onChange={(e) => setDocEditForm({ ...docEditForm, mandatoryStepsStage1: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Etapa 2: Execução</label>
                      <textarea
                        rows={3}
                        value={docEditForm.mandatoryStepsStage2}
                        onChange={(e) => setDocEditForm({ ...docEditForm, mandatoryStepsStage2: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Etapa 3: Conclusão</label>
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

              {/* Specific fields for Carta RT */}
              {activeTab === 'carta_rt' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Nº ART CREA</label>
                      <input
                        type="text"
                        value={docEditForm.artNumber}
                        onChange={(e) => setDocEditForm({ ...docEditForm, artNumber: e.target.value })}
                        className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Validade da Designação</label>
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
                      Atribuições Regulamentares (1 item por linha)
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

              {/* Specific fields for Programa PEC */}
              {activeTab === 'programa' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Pilares Obrigatórios de Gestão (Formato: Título | Descrição | Métrica)
                    </label>
                    <textarea
                      rows={5}
                      value={docEditForm.pillarsText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, pillarsText: e.target.value })}
                      className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                </div>
              )}

              {/* Specific fields for Ficha de Descaracterização */}
              {activeTab === 'ficha_descaracterizacao' && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Critérios Regulamentares (Formato: Norma | Descrição | Requisito)
                    </label>
                    <textarea
                      rows={4}
                      value={docEditForm.regulatoryCriteriaText}
                      onChange={(e) => setDocEditForm({ ...docEditForm, regulatoryCriteriaText: e.target.value })}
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
                  onClick={() => handleDownloadDoc(activeTab as any)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors w-full sm:w-auto justify-center cursor-pointer"
                >
                  <FileDown className="w-4 h-4 text-[#F58220]" />
                  <span>Baixar em Word (.doc)</span>
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsDocEditorOpen(false)}
                    className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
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
      {/* MODAL: VISUALIZADOR DE DOCUMENTOS (PDF, WORD, EXCEL) */}
      {/* ========================================================================= */}
      {viewingFile && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 no-print animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col shadow-2xl border border-slate-300 overflow-hidden">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-slate-200 bg-slate-50 shrink-0">
              <div className="flex items-center gap-2.5 overflow-hidden">
                {viewingFile.fileType === 'excel' ? (
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
                    XLS
                  </div>
                ) : viewingFile.fileType === 'word' ? (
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
                    {viewingFile.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 truncate flex items-center gap-1.5">
                    <span className="font-semibold text-slate-700">{viewingFile.fileName}</span>
                    <span className="font-mono text-[10px] uppercase px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                      {viewingFile.fileType}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {viewingFile.fileType === 'pdf' && (
                  <button
                    type="button"
                    onClick={() => {
                      const targetUrl = viewingFile.blobUrl || viewingFile.dataUrl;
                      window.open(targetUrl, '_blank');
                    }}
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-all shadow-xs cursor-pointer"
                    title="Abrir PDF em nova aba / tela cheia"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-600" />
                    <span>Nova Aba</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDownloadFile({ fileName: viewingFile.fileName, dataUrl: viewingFile.dataUrl })}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#F58220]" />
                  <span>Baixar Arquivo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewingFile(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
                  title="Fechar visualizador"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Quick Multi-file Tabs inside Viewer */}
            {viewingFile.allFiles && viewingFile.allFiles.length > 1 && (
              <div className="bg-slate-100 border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto shrink-0">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1">
                  Arquivos do tópico ({viewingFile.allFiles.length}):
                </span>
                {viewingFile.allFiles.map((f, idx) => {
                  const ft = f.fileType || getFileType(f.fileName);
                  return (
                    <button
                      key={f.id || idx}
                      type="button"
                      onClick={() => handleSwitchViewingFile(f)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                        viewingFile.activeFileId === f.id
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

            {/* Content Area */}
            <div className="flex-1 bg-slate-200/80 p-2 sm:p-4 overflow-hidden flex flex-col">
              {viewingFile.fileType === 'pdf' ? (
                <object
                  data={viewingFile.blobUrl || viewingFile.dataUrl}
                  type="application/pdf"
                  className="w-full flex-1 rounded-xl border border-slate-300 bg-white shadow-inner"
                >
                  <embed
                    src={viewingFile.blobUrl || viewingFile.dataUrl}
                    type="application/pdf"
                    className="w-full h-full rounded-xl"
                  />
                  <iframe
                    src={viewingFile.blobUrl || viewingFile.dataUrl}
                    className="w-full h-full rounded-xl"
                    title={viewingFile.title}
                  />
                </object>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl border border-slate-300 p-6 sm:p-10 text-center">
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center mb-4 shadow-md ${
                    viewingFile.fileType === 'excel' ? 'bg-emerald-50 text-emerald-600 border border-emerald-200' : 'bg-blue-50 text-blue-600 border border-blue-200'
                  }`}>
                    {viewingFile.fileType === 'excel' ? (
                      <FileSpreadsheet className="w-10 h-10" />
                    ) : (
                      <FileText className="w-10 h-10" />
                    )}
                  </div>

                  <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2 ${
                    viewingFile.fileType === 'excel' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    Arquivo {viewingFile.fileType === 'excel' ? 'Microsoft Excel' : 'Microsoft Word'}
                  </span>

                  <h3 className="text-base sm:text-lg font-bold text-slate-900 max-w-lg truncate mb-1">
                    {viewingFile.fileName}
                  </h3>
                  <p className="text-xs text-slate-500 max-w-md leading-relaxed mb-6">
                    Arquivo oficial pronto para download e edição através do Microsoft Office, LibreOffice ou Google Docs.
                  </p>

                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleDownloadFile({ fileName: viewingFile.fileName, dataUrl: viewingFile.dataUrl })}
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-[#F58220]" />
                      <span>Baixar {viewingFile.fileName}</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
