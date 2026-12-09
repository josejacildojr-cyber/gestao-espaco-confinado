/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ConfinedSpace, 
  LotoPoint, 
  GeometryType, 
  ACCESS_REASON_OPTIONS, 
  STRUCTURE_OPTIONS, 
  SIGNAGE_OPTIONS, 
  EXTERNAL_RISKS_OPTIONS, 
  UNIT_OPTIONS,
  IndividualFrequency,
  INDIVIDUAL_FREQUENCY_OPTIONS,
  ConfinedSpaceIdentificationModule
} from '../types/nr33.ts';
import { CameraCapture } from './CameraCapture.tsx';
import { SketchCanvas } from './SketchCanvas.tsx';
import { ConfinedSpaceIdentificationTab } from './ConfinedSpaceIdentificationTab.tsx';
import { 
  Save, 
  MapPin, 
  Calculator, 
  AlertTriangle, 
  ShieldCheck, 
  Lock, 
  Check, 
  Plus, 
  Trash2, 
  Compass, 
  ChevronRight, 
  ChevronLeft,
  Info,
  Calendar,
  CheckCircle2,
  XCircle,
  Eye,
  Sparkles,
  Tag,
  ArrowLeft,
  Building2,
  UserCheck,
  Briefcase,
  User,
  PlusCircle
} from 'lucide-react';

// Helper to generate smart TAG suggestions from EC Name
export const generateTagSuggestions = (ecName: string): string[] => {
  if (!ecName || !ecName.trim()) {
    return ['EC-01', 'EC-02', 'EC-03', 'EC-001', 'EC-A', 'EC-B'];
  }

  // Detect explicit number in name (e.g. "Dorna 03" or "Dorna 3")
  const numMatch = ecName.match(/\b\d+\b/);
  const foundNum = numMatch ? numMatch[0].padStart(2, '0') : null;

  const stopWords = new Set([
    'de', 'da', 'do', 'das', 'dos', 'em', 'para', 'com', 'e', 'a', 'o', 'as', 'os', 
    'um', 'uma', 'no', 'na', 'nos', 'nas', 'por', 'sobre'
  ]);
  
  const words = ecName
    .replace(/[^\w\sÀ-ÿ]/gi, ' ')
    .trim()
    .split(/\s+/)
    .filter(w => !stopWords.has(w.toLowerCase()) && isNaN(Number(w)));

  let initials = words.map(w => w[0]?.toUpperCase()).filter(Boolean).join('');
  if (!initials) initials = 'EC';

  const suggestions: string[] = [];
  if (foundNum) {
    suggestions.push(`${initials}-${foundNum}`);
    suggestions.push(`${initials}-${foundNum.padStart(3, '0')}`);
  }
  suggestions.push(`${initials}-01`);
  suggestions.push(`${initials}-02`);
  suggestions.push(`${initials}-03`);
  suggestions.push(`${initials}-001`);
  suggestions.push(`${initials}-A`);
  suggestions.push(`${initials}-B`);

  return Array.from(new Set(suggestions)).slice(0, 6);
};

export const defaultIdentificationModule: ConfinedSpaceIdentificationModule = {
  atmosphericLimits: {
    o2MinPercent: 19.5,
    o2MaxPercent: 23.0,
    lelMaxPercent: 0,
    h2sPpmLimit: 8,
    coPpmLimit: 25,
  },
  thermalCondition: 'Normal',
  environmentalRisks: {
    fisicos: ['Ruído excessivo de motores/caldeiras', 'Calor extremo / Radiação térmica'],
    quimicos: ['Vapores de etanol e fermentação', 'Gases asfixiantes (CO₂ dióxido de carbono)'],
    biologicos: ['Fungos e leveduras em dornas'],
    ergonomicos: ['Postura inadequada em espaço exíguo', 'Esforço físico contínuo em calor'],
    mecanicosAcidentes: ['Queda com diferença de nível (altura ≥ 2m)', 'Choque elétrico em painel ou cabo']
  },
  specialPermits: {
    alturaMaior2m: true,
    trabalhoAQuente: false,
    outros: false
  },
  accessPeriodicitySeason: 'Safra',
  authorizedServices: [
    { serviceName: 'Limpeza Manual', requiredWorkersCount: 2, authorized: true },
    { serviceName: 'Manutenção Mecânica', requiredWorkersCount: 2, authorized: true },
    { serviceName: 'Inspeção Visual e Espessura (Ultrassom)', requiredWorkersCount: 1, authorized: true }
  ],
  specialEquipment: {
    communication: ['Verbal', 'Rádio HT Intrinsecamente Seguro'],
    ventilation: ['Insuflador Mecânico Forçado'],
    lighting: ['Tensão Reduzida (24V)'],
    airSupplyLifeline: ['Tripé de Resgate', 'Linha de Vida Retrátil']
  },
  accessAnchorage: {
    techniques: ['BV lateral com plataforma/andaime', 'Tripé/Monopé com guincho resgatador']
  },
  requiredEpiEpc: [
    'Capacete com jugular de 3 pontos',
    'Óculos de segurança com proteção lateral',
    'Protetor auditivo tipo concha / plug',
    'Cinto tipo paraquedista com 4 pontos de ancoragem',
    'Detector de 4 gases calibrado com bump test',
    'Botina de segurança com biqueira e solado bidensidade'
  ],
  lotoDetailed: {
    valvulasABloquear: 'Válvula de alimentação de caldo/vapor com travamento por cadeado e corrente',
    necessidadeRaqueteamento: true,
    raqueteamentoDescricao: 'Flange cega classe 150# instalada a montante',
    travamentoPainelEletrico: true,
    integracaoCOI: true,
    painelEletricoTag: 'CCM-02 Gaveta 14'
  },
  safeEntrySteps: {
    lockoutFeito: true,
    drenagemDespressurizacao: true,
    testeAtmosfericoSupervisor: true,
    instalacaoExaustaoInsuflacao: true,
    iluminacao24VInstalada: true,
    liberacaoPet: true,
    autorizacaoEntrada: true
  },
  safeExitSteps: {
    desocupacaoTotal: true,
    retiradaMateriaisFerramentas: true,
    retiradaIluminacaoEquipamentos: true,
    retiradaBloqueiosLoto: true,
    baixaPetEncerramento: true
  },
  rescuePlan: {
    cenario1InteriorSemTrauma: true,
    cenario1Tecnica: 'Extratora com fita de resgate ou linha de vida retrátil pela BV',
    cenario2SuspeitaTrauma: true,
    cenario2Tecnica: 'Imobilização com colar cervical, KED, prancha e maca envelope Sked',
    cenario3TetoCostado: true,
    cenario3Tecnica: 'Sistema mecânico desmultiplicador 4:1 com tripé industrial e guincho retrátil',
    equipamentosMinimos: [
      'Corda semi-estática 11mm (50m)',
      'Fitas tubulares de ancoragem (2m)',
      'Descensor industrial com anti-pânico',
      'Polias duplas e simples de alumínio',
      'Tripé de alumínio anodizado',
      'Guincho retrátil com cabo de aço inox',
      'Maca envelope Sked / Prancha rígida'
    ],
    tempoRespostaMetaMinutos: 10,
    telefonesEmergencia: {
      equipeMedica: '2222',
      centralEmergenciaCAE: '199',
      radioCanalSST: 'Canal 03'
    }
  }
};

interface ConfinedSpaceFormProps {
  initialData?: ConfinedSpace | null;
  onSave: (space: ConfinedSpace) => void;
  onCancel: () => void;
  onGenerateReportNow: (space: ConfinedSpace) => void;
  onOpenDecharacterization?: (params: {
    company: string;
    sector: string;
    tag: string;
    location: string;
    applicant: string;
    criteria?: {
      designedForContinuousHumanOccupancy: boolean;
      hasLimitedEntryExit: boolean;
      hasDangerousAtmosphere: boolean;
      hasEngulfmentRisk: boolean;
    };
  }) => void;
}

export const ConfinedSpaceForm: React.FC<ConfinedSpaceFormProps> = ({
  initialData,
  onSave,
  onCancel,
  onGenerateReportNow,
  onOpenDecharacterization,
}) => {
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [identificationData, setIdentificationData] = useState<ConfinedSpaceIdentificationModule>(
    initialData?.identificationModule || defaultIdentificationModule
  );

  // 3 Pilares da NR 33 e Trava de Segurança
  const [evalContinuousOccupancy, setEvalContinuousOccupancy] = useState<boolean>(false);
  const [evalLimitedEntryExit, setEvalLimitedEntryExit] = useState<boolean>(true);
  const [evalDangerousAtmosphere, setEvalDangerousAtmosphere] = useState<boolean>(true);
  const [evalEngulfmentRisk, setEvalEngulfmentRisk] = useState<boolean>(false);

  // Form State
  const [id] = useState(initialData?.id || `ec-${Date.now()}`);
  const [name, setName] = useState(initialData?.name || '');
  const [multiplesQuantity, setMultiplesQuantity] = useState(initialData?.multiplesQuantity || 1);
  const [condition, setCondition] = useState<'Ativo' | 'Inativo'>(initialData?.condition || 'Ativo');
  
  // Unidade & Setor separados
  const [unit, setUnit] = useState<string>(() => {
    if (initialData?.unit) return initialData.unit;
    if (initialData?.unitSector?.includes(' - ')) {
      return initialData.unitSector.split(' - ')[0].trim();
    }
    return 'Industria';
  });
  const [sector, setSector] = useState<string>(() => {
    if (initialData?.sector) return initialData.sector;
    if (initialData?.unitSector?.includes(' - ')) {
      return initialData.unitSector.split(' - ')[1].trim();
    }
    return initialData?.unitSector || '';
  });
  const [unitSector, setUnitSector] = useState(initialData?.unitSector || '');
  const [location, setLocation] = useState(initialData?.location || '');
  const [equipmentTag, setEquipmentTag] = useState(initialData?.equipmentTag || '');
  const [surveyDate, setSurveyDate] = useState(
    initialData?.surveyDate || new Date().toISOString().split('T')[0]
  );
  const [inspectorName, setInspectorName] = useState(initialData?.inspectorName || 'José Jacildo');
  const [inspectorRegistration, setInspectorRegistration] = useState(initialData?.inspectorRegistration || 'MTE 0048219-SP');
  const [technicalResponsibleName, setTechnicalResponsibleName] = useState(initialData?.technicalResponsibleName || 'Eng. Roberto M. Guimarães');
  const [technicalResponsibleRegistration, setTechnicalResponsibleRegistration] = useState(initialData?.technicalResponsibleRegistration || 'CREA 148920/D');
  const [areaResponsibleName, setAreaResponsibleName] = useState(initialData?.areaResponsibleName || '');
  const [areaResponsibleRole, setAreaResponsibleRole] = useState(initialData?.areaResponsibleRole || '');
  const [areaManagerName, setAreaManagerName] = useState(initialData?.areaManagerName || '');
  const [areaManagerRole, setAreaManagerRole] = useState(initialData?.areaManagerRole || '');
  const [mainPhotoUrl, setMainPhotoUrl] = useState<string | undefined>(initialData?.mainPhotoUrl);

  // Conteúdo e Acesso
  const [contentPurpose, setContentPurpose] = useState(initialData?.contentPurpose || '');
  const [accessReasons, setAccessReasons] = useState<string[]>(initialData?.accessReasons || []);
  const [accessReasonOther, setAccessReasonOther] = useState(initialData?.accessReasonOther || '');
  const [accessReasonFrequencies, setAccessReasonFrequencies] = useState<Record<string, IndividualFrequency>>(
    initialData?.accessReasonFrequencies || {}
  );
  const [entryPeriodicity, setEntryPeriodicity] = useState(initialData?.entryPeriodicity || 'Mensal');
  const [chemicalInvolved, setChemicalInvolved] = useState(initialData?.chemicalInvolved ?? false);
  const [chemicalProductName, setChemicalProductName] = useState(initialData?.chemicalProductName || '');
  const [fispqLocation, setFispqLocation] = useState(initialData?.fispqLocation || '');

  // 3. Descrição, Estrutura e LOTO
  const [description, setDescription] = useState(initialData?.description || '');
  const [sketchDataUrl, setSketchDataUrl] = useState<string | undefined>(initialData?.sketchDataUrl);
  const [attachedEquipments, setAttachedEquipments] = useState(initialData?.attachedEquipments || '');
  const [isSignposted, setIsSignposted] = useState(initialData?.isSignposted ?? true);
  const [structureMaterials, setStructureMaterials] = useState<string[]>(
    initialData?.structureMaterials || ['Metal (Aço Carbono / Inox)']
  );
  const [structureMaterialOther, setStructureMaterialOther] = useState(initialData?.structureMaterialOther || '');
  const [lotoPoints, setLotoPoints] = useState<LotoPoint[]>(
    initialData?.lotoPoints || [
      { id: '1', type: 'Elétrico', checked: false, notes: '' },
      { id: '2', type: 'Mecânico', checked: false, notes: '' },
    ]
  );

  // 4. Dimensões e Características Físicas
  const [heightMeters, setHeightMeters] = useState(initialData?.heightMeters ?? 0);
  const [widthMeters, setWidthMeters] = useState(initialData?.widthMeters ?? 0);
  const [lengthMeters, setLengthMeters] = useState(initialData?.lengthMeters ?? 0);
  const [geometry, setGeometry] = useState<GeometryType>(initialData?.geometry || 'Cilíndrico Vertical');
  const [volumeM3, setVolumeM3] = useState(initialData?.volumeM3 ?? 0);
  const [isAutoVolume, setIsAutoVolume] = useState(initialData?.volumeAutoCalculated ?? true);
  const [bvUpperDiameterMeters, setBvUpperDiameterMeters] = useState(initialData?.bvUpperDiameterMeters ?? 0.6);
  const [bvLowerDiameterMeters, setBvLowerDiameterMeters] = useState(initialData?.bvLowerDiameterMeters ?? 0.6);
  const [bvQuantity, setBvQuantity] = useState(initialData?.bvQuantity ?? 1);
  const [signageTypes, setSignageTypes] = useState<string[]>(
    initialData?.signageTypes || ['PVC comum (fotoluminescente)']
  );
  const [lightingType, setLightingType] = useState(initialData?.lightingType || 'Externa');
  const [externalRisks, setExternalRisks] = useState<string[]>(initialData?.externalRisks || []);
  const [externalRisksOther, setExternalRisksOther] = useState(initialData?.externalRisksOther || '');
  
  // GPS State
  const [gpsLatitude, setGpsLatitude] = useState<number | undefined>(initialData?.gpsLatitude);
  const [gpsLongitude, setGpsLongitude] = useState<number | undefined>(initialData?.gpsLongitude);
  const [gpsAccuracyMeters, setGpsAccuracyMeters] = useState<number | undefined>(initialData?.gpsAccuracyMeters);
  const [isCapturingGps, setIsCapturingGps] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  const [generalObservations, setGeneralObservations] = useState(initialData?.generalObservations || '');

  // Auto-calculate volume when dimensions or geometry change
  useEffect(() => {
    if (!isAutoVolume) return;

    let calculated = 0;
    const h = Number(heightMeters) || 0;
    const w = Number(widthMeters) || 0;
    const l = Number(lengthMeters) || 0;

    switch (geometry) {
      case 'Retangular / Cúbico':
        calculated = h * w * l;
        break;
      case 'Cilíndrico Vertical':
      case 'Cilíndrico Horizontal': {
        // use width as diameter if set, else length
        const diameter = w > 0 ? w : l;
        const radius = diameter / 2;
        calculated = Math.PI * radius * radius * h;
        break;
      }
      case 'Cônico': {
        const diameter = w > 0 ? w : l;
        const radius = diameter / 2;
        calculated = (1 / 3) * Math.PI * radius * radius * h;
        break;
      }
      case 'Esférico': {
        const diameter = w > 0 ? w : (h > 0 ? h : l);
        const radius = diameter / 2;
        calculated = (4 / 3) * Math.PI * Math.pow(radius, 3);
        break;
      }
      default:
        calculated = h * w * l;
    }

    setVolumeM3(Number(calculated.toFixed(2)));
  }, [heightMeters, widthMeters, lengthMeters, geometry, isAutoVolume]);

  // Capture Real Smartphone GPS
  const handleCaptureGps = () => {
    setIsCapturingGps(true);
    setGpsError(null);

    if (!navigator.geolocation) {
      setGpsError('Geolocalização não é suportada neste navegador.');
      setIsCapturingGps(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setGpsLatitude(position.coords.latitude);
        setGpsLongitude(position.coords.longitude);
        setGpsAccuracyMeters(Math.round(position.coords.accuracy));
        setIsCapturingGps(false);
      },
      (error) => {
        setIsCapturingGps(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setGpsError('Permissão de GPS negada no aparelho. Habilite a localização.');
            break;
          case error.POSITION_UNAVAILABLE:
            setGpsError('Sinal de GPS indisponível no momento.');
            break;
          case error.TIMEOUT:
            setGpsError('Tempo esgotado na leitura do GPS.');
            break;
          default:
            setGpsError('Erro ao capturar coordenadas.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  // Toggle multi-select item in array
  const toggleArrayItem = (list: string[], item: string, setter: (items: string[]) => void) => {
    if (list.includes(item)) {
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  // Toggle access reason and manage its individual periodicity
  const handleToggleAccessReason = (reason: string) => {
    if (accessReasons.includes(reason)) {
      setAccessReasons(accessReasons.filter((r) => r !== reason));
      setAccessReasonFrequencies((prev) => {
        const copy = { ...prev };
        delete copy[reason];
        return copy;
      });
    } else {
      setAccessReasons([...accessReasons, reason]);
      setAccessReasonFrequencies((prev) => ({
        ...prev,
        [reason]: prev[reason] || 'mensal',
      }));
    }
  };

  const setReasonFrequency = (reason: string, freq: IndividualFrequency) => {
    setAccessReasonFrequencies((prev) => ({
      ...prev,
      [reason]: freq,
    }));
  };

  // Build full ConfinedSpace object
  const buildCurrentSpace = (): ConfinedSpace => {
    const computedUnitSector = unit && sector ? `${unit} - ${sector}` : (unit || sector || unitSector || '');
    return {
      id,
      name: name || 'Espaço Confinado sem Nome',
      multiplesQuantity: Number(multiplesQuantity) || 1,
      condition,
      unit,
      sector,
      unitSector: computedUnitSector,
      location,
      equipmentTag,
      surveyDate,
      inspectorName,
      inspectorRegistration,
      technicalResponsibleName,
      technicalResponsibleRegistration,
      areaResponsibleName,
      areaResponsibleRole,
      areaManagerName,
      areaManagerRole,
      mainPhotoUrl,
      contentPurpose,
      accessReasons,
      accessReasonOther,
      accessReasonFrequencies,
      entryPeriodicity,
      chemicalInvolved,
      chemicalProductName,
      fispqLocation,
      description,
      sketchDataUrl,
      attachedEquipments,
      isSignposted,
      structureMaterials,
      structureMaterialOther,
      lotoPoints,
      heightMeters: Number(heightMeters) || 0,
      widthMeters: Number(widthMeters) || 0,
      lengthMeters: Number(lengthMeters) || 0,
      geometry,
      volumeM3: Number(volumeM3) || 0,
      volumeAutoCalculated: isAutoVolume,
      bvUpperDiameterMeters: Number(bvUpperDiameterMeters) || 0,
      bvLowerDiameterMeters: Number(bvLowerDiameterMeters) || 0,
      bvQuantity: Number(bvQuantity) || 1,
      signageTypes,
      lightingType,
      externalRisks,
      externalRisksOther,
      gpsLatitude,
      gpsLongitude,
      gpsAccuracyMeters,
      generalObservations,
      identificationModule: identificationData,
      createdAt: initialData?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      syncStatus: 'synced',
    };
  };

  const handleSave = () => {
    const space = buildCurrentSpace();
    onSave(space);
  };

  const handleGenerateReport = () => {
    const space = buildCurrentSpace();
    onGenerateReportNow(space);
  };

  // LOTO Helpers
  const addLotoPoint = () => {
    const newLoto: LotoPoint = {
      id: `loto-${Date.now()}`,
      type: 'Elétrico',
      checked: true,
      notes: '',
    };
    setLotoPoints([...lotoPoints, newLoto]);
  };

  const removeLotoPoint = (pointId: string) => {
    setLotoPoints(lotoPoints.filter((p) => p.id !== pointId));
  };

  const updateLotoPoint = (pointId: string, updates: Partial<LotoPoint>) => {
    setLotoPoints(lotoPoints.map((p) => (p.id === pointId ? { ...p, ...updates } : p)));
  };

  return (
    <div className="pb-28">
      {/* Unified UISA Gradient Header Banner */}
      <div className="max-w-3xl mx-auto pt-4 px-4 md:px-6 no-print">
        <div className="bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] text-white p-5 sm:p-6 rounded-2xl shadow-lg border-b-4 border-[#F58220] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[10px] font-black tracking-wider uppercase bg-[#F58220] text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
                NR 33 · SISTEMA DE GESTÃO
              </span>
              <span className="text-[11px] font-bold text-emerald-200">
                UISA Bioenergia · Inventário e Laudos
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
              <PlusCircle className="w-6 h-6 text-[#F58220]" />
              <span>{initialData ? `Editar EC: ${initialData.equipmentTag || initialData.name}` : 'Novo Lançamento de Espaço Confinado'}</span>
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
              Cadastro técnico em campo, identificação unívoca por TAG, dimensões, equipe SST e análise LOTO.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Voltar / Cancelar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Top Mobile Step Navigation */}
      <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-3 mt-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {[
              { num: 1, label: '1. Equipe Técnica' },
              { num: 2, label: '2. Levantamento em Campo' },
              { num: 3, label: '3. Identificação do EC' },
              { num: 4, label: '4. Croqui & LOTO' },
            ].map((step) => (
              <button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(step.num as 1 | 2 | 3 | 4)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  activeStep === step.num
                    ? 'bg-[#007960] text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>

          <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap hidden sm:block">
            Passo {activeStep} de 4
          </div>
        </div>
      </div>

      {/* Main Form Container */}
      <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">

        {/* ============================================================== */}
        {/* PASSO 1: IDENTIFICAÇÃO DA EQUIPE TÉCNICA */}
        {/* ============================================================== */}
        {activeStep === 1 && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="p-4 sm:p-5 bg-gradient-to-br from-emerald-50 via-white to-slate-50 border-2 border-[#007960]/30 rounded-2xl shadow-xs space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#007960] text-white flex items-center justify-center shrink-0 shadow-md">
                  <UserCheck className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                    Identificação Obrigatória · NR-33 Item 33.3.1
                  </span>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 mt-1">
                    Quem é a equipe técnica responsável por este levantamento?
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Identifique os profissionais responsáveis pela elaboração técnica (SST), responsabilidade legal (RT NR-33) e acompanhamento/gestão da área antes do levantamento em campo.
                  </p>
                </div>
              </div>
            </div>

            {/* 4 Cards: Elaborador SST, RT NR-33, Responsável da Área, Gestor da Área */}
            <div className="space-y-3.5">
              {/* 1. Responsável Elaboração (SST) */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-emerald-700" />
                    <label className="block text-xs font-bold text-slate-900">
                      Responsável Elaboração (SST)
                    </label>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Elaborador do Inventário
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Nome do Responsável pela Elaboração (SST) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={inspectorName}
                      onChange={(e) => setInspectorName(e.target.value)}
                      placeholder="Ex: José Jacildo"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white font-medium text-slate-900"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Registro Profissional / Função (MTE / CFT)
                    </label>
                    <input
                      type="text"
                      value={inspectorRegistration}
                      onChange={(e) => setInspectorRegistration(e.target.value)}
                      placeholder="Ex: Téc. Seg. Trabalho · MTE 0048219-SP"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                    Data do Levantamento em Campo
                  </label>
                  <input
                    type="date"
                    value={surveyDate}
                    onChange={(e) => setSurveyDate(e.target.value)}
                    className="w-full sm:w-60 px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                  />
                </div>
              </div>

              {/* 2. Responsável Técnico de espaço confinado (SST) */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-teal-700" />
                    <label className="block text-xs font-bold text-slate-900">
                      Responsável Técnico de espaço confinado (SST)
                    </label>
                  </div>
                  <span className="text-[10px] font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                    Habilitado NR 33 (item 33.3.1)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Nome do Responsável Técnico de Espaço Confinado
                    </label>
                    <input
                      type="text"
                      value={technicalResponsibleName}
                      onChange={(e) => setTechnicalResponsibleName(e.target.value)}
                      placeholder="Ex: Carlos Eduardo Mendes / Eng. Roberto M. Guimarães"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Registro Profissional (CREA / CAU)
                    </label>
                    <input
                      type="text"
                      value={technicalResponsibleRegistration}
                      onChange={(e) => setTechnicalResponsibleRegistration(e.target.value)}
                      placeholder="Ex: CREA 148920/D · Eng. Seg. Trabalho"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* 3. Responsável da área pelo levantamento/ acompanhamento */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-blue-700" />
                    <label className="block text-xs font-bold text-slate-900">
                      Responsável da área pelo levantamento / acompanhamento
                    </label>
                  </div>
                  <span className="text-[10px] font-bold text-blue-800 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    Acompanhamento no Local
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Nome do Responsável da Área
                    </label>
                    <input
                      type="text"
                      value={areaResponsibleName}
                      onChange={(e) => setAreaResponsibleName(e.target.value)}
                      placeholder="Nome do responsável pelo acompanhamento"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Função / Cargo
                    </label>
                    <input
                      type="text"
                      value={areaResponsibleRole}
                      onChange={(e) => setAreaResponsibleRole(e.target.value)}
                      placeholder="Ex: Supervisor de Produção / Encarregado Mecânico"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Gestor da área */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-purple-700" />
                    <label className="block text-xs font-bold text-slate-900">
                      Gestor da área
                    </label>
                  </div>
                  <span className="text-[10px] font-bold text-purple-800 bg-purple-50 px-2 py-0.5 rounded border border-purple-200">
                    Gestão / Liderança
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Nome do Gestor da Área
                    </label>
                    <input
                      type="text"
                      value={areaManagerName}
                      onChange={(e) => setAreaManagerName(e.target.value)}
                      placeholder="Nome do gestor da área"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white font-medium text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Função / Cargo
                    </label>
                    <input
                      type="text"
                      value={areaManagerRole}
                      onChange={(e) => setAreaManagerRole(e.target.value)}
                      placeholder="Ex: Gerente Industrial / Coordenador da Unidade"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                    />
                  </div>
                </div>
              </div>

              {/* CTA Button to Advance to Step 2 */}
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#007960] text-white font-bold text-sm shadow-md hover:bg-[#00604c] active:scale-98 transition-all cursor-pointer"
                >
                  <span>Avançar para Levantamento em Campo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* PASSO 2: LEVANTAMENTO EM CAMPO */}
        {/* ============================================================== */}
        {activeStep === 2 && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="border-b border-slate-200 pb-2">
              <h2 className="text-base font-bold text-slate-900">2. Levantamento em Campo</h2>
              <p className="text-xs text-slate-500">Avaliação regulamentar NR-33, dados do equipamento, TAG, acesso e dimensões</p>
            </div>

            {/* AVALIAÇÃO DOS 3 PILARES DA NR 33 E ALERTA DE DESCARACTERIZAÇÃO */}
            <div className="p-4 bg-slate-50 border-2 border-slate-300 rounded-2xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded">
                    Regra de Negócio NR 33
                  </span>
                  <h3 className="text-xs font-bold text-slate-900 mt-1">
                    Avaliação dos 3 Pilares de Caracterização do Espaço Confinado
                  </h3>
                </div>
                <span className="text-[10px] text-slate-500">Itens 33.2.1 / 33.2.2</span>
              </div>

              {/* 3 Questions */}
              <div className="space-y-2 text-xs">
                {/* Pilar 1 */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200">
                  <span className="font-semibold text-slate-800">1. Foi projetado para ocupação humana contínua?</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEvalContinuousOccupancy(true)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        evalContinuousOccupancy ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvalContinuousOccupancy(false)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        !evalContinuousOccupancy ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Não
                    </button>
                  </div>
                </div>

                {/* Pilar 2 */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200">
                  <span className="font-semibold text-slate-800">2. Possui meios limitados de entrada e saída?</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEvalLimitedEntryExit(true)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        evalLimitedEntryExit ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvalLimitedEntryExit(false)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        !evalLimitedEntryExit ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Não
                    </button>
                  </div>
                </div>

                {/* Pilar 3 */}
                <div className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-200">
                  <div>
                    <span className="font-semibold text-slate-800 block">3. Existe ou possa existir atmosfera perigosa?</span>
                    <span className="text-[10px] text-slate-400">Deficiência/enriquecimento de O2, tóxicos ou LEL</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEvalDangerousAtmosphere(true)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        evalDangerousAtmosphere ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => setEvalDangerousAtmosphere(false)}
                      className={`px-2.5 py-1 rounded text-xs font-bold ${
                        !evalDangerousAtmosphere ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      Não
                    </button>
                  </div>
                </div>
              </div>

              {/* TRAVA DE SEGURANÇA E ALERTA CONDICIONAL */}
              {(!evalContinuousOccupancy || !evalLimitedEntryExit || !evalDangerousAtmosphere) && (
                <div className="pt-2 border-t border-slate-200 space-y-3">
                  <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-amber-950 text-xs flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold block">
                        ATENÇÃO: Este ambiente possui critérios para DESCARACTERIZAÇÃO como Espaço Confinado (conforme NR 33 itens 33.2.2 e 33.3.2).
                      </strong>
                      <span className="text-[11px] text-amber-800">
                        Como um ou mais pilares foram respondidos como "NÃO", avalie a trava obrigatória de engolfamento abaixo:
                      </span>
                    </div>
                  </div>

                  {/* Trava de Segurança */}
                  <div className="p-3 bg-red-50/70 border border-red-200 rounded-xl text-xs space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-red-950">
                        Existe risco de armazenagem de material com potencial para engolfar ou afogar o trabalhador?
                      </span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEvalEngulfmentRisk(true)}
                          className={`px-2.5 py-1 rounded text-xs font-bold ${
                            evalEngulfmentRisk ? 'bg-red-600 text-white' : 'bg-white text-red-700 border border-red-200'
                          }`}
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setEvalEngulfmentRisk(false)}
                          className={`px-2.5 py-1 rounded text-xs font-bold ${
                            !evalEngulfmentRisk ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
                          }`}
                        >
                          Não
                        </button>
                      </div>
                    </div>

                    {evalEngulfmentRisk ? (
                      <div className="p-2.5 bg-red-600 text-white rounded-lg text-[11px] font-semibold leading-relaxed">
                        ⛔ <strong>TRAVA DE SEGURANÇA ATIVADA (NR 33 item 33.2.2.2):</strong> O risco de engolfamento ou afogamento FORÇA a manutenção obrigatória deste local como Espaço Confinado. A descaracterização está BLOQUEADA.
                      </div>
                    ) : (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-emerald-800 font-medium">
                          ✓ Sem risco de engolfamento. Descaracterização tecnicamente autorizada.
                        </span>
                        {onOpenDecharacterization && (
                          <button
                            type="button"
                            onClick={() => {
                              onOpenDecharacterization({
                                company: 'UISA - Unidade Industrial',
                                sector: unitSector,
                                tag: equipmentTag || 'SEM-TAG',
                                location: location,
                                applicant: inspectorName || 'Técnico SST',
                                criteria: {
                                  designedForContinuousHumanOccupancy: evalContinuousOccupancy,
                                  hasLimitedEntryExit: evalLimitedEntryExit,
                                  hasDangerousAtmosphere: evalDangerousAtmosphere,
                                  hasEngulfmentRisk: evalEngulfmentRisk,
                                },
                              });
                            }}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-sm transition-all text-center"
                          >
                            Gerar Ficha de Descaracterização (SMS-F001)
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Foto Principal de Identificação */}
            <CameraCapture
              label="Foto Nº / Registro Fotográfico do Equipamento"
              sublabel="Tire uma foto frontal com a placa de identificação visível"
              photoUrl={mainPhotoUrl}
              onPhotoChange={setMainPhotoUrl}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nome do EC */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Nome do EC <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Cozedor de Massa B"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white"
                  required
                />
              </div>

              {/* TAG do Equipamento */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  TAG do Equipamento (Alfa-numérico) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={equipmentTag}
                  onChange={(e) => setEquipmentTag(e.target.value.toUpperCase())}
                  placeholder="Ex: COZ-MB-02"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 bg-white"
                  required
                />
              </div>
            </div>

            {/* TAG SUGESTÃO (Iniciais do nome do EC e numeração) */}
            <div className="p-3.5 bg-gradient-to-r from-amber-50/80 via-slate-50 to-emerald-50/80 border border-amber-200/90 rounded-2xl space-y-2.5 shadow-2xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-700 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900">TAG Sugestão</span>
                    <span className="text-[10px] text-slate-500 ml-1.5 hidden sm:inline">(Gerada a partir das iniciais do nome do EC e numeração)</span>
                  </div>
                </div>
                {equipmentTag && (
                  <span className="text-[10px] font-mono font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md border border-emerald-300 w-fit">
                    TAG Atual: {equipmentTag}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {generateTagSuggestions(name).map((sug) => {
                  const isSelected = equipmentTag === sug;
                  return (
                    <button
                      key={sug}
                      type="button"
                      onClick={() => setEquipmentTag(sug)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#007960] text-white border-[#007960] shadow-xs ring-2 ring-[#007960]/20'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-amber-50 hover:border-amber-400'
                      }`}
                    >
                      <Tag className={`w-3 h-3 ${isSelected ? 'text-amber-300' : 'text-[#F58220]'}`} />
                      <span>{sug}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-emerald-200" />}
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-slate-500">
                Toque em uma sugestão para preencher a TAG automaticamente ou digite o código alfanumérico padrão UISA acima.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {/* Quantidade de Boca de visitas */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Quantidade de Boca de visitas
                </label>
                <div className="flex items-center">
                  <span className="px-3 py-2.5 bg-slate-100 border border-r-0 border-slate-300 rounded-l-xl text-xs font-bold text-slate-500">
                    BVs
                  </span>
                  <input
                    type="number"
                    min="1"
                    value={multiplesQuantity}
                    onChange={(e) => setMultiplesQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3 py-2.5 rounded-r-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white font-medium"
                  />
                </div>
              </div>

              {/* Condição do EC */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Condição do EC
                </label>
                <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setCondition('Ativo')}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      condition === 'Ativo'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Ativo
                  </button>
                  <button
                    type="button"
                    onClick={() => setCondition('Inativo')}
                    className={`py-2 rounded-lg text-xs font-bold transition-all ${
                      condition === 'Inativo'
                        ? 'bg-red-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Inativo
                  </button>
                </div>
              </div>

              {/* Data do Levantamento */}
              <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Data do Levantamento
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={surveyDate}
                    onChange={(e) => setSurveyDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                  />
                </div>
              </div>
            </div>

            {/* SEPARAÇÃO: UNIDADE & SETOR */}
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-900">
                    Unidade <span className="text-red-500">*</span>
                  </label>
                  <span className="text-[10px] text-slate-500">Selecione a unidade operacional</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {UNIT_OPTIONS.map((opt) => {
                    const isSelected = unit === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setUnit(opt);
                          setUnitSector(`${opt}${sector ? ` - ${sector}` : ''}`);
                        }}
                        className={`px-3 py-2.5 rounded-xl text-xs font-semibold text-left border flex items-center justify-between transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-[#007960] border-[#007960] text-white shadow-sm ring-2 ring-[#007960]/20'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        <span className="leading-tight">{opt}</span>
                        {isSelected && <Check className="w-4 h-4 text-emerald-200 shrink-0 ml-1.5" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {/* Setor */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Setor <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={sector}
                    onChange={(e) => {
                      setSector(e.target.value);
                      setUnitSector(`${unit ? `${unit} - ` : ''}${e.target.value}`);
                    }}
                    placeholder="Ex: Fabricação de Açúcar, Caldeiras, Moenda..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                    required
                  />
                </div>

                {/* Localização / Local */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Localização / Local Detalhado
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Ex: Prédio da Evaporação - Piso +12m"
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                  />
                </div>
              </div>
            </div>

            {/* CONTEÚDO, FINALIDADE E CONDIÇÕES DE ACESSO (VINCULADOS DIRETAMENTE À IDENTIFICAÇÃO) */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
              {/* Conteúdo / Finalidade */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Conteúdo / Finalidade Operacional <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  value={contentPurpose}
                  onChange={(e) => setContentPurpose(e.target.value)}
                  placeholder="Ex: Cristalizar o xarope de cana, transformar a massa em açúcar sob vácuo..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white leading-relaxed"
                />
              </div>

              {/* Motivo do Acesso (Seleção Múltipla com Periodicidade Individual por Motivo) */}
              <div>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-1">
                  <label className="block text-xs font-bold text-slate-900">
                    Motivo do Acesso (Selecione todos que se aplicam):
                  </label>
                  <span className="text-[10px] text-slate-500">
                    Indique a periodicidade individual para cada motivo selecionado
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {ACCESS_REASON_OPTIONS.map((option) => {
                    const isSelected = accessReasons.includes(option);
                    const selectedFreq = accessReasonFrequencies[option] || 'mensal';
                    return (
                      <div
                        key={option}
                        className={`rounded-xl border transition-all ${
                          isSelected
                            ? 'bg-emerald-50/80 border-[#007960] shadow-2xs'
                            : 'bg-white border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleAccessReason(option)}
                          className="w-full p-2.5 flex items-center justify-between text-left min-h-[44px]"
                        >
                          <span className={`text-xs font-semibold ${isSelected ? 'text-[#007960]' : 'text-slate-800'}`}>
                            {option}
                          </span>
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ml-1.5 ${
                            isSelected ? 'bg-[#007960] border-[#007960] text-white shadow-2xs' : 'border-slate-300 bg-white'
                          }`}>
                            {isSelected && <Check className="w-3.5 h-3.5" />}
                          </div>
                        </button>

                        {/* Pergunta individual da Periodicidade para cada motivo selecionado */}
                        {isSelected && (
                          <div className="px-2.5 pb-2.5 pt-1 border-t border-emerald-100 space-y-1.5 animate-in fade-in duration-150">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-emerald-950 uppercase tracking-wider">
                                Periodicidade:
                              </span>
                              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 px-1.5 py-0.5 rounded capitalize">
                                {selectedFreq}
                              </span>
                            </div>

                            <div className="grid grid-cols-5 gap-1">
                              {INDIVIDUAL_FREQUENCY_OPTIONS.map((freq) => {
                                const isFreqActive = selectedFreq === freq;
                                return (
                                  <button
                                    key={freq}
                                    type="button"
                                    onClick={() => setReasonFrequency(option, freq)}
                                    className={`py-1.5 px-0.5 rounded-lg text-[10px] font-bold text-center border transition-all leading-tight ${
                                      isFreqActive
                                        ? 'bg-[#007960] border-[#007960] text-white shadow-xs'
                                        : 'bg-white border-emerald-200/90 text-slate-700 hover:bg-emerald-100/60'
                                    }`}
                                  >
                                    {freq}
                                  </button>
                                );
                              })}
                            </div>

                            {/* Campo de texto específico se selecionado "Outros" */}
                            {option === 'Outros' && (
                              <div className="mt-2 pt-1.5 border-t border-emerald-200/60">
                                <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                                  Especifique o outro motivo:
                                </label>
                                <input
                                  type="text"
                                  value={accessReasonOther}
                                  onChange={(e) => setAccessReasonOther(e.target.value)}
                                  placeholder="Descreva o motivo de acesso..."
                                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                                />
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Produto Químico Envolvido */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Produto Químico Envolvido no EC?</div>
                    <div className="text-[11px] text-slate-500">Reagentes, solventes, gases, desincrustantes</div>
                  </div>
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-lg">
                    <button
                      type="button"
                      onClick={() => setChemicalInvolved(true)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                        chemicalInvolved
                          ? 'bg-red-600 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Sim
                    </button>
                    <button
                      type="button"
                      onClick={() => setChemicalInvolved(false)}
                      className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${
                        !chemicalInvolved
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Não
                    </button>
                  </div>
                </div>

                {chemicalInvolved && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Qual produto químico?
                      </label>
                      <input
                        type="text"
                        value={chemicalProductName}
                        onChange={(e) => setChemicalProductName(e.target.value)}
                        placeholder="Ex: Soda Cáustica NaOH 50%, Ácido Clorídrico..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-800 mb-1">
                        Localização da FISPQ / FDS
                      </label>
                      <input
                        type="text"
                        value={fispqLocation}
                        onChange={(e) => setFispqLocation(e.target.value)}
                        placeholder="Ex: Armário de FISPQ no setor ou Link Intranet"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ============================================================== */}
            {/* DIMENSÕES, CARACTERÍSTICAS FÍSICAS, RISCOS E GPS (INCLUÍDOS NA ABA 1) */}
            {/* ============================================================== */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
              <div className="border-b border-slate-200 pb-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  Engenharia e Geometria
                </span>
                <h3 className="text-xs font-bold text-slate-900 mt-1">
                  Dimensões, Características Físicas, Riscos Adjacentes e GPS
                </h3>
                <p className="text-[11px] text-slate-500">
                  Cálculo de volume, bocas de visita, sinalização, riscos externos no raio de atuação e coordenadas do celular
                </p>
              </div>

              {/* Geometria e Cálculo de Volume */}
              <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Calculator className="w-4 h-4 text-emerald-700" />
                      <span>Geometria e Volume do Espaço Confinado</span>
                    </div>
                    <div className="text-[11px] text-slate-500">Volume crucial para dimensionamento da taxa de insuflamento de ar (m³/h)</div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-600">
                    <label className="flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isAutoVolume}
                        onChange={(e) => setIsAutoVolume(e.target.checked)}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>Cálculo Automático</span>
                    </label>
                  </div>
                </div>

                {/* Geometria Selector */}
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Geometria do Vaso / Estrutura
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                    {(
                      [
                        'Cilíndrico Vertical',
                        'Cilíndrico Horizontal',
                        'Retangular / Cúbico',
                        'Cônico',
                        'Esférico',
                        'Irregular',
                      ] as GeometryType[]
                    ).map((geom) => (
                      <button
                        key={geom}
                        type="button"
                        onClick={() => setGeometry(geom)}
                        className={`p-2 rounded-xl text-xs font-semibold text-center border transition-all ${
                          geometry === geom
                            ? 'bg-[#007960] text-white border-[#007960] shadow-sm'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {geom}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dimensions Input Strip */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Altura (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={heightMeters || ''}
                      onChange={(e) => setHeightMeters(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Largura / Ø (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={widthMeters || ''}
                      onChange={(e) => setWidthMeters(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-800 mb-1">
                      Comprimento (m)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={lengthMeters || ''}
                      onChange={(e) => setLengthMeters(parseFloat(e.target.value) || 0)}
                      placeholder="0.00"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                    />
                  </div>
                </div>

                {/* Volume Display / Manual Input */}
                <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-bold text-emerald-950 uppercase">Volume Total do EC</div>
                    <div className="text-[10px] text-emerald-700">
                      {isAutoVolume ? `Calculado via fórmula: ${geometry}` : 'Entrada manual'}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      disabled={isAutoVolume}
                      value={volumeM3 || ''}
                      onChange={(e) => setVolumeM3(parseFloat(e.target.value) || 0)}
                      className="w-24 px-2 py-1 text-right font-mono font-extrabold text-base rounded border border-emerald-300 bg-white text-emerald-950 focus:outline-none disabled:bg-emerald-100/50"
                    />
                    <span className="font-bold text-emerald-900 text-xs">m³</span>
                  </div>
                </div>
              </div>

              {/* Bocas de Visita (BVs) */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Ø BV Superior (m)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={bvUpperDiameterMeters || ''}
                    onChange={(e) => setBvUpperDiameterMeters(parseFloat(e.target.value) || 0)}
                    placeholder="0.60"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Ø BV Inferior (m)
                  </label>
                  <input
                    type="number"
                    step="0.05"
                    min="0"
                    value={bvLowerDiameterMeters || ''}
                    onChange={(e) => setBvLowerDiameterMeters(parseFloat(e.target.value) || 0)}
                    placeholder="0.60"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-800 mb-1">
                    Qtd de BVs
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={bvQuantity || ''}
                    onChange={(e) => setBvQuantity(parseInt(e.target.value) || 1)}
                    placeholder="1"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                  />
                </div>
              </div>

              {/* Tipo de Sinalização (Seleção Múltipla) */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                  Tipo de Sinalização Existente
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {SIGNAGE_OPTIONS.map((sign) => {
                    const isSelected = signageTypes.includes(sign);
                    return (
                      <button
                        key={sign}
                        type="button"
                        onClick={() => toggleArrayItem(signageTypes, sign, setSignageTypes)}
                        className={`p-2 rounded-xl text-xs font-medium text-left border flex items-center justify-between transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-[#007960] border-[#007960] text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{sign}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-emerald-200 shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Tipo de Iluminação */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Tipo de Iluminação
                </label>
                <input
                  type="text"
                  value={lightingType}
                  onChange={(e) => setLightingType(e.target.value)}
                  placeholder="Ex: Externa / Interna com luminária 24V ou Lanterna Ex à prova de explosão"
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#007960]"
                />
              </div>

              {/* Riscos Externos (Seleção Múltipla) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-800">
                    Riscos Externos Mapeados no Entorno
                  </label>
                  {externalRisks.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setExternalRisks([])}
                      className="text-[11px] font-semibold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1"
                      title="Desmarcar todos os riscos externos"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Limpar Riscos ({externalRisks.length})</span>
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {EXTERNAL_RISKS_OPTIONS.map((risk) => {
                    const isSelected = externalRisks.includes(risk);
                    return (
                      <button
                        key={risk}
                        type="button"
                        onClick={() => toggleArrayItem(externalRisks, risk, setExternalRisks)}
                        className={`p-2.5 rounded-xl text-xs font-medium text-left border flex items-center justify-between transition-all min-h-[44px] ${
                          isSelected
                            ? 'bg-red-700 border-red-800 text-white shadow-sm'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{risk}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0 ml-1" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* GEOLOCALIZAÇÃO GPS NATIVO */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-emerald-700" />
                      <span>Coordenadas Geográficas (GPS do Celular)</span>
                    </div>
                    <div className="text-[11px] text-slate-500">Mapeamento em campo no raio industrial</div>
                  </div>

                  <button
                    type="button"
                    onClick={handleCaptureGps}
                    disabled={isCapturingGps}
                    className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-white bg-[#007960] hover:bg-[#00604c] rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50"
                  >
                    <Compass className={`w-4 h-4 ${isCapturingGps ? 'animate-spin' : ''}`} />
                    <span>{isCapturingGps ? 'Lendo Satélites...' : 'Capturar GPS Atual'}</span>
                  </button>
                </div>

                {gpsError && (
                  <div className="p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                    {gpsError}
                  </div>
                )}

                {gpsLatitude && gpsLongitude ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200 font-mono">
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-sans">Latitude:</span>
                      <div className="font-bold text-slate-900">{gpsLatitude.toFixed(6)}</div>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-sans">Longitude:</span>
                      <div className="font-bold text-slate-900">{gpsLongitude.toFixed(6)}</div>
                    </div>
                    <div>
                      <span className="text-slate-400 text-[10px] uppercase font-sans">Precisão:</span>
                      <div className="font-bold text-emerald-700">±{gpsAccuracyMeters || 5} metros</div>
                    </div>
                  </div>
                ) : (
                  <div className="text-xs text-slate-400 italic text-center py-2">
                    Nenhuma coordenada GPS capturada. Toque no botão acima enquanto estiver diante do equipamento.
                  </div>
                )}
              </div>

              {/* Observações Gerais */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Observações Gerais e Recomendações
                </label>
                <textarea
                  rows={3}
                  value={generalObservations}
                  onChange={(e) => setGeneralObservations(e.target.value)}
                  placeholder="Ex: Obrigatório teste de estanqueidade e bloqueio físico com raqueteamento da linha de vapor..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#007960] bg-white"
                />
              </div>

            </div>

            {/* Step 2 Bottom Navigation Buttons */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Voltar para Equipe Técnica</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#007960] text-white font-bold text-xs shadow-md hover:bg-[#00604c] active:scale-98 transition-all cursor-pointer"
              >
                <span>Avançar para Identificação do EC</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

        {/* ============================================================== */}
        {/* PASSO 3: IDENTIFICAÇÃO DE ESPAÇO CONFINADO (5 BLOCOS NR-33) */}
        {/* ============================================================== */}
        {activeStep === 3 && (
          <ConfinedSpaceIdentificationTab
            name={name}
            equipmentTag={equipmentTag}
            condition={condition}
            unit={unit}
            sector={sector}
            location={location}
            contentPurpose={contentPurpose}
            description={description}
            structureMaterials={structureMaterials}
            heightMeters={Number(heightMeters) || 0}
            widthMeters={Number(widthMeters) || 0}
            lengthMeters={Number(lengthMeters) || 0}
            volumeM3={Number(volumeM3) || 0}
            geometry={geometry}
            bvUpperDiameterMeters={Number(bvUpperDiameterMeters) || 0}
            bvLowerDiameterMeters={Number(bvLowerDiameterMeters) || 0}
            bvQuantity={Number(bvQuantity) || 1}
            mainPhotoUrl={mainPhotoUrl}
            sketchDataUrl={sketchDataUrl}
            chemicalInvolved={chemicalInvolved}
            chemicalProductName={chemicalProductName}
            fispqLocation={fispqLocation}
            identificationData={identificationData}
            onChange={setIdentificationData}
            onGoBack={() => setActiveStep(2)}
            onAdvanceToCroqui={() => setActiveStep(4)}
          />
        )}

        {/* ============================================================== */}
        {/* PASSO 4: CROQUI TÉCNICO, DESCRIÇÃO E LOTO */}
        {/* ============================================================== */}
        {activeStep === 4 && (
          <div className="space-y-5 animate-in fade-in duration-150">
            <div className="border-b border-slate-200 pb-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-slate-900">4. Croqui Técnico Esquemático e Bloqueio LOTO</h2>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300">
                    Obrigatório
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Obrigatório abrir a câmera ou anexar a imagem do EC para elaborar o croqui técnico esquemático com os pontos de isolamento
                </p>
              </div>
            </div>

            {/* CROQUI TÉCNICO COM CÂMERA E ANEXO DE IMAGEM */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2 shadow-xs">
              <SketchCanvas
                initialDataUrl={sketchDataUrl}
                equipmentPhotoUrl={mainPhotoUrl}
                onSave={setSketchDataUrl}
                label="Croqui / Desenho Técnico do EC (Câmera ou Imagem)"
                required={true}
              />
            </div>

            {/* Descrição Técnica */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Descrição Técnica do Equipamento
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex: Vaso de pressão com calandra interna, fundo cônico, agitador..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
              />
            </div>

            {/* Equipamentos Acoplados */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Equipamentos Acoplados no EC
              </label>
              <input
                type="text"
                value={attachedEquipments}
                onChange={(e) => setAttachedEquipments(e.target.value)}
                placeholder="Ex: Agitador motorizado, bombas dosadoras, válvulas pneumáticas..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
              />
            </div>

            {/* Sinalizado? Alerta Visual */}
            <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900">O EC está sinalizado fisicamente no local?</div>
                  <div className="text-[11px] text-slate-500">Placas de advertência conforme item 33.3.2.1 da NR 33</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSignposted(true)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                      isSignposted
                        ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Sim</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsSignposted(false)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-all ${
                      !isSignposted
                        ? 'bg-red-600 border-red-700 text-white shadow-sm'
                        : 'bg-slate-50 border-slate-200 text-slate-600'
                    }`}
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Não</span>
                  </button>
                </div>
              </div>

              {!isSignposted && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-xs text-red-800">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>
                    <strong>ATENÇÃO / NÃO CONFORMIDADE:</strong> A NR 33 exige sinalização de advertência na entrada de todo EC com os dizeres: <i>"PERIGO - ESPAÇO CONFINADO - ENTRADA PERMITIDA APENAS COM PET"</i>.
                  </span>
                </div>
              )}
            </div>

            {/* Estrutura (Seleção Múltipla) */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Estrutura / Material de Construção
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {STRUCTURE_OPTIONS.map((struct) => {
                  const isSelected = structureMaterials.includes(struct);
                  return (
                    <button
                      key={struct}
                      type="button"
                      onClick={() => toggleArrayItem(structureMaterials, struct, setStructureMaterials)}
                      className={`p-2 rounded-xl text-xs font-medium text-left border flex items-center justify-between transition-all min-h-[44px] ${
                        isSelected
                          ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <span>{struct}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400 shrink-0 ml-1" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PONTOS DE LOTO / BLOQUEIO COM FOTOS */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-amber-600" />
                    <span>Pontos de LOTO / Bloqueio de Energias Perigosas</span>
                  </div>
                  <div className="text-[11px] text-slate-500">Cadastre disjuntores, válvulas e anexe fotos de evidência</div>
                </div>
                <button
                  type="button"
                  onClick={addLotoPoint}
                  className="flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Ponto</span>
                </button>
              </div>

              {/* LOTO Items List */}
              <div className="space-y-3">
                {lotoPoints.map((point, idx) => (
                  <div key={point.id} className="p-3 bg-white border border-slate-200 rounded-xl space-y-2 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-1">
                        <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                        <select
                          value={point.type}
                          onChange={(e) => updateLotoPoint(point.id, { type: e.target.value as any })}
                          className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-bold text-slate-900 bg-slate-50"
                        >
                          <option value="Elétrico">Elétrico</option>
                          <option value="Elétrico CCM">Elétrico CCM</option>
                          <option value="Mecânico">Mecânico</option>
                          <option value="Pneumático">Pneumático</option>
                          <option value="Outros">Outros</option>
                        </select>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeLotoPoint(point.id)}
                        className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remover ponto de LOTO"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={point.notes}
                      onChange={(e) => updateLotoPoint(point.id, { notes: e.target.value })}
                      placeholder="Descrição do bloqueio (Ex: Chave seccionadora CCM-02 Gaveta 14)"
                      className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />

                    {/* LOTO Photo Attachment */}
                    <div className="pt-1">
                      <CameraCapture
                        label={`Foto do Bloqueio ${point.type}`}
                        sublabel="Evidência do cadeado/etiqueta"
                        photoUrl={point.photoUrl}
                        onPhotoChange={(url) =>
                          updateLotoPoint(point.id, {
                            photoUrl: url,
                            photoDate: url ? new Date().toLocaleString('pt-BR') : undefined,
                          })
                        }
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Step 4 Bottom Navigation Buttons */}
            <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Voltar para Identificação do EC</span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#007960] text-white font-bold text-xs shadow-md hover:bg-[#00604c] active:scale-98 transition-all cursor-pointer"
              >
                <Save className="w-4 h-4 text-emerald-300" />
                <span>Salvar Cadastro do EC</span>
              </button>
            </div>

          </div>
        )}

      </div>

      {/* ============================================================== */}
      {/* FIXED MOBILE BOTTOM ACTIONS BAR (<= 15% Viewport height) */}
      {/* ============================================================== */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 no-print">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
          
          {/* Step Back or Cancel */}
          {activeStep > 1 ? (
            <button
              type="button"
              onClick={() => setActiveStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3 | 4) : 1))}
              className="flex items-center gap-1 px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[44px] cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Anterior</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onCancel}
              className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 min-h-[44px] cursor-pointer"
            >
              Cancelar
            </button>
          )}

          {/* Center Action: Save Progress Locally */}
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 active:scale-[0.98] transition-all shadow-md min-h-[44px] cursor-pointer"
          >
            <Save className="w-4 h-4 text-emerald-400" />
            <span>Salvar Ficha NR 33</span>
          </button>

          {/* Quick PDF Report Preview Button */}
          <button
            type="button"
            onClick={handleGenerateReport}
            title="Gerar e Visualizar Laudo em PDF"
            className="flex items-center gap-1 px-3 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold transition-all shadow-sm min-h-[44px] cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span className="hidden md:inline">Ver Laudo</span>
          </button>

          {/* Step Forward or Finish */}
          {activeStep === 1 ? (
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#007960] text-white text-xs font-bold hover:bg-[#00604c] min-h-[44px] shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <span>Levantamento em Campo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : activeStep === 2 ? (
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#007960] text-white text-xs font-bold hover:bg-[#00604c] min-h-[44px] shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <span>Identificação do EC</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : activeStep === 3 ? (
            <button
              type="button"
              onClick={() => setActiveStep(4)}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#007960] text-white text-xs font-bold hover:bg-[#00604c] min-h-[44px] shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <span>Croqui & LOTO</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleGenerateReport}
              className="flex items-center gap-1 px-4 py-2.5 rounded-xl bg-[#007960] text-white text-xs font-bold hover:bg-[#00604c] min-h-[44px] shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Finalizar & Laudo</span>
            </button>
          )}

        </div>
      </div>
    </div>
  );
};
