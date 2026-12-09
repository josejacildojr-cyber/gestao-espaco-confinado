/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Sidebar Component for NR 33 ConfinApp (UISA SST)
 * Collapsible left navigation menu strictly following the requested sequence:
 * 1. Cadastro responsável técnico
 * 2. Histórico de revisão
 * 3. Inventário de ECs
 * 4. Descaracterização
 * 5. Novo lançamento
 * 6. Guia & SP
 * 7. Online / Sincronizado
 * 8. Smartphone
 */

import React, { useState, useEffect } from 'react';
import { 
  UserCheck, 
  History, 
  Layers, 
  FileCheck, 
  PlusCircle, 
  FileCode2, 
  Wifi, 
  WifiOff, 
  Smartphone, 
  Monitor, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  Menu,
  X,
  Radio,
  CheckCircle2,
  Database
} from 'lucide-react';

export type AppView = 
  | 'list' 
  | 'form' 
  | 'report' 
  | 'decharacterization_list' 
  | 'decharacterization_form' 
  | 'decharacterization_report' 
  | 'revision_history'
  | 'technical_responsible';

interface SidebarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenSpecs: () => void;
  isMobileSimulator: boolean;
  onToggleSimulator: () => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  counts?: {
    spaces: number;
    dechars: number;
  };
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onNavigate,
  onOpenSpecs,
  isMobileSimulator,
  onToggleSimulator,
  isCollapsed,
  onToggleCollapse,
  counts = { spaces: 0, dechars: 0 },
}) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [showSyncInfoModal, setShowSyncInfoModal] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Menu items in EXACT user requested sequence:
  // 1. Cadastro responsável técnico
  // 2. Histórico de revisão
  // 3. Inventário de ECs
  // 4. Descaracterização
  // 5. Novo lançamento
  // 6. Guia & SP
  // 7. Online / Sincronizado
  // 8. Smartphone
  const menuItems = [
    {
      id: 'technical_responsible',
      label: 'Cadastro Responsável Técnico',
      shortLabel: 'Cad. RT',
      icon: UserCheck,
      action: () => {
        onNavigate('technical_responsible');
        setIsMobileOpen(false);
      },
      isActive: currentView === 'technical_responsible',
      badge: 'NR 33.3.1',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    },
    {
      id: 'revision_history',
      label: 'Histórico de Revisão',
      shortLabel: 'Histórico',
      icon: History,
      action: () => {
        onNavigate('revision_history');
        setIsMobileOpen(false);
      },
      isActive: currentView === 'revision_history',
      badge: 'PGR/PEC',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/30',
    },
    {
      id: 'list',
      label: 'Inventário de ECs',
      shortLabel: 'Inventário',
      icon: Layers,
      action: () => {
        onNavigate('list');
        setIsMobileOpen(false);
      },
      isActive: currentView === 'list' || currentView === 'report',
      badge: counts.spaces > 0 ? `${counts.spaces}` : undefined,
      badgeColor: 'bg-[#F58220] text-white',
    },
    {
      id: 'decharacterization_list',
      label: 'Descaracterização',
      shortLabel: 'Descaract.',
      icon: FileCheck,
      action: () => {
        onNavigate('decharacterization_list');
        setIsMobileOpen(false);
      },
      isActive: currentView === 'decharacterization_list' || currentView === 'decharacterization_form' || currentView === 'decharacterization_report',
      badge: counts.dechars > 0 ? `${counts.dechars}` : 'SMS-F001',
      badgeColor: 'bg-emerald-600 text-white',
    },
    {
      id: 'form',
      label: 'Novo Lançamento',
      shortLabel: 'Novo EC',
      icon: PlusCircle,
      action: () => {
        onNavigate('form');
        setIsMobileOpen(false);
      },
      isActive: currentView === 'form',
      badge: '+ Cadastrar',
      badgeColor: 'bg-[#F58220]/25 text-[#F58220] border-[#F58220]/40',
    },
    {
      id: 'specs',
      label: 'Guia & SP',
      shortLabel: 'Guia & SP',
      icon: FileCode2,
      action: () => {
        onOpenSpecs();
        setIsMobileOpen(false);
      },
      isActive: false,
      badge: 'Normas',
      badgeColor: 'bg-blue-500/20 text-blue-300 border-blue-400/30',
    },
    {
      id: 'online_sync',
      label: isOnline ? 'Online / Sincronizado' : 'Modo Offline (Local)',
      shortLabel: isOnline ? 'Online' : 'Offline',
      icon: isOnline ? Wifi : WifiOff,
      action: () => {
        setShowSyncInfoModal(true);
        setIsMobileOpen(false);
      },
      isActive: false,
      isStatusItem: true,
      badge: isOnline ? 'OK' : 'Local',
      badgeColor: isOnline ? 'bg-emerald-500 text-white' : 'bg-amber-600 text-white',
    },
    {
      id: 'smartphone',
      label: isMobileSimulator ? 'Visualização Expandida' : 'Modo Smartphone',
      shortLabel: isMobileSimulator ? 'Expandir' : 'Mobile',
      icon: isMobileSimulator ? Monitor : Smartphone,
      action: () => {
        onToggleSimulator();
        setIsMobileOpen(false);
      },
      isActive: isMobileSimulator,
      badge: isMobileSimulator ? '390px' : 'Tela Cheia',
      badgeColor: 'bg-purple-500/25 text-purple-200 border-purple-400/30',
    },
  ];

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Floating Toggle Button for Mobile Screens */}
      <button
        type="button"
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="fixed bottom-4 left-4 z-50 md:hidden p-3 rounded-full bg-[#007960] text-white shadow-2xl border-2 border-[#F58220] flex items-center justify-center hover:scale-105 active:scale-95 transition-all"
        title="Menu de Navegação"
        aria-label="Abrir Menu de Navegação"
      >
        {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5 text-amber-300" />}
      </button>

      {/* Main Sidebar Element */}
      <aside
        className={`fixed md:sticky top-20 z-30 h-[calc(100vh-5rem)] bg-gradient-to-b from-[#003d30] via-[#004d3c] to-[#002f25] border-r-2 border-[#007960]/60 text-white shadow-2xl transition-all duration-300 ease-in-out flex flex-col justify-between shrink-0 no-print select-none ${
          isMobileOpen
            ? 'left-0 w-72 translate-x-0'
            : '-translate-x-full md:translate-x-0'
        } ${isCollapsed ? 'md:w-18' : 'md:w-68'}`}
      >
        {/* Top Control Bar: Abrir / Recuar Menu Toggle */}
        <div className="p-3 border-b border-white/10 flex items-center justify-between gap-2">
          {!isCollapsed && (
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="w-2 h-2 rounded-full bg-[#F58220] animate-pulse shrink-0"></span>
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-200/90 truncate">
                Navegação NR 33
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCollapsed ? 'Abrir menu lateral' : 'Recuar menu lateral'}
            className={`p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-200 hover:text-white border border-white/15 transition-all cursor-pointer flex items-center justify-center ${
              isCollapsed ? 'mx-auto w-10 h-10' : ''
            }`}
          >
            {isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-amber-400" />
            ) : (
              <div className="flex items-center gap-1.5 text-xs font-bold px-1">
                <ChevronLeft className="w-4 h-4 text-amber-400" />
                <span className="text-[10px] text-white/80">Recuar</span>
              </div>
            )}
          </button>
        </div>

        {/* Middle: Strictly Ordered Navigation List */}
        <nav className="flex-1 overflow-y-auto no-scrollbar p-2 space-y-1.5 py-3">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            const isOnlineItem = item.id === 'online_sync';

            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                title={item.label}
                className={`w-full flex items-center rounded-xl transition-all group relative cursor-pointer ${
                  isCollapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
                } ${
                  item.isActive
                    ? 'bg-gradient-to-r from-[#F58220] to-[#e07519] text-white shadow-lg shadow-black/20 font-black'
                    : 'text-white/85 hover:text-white hover:bg-white/10'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-all ${
                      item.isActive
                        ? 'bg-white/20 text-white'
                        : isOnlineItem
                        ? isOnline
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : 'bg-amber-500/20 text-amber-300'
                        : 'bg-black/20 text-emerald-300 group-hover:text-white group-hover:bg-white/15'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  {!isCollapsed && (
                    <div className="text-left min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold leading-tight block truncate">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-200/70 block truncate">
                        {index + 1}. Item
                      </span>
                    </div>
                  )}
                </div>

                {/* Right Badge when Expanded */}
                {!isCollapsed && item.badge && (
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border border-white/20 shrink-0 ml-1 ${
                      item.badgeColor || 'bg-white/20 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Tooltip for Collapsed Mode */}
                {isCollapsed && (
                  <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-bold rounded-lg whitespace-nowrap opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-xl border border-slate-700">
                    <span className="text-[#F58220] mr-1">#{index + 1}</span>
                    {item.label}
                    {item.badge && (
                      <span className="ml-1.5 text-[10px] text-emerald-300">({item.badge})</span>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Status Card */}
        <div className="p-3 border-t border-white/10 bg-black/20">
          {!isCollapsed ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-emerald-200 font-bold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-amber-400" />
                  <span>Banco Offline</span>
                </span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {isOnline ? 'Sincronizado' : 'Local'}
                </span>
              </div>
              <div className="text-[10px] text-slate-300 leading-tight">
                Portaria MTP 1.690/22 · Complexo Industrial UISA Nova Olímpia MT
              </div>
            </div>
          ) : (
            <div className="flex justify-center" title="Sistema Conectado / Armazenamento Local Ativo">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-500/30"></span>
            </div>
          )}
        </div>
      </aside>

      {/* Sync Info Modal */}
      {showSyncInfoModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 text-slate-900">
            {/* Unified UISA Gradient Header Banner */}
            <div className="bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] text-white p-5 border-b-4 border-[#F58220] flex items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-[10px] font-black tracking-wider uppercase bg-[#F58220] text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
                    NR 33 · CONECTIVIDADE
                  </span>
                  <span className="text-[11px] font-bold text-emerald-200">
                    UISA Bioenergia
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                  {isOnline ? <Wifi className="w-5 h-5 text-emerald-300" /> : <WifiOff className="w-5 h-5 text-amber-300" />}
                  <span>{isOnline ? 'Online / Sincronizado' : 'Modo Offline Ativo (Local)'}</span>
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSyncInfoModal(false)}
                className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-3 text-xs leading-relaxed">
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <strong className="text-emerald-950 block mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    <span>Armazenamento Offline Seguro (IndexedDB / LocalStorage)</span>
                  </strong>
                  <p className="text-emerald-900">
                    Todas as fichas de caracterização, croquis, assinaturas digitais e fichas de descaracterização são gravadas localmente de forma imediata. O trabalho em campo continua normalmente sem sinal de internet.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Espaços Confinados</span>
                    <strong className="text-base font-black text-slate-900 font-mono">{counts.spaces}</strong>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 block text-[10px]">Descaracterizações</span>
                    <strong className="text-base font-black text-emerald-700 font-mono">{counts.dechars}</strong>
                  </div>
                </div>
              </div>

              <div className="text-right pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowSyncInfoModal(false)}
                  className="px-4 py-2 rounded-xl bg-[#007960] text-white text-xs font-bold hover:bg-[#00624d] cursor-pointer"
                >
                  Entendido
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
