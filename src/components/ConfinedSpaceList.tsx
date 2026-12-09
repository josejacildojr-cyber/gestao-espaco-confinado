/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ConfinedSpace } from '../types/nr33.ts';
import { ConfirmModal } from './ConfirmModal.tsx';
import { GovernanceDocumentTabs } from './GovernanceDocumentTabs.tsx';
import { GasMeterControl } from './GasMeterControl.tsx';
import { getGasMeterMovements, calculateElapsed } from '../services/gasMeterStorage.ts';
import { getStoredDecharacterizations, importMultipleSpaces } from '../services/storage.ts';
import { 
  exportSpacesToExcel, 
  downloadSpacesTemplateExcel, 
  parseSpacesFromExcel 
} from '../services/excelService.ts';
import { 
  Plus, 
  Search, 
  FileText, 
  Edit2, 
  Trash2, 
  Copy, 
  MapPin, 
  Lock, 
  CheckCircle2, 
  XCircle, 
  Layers, 
  Download, 
  Upload, 
  RefreshCw,
  Box,
  AlertTriangle,
  FileCheck,
  History,
  Building2,
  Factory,
  Tractor,
  Wrench,
  Fuel,
  Package,
  Filter,
  Check,
  Gauge,
  Flame,
  Radio,
  FileSpreadsheet
} from 'lucide-react';

interface ConfinedSpaceListProps {
  spaces: ConfinedSpace[];
  onAddNew: () => void;
  onEdit: (space: ConfinedSpace) => void;
  onViewReport: (space: ConfinedSpace) => void;
  onDelete: (id: string) => void;
  onDuplicate: (space: ConfinedSpace) => void;
  onExportJSON: () => void;
  onImportJSON: (file: File) => void;
  onResetSeedData: () => void;
  onOpenSpecs: () => void;
  onOpenDecharacterizationList?: () => void;
  onOpenDecharacterizationForm?: () => void;
  onOpenRevisionHistory?: (initialTab?: 'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao') => void;
  onClearAll?: () => void;
}

export const ConfinedSpaceList: React.FC<ConfinedSpaceListProps> = ({
  spaces,
  onAddNew,
  onEdit,
  onViewReport,
  onDelete,
  onDuplicate,
  onExportJSON,
  onImportJSON,
  onResetSeedData,
  onOpenSpecs,
  onOpenDecharacterizationList,
  onOpenDecharacterizationForm,
  onOpenRevisionHistory,
  onClearAll,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCondition, setFilterCondition] = useState<'All' | 'Ativo' | 'Inativo'>('All');
  const [selectedUnit, setSelectedUnit] = useState<string>('All');
  const [filterSector, setFilterSector] = useState<string>('All');
  const [itemToDelete, setItemToDelete] = useState<{ id: string; name: string; tag: string } | null>(null);
  const [showClearAllModal, setShowClearAllModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  // Mapeamento automático de fotos anexadas nas Fichas de Descaracterização
  const decharPhotoMap = useMemo(() => {
    try {
      const dechars = getStoredDecharacterizations();
      const map: Record<string, string> = {};
      dechars.forEach((d) => {
        const photo = d.photo1Url || d.photo2Url;
        if (photo) {
          if (d.equipmentTag) {
            const clean = d.equipmentTag.toLowerCase().replace(/[^a-z0-9]/g, '');
            map[clean] = photo;
          }
          if (d.confinedSpaceId) {
            map[d.confinedSpaceId] = photo;
          }
        }
      });
      return map;
    } catch {
      return {};
    }
  }, [spaces]);

  // Operational units mapping matching Revision History
  const OPERATIONAL_UNITS = [
    {
      key: 'All',
      label: 'Todas as Unidades',
      sublabel: 'Visão Geral UISA',
      icon: Layers,
    },
    {
      key: 'ADM',
      label: 'Adm',
      sublabel: 'Administrativo',
      icon: Building2,
    },
    {
      key: 'Industria',
      label: 'Indústria',
      sublabel: 'Açúcar & Etanol',
      icon: Factory,
    },
    {
      key: 'Agrícola',
      label: 'Agrícola',
      sublabel: 'Vinhaça & Pivôs',
      icon: Tractor,
    },
    {
      key: 'GMA',
      label: 'GMA',
      sublabel: 'Manut. Automotiva',
      icon: Wrench,
    },
    {
      key: 'Posto de combustível',
      label: 'Posto Combustível',
      sublabel: 'Tanques & Sumps',
      icon: Fuel,
    },
    {
      key: 'Unidade de empacotamento',
      label: 'Empacotamento',
      sublabel: 'Silos & Big Bags',
      icon: Package,
    },
  ] as const;

  const getSpaceUnit = (space: ConfinedSpace): string => {
    if (space.unit) return space.unit;
    if (space.unitSector && space.unitSector.includes(' - ')) {
      return space.unitSector.split(' - ')[0].trim();
    }
    const text = `${space.unitSector || ''} ${space.location || ''} ${space.name || ''}`.toLowerCase();
    if (text.includes('posto') || text.includes('diesel') || text.includes('arla') || text.includes('gasolina') || text.includes('tanque')) return 'Posto de combustível';
    if (text.includes('empacotamento') || text.includes('silo') || text.includes('bag') || text.includes('ensaque')) return 'Unidade de empacotamento';
    if (text.includes('gma') || text.includes('automotiva') || text.includes('oficina') || text.includes('veiculo')) return 'GMA';
    if (text.includes('agricola') || text.includes('agrícola') || text.includes('pivô') || text.includes('vinhaça') || text.includes('campo')) return 'Agrícola';
    if (text.includes('adm') || text.includes('administrativo') || text.includes('sede') || text.includes('escritorio')) return 'ADM';
    return 'Industria';
  };

  const getSpaceSector = (space: ConfinedSpace): string => {
    if (space.sector && space.sector.trim()) return space.sector.trim();
    if (space.unitSector && space.unitSector.includes(' - ')) {
      return space.unitSector.split(' - ').slice(1).join(' - ').trim();
    }
    return space.unitSector?.trim() || 'Geral';
  };

  const isUnitMatch = (spaceUnit: string, targetUnit: string): boolean => {
    if (targetUnit === 'All') return true;
    const normSpace = (spaceUnit || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    const normTarget = (targetUnit || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    if (normSpace === normTarget) return true;
    if (normTarget.includes('empacotamento') && normSpace.includes('empacotamento')) return true;
    if (normTarget.includes('posto') && normSpace.includes('posto')) return true;
    if (normTarget.includes('adm') && normSpace.includes('adm')) return true;
    if (normTarget.includes('ind') && normSpace.includes('ind')) return true;
    if (normTarget.includes('agri') && normSpace.includes('agri')) return true;
    if (normTarget.includes('gma') && normSpace.includes('gma')) return true;
    return false;
  };

  // Dynamic sectors for currently selected unit
  const availableSectors = useMemo(() => {
    const relevantSpaces = selectedUnit === 'All'
      ? spaces
      : spaces.filter((s) => isUnitMatch(getSpaceUnit(s), selectedUnit));

    const set = new Set<string>();
    relevantSpaces.forEach((s) => {
      const sec = getSpaceSector(s);
      if (sec && sec !== 'Geral') set.add(sec);
      if (s.sector && s.sector.trim()) set.add(s.sector.trim());
      if (s.unitSector && s.unitSector.includes(' - ')) {
        const afterDash = s.unitSector.split(' - ').slice(1).join(' - ').trim();
        if (afterDash) set.add(afterDash);
      }
    });
    return Array.from(set).sort();
  }, [spaces, selectedUnit]);

  const getUnitCount = (unitKey: string): number => {
    if (unitKey === 'All') return spaces.length;
    return spaces.filter((s) => isUnitMatch(getSpaceUnit(s), unitKey)).length;
  };

  const getSectorCount = (sectorName: string): number => {
    const relevantSpaces = selectedUnit === 'All'
      ? spaces
      : spaces.filter((s) => isUnitMatch(getSpaceUnit(s), selectedUnit));

    return relevantSpaces.filter((s) => {
      const sec = getSpaceSector(s);
      return sec === sectorName || s.sector === sectorName || s.unitSector?.includes(sectorName);
    }).length;
  };

  // Active ECs: automatically exclude equipments that have been decharacterized (SMS-F001)
  const activeSpacesList = useMemo(() => {
    return spaces.filter((s) => !s.isDecharacterized);
  }, [spaces]);

  const decharacterizedCount = useMemo(() => {
    return spaces.filter((s) => s.isDecharacterized).length;
  }, [spaces]);

  const filteredSpaces = activeSpacesList.filter((space) => {
    const spaceUnit = getSpaceUnit(space);
    const spaceSector = getSpaceSector(space);

    const matchesSearch =
      space.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      space.equipmentTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      space.unitSector.toLowerCase().includes(searchQuery.toLowerCase()) ||
      space.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (space.sector && space.sector.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesCondition = filterCondition === 'All' || space.condition === filterCondition;
    const matchesUnit = selectedUnit === 'All' || isUnitMatch(spaceUnit, selectedUnit);
    const matchesSector = 
      filterSector === 'All' || 
      spaceSector === filterSector || 
      space.sector === filterSector || 
      space.unitSector === filterSector ||
      space.unitSector.includes(filterSector);

    return matchesSearch && matchesCondition && matchesUnit && matchesSector;
  });

  const [activeTabMode, setActiveTabMode] = useState<'inventario' | 'governanca' | 'medidor_gas'>('inventario');

  // Compute live gas meter stats (active & overdue)
  const gasMeterStats = useMemo(() => {
    try {
      const movements = getGasMeterMovements();
      let active = 0;
      let overdue = 0;
      movements.forEach((m) => {
        if (m.status === 'Em Campo') {
          active++;
          const el = calculateElapsed(m.saidaData, m.saidaHora, m.status, m.retornoData, m.retornoHora);
          if (el.isOverdue) overdue++;
        }
      });
      return { active, overdue, total: movements.length };
    } catch {
      return { active: 0, overdue: 0, total: 0 };
    }
  }, [activeTabMode]);

  // Calculate Metrics from active spaces
  const totalEquipments = activeSpacesList.reduce((acc, s) => acc + (s.multiplesQuantity || 1), 0);
  const activeSpaces = activeSpacesList.filter((s) => s.condition === 'Ativo').length;
  const unsignpostedCount = activeSpacesList.filter((s) => !s.isSignposted).length;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-5 pb-24">
      {/* Header Banner (Unified UISA Gradient) */}
      <div className="bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] text-white p-5 sm:p-6 rounded-2xl shadow-lg border-b-4 border-[#F58220] flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#F58220] text-white text-[10px] font-black uppercase tracking-wider">
              NR 33 · ITEM 33.3.3
            </span>
            <span className="text-emerald-200 text-xs font-semibold">
              Cadastro Mestre & Gestão Contínua de Riscos Operacionais
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            <Layers className="w-6 h-6 text-amber-400" />
            <span>Inventário de Espaços Confinados (ECs)</span>
          </h1>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <label className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-amber-300" />
            <span>Importar Excel</span>
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  const result = await parseSpacesFromExcel(file);
                  if (result.spaces.length === 0) {
                    alert('Nenhum espaço confinado identificado na planilha. Verifique as colunas.');
                    return;
                  }
                  importMultipleSpaces(result.spaces);
                  alert(`✓ ${result.count} Espaço(s) Confinado(s) criado(s) e importado(s) com sucesso da planilha Excel! Os dados correspondentes foram cadastrados para edição.`);
                } catch (err: any) {
                  alert(`Erro ao importar planilha: ${err?.message || err}`);
                }
                e.target.value = '';
              }}
            />
          </label>

          <button
            onClick={() => exportSpacesToExcel(activeSpacesList)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
            title="Exportar inventário completo em Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-300" />
            <span>Exportar Excel</span>
          </button>

          <button
            onClick={onAddNew}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F58220] hover:bg-[#e07519] text-white text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer ring-2 ring-orange-300/40"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Novo Lançamento</span>
          </button>
        </div>
      </div>
      
      {/* Top Main Tab Switcher: Inventário de Espaços Confinados, Governança Documental NR-33 & Gestão medidor de gás */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-3">
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Tab 1: Inventário de Espaços Confinados */}
          <button
            type="button"
            onClick={() => setActiveTabMode('inventario')}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer select-none ${
              activeTabMode === 'inventario'
                ? 'bg-[#007960] text-white shadow-md ring-2 ring-emerald-600/30 border-b-[3px] border-[#F58220]'
                : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-2xs'
            }`}
          >
            <Layers className="w-4 h-4 text-[#F58220]" />
            <span className="tracking-tight">Inventário de Espaços Confinados</span>
            <span className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full font-mono font-bold ${
              activeTabMode === 'inventario' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
            }`}>
              {spaces.length}
            </span>
          </button>

          {/* Tab 2: Governança Documental NR-33 (Posicionada ao lado de Inventário de Espaços Confinados) */}
          <button
            type="button"
            onClick={() => setActiveTabMode('governanca')}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer select-none ${
              activeTabMode === 'governanca'
                ? 'bg-[#007960] text-white shadow-md ring-2 ring-emerald-600/30 border-b-[3px] border-[#F58220]'
                : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-2xs'
            }`}
          >
            <FileText className={`w-4 h-4 ${activeTabMode === 'governanca' ? 'text-amber-400' : 'text-emerald-700'}`} />
            <span className="tracking-tight">Governança Documental NR-33</span>
            <span className={`text-[10px] sm:text-[11px] px-2 py-0.5 rounded-full font-mono font-bold ${
              activeTabMode === 'governanca' ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
            }`}>
              5 Docs
            </span>
          </button>

          {/* Tab 3: Gestão medidor de gás (Nome atualizado e alerta 24h) */}
          <button
            type="button"
            onClick={() => setActiveTabMode('medidor_gas')}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all cursor-pointer select-none ${
              activeTabMode === 'medidor_gas'
                ? 'bg-[#007960] text-white shadow-md ring-2 ring-emerald-600/30 border-b-[3px] border-[#F58220]'
                : 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-2xs'
            }`}
          >
            <Gauge className={`w-4 h-4 ${activeTabMode === 'medidor_gas' ? 'text-amber-400' : 'text-amber-600'}`} />
            <span className="tracking-tight">Gestão medidor de gás</span>
            
            {/* Live Count / 24h Overdue Alert Badge */}
            {gasMeterStats.overdue > 0 ? (
              <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full font-black bg-red-600 text-white animate-pulse shadow-xs">
                <AlertTriangle className="w-3 h-3" />
                {gasMeterStats.overdue} ALERTA (+24h)
              </span>
            ) : gasMeterStats.active > 0 ? (
              <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-900 border border-amber-300">
                {gasMeterStats.active} em campo
              </span>
            ) : null}
          </button>
        </div>
      </div>

      {activeTabMode === 'medidor_gas' ? (
        <GasMeterControl onBackToInventory={() => setActiveTabMode('inventario')} />
      ) : activeTabMode === 'governanca' ? (
        <div className="space-y-4">
          <GovernanceDocumentTabs onOpenRevisionHistory={onOpenRevisionHistory} />
        </div>
      ) : (
        <>
          {/* KPI Stat Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="text-[11px] font-medium text-slate-500">Cadastros de EC</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-0.5 font-mono">{spaces.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">{totalEquipments} bocas de visita no total</div>
        </div>

        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="text-[11px] font-medium text-slate-500">Condição Operacional</div>
          <div className="text-2xl font-extrabold text-emerald-700 mt-0.5 font-mono">{activeSpaces}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Ativos ({spaces.length - activeSpaces} inativos)</div>
        </div>

        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="text-[11px] font-medium text-slate-500">Sinalização no Local</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-0.5 font-mono">
            {spaces.length - unsignpostedCount}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">
            {unsignpostedCount > 0 ? (
              <span className="text-red-600 font-semibold">{unsignpostedCount} não sinalizados</span>
            ) : (
              <span className="text-emerald-600">100% conforme</span>
            )}
          </div>
        </div>

        <div className="p-3 bg-white border border-slate-200 rounded-xl shadow-sm">
          <div className="text-[11px] font-medium text-slate-500">Bloqueio & LOTO</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-0.5 font-mono">
            {spaces.filter((s) => s.lotoPoints && s.lotoPoints.length > 0).length}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Com matriz de bloqueio</div>
        </div>
      </div>

      {/* Operational Units & Sector Filter (Similar to Revision History, with Unit Icons & Sector Selector) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#F58220]">
              <Filter className="w-3.5 h-3.5" />
              <span>Mapeamento de Riscos e Unidades Operacionais</span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-slate-900 mt-0.5">
              Selecione a Unidade Operacional para Filtrar o Inventário
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              6 Áreas Cadastradas na UISA
            </span>
            {(selectedUnit !== 'All' || filterSector !== 'All') && (
              <button
                onClick={() => {
                  setSelectedUnit('All');
                  setFilterSector('All');
                }}
                className="text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-200 transition-colors"
                title="Limpar filtros e exibir todas as unidades"
              >
                Limpar Filtros
              </button>
            )}
          </div>
        </div>

        {/* The 7 Unit Selector Buttons (All + 6 Units) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {OPERATIONAL_UNITS.map((unit) => {
            const isSelected = selectedUnit === unit.key;
            const count = getUnitCount(unit.key);
            const Icon = unit.icon;

            return (
              <button
                key={unit.key}
                type="button"
                onClick={() => {
                  setSelectedUnit(unit.key);
                  setFilterSector('All');
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all relative group cursor-pointer ${
                  isSelected
                    ? 'bg-[#007960] text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                }`}
              >
                <div className="relative mb-1">
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-[#F58220]' : 'text-slate-500 group-hover:text-slate-700'}`} />
                  <span className={`absolute -top-1.5 -right-3 text-[9px] font-black px-1.5 py-0.2 rounded-full border ${
                    isSelected 
                      ? 'bg-[#F58220] text-white border-[#F58220]' 
                      : 'bg-white text-slate-700 border-slate-300'
                  }`}>
                    {count}
                  </span>
                </div>
                <span className="font-bold text-xs leading-tight">{unit.label}</span>
                <span className={`text-[10px] truncate max-w-full ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                  {unit.sublabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Dynamic Sector Selector for the Chosen Unit */}
        <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/70 p-3 rounded-xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <span>Setor da Unidade:</span>
              <span className="text-[#007960] font-black underline">
                {selectedUnit === 'All' ? 'Todas as Unidades' : selectedUnit}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setFilterSector('All')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                filterSector === 'All'
                  ? 'bg-[#007960] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              Todos os Setores {selectedUnit !== 'All' ? `(${getUnitCount(selectedUnit)})` : `(${spaces.length})`}
            </button>

            {availableSectors.map((sec) => {
              const isSecSelected = filterSector === sec;
              const count = getSectorCount(sec);
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setFilterSector(sec)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSecSelected
                      ? 'bg-[#007960] text-white shadow-xs'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{sec}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                    isSecSelected ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}

            {availableSectors.length > 2 && (
              <select
                value={filterSector}
                onChange={(e) => setFilterSector(e.target.value)}
                className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium text-slate-700 bg-white"
              >
                <option value="All">Selecionar por Lista...</option>
                {availableSectors.map((s) => (
                  <option key={s} value={s}>
                    {s} ({getSectorCount(s)})
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>
      </div>

      {/* Banner de Espaços Descaracterizados Retirados do Inventário */}
      {decharacterizedCount > 0 && (
        <div className="bg-amber-50/90 border border-amber-300 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
          <div className="flex items-center gap-2.5 text-amber-950">
            <div className="w-8 h-8 rounded-xl bg-[#F58220]/20 text-[#F58220] flex items-center justify-center shrink-0">
              <FileCheck className="w-4 h-4 text-[#F58220]" />
            </div>
            <div>
              <span className="font-bold text-slate-900 block">
                {decharacterizedCount} espaço(s) confinado(s) descaracterizado(s)
              </span>
              <span className="text-[11px] text-slate-600">
                Retirado(s) da lista de ativos do inventário e destinado(s) automaticamente à lista de descaracterização (SMS-F001).
              </span>
            </div>
          </div>
          {onOpenDecharacterizationList && (
            <button
              type="button"
              onClick={onOpenDecharacterizationList}
              className="px-3.5 py-1.5 rounded-xl bg-[#007960] hover:bg-[#00624d] text-white font-bold text-xs shrink-0 cursor-pointer shadow-xs transition-all"
            >
              Ver Lista de Descaracterização →
            </button>
          )}
        </div>
      )}

      {/* Search & Condition Filter Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por TAG, Nome do EC, Setor ou Localização..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          {/* Condition Filter */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Ativo', 'Inativo'] as const).map((cond) => (
              <button
                key={cond}
                type="button"
                onClick={() => setFilterCondition(cond)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                  filterCondition === cond
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cond === 'All' ? 'Todos' : cond}
              </button>
            ))}
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Exibindo <span className="font-bold text-slate-900">{filteredSpaces.length}</span> de <span className="font-bold text-slate-900">{spaces.length}</span> espaços confinados
          </div>

          {/* Database Backup & Maintenance Tools (Excel XLSX + JSON) */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Importar Planilha Excel */}
            <label
              title="Importar planilha Excel (.xlsx / .xls / .csv) e criar os espaços confinados automaticamente"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 border border-emerald-600 text-emerald-800 hover:bg-emerald-100 text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Importar Excel</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                className="hidden"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const result = await parseSpacesFromExcel(file);
                    if (result.spaces.length === 0) {
                      alert('Nenhum espaço confinado identificado na planilha. Verifique as colunas.');
                      return;
                    }
                    importMultipleSpaces(result.spaces);
                    alert(`✓ ${result.count} Espaço(s) Confinado(s) criado(s) e importado(s) com sucesso da planilha Excel! Os dados correspondentes foram cadastrados para edição.`);
                  } catch (err: any) {
                    alert(`Erro ao importar planilha: ${err?.message || err}`);
                  }
                  e.target.value = '';
                }}
              />
            </label>

            {/* Exportar Planilha Excel */}
            <button
              type="button"
              onClick={() => exportSpacesToExcel(activeSpacesList)}
              title="Exportar inventário de espaços confinados para planilha Excel (.xlsx)"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-700" />
              <span>Exportar Excel</span>
            </button>

            {/* Baixar Modelo Excel */}
            <button
              type="button"
              onClick={downloadSpacesTemplateExcel}
              title="Baixar modelo de planilha Excel pré-formatada para preenchimento em lote"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-dashed border-slate-300 text-slate-500 hover:text-slate-800 hover:bg-slate-50 text-[10px] font-semibold transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3 h-3 text-[#F58220]" />
              <span>Modelo XLSX</span>
            </button>

            {/* Exportar JSON */}
            <button
              onClick={onExportJSON}
              title="Exportar inventário completo em formato JSON"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-[11px]"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>JSON</span>
            </button>

            {/* Importar JSON */}
            <label
              title="Importar backup JSON"
              className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-[11px] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-slate-600" />
              <span>JSON</span>
              <input
                type="file"
                accept=".json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) onImportJSON(file);
                  e.target.value = '';
                }}
              />
            </label>

            {spaces.length > 0 && onClearAll && (
              <button
                type="button"
                onClick={() => setShowClearAllModal(true)}
                title="Apagar todo o inventário de riscos"
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                <span className="hidden sm:inline">Apagar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowResetModal(true)}
              title="Restaurar dados de exemplo industrial"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Confined Spaces Card List */}
      <div className="space-y-3">
        {filteredSpaces.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <Box className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-800">Nenhum Espaço Confinado Encontrado</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Nenhum cadastro corresponde aos filtros aplicados. Crie um novo levantamento no botão abaixo.
            </p>
            <button
              onClick={onAddNew}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800"
            >
              <Plus className="w-4 h-4" />
              <span>Cadastrar Primeiro EC</span>
            </button>
          </div>
        ) : (
          filteredSpaces.map((space) => {
            const cleanSpaceTag = (space.equipmentTag || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const spacePhoto = space.mainPhotoUrl || decharPhotoMap[cleanSpaceTag] || decharPhotoMap[space.id];

            return (
              <div
                key={space.id}
                className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm hover:border-slate-300 transition-all space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  
                  {/* Photo Thumbnail or Placeholder */}
                  <div className="w-16 h-16 rounded-xl bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                    {spacePhoto ? (
                      <img
                        src={spacePhoto}
                        alt={space.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Box className="w-7 h-7 text-slate-400" />
                    )}
                  </div>

                {/* Main Information */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 bg-slate-100 border border-slate-300 text-slate-900 rounded">
                      {space.equipmentTag || 'SEM TAG'}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                        space.condition === 'Ativo'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {space.condition}
                    </span>
                    {space.multiplesQuantity > 1 && (
                      <span className="text-[11px] font-medium text-slate-500">
                        x{space.multiplesQuantity} múltiplos
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-bold text-slate-900 truncate mt-1">
                    {space.name}
                  </h2>

                  <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 truncate">
                    <span>{space.unitSector || 'Setor não informado'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{space.location || 'Local não informado'}</span>
                  </div>
                </div>

                {/* Volume Tag */}
                <div className="text-right shrink-0">
                  <div className="font-mono text-sm font-extrabold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-1 rounded-lg">
                    {space.volumeM3 || 0} m³
                  </div>
                  <div className="text-[10px] text-slate-400 mt-0.5">{space.geometry}</div>
                </div>
              </div>

              {/* Badges and Attributes */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-xs">
                {space.isSignposted ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Sinalizado</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-red-600 font-medium">
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Sem Sinalização</span>
                  </span>
                )}

                <span className="text-slate-300">·</span>

                <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                  <Lock className="w-3 h-3 text-amber-600" />
                  <span>{space.lotoPoints?.length || 0} LOTO</span>
                </span>

                <span className="text-slate-300">·</span>

                {space.gpsLatitude && space.gpsLongitude ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-600">
                    <MapPin className="w-3 h-3 text-blue-600" />
                    <span>GPS Ok</span>
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400 italic">Sem GPS</span>
                )}

                <span className="text-slate-300">·</span>

                <span className="text-[11px] text-slate-500">
                  Levantamento: {new Date(space.surveyDate).toLocaleDateString('pt-BR')}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => onViewReport(space)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-sm"
                  >
                    <FileText className="w-3.5 h-3.5 text-amber-400" />
                    <span>Laudo NR 33 (PDF)</span>
                  </button>

                  <button
                    onClick={() => onEdit(space)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-medium transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                    <span>Editar</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onDuplicate(space)}
                    title="Duplicar como novo EC (para múltiplos parecidos)"
                    className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <Copy className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setItemToDelete({ id: space.id, name: space.name, tag: space.equipmentTag });
                    }}
                    title="Excluir cadastro do inventário"
                    className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })
        )}
      </div>
      </>
      )}

      {/* Modal: Exclusão Individual de Espaço Confinado */}
      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        title="Excluir Espaço Confinado?"
        message={`Deseja realmente apagar o cadastro do ${itemToDelete?.name} (TAG: ${itemToDelete?.tag}) do inventário de riscos? Esta ação removerá a caracterização e os dados associados.`}
        confirmLabel="Sim, Excluir"
        cancelLabel="Cancelar"
        isDanger={true}
        onConfirm={() => {
          if (itemToDelete) {
            onDelete(itemToDelete.id);
            setItemToDelete(null);
          }
        }}
        onCancel={() => setItemToDelete(null)}
      />

      {/* Modal: Apagar Todo o Inventário de Riscos */}
      <ConfirmModal
        isOpen={showClearAllModal}
        title="Apagar Todo o Inventário de Riscos?"
        message="Atenção: Esta ação apagará permanentemente todos os cadastros e dados de levantamento de espaços confinados do dispositivo. Recomendamos exportar um backup JSON antes de prosseguir."
        confirmLabel="Sim, Apagar Todo o Inventário"
        cancelLabel="Cancelar"
        isDanger={true}
        onConfirm={() => {
          setShowClearAllModal(false);
          onClearAll?.();
        }}
        onCancel={() => setShowClearAllModal(false)}
      />

      {/* Modal: Restaurar Dados Padrão de Demonstração */}
      <ConfirmModal
        isOpen={showResetModal}
        title="Restaurar Dados de Exemplo Industrial?"
        message="Deseja restaurar os dados de demonstração da UISA SST (Cozedor de Massa B e modelo industrial)? Os cadastros atuais serão substituídos pelos de fábrica."
        confirmLabel="Restaurar Padrão"
        cancelLabel="Cancelar"
        isDanger={false}
        onConfirm={() => {
          setShowResetModal(false);
          onResetSeedData();
        }}
        onCancel={() => setShowResetModal(false)}
      />
    </div>
  );
};
