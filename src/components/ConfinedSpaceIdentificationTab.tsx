/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  AtmosphericLimits,
  ThermalCondition,
  EnvironmentalRiskMatrix,
  SpecialPermits,
  AccessPeriodicitySeason,
  AuthorizedServiceItem,
  SpecialEquipmentSystem,
  AccessAnchorageTechniques,
  LotoDetailedProcedure,
  SafeEntryStepChecklist,
  SafeExitStepChecklist,
  RescuePlanDetails,
  ConfinedSpaceIdentificationModule,
  ConditionEC,
  GeometryType
} from '../types/nr33.ts';
import {
  ShieldAlert,
  Flame,
  Wind,
  Layers,
  Wrench,
  Lock,
  LifeBuoy,
  PhoneCall,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ChevronDown,
  Info,
  Sparkles,
  Check,
  Eye,
  FileText,
  Thermometer,
  Zap,
  Activity,
  HardHat,
  Radio,
  FileCheck2,
  ArrowRight
} from 'lucide-react';

interface ConfinedSpaceIdentificationTabProps {
  // Dados sincronizados do Levantamento em Campo (Passo 2)
  name: string;
  equipmentTag: string;
  condition: ConditionEC;
  unit: string;
  sector: string;
  location: string;
  contentPurpose: string;
  description: string;
  structureMaterials: string[];
  heightMeters: number;
  widthMeters: number;
  lengthMeters: number;
  volumeM3: number;
  geometry: GeometryType;
  bvUpperDiameterMeters: number;
  bvLowerDiameterMeters: number;
  bvQuantity: number;
  mainPhotoUrl?: string;
  sketchDataUrl?: string;
  chemicalInvolved: boolean;
  chemicalProductName?: string;
  fispqLocation?: string;

  // Estado do Módulo de Identificação
  identificationData: ConfinedSpaceIdentificationModule;
  onChange: (updated: ConfinedSpaceIdentificationModule) => void;

  // Ações de navegação
  onGoBack: () => void;
  onAdvanceToCroqui: () => void;
}

const COMMON_AUTHORIZED_SERVICES = [
  'Limpeza Manual',
  'Limpeza com Hidrojato',
  'Manutenção Mecânica',
  'Reparos Elétricos',
  'Inspeção Visual e Espessura (Ultrassom)',
  'Solda Elétrica / Eletrodo Revestido',
  'Oxicorte / Corte a Quente',
  'Aplicação de Revestimento / Pintura',
  'Troca de Válvulas e Guarnições',
  'Amostragem de Resíduos'
];

const COMMON_RISKS_FISICOS = [
  'Ruído excessivo de motores/caldeiras',
  'Calor extremo / Radiação térmica',
  'Umidade elevada / Pisos escorregadios',
  'Vibração de maquinário vizinho',
  'Radiação não ionizante (solda elétrica)',
  'Iluminação deficiente'
];

const COMMON_RISKS_QUIMICOS = [
  'Vapores de etanol e fermentação',
  'Gases asfixiantes (CO₂ dióxido de carbono)',
  'Gás tóxico sulfídrico (H₂S)',
  'Monóxido de carbono (CO de queima incompleta)',
  'Vapor saturado sob pressão',
  'Poeiras combustíveis (açúcar / bagaço)',
  'Fumos metálicos de solda',
  'Produtos químicos de CIP / Soda cáustica'
];

const COMMON_RISKS_BIOLOGICOS = [
  'Fungos e leveduras em dornas',
  'Bactérias em lamas e efluentes',
  'Vírus transmitidos por vetores',
  'Infiltrações e águas estagnadas'
];

const COMMON_RISKS_ERGONOMICOS = [
  'Postura inadequada em espaço exíguo',
  'Levantamento manual de peso',
  'Esforço físico contínuo em calor',
  'Trabalho ajoelhado ou curvado prolongado',
  'Movimentos repetitivos'
];

const COMMON_RISKS_MECANICOS = [
  'Queda com diferença de nível (altura ≥ 2m)',
  'Queda de mesmo nível por piso escorregadio',
  'Choque elétrico em painel ou cabo',
  'Arranjo físico inadequado / passagens estreitas',
  'Queimaduras por caldo quente ou vapor',
  'Atropelamento ou impacto de veículos no entorno',
  'Queda de ferramentas ou peças no interior',
  'Esmagamento por partes móveis não bloqueadas'
];

const COMMON_EPI_EPC = [
  'Capacete com jugular de 3 pontos',
  'Óculos de segurança com proteção lateral',
  'Protetor auditivo tipo concha / plug',
  'Cinto tipo paraquedista com 4 pontos de ancoragem',
  'Talabarte em Y com absorvedor de impacto',
  'Trava-quedas retrátil de resgate',
  'Luvas de segurança (vaqueta / nitrílica)',
  'Botina de segurança com biqueira e solado bidensidade',
  'Respirador com filtro químico multigases',
  'Conjunto autônomo de ar respirável / Ar mandado',
  'Mascara de solda com lente adequada',
  'Detector de 4 gases calibrado com bump test'
];

export const ConfinedSpaceIdentificationTab: React.FC<ConfinedSpaceIdentificationTabProps> = ({
  name,
  equipmentTag,
  condition,
  unit,
  sector,
  location,
  contentPurpose,
  description,
  structureMaterials,
  heightMeters,
  widthMeters,
  lengthMeters,
  volumeM3,
  geometry,
  bvUpperDiameterMeters,
  bvLowerDiameterMeters,
  bvQuantity,
  mainPhotoUrl,
  sketchDataUrl,
  chemicalInvolved,
  chemicalProductName,
  fispqLocation,
  identificationData,
  onChange,
  onGoBack,
  onAdvanceToCroqui
}) => {
  // Tab states for collapsible blocks
  const [openBlocks, setOpenBlocks] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
    4: true,
    5: true
  });

  // State for PET test simulator
  const [petSimO2, setPetSimO2] = useState<number>(20.9);
  const [petSimLel, setPetSimLel] = useState<number>(0);
  const [petSimH2s, setPetSimH2s] = useState<number>(0);
  const [petSimCo, setPetSimCo] = useState<number>(0);
  const [petSimLotoChecked, setPetSimLotoChecked] = useState<boolean>(true);
  const [petSimResult, setPetSimResult] = useState<'safe' | 'blocked' | null>(null);

  const toggleBlock = (blockNum: number) => {
    setOpenBlocks(prev => ({ ...prev, [blockNum]: !prev[blockNum] }));
  };

  const updateModule = (partial: Partial<ConfinedSpaceIdentificationModule>) => {
    onChange({
      ...identificationData,
      ...partial
    });
  };

  const toggleArrayItem = (list: string[], item: string, updater: (newList: string[]) => void) => {
    if (list.includes(item)) {
      updater(list.filter(i => i !== item));
    } else {
      updater([...list, item]);
    }
  };

  // Run PET simulated validation
  const handleValidatePetSimulation = () => {
    const limits = identificationData.atmosphericLimits;
    const isO2Safe = petSimO2 >= limits.o2MinPercent && petSimO2 <= limits.o2MaxPercent;
    const isLelSafe = petSimLel <= limits.lelMaxPercent;
    const isH2sSafe = petSimH2s <= limits.h2sPpmLimit;
    const isCoSafe = petSimCo <= limits.coPpmLimit;
    const isLotoSafe = petSimLotoChecked;

    if (isO2Safe && isLelSafe && isH2sSafe && isCoSafe && isLotoSafe) {
      setPetSimResult('safe');
    } else {
      setPetSimResult('blocked');
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      
      {/* Header Banner da Aba de Identificação de Espaço Confinado */}
      <div className="p-4 sm:p-5 bg-gradient-to-br from-emerald-900 via-[#004d3c] to-[#007960] text-white rounded-2xl shadow-md border-b-4 border-[#F58220] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase tracking-wider bg-[#F58220] text-slate-950 px-2 py-0.5 rounded-full">
              NR 33 · ITEM 33.3.1 E 33.3.2
            </span>
            <span className="text-[11px] font-bold text-emerald-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
              Sincronização Ativa do Levantamento em Campo
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#F58220]" />
            <span>3. Identificação Completa de Espaço Confinado</span>
          </h2>
          <p className="text-xs text-emerald-100/90 mt-1 max-w-2xl leading-relaxed">
            Estrutura regulamentar com 5 blocos obrigatórios: dados construtivos, monitoramento atmosférico, matriz de riscos ocupacionais, LOTO e plano de resgate técnico com tempo de resposta ≤ 10 min.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <span className="text-xs font-mono font-bold bg-white/10 px-3 py-1.5 rounded-xl border border-white/20 text-white">
            TAG: {equipmentTag || 'NÃO DEFINIDO'}
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* BLOCO 1: IDENTIFICAÇÃO GERAL E DADOS CONSTRUTIVOS (SINCRONIZADO) */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => toggleBlock(1)}
          className="w-full p-4 sm:p-5 flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 transition-colors text-left border-b border-slate-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#007960] text-white flex items-center justify-center font-bold text-xs shadow-xs">
              01
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Bloco 1: Identificação Geral e Dados Construtivos
                </h3>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">
                  Sincronizado do Campo
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                TAG unívoco, status, setor, dimensões volumétricas calculadas e bocas de visita
              </p>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openBlocks[1] ? 'rotate-180' : ''}`} />
        </button>

        {openBlocks[1] && (
          <div className="p-4 sm:p-5 space-y-4 text-xs">
            {/* Grid de Dados Principais Sincronizados */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">TAG do Equipamento</span>
                <span className="text-sm font-black text-slate-900 font-mono">{equipmentTag || '—'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Status Operacional</span>
                <span className={`inline-flex items-center gap-1 font-bold text-xs px-2 py-0.5 rounded-md mt-0.5 ${
                  condition === 'Ativo' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  <span className={`w-2 h-2 rounded-full ${condition === 'Ativo' ? 'bg-emerald-600' : 'bg-red-600'}`} />
                  {condition}
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Nome do Espaço Confinado</span>
                <span className="text-xs font-bold text-slate-900 truncate block" title={name}>{name || '—'}</span>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">Unidade & Setor</span>
                <span className="text-xs font-bold text-[#007960] truncate block">{unit} - {sector || 'Geral'}</span>
              </div>
            </div>

            {/* Conteúdo / Finalidade & Descrição Estrutural */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                  Finalidade / Conteúdo Operacional
                </span>
                <p className="text-xs text-slate-800 leading-relaxed font-medium">
                  {contentPurpose || 'Não informado no levantamento'}
                </p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="text-[10px] uppercase font-bold text-slate-500 block mb-1">
                  Descrição Estrutural & Materiais
                </span>
                <p className="text-xs text-slate-800 leading-relaxed">
                  {description || `Geometria ${geometry}. Estrutura em ${structureMaterials.join(', ') || 'Aço Carbono'}.`}
                </p>
              </div>
            </div>

            {/* Dimensões Físicas & Bocas de Visita */}
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-center">
              <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-800 block">Altura (m)</span>
                <strong className="text-sm font-mono text-emerald-950">{heightMeters} m</strong>
              </div>
              <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-800 block">Largura / Ø (m)</span>
                <strong className="text-sm font-mono text-emerald-950">{widthMeters} m</strong>
              </div>
              <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                <span className="text-[10px] font-bold text-emerald-800 block">Comprimento (m)</span>
                <strong className="text-sm font-mono text-emerald-950">{lengthMeters} m</strong>
              </div>
              <div className="p-2.5 bg-[#007960] text-white rounded-xl shadow-xs">
                <span className="text-[10px] font-bold text-emerald-200 block">Volume Total (m³)</span>
                <strong className="text-base font-mono font-black">{volumeM3} m³</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-600 block">BV Superior (m)</span>
                <strong className="text-sm font-mono text-slate-900">Ø {bvUpperDiameterMeters} m</strong>
              </div>
              <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl">
                <span className="text-[10px] font-bold text-slate-600 block">Total de BVs</span>
                <strong className="text-sm font-mono text-slate-900">{bvQuantity} BV(s)</strong>
              </div>
            </div>

            {/* Previews de Fotos e Croquis */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                {mainPhotoUrl ? (
                  <img
                    src={mainPhotoUrl}
                    alt="Foto do Equipamento"
                    className="w-16 h-16 rounded-lg object-cover border border-slate-300 shadow-2xs shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold shrink-0">
                    Sem Foto
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Registro Fotográfico</span>
                  <span className="text-xs font-semibold text-slate-900">
                    {mainPhotoUrl ? '✓ Foto principal cadastrada' : 'Pendente no levantamento'}
                  </span>
                  <p className="text-[10px] text-slate-500">Utilizada para geração automática do croqui no Passo 4.</p>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                {sketchDataUrl ? (
                  <img
                    src={sketchDataUrl}
                    alt="Croqui do Equipamento"
                    className="w-16 h-16 rounded-lg object-contain bg-slate-950 border border-slate-700 shadow-2xs shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-200 flex items-center justify-center text-[10px] text-slate-400 font-bold shrink-0">
                    Sem Croqui
                  </div>
                )}
                <div>
                  <span className="text-[10px] font-bold uppercase text-slate-400 block">Croqui Técnico & LOTO</span>
                  <span className="text-xs font-semibold text-slate-900">
                    {sketchDataUrl ? '✓ Croqui técnico elaborado' : 'Elaboração no Passo 4 (Traçado Automático)'}
                  </span>
                  <p className="text-[10px] text-slate-500">Pontos de acesso e traçado de isolamento energético.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BLOCO 2: RISCOS OCUPACIONAIS E CONDIÇÕES AMBIENTAIS */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => toggleBlock(2)}
          className="w-full p-4 sm:p-5 flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 transition-colors text-left border-b border-slate-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center font-bold text-xs shadow-xs">
              02
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Bloco 2: Riscos Ocupacionais e Condições Ambientais
                </h3>
                <span className="text-[10px] font-bold bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full border border-amber-300">
                  Monitoramento & Limites
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Parâmetros atmosféricos (O₂, LEL, H₂S, CO), condições térmicas, matriz de perigos e permissões especiais
              </p>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openBlocks[2] ? 'rotate-180' : ''}`} />
        </button>

        {openBlocks[2] && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Monitoramento Atmosférico Recomendado */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-[#007960]" />
                  <span>Monitoramento Atmosférico Obrigatório (Limites de Alerta e Bloqueio)</span>
                </label>
                <span className="text-[10px] text-slate-500">NR-33 / NR-15 / ACGIH</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* O2 */}
                <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-blue-900 block">Oxigênio (O₂)</span>
                  <div className="flex items-center gap-1 font-mono text-sm font-black text-blue-950">
                    <span>19,5% a 23,0%</span>
                  </div>
                  <span className="text-[10px] text-blue-700 block">Faixa segura normal de entrada</span>
                </div>

                {/* LEL */}
                <div className="p-3 bg-red-50/70 border border-red-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-red-900 block">Explosividade (LEL)</span>
                  <div className="flex items-center gap-1 font-mono text-sm font-black text-red-950">
                    <span>0% LEL</span>
                  </div>
                  <span className="text-[10px] text-red-700 block">Bloqueio imediato se &gt; 10% LEL</span>
                </div>

                {/* H2S */}
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-amber-900 block">Gás Sulfídrico (H₂S)</span>
                  <div className="flex items-center gap-1 font-mono text-sm font-black text-amber-950">
                    <span>≤ {identificationData.atmosphericLimits.h2sPpmLimit} ppm</span>
                  </div>
                  <span className="text-[10px] text-amber-700 block">NR-15: 8 ppm / NIOSH: 10 ppm</span>
                </div>

                {/* CO */}
                <div className="p-3 bg-purple-50/70 border border-purple-200 rounded-xl space-y-1">
                  <span className="text-[10px] font-bold text-purple-900 block">Monóxido de Carbono (CO)</span>
                  <div className="flex items-center gap-1 font-mono text-sm font-black text-purple-950">
                    <span>≤ {identificationData.atmosphericLimits.coPpmLimit} ppm</span>
                  </div>
                  <span className="text-[10px] text-purple-700 block">ACGIH: 25 ppm / NR-15: 39 ppm</span>
                </div>
              </div>

              {/* Produtos Químicos de Higienização e Processo */}
              <div className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800">
                    Produtos Químicos Envolvidos / FDS (FISPQ)
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {chemicalInvolved ? 'Químicos presentes' : 'Sem químicos ativos'}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={chemicalProductName || ''}
                    placeholder="Nome do produto (Ex: Soda Cáustica CIP, Ácido Sulfúrico, Etanol 96°GL)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    readOnly
                  />
                  <input
                    type="text"
                    value={fispqLocation || ''}
                    placeholder="Localização da FDS/FISPQ (Ex: Pasta SST Almoxarifado / Servidor UISA)"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs bg-white"
                    readOnly
                  />
                </div>
              </div>
            </div>

            {/* Condições Térmicas do EC */}
            <div className="pt-2 border-t border-slate-200">
              <label className="text-xs font-black text-slate-900 block mb-1.5 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-orange-600" />
                <span>Condições Térmicas do Espaço Confinado</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Calor / Vapor', 'Frio', 'Normal'] as ThermalCondition[]).map(cond => (
                  <button
                    key={cond}
                    type="button"
                    onClick={() => updateModule({ thermalCondition: cond })}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                      identificationData.thermalCondition === cond
                        ? 'bg-[#007960] text-white border-[#007960] shadow-xs ring-2 ring-[#007960]/20'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {cond}
                  </button>
                ))}
              </div>
            </div>

            {/* Matriz de Riscos Ambientais e Fontes Geradoras */}
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <Activity className="w-4 h-4 text-[#F58220]" />
                <span>Matriz de Riscos Ambientais e Fontes Geradoras</span>
              </label>

              {/* Físicos */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 block">Riscos Físicos:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                  {COMMON_RISKS_FISICOS.map(risk => {
                    const isSel = identificationData.environmentalRisks.fisicos.includes(risk);
                    return (
                      <button
                        key={risk}
                        type="button"
                        onClick={() => {
                          const updated = isSel
                            ? identificationData.environmentalRisks.fisicos.filter(r => r !== risk)
                            : [...identificationData.environmentalRisks.fisicos, risk];
                          updateModule({
                            environmentalRisks: { ...identificationData.environmentalRisks, fisicos: updated }
                          });
                        }}
                        className={`p-2 rounded-lg text-left text-[11px] font-medium border transition-all flex items-center justify-between cursor-pointer ${
                          isSel ? 'bg-emerald-50 border-[#007960] text-[#007960] font-bold' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="truncate pr-1">{risk}</span>
                        {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Químicos */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 block">Riscos Químicos:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                  {COMMON_RISKS_QUIMICOS.map(risk => {
                    const isSel = identificationData.environmentalRisks.quimicos.includes(risk);
                    return (
                      <button
                        key={risk}
                        type="button"
                        onClick={() => {
                          const updated = isSel
                            ? identificationData.environmentalRisks.quimicos.filter(r => r !== risk)
                            : [...identificationData.environmentalRisks.quimicos, risk];
                          updateModule({
                            environmentalRisks: { ...identificationData.environmentalRisks, quimicos: updated }
                          });
                        }}
                        className={`p-2 rounded-lg text-left text-[11px] font-medium border transition-all flex items-center justify-between cursor-pointer ${
                          isSel ? 'bg-amber-50 border-amber-600 text-amber-900 font-bold' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="truncate pr-1">{risk}</span>
                        {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mecânicos & Acidentes */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-slate-700 block">Riscos de Acidentes & Mecânicos:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                  {COMMON_RISKS_MECANICOS.map(risk => {
                    const isSel = identificationData.environmentalRisks.mecanicosAcidentes.includes(risk);
                    return (
                      <button
                        key={risk}
                        type="button"
                        onClick={() => {
                          const updated = isSel
                            ? identificationData.environmentalRisks.mecanicosAcidentes.filter(r => r !== risk)
                            : [...identificationData.environmentalRisks.mecanicosAcidentes, risk];
                          updateModule({
                            environmentalRisks: { ...identificationData.environmentalRisks, mecanicosAcidentes: updated }
                          });
                        }}
                        className={`p-2 rounded-lg text-left text-[11px] font-medium border transition-all flex items-center justify-between cursor-pointer ${
                          isSel ? 'bg-red-50 border-red-600 text-red-900 font-bold' : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="truncate pr-1">{risk}</span>
                        {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Permissões Especiais Requeridas */}
            <div className="pt-2 border-t border-slate-200">
              <label className="text-xs font-black text-slate-900 block mb-1.5">
                Permissões Especiais Requeridas (Trabalhos Conexos)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => updateModule({
                    specialPermits: {
                      ...identificationData.specialPermits,
                      alturaMaior2m: !identificationData.specialPermits.alturaMaior2m
                    }
                  })}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    identificationData.specialPermits.alturaMaior2m
                      ? 'bg-[#007960] text-white border-[#007960] shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <span>Trabalho em Altura (≥ 2m)</span>
                  {identificationData.specialPermits.alturaMaior2m && <Check className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => updateModule({
                    specialPermits: {
                      ...identificationData.specialPermits,
                      trabalhoAQuente: !identificationData.specialPermits.trabalhoAQuente
                    }
                  })}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    identificationData.specialPermits.trabalhoAQuente
                      ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <span>Trabalho a Quente (Solda/Oxicorte)</span>
                  {identificationData.specialPermits.trabalhoAQuente && <Check className="w-4 h-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => updateModule({
                    specialPermits: {
                      ...identificationData.specialPermits,
                      outros: !identificationData.specialPermits.outros
                    }
                  })}
                  className={`p-2.5 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    identificationData.specialPermits.outros
                      ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  <span>Outros Procedimentos Especiais</span>
                  {identificationData.specialPermits.outros && <Check className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BLOCO 3: ATIVIDADES AUTORIZADAS, RECURSOS E EQUIPE */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => toggleBlock(3)}
          className="w-full p-4 sm:p-5 flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 transition-colors text-left border-b border-slate-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              03
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Bloco 3: Atividades Autorizadas, Recursos e Equipe
                </h3>
                <span className="text-[10px] font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full border border-teal-200">
                  Safra & Entressafra
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Periodicidade de acesso, serviços previstos, sistemas de ventilação/comunicação e matriz de EPI/EPC
              </p>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openBlocks[3] ? 'rotate-180' : ''}`} />
        </button>

        {openBlocks[3] && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Periodicidade de Acesso */}
            <div>
              <label className="text-xs font-black text-slate-900 block mb-1.5">
                Periodicidade do Acesso ao Espaço Confinado
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['Safra', 'Entressafra', 'Eventual'] as AccessPeriodicitySeason[]).map(season => (
                  <button
                    key={season}
                    type="button"
                    onClick={() => updateModule({ accessPeriodicitySeason: season })}
                    className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-center cursor-pointer ${
                      identificationData.accessPeriodicitySeason === season
                        ? 'bg-[#007960] text-white border-[#007960] shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {season}
                  </button>
                ))}
              </div>
            </div>

            {/* Tipos de Serviços Previstos & Executantes Necessários */}
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <Wrench className="w-4 h-4 text-[#007960]" />
                <span>Tipos de Serviços Previstos (com seleção de executantes necessários)</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COMMON_AUTHORIZED_SERVICES.map(service => {
                  const item = identificationData.authorizedServices.find(s => s.serviceName === service);
                  const isAuth = item?.authorized ?? false;
                  const count = item?.requiredWorkersCount ?? 2;

                  return (
                    <div
                      key={service}
                      className={`p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                        isAuth ? 'bg-emerald-50/80 border-[#007960]' : 'bg-white border-slate-200'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...identificationData.authorizedServices];
                          const idx = updated.findIndex(s => s.serviceName === service);
                          if (idx >= 0) {
                            updated[idx].authorized = !updated[idx].authorized;
                          } else {
                            updated.push({ serviceName: service, requiredWorkersCount: 2, authorized: true });
                          }
                          updateModule({ authorizedServices: updated });
                        }}
                        className="flex items-center gap-2 text-left flex-1 cursor-pointer"
                      >
                        <div className={`w-4 h-4 rounded flex items-center justify-center border text-white ${
                          isAuth ? 'bg-[#007960] border-[#007960]' : 'border-slate-300 bg-white'
                        }`}>
                          {isAuth && <Check className="w-3 h-3" />}
                        </div>
                        <span className={`text-xs font-bold ${isAuth ? 'text-[#007960]' : 'text-slate-800'}`}>
                          {service}
                        </span>
                      </button>

                      {isAuth && (
                        <div className="flex items-center gap-1 shrink-0">
                          <span className="text-[10px] text-slate-500 font-semibold">Executantes:</span>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={count}
                            onChange={(e) => {
                              const val = Math.max(1, parseInt(e.target.value) || 1);
                              const updated = [...identificationData.authorizedServices];
                              const idx = updated.findIndex(s => s.serviceName === service);
                              if (idx >= 0) {
                                updated[idx].requiredWorkersCount = val;
                              }
                              updateModule({ authorizedServices: updated });
                            }}
                            className="w-12 px-1.5 py-0.5 rounded border border-slate-300 text-xs font-mono font-bold text-center bg-white"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sistemas e Equipamentos Especiais */}
            <div className="pt-2 border-t border-slate-200 space-y-3">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-purple-600" />
                <span>Sistemas e Equipamentos Especiais</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Comunicação */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-800 block">Comunicação</span>
                  {['Verbal', 'Rádio HT Intrinsecamente Seguro'].map(opt => (
                    <label key={opt} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={identificationData.specialEquipment.communication.includes(opt)}
                        onChange={() => {
                          const list = identificationData.specialEquipment.communication;
                          const updated = list.includes(opt) ? list.filter(i => i !== opt) : [...list, opt];
                          updateModule({
                            specialEquipment: { ...identificationData.specialEquipment, communication: updated }
                          });
                        }}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>

                {/* Ventilação */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-800 block">Ventilação / Exaustão</span>
                  {['Insuflador Mecânico Forçado', 'Exaustor de Vapores'].map(opt => (
                    <label key={opt} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={identificationData.specialEquipment.ventilation.includes(opt)}
                        onChange={() => {
                          const list = identificationData.specialEquipment.ventilation;
                          const updated = list.includes(opt) ? list.filter(i => i !== opt) : [...list, opt];
                          updateModule({
                            specialEquipment: { ...identificationData.specialEquipment, ventilation: updated }
                          });
                        }}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>

                {/* Iluminação */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-800 block">Iluminação de Segurança</span>
                  {['Tensão Reduzida (24V)', 'À Prova de Explosão (Ex)', 'Refletores Externos'].map(opt => (
                    <label key={opt} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={identificationData.specialEquipment.lighting.includes(opt)}
                        onChange={() => {
                          const list = identificationData.specialEquipment.lighting;
                          const updated = list.includes(opt) ? list.filter(i => i !== opt) : [...list, opt];
                          updateModule({
                            specialEquipment: { ...identificationData.specialEquipment, lighting: updated }
                          });
                        }}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>

                {/* Ar Mandado / Resgate */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-800 block">Ar Mandado & Linha de Vida</span>
                  {['Sistema de Ar Mandado', 'Linha de Vida Retrátil', 'Tripé de Resgate'].map(opt => (
                    <label key={opt} className="flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={identificationData.specialEquipment.airSupplyLifeline.includes(opt)}
                        onChange={() => {
                          const list = identificationData.specialEquipment.airSupplyLifeline;
                          const updated = list.includes(opt) ? list.filter(i => i !== opt) : [...list, opt];
                          updateModule({
                            specialEquipment: { ...identificationData.specialEquipment, airSupplyLifeline: updated }
                          });
                        }}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* EPIs e EPCs Obrigatórios */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <HardHat className="w-4 h-4 text-emerald-700" />
                <span>EPIs e EPCs Obrigatórios por Atividade</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5">
                {COMMON_EPI_EPC.map(epi => {
                  const isSel = identificationData.requiredEpiEpc.includes(epi);
                  return (
                    <button
                      key={epi}
                      type="button"
                      onClick={() => toggleArrayItem(
                        identificationData.requiredEpiEpc,
                        epi,
                        (list) => updateModule({ requiredEpiEpc: list })
                      )}
                      className={`p-2 rounded-lg text-left text-[11px] font-medium border transition-all flex items-center justify-between cursor-pointer ${
                        isSel ? 'bg-emerald-50 border-[#007960] text-[#007960] font-bold' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="truncate pr-1">{epi}</span>
                      {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BLOCO 4: PROCEDIMENTOS DE SEGURANÇA E LOTO */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => toggleBlock(4)}
          className="w-full p-4 sm:p-5 flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 transition-colors text-left border-b border-slate-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              04
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Bloco 4: Procedimentos de Segurança e LOTO (Lockout / Tagout)
                </h3>
                <span className="text-[10px] font-bold bg-red-100 text-red-800 px-2 py-0.5 rounded-full border border-red-300">
                  Isolamento & COI
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Bloqueio elétrico/mecânico, raqueteamento de linhas, integração COI e passo a passo de entrada segura
              </p>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openBlocks[4] ? 'rotate-180' : ''}`} />
        </button>

        {openBlocks[4] && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Bloqueio Mecânico, Raqueteamento e Integração COI */}
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-red-600" />
                <span>Etapas de Bloqueio Mecânico, Elétrico e Raqueteamento</span>
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[11px] font-bold text-slate-800 block">Válvulas e Raqueteamento Físico</span>
                  <textarea
                    rows={2}
                    value={identificationData.lotoDetailed.valvulasABloquear}
                    onChange={(e) => updateModule({
                      lotoDetailed: { ...identificationData.lotoDetailed, valvulasABloquear: e.target.value }
                    })}
                    placeholder="Identificação das válvulas a travar com cadeado e flanges cegas a raquetear..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <label className="flex items-center gap-2 text-xs font-bold text-red-900 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={identificationData.lotoDetailed.necessidadeRaqueteamento}
                      onChange={(e) => updateModule({
                        lotoDetailed: { ...identificationData.lotoDetailed, necessidadeRaqueteamento: e.target.checked }
                      })}
                      className="rounded text-red-600 focus:ring-red-500"
                    />
                    <span>Raqueteamento físico obrigatório com flange cega</span>
                  </label>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                  <span className="text-[11px] font-bold text-slate-800 block">Painel Elétrico CCM & COI</span>
                  <input
                    type="text"
                    value={identificationData.lotoDetailed.painelEletricoTag || ''}
                    onChange={(e) => updateModule({
                      lotoDetailed: { ...identificationData.lotoDetailed, painelEletricoTag: e.target.value }
                    })}
                    placeholder="TAG do Painel / CCM (Ex: CCM-02 Gaveta 14)"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <div className="space-y-1">
                    <label className="flex items-center gap-2 text-xs font-bold text-slate-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={identificationData.lotoDetailed.travamentoPainelEletrico}
                        onChange={(e) => updateModule({
                          lotoDetailed: { ...identificationData.lotoDetailed, travamentoPainelEletrico: e.target.checked }
                        })}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>Travamento com cadeado e garra no disjuntor</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs font-bold text-blue-900 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={identificationData.lotoDetailed.integracaoCOI}
                        onChange={(e) => updateModule({
                          lotoDetailed: { ...identificationData.lotoDetailed, integracaoCOI: e.target.checked }
                        })}
                        className="rounded text-blue-600 focus:ring-blue-500"
                      />
                      <span>Integração no sistema informatizado COI UISA</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* Passo a Passo de Entrada Segura (Checklist Sequencial) */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#007960]" />
                <span>Passo a Passo de Entrada Segura (Checklist Sequencial)</span>
              </label>

              <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {[
                  { key: 'lockoutFeito', label: '1. Lockout / Tagout concluído com garra e cadeados' },
                  { key: 'drenagemDespressurizacao', label: '2. Drenagem, despressurização e teste de estanqueidade' },
                  { key: 'testeAtmosfericoSupervisor', label: '3. Avaliação atmosférica (O₂, LEL, H₂S, CO) pelo Supervisor' },
                  { key: 'instalacaoExaustaoInsuflacao', label: '4. Instalação e acionamento de exaustão/insuflação contínua' },
                  { key: 'iluminacao24VInstalada', label: '5. Instalação de iluminação de segurança 24V ou lanterna Ex' },
                  { key: 'liberacaoPet', label: '6. Emissão e validação presencial da PET pelo Supervisor de Entrada' },
                  { key: 'autorizacaoEntrada', label: '7. Entrada autorizada com permanência ininterrupta do Vigia na BV' }
                ].map((step, idx) => {
                  const isChecked = (identificationData.safeEntrySteps as any)[step.key];
                  return (
                    <label
                      key={step.key}
                      className={`flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer ${
                        isChecked ? 'bg-emerald-50 border-emerald-300 text-emerald-950 font-bold' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => updateModule({
                          safeEntrySteps: {
                            ...identificationData.safeEntrySteps,
                            [step.key]: e.target.checked
                          }
                        })}
                        className="rounded text-[#007960] focus:ring-[#007960]"
                      />
                      <span>{step.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Passo a Passo para Conclusão do Trabalho */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-purple-700" />
                <span>Passo a Passo para Conclusão do Trabalho (Checklist de Encerramento)</span>
              </label>

              <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border border-slate-200">
                {[
                  { key: 'desocupacaoTotal', label: '1. Desocupação total de trabalhadores do interior do EC' },
                  { key: 'retiradaMateriaisFerramentas', label: '2. Retirada de todas as ferramentas, sobras e resíduos' },
                  { key: 'retiradaIluminacaoEquipamentos', label: '3. Retirada de luminárias 24V, cabos e mangueiras' },
                  { key: 'retiradaBloqueiosLoto', label: '4. Remoção de flanges cegas/raquetes e desbloqueio LOTO' },
                  { key: 'baixaPetEncerramento', label: '5. Fechamento das BVs e baixa formal da PET no sistema' }
                ].map(step => {
                  const isChecked = (identificationData.safeExitSteps as any)[step.key];
                  return (
                    <label
                      key={step.key}
                      className={`flex items-center gap-2 p-2 rounded-lg border transition-all cursor-pointer ${
                        isChecked ? 'bg-purple-50 border-purple-300 text-purple-950 font-bold' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => updateModule({
                          safeExitSteps: {
                            ...identificationData.safeExitSteps,
                            [step.key]: e.target.checked
                          }
                        })}
                        className="rounded text-purple-600 focus:ring-purple-500"
                      />
                      <span>{step.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* BLOCO 5: PLANO DE RESGATE E EMERGÊNCIA */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={() => toggleBlock(5)}
          className="w-full p-4 sm:p-5 flex items-center justify-between bg-slate-50 hover:bg-slate-100/80 transition-colors text-left border-b border-slate-200"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-orange-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              05
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-slate-900">
                  Bloco 5: Plano de Resgate e Emergência (Meta ≤ 10 min)
                </h3>
                <span className="text-[10px] font-bold bg-orange-100 text-orange-900 px-2 py-0.5 rounded-full border border-orange-300">
                  Resposta Rápida UISA
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                3 cenários pré-mapeados, inventário de equipamentos de resgate e ramais de acionamento imediato
              </p>
            </div>
          </div>
          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${openBlocks[5] ? 'rotate-180' : ''}`} />
        </button>

        {openBlocks[5] && (
          <div className="p-4 sm:p-5 space-y-5 text-xs">
            {/* Cenários Pré-mapeados de Resgate */}
            <div className="space-y-3">
              <label className="text-xs font-black text-slate-900 block flex items-center gap-1.5">
                <LifeBuoy className="w-4 h-4 text-orange-600" />
                <span>Cenários Pré-mapeados de Resgate Técnico</span>
              </label>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {/* Cenário 1 */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-900">Cenário 1: Sem Trauma</span>
                    <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.5 rounded">BV Lateral</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Vítima consciente ou retirada direta pelo interior da BV sem trauma estrutural.
                  </p>
                  <input
                    type="text"
                    value={identificationData.rescuePlan.cenario1Tecnica}
                    onChange={(e) => updateModule({
                      rescuePlan: { ...identificationData.rescuePlan, cenario1Tecnica: e.target.value }
                    })}
                    placeholder="Técnica: Extratora com fita ou linha de vida..."
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-[11px] bg-white font-medium"
                  />
                </div>

                {/* Cenário 2 */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-900">Cenário 2: Suspeita Trauma</span>
                    <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">KED / Sked</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Imobilização cervical com colar, uso de KED, prancha e remoção em maca envelope.
                  </p>
                  <input
                    type="text"
                    value={identificationData.rescuePlan.cenario2Tecnica}
                    onChange={(e) => updateModule({
                      rescuePlan: { ...identificationData.rescuePlan, cenario2Tecnica: e.target.value }
                    })}
                    placeholder="Técnica: Içamento vertical com maca envelope..."
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-[11px] bg-white font-medium"
                  />
                </div>

                {/* Cenário 3 */}
                <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-900">Cenário 3: Teto / Costado</span>
                    <span className="text-[9px] bg-red-100 text-red-800 font-bold px-1.5 py-0.5 rounded">Tripé & Cordas</span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Retirada por abertura superior ou costado com sistema mecânico 4:1 e tripé industrial.
                  </p>
                  <input
                    type="text"
                    value={identificationData.rescuePlan.cenario3Tecnica}
                    onChange={(e) => updateModule({
                      rescuePlan: { ...identificationData.rescuePlan, cenario3Tecnica: e.target.value }
                    })}
                    placeholder="Técnica: Sistema desmultiplicador 4:1 com freio..."
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 text-[11px] bg-white font-medium"
                  />
                </div>
              </div>
            </div>

            {/* Equipamentos Mínimos de Resgate */}
            <div className="pt-2 border-t border-slate-200 space-y-2">
              <label className="text-xs font-black text-slate-900 block">
                Kit de Resgate Técnico Obrigatório
              </label>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {[
                  'Corda semi-estática 11mm (50m)',
                  'Fitas tubulares de ancoragem (2m)',
                  'Descensor industrial com anti-pânico',
                  'Polias duplas e simples de alumínio',
                  'Mosquetões de aço com trava tripla',
                  'Tripé de alumínio anodizado',
                  'Guincho retrátil com cabo de aço inox',
                  'Maca envelope Sked / Prancha rígida'
                ].map(eq => {
                  const isSel = identificationData.rescuePlan.equipamentosMinimos.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => toggleArrayItem(
                        identificationData.rescuePlan.equipamentosMinimos,
                        eq,
                        (list) => updateModule({
                          rescuePlan: { ...identificationData.rescuePlan, equipamentosMinimos: list }
                        })
                      )}
                      className={`p-2 rounded-lg text-left text-[11px] font-medium border transition-all flex items-center justify-between cursor-pointer ${
                        isSel ? 'bg-orange-50 border-orange-500 text-orange-950 font-bold' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <span className="truncate pr-1">{eq}</span>
                      {isSel && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Fluxograma de Acionamento & Discagem Rápida */}
            <div className="p-3.5 bg-gradient-to-r from-red-50 via-orange-50 to-amber-50 border border-red-200 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-red-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <PhoneCall className="w-4 h-4 text-red-600" />
                  <span className="text-xs font-black text-red-950 uppercase">
                    Fluxograma de Acionamento de Emergência (UISA Bioenergia)
                  </span>
                </div>
                <span className="text-[11px] font-black text-red-700 bg-white px-2 py-0.5 rounded-md border border-red-200">
                  Meta de Resposta: ≤ {identificationData.rescuePlan.tempoRespostaMetaMinutos} minutos
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {/* Equipe Médica */}
                <a
                  href={`tel:${identificationData.rescuePlan.telefonesEmergencia.equipeMedica}`}
                  className="p-3 bg-white rounded-xl border border-red-300 hover:border-red-500 flex items-center justify-between transition-all shadow-2xs group"
                >
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Ambulatório / Médico</span>
                    <strong className="text-sm font-black text-slate-900 group-hover:text-red-600">
                      Ramal {identificationData.rescuePlan.telefonesEmergencia.equipeMedica}
                    </strong>
                  </div>
                  <PhoneCall className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                </a>

                {/* Central de Emergência CAE */}
                <a
                  href={`tel:${identificationData.rescuePlan.telefonesEmergencia.centralEmergenciaCAE}`}
                  className="p-3 bg-white rounded-xl border border-red-300 hover:border-red-500 flex items-center justify-between transition-all shadow-2xs group"
                >
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Central Emergência CAE</span>
                    <strong className="text-sm font-black text-slate-900 group-hover:text-red-600">
                      Ramal {identificationData.rescuePlan.telefonesEmergencia.centralEmergenciaCAE}
                    </strong>
                  </div>
                  <PhoneCall className="w-4 h-4 text-red-500 group-hover:scale-110 transition-transform" />
                </a>

                {/* Rádio SST */}
                <div className="p-3 bg-white rounded-xl border border-red-300 flex items-center justify-between shadow-2xs">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 block">Rádio HT Segurança</span>
                    <strong className="text-sm font-black text-slate-900">
                      {identificationData.rescuePlan.telefonesEmergencia.radioCanalSST}
                    </strong>
                  </div>
                  <Radio className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
            </div>

            {/* Simulador de Validação de PET (Alerta de Bloqueio Obrigatório) */}
            <div className="p-4 bg-slate-900 text-white rounded-xl space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    Simulador de Validação e Liberação de PET (Requisito 4)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-emerald-300">Trava Ativa</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-slate-900">
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">O₂ Medido (%)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={petSimO2}
                    onChange={(e) => setPetSimO2(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 rounded bg-slate-800 text-white font-mono text-xs border border-slate-700"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">LEL Medido (%)</label>
                  <input
                    type="number"
                    step="1"
                    value={petSimLel}
                    onChange={(e) => setPetSimLel(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 rounded bg-slate-800 text-white font-mono text-xs border border-slate-700"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">H₂S Medido (ppm)</label>
                  <input
                    type="number"
                    step="1"
                    value={petSimH2s}
                    onChange={(e) => setPetSimH2s(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 rounded bg-slate-800 text-white font-mono text-xs border border-slate-700"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-400 block mb-0.5">CO Medido (ppm)</label>
                  <input
                    type="number"
                    step="1"
                    value={petSimCo}
                    onChange={(e) => setPetSimCo(parseFloat(e.target.value) || 0)}
                    className="w-full px-2 py-1 rounded bg-slate-800 text-white font-mono text-xs border border-slate-700"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1 flex items-end">
                  <button
                    type="button"
                    onClick={handleValidatePetSimulation}
                    className="w-full px-3 py-1.5 rounded bg-[#F58220] hover:bg-orange-600 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
                  >
                    Testar Validação
                  </button>
                </div>
              </div>

              {/* Resultado da Validação */}
              {petSimResult && (
                <div className={`p-3 rounded-lg text-xs font-bold flex items-center gap-2 ${
                  petSimResult === 'safe'
                    ? 'bg-emerald-950/80 border border-emerald-500 text-emerald-200'
                    : 'bg-red-950/80 border border-red-500 text-red-200'
                }`}>
                  {petSimResult === 'safe' ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>AUTORIZADO: Medições atmosféricas dentro dos limites seguros e LOTO checado. Liberação de PET autorizada.</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
                      <span>BLOQUEIO DE PET ATIVADO: Medições atmosféricas fora dos limites tolerados ou bloqueio incompleto. Entrada Proibida!</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Navigation Footer Inside Tab */}
      <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200">
        <button
          type="button"
          onClick={onGoBack}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          <span>Voltar para Levantamento em Campo</span>
        </button>

        <button
          type="button"
          onClick={onAdvanceToCroqui}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#007960] text-white font-bold text-xs shadow-md hover:bg-[#00604c] active:scale-98 transition-all cursor-pointer"
        >
          <span>Avançar para Croqui Técnico & LOTO</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

    </div>
  );
};
