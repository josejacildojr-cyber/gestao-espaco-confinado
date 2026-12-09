/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Governance Document Tabs Component (NR-33, PEC, SST.NP-027, Análise de Risco, Carta RT, Ficha Descaracterização)
 * Provides visual filter tabs exactly matching the user's reference image (image_a8dfa811.png / image_77827842.png),
 * operational unit filters (Adm, Indústria, Agrícola, GMA, Posto Combustível, Empacotamento),
 * attachment filtering (PDF/Word/Excel) with unlimited IndexedDB persistence,
 * in-app instant multi-mode PDF viewer (visualização sem necessidade de baixar o arquivo),
 * official PDF transcribed layouts, live text editing/rewriting, and PDF/Print output.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  FileText, 
  ShieldCheck, 
  AlertTriangle,
  Award, 
  FileCheck, 
  BookOpen, 
  Paperclip, 
  Upload, 
  Eye, 
  Download, 
  Printer, 
  Edit3, 
  Save, 
  Trash2, 
  Camera, 
  Plus, 
  CheckCircle2, 
  X, 
  ChevronDown, 
  ChevronUp, 
  FileSpreadsheet,
  FileDown,
  Tag,
  Check,
  Building2,
  Calendar,
  User,
  Shield,
  Factory,
  Tractor,
  Wrench,
  Fuel,
  Package,
  Filter,
  Search,
  Sparkles,
  History,
  Layers,
  Maximize2,
  ZoomIn,
  ZoomOut,
  ExternalLink,
  PenTool
} from 'lucide-react';
import { 
  getAllAttachmentsFromStorage, 
  saveDocAttachmentsToStorage, 
  getInitialAttachmentsFromLocalStorage,
  DEFAULT_OFFICIAL_ATTACHMENTS,
  AttachedFileItem 
} from '../services/attachmentStorage.ts';
import { 
  getStoredProcedure, 
  saveProcedure, 
  getStoredProgram, 
  saveProgram, 
  getStoredTechnicalLetter,
  saveTechnicalLetter,
  getStoredDecharDoc,
  saveDecharDoc,
  getStoredAreaRisks,
  saveAreaRisks,
  ProcedureDocument,
  ProgramDocument,
  TechnicalLetterDocument,
  DecharacterizationControlDocument,
  AreaRiskAssessment,
  AreaKey
} from '../services/revisionData.ts';
import { 
  getCurrentTechnicalResponsible, 
  saveSignatureToCurrent, 
  uploadScannedPdfToCurrent 
} from '../services/technicalResponsibleStorage.ts';
import { TechnicalResponsibleRecord, DigitalSignature } from '../types/nr33.ts';
import { SignatureCanvas } from './SignatureCanvas.tsx';

export type GovTabKey = 
  | 'procedimento' 
  | 'programa' 
  | 'carta_rt' 
  | 'ficha_descaracterizacao'
  | 'nr33_norma';

interface GovernanceDocumentTabsProps {
  onOpenRevisionHistory?: (tab?: any) => void;
}

export const GovernanceDocumentTabs: React.FC<GovernanceDocumentTabsProps> = ({
  onOpenRevisionHistory
}) => {
  const [activeTab, setActiveTab] = useState<GovTabKey>('procedimento');
  const [isExpanded, setIsExpanded] = useState<boolean>(true);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // In-app Instant PDF Viewer State (Allows viewing without downloading)
  const [viewingPdf, setViewingPdf] = useState<{ 
    file: AttachedFileItem; 
    blobUrl: string; 
    docKey: GovTabKey;
  } | null>(null);
  const [pdfModalMode, setPdfModalMode] = useState<'formatted' | 'embedded'>('formatted');
  const [zoomLevel, setZoomLevel] = useState<number>(100);

  // Attachments State from IndexedDB + Default Official Documents
  const [attachedFiles, setAttachedFiles] = useState<Record<string, AttachedFileItem[]>>(getInitialAttachmentsFromLocalStorage);

  // Persistent Structured Document States
  const [procedure, setProcedure] = useState<ProcedureDocument>(getStoredProcedure);
  const [program, setProgram] = useState<ProgramDocument>(getStoredProgram);
  const [technicalLetter, setTechnicalLetter] = useState<TechnicalLetterDocument>(getStoredTechnicalLetter);
  const [decharDoc, setDecharDoc] = useState<DecharacterizationControlDocument>(getStoredDecharDoc);
  const [areaRisks, setAreaRisks] = useState<Record<string, AreaRiskAssessment>>(getStoredAreaRisks);

  // Live Technical Responsible & Legal Representative state
  const [currentTR, setCurrentTR] = useState<TechnicalResponsibleRecord>(getCurrentTechnicalResponsible);
  const [cartaRtSigningRole, setCartaRtSigningRole] = useState<'rt' | 'legal' | null>(null);

  // Filters for Análise de Risco & Attachments
  const [selectedAreaKey, setSelectedAreaKey] = useState<AreaKey | 'All'>('All');
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [fileTypeFilter, setFileTypeFilter] = useState<'all' | 'pdf' | 'word' | 'excel'>('all');
  const [attachmentSearchQuery, setAttachmentSearchQuery] = useState<string>('');

  // NR-33 Full Text State
  const [nr33Content, setNr33Content] = useState(() => {
    try {
      const saved = localStorage.getItem('nr33_official_standard_text_v1');
      if (saved) return JSON.parse(saved);
    } catch {}
    return {
      title: 'NR 33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS',
      portaria: 'Portaria MTP n.º 1.690, de 15 de junho de 2022 (DOU 24/06/2022)',
      effectiveDate: '03 de outubro de 2022',
      objective: 'Esta Norma Regulamentadora tem como objetivo estabelecer os requisitos para a caracterização dos espaços confinados, os critérios para o gerenciamento de riscos ocupacionais em espaços confinados e as medidas de prevenção, de forma a garantir a segurança e a saúde dos trabalhadores que interagem direta ou indiretamente com estes espaços.',
      scope: 'Esta Norma Regulamentadora se aplica às organizações que possuem ou realizam trabalhos em espaços confinados.',
      definition: 'Considera-se espaço confinado qualquer área ou ambiente que atenda simultaneamente aos seguintes requisitos: a) não ser projetado para ocupação humana contínua; b) possuir meios limitados de entrada e saída; e c) em que exista ou possa existir atmosfera perigosa (ou risco de engolfamento/afogamento).',
      responsibilitiesOrg: [
        'Indicar formalmente o responsável técnico pelo cumprimento das atribuições da NR-33.',
        'Assegurar os meios e recursos para o responsável técnico cumprir suas atribuições.',
        'Assegurar que o PGR contemple as medidas de prevenção.',
        'Providenciar sinalização de segurança permanente e bloqueio LOTO.',
        'Providenciar capacitação inicial e periódica (Supervisor 40h/8h anual, Vigia e Trabalhador 16h/8h anual, Resgate 24h/32h).',
        'Garantir equipamentos de avaliação atmosférica calibrados RBC/Inmetro.',
        'Assegurar disponibilidade de equipe e plano de resgate e simulados periódicos.',
      ],
      responsibilitiesRT: [
        'Identificar e elaborar o cadastro geral de espaços confinados com croquis.',
        'Adaptar o modelo corporativo de PET às peculiaridades dos equipamentos.',
        'Elaborar e homologar os procedimentos de segurança específicos.',
        'Determinar os critérios de monitoramento atmosférico e ventilação mecânica.',
        'Estabelecer os requisitos e procedimentos para resgate e primeiros socorros.',
      ],
      atmosphericLimits: 'Oxigênio entre 19,5% e 23,0% em volume; Gases/vapores inflamáveis < 10% do LIE; Monóxido de Carbono < 35 ppm; Gás Sulfídrico < 8 ppm.',
      petRetention: 'As PETs emitidas devem ser rastreáveis e arquivadas pelo período de 5 (cinco) anos no setor de SST/SSBET.',
    };
  });

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Convert base64 dataUrl into Blob URL for native in-browser PDF rendering
  const createBlobUrl = (dataUrl: string, mimeOverride: string = 'application/pdf'): string => {
    if (!dataUrl) return '';
    if (dataUrl.startsWith('blob:')) return dataUrl;
    try {
      const parts = dataUrl.split(',');
      if (parts.length < 2) return dataUrl;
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
      console.warn('Erro ao converter dataUrl para blob:', err);
      return dataUrl;
    }
  };

  // Tab definitions matching user's reference image
  const GOV_TABS: {
    key: GovTabKey;
    title: string;
    fullTitle: string;
    badge: string;
    badgeColor?: 'default' | 'amber';
    defaultAttachmentLabel?: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      key: 'procedimento',
      title: 'Procedimento de Espaço Confinado',
      fullTitle: 'SST.NP-027 Trabalho Espaço confinado',
      badge: procedure.currentRevision || 'Rev. 01',
      icon: FileText,
    },
    {
      key: 'programa',
      title: 'Programa de Espaço Confinado',
      fullTitle: 'Programa de Espaço Confinado (PEC UISA)',
      badge: program.currentRevision || 'Rev. 01',
      icon: ShieldCheck,
    },
    {
      key: 'carta_rt',
      title: 'Carta Responsável Técnico',
      fullTitle: 'ANEXO I – REGST. 1013 Carta responsável Técnico',
      badge: technicalLetter.currentRevision || 'Rev. 02',
      icon: Award,
    },
    {
      key: 'ficha_descaracterizacao',
      title: 'Ficha de Descaracterização de E.C',
      fullTitle: 'Ficha de Descaracterização de espaço confinado (SMS-F001)',
      badge: decharDoc.currentRevision || 'Rev. 00',
      icon: FileCheck,
    },
    {
      key: 'nr33_norma',
      title: 'NR 33 - Norma Regulamentadora',
      fullTitle: 'NR 33 - Segurança a Segurança e Saúde Nos Trabalhos Em Espaços Confinados',
      badge: 'Portaria 1.690',
      icon: BookOpen,
    },
  ];

  // Resolve current active doc key for attachments
  const activeStorageKey = activeTab;

  // Filtered files for this topic (Always merges with default official document if empty)
  const rawCurrentFiles = useMemo(() => {
    const fromStorage = attachedFiles[activeStorageKey] || attachedFiles[activeTab] || [];
    if (fromStorage.length > 0) return fromStorage;
    const defaults = DEFAULT_OFFICIAL_ATTACHMENTS[activeStorageKey] || DEFAULT_OFFICIAL_ATTACHMENTS[activeTab] || [];
    return defaults;
  }, [attachedFiles, activeStorageKey, activeTab]);
  
  const currentFiles = useMemo(() => {
    return rawCurrentFiles.filter(file => {
      if (fileTypeFilter !== 'all' && file.fileType !== fileTypeFilter) return false;
      if (attachmentSearchQuery.trim()) {
        const q = attachmentSearchQuery.toLowerCase();
        if (!file.fileName.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [rawCurrentFiles, fileTypeFilter, attachmentSearchQuery]);

  // List of PDF files in the active tab (for quick viewer actions)
  const pdfFilesForActiveTab = useMemo(() => {
    return rawCurrentFiles.filter(f => f.fileType === 'pdf');
  }, [rawCurrentFiles]);

  const handleOpenPdfViewer = (file?: AttachedFileItem, explicitDocKey?: GovTabKey) => {
    const targetDocKey = explicitDocKey || activeTab;
    const targetFile = file || 
      pdfFilesForActiveTab[0] || 
      rawCurrentFiles[0] || 
      DEFAULT_OFFICIAL_ATTACHMENTS[targetDocKey]?.[0] || 
      {
        id: `default-${targetDocKey}`,
        fileName: `${GOV_TABS.find(t => t.key === targetDocKey)?.title || 'documento'}.pdf`,
        fileSize: '350 KB',
        uploadedAt: 'Homologado UISA',
        dataUrl: '',
        fileType: 'pdf'
      };

    const blobUrl = targetFile.dataUrl ? createBlobUrl(targetFile.dataUrl, 'application/pdf') : '';
    setViewingPdf({ 
      file: targetFile, 
      blobUrl,
      docKey: targetDocKey
    });
    setPdfModalMode(targetFile.dataUrl ? 'embedded' : 'formatted');
    setZoomLevel(100);
  };

  const handleClosePdfViewer = () => {
    if (viewingPdf?.blobUrl && viewingPdf.blobUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(viewingPdf.blobUrl);
      } catch {}
    }
    setViewingPdf(null);
  };

  // Open Document or Form in a Dedicated New Tab
  const handleOpenInNewTab = (explicitDocKey?: GovTabKey, file?: AttachedFileItem) => {
    const targetDocKey = explicitDocKey || activeTab;
    const targetFile = file || pdfFilesForActiveTab[0] || rawCurrentFiles[0];

    // If an uploaded PDF dataUrl exists, open via blob
    if (targetFile?.dataUrl) {
      const blobUrl = createBlobUrl(targetFile.dataUrl, 'application/pdf');
      if (blobUrl) {
        window.open(blobUrl, '_blank');
        return;
      }
    }

    // Otherwise, generate an authentic standalone HTML document view for the new tab
    const docInfo = GOV_TABS.find(t => t.key === targetDocKey);
    const title = docInfo?.fullTitle || 'Documento Oficial NR-33 UISA';

    let contentHtml = '';
    if (targetDocKey === 'nr33_norma') {
      contentHtml = `
        <div style="max-width: 850px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="text-align: right; font-size: 11px; color: #64748b; font-family: monospace; font-weight: bold;">
            MINISTÉRIO DO TRABALHO E PREVIDÊNCIA • PORTARIA MTP Nº 1.690/2022
          </div>
          <div style="border-bottom: 3px solid #F58220; padding-bottom: 16px; margin-bottom: 24px; margin-top: 10px;">
            <div style="color: #007960; font-size: 26px; font-weight: 900; letter-spacing: -0.5px;">UISA BIOENERGIA</div>
            <h1 style="font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 6px;">NR 33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS</h1>
            <div style="font-size: 13px; color: #475569; margin-top: 4px;">${nr33Content.portaria} • Vigência: ${nr33Content.effectiveDate}</div>
          </div>
          <div style="margin-bottom: 20px; background: #f8fafc; border-left: 4px solid #007960; padding: 14px; font-size: 13px; line-height: 1.6;">
            <strong>33.1 Objetivo:</strong><br/>
            ${nr33Content.objective}
          </div>
          <div style="margin-bottom: 20px; font-size: 13px; line-height: 1.6;">
            <strong>33.2 Campo de Aplicação:</strong><br/>
            ${nr33Content.scope}
          </div>
          <div style="margin-bottom: 20px; font-size: 13px; line-height: 1.6;">
            <strong>33.3 Definições Fundamentais:</strong><br/>
            ${nr33Content.definitions.map((d: any) => `<div style="margin-top: 6px;">• <strong>${d.term}:</strong> ${d.definition}</div>`).join('')}
          </div>
          <div style="margin-bottom: 20px; font-size: 13px; line-height: 1.6;">
            <strong>33.4 Responsabilidades do Empregador e Responsável Técnico (RT):</strong><br/>
            ${nr33Content.responsibilitiesRT.map((r: string) => `<div style="margin-top: 4px;">✓ ${r}</div>`).join('')}
          </div>
          <div style="margin-bottom: 20px; background: #fffbeb; border: 1px solid #fde68a; padding: 14px; border-radius: 6px; font-size: 13px;">
            <strong>Limites Atmosféricos Críticos de Liberação:</strong><br/>
            ${nr33Content.atmosphericLimits}
          </div>
          <div style="font-size: 12px; color: #64748b; margin-top: 30px; text-align: center; border-top: 1px solid #e2e8f0; padding-top: 14px;">
            Norma Regulamentadora Oficial homologada para a gestão preventiva na Usinas Itamarati S/A (UISA).
          </div>
        </div>
      `;
    } else if (targetDocKey === 'carta_rt') {
      contentHtml = `
        <div style="max-width: 850px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #007960; padding-bottom: 12px; margin-bottom: 20px;">
            <div style="color: #007960; font-size: 28px; font-weight: 900;"><span style="color: #F58220;">U</span>ISA</div>
            <div style="text-align: center; font-weight: 900; font-size: 14px; text-transform: uppercase;">Nomeação de Profissional Legalmente Habilitado</div>
            <div style="font-family: monospace; font-size: 12px; font-weight: bold; color: #475569;">ANEXO I – REGST. 1013</div>
          </div>
          <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px 14px; margin-bottom: 20px; font-size: 12px; display: flex; justify-content: space-between;">
            <div><strong>Empresa:</strong> Usinas Itamarati S/A (Nova Olímpia – MT) • CNPJ: 15.009.178/0001-70</div>
            <div><strong>Emissão:</strong> 08/06/2026</div>
          </div>
          <div style="font-size: 13px; line-height: 1.8; text-align: justify; margin-bottom: 24px;">
            A empresa <strong>Usinas Itamarati SA</strong>, inscrita no CNPJ sob nº <strong>15.009.178/0001-70</strong>, CNAE 19.31-4-00, ramo de atividade em Fabricação de Álcool, situado na Fazenda Guanabara, S/N, Zona Rural, Nova Olímpia – MT, vem indicar formalmente o profissional legalmente habilitado (Engenheiro de Segurança do Trabalho) responsável técnico pela <strong>NR-33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS</strong>.
          </div>
          <div style="border: 2px solid #007960; border-radius: 6px; padding: 16px; margin-bottom: 24px; background: #f0fdf4;">
            <div style="font-size: 11px; font-weight: bold; color: #007960; text-transform: uppercase;">Dados do Responsável Técnico Designado:</div>
            <div style="font-size: 16px; font-weight: 800; color: #0f172a; margin-top: 4px;">${technicalLetter.technicalResponsible}</div>
            <div style="font-size: 13px; color: #334155; margin-top: 2px;">Cargo / Registro: ${technicalLetter.technicalResponsibleRole}</div>
            <div style="font-size: 12px; color: #64748b; margin-top: 2px;">ART / RRT de Cargo e Função: ${technicalLetter.artNumber}</div>
          </div>
          <div style="font-size: 13px; margin-bottom: 20px;">
            <strong>Atribuições do Responsável Técnico (NR 33 item 33.3.2):</strong>
            <ul style="padding-left: 20px; margin-top: 8px; line-height: 1.6;">
              ${(technicalLetter.duties || []).map((r: string) => `<li>${r}</li>`).join('')}
            </ul>
          </div>
          <div style="margin-top: 40px; display: grid; grid-template-columns: 1fr 1fr; gap: 40px; text-align: center; font-size: 12px;">
            <div>
              <div style="border-top: 1px solid #475569; padding-top: 6px; font-weight: bold;">Usinas Itamarati S/A</div>
              <div style="color: #64748b;">Diretoria de Operações & RH</div>
            </div>
            <div>
              <div style="border-top: 1px solid #475569; padding-top: 6px; font-weight: bold;">${technicalLetter.technicalResponsible}</div>
              <div style="color: #64748b;">Responsável Técnico • CREA 148920/D</div>
            </div>
          </div>
        </div>
      `;
    } else if (targetDocKey === 'ficha_descaracterizacao') {
      contentHtml = `
        <div style="max-width: 850px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="text-align: right; font-size: 11px; font-weight: bold; color: #475569; margin-bottom: 6px;">SMS-F001-REV00 Ficha de Descaracterização de Espaço Confinado</div>
          <div style="border: 1px solid #94a3b8; display: grid; grid-template-columns: 180px 1fr; align-items: center; margin-bottom: 16px;">
            <div style="padding: 12px; border-right: 1px solid #94a3b8; text-align: center;">
              <img src="/assets/aistudio/UISA_8f51f7be.png" alt="UISA" style="height: 44px; width: auto; object-fit: contain; max-width: 140px; display: inline-block;"/>
            </div>
            <div style="padding: 12px; text-align: center; font-size: 18px; font-weight: 800;">Ficha de Descaracterização de Espaço Confinado</div>
          </div>
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #94a3b8; font-size: 12px; margin-bottom: 16px;">
            <tr>
              <td style="background: #F58220; font-weight: bold; padding: 8px; width: 15%; border: 1px solid #94a3b8;">Empresa:</td>
              <td style="padding: 8px; width: 35%; border: 1px solid #94a3b8;">Usinas Itamarati S/A - UISA</td>
              <td style="background: #F58220; font-weight: bold; padding: 8px; width: 10%; border: 1px solid #94a3b8;">Setor</td>
              <td style="padding: 8px; width: 25%; border: 1px solid #94a3b8;">Fábrica de Açúcar</td>
              <td style="background: #F58220; font-weight: bold; padding: 8px; width: 10%; border: 1px solid #94a3b8;">N° TAG:</td>
              <td style="padding: 8px; font-weight: 900; font-family: monospace; border: 1px solid #94a3b8;">TQ-01</td>
            </tr>
            <tr>
              <td style="background: #F58220; font-weight: bold; padding: 8px; border: 1px solid #94a3b8;">Local do Espaço Confinado:</td>
              <td colspan="2" style="padding: 8px; border: 1px solid #94a3b8;">Pátio Industrial / Área Operacional</td>
              <td style="background: #F58220; font-weight: bold; padding: 8px; border: 1px solid #94a3b8;">Solicitante:</td>
              <td colspan="2" style="padding: 8px; border: 1px solid #94a3b8;">José Jacildo (SST)</td>
            </tr>
          </table>
          <p style="font-size: 12px; margin-bottom: 10px;">Considera-se espaço confinado qualquer área ou ambiente que atenda simultaneamente aos seguintes requisitos:</p>
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #94a3b8; font-size: 12px; margin-bottom: 14px;">
            <tr style="background: #F58220; font-weight: bold;">
              <th style="padding: 8px; text-align: left; border: 1px solid #94a3b8;">Descrição</th>
              <th style="padding: 8px; text-align: center; width: 50px; border: 1px solid #94a3b8;">Sim</th>
              <th style="padding: 8px; text-align: center; width: 50px; border: 1px solid #94a3b8;">Não</th>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #94a3b8;">Foi projetado para ocupação humana contínua?</td>
              <td style="padding: 8px; text-align: center; border: 1px solid #94a3b8;"></td>
              <td style="padding: 8px; text-align: center; font-weight: bold; border: 1px solid #94a3b8;">X</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #94a3b8;">Possuir meios limitados de entrada e saída?</td>
              <td style="padding: 8px; text-align: center; border: 1px solid #94a3b8;"></td>
              <td style="padding: 8px; text-align: center; font-weight: bold; border: 1px solid #94a3b8;">X</td>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #94a3b8;">Existe ou possa existir atmosfera perigosa?</td>
              <td style="padding: 8px; text-align: center; border: 1px solid #94a3b8;"></td>
              <td style="padding: 8px; text-align: center; font-weight: bold; border: 1px solid #94a3b8;">X</td>
            </tr>
          </table>
          <div style="border: 1px solid #94a3b8; padding: 10px; font-size: 11px; margin-bottom: 12px; line-height: 1.5;">
            <strong>Comentário:</strong> Caso algum item acima seja ticado na opção NÃO esse espaço / equipamento poderá ser descaracterizado como espaço confinado mediante avaliação e autorização do responsável técnico ou SESMT, conforme NR 33 itens 33.2.2 e 33.3.2 (alínea A)
          </div>
          <div style="border: 1px solid #94a3b8; padding: 10px; font-size: 11px; margin-bottom: 14px; line-height: 1.5;">
            <strong>Comentário:</strong> Considera-se atmosfera perigosa aquela em que estejam presentes uma das seguintes condições: a) deficiência ou enriquecimento de oxigênio; b) presença de contaminantes com potencial de causar danos à saúde do trabalhador; ou c) seja caracterizada como uma atmosfera explosiva. Conforme NR 33 item 33.2.2.1
          </div>
          <table style="width: 100%; border-collapse: collapse; border: 1px solid #94a3b8; font-size: 12px; margin-bottom: 14px;">
            <tr style="background: #F58220; font-weight: bold;">
              <th style="padding: 8px; text-align: left; border: 1px solid #94a3b8;">Descrição</th>
              <th style="padding: 8px; text-align: center; width: 50px; border: 1px solid #94a3b8;">Sim</th>
              <th style="padding: 8px; text-align: center; width: 50px; border: 1px solid #94a3b8;">Não</th>
            </tr>
            <tr>
              <td style="padding: 8px; border: 1px solid #94a3b8;">É um espaço não destinados à ocupação humana, com meios limitados de entrada e saída, utilizados para armazenagem de material com potencial para engolfar ou afogar o trabalhador ?</td>
              <td style="padding: 8px; text-align: center; border: 1px solid #94a3b8;"></td>
              <td style="padding: 8px; text-align: center; font-weight: bold; border: 1px solid #94a3b8;">X</td>
            </tr>
          </table>
          <div style="border: 1px solid #94a3b8; padding: 10px; font-size: 11px; margin-bottom: 14px; line-height: 1.5;">
            <strong>Comentário:</strong> Mesmo que não há risco de atmosfera perigosa, porém existe o risco de engolfar ou afogar o trabalhador será caracterizado espaço confinado, conforme NR 33 item 33.2.2.2
          </div>
          <div style="border: 1px solid #94a3b8; margin-top: 16px;">
            <div style="background: #F58220; font-weight: bold; text-align: center; padding: 8px; font-size: 12px;">EQUIPE RESPONSÁVEL PELA DESCARACTERIZAÇÃO</div>
            <div style="padding: 12px; font-size: 11px; line-height: 1.6;">
              <div style="margin-bottom: 12px;">
                <strong>Responsável Técnico:</strong> Eu avaliei e preenchi todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.<br/>
                (nome legível) Carlos Eduardo Mendes (CREA 148920/D) &nbsp;&nbsp;&nbsp;&nbsp; (assinatura) Carlos Eduardo Mendes (Assinado digitalmente)
              </div>
              <div style="margin-bottom: 12px;">
                <strong>Técnico em segurança do trabalho:</strong> Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.<br/>
                (nome legível) José Jacildo (MTE 0048219-SP) &nbsp;&nbsp;&nbsp;&nbsp; (assinatura) José Jacildo (Assinado digitalmente)
              </div>
              <div>
                <strong>Gestor da área:</strong> Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.<br/>
                (nome legível) Marcos Aurelio Silveira &nbsp;&nbsp;&nbsp;&nbsp; (assinatura) Marcos Aurelio Silveira (Assinado digitalmente)
              </div>
            </div>
          </div>
          <div style="border: 1px solid #94a3b8; padding: 14px; font-size: 12px; margin-top: 16px;">
            <strong>Conclusão:</strong><br/>
            Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área, porém ressaltamos a obrigatoriedade da elaboração de um Procedimento Operacional Padrão (POP), APR (Análise Preliminar de Risco ou Permissão de Trabalho contemplando os riscos existentes e medidas de controle em possíveis intervenções.
          </div>
        </div>
      `;
    } else {
      contentHtml = `
        <div style="max-width: 850px; margin: 0 auto; background: white; padding: 40px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <div style="border-bottom: 3px solid #007960; padding-bottom: 12px; margin-bottom: 20px;">
            <div style="color: #007960; font-size: 26px; font-weight: 900;"><span style="color: #F58220;">U</span>ISA BIOENERGIA</div>
            <h1 style="font-size: 20px; font-weight: 800; color: #0f172a; margin-top: 6px;">${title}</h1>
          </div>
          <div style="font-size: 13px; line-height: 1.7;">
            <p><strong>Código:</strong> ${procedure.code} | <strong>Revisão Vigente:</strong> ${procedure.currentRevision}</p>
            <p><strong>Título:</strong> ${procedure.title}</p>
            <p><strong>Subtítulo:</strong> ${procedure.subtitle}</p>
          </div>
        </div>
      `;
    }

    const fullHtml = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>${title} - UISA</title>
        <style>
          body {
            background-color: #f1f5f9;
            margin: 0;
            padding: 24px;
            color: #0f172a;
          }
          @media print {
            body {
              background-color: white !important;
              padding: 0 !important;
            }
            .no-print {
              display: none !important;
            }
          }
        </style>
      </head>
      <body>
        <div class="no-print" style="max-width: 850px; margin: 0 auto 16px auto; display: flex; justify-content: space-between; align-items: center;">
          <div style="font-size: 13px; font-weight: bold; color: #007960;">Visualização em Nova Aba • UISA Governança NR-33</div>
          <button onclick="window.print()" style="background: #007960; color: white; border: none; padding: 8px 16px; border-radius: 6px; font-weight: bold; cursor: pointer;">
            🖨️ Imprimir / Salvar PDF
          </button>
        </div>
        ${contentHtml}
      </body>
      </html>
    `;

    const blob = new Blob([fullHtml], { type: 'text/html' });
    const blobUrl = URL.createObjectURL(blob);
    window.open(blobUrl, '_blank');
  };

  // Close viewer on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && viewingPdf) {
        handleClosePdfViewer();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewingPdf]);

  // Sync attachments with IndexedDB
  useEffect(() => {
    let isMounted = true;
    getAllAttachmentsFromStorage().then(files => {
      if (isMounted && files && Object.keys(files).length > 0) {
        setAttachedFiles(prev => ({ ...DEFAULT_OFFICIAL_ATTACHMENTS, ...prev, ...files }));
      }
    });

    const handleExternalChange = () => {
      getAllAttachmentsFromStorage().then(files => {
        if (isMounted && files) setAttachedFiles(prev => ({ ...DEFAULT_OFFICIAL_ATTACHMENTS, ...prev, ...files }));
      });
    };

    window.addEventListener('nr33_attachments_changed', handleExternalChange);

    const handleTRUpdate = () => {
      if (isMounted) {
        setCurrentTR(getCurrentTechnicalResponsible());
        setTechnicalLetter(getStoredTechnicalLetter());
      }
    };
    window.addEventListener('nr33_technical_responsible_updated', handleTRUpdate);

    return () => {
      isMounted = false;
      window.removeEventListener('nr33_attachments_changed', handleExternalChange);
      window.removeEventListener('nr33_technical_responsible_updated', handleTRUpdate);
    };
  }, []);

  // Upload handler
  const handleUploadFiles = (tabKey: string, fileList: FileList) => {
    const files = Array.from(fileList);
    let processedCount = 0;
    const newItems: AttachedFileItem[] = [];

    files.forEach((file, index) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const dataUrl = e.target?.result as string;
        const sizeInKb = (file.size / 1024).toFixed(1);
        const sizeStr = file.size > 1024 * 1024 
          ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` 
          : `${sizeInKb} KB`;

        const lower = file.name.toLowerCase();
        let fileType: 'pdf' | 'word' | 'excel' | 'other' = 'pdf';
        if (lower.endsWith('.doc') || lower.endsWith('.docx')) fileType = 'word';
        else if (lower.endsWith('.xls') || lower.endsWith('.xlsx') || lower.endsWith('.csv')) fileType = 'excel';

        newItems.push({
          id: `gov-file-${tabKey}-${Date.now()}-${index}`,
          fileName: file.name,
          fileSize: sizeStr,
          uploadedAt: `${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`,
          dataUrl,
          fileType,
        });

        processedCount++;
        if (processedCount === files.length) {
          setAttachedFiles(prev => {
            const currentList = prev[tabKey] || DEFAULT_OFFICIAL_ATTACHMENTS[tabKey] || [];
            const updatedList = [...currentList, ...newItems];
            const updated = { ...prev, [tabKey]: updatedList };
            saveDocAttachmentsToStorage(tabKey, updatedList).catch(console.error);
            return updated;
          });
          showToast(`${files.length} arquivo(s) anexado(s) com sucesso no banco permanente!`);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveFile = (tabKey: string, fileId: string, fileName: string) => {
    setAttachedFiles(prev => {
      const currentList = prev[tabKey] || DEFAULT_OFFICIAL_ATTACHMENTS[tabKey] || [];
      const updatedList = currentList.filter(f => f.id !== fileId);
      const updated = { ...prev, [tabKey]: updatedList };
      saveDocAttachmentsToStorage(tabKey, updatedList).catch(console.error);
      return updated;
    });
    showToast(`Arquivo "${fileName}" removido.`);
  };

  const handleDownloadFile = (file: AttachedFileItem) => {
    if (file.dataUrl) {
      const link = document.createElement('a');
      link.href = file.dataUrl;
      link.download = file.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      // Trigger browser print to PDF for official seed documents
      handlePrintDocument();
    }
  };

  const handlePrintDocument = () => {
    window.print();
  };

  // Operational units list for Análise de Risco
  const OPERATIONAL_UNITS_DATA: {
    key: AreaKey | 'All';
    name: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { key: 'All', name: 'Todas as Áreas', subtitle: 'Visão Geral UISA', icon: Layers },
    { key: 'Adm', name: 'Adm', subtitle: 'Administrativo', icon: Building2 },
    { key: 'Industria', name: 'Indústria', subtitle: 'Açúcar & Etanol', icon: Factory },
    { key: 'Agricola', name: 'Agrícola', subtitle: 'Vinhaça & Pivôs', icon: Tractor },
    { key: 'GMA', name: 'GMA', subtitle: 'Manut. Automotiva', icon: Wrench },
    { key: 'Posto de combustível', name: 'Posto Combustível', subtitle: 'Tanques & Sumps', icon: Fuel },
    { key: 'Unidade de empacotamento', name: 'Empacotamento', subtitle: 'Silos & Big Bags', icon: Package },
  ];

  // Sector list for Análise de Risco when a specific area is chosen
  const currentAreaRisksObj = selectedAreaKey !== 'All' ? areaRisks[selectedAreaKey] : null;

  // Render Full A4 Document Layout (Used in both main page and instant modal viewer)
  const renderFormattedDocument = (docKey: GovTabKey) => {
    switch (docKey) {
      case 'procedimento':
        return (
          <div className="space-y-6 text-slate-800 text-sm leading-relaxed">
            {/* Header Table SST.NP-027 */}
            <div className="border border-slate-300 rounded-xl overflow-hidden shadow-2xs">
              <div className="grid grid-cols-1 md:grid-cols-4 bg-slate-100 border-b border-slate-300 p-3 items-center">
                <div className="font-black text-xl text-emerald-900 flex items-center gap-1.5">
                  <span className="text-[#F58220]">U</span>ISA
                </div>
                <div className="md:col-span-2 text-center font-black text-sm uppercase text-slate-800">
                  NORMA DE PROCEDIMENTO OPERACIONAL
                </div>
                <div className="text-right text-[11px] font-mono font-bold text-slate-700">
                  <div>Doc: SST.NP-027</div>
                  <div>Revisão: 01 | Pág. 1/16</div>
                </div>
              </div>
              <div className="p-4 bg-white text-center font-black text-base text-slate-900">
                Procedimento para Trabalho e Operações em Espaços Confinados
              </div>
              <div className="grid grid-cols-2 bg-slate-50 border-t border-slate-200 p-2 text-xs font-semibold text-slate-600">
                <div>Unidade: Usinas Itamarati S/A — Nova Olímpia MT</div>
                <div className="text-right">Vigência: 2026/2027 • Responsável: SESMT</div>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-black text-slate-900 text-base mb-1">1. OBJETIVO GERAL</h4>
                <p className="text-slate-700">
                  Este procedimento visa estabelecer as regras e os requisitos para identificar, monitorar e mitigar os perigos e riscos provenientes dos serviços desempenhados em espaços confinados, bem como instruir os funcionários próprios e prestadores de serviço quanto ao cumprimento deste procedimento, visando garantir a segurança e a saúde dos trabalhadores que interagem direta e indiretamente com esses espaços no site da UISA.
                </p>
              </div>

              <div>
                <h4 className="font-black text-slate-900 text-base mb-2">2. REQUISITOS GERAIS DE ACESSO E AUTORIZAÇÃO (PET)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <strong className="text-slate-900 block mb-1">Emissão da PET:</strong>
                    <p className="text-slate-600">Obrigatória antes de qualquer acesso, emitida em 3 vias, assinada presencialmente pelo Supervisor de Entrada e Vigia.</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <strong className="text-slate-900 block mb-1">Bloqueio & Etiquetagem (LOTO):</strong>
                    <p className="text-slate-600">Desenergização e travamento físico com cadeado vermelho de todas as fontes de energia motriz, vapor e caldo.</p>
                  </div>
                  <div className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                    <strong className="text-slate-900 block mb-1">Monitoramento Atmosférico:</strong>
                    <p className="text-slate-600">Medição contínua com detector multigás calibrado (O2, LIE, CO, H2S) no topo, meio e fundo do espaço.</p>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs">
                <strong className="text-amber-900 font-bold block mb-1">Regra de Ouro Inegociável UISA (Disposição Normativa):</strong>
                <p className="text-amber-950 font-medium">
                  Todo e qualquer trabalho a ser realizado no interior de espaços confinados deverá ser feito obrigatoriamente por no mínimo 02 pessoas, sendo 01 autorizado ao acesso e o outro vigia, sendo terminantemente proibida a realização de trabalhos de forma individual ou isolada. O Vigia NUNCA deve abandonar a boca de visita (BV).
                </p>
              </div>

              {/* Approval signatures block */}
              <div className="pt-6 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-4 text-center text-xs">
                <div className="p-3 border-t border-slate-400">
                  <strong className="block text-slate-900">Carlos Eduardo Mendes</strong>
                  <span className="text-slate-500">Eng. Seg. do Trabalho • CREA 148920/D</span>
                </div>
                <div className="p-3 border-t border-slate-400">
                  <strong className="block text-slate-900">José Jacildo</strong>
                  <span className="text-slate-500">Técnico em Seg. Trabalho • MTE 0048219-SP</span>
                </div>
                <div className="p-3 border-t border-slate-400">
                  <strong className="block text-slate-900">Rodrigo Ribeiro Gonçalves</strong>
                  <span className="text-slate-500">Diretor de Gente, Inovação e Adm</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 'programa':
        return (
          <div className="space-y-6 text-slate-800 text-sm leading-relaxed">
            <div className="text-center pb-5 border-b border-slate-200">
              <span className="text-xs font-mono font-bold text-[#007960] uppercase tracking-wider block">
                {program.code} — {program.currentRevision}
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-1 uppercase">
                {program.title}
              </h1>
              <p className="text-xs text-slate-500 mt-1">{program.subtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div>
                <span className="text-slate-500 block">Responsável Técnico (SST):</span>
                <strong className="text-slate-900">{program.technicalResponsible}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Coordenador do Programa:</span>
                <strong className="text-slate-900">{program.coordinator}</strong>
              </div>
              <div>
                <span className="text-slate-500 block">Vigência:</span>
                <strong className="text-emerald-800">{program.currentRevision} (Atualizado em {program.lastUpdated})</strong>
              </div>
            </div>

            <div>
              <h4 className="font-black text-slate-900 text-base mb-2">Pilares Estratégicos do PEC UISA (Item 33.3.2)</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(program.pillars || []).map((p, idx: number) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-white shadow-2xs">
                    <span className="font-black text-[#007960] text-xs block mb-1">Pilar {idx + 1}: {p.title}</span>
                    <p className="text-xs text-slate-600 leading-normal">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'carta_rt':
        return (
          <div className="space-y-6 text-slate-800 text-sm leading-relaxed">
            
            {/* Action Bar for Carta RT: Assinar Digitalmente, Imprimir em PDF, Subir PDF Escaneado */}
            <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 no-print">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 animate-pulse"></span>
                <span className="text-xs font-bold text-emerald-950">
                  Carta de Nomeação do RT (NR 33) · Mandato Ativo Vigente
                </span>
                {currentTR.scannedPdf && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-200 text-emerald-900 border border-emerald-300">
                    ✓ PDF Escaneado Anexado
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Botão Assinar Digital RT */}
                <button
                  type="button"
                  onClick={() => setCartaRtSigningRole('rt')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
                  title="Assinar digitalmente como Responsável Técnico"
                >
                  <PenTool className="w-3.5 h-3.5 text-amber-300" />
                  <span>Assinar RT</span>
                </button>

                {/* Botão Assinar Digital Representante Legal */}
                <button
                  type="button"
                  onClick={() => setCartaRtSigningRole('legal')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
                  title="Assinar digitalmente como Representante Legal"
                >
                  <PenTool className="w-3.5 h-3.5 text-amber-300" />
                  <span>Assinar Rep. Legal</span>
                </button>

                {/* Botão Imprimir em PDF */}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-600 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-bold cursor-pointer transition-all"
                >
                  <Printer className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Imprimir em PDF</span>
                </button>

                {/* Subir PDF Escaneado */}
                <label 
                  title="Subir arquivo PDF escaneado com assinaturas físicas da Carta RT"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F58220] hover:bg-[#e07519] text-white text-xs font-black shadow-xs cursor-pointer transition-all"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Subir PDF Escaneado</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const updated = await uploadScannedPdfToCurrent(file);
                          setCurrentTR(updated);
                          showToast(`✓ PDF escaneado "${file.name}" anexado com sucesso à Carta RT!`);
                        } catch (err) {
                          alert('Falha ao processar arquivo PDF.');
                        }
                      }
                      e.target.value = '';
                    }}
                  />
                </label>

                {/* Se existir PDF escaneado, botão de visualizar */}
                {currentTR.scannedPdf && (
                  <button
                    type="button"
                    onClick={() => {
                      if (currentTR.scannedPdf?.dataUrl) {
                        const blobUrl = createBlobUrl(currentTR.scannedPdf.dataUrl, 'application/pdf');
                        setViewingPdf({
                          file: {
                            id: `scanned-${currentTR.id}`,
                            fileName: currentTR.scannedPdf.fileName,
                            fileSize: currentTR.scannedPdf.fileSize,
                            uploadedAt: currentTR.scannedPdf.uploadDate,
                            dataUrl: currentTR.scannedPdf.dataUrl,
                            fileType: 'pdf'
                          },
                          blobUrl,
                          docKey: 'carta_rt'
                        });
                        setPdfModalMode('embedded');
                      }
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Ver PDF Escaneado</span>
                  </button>
                )}
              </div>
            </div>

            {/* Documento Carta RT Oficial */}
            <div className="border border-slate-300 rounded-xl overflow-hidden shadow-2xs bg-white">
              <div className="grid grid-cols-1 md:grid-cols-3 bg-white border-b border-slate-300 p-4 items-center">
                <div className="font-black text-2xl text-emerald-900">
                  <span className="text-[#F58220]">U</span>ISA
                </div>
                <div className="text-center font-black text-sm uppercase text-slate-900 tracking-tight">
                  NOMEAÇÃO DE PROFISSIONAL LEGALMENTE HABILITADO
                </div>
                <div className="text-right text-xs font-mono font-bold text-slate-600">
                  ANEXO I – REGST. 1013
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 bg-slate-50 border-b border-slate-300 p-3 text-xs font-medium">
                <div><strong>Unidade:</strong> Usinas Itamarati S/A (Nova Olímpia – MT)</div>
                <div className="sm:text-right">
                  <strong>Período de Responsabilidade:</strong> {currentTR.startDate} a {currentTR.endDate || 'Vigente'}
                </div>
              </div>

              <div className="p-5 sm:p-6 bg-white space-y-4">
                <p className="text-justify leading-relaxed">
                  A empresa <strong>Usinas Itamarati SA</strong>, inscrita no CNPJ sob nº <strong>15.009.178/0001-70</strong>, CNAE 19.31-4-00, ramo de atividade em Fabricação de Álcool, situado na Fazenda Guanabara, S/N, Zona Rural, Nova Olímpia – MT, vem formalizar a designação do profissional legalmente habilitado como <strong>Responsável Técnico</strong> pelo cumprimento integral da <strong>NR-33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS</strong> (Portaria MTP nº 1.690/2022, subitem 33.3.1, alínea &ldquo;a&rdquo;), conforme dados a seguir:
                </p>

                {/* Table matching Official PDF + Dynamic from currentTR */}
                <div className="overflow-x-auto border border-slate-300 rounded-lg">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="bg-slate-100 border-b border-slate-300 font-black text-slate-900">
                        <th className="p-2.5 border-r border-slate-300">Papel / Atribuição</th>
                        <th className="p-2.5 border-r border-slate-300">Matrícula</th>
                        <th className="p-2.5 border-r border-slate-300">CPF</th>
                        <th className="p-2.5 border-r border-slate-300">Nome Completo</th>
                        <th className="p-2.5 border-r border-slate-300">Cargo</th>
                        <th className="p-2.5">Registro Profissional</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 font-medium">
                      <tr className="bg-emerald-50/40">
                        <td className="p-2.5 border-r border-slate-300 font-bold text-emerald-950">Responsável Técnico (SST)</td>
                        <td className="p-2.5 border-r border-slate-300 font-mono font-bold">{currentTR.technicalResponsible.matricula || '-'}</td>
                        <td className="p-2.5 border-r border-slate-300 font-mono">{currentTR.technicalResponsible.cpf || '-'}</td>
                        <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900">{currentTR.technicalResponsible.nome}</td>
                        <td className="p-2.5 border-r border-slate-300">{currentTR.technicalResponsible.cargo}</td>
                        <td className="p-2.5 font-mono font-bold text-emerald-800">{currentTR.technicalResponsible.registroProfissional}</td>
                      </tr>
                      <tr className="bg-slate-50/50">
                        <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900">Representante Legal da Empresa</td>
                        <td className="p-2.5 border-r border-slate-300 font-mono font-bold">{currentTR.legalRepresentative.matricula || '-'}</td>
                        <td className="p-2.5 border-r border-slate-300 font-mono">{currentTR.legalRepresentative.cpf || '-'}</td>
                        <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900">{currentTR.legalRepresentative.nome}</td>
                        <td className="p-2.5 border-r border-slate-300">{currentTR.legalRepresentative.cargo}</td>
                        <td className="p-2.5 font-mono font-bold text-slate-800">{currentTR.legalRepresentative.registroProfissional}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                  <strong>Anotação de Responsabilidade Técnica (ART):</strong> {currentTR.artNumber || 'ART CREA nº 2802026048192'}<br />
                  <strong>Período de Responsabilidade Técnica:</strong> {currentTR.startDate} a {currentTR.endDate || 'Vigente até nova deliberação'} ({currentTR.status})
                </div>

                {/* Approvals section matching PDF with live Digital Signatures */}
                <div className="pt-6 border-t border-slate-300 text-center space-y-6">
                  <div className="font-bold text-xs uppercase text-slate-500">
                    Aprovações Formais e Assinaturas (Portaria MTP 1.690 / NR 33)
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-center pt-2">
                    {/* Responsável Técnico */}
                    <div className="space-y-2 border-t border-slate-400 pt-3">
                      {currentTR.technicalResponsible.signatureUrl ? (
                        <div className="space-y-1">
                          <img
                            src={currentTR.technicalResponsible.signatureUrl}
                            alt="Assinatura RT"
                            className="h-16 mx-auto object-contain"
                          />
                          <span className="text-[10px] text-emerald-700 font-bold block">
                            ✓ Assinado digitalmente em {currentTR.technicalResponsible.signatureDate || new Date().toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      ) : (
                        <div className="h-16 flex flex-col items-center justify-center text-xs text-slate-400">
                          <span className="italic">Assinatura do Responsável Técnico</span>
                          <button
                            type="button"
                            onClick={() => setCartaRtSigningRole('rt')}
                            className="mt-1 text-[11px] text-emerald-700 font-bold underline no-print cursor-pointer"
                          >
                            Coletar Assinatura Digital
                          </button>
                        </div>
                      )}
                      <strong className="block text-slate-900 text-xs">{currentTR.technicalResponsible.nome}</strong>
                      <span className="text-[11px] text-slate-600 block">{currentTR.technicalResponsible.cargo}</span>
                      <span className="text-[10px] font-mono text-emerald-800 block">{currentTR.technicalResponsible.registroProfissional}</span>
                    </div>

                    {/* Representante Legal */}
                    <div className="space-y-2 border-t border-slate-400 pt-3">
                      {currentTR.legalRepresentative.signatureUrl ? (
                        <div className="space-y-1">
                          <img
                            src={currentTR.legalRepresentative.signatureUrl}
                            alt="Assinatura Rep. Legal"
                            className="h-16 mx-auto object-contain"
                          />
                          <span className="text-[10px] text-emerald-700 font-bold block">
                            ✓ Assinado digitalmente em {currentTR.legalRepresentative.signatureDate || new Date().toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      ) : (
                        <div className="h-16 flex flex-col items-center justify-center text-xs text-slate-400">
                          <span className="italic">Assinatura do Representante Legal</span>
                          <button
                            type="button"
                            onClick={() => setCartaRtSigningRole('legal')}
                            className="mt-1 text-[11px] text-slate-700 font-bold underline no-print cursor-pointer"
                          >
                            Coletar Assinatura Digital
                          </button>
                        </div>
                      )}
                      <strong className="block text-slate-900 text-xs">{currentTR.legalRepresentative.nome}</strong>
                      <span className="text-[11px] text-slate-600 block">{currentTR.legalRepresentative.cargo}</span>
                      <span className="text-[10px] font-mono text-slate-700 block">{currentTR.legalRepresentative.registroProfissional}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        );

      case 'ficha_descaracterizacao':
        return (
          <div className="space-y-6 text-slate-800 text-sm leading-relaxed">
            <div className="border border-slate-300 rounded-xl overflow-hidden shadow-2xs">
              <div className="text-right text-[11px] font-bold text-slate-600 p-2 bg-slate-50 border-b border-slate-200">
                SMS-F001-REV00 Ficha de Descaracterização de Espaço Confinado
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 bg-white border-b border-slate-300 p-3 items-center">
                <div className="flex items-center justify-center p-1">
                  <img 
                    src="/assets/aistudio/UISA_8f51f7be.png" 
                    alt="UISA - Bioenergia + Açúcar" 
                    className="h-10 sm:h-12 w-auto object-contain max-w-[150px]" 
                  />
                </div>
                <div className="md:col-span-3 text-center font-black text-base uppercase text-slate-800 tracking-wide">
                  Ficha de Descaracterização de Espaço Confinado
                </div>
              </div>

              {/* Orange Identification Table matching PDF SMS-F001-REV00 */}
              <div className="border border-slate-400 m-3 text-xs overflow-hidden">
                <div className="grid grid-cols-1 sm:grid-cols-6 border-b border-slate-300">
                  <div className="p-2.5 font-bold bg-[#F58220] text-slate-950 sm:col-span-1">Empresa:</div>
                  <div className="p-2.5 font-semibold bg-white sm:col-span-2 border-r border-slate-300">Usinas Itamarati S/A - UISA</div>
                  <div className="p-2.5 font-bold bg-[#F58220] text-slate-950 sm:col-span-1">Setor:</div>
                  <div className="p-2.5 font-semibold bg-white sm:col-span-1 border-r border-slate-300">Fábrica de Açúcar</div>
                  <div className="p-2.5 font-bold bg-[#F58220] text-slate-950 sm:col-span-1">N° TAG: <span className="font-mono font-black">TQ-01</span></div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-6">
                  <div className="p-2.5 font-bold bg-[#F58220] text-slate-950 sm:col-span-1">Local do Espaço Confinado:</div>
                  <div className="p-2.5 font-semibold bg-white sm:col-span-2 border-r border-slate-300">Pátio Industrial / Área Operacional</div>
                  <div className="p-2.5 font-bold bg-[#F58220] text-slate-950 sm:col-span-1">Solicitante:</div>
                  <div className="p-2.5 font-semibold bg-white sm:col-span-2">José Jacildo (SST)</div>
                </div>
              </div>

              <div className="p-4 sm:p-5 bg-white space-y-4">
                <p className="text-xs text-slate-800 font-medium">
                  Considera-se espaço confinado qualquer área ou ambiente que atenda simultaneamente aos seguintes requisitos:
                </p>

                {/* Table 1: Cumulative Requirements */}
                <div className="border border-slate-400 overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F58220] font-black text-slate-950 border-b border-slate-400">
                        <th className="p-2.5 border-r border-slate-400">Descrição</th>
                        <th className="p-2.5 text-center w-16 border-r border-slate-400">Sim</th>
                        <th className="p-2.5 text-center w-16">Não</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300 font-medium bg-white">
                      <tr>
                        <td className="p-2.5 border-r border-slate-300">Foi projetado para ocupação humana contínua?</td>
                        <td className="p-2.5 text-center border-r border-slate-300"></td>
                        <td className="p-2.5 text-center font-black text-slate-900 bg-amber-50/50">X</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 border-r border-slate-300">Possuir meios limitados de entrada e saída?</td>
                        <td className="p-2.5 text-center border-r border-slate-300"></td>
                        <td className="p-2.5 text-center font-black text-slate-900 bg-amber-50/50">X</td>
                      </tr>
                      <tr>
                        <td className="p-2.5 border-r border-slate-300">Existe ou possa existir atmosfera perigosa?</td>
                        <td className="p-2.5 text-center border-r border-slate-300"></td>
                        <td className="p-2.5 text-center font-black text-slate-900 bg-amber-50/50">X</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Comment Box 1 */}
                <div className="border border-slate-400 p-3 rounded text-[11px] bg-slate-50 leading-relaxed text-slate-800">
                  <strong className="font-bold text-slate-950">Comentário:</strong> Caso algum item acima seja ticado na opção NÃO esse espaço / equipamento poderá ser descaracterizado como espaço confinado mediante avaliação e autorização do responsável técnico ou SESMT, conforme NR 33 itens 33.2.2 e 33.3.2 (alínea A)
                </div>

                {/* Comment Box 2 */}
                <div className="border border-slate-400 p-3 rounded text-[11px] bg-slate-50 leading-relaxed text-slate-800">
                  <strong className="font-bold text-slate-950">Comentário:</strong> Considera-se atmosfera perigosa aquela em que estejam presentes uma das seguintes condições: a) deficiência ou enriquecimento de oxigênio; b) presença de contaminantes com potencial de causar danos à saúde do trabalhador; ou c) seja caracterizada como uma atmosfera explosiva. Conforme NR 33 item 33.2.2.1
                </div>

                {/* Table 2: Engulfment / Afogamento */}
                <div className="border border-slate-400 overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F58220] font-black text-slate-950 border-b border-slate-400">
                        <th className="p-2.5 border-r border-slate-400">Descrição</th>
                        <th className="p-2.5 text-center w-16 border-r border-slate-400">Sim</th>
                        <th className="p-2.5 text-center w-16">Não</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-300 font-medium bg-white">
                      <tr>
                        <td className="p-2.5 border-r border-slate-300">É um espaço não destinados à ocupação humana, com meios limitados de entrada e saída, utilizados para armazenagem de material com potencial para engolfar ou afogar o trabalhador ?</td>
                        <td className="p-2.5 text-center border-r border-slate-300"></td>
                        <td className="p-2.5 text-center font-black text-slate-900 bg-amber-50/50">X</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Comment Box 3 */}
                <div className="border border-slate-400 p-3 rounded text-[11px] bg-slate-50 leading-relaxed text-slate-800">
                  <strong className="font-bold text-slate-950">Comentário:</strong> Mesmo que não há risco de atmosfera perigosa, porém existe o risco de engolfar ou afogar o trabalhador será caracterizado espaço confinado, conforme NR 33 item 33.2.2.2
                </div>

                {/* Team Signatures Box */}
                <div className="border border-slate-400 overflow-hidden text-xs">
                  <div className="bg-[#F58220] font-black text-slate-950 text-center p-2 uppercase">
                    EQUIPE RESPONSÁVEL PELA DESCARACTERIZAÇÃO
                  </div>
                  <div className="p-4 space-y-3 bg-white text-[11px] leading-relaxed">
                    <div className="pb-3 border-b border-slate-200">
                      <strong className="text-slate-950 block mb-1">Responsável Técnico:</strong>
                      <p className="text-slate-700 mb-2">Eu avaliei e preenchi todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.</p>
                      <div className="flex flex-wrap gap-6 text-slate-900">
                        <div><span className="text-slate-500">(nome legível):</span> <strong>Carlos Eduardo Mendes (CREA 148920/D)</strong></div>
                        <div><span className="text-slate-500">(assinatura):</span> <span className="font-serif italic text-emerald-800 underline">Carlos Eduardo Mendes</span> [Assinado digitalmente]</div>
                      </div>
                    </div>

                    <div className="pb-3 border-b border-slate-200">
                      <strong className="text-slate-950 block mb-1">Técnico em segurança do trabalho:</strong>
                      <p className="text-slate-700 mb-2">Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.</p>
                      <div className="flex flex-wrap gap-6 text-slate-900">
                        <div><span className="text-slate-500">(nome legível):</span> <strong>José Jacildo (MTE 0048219-SP)</strong></div>
                        <div><span className="text-slate-500">(assinatura):</span> <span className="font-serif italic text-emerald-800 underline">José Jacildo</span> [Assinado digitalmente]</div>
                      </div>
                    </div>

                    <div>
                      <strong className="text-slate-950 block mb-1">Gestor da área:</strong>
                      <p className="text-slate-700 mb-2">Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.</p>
                      <div className="flex flex-wrap gap-6 text-slate-900">
                        <div><span className="text-slate-500">(nome legível):</span> <strong>Marcos Aurelio Silveira (Gerente Operacional)</strong></div>
                        <div><span className="text-slate-500">(assinatura):</span> <span className="font-serif italic text-emerald-800 underline">Marcos Aurelio Silveira</span> [Assinado digitalmente]</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Conclusion Box */}
                <div className="border border-slate-400 p-4 rounded text-xs bg-slate-50 leading-relaxed text-slate-900">
                  <strong className="font-black text-slate-950 block mb-1">Conclusão:</strong>
                  Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área, porém ressaltamos a obrigatoriedade da elaboração de um Procedimento Operacional Padrão (POP), APR (Análise Preliminar de Risco ou Permissão de Trabalho contemplando os riscos existentes e medidas de controle em possíveis intervenções.
                </div>
              </div>
            </div>
          </div>
        );

      case 'nr33_norma':
        return (
          <div className="space-y-6 text-slate-800 text-sm leading-relaxed">
            <div className="text-center pb-5 border-b border-slate-200">
              <span className="text-xs font-bold text-red-600 uppercase tracking-wider block">
                Entra em vigor no dia 03 de outubro de 2022
              </span>
              <span className="text-xs text-slate-500 font-medium block">
                (Portaria MTP n.º 1.690, de 15 de junho de 2022 — D.O.U. 24/06/2022)
              </span>
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 mt-2 uppercase tracking-tight">
                NR 33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS
              </h1>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-black text-slate-900 text-base mb-1">33.1 Objetivo</h3>
                <p className="text-slate-700">{nr33Content.objective}</p>
              </div>

              <div>
                <h3 className="font-black text-slate-900 text-base mb-1">33.2 Definição</h3>
                <p className="text-slate-700">{nr33Content.definition}</p>
              </div>

              <div>
                <h3 className="font-black text-slate-900 text-base mb-2">33.3.1 Responsabilidades da Organização</h3>
                <ul className="grid sm:grid-cols-2 gap-2 text-xs">
                  {nr33Content.responsibilitiesOrg.map((item: string, idx: number) => (
                    <li key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-start gap-2">
                      <span className="text-[#F58220] font-bold">•</span>
                      <span className="text-slate-700">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                <strong className="text-emerald-950 font-bold block mb-1">Limites Críticos de Atmosfera (Item 33.3.2):</strong>
                <p className="text-emerald-900 font-medium">{nr33Content.atmosphericLimits}</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden transition-all">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-[#004d3c] text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-xs font-semibold border border-emerald-400/50 animate-in fade-in slide-in-from-top-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar matching UISA Corporate Identity */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-emerald-950 via-[#004d3c] to-[#007960] text-white flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-inner">
            <Shield className="w-5 h-5 text-amber-300" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 bg-amber-400/20 px-2 py-0.5 rounded border border-amber-300/30">
                Governança Documental NR-33
              </span>
              <span className="text-xs text-emerald-200 font-medium">UISA Segurança do Trabalho</span>
            </div>
            <h2 className="text-base sm:text-lg font-black tracking-tight text-white mt-0.5">
              Documentos e Histórico de Revisão Oficial
            </h2>
            <p className="text-xs text-emerald-100/80 mt-0.5 hidden sm:block">
              Acesso rápido aos procedimentos, programa PEC, análises de risco, carta do RT e fichas, com visualização em PDF, edição e exportação em Word.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
          {onOpenRevisionHistory && (
            <button
              type="button"
              onClick={() => onOpenRevisionHistory(activeTab === 'nr33_norma' ? 'procedimento' : activeTab)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-100 font-bold text-xs transition-colors border border-emerald-400/30 cursor-pointer"
            >
              <History className="w-3.5 h-3.5 text-amber-300" />
              <span>Ver Histórico Completo</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-colors border border-white/20 cursor-pointer"
          >
            <span>{isExpanded ? 'Recolher' : 'Expandir'}</span>
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 sm:p-6 space-y-5">
          {/* ========================================================================= */}
          {/* THE 6 PILL TABS EXACTLY MATCHING USER'S IMAGE (image_a8dfa811.png) */}
          {/* ========================================================================= */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-1">
            {GOV_TABS.map((tab) => {
              const isSelected = activeTab === tab.key;
              const Icon = tab.icon;
              const tabFiles = attachedFiles[tab.key] || DEFAULT_OFFICIAL_ATTACHMENTS[tab.key] || [];
              const fileCount = tabFiles.length;
              
              // Attachment label matching image (e.g. "PDF")
              const attachmentLabel = fileCount > 1 ? `${fileCount} PDFs` : 'PDF';

              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.key);
                    setIsEditing(false);
                  }}
                  className={`flex items-center gap-2.5 px-3.5 sm:px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-extrabold transition-all duration-200 cursor-pointer shadow-xs select-none ${
                    isSelected
                      ? 'bg-[#007960] text-white shadow-md border-b-[3px] border-[#F58220] ring-1 ring-emerald-600/30'
                      : 'bg-[#f0f4f8] text-slate-800 hover:bg-[#e4ebf2] hover:text-slate-950 border border-slate-200/70 shadow-2xs'
                  }`}
                  title={tab.fullTitle}
                >
                  <Icon className={`w-4 h-4 sm:w-4.5 sm:h-4.5 shrink-0 ${isSelected ? 'text-[#F58220]' : 'text-slate-500'}`} />
                  <span className="whitespace-nowrap font-extrabold tracking-tight">{tab.title}</span>

                  {/* Revision / Specification Badge */}
                  <span className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded font-mono font-bold shrink-0 ${
                    isSelected 
                      ? 'bg-white/20 text-white' 
                      : tab.badgeColor === 'amber'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                      : 'bg-slate-200 text-slate-700'
                  }`}>
                    {tab.badge}
                  </span>

                  {/* Red Attachment Pill Badge with Paperclip and PDF text (Directly opens PDF viewer) */}
                  <span
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveTab(tab.key);
                      const targetPdf = tabFiles.find(f => f.fileType === 'pdf') || tabFiles[0];
                      handleOpenPdfViewer(targetPdf, tab.key);
                    }}
                    className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full font-black bg-[#e62e43] text-white flex items-center gap-1 shrink-0 shadow-2xs hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    title="Clique para visualizar o PDF deste documento sem baixar"
                  >
                    <Paperclip className="w-2.5 h-2.5 shrink-0 stroke-[2.5]" />
                    <span>{attachmentLabel}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* ========================================================================= */}
          {/* ACTION TOOLBAR: CURRENT DOCUMENT DETAILS + ACTIONS */}
          {/* ========================================================================= */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/80 p-4 rounded-xl border border-slate-200">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-mono text-xs font-black px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 border border-emerald-300">
                  {activeTab === 'procedimento' && procedure.code}
                  {activeTab === 'programa' && program.code}
                  {activeTab === 'carta_rt' && technicalLetter.code}
                  {activeTab === 'ficha_descaracterizacao' && decharDoc.code}
                  {activeTab === 'nr33_norma' && 'MTP 1.690/2022'}
                </span>
                <span className="text-[10px] font-black uppercase text-[#F58220] tracking-wider">
                  Documento Vigente
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-black text-slate-900">
                {GOV_TABS.find(t => t.key === activeTab)?.fullTitle}
              </h3>
            </div>

            <div className="flex items-center gap-2 flex-wrap shrink-0">
              {/* Button: View PDF (Visualizar sem baixar) ALWAYS AVAILABLE */}
              <button
                type="button"
                onClick={() => handleOpenPdfViewer(pdfFilesForActiveTab[0])}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition-all shadow-sm cursor-pointer border border-emerald-800"
                title="Visualizar documento PDF diretamente sem baixar o arquivo"
              >
                <Eye className="w-3.5 h-3.5 text-amber-300" />
                <span>Visualizar Documento (PDF)</span>
              </button>

              {/* Button: Open in New Tab (Abrir em Nova Aba) */}
              <button
                type="button"
                onClick={() => handleOpenInNewTab(activeTab, pdfFilesForActiveTab[0])}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs transition-all shadow-sm cursor-pointer border border-blue-800"
                title="Abrir formulário e documento completo em uma Nova Aba do navegador"
              >
                <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                <span>Abrir em Nova Aba</span>
              </button>

              {/* Button: Attach File (PDF / Word / Excel) */}
              <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>+ Anexar Arquivo (PDF / Word / Excel)</span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.csv,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleUploadFiles(activeStorageKey, e.target.files);
                      e.target.value = '';
                    }
                  }}
                />
              </label>

              {/* Button: Rewrite / Edit Live */}
              <button
                type="button"
                onClick={() => setIsEditing(!isEditing)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl font-bold text-xs transition-all shadow-xs cursor-pointer border ${
                  isEditing
                    ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 border-amber-600'
                    : 'bg-white hover:bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                <span>{isEditing ? 'Visualizar Modelo' : 'Reescrever / Editar Escrita'}</span>
              </button>

              {/* Button: Print / Save to PDF */}
              <button
                type="button"
                onClick={handlePrintDocument}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs transition-all shadow-xs cursor-pointer border border-slate-300"
                title="Imprimir documento ou salvar em PDF padrão"
              >
                <Printer className="w-3.5 h-3.5 text-[#007960]" />
                <span>Imprimir / Salvar PDF</span>
              </button>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* ATTACHMENTS FILTER & REPOSITORY LIST (INDEXEDDB UNLIMITED PERSISTENCE) */}
          {/* ========================================================================= */}
          <div className="bg-slate-50/60 rounded-xl p-4 border border-slate-200/80 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Paperclip className="w-4 h-4 text-[#007960]" />
                <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                  Repositório de Anexos Oficiais ({rawCurrentFiles.length})
                </span>
                <span className="text-[10px] text-emerald-700 font-semibold bg-emerald-100 px-2 py-0.5 rounded-full">
                  IndexedDB Permanente
                </span>
              </div>

              {/* File Format Filter Buttons */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {(['all', 'pdf', 'word', 'excel'] as const).map(fmt => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFileTypeFilter(fmt)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      fileTypeFilter === fmt
                        ? 'bg-[#007960] text-white shadow-xs'
                        : 'bg-white text-slate-600 hover:bg-slate-200/70 border border-slate-200'
                    }`}
                  >
                    {fmt === 'all' && 'Todos os Tipos'}
                    {fmt === 'pdf' && 'PDFs'}
                    {fmt === 'word' && 'Word (.docx)'}
                    {fmt === 'excel' && 'Excel (.xlsx)'}
                  </button>
                ))}
              </div>
            </div>

            {/* Attachment Search Bar */}
            {rawCurrentFiles.length > 2 && (
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  placeholder="Pesquisar anexo por nome de arquivo ou TAG..."
                  value={attachmentSearchQuery}
                  onChange={(e) => setAttachmentSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:ring-2 focus:ring-[#007960]"
                />
              </div>
            )}

            {/* Attached Files List */}
            {currentFiles.length > 0 ? (
              <div className="space-y-2">
                {currentFiles.map((file) => {
                  const isPdf = file.fileType === 'pdf';
                  return (
                    <div
                      key={file.id}
                      className="p-3 rounded-xl bg-white border border-slate-200 hover:border-slate-300 hover:shadow-xs transition-all flex flex-col md:flex-row gap-3 items-start md:items-center justify-between"
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {/* Thumbnail Icon (Clickable to open directly) */}
                        <div 
                          onClick={() => handleOpenPdfViewer(file)}
                          className={`w-10 h-10 rounded-lg flex flex-col items-center justify-center font-bold text-[9px] shrink-0 shadow-xs select-none cursor-pointer hover:ring-2 hover:ring-emerald-500 hover:scale-105 transition-all ${
                            file.fileType === 'excel'
                              ? 'bg-emerald-600 text-white'
                              : file.fileType === 'word'
                              ? 'bg-blue-600 text-white'
                              : 'bg-rose-600 text-white'
                          }`}
                          title="Clique para visualizar este arquivo"
                        >
                          {file.fileType === 'excel' ? (
                            <FileSpreadsheet className="w-4 h-4 text-emerald-100" />
                          ) : file.fileType === 'word' ? (
                            <FileText className="w-4 h-4 text-blue-100" />
                          ) : (
                            <span className="font-black text-xs">PDF</span>
                          )}
                          <span className="text-[7px] uppercase font-mono">{file.fileType}</span>
                        </div>

                        <div className="flex-1 min-w-0">
                          {/* File Name (Clickable to open directly without download) */}
                          <h4 
                            onClick={() => handleOpenPdfViewer(file)}
                            className="font-bold text-xs sm:text-sm text-slate-900 break-words leading-tight cursor-pointer hover:text-[#007960] hover:underline transition-colors"
                            title="Clique para visualizar este documento sem baixar"
                          >
                            {file.fileName}
                          </h4>
                          <div className="text-[10px] text-slate-500 flex items-center gap-2 mt-0.5">
                            <span className="font-mono font-semibold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">
                              {file.fileSize}
                            </span>
                            <span>•</span>
                            <span>{file.uploadedAt}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end md:self-auto">
                        {/* Visualizar Button (Visualizar documento sem a necessidade de baixar o arquivo) */}
                        <button
                          type="button"
                          onClick={() => handleOpenPdfViewer(file)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs transition-colors shadow-2xs cursor-pointer"
                          title="Visualizar documento sem baixar o arquivo"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#007960]" />
                          <span>Visualizar</span>
                        </button>

                        {/* Nova Aba Button */}
                        <button
                          type="button"
                          onClick={() => handleOpenInNewTab(activeTab, file)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 font-bold text-xs transition-colors shadow-2xs cursor-pointer"
                          title="Abrir este arquivo/formulário em uma Nova Aba do navegador"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                          <span>Nova Aba</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDownloadFile(file)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer"
                          title="Baixar arquivo original ou salvar em PDF"
                        >
                          <Download className="w-3.5 h-3.5 text-[#F58220]" />
                          <span>Baixar</span>
                        </button>

                        {/* Allow removing user-uploaded files */}
                        {!file.id.startsWith('default-') && (
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(activeStorageKey, file.id, file.fileName)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                            title="Remover arquivo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-white border border-dashed border-slate-200 text-center text-xs text-slate-500">
                Nenhum arquivo anexado com os filtros atuais. Clique em <strong className="text-slate-800">+ Anexar Arquivo</strong> para adicionar PDFs, Word ou planilhas.
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* DOCUMENT CONTENT / EDITOR (TRANSCRIBED EXACTLY FROM USER'S OFFICIAL PDFS) */}
          {/* ========================================================================= */}
          <div className="border border-slate-200 rounded-2xl p-5 sm:p-8 bg-white shadow-xs">
            {isEditing ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-[#007960]" />
                    <span className="text-xs font-black uppercase text-slate-800">
                      Modo de Edição / Reescrever Escrita
                    </span>
                  </div>
                  <span className="text-xs text-slate-500">
                    Altere o texto conforme necessário e clique em salvar.
                  </span>
                </div>

                {activeTab === 'procedimento' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Título do Procedimento</label>
                      <input
                        type="text"
                        value={procedure.title}
                        onChange={(e) => setProcedure({ ...procedure, title: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">1. Objetivo Geral</label>
                      <textarea
                        value={procedure.objectives.join('\n')}
                        onChange={(e) => setProcedure({ ...procedure, objectives: e.target.value.split('\n') })}
                        rows={3}
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        saveProcedure(procedure);
                        setIsEditing(false);
                        showToast('Procedimento SST.NP-027 salvo com sucesso!');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#007960] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar SST.NP-027</span>
                    </button>
                  </div>
                )}

                {activeTab === 'programa' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Título do Programa</label>
                      <input
                        type="text"
                        value={program.title}
                        onChange={(e) => setProgram({ ...program, title: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Subtítulo / Escopo</label>
                      <input
                        type="text"
                        value={program.subtitle}
                        onChange={(e) => setProgram({ ...program, subtitle: e.target.value })}
                        className="w-full p-2.5 border border-slate-300 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        saveProgram(program);
                        setIsEditing(false);
                        showToast('Programa PEC salvo com sucesso!');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#007960] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar Alterações do PEC</span>
                    </button>
                  </div>
                )}

                {activeTab === 'nr33_norma' && (
                  <div className="space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">33.1 Objetivo da Norma</label>
                      <textarea
                        value={nr33Content.objective}
                        onChange={(e) => setNr33Content({ ...nr33Content, objective: e.target.value })}
                        rows={3}
                        className="w-full p-3 border border-slate-300 rounded-xl text-xs font-medium"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        localStorage.setItem('nr33_official_standard_text_v1', JSON.stringify(nr33Content));
                        setIsEditing(false);
                        showToast('Norma NR-33 atualizada com sucesso!');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#007960] text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar Alterações na NR-33</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              renderFormattedDocument(activeTab)
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* IN-APP INSTANT MULTI-MODE PDF VIEWER (VISUALIZAR PDF SEM BAIXAR) */}
      {/* ========================================================================= */}
      {viewingPdf && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-6xl h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Top Header */}
            <div className="bg-slate-950 p-3 sm:p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-white">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-rose-300 bg-rose-500/20 px-2 py-0.5 rounded border border-rose-500/30">
                      Visualizador de Documento Oficial
                    </span>
                    <span className="text-xs text-slate-400 font-mono">{viewingPdf.file.fileSize}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-white truncate max-w-xl mt-0.5" title={viewingPdf.file.fileName}>
                    {viewingPdf.file.fileName}
                  </h3>
                </div>
              </div>

              {/* View Mode Switcher: Formatted A4 vs Embedded PDF */}
              <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 shrink-0">
                <button
                  type="button"
                  onClick={() => setPdfModalMode('formatted')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    pdfModalMode === 'formatted'
                      ? 'bg-[#007960] text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                  <span>Documento Formatado (Folha A4)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPdfModalMode('embedded')}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    pdfModalMode === 'embedded'
                      ? 'bg-[#007960] text-white shadow-xs'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Arquivo PDF do Navegador</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                {/* Button: Nova Aba (Ativado para visualizar formulário em nova aba) */}
                <button
                  type="button"
                  onClick={() => handleOpenInNewTab(viewingPdf.docKey, viewingPdf.file)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer border border-blue-500"
                  title="Abrir formulário e documento completo em uma Nova Aba do navegador"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                  <span>Nova Aba</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrintDocument}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors border border-slate-700 cursor-pointer"
                  title="Imprimir ou salvar em PDF"
                >
                  <Printer className="w-3.5 h-3.5 text-amber-300" />
                  <span className="hidden sm:inline">Imprimir PDF</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDownloadFile(viewingPdf.file)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition-colors border border-slate-700 cursor-pointer"
                  title="Baixar arquivo original"
                >
                  <Download className="w-3.5 h-3.5 text-[#F58220]" />
                  <span className="hidden sm:inline">Baixar</span>
                </button>

                <button
                  type="button"
                  onClick={handleClosePdfViewer}
                  className="p-1.5 rounded-xl bg-white/10 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                  title="Fechar visualizador (Esc)"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body: Multi-Mode Display */}
            <div className="flex-1 bg-slate-900 p-2 sm:p-4 overflow-y-auto flex flex-col items-center">
              {pdfModalMode === 'formatted' ? (
                /* Authentic Folha A4 Document View (100% Reliable, Zero Plugin Dependency) */
                <div className="w-full max-w-4xl bg-white text-slate-900 rounded-xl shadow-2xl p-6 sm:p-12 border border-slate-300 space-y-6 my-2 relative">
                  {/* Subtle UISA Official Stamp */}
                  <div className="absolute top-4 right-4 text-[10px] font-mono font-bold text-emerald-800 border border-emerald-300 bg-emerald-50 px-2 py-0.5 rounded shadow-2xs uppercase">
                    Homologado UISA • NR-33
                  </div>

                  {/* Render exact document according to viewingPdf.docKey */}
                  {renderFormattedDocument(viewingPdf.docKey)}
                </div>
              ) : (
                /* Embedded PDF via Iframe/Object */
                <div className="w-full h-full flex flex-col">
                  {viewingPdf.blobUrl ? (
                    <div className="flex-1 w-full h-full rounded-xl overflow-hidden bg-white shadow-inner flex flex-col">
                      <iframe
                        src={`${viewingPdf.blobUrl}#toolbar=1&navpanes=0`}
                        className="w-full h-full rounded-xl bg-white border-0"
                        title={viewingPdf.file.fileName}
                      />
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col items-center justify-center bg-white rounded-xl border border-slate-300 p-8 text-center text-slate-800">
                      <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mb-4 border border-emerald-200">
                        <FileText className="w-8 h-8" />
                      </div>
                      <h4 className="text-lg font-black text-slate-900 mb-1">Documento Oficial Homologado</h4>
                      <p className="text-xs text-slate-600 max-w-md leading-relaxed mb-4">
                        O conteúdo integral deste documento com todas as cláusulas, matriz de risco e assinaturas da diretoria está pronto para visualização na aba <strong>"Documento Formatado (Folha A4)"</strong> ou para impressão direta em PDF.
                      </p>
                      <button
                        type="button"
                        onClick={() => setPdfModalMode('formatted')}
                        className="px-5 py-2.5 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                      >
                        Visualizar no Layout Folha A4 Oficial
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Assinatura Digital da Carta RT */}
      {cartaRtSigningRole && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {cartaRtSigningRole === 'rt' 
                    ? 'Assinatura do Responsável Técnico (SST)' 
                    : 'Assinatura do Representante Legal da Empresa'}
                </h3>
                <p className="text-xs text-slate-500">
                  {cartaRtSigningRole === 'rt' 
                    ? currentTR.technicalResponsible.nome 
                    : currentTR.legalRepresentative.nome}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCartaRtSigningRole(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <SignatureCanvas
              label={cartaRtSigningRole === 'rt' ? 'Assinatura do Responsável Técnico' : 'Assinatura do Representante Legal'}
              roleTitle={cartaRtSigningRole === 'rt' ? currentTR.technicalResponsible.cargo : currentTR.legalRepresentative.cargo}
              signature={{
                name: cartaRtSigningRole === 'rt' ? currentTR.technicalResponsible.nome : currentTR.legalRepresentative.nome,
                role: cartaRtSigningRole === 'rt' ? currentTR.technicalResponsible.cargo : currentTR.legalRepresentative.cargo,
                registration: cartaRtSigningRole === 'rt' ? currentTR.technicalResponsible.registroProfissional : currentTR.legalRepresentative.registroProfissional,
                date: new Date().toLocaleDateString('pt-BR'),
                signatureDataUrl: cartaRtSigningRole === 'rt' ? currentTR.technicalResponsible.signatureUrl : currentTR.legalRepresentative.signatureUrl,
              }}
              onChange={(sig: DigitalSignature) => {
                if (sig.signatureDataUrl) {
                  const updated = saveSignatureToCurrent(cartaRtSigningRole, sig.signatureDataUrl);
                  setCurrentTR({ ...updated });
                  setCartaRtSigningRole(null);
                  showToast(`✓ Assinatura digital do ${cartaRtSigningRole === 'rt' ? 'Responsável Técnico' : 'Representante Legal'} gravada com sucesso!`);
                }
              }}
            />

            <div className="text-right">
              <button
                type="button"
                onClick={() => setCartaRtSigningRole(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
