/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Shield, Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { AppView } from './Sidebar.tsx';

interface NavbarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  isSidebarCollapsed: boolean;
  onToggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
  isSidebarCollapsed,
  onToggleSidebar,
}) => {
  // Breadcrumb / title map
  const getViewTitle = () => {
    switch (currentView) {
      case 'technical_responsible':
        return 'Cadastro de Responsável Técnico & Representante Legal (NR 33)';
      case 'revision_history':
        return 'Histórico de Revisão · Governança Documental';
      case 'list':
        return 'Inventário de Espaços Confinados';
      case 'form':
        return 'Novo Levantamento de Espaço Confinado';
      case 'report':
        return 'Laudo Técnico de Caracterização NR 33';
      case 'decharacterization_list':
        return 'Fichas de Descaracterização (SMS-F001)';
      case 'decharacterization_form':
        return 'Preenchimento de Ficha de Descaracterização';
      case 'decharacterization_report':
        return 'Laudo de Descaracterização SMS-F001';
      default:
        return 'Gestão de Espaços Confinados NR 33';
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] border-b-[3.5px] border-[#F58220] text-white shadow-xl no-print w-full">
      <div className="w-full px-2.5 sm:px-4 lg:px-6 h-20 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4">
        
        {/* Zone 1: Sidebar Toggle + UISA Logo + Shield + Brand */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Sidebar Toggle Button (Abrir / Recuar Menu) */}
          <button
            type="button"
            onClick={onToggleSidebar}
            title={isSidebarCollapsed ? 'Abrir menu lateral' : 'Recuar menu lateral'}
            className="p-2 sm:p-2.5 rounded-xl bg-black/20 hover:bg-black/35 text-white border border-white/20 transition-all cursor-pointer flex items-center justify-center shrink-0 active:scale-95"
            aria-label="Alternar Menu Lateral"
          >
            {isSidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5 text-amber-300" />
            ) : (
              <PanelLeftClose className="w-5 h-5 text-white" />
            )}
          </button>

          {/* UISA Brand Link */}
          <button
            onClick={() => onNavigate('list')}
            className="flex items-center gap-2 sm:gap-3 text-left group py-1 cursor-pointer"
          >
            {/* UISA Corporate White Logo */}
            <div className="flex items-center shrink-0">
              <img
                src="/assets/aistudio/uisa_logo_white.png"
                alt="UISA Bioenergia"
                className="h-8 sm:h-9 md:h-10 w-auto max-w-[110px] sm:max-w-[145px] object-contain drop-shadow-sm transition-transform group-hover:scale-105"
              />
            </div>

            {/* Subtle vertical separator */}
            <div className="h-7 w-px bg-white/20 shrink-0 hidden xs:block"></div>

            {/* Visual Differential in Orange #F58220 with White Shield */}
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#F58220] text-white flex items-center justify-center font-black shadow-md shadow-black/25 group-hover:scale-105 transition-all border border-white/30 shrink-0">
              <Shield className="w-5 h-5 sm:w-5.5 sm:h-5.5 fill-white text-white" />
            </div>

            {/* Brand Title and UISA SST Badge */}
            <div className="flex flex-col justify-center">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="text-sm sm:text-base md:text-lg font-black tracking-tight text-white whitespace-nowrap block leading-tight">
                  NR 33 ConfinApp
                </span>
                <span className="text-[10px] sm:text-[11px] font-extrabold px-1.5 sm:px-2 py-0.5 rounded-full bg-[#F58220] text-white shadow-xs uppercase tracking-wider border border-white/30 whitespace-nowrap">
                  UISA SST
                </span>
              </div>
              <span className="hidden xl:block text-[10px] text-emerald-100/90 font-medium uppercase tracking-wider mt-0.5 whitespace-nowrap">
                Segurança do Trabalho · Espaços Confinados
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Current Context Section Title / Breadcrumb (Clean & Professional) */}
        <div className="hidden md:flex items-center gap-2 overflow-hidden px-3 py-1.5 rounded-xl bg-black/15 border border-white/10 max-w-xl">
          <span className="w-2 h-2 rounded-full bg-[#F58220] shrink-0"></span>
          <span className="text-xs font-bold text-white truncate">
            {getViewTitle()}
          </span>
        </div>

        {/* Zone 3: Complexo Industrial UISA Indicator */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-[11px] font-black text-white leading-tight">
              Complexo Agroindustrial UISA
            </span>
            <span className="text-[10px] text-emerald-200/90 font-medium font-mono">
              Nova Olímpia · MT
            </span>
          </div>
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-4 ring-emerald-500/30 animate-pulse" title="Sistema Online"></div>
        </div>

      </div>
    </header>
  );
};
