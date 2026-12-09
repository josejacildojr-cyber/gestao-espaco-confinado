/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Ficha de Descaracterização de Espaço Confinado (SMS-F001-REV00)
 * Formulário Interativo com layout idêntico ao documento oficial PDF em anexo
 * Seleção de Unidade (ADM, Industria, Agrícola, GMA, Posto de combustível, Empacotamento),
 * questionário oficial dos 3 pilares e trava de engolfamento, e 3 signatários.
 */

import React, { useState, useMemo } from 'react';
import { DecharacterizationForm, DecharacterizationCriteria, DigitalSignature, DecharUnit, ConfinedSpace } from '../types/nr33.ts';
import { SignatureCanvas } from './SignatureCanvas.tsx';
import { getStoredConfinedSpaces } from '../services/storage.ts';
import { 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Save, 
  ArrowLeft, 
  FileText, 
  Building, 
  Lock, 
  FileCheck,
  Printer,
  Building2,
  Factory,
  Tractor,
  Wrench,
  Fuel,
  Package,
  Camera,
  Trash2,
  Image as ImageIcon,
  Check
} from 'lucide-react';

interface DecharacterizationModuleProps {
  initialForm?: DecharacterizationForm | null;
  onSave: (form: DecharacterizationForm) => void;
  onCancel: () => void;
  onViewReport: (form: DecharacterizationForm) => void;
}

export const DECHAR_UNITS: DecharUnit[] = [
  'ADM',
  'Industria',
  'Agrícola',
  'GMA',
  'Posto de combustível',
  'Empacotamento'
];

export const DecharacterizationModule: React.FC<DecharacterizationModuleProps> = ({
  initialForm,
  onSave,
  onCancel,
  onViewReport,
}) => {
  // A. Identificação do Documento
  const [id] = useState(initialForm?.id || `desc-${Date.now()}`);
  const [confinedSpaceId, setConfinedSpaceId] = useState<string | undefined>(initialForm?.confinedSpaceId);
  const [company, setCompany] = useState(initialForm?.company || 'Usinas Itamarati S/A - UISA');
  const [unidade, setUnidade] = useState<DecharUnit>(initialForm?.unidade || 'Industria');
  const [sector, setSector] = useState(initialForm?.sector || 'Fábrica de Açúcar');
  const [equipmentTag, setEquipmentTag] = useState(initialForm?.equipmentTag || '');
  const [confinedSpaceLocation, setConfinedSpaceLocation] = useState(initialForm?.confinedSpaceLocation || '');
  const [applicantName, setApplicantName] = useState(initialForm?.applicantName || 'José Jacildo (SST)');
  const [surveyDateTime, setSurveyDateTime] = useState(
    initialForm?.surveyDateTime || new Date().toISOString()
  );

  // Available Active ECs from Inventory
  const activeSpaces = useMemo(() => {
    try {
      const all = getStoredConfinedSpaces();
      return all.filter(s => !s.isDecharacterized);
    } catch {
      return [];
    }
  }, []);

  // Check if current typed TAG matches an active Confined Space
  const matchedActiveEC = useMemo(() => {
    if (!equipmentTag.trim()) return null;
    const clean = equipmentTag.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    return activeSpaces.find(s => {
      const sClean = s.equipmentTag.toLowerCase().replace(/[^a-z0-9]/g, '');
      return sClean === clean || s.equipmentTag.toUpperCase() === equipmentTag.trim().toUpperCase();
    }) || null;
  }, [equipmentTag, activeSpaces]);

  // Handler when user selects or inputs an active TAG to auto-populate
  const handleTagChange = (rawTag: string) => {
    const upper = rawTag.toUpperCase();
    setEquipmentTag(upper);

    const clean = upper.replace(/[^a-z0-9]/gi, '');
    const found = activeSpaces.find(s => {
      const sClean = s.equipmentTag.replace(/[^a-z0-9]/gi, '').toUpperCase();
      return sClean === clean || s.equipmentTag.toUpperCase() === upper;
    });

    if (found) {
      setConfinedSpaceId(found.id);
      if (found.location) setConfinedSpaceLocation(found.location);
      if (found.sector) setSector(found.sector);
      if (found.mainPhotoUrl && !photo1Url) setPhoto1Url(found.mainPhotoUrl);
      // Map unit if matching
      const foundUnit = found.unit || '';
      const matchingUnit = DECHAR_UNITS.find(u => u.toLowerCase() === foundUnit.toLowerCase());
      if (matchingUnit) setUnidade(matchingUnit);
    }
  };

  // Duas Imagens Fotográficas do Espaço Confinado
  const [photo1Url, setPhoto1Url] = useState<string>(initialForm?.photo1Url || '');
  const [photo2Url, setPhoto2Url] = useState<string>(initialForm?.photo2Url || '');

  const handlePhotoUpload = (photoIndex: 1 | 2, file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (photoIndex === 1) {
        setPhoto1Url(dataUrl);
      } else {
        setPhoto2Url(dataUrl);
      }
    };
    reader.readAsDataURL(file);
  };

  // B. Questionário Oficial SMS-F001
  // Requisito 1: Projetado para ocupação humana contínua?
  const [designedForContinuousHumanOccupancy, setDesignedForContinuousHumanOccupancy] = useState<boolean>(
    initialForm?.criteria.designedForContinuousHumanOccupancy ?? false
  );
  const [commentContinuousOccupancy, setCommentContinuousOccupancy] = useState(
    initialForm?.criteria.commentContinuousOccupancy || ''
  );

  // Requisito 2: Possuir meios limitados de entrada e saída?
  const [hasLimitedEntryExit, setHasLimitedEntryExit] = useState<boolean>(
    initialForm?.criteria.hasLimitedEntryExit ?? false
  );
  const [commentLimitedEntryExit, setCommentLimitedEntryExit] = useState(
    initialForm?.criteria.commentLimitedEntryExit || ''
  );

  // Requisito 3: Existe ou possa existir atmosfera perigosa?
  const [hasDangerousAtmosphere, setHasDangerousAtmosphere] = useState<boolean>(
    initialForm?.criteria.hasDangerousAtmosphere ?? false
  );
  const [commentDangerousAtmosphere, setCommentDangerousAtmosphere] = useState(
    initialForm?.criteria.commentDangerousAtmosphere || ''
  );

  // Trava de Segurança Obrigatória: Material com potencial para engolfar ou afogar o trabalhador?
  const [hasEngulfmentRisk, setHasEngulfmentRisk] = useState<boolean>(
    initialForm?.criteria.hasEngulfmentRisk ?? false
  );
  const [commentEngulfmentRisk, setCommentEngulfmentRisk] = useState(
    initialForm?.criteria.commentEngulfmentRisk || ''
  );

  // D. Planos de Ação Requeridos
  const [actionPlanPopRequired, setActionPlanPopRequired] = useState(
    initialForm?.actionPlanPopRequired ?? true
  );
  const [actionPlanPopNotes, setActionPlanPopNotes] = useState(initialForm?.actionPlanPopNotes || '');

  const [actionPlanAprPtRequired, setActionPlanAprPtRequired] = useState(
    initialForm?.actionPlanAprPtRequired ?? true
  );
  const [actionPlanAprPtNotes, setActionPlanAprPtNotes] = useState(initialForm?.actionPlanAprPtNotes || '');

  // C. 3 Assinaturas Digitais Obrigatórias
  const [technicalResponsible, setTechnicalResponsible] = useState<DigitalSignature>(
    initialForm?.technicalResponsible || {
      name: 'Carlos Eduardo Mendes',
      role: 'Responsável Técnico (Eng. Segurança)',
      registration: 'CREA 148920/D',
      date: new Date().toLocaleString('pt-BR'),
    }
  );

  const [safetyTechnician, setSafetyTechnician] = useState<DigitalSignature>(
    initialForm?.safetyTechnician || {
      name: 'José Jacildo',
      role: 'Técnico em Segurança do Trabalho (TST)',
      registration: 'MTE 0048219-SP',
      date: new Date().toLocaleString('pt-BR'),
    }
  );

  const [areaManager, setAreaManager] = useState<DigitalSignature>(
    initialForm?.areaManager || {
      name: 'Marcos Aurelio Silveira',
      role: 'Gestor da Área Operacional',
      registration: 'Matrícula 88412',
      date: new Date().toLocaleString('pt-BR'),
    }
  );

  // Modal Assinatura Ativa
  const [signingRole, setSigningRole] = useState<'rt' | 'tst' | 'manager' | null>(null);

  // Regra de Negócio NR 33 (Itens 33.2.2 / 33.3.2 / 33.2.2.2)
  // Caso algum item acima seja ticado na opção NÃO, poderá ser descaracterizado
  const isEligibleForDechar =
    !designedForContinuousHumanOccupancy || !hasLimitedEntryExit || !hasDangerousAtmosphere;

  // Trava: se houver risco de engolfamento/afogamento, caracterizado espaço confinado
  const isBlockedBySafetyLock = hasEngulfmentRisk;

  const buildCurrentForm = (): DecharacterizationForm => {
    return {
      id,
      documentCode: 'SMS-F001-REV00',
      confinedSpaceId: confinedSpaceId || matchedActiveEC?.id,
      company,
      unidade,
      sector,
      equipmentTag: equipmentTag.toUpperCase().trim(),
      confinedSpaceLocation,
      applicantName,
      surveyDateTime,
      criteria: {
        designedForContinuousHumanOccupancy,
        commentContinuousOccupancy,
        hasLimitedEntryExit,
        commentLimitedEntryExit,
        hasDangerousAtmosphere,
        commentDangerousAtmosphere,
        hasEngulfmentRisk,
        commentEngulfmentRisk,
      },
      actionPlanPopRequired,
      actionPlanPopNotes,
      actionPlanAprPtRequired,
      actionPlanAprPtNotes,
      technicalResponsible,
      safetyTechnician,
      areaManager,
      // 2 Imagens Fotográficas Oficiais
      photo1Url,
      photo2Url,

      formalDeclarationText:
        'Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área, porém ressaltamos a obrigatoriedade da elaboração de um Procedimento Operacional Padrão (POP), APR (Análise Preliminar de Risco ou Permissão de Trabalho contemplando os riscos existentes e medidas de controle em possíveis intervenções.',
      status: isBlockedBySafetyLock
        ? 'Bloqueado por Engolfamento'
        : isEligibleForDechar
        ? 'Descaracterizado'
        : 'Em Análise',
      createdAt: initialForm?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const handleSave = () => {
    let finalTag = equipmentTag.trim();
    if (!finalTag) {
      finalTag = `TAG-${Math.floor(100 + Math.random() * 900)}`;
      setEquipmentTag(finalTag);
    }
    const current = buildCurrentForm();
    current.equipmentTag = finalTag.toUpperCase();
    setSaveFeedback(`Ficha SMS-F001 (${current.equipmentTag}) salva com sucesso!`);
    setTimeout(() => setSaveFeedback(null), 3000);
    onSave(current);
  };

  const handleViewPdfNow = () => {
    let finalTag = equipmentTag.trim();
    if (!finalTag) {
      finalTag = `TAG-${Math.floor(100 + Math.random() * 900)}`;
      setEquipmentTag(finalTag);
    }
    const current = buildCurrentForm();
    current.equipmentTag = finalTag.toUpperCase();
    onSave(current);
    onViewReport(current);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-6 pb-28 font-sans">
      
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar</span>
          </button>
          <span className="text-slate-300">|</span>
          <span className="text-xs font-mono font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            SMS-F001-REV00
          </span>
          <span className="text-xs text-slate-500 font-semibold hidden sm:inline">
            Ficha de Descaracterização de Espaço Confinado
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleViewPdfNow}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-emerald-700" />
            <span>Visualizar / Salvar PDF</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-black transition-all shadow-md active:scale-95 cursor-pointer ring-2 ring-emerald-500/30 hover:ring-emerald-600"
            title="Salvar alterações na Ficha SMS-F001"
          >
            <Save className="w-4 h-4 text-amber-300" />
            <span>Salvar Ficha SMS-F001</span>
          </button>
        </div>
      </div>

      {/* Banner de Confirmação Instantânea */}
      {saveFeedback && (
        <div className="p-3 bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-between gap-2 border border-emerald-500">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{saveFeedback}</span>
          </div>
          <button 
            type="button" 
            onClick={() => setSaveFeedback(null)} 
            className="text-emerald-200 hover:text-white font-bold text-xs cursor-pointer px-1.5 py-0.5 rounded hover:bg-white/10"
          >
            ✕
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FOLHA OFICIAL DO QUESTIONÁRIO (ESTRUTURA E LAYOUT FIÉIS AO PDF EM ANEXO) */}
      {/* ========================================================================= */}
      <div className="bg-white border-2 border-slate-400 rounded-xl p-5 sm:p-8 shadow-md space-y-4 text-slate-900">
        
        {/* Top Code Line */}
        <div className="text-right text-[11px] font-bold text-slate-700 uppercase tracking-tight">
          SMS-F001-REV00 Ficha de Descaracterização de Espaço Confinado
        </div>

        {/* Header Box: Logo UISA + Title */}
        <div className="border border-slate-400 grid grid-cols-12 items-center">
          <div className="col-span-3 sm:col-span-3 border-r border-slate-400 p-2 sm:p-3 flex items-center justify-center bg-white">
            <img 
              src="/assets/aistudio/UISA_8f51f7be.png" 
              alt="UISA - Bioenergia + Açúcar" 
              className="h-10 sm:h-12 w-auto object-contain max-w-[150px]" 
            />
          </div>
          <div className="col-span-9 sm:col-span-9 p-3 sm:p-4 text-center">
            <h1 className="text-base sm:text-2xl font-bold text-slate-900 tracking-tight">
              Ficha de Descaracterização de Espaço Confinado
            </h1>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* FOTOS DO ESPAÇO CONFINADO (2 IMAGENS COM SINCRONIZAÇÃO AO INVENTÁRIO) */}
        {/* ========================================================================= */}
        <div className="border border-slate-300 rounded-xl p-3.5 bg-slate-50/90 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-2 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-[#007960]" />
              <span className="text-xs font-black uppercase text-slate-800 tracking-wide">
                Registros Fotográficos do Espaço Confinado (2 Fotos Oficiais)
              </span>
            </div>
            <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100/90 px-2 py-0.5 rounded-full border border-emerald-300">
              ✓ As fotos são salvas e sincronizadas automaticamente
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Foto 1: Interior Geral (Invertido conforme solicitado) */}
            <div className="border border-slate-300 rounded-xl p-3 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-emerald-700 text-white text-[10px] font-black flex items-center justify-center">1</span>
                  Foto 1: Interior Geral
                </span>
                <span className="text-[9px] font-bold uppercase text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  Interior Geral
                </span>
              </div>

              {photo1Url ? (
                <div className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-900 flex items-center justify-center">
                  <img
                    src={photo1Url}
                    alt="Foto 1: Interior Geral do Espaço Confinado"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <label className="p-2 rounded-lg bg-white/90 hover:bg-white text-slate-900 text-xs font-bold cursor-pointer transition-transform hover:scale-105">
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUpload(1, file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPhoto1Url('')}
                      className="p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-transform hover:scale-105 cursor-pointer"
                      title="Remover foto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-emerald-600 bg-slate-50/50 hover:bg-emerald-50/30 transition-all cursor-pointer">
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                    <Camera className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">+ Anexar Foto 1 (Interior Geral)</span>
                  <span className="text-[10px] text-slate-500">Tire foto do interior ou suba da galeria</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handlePhotoUpload(1, file);
                    }}
                  />
                </label>
              )}
            </div>

            {/* Foto 2: Entrada de BV (Invertido conforme solicitado) */}
            <div className="border border-slate-300 rounded-xl p-3 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                  <span className="w-4 h-4 rounded-full bg-slate-700 text-white text-[10px] font-black flex items-center justify-center">2</span>
                  Foto 2: Entrada de BV
                </span>
                <span className="text-[9px] font-bold uppercase text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                  Entrada de BV
                </span>
              </div>

              {photo2Url ? (
                <div className="relative group rounded-lg overflow-hidden border border-slate-200 aspect-video bg-slate-900 flex items-center justify-center">
                  <img
                    src={photo2Url}
                    alt="Foto 2: Entrada de BV do Espaço Confinado"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <label className="p-2 rounded-lg bg-white/90 hover:bg-white text-slate-900 text-xs font-bold cursor-pointer transition-transform hover:scale-105">
                      <Camera className="w-4 h-4 text-emerald-700" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handlePhotoUpload(2, file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setPhoto2Url('')}
                      className="p-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-transform hover:scale-105 cursor-pointer"
                      title="Remover foto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center gap-1.5 p-4 rounded-lg border-2 border-dashed border-slate-300 hover:border-emerald-600 bg-slate-50/50 hover:bg-emerald-50/30 transition-all cursor-pointer">
                  <div className="w-9 h-9 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center">
                    <Camera className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-700">+ Anexar Foto 2 (Entrada de BV)</span>
                  <span className="text-[10px] text-slate-500">Tire foto da boca de visita ou suba da galeria</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handlePhotoUpload(2, file);
                    }}
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Orange Metadata Table matching PDF (Empresa, Setor, Nº TAG, Local, Solicitante) */}
        <div className="border border-slate-400 text-xs">
          
          {/* Row 1: Empresa, Unidade e Setor, Nº TAG */}
          <div className="grid grid-cols-1 sm:grid-cols-12 border-b border-slate-400">
            <div className="sm:col-span-2 bg-[#F58220] text-slate-950 font-bold p-2.5 sm:border-r border-slate-400 flex items-center">
              Empresa:
            </div>
            <div className="sm:col-span-3 p-2 sm:border-r border-slate-400">
              <input
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full p-1 font-semibold text-slate-900 bg-transparent border-0 focus:ring-1 focus:ring-amber-500 rounded"
              />
            </div>

            <div className="sm:col-span-2 bg-[#F58220] text-slate-950 font-bold p-2.5 sm:border-r border-slate-400 flex items-center">
              Unidade / Setor:
            </div>
            <div className="sm:col-span-3 p-2 sm:border-r border-slate-400 space-y-1">
              <select
                value={unidade}
                onChange={(e) => setUnidade(e.target.value as DecharUnit)}
                className="w-full p-1 text-xs font-bold text-slate-900 bg-amber-50/50 border border-slate-300 rounded focus:ring-1 focus:ring-amber-500"
              >
                {DECHAR_UNITS.map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
              <input
                type="text"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="Área / Setor"
                className="w-full p-1 text-xs text-slate-800 bg-transparent border-b border-slate-200 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-1 bg-[#F58220] text-slate-950 font-bold p-2.5 sm:border-r border-slate-400 flex items-center justify-center text-center">
              N° TAG:
            </div>
            <div className="sm:col-span-1 p-2 flex flex-col justify-center">
              <input
                type="text"
                required
                list="active-ecs-tags"
                value={equipmentTag}
                onChange={(e) => handleTagChange(e.target.value)}
                placeholder="TAG *"
                className="w-full p-1 font-black font-mono text-center text-slate-950 bg-amber-50/50 border border-amber-400 rounded focus:ring-2 focus:ring-amber-500 uppercase"
              />
              <datalist id="active-ecs-tags">
                {activeSpaces.map(s => (
                  <option key={s.id} value={s.equipmentTag}>
                    {s.name} ({s.sector || s.unitSector})
                  </option>
                ))}
              </datalist>
            </div>
          </div>

          {/* Row 2: Local do Espaço Confinado, Solicitante */}
          <div className="grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-3 bg-[#F58220] text-slate-950 font-bold p-2.5 sm:border-r border-slate-400 flex items-center">
              Local do Espaço Confinado:
            </div>
            <div className="sm:col-span-4 p-2 sm:border-r border-slate-400">
              <input
                type="text"
                value={confinedSpaceLocation}
                onChange={(e) => setConfinedSpaceLocation(e.target.value)}
                placeholder="Localização exata / cota"
                className="w-full p-1 font-medium text-slate-900 bg-transparent border-0 focus:ring-1 focus:ring-amber-500 rounded"
              />
            </div>
            <div className="sm:col-span-2 bg-[#F58220] text-slate-950 font-bold p-2.5 sm:border-r border-slate-400 flex items-center">
              Solicitante:
            </div>
            <div className="sm:col-span-3 p-2">
              <input
                type="text"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Nome do Solicitante"
                className="w-full p-1 font-medium text-slate-900 bg-transparent border-0 focus:ring-1 focus:ring-amber-500 rounded"
              />
            </div>
          </div>
        </div>

        {/* Notificação de Descaracterização Automática do Equipamento */}
        {matchedActiveEC ? (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-2.5 text-xs text-emerald-950 shadow-2xs">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <div className="leading-snug">
              <span className="font-black text-emerald-900 block">
                Equipamento Localizado no Inventário Ativo: {matchedActiveEC.name} ({matchedActiveEC.equipmentTag})
              </span>
              <span className="text-[11px] text-emerald-800">
                Conforme a NR 33, ao salvar esta ficha, o equipamento será automaticamente <strong>retirado da lista de ativos do inventário de ECs</strong> e destinado à lista de descaracterização.
              </span>
            </div>
          </div>
        ) : equipmentTag.trim() ? (
          <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl flex items-center gap-2 text-xs text-amber-900">
            <AlertTriangle className="w-4 h-4 text-[#F58220] shrink-0" />
            <span className="text-[11px]">
              TAG <strong>{equipmentTag}</strong>: ao preencher e salvar esta ficha, o equipamento será registrado na lista de descaracterização oficial (SMS-F001).
            </span>
          </div>
        ) : null}

        {/* Intro text */}
        <p className="text-xs text-slate-900 font-normal pt-1">
          Considera-se espaço confinado qualquer área ou ambiente que atenda simultaneamente aos seguintes requisitos:
        </p>

        {/* TABLE 1: OS 3 REQUISITOS CUMULATIVOS */}
        <div className="border border-slate-400 overflow-hidden rounded">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#F58220] text-slate-950 font-bold border-b border-slate-400">
                <th className="p-2.5 text-left border-r border-slate-400">Descrição</th>
                <th className="p-2.5 text-center w-16 border-r border-slate-400">Sim</th>
                <th className="p-2.5 text-center w-16">Não</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-400">
              
              {/* Item 1 */}
              <tr className="hover:bg-slate-50">
                <td className="p-2.5 border-r border-slate-400 text-slate-900 font-medium">
                  Foi projetado para ocupação humana contínua?
                </td>
                <td className="p-2.5 border-r border-slate-400 text-center">
                  <input
                    type="radio"
                    name="q_continuous"
                    checked={designedForContinuousHumanOccupancy === true}
                    onChange={() => setDesignedForContinuousHumanOccupancy(true)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </td>
                <td className="p-2.5 text-center">
                  <input
                    type="radio"
                    name="q_continuous"
                    checked={designedForContinuousHumanOccupancy === false}
                    onChange={() => setDesignedForContinuousHumanOccupancy(false)}
                    className="w-4 h-4 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                </td>
              </tr>

              {/* Item 2 */}
              <tr className="hover:bg-slate-50">
                <td className="p-2.5 border-r border-slate-400 text-slate-900 font-medium">
                  Possuir meios limitados de entrada e saída?
                </td>
                <td className="p-2.5 border-r border-slate-400 text-center">
                  <input
                    type="radio"
                    name="q_entry_exit"
                    checked={hasLimitedEntryExit === true}
                    onChange={() => setHasLimitedEntryExit(true)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </td>
                <td className="p-2.5 text-center">
                  <input
                    type="radio"
                    name="q_entry_exit"
                    checked={hasLimitedEntryExit === false}
                    onChange={() => setHasLimitedEntryExit(false)}
                    className="w-4 h-4 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                </td>
              </tr>

              {/* Item 3 */}
              <tr className="hover:bg-slate-50">
                <td className="p-2.5 border-r border-slate-400 text-slate-900 font-medium">
                  Existe ou possa existir atmosfera perigosa?
                </td>
                <td className="p-2.5 border-r border-slate-400 text-center">
                  <input
                    type="radio"
                    name="q_atmosphere"
                    checked={hasDangerousAtmosphere === true}
                    onChange={() => setHasDangerousAtmosphere(true)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </td>
                <td className="p-2.5 text-center">
                  <input
                    type="radio"
                    name="q_atmosphere"
                    checked={hasDangerousAtmosphere === false}
                    onChange={() => setHasDangerousAtmosphere(false)}
                    className="w-4 h-4 text-amber-600 focus:ring-amber-500 cursor-pointer"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Comment Box 1: Regra de Descaracterização */}
        <div className="border border-slate-400 p-3 text-xs text-slate-900 space-y-1.5 bg-slate-50/50">
          <div className="font-bold text-slate-900">Comentário:</div>
          <p className="leading-relaxed">
            Caso algum item acima seja ticado na opção <strong>NÃO</strong> esse espaço / equipamento poderá ser descaracterizado como espaço confinado mediante avaliação e autorização do responsável técnico ou SESMT, <strong>conforme NR 33 itens 33.2.2 e 33.3.2 (alínea A)</strong>
          </p>
          <div className="pt-1">
            <input
              type="text"
              value={commentContinuousOccupancy}
              onChange={(e) => setCommentContinuousOccupancy(e.target.value)}
              placeholder="Justificativa técnica complementar (opcional)..."
              className="w-full p-1.5 text-xs bg-white border border-slate-300 rounded focus:ring-1 focus:ring-amber-500"
            />
          </div>
        </div>

        {/* Comment Box 2: Definição de Atmosfera Perigosa */}
        <div className="border border-slate-400 p-3 text-xs text-slate-900 space-y-1 bg-slate-50/50">
          <div className="font-bold text-slate-900">Comentário:</div>
          <p>Considera-se atmosfera perigosa aquela em que estejam presentes uma das seguintes condições:</p>
          <p className="pl-3">a) deficiência ou enriquecimento de oxigênio;</p>
          <p className="pl-3">b) presença de contaminantes com potencial de causar danos à saúde do trabalhador; ou</p>
          <p className="pl-3">c) seja caracterizada como uma atmosfera explosiva.</p>
          <p className="font-bold text-slate-950">Conforme NR 33 item 33.2.2.1</p>
        </div>

        {/* TABLE 2: TRAVA DE ENGOLFAMENTO / AFOGAMENTO */}
        <div className="border border-slate-400 overflow-hidden rounded">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="bg-[#F58220] text-slate-950 font-bold border-b border-slate-400">
                <th className="p-2.5 text-left border-r border-slate-400">Descrição</th>
                <th className="p-2.5 text-center w-16 border-r border-slate-400">Sim</th>
                <th className="p-2.5 text-center w-16">Não</th>
              </tr>
            </thead>
            <tbody>
              <tr className="hover:bg-slate-50">
                <td className="p-2.5 border-r border-slate-400 text-slate-900 font-medium">
                  É um espaço não destinados à ocupação humana, com meios limitados de entrada e saída, utilizados para armazenagem de material com potencial para engolfar ou afogar o trabalhador ?
                </td>
                <td className="p-2.5 border-r border-slate-400 text-center">
                  <input
                    type="radio"
                    name="q_engulfment"
                    checked={hasEngulfmentRisk === true}
                    onChange={() => setHasEngulfmentRisk(true)}
                    className="w-4 h-4 text-red-600 focus:ring-red-500 cursor-pointer"
                  />
                </td>
                <td className="p-2.5 text-center">
                  <input
                    type="radio"
                    name="q_engulfment"
                    checked={hasEngulfmentRisk === false}
                    onChange={() => setHasEngulfmentRisk(false)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Comment Box 3: Regra de Engolfamento */}
        <div className="border border-slate-400 p-3 text-xs text-slate-900 space-y-1 bg-slate-50/50">
          <div className="font-bold text-slate-900">Comentário:</div>
          <p className="leading-relaxed">
            Mesmo que não há risco de atmosfera perigosa, porém existe o risco de engolfar ou afogar o trabalhador será caracterizado espaço confinado, <strong>conforme NR 33 item 33.2.2.2</strong>
          </p>
        </div>

        {/* Status Callout Banner */}
        {isBlockedBySafetyLock ? (
          <div className="p-3.5 bg-red-50 border-2 border-red-500 rounded-xl text-xs text-red-900 space-y-1 flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold uppercase tracking-wider text-red-700">
                TRAVA DE SEGURANÇA ATIVA: MANTER CARACTERIZADO COMO ESPAÇO CONFINADO
              </strong>
              <span>
                Por existir risco de engolfamento/afogamento de material, a NR-33 proíbe a descaracterização deste equipamento.
              </span>
            </div>
          </div>
        ) : isEligibleForDechar ? (
          <div className="p-3.5 bg-emerald-50 border-2 border-emerald-500 rounded-xl text-xs text-emerald-950 space-y-1 flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold uppercase tracking-wider text-emerald-800">
                CRITÉRIO TÉCNICO ATENDIDO: DESCARACTERIZAÇÃO APROVÁVEL
              </strong>
              <span>
                Pelo menos 1 dos 3 critérios foi respondido como NÃO e não há risco de engolfamento (conforme itens 33.2.2 e 33.3.2).
              </span>
            </div>
          </div>
        ) : null}

        {/* EQUIPE RESPONSÁVEL PELA DESCARACTERIZAÇÃO (3 SIGNATÁRIOS) */}
        <div className="border border-slate-400">
          <div className="bg-[#F58220] text-slate-950 font-bold p-2.5 text-center text-xs tracking-wider uppercase border-b border-slate-400">
            EQUIPE RESPONSÁVEL PELA DESCARACTERIZAÇÃO
          </div>

          <div className="divide-y divide-slate-400 text-xs p-3.5 space-y-4">
            
            {/* 1. Responsável Técnico */}
            <div className="pt-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Responsável Técnico:</span>
                <button
                  type="button"
                  onClick={() => setSigningRole('rt')}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-bold underline"
                >
                  {technicalResponsible.signatureDataUrl ? 'Editar Assinatura' : '+ Coletar Assinatura Digital'}
                </button>
              </div>
              <p className="leading-normal text-slate-700 mt-1">
                Eu avaliei e preenchi todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2.5 pt-1">
                <div className="border-b border-slate-400 pb-1">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">(nome legível)</span>
                  <input
                    type="text"
                    value={technicalResponsible.name}
                    onChange={(e) => setTechnicalResponsible({ ...technicalResponsible, name: e.target.value })}
                    className="w-full font-bold text-slate-900 bg-transparent border-0 p-0 focus:ring-0 text-xs"
                  />
                  <input
                    type="text"
                    value={technicalResponsible.registration || ''}
                    placeholder="Registro CREA"
                    onChange={(e) => setTechnicalResponsible({ ...technicalResponsible, registration: e.target.value })}
                    className="w-full text-[11px] text-slate-600 bg-transparent border-0 p-0 focus:ring-0"
                  />
                </div>
                <div className="border-b border-slate-400 pb-1 flex flex-col justify-end">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">(assinatura)</span>
                  {technicalResponsible.signatureDataUrl ? (
                    <img src={technicalResponsible.signatureDataUrl} alt="Assinatura RT" className="h-9 object-contain" />
                  ) : (
                    <span className="font-mono text-xs text-slate-700 italic">
                      {technicalResponsible.name} • {technicalResponsible.date}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Técnico em Segurança do Trabalho */}
            <div className="pt-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Técnico em segurança do trabalho:</span>
                <button
                  type="button"
                  onClick={() => setSigningRole('tst')}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-bold underline"
                >
                  {safetyTechnician.signatureDataUrl ? 'Editar Assinatura' : '+ Coletar Assinatura Digital'}
                </button>
              </div>
              <p className="leading-normal text-slate-700 mt-1">
                Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2.5 pt-1">
                <div className="border-b border-slate-400 pb-1">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">(nome legível)</span>
                  <input
                    type="text"
                    value={safetyTechnician.name}
                    onChange={(e) => setSafetyTechnician({ ...safetyTechnician, name: e.target.value })}
                    className="w-full font-bold text-slate-900 bg-transparent border-0 p-0 focus:ring-0 text-xs"
                  />
                  <input
                    type="text"
                    value={safetyTechnician.registration || ''}
                    placeholder="Registro MTE / Matrícula"
                    onChange={(e) => setSafetyTechnician({ ...safetyTechnician, registration: e.target.value })}
                    className="w-full text-[11px] text-slate-600 bg-transparent border-0 p-0 focus:ring-0"
                  />
                </div>
                <div className="border-b border-slate-400 pb-1 flex flex-col justify-end">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">(assinatura)</span>
                  {safetyTechnician.signatureDataUrl ? (
                    <img src={safetyTechnician.signatureDataUrl} alt="Assinatura TST" className="h-9 object-contain" />
                  ) : (
                    <span className="font-mono text-xs text-slate-700 italic">
                      {safetyTechnician.name} • {safetyTechnician.date}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3. Gestor da Área */}
            <div className="pt-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900">Gestor da área:</span>
                <button
                  type="button"
                  onClick={() => setSigningRole('manager')}
                  className="text-xs text-emerald-700 hover:text-emerald-900 font-bold underline"
                >
                  {areaManager.signatureDataUrl ? 'Editar Assinatura' : '+ Coletar Assinatura Digital'}
                </button>
              </div>
              <p className="leading-normal text-slate-700 mt-1">
                Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-2.5 pt-1">
                <div className="border-b border-slate-400 pb-1">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">(nome legível)</span>
                  <input
                    type="text"
                    value={areaManager.name}
                    onChange={(e) => setAreaManager({ ...areaManager, name: e.target.value })}
                    className="w-full font-bold text-slate-900 bg-transparent border-0 p-0 focus:ring-0 text-xs"
                  />
                  <input
                    type="text"
                    value={areaManager.registration || ''}
                    placeholder="Cargo / Matrícula"
                    onChange={(e) => setAreaManager({ ...areaManager, registration: e.target.value })}
                    className="w-full text-[11px] text-slate-600 bg-transparent border-0 p-0 focus:ring-0"
                  />
                </div>
                <div className="border-b border-slate-400 pb-1 flex flex-col justify-end">
                  <span className="text-[10px] text-slate-500 uppercase block font-semibold">(assinatura)</span>
                  {areaManager.signatureDataUrl ? (
                    <img src={areaManager.signatureDataUrl} alt="Assinatura Gestor" className="h-9 object-contain" />
                  ) : (
                    <span className="font-mono text-xs text-slate-700 italic">
                      {areaManager.name} • {areaManager.date}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOX CONCLUSÃO (PAGE 2 DO PDF) */}
        <div className="border border-slate-400 p-4 text-xs text-slate-900 space-y-2.5 bg-slate-50/50">
          <div className="font-bold text-sm text-slate-900">Conclusão:</div>
          <p className="leading-relaxed text-justify text-slate-800">
            Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área, porém ressaltamos a obrigatoriedade da elaboração de um Procedimento Operacional Padrão (POP), APR (Análise Preliminar de Risco ou Permissão de Trabalho contemplando os riscos existentes e medidas de controle em possíveis intervenções.
          </p>

          <div className="pt-2 border-t border-slate-300 space-y-2">
            <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={actionPlanPopRequired}
                onChange={(e) => setActionPlanPopRequired(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded"
              />
              <span>Exigir Procedimento Operacional Padrão (POP) específico</span>
            </label>
            {actionPlanPopRequired && (
              <input
                type="text"
                value={actionPlanPopNotes}
                onChange={(e) => setActionPlanPopNotes(e.target.value)}
                placeholder="Ex: Elaborar POP-UISA para limpeza de tanques e drenagem..."
                className="w-full p-2 text-xs bg-white border border-slate-300 rounded"
              />
            )}

            <label className="flex items-center gap-2 font-semibold text-slate-800 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={actionPlanAprPtRequired}
                onChange={(e) => setActionPlanAprPtRequired(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded"
              />
              <span>Exigir Emissão de APR / Permissão de Trabalho (PT) convencional</span>
            </label>
            {actionPlanAprPtRequired && (
              <input
                type="text"
                value={actionPlanAprPtNotes}
                onChange={(e) => setActionPlanAprPtNotes(e.target.value)}
                placeholder="Ex: PT obrigatória para trabalhos a quente ou intervenções elétricas..."
                className="w-full p-2 text-xs bg-white border border-slate-300 rounded"
              />
            )}
          </div>
        </div>

        {/* Bottom Save & View PDF Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-300">
          <div className="text-[11px] text-slate-500">
            Documento homologado UISA • SMS-F001-REV00
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleViewPdfNow}
              className="px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs cursor-pointer shadow-xs transition-colors"
            >
              Visualizar Impressão / PDF
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-black text-xs shadow-md transition-all active:scale-95 cursor-pointer ring-2 ring-emerald-500/30 hover:ring-emerald-600"
            >
              <Save className="w-4 h-4 text-amber-300" />
              <span>Salvar Ficha Oficial</span>
            </button>
          </div>
        </div>
      </div>

      {/* Floating Action Bar - sempre visível para salvar com 1 clique */}
      <div className="fixed bottom-4 right-4 sm:right-8 z-40 flex items-center gap-2.5 bg-slate-900/95 backdrop-blur-md px-3.5 py-2.5 rounded-2xl shadow-2xl border border-slate-700">
        <button
          type="button"
          onClick={handleViewPdfNow}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
          title="Pré-visualizar laudo"
        >
          <Printer className="w-4 h-4 text-amber-300" />
          <span className="hidden sm:inline">Visualizar / Laudo</span>
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-lg transition-all active:scale-95 cursor-pointer ring-2 ring-emerald-400/40"
          title="Salvar alterações na Ficha SMS-F001"
        >
          <Save className="w-4 h-4 text-amber-300" />
          <span>Salvar Ficha Agora</span>
        </button>
      </div>

      {/* Signature Modal */}
      {signingRole && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-300 space-y-4">
            <SignatureCanvas
              label={
                signingRole === 'rt'
                  ? 'Assinatura do Responsável Técnico'
                  : signingRole === 'tst'
                  ? 'Assinatura do Técnico em Segurança do Trabalho'
                  : 'Assinatura do Gestor da Área'
              }
              roleTitle={
                signingRole === 'rt'
                  ? technicalResponsible.role
                  : signingRole === 'tst'
                  ? safetyTechnician.role
                  : areaManager.role
              }
              signature={
                signingRole === 'rt'
                  ? technicalResponsible
                  : signingRole === 'tst'
                  ? safetyTechnician
                  : areaManager
              }
              onChange={(updatedSig) => {
                const nowStr = new Date().toLocaleString('pt-BR');
                if (signingRole === 'rt') {
                  setTechnicalResponsible({ ...technicalResponsible, signatureDataUrl: updatedSig.signatureDataUrl, date: nowStr });
                } else if (signingRole === 'tst') {
                  setSafetyTechnician({ ...safetyTechnician, signatureDataUrl: updatedSig.signatureDataUrl, date: nowStr });
                } else {
                  setAreaManager({ ...areaManager, signatureDataUrl: updatedSig.signatureDataUrl, date: nowStr });
                }
                setSigningRole(null);
              }}
            />
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setSigningRole(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
