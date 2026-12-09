/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Gestão de Controle de Saída e Retorno de Equipamento Medidor de Gás
 * - Registro de Saída (Data, Hora, Unidade, Setor, Matrícula, Nome, Tipo de Equipamento, Identificação)
 * - Registro de Retorno na mesma linha (Nome, Identificação do equipamento, Data, Hora)
 * - Alerta Crítico Automático para equipamentos em campo há mais de 24 horas
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Flame,
  Gauge,
  AlertTriangle,
  Clock,
  Calendar,
  CheckCircle2,
  XCircle,
  Plus,
  Search,
  Filter,
  ArrowRight,
  RotateCcw,
  User,
  BadgeAlert,
  Building2,
  Factory,
  Tractor,
  Wrench,
  Fuel,
  Package,
  Layers,
  FileSpreadsheet,
  Printer,
  ChevronDown,
  Trash2,
  X,
  ShieldAlert,
  Radio,
  Timer
} from 'lucide-react';
import { ConfirmModal } from './ConfirmModal.tsx';
import {
  GasMeterMovement,
  GasMeterType,
  GasMeterUnit,
  GAS_METER_TYPES,
  GAS_METER_UNITS,
  UNIT_SECTORS,
  calculateElapsed,
  getGasMeterMovements,
  addGasMeterMovement,
  recordGasMeterReturn,
  deleteGasMeterMovement,
  clearAllGasMeterMovements,
  clearReturnedGasMeterMovements,
  resetGasMeterSeedData
} from '../services/gasMeterStorage.ts';

interface GasMeterControlProps {
  onBackToInventory?: () => void;
}

export const GasMeterControl: React.FC<GasMeterControlProps> = ({ onBackToInventory }) => {
  const [movements, setMovements] = useState<GasMeterMovement[]>(getGasMeterMovements);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedUnitFilter, setSelectedUnitFilter] = useState<GasMeterUnit | 'Todas'>('Todas');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<GasMeterType | 'Todos'>('Todos');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Em Campo' | 'Atrasados +24h' | 'Retornados'>('Todos');
  
  // Modal / Form state for Nova Saída
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState<boolean>(false);
  
  // Checkout Form State
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const defaultDate = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const defaultTime = `${pad(now.getHours())}:${pad(now.getMinutes())}`;

  const [formSaidaData, setFormSaidaData] = useState<string>(defaultDate);
  const [formSaidaHora, setFormSaidaHora] = useState<string>(defaultTime);
  const [formUnidade, setFormUnidade] = useState<GasMeterUnit>('Industria');
  const [formSetor, setFormSetor] = useState<string>('Fábrica de Açúcar');
  const [formMatricula, setFormMatricula] = useState<string>('');
  const [formNome, setFormNome] = useState<string>('');
  const [formTipoEquipamento, setFormTipoEquipamento] = useState<GasMeterType>('Medidor 4 gases amarelo');
  const [formIdentificacao, setFormIdentificacao] = useState<string>('');
  const [formMotivo, setFormMotivo] = useState<string>('');

  // Retorno Modal / Quick Action State
  const [returningItem, setReturningItem] = useState<GasMeterMovement | null>(null);
  const [returnNome, setReturnNome] = useState<string>('');
  const [returnIdentificacao, setReturnIdentificacao] = useState<string>('');
  const [returnData, setReturnData] = useState<string>(defaultDate);
  const [returnHora, setReturnHora] = useState<string>(defaultTime);
  const [returnCondicao, setReturnCondicao] = useState<'Em Perfeitas Condições' | 'Necessita Calibração' | 'Avaria / Manutenção' | 'Bateria Baixa'>('Em Perfeitas Condições');
  const [returnObs, setReturnObs] = useState<string>('');

  // Toast message
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Sync state from storage
  const reloadData = () => {
    setMovements(getGasMeterMovements());
  };

  // Update sectors options when unit changes in checkout form
  const availableSectors = useMemo(() => {
    return UNIT_SECTORS[formUnidade] || [];
  }, [formUnidade]);

  // Handle unit change in modal
  const handleUnitChange = (u: GasMeterUnit) => {
    setFormUnidade(u);
    const sectors = UNIT_SECTORS[u];
    if (sectors && sectors.length > 0) {
      setFormSetor(sectors[0]);
    }
  };

  // Open Checkout Modal
  const handleOpenCheckout = () => {
    const curNow = new Date();
    const curDate = `${curNow.getFullYear()}-${pad(curNow.getMonth() + 1)}-${pad(curNow.getDate())}`;
    const curTime = `${pad(curNow.getHours())}:${pad(curNow.getMinutes())}`;
    setFormSaidaData(curDate);
    setFormSaidaHora(curTime);
    setFormMatricula('');
    setFormNome('');
    setFormIdentificacao('');
    setFormMotivo('');
    setIsCheckoutModalOpen(true);
  };

  // Submit Nova Saída
  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNome.trim() || !formMatricula.trim() || !formIdentificacao.trim()) {
      alert('Por favor, preencha os campos obrigatórios: Nome, Matrícula e Identificação do Equipamento.');
      return;
    }

    const updated = addGasMeterMovement({
      saidaData: formSaidaData,
      saidaHora: formSaidaHora,
      unidade: formUnidade,
      setor: formSetor,
      matricula: formMatricula.trim(),
      solicitanteNome: formNome.trim(),
      tipoEquipamento: formTipoEquipamento,
      identificacaoEquipamento: formIdentificacao.trim(),
      motivoTrabalho: formMotivo.trim()
    });

    setMovements(updated);
    setIsCheckoutModalOpen(false);
    showToast(`Saída de ${formIdentificacao} registrada com sucesso para ${formNome}.`);
  };

  // Open Retorno Action
  const handleOpenReturnModal = (item: GasMeterMovement) => {
    const curNow = new Date();
    const curDate = `${curNow.getFullYear()}-${pad(curNow.getMonth() + 1)}-${pad(curNow.getDate())}`;
    const curTime = `${pad(curNow.getHours())}:${pad(curNow.getMinutes())}`;
    setReturningItem(item);
    setReturnNome(item.solicitanteNome || '');
    setReturnIdentificacao(item.identificacaoEquipamento || '');
    setReturnData(curDate);
    setReturnHora(curTime);
    setReturnCondicao('Em Perfeitas Condições');
    setReturnObs('');
  };

  // Submit Retorno
  const handleSubmitReturn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!returningItem) return;
    if (!returnNome.trim() || !returnIdentificacao.trim()) {
      alert('Por favor, informe o Nome do responsável e a Identificação conferida do equipamento.');
      return;
    }

    const updated = recordGasMeterReturn(returningItem.id, {
      retornoNome: returnNome.trim(),
      retornoIdentificacao: returnIdentificacao.trim(),
      retornoData: returnData,
      retornoHora: returnHora,
      retornoCondicao: returnCondicao,
      observacoes: returnObs.trim()
    });

    setMovements(updated);
    setReturningItem(null);
    showToast(`Retorno de ${returningItem.identificacaoEquipamento} confirmado com sucesso.`);
  };

  // Deletion Confirmation States
  const [movementToDelete, setMovementToDelete] = useState<{ id: string; tag: string } | null>(null);
  const [showClearAllModal, setShowClearAllModal] = useState<boolean>(false);
  const [showClearReturnedModal, setShowClearReturnedModal] = useState<boolean>(false);

  // Delete movement
  const handleConfirmDelete = () => {
    if (movementToDelete) {
      const updated = deleteGasMeterMovement(movementToDelete.id);
      setMovements(updated);
      showToast(`Registro do medidor "${movementToDelete.tag}" apagado com sucesso.`);
      setMovementToDelete(null);
    }
  };

  // Clear all movements
  const handleConfirmClearAll = () => {
    const updated = clearAllGasMeterMovements();
    setMovements(updated);
    setShowClearAllModal(false);
    showToast('Todos os registros de medidores foram apagados com sucesso.');
  };

  // Clear returned movements
  const handleConfirmClearReturned = () => {
    const updated = clearReturnedGasMeterMovements();
    setMovements(updated);
    setShowClearReturnedModal(false);
    showToast('Registros de medidores já retornados foram apagados com sucesso.');
  };

  // Reset seed data
  const handleReset = () => {
    if (confirm('Deseja recarregar os dados de exemplo padrão de medidores de gás da UISA?')) {
      const seed = resetGasMeterSeedData();
      setMovements(seed);
      showToast('Dados de medidores restaurados com sucesso.');
    }
  };

  // Calculate statistics & 24h Alerts
  const stats = useMemo(() => {
    let inField = 0;
    let overdue24h = 0;
    let returned = 0;

    movements.forEach(m => {
      if (m.status === 'Em Campo') {
        inField++;
        const elapsed = calculateElapsed(m.saidaData, m.saidaHora, m.status, m.retornoData, m.retornoHora);
        if (elapsed.isOverdue) {
          overdue24h++;
        }
      } else {
        returned++;
      }
    });

    return {
      total: movements.length,
      inField,
      overdue24h,
      returned
    };
  }, [movements]);

  // Filter movements
  const filteredMovements = useMemo(() => {
    return movements.filter(m => {
      // Query filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesQuery = 
          m.solicitanteNome.toLowerCase().includes(q) ||
          m.matricula.toLowerCase().includes(q) ||
          m.identificacaoEquipamento.toLowerCase().includes(q) ||
          m.setor.toLowerCase().includes(q) ||
          (m.retornoNome && m.retornoNome.toLowerCase().includes(q)) ||
          (m.retornoIdentificacao && m.retornoIdentificacao.toLowerCase().includes(q));
        if (!matchesQuery) return false;
      }

      // Unit filter
      if (selectedUnitFilter !== 'Todas' && m.unidade !== selectedUnitFilter) {
        return false;
      }

      // Type filter
      if (selectedTypeFilter !== 'Todos' && m.tipoEquipamento !== selectedTypeFilter) {
        return false;
      }

      // Status filter
      if (statusFilter === 'Em Campo' && m.status !== 'Em Campo') {
        return false;
      }
      if (statusFilter === 'Retornados' && m.status !== 'Retornado') {
        return false;
      }
      if (statusFilter === 'Atrasados +24h') {
        const elapsed = calculateElapsed(m.saidaData, m.saidaHora, m.status, m.retornoData, m.retornoHora);
        if (!elapsed.isOverdue) return false;
      }

      return true;
    });
  }, [movements, searchQuery, selectedUnitFilter, selectedTypeFilter, statusFilter]);

  // Helper for Unit icons
  const getUnitIcon = (unit: GasMeterUnit) => {
    switch (unit) {
      case 'ADM': return Building2;
      case 'Industria': return Factory;
      case 'Agrícola': return Tractor;
      case 'GMA': return Wrench;
      case 'Posto de combustível': return Fuel;
      case 'Empacotamento': return Package;
      default: return Building2;
    }
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-semibold border border-slate-700 animate-in fade-in slide-in-from-top-2 no-print">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Module Header Banner */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white p-4 md:p-5 rounded-2xl shadow-md border border-emerald-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-xl md:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Gauge className="w-6 h-6 text-amber-400 shrink-0" />
              Gestão medidor de gás
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onBackToInventory && (
              <button
                type="button"
                onClick={onBackToInventory}
                className="px-3.5 py-2.5 rounded-xl border border-slate-700 bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-bold text-xs transition-all shadow-xs cursor-pointer"
              >
                ← Voltar ao Inventário
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenCheckout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-extrabold text-xs shadow-md hover:shadow-lg transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>+ Registrar Saída de Medidor</span>
            </button>
          </div>
        </div>

        {/* 24-HOUR OVERDUE CRITICAL ALERT BANNER */}
        {stats.overdue24h > 0 && (
          <div className="mt-4 p-3.5 rounded-xl bg-red-950/80 border-2 border-red-500/90 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-600/30 border border-red-400 flex items-center justify-center shrink-0">
                <ShieldAlert className="w-6 h-6 text-red-300 animate-bounce" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-red-200 flex items-center gap-1.5">
                  <BadgeAlert className="w-4 h-4 text-red-400" />
                  SINAL DE ALERTA CRÍTICO: {stats.overdue24h} EQUIPAMENTO(S) ULTRAPASSARAM 24 HORAS EM CAMPO!
                </div>
                <div className="text-[11px] text-red-200/90 mt-0.5">
                  O tempo de permanência foi excedido desde a data e hora da saída. Solicite o recolhimento imediato, teste de resposta (bump test) e verificação de recarga da bateria.
                </div>
              </div>
            </div>
            <button
              onClick={() => setStatusFilter('Atrasados +24h')}
              className="px-3.5 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow transition-all shrink-0 whitespace-nowrap"
            >
              Ver Equipamentos Atrasados ({stats.overdue24h})
            </button>
          </div>
        )}
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setStatusFilter('Todos')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            statusFilter === 'Todos'
              ? 'bg-emerald-50 border-emerald-500 ring-2 ring-emerald-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total de Registros</span>
            <Gauge className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-black text-slate-900 mt-1 font-mono">{stats.total}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Histórico completo de movimentações</div>
        </button>

        <button
          onClick={() => setStatusFilter('Em Campo')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            statusFilter === 'Em Campo'
              ? 'bg-amber-50 border-amber-500 ring-2 ring-amber-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Em Campo Ativos</span>
            <Radio className="w-4 h-4 text-amber-600 animate-pulse" />
          </div>
          <div className="text-2xl font-black text-amber-600 mt-1 font-mono">{stats.inField}</div>
          <div className="text-[10px] text-slate-500 mt-0.5">Equipamentos em monitoramento</div>
        </button>

        <button
          onClick={() => setStatusFilter('Atrasados +24h')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            statusFilter === 'Atrasados +24h'
              ? 'bg-red-50 border-red-500 ring-2 ring-red-500/20'
              : stats.overdue24h > 0
              ? 'bg-red-50/50 border-red-300 hover:border-red-400'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-red-600 uppercase tracking-wider flex items-center gap-1">
              Alerta (+24h)
              {stats.overdue24h > 0 && <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />}
            </span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="text-2xl font-black text-red-600 mt-1 font-mono">{stats.overdue24h}</div>
          <div className="text-[10px] text-red-500 font-semibold mt-0.5">Aviso a partir da data/hora saída</div>
        </button>

        <button
          onClick={() => setStatusFilter('Retornados')}
          className={`p-3.5 rounded-xl border text-left transition-all ${
            statusFilter === 'Retornados'
              ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-blue-700 uppercase tracking-wider">Retornos Concluídos</span>
            <CheckCircle2 className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-2xl font-black text-blue-700 mt-1 font-mono">{stats.returned}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Equipamentos conferidos e baixados</div>
        </button>
      </div>

      {/* Operational Unit Quick Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
            <Building2 className="w-4 h-4 text-emerald-700" />
            Filtrar por Unidade Operacional UISA:
          </span>
          <span className="text-xs text-slate-500 font-medium">
            {selectedUnitFilter === 'Todas' ? 'Todas as 6 Unidades' : `Unidade: ${selectedUnitFilter}`}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-2">
          <button
            onClick={() => setSelectedUnitFilter('Todas')}
            className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
              selectedUnitFilter === 'Todas'
                ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm ring-2 ring-emerald-600/30'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span className="text-xs font-bold">Todas</span>
            <span className="text-[10px] opacity-75">Geral UISA</span>
          </button>

          {GAS_METER_UNITS.map(unit => {
            const Icon = getUnitIcon(unit);
            const count = movements.filter(m => m.unidade === unit).length;
            const isSelected = selectedUnitFilter === unit;
            return (
              <button
                key={unit}
                onClick={() => setSelectedUnitFilter(unit)}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  isSelected
                    ? 'bg-emerald-800 text-white border-emerald-900 shadow-sm ring-2 ring-emerald-600/30'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-xs font-bold truncate max-w-full">{unit}</span>
                <span className="text-[10px] opacity-75">({count}) reg.</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Toolbar & Equipment Type Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por Nome, Matrícula, Identificação/TAG do medidor ou Setor..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-slate-50/50"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Equipment Type Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <span className="text-xs font-semibold text-slate-500 whitespace-nowrap mr-1">Tipo:</span>
            <button
              onClick={() => setSelectedTypeFilter('Todos')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                selectedTypeFilter === 'Todos'
                  ? 'bg-slate-800 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Todos os Tipos
            </button>
            {GAS_METER_TYPES.map(type => (
              <button
                key={type}
                onClick={() => setSelectedTypeFilter(type)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                  selectedTypeFilter === type
                    ? 'bg-amber-500 text-slate-950 font-extrabold shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Actions & Deletion Toolbar */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            {movements.length > 0 && (
              <button
                type="button"
                onClick={() => setShowClearAllModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-300 bg-red-50 hover:bg-red-100 text-red-700 font-extrabold text-xs transition-all shadow-xs cursor-pointer"
                title="Apagar todos os registros de movimentação de medidores"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
                <span>Apagar Todos os Registros</span>
              </button>
            )}

            {stats.returned > 0 && (
              <button
                type="button"
                onClick={() => setShowClearReturnedModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all shadow-2xs cursor-pointer"
                title="Apagar apenas os registros de equipamentos que já retornaram"
              >
                <span>Limpar Retornados ({stats.returned})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleReset}
              className="p-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-600 text-xs font-semibold"
              title="Restaurar dados semente de exemplo"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* MOVEMENTS TABLE (SAME LINE LAYOUT FOR SAÍDA & RETORNO) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-5 py-3.5 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Gauge className="w-4 h-4 text-emerald-700" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
              Movimentações Cadastradas ({filteredMovements.length})
            </h3>
            <span className="text-[11px] text-slate-500">
              — Dados de Saída e Retorno alinhados na mesma linha
            </span>
          </div>

          <div className="text-[11px] text-slate-500 flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Em Campo (&lt;24h)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" /> Atrasado (&gt;24h)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Retornado
            </span>
          </div>
        </div>

        {filteredMovements.length === 0 ? (
          <div className="p-12 text-center text-slate-500 space-y-3">
            <Gauge className="w-12 h-12 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">Nenhum registro de medidor de gás encontrado</div>
            <div className="text-xs text-slate-400">Tente ajustar os filtros acima ou registrar uma nova saída de equipamento.</div>
            <button
              onClick={handleOpenCheckout}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 text-white rounded-xl font-bold text-xs shadow hover:bg-emerald-700"
            >
              <Plus className="w-4 h-4" /> Registrar Primeira Saída
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredMovements.map(item => {
              const elapsed = calculateElapsed(item.saidaData, item.saidaHora, item.status, item.retornoData, item.retornoHora);
              const isOverdue = elapsed.isOverdue;
              const isReturned = item.status === 'Retornado';

              return (
                <div
                  key={item.id}
                  className={`p-4 transition-colors ${
                    isOverdue
                      ? 'bg-red-50/70 border-l-4 border-l-red-600'
                      : isReturned
                      ? 'bg-white hover:bg-slate-50/60'
                      : 'bg-amber-50/30 border-l-4 border-l-amber-500 hover:bg-amber-50/50'
                  }`}
                >
                  {/* Top Bar of the Row: Status Badges & Time Counter */}
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Status Badge */}
                      {isOverdue ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-red-600 text-white shadow-xs animate-pulse">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          ALERTA CRÍTICO: +24H EM CAMPO ({elapsed.formatted} DECORRIDAS)
                        </span>
                      ) : isReturned ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Retornado ({elapsed.formatted} em operação)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                          <Radio className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                          Em Campo Ativo ({elapsed.formatted} decorridas - Dentro de 24h)
                        </span>
                      )}

                      {/* Equipment Type Tag */}
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-300">
                        {item.tipoEquipamento}
                      </span>

                      {/* Unit Badge */}
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {item.unidade} • {item.setor}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setMovementToDelete({ id: item.id, tag: item.identificacaoEquipamento })}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 font-extrabold text-xs transition-all shadow-2xs cursor-pointer"
                        title="Apagar este registro"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-600" />
                        <span>Apagar Registro</span>
                      </button>
                    </div>
                  </div>

                  {/* TWO-COLUMN SIDE-BY-SIDE LAYOUT: SAÍDA (LEFT) & RETORNO (RIGHT) ON THE SAME ROW */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 bg-white/80 p-3.5 rounded-xl border border-slate-200/90 shadow-xs">
                    
                    {/* LEFT COLUMN: DADOS DE SAÍDA */}
                    <div className="space-y-2 border-b lg:border-b-0 lg:border-r border-slate-200 pb-3 lg:pb-0 lg:pr-4">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-blue-600" />
                          DADOS DE SAÍDA (CHECKOUT)
                        </span>
                        <span className="text-[11px] font-mono font-semibold text-slate-600 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {item.saidaData}
                          <Clock className="w-3 h-3 text-slate-400 ml-1" />
                          {item.saidaHora}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div>
                          <span className="text-[10px] text-slate-400 font-semibold block uppercase">Identificação / TAG:</span>
                          <span className="font-extrabold text-slate-900 font-mono text-sm">
                            {item.identificacaoEquipamento}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-semibold block uppercase">Colaborador / Solicitante:</span>
                          <span className="font-bold text-slate-800 flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            {item.solicitanteNome}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            Matrícula: {item.matricula}
                          </span>
                        </div>
                      </div>

                      {item.motivoTrabalho && (
                        <div className="text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <span className="font-semibold text-slate-700">Atividade / EC: </span>
                          {item.motivoTrabalho}
                        </div>
                      )}
                    </div>

                    {/* RIGHT COLUMN: DADOS DE RETORNO (ON THE SAME ROW) */}
                    <div className="space-y-2 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${isReturned ? 'bg-emerald-600' : 'bg-amber-500'}`} />
                            DADOS DO RETORNO (CHECK-IN)
                          </span>
                          {isReturned && (
                            <span className="text-[11px] font-mono font-semibold text-emerald-700 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-emerald-600" />
                              {item.retornoData}
                              <Clock className="w-3 h-3 text-emerald-600 ml-1" />
                              {item.retornoHora}
                            </span>
                          )}
                        </div>

                        {isReturned ? (
                          <div className="mt-2 space-y-2">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                              <div>
                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Conferência TAG Retorno:</span>
                                <span className="font-bold text-emerald-900 font-mono">
                                  {item.retornoIdentificacao || item.identificacaoEquipamento}
                                </span>
                              </div>
                              <div>
                                <span className="text-[10px] text-slate-400 font-semibold block uppercase">Devolvido / Recebido por:</span>
                                <span className="font-bold text-slate-800">
                                  {item.retornoNome}
                                </span>
                              </div>
                            </div>

                            {item.retornoCondicao && (
                              <div className="text-[11px] flex items-center gap-2">
                                <span className="text-slate-500 font-medium">Condição:</span>
                                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 font-bold border border-emerald-200">
                                  {item.retornoCondicao}
                                </span>
                              </div>
                            )}

                            {item.observacoes && (
                              <div className="text-[11px] text-slate-600 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100">
                                <span className="font-semibold text-slate-700">Obs: </span>
                                {item.observacoes}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-slate-600">
                                Aguardando devolução física do equipamento...
                              </span>
                              <span className="text-[11px] font-mono text-amber-700 font-bold">
                                {elapsed.formatted} em campo
                              </span>
                            </div>

                            {isOverdue && (
                              <div className="text-xs font-bold text-red-600 bg-red-100/80 p-2 rounded-lg border border-red-300 flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                                <span>Aviso disparado: ultrapassou 24h desde {item.saidaData} às {item.saidaHora}!</span>
                              </div>
                            )}

                            <button
                              type="button"
                              onClick={() => handleOpenReturnModal(item)}
                              className="w-full mt-1 flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all active:scale-98"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Registrar Retorno Agora (Nome, TAG, Data, Hora)</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {isReturned && (
                        <div className="pt-2 flex justify-end">
                          <button
                            type="button"
                            onClick={() => handleOpenReturnModal(item)}
                            className="text-[11px] text-slate-500 hover:text-emerald-700 font-semibold underline"
                          >
                            Editar dados da devolução
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* MODAL 1: REGISTRAR NOVA SAÍDA (CHECKOUT) */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-4 md:p-5 border-b border-slate-200 bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black">
                  <Plus className="w-5 h-5 stroke-[3]" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Registrar Saída de Medidor de Gás</h3>
                  <p className="text-xs text-emerald-200">
                    O alerta de 24 horas começará a contar automaticamente da Data e Hora informadas.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCheckoutModalOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitCheckout} className="p-5 space-y-4 text-xs">
              
              {/* Data & Hora de Saída */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Data de Saída *
                  </label>
                  <input
                    type="date"
                    required
                    value={formSaidaData}
                    onChange={(e) => setFormSaidaData(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Hora de Saída *
                  </label>
                  <input
                    type="time"
                    required
                    value={formSaidaHora}
                    onChange={(e) => setFormSaidaHora(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Unidade & Setor */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Unidade Operacional UISA *
                  </label>
                  <select
                    value={formUnidade}
                    onChange={(e) => handleUnitChange(e.target.value as GasMeterUnit)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {GAS_METER_UNITS.map(u => (
                      <option key={u} value={u}>{u}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Setor da Unidade *
                  </label>
                  <select
                    value={formSetor}
                    onChange={(e) => setFormSetor(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                  >
                    {availableSectors.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Matrícula & Nome do Solicitante */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Matrícula *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: 10482"
                    value={formMatricula}
                    onChange={(e) => setFormMatricula(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Nome Completo do Colaborador *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Nome do colaborador que retirou o equipamento"
                    value={formNome}
                    onChange={(e) => setFormNome(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Tipo de Equipamento (Seleção) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Tipo de Equipamento Medidor de Gás *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {GAS_METER_TYPES.map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFormTipoEquipamento(type)}
                      className={`p-2.5 rounded-xl border text-center transition-all ${
                        formTipoEquipamento === type
                          ? 'bg-amber-500 text-slate-950 font-extrabold border-amber-600 ring-2 ring-amber-500/30'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 font-medium'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Identificação do Equipamento (TAG / S/N / Patrimônio) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Identificação do Equipamento (TAG, Patrimônio ou Nº de Série) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: ALTAIR-4XR-003 / Patrimônio 84920 / S/N 2024-X49"
                  value={formIdentificacao}
                  onChange={(e) => setFormIdentificacao(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-amber-50/20"
                />
              </div>

              {/* Motivo / Atividade em EC */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Atividade / Espaço Confinado (Opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Inspeção interna no Cozinhador 02 / Limpeza de Silo 01"
                  value={formMotivo}
                  onChange={(e) => setFormMotivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Notice Banner */}
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  <strong>Aviso NR-33:</strong> Se o equipamento não for devolvido em 24 horas, o sistema disparará alerta sonoro/visual para inspeção preventiva e recarga.
                </span>
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsCheckoutModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold shadow-sm hover:shadow transition-all"
                >
                  Salvar Registro de Saída
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: REGISTRAR RETORNO (CHECK-IN) */}
      {returningItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="p-4 md:p-5 border-b border-slate-200 bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-white font-black">
                  <RotateCcw className="w-5 h-5 stroke-[2.5]" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-white">Registrar Retorno do Medidor de Gás</h3>
                  <p className="text-xs text-emerald-200">
                    Conferência e baixa do equipamento {returningItem.identificacaoEquipamento}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReturningItem(null)}
                className="text-white/80 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSubmitReturn} className="p-5 space-y-4 text-xs">
              
              {/* Reference Info */}
              <div className="p-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-700 grid grid-cols-2 gap-2 text-[11px]">
                <div>
                  <span className="text-slate-400 font-semibold block uppercase">Saída Original:</span>
                  <span className="font-bold">{returningItem.saidaData} às {returningItem.saidaHora}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-semibold block uppercase">Unidade / Setor:</span>
                  <span className="font-bold">{returningItem.unidade} • {returningItem.setor}</span>
                </div>
              </div>

              {/* Nome do Responsável pelo Retorno */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Nome (Responsável pela Devolução / Recebimento) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Nome de quem está devolvendo ou recebendo no SESMT"
                  value={returnNome}
                  onChange={(e) => setReturnNome(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Identificação do Equipamento Conferida */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Identificação do Equipamento Conferida (TAG / Patrimônio) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Confirme o TAG ou Nº de série físico do equipamento"
                  value={returnIdentificacao}
                  onChange={(e) => setReturnIdentificacao(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-emerald-50/30"
                />
              </div>

              {/* Data & Hora do Retorno */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Data do Retorno *
                  </label>
                  <input
                    type="date"
                    required
                    value={returnData}
                    onChange={(e) => setReturnData(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                    Hora do Retorno *
                  </label>
                  <input
                    type="time"
                    required
                    value={returnHora}
                    onChange={(e) => setReturnHora(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Condição do Equipamento */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Condição Físico-Operacional no Retorno
                </label>
                <select
                  value={returnCondicao}
                  onChange={(e) => setReturnCondicao(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  <option value="Em Perfeitas Condições">Em Perfeitas Condições</option>
                  <option value="Necessita Calibração">Necessita Calibração / Bump Test</option>
                  <option value="Bateria Baixa">Bateria Baixa (Colocar para Carregar)</option>
                  <option value="Avaria / Manutenção">Avaria / Manutenção Preventiva</option>
                </select>
              </div>

              {/* Observações */}
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  Observações Técnicas / Teste de Resposta (Bump Test)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Bump test OK; filtro sem impurezas; bateria 80%"
                  value={returnObs}
                  onChange={(e) => setReturnObs(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setReturningItem(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold shadow-sm hover:shadow transition-all"
                >
                  Confirmar Retorno do Equipamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Apagar Registro Individual */}
      <ConfirmModal
        isOpen={Boolean(movementToDelete)}
        title="Apagar Registro do Medidor?"
        message={`Deseja realmente apagar o registro do medidor de gás "${movementToDelete?.tag}"? Esta ação removerá os dados de saída e retorno.`}
        confirmLabel="Sim, Apagar Registro"
        cancelLabel="Cancelar"
        isDanger={true}
        onConfirm={handleConfirmDelete}
        onCancel={() => setMovementToDelete(null)}
      />

      {/* Modal: Apagar Todos os Registros */}
      <ConfirmModal
        isOpen={showClearAllModal}
        title="Apagar Todos os Registros de Medidores?"
        message="Atenção: Esta ação apagará permanentemente todo o histórico de saídas e retornos de medidores de gás do sistema."
        confirmLabel="Sim, Apagar Todos"
        cancelLabel="Cancelar"
        isDanger={true}
        onConfirm={handleConfirmClearAll}
        onCancel={() => setShowClearAllModal(false)}
      />

      {/* Modal: Limpar Registros Retornados */}
      <ConfirmModal
        isOpen={showClearReturnedModal}
        title="Limpar Registros Retornados?"
        message="Deseja apagar apenas os registros de equipamentos que já foram conferidos e baixados como retornado? Os equipamentos atualmente em campo serão preservados."
        confirmLabel="Limpar Concluídos"
        cancelLabel="Cancelar"
        isDanger={false}
        onConfirm={handleConfirmClearReturned}
        onCancel={() => setShowClearReturnedModal(false)}
      />
    </div>
  );
};
