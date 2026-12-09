/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Fichas de Descaracterização de Espaço Confinado (SMS-F001-REV00)
 * Gestão de Fichas com Indicadores por Unidade Operacional e Área (ADM, Industria, Agrícola, GMA, Posto de combustível, Empacotamento)
 */

import React, { useState, useMemo } from 'react';
import { DecharacterizationForm, DecharUnit } from '../types/nr33.ts';
import { ConfirmModal } from './ConfirmModal.tsx';
import { exportDecharsToExcel } from '../services/excelService.ts';
import { 
  Plus, 
  Search, 
  FileText, 
  Edit2, 
  Trash2, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Calendar, 
  Building, 
  FileCheck, 
  Lock, 
  ArrowLeft, 
  Building2, 
  Factory, 
  Tractor, 
  Wrench, 
  Fuel, 
  Package, 
  Layers, 
  Printer, 
  BarChart3, 
  Filter, 
  Camera, 
  Image as ImageIcon,
  Download,
  Upload,
  FileSpreadsheet
} from 'lucide-react';

interface DecharacterizationListProps {
  forms: DecharacterizationForm[];
  onAddNew: () => void;
  onEdit: (form: DecharacterizationForm) => void;
  onViewReport: (form: DecharacterizationForm) => void;
  onDelete: (id: string) => void;
  onBackToInventory: () => void;
}

export const DECHAR_UNITS_LIST: DecharUnit[] = [
  'ADM',
  'Industria',
  'Agrícola',
  'GMA',
  'Posto de combustível',
  'Empacotamento'
];

export const DecharacterizationList: React.FC<DecharacterizationListProps> = ({
  forms,
  onAddNew,
  onEdit,
  onViewReport,
  onDelete,
  onBackToInventory,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<DecharUnit | 'Todas'>('Todas');
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [itemToDelete, setItemToDelete] = useState<{ id: string; tag: string } | null>(null);

  // Helper for Unit icons
  const getUnitIcon = (unit?: string) => {
    switch (unit) {
      case 'ADM': return Building2;
      case 'Industria': return Factory;
      case 'Agrícola': return Tractor;
      case 'GMA': return Wrench;
      case 'Posto de combustível': return Fuel;
      case 'Empacotamento': return Package;
      default: return Building;
    }
  };

  // Indicators by Unit and Status
  const unitStats = useMemo(() => {
    const stats: Record<DecharUnit, { total: number; approved: number; blocked: number; inReview: number }> = {
      ADM: { total: 0, approved: 0, blocked: 0, inReview: 0 },
      Industria: { total: 0, approved: 0, blocked: 0, inReview: 0 },
      Agrícola: { total: 0, approved: 0, blocked: 0, inReview: 0 },
      GMA: { total: 0, approved: 0, blocked: 0, inReview: 0 },
      'Posto de combustível': { total: 0, approved: 0, blocked: 0, inReview: 0 },
      Empacotamento: { total: 0, approved: 0, blocked: 0, inReview: 0 },
    };

    forms.forEach((f) => {
      const u = f.unidade || 'Industria';
      if (stats[u]) {
        stats[u].total++;
        if (f.status === 'Descaracterizado') stats[u].approved++;
        else if (f.status === 'Bloqueado por Engolfamento') stats[u].blocked++;
        else stats[u].inReview++;
      }
    });

    return stats;
  }, [forms]);

  const filteredForms = useMemo(() => {
    return forms.filter((form) => {
      const matchesSearch =
        form.equipmentTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.sector.toLowerCase().includes(searchQuery.toLowerCase()) ||
        form.confinedSpaceLocation.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = filterStatus === 'All' || form.status === filterStatus;
      const matchesUnit = selectedUnit === 'Todas' || form.unidade === selectedUnit;

      return matchesSearch && matchesStatus && matchesUnit;
    });
  }, [forms, searchQuery, filterStatus, selectedUnit]);

  const totalApproved = forms.filter((f) => f.status === 'Descaracterizado').length;
  const totalBlocked = forms.filter((f) => f.status === 'Bloqueado por Engolfamento').length;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-6 space-y-5 pb-24 font-sans">
      
      {/* Top Header Banner (Unified UISA Gradient) */}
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
              NR 33 · ITENS 33.2.1, 33.2.2 E 33.3.2
            </span>
            <span className="text-emerald-200 text-xs font-semibold">
              Procedimento Corporativo UISA SMS-F001 · Não Enquadramento
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5 pt-1">
            <FileCheck className="w-6 h-6 text-amber-400" />
            <span>Fichas de Descaracterização de EC (SMS-F001)</span>
          </h1>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={() => exportDecharsToExcel(forms)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
            title="Exportar fichas de descaracterização em Excel"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-300" />
            <span>Exportar Excel</span>
          </button>

          <button
            onClick={onAddNew}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F58220] hover:bg-[#e07519] text-white text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer ring-2 ring-orange-300/40"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Nova Ficha (SMS-F001)</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total de Fichas</div>
          <div className="text-2xl font-black text-slate-900 mt-1 font-mono">{forms.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Procedimento SMS-F001</div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">Descaracterizados</div>
          <div className="text-2xl font-black text-emerald-700 mt-1 font-mono">{totalApproved}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Aprovados pelos 3 signatários</div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-[11px] font-bold text-red-600 uppercase tracking-wider">Trava de Segurança</div>
          <div className="text-2xl font-black text-red-600 mt-1 font-mono">{totalBlocked}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Bloqueados por engolfamento</div>
        </div>

        <div className="p-3.5 bg-white border border-slate-200 rounded-xl shadow-xs">
          <div className="text-[11px] font-bold text-amber-600 uppercase tracking-wider">Pendência POP / APR</div>
          <div className="text-2xl font-black text-amber-600 mt-1 font-mono">
            {forms.filter((f) => f.actionPlanPopRequired || f.actionPlanAprPtRequired).length}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">Planos de ação obrigatórios</div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* INDICADORES POR UNIDADE OPERACIONAL (ADM, INDUSTRIA, AGRÍCOLA, GMA, POSTO, EMPACOTAMENTO) */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#F58220]" />
            <span className="text-xs font-black uppercase tracking-wider text-slate-800">
              Indicadores por Unidade e Área de Descaracterização UISA
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-semibold">
            {selectedUnit === 'Todas' ? 'Visão Geral Consolidada' : `Filtrado por: ${selectedUnit}`}
          </span>
        </div>

        {/* 6 Unit Interactive Indicator Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {/* Todas as Unidades */}
          <button
            type="button"
            onClick={() => setSelectedUnit('Todas')}
            className={`flex flex-col items-center justify-center p-2.5 rounded-xl text-center transition-all cursor-pointer border ${
              selectedUnit === 'Todas'
                ? 'bg-emerald-800 text-white border-emerald-900 shadow-md ring-2 ring-emerald-600/30'
                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Layers className="w-4 h-4 mb-1" />
            <span className="text-xs font-bold leading-tight">Todas</span>
            <span className={`text-[10px] mt-0.5 font-bold ${selectedUnit === 'Todas' ? 'text-amber-300' : 'text-slate-500'}`}>
              {forms.length} fichas
            </span>
          </button>

          {/* As 6 Unidades Oficiais */}
          {DECHAR_UNITS_LIST.map((unitKey) => {
            const Icon = getUnitIcon(unitKey);
            const count = unitStats[unitKey]?.total || 0;
            const approved = unitStats[unitKey]?.approved || 0;
            const isSelected = selectedUnit === unitKey;

            return (
              <button
                key={unitKey}
                type="button"
                onClick={() => setSelectedUnit(unitKey)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-xl text-center transition-all cursor-pointer border ${
                  isSelected
                    ? 'bg-emerald-800 text-white border-emerald-900 shadow-md ring-2 ring-emerald-600/30'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <Icon className={`w-4 h-4 mb-1 ${isSelected ? 'text-amber-300' : 'text-slate-500'}`} />
                <span className="text-xs font-bold leading-tight truncate max-w-full">{unitKey}</span>
                <span className={`text-[10px] mt-0.5 font-semibold ${isSelected ? 'text-emerald-100' : 'text-slate-500'}`}>
                  {count} fichas ({approved} apr.)
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Search and Status Filters */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-xs space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por TAG, Unidade, Setor ou Local..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500 bg-slate-50/50"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-500 font-bold uppercase mr-1">Status:</span>
            {['All', 'Descaracterizado', 'Em Análise', 'Bloqueado por Engolfamento'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  filterStatus === st
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {st === 'All' ? 'Todos os Status' : st}
              </button>
            ))}
          </div>

          {/* Export / Import Buttons */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => exportDecharsToExcel(forms)}
              title="Exportar fichas de descaracterização para Excel (.xlsx)"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-[11px] font-bold transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
              <span>Exportar Excel</span>
            </button>

            <button
              type="button"
              onClick={() => {
                const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(forms, null, 2));
                const a = document.createElement('a');
                a.href = dataStr;
                a.download = `Descaracterizacoes_SMS_F001_UISA_${new Date().toISOString().split('T')[0]}.json`;
                document.body.appendChild(a);
                a.click();
                a.remove();
              }}
              title="Exportar backup JSON"
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-[11px] font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-blue-600" />
              <span>JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Cards List */}
      <div className="space-y-3">
        {filteredForms.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-700">Nenhuma ficha de descaracterização encontrada</div>
            <div className="text-xs text-slate-400">Tente ajustar os filtros de unidade ou status acima.</div>
            <button
              onClick={onAddNew}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-700 text-white rounded-xl font-bold text-xs shadow hover:bg-emerald-800"
            >
              <Plus className="w-4 h-4" /> Criar Nova Ficha SMS-F001
            </button>
          </div>
        ) : (
          filteredForms.map((form) => {
            const UnitIcon = getUnitIcon(form.unidade);
            const isApproved = form.status === 'Descaracterizado';
            const isBlocked = form.status === 'Bloqueado por Engolfamento';

            return (
              <div
                key={form.id}
                className="bg-white rounded-xl border border-slate-200 shadow-xs p-3.5 sm:p-4 hover:border-slate-300 transition-all flex flex-col sm:flex-row items-stretch gap-4"
              >
                {/* Foto no Início do Card (image_05c4c85a.png) */}
                <div className="relative shrink-0 w-full sm:w-32 h-32 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center group shadow-2xs">
                  {form.photo1Url || form.photo2Url ? (
                    <>
                      <img
                        src={form.photo1Url || form.photo2Url}
                        alt={`Foto TAG: ${form.equipmentTag}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 cursor-pointer"
                        onClick={() => onViewReport(form)}
                      />
                      <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-slate-900/80 text-white font-black text-[9px] uppercase tracking-wider">
                        {form.photo1Url ? 'Interior Geral' : 'Entrada de BV'}
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-slate-400 p-2 text-center h-full w-full">
                      <Camera className="w-6 h-6 text-slate-300 mb-1" />
                      <span className="text-[10px] font-semibold text-slate-500">Sem Foto</span>
                      <span className="text-[9px] text-slate-400">Edite p/ anexar</span>
                    </div>
                  )}
                </div>

                {/* Conteúdo do Card */}
                <div className="flex-1 min-w-0 flex flex-col justify-between space-y-2.5">
                  {/* Top Row: TAG, Unit, Status Badge */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-black text-sm text-slate-950 bg-amber-50 px-2 py-0.5 rounded border border-amber-300">
                        TAG: {form.equipmentTag}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        <UnitIcon className="w-3.5 h-3.5" />
                        {form.unidade || 'Industria'} • {form.sector}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        Emissão: {new Date(form.surveyDateTime).toLocaleDateString('pt-BR')}
                      </span>
                    </div>

                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-black ${
                        isApproved
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                          : isBlocked
                          ? 'bg-red-100 text-red-800 border border-red-300'
                          : 'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {isApproved && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                      {isBlocked && <AlertTriangle className="w-3 h-3 text-red-600" />}
                      {form.status.toUpperCase()}
                    </span>
                  </div>

                  {/* Local & Solicitante */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 bg-slate-50/70 p-2.5 rounded-lg border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Localização:</span>
                      <span className="font-medium text-slate-900">{form.confinedSpaceLocation || 'Não especificado'}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 font-semibold block uppercase">Solicitante:</span>
                      <span className="font-medium text-slate-900">{form.applicantName}</span>
                    </div>
                  </div>

                  {/* Bottom Actions Bar */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onViewReport(form)}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 transition-colors shadow-2xs"
                      >
                        <Printer className="w-3.5 h-3.5 text-amber-300" />
                        <span>Laudo / PDF (SMS-F001)</span>
                      </button>
                      <button
                        onClick={() => onEdit(form)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>Editar</span>
                      </button>
                    </div>

                    <button
                      onClick={() => setItemToDelete({ id: form.id, tag: form.equipmentTag })}
                      className="p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                      title="Excluir ficha"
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

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(itemToDelete)}
        title="Excluir Ficha de Descaracterização?"
        message={`Deseja realmente apagar a Ficha Oficial SMS-F001 referente ao equipamento TAG ${itemToDelete?.tag}? As assinaturas digitais e avaliações dos 3 pilares serão removidas.`}
        confirmLabel="Sim, Excluir Ficha"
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
    </div>
  );
};
