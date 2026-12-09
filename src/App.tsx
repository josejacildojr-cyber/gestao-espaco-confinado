/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ConfinedSpace, DecharacterizationForm } from './types/nr33.ts';
import { 
  getStoredConfinedSpaces, 
  saveSingleConfinedSpace, 
  deleteConfinedSpace, 
  clearAllConfinedSpaces,
  exportDatabaseJSON, 
  importDatabaseJSON, 
  resetToSeedData,
  getStoredDecharacterizations,
  saveSingleDecharacterization,
  deleteDecharacterization
} from './services/storage.ts';
import { Navbar } from './components/Navbar.tsx';
import { Sidebar, AppView } from './components/Sidebar.tsx';
import { ConfinedSpaceList } from './components/ConfinedSpaceList.tsx';
import { ConfinedSpaceForm } from './components/ConfinedSpaceForm.tsx';
import { InspectionReport } from './components/InspectionReport.tsx';
import { DecharacterizationList } from './components/DecharacterizationList.tsx';
import { DecharacterizationModule } from './components/DecharacterizationModule.tsx';
import { DecharacterizationReport } from './components/DecharacterizationReport.tsx';
import { RevisionHistoryView } from './components/RevisionHistoryView.tsx';
import { TechnicalResponsibleManagement } from './components/TechnicalResponsibleManagement.tsx';
import { TechnicalSpecsModal } from './components/TechnicalSpecsModal.tsx';
import { Check } from 'lucide-react';

export default function App() {
  const [spaces, setSpaces] = useState<ConfinedSpace[]>([]);
  const [decharacterizations, setDecharacterizations] = useState<DecharacterizationForm[]>([]);
  
  const [currentView, setCurrentView] = useState<AppView>('list');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  
  const [editingSpace, setEditingSpace] = useState<ConfinedSpace | null>(null);
  const [reportSpace, setReportSpace] = useState<ConfinedSpace | null>(null);
  
  const [editingDechar, setEditingDechar] = useState<DecharacterizationForm | null>(null);
  const [reportDechar, setReportDechar] = useState<DecharacterizationForm | null>(null);

  const [revisionInitialTab, setRevisionInitialTab] = useState<
    'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao'
  >('procedimento');

  const [isMobileSimulator, setIsMobileSimulator] = useState(false);
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setSpaces(getStoredConfinedSpaces());
    setDecharacterizations(getStoredDecharacterizations());

    const handleUpdate = () => {
      setSpaces(getStoredConfinedSpaces());
      setDecharacterizations(getStoredDecharacterizations());
    };
    window.addEventListener('nr33_space_updated', handleUpdate);
    return () => window.removeEventListener('nr33_space_updated', handleUpdate);
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Navigation dispatcher
  const handleNavigate = (view: AppView) => {
    if (view === 'form') {
      handleAddNewEC();
    } else {
      setCurrentView(view);
    }
  };

  // EC Handlers
  const handleOpenRevisionHistory = (tab?: 'procedimento' | 'programa' | 'analise_risco' | 'carta_rt' | 'ficha_descaracterizacao') => {
    if (tab) {
      setRevisionInitialTab(tab);
    }
    setCurrentView('revision_history');
  };

  const handleAddNewEC = () => {
    setEditingSpace(null);
    setCurrentView('form');
  };

  const handleEditEC = (space: ConfinedSpace) => {
    setEditingSpace(space);
    setCurrentView('form');
  };

  const handleSaveSpace = (space: ConfinedSpace) => {
    const updated = saveSingleConfinedSpace(space);
    setSpaces(updated);
    showToast(`Levantamento do ${space.equipmentTag || space.name} salvo com sucesso no banco offline.`);
    setCurrentView('list');
    setEditingSpace(null);
  };

  const handleGenerateReportNow = (space: ConfinedSpace) => {
    const updated = saveSingleConfinedSpace(space);
    setSpaces(updated);
    setReportSpace(space);
    setCurrentView('report');
  };

  const handleViewReport = (space: ConfinedSpace) => {
    setReportSpace(space);
    setCurrentView('report');
  };

  const handleDeleteEC = (id: string) => {
    const updated = deleteConfinedSpace(id);
    setSpaces(updated);
    showToast('Espaço Confinado removido com sucesso.');
  };

  const handleDuplicateEC = (space: ConfinedSpace) => {
    const duplicated: ConfinedSpace = {
      ...space,
      id: `ec-${Date.now()}`,
      equipmentTag: `${space.equipmentTag}-DUP`,
      name: `${space.name} (Cópia)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = saveSingleConfinedSpace(duplicated);
    setSpaces(updated);
    showToast(`Levantamento duplicado como ${duplicated.equipmentTag}.`);
  };

  // Decharacterization Handlers
  const handleAddNewDechar = (initialParams?: {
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
  }) => {
    if (initialParams) {
      const templateForm: DecharacterizationForm = {
        id: `desc-${Date.now()}`,
        documentCode: 'SMS-F001-REV00',
        company: initialParams.company || 'Usinas Itamarati S/A - UISA',
        sector: initialParams.sector || '',
        equipmentTag: initialParams.tag || '',
        confinedSpaceLocation: initialParams.location || '',
        applicantName: initialParams.applicant || 'Técnico de Segurança (SST)',
        surveyDateTime: new Date().toISOString(),
        criteria: {
          designedForContinuousHumanOccupancy: initialParams.criteria?.designedForContinuousHumanOccupancy ?? false,
          commentContinuousOccupancy: '',
          hasLimitedEntryExit: initialParams.criteria?.hasLimitedEntryExit ?? false,
          commentLimitedEntryExit: '',
          hasDangerousAtmosphere: initialParams.criteria?.hasDangerousAtmosphere ?? false,
          commentDangerousAtmosphere: '',
          hasEngulfmentRisk: initialParams.criteria?.hasEngulfmentRisk ?? false,
          commentEngulfmentRisk: '',
        },
        actionPlanPopRequired: true,
        actionPlanAprPtRequired: true,
        technicalResponsible: {
          name: 'Carlos Eduardo Mendes',
          role: 'Responsável Técnico (Eng. Segurança)',
          registration: 'CREA 148920/D',
          date: new Date().toLocaleString('pt-BR'),
        },
        safetyTechnician: {
          name: 'José Jacildo',
          role: 'Técnico em Segurança do Trabalho (TST)',
          registration: 'MTE 0048219-SP',
          date: new Date().toLocaleString('pt-BR'),
        },
        areaManager: {
          name: '',
          role: 'Gestor da Área Operacional',
          date: new Date().toLocaleString('pt-BR'),
        },
        formalDeclarationText:
          'Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área. Ressaltamos a obrigatoriedade da elaboração/revisão de Procedimento Operacional Padrão (POP) e Análise Preliminar de Risco (APR) ou Permissão de Trabalho (PT) contemplando riscos remanescentes.',
        status: initialParams.criteria?.hasEngulfmentRisk ? 'Bloqueado por Engolfamento' : 'Descaracterizado',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setEditingDechar(templateForm);
    } else {
      setEditingDechar(null);
    }
    setCurrentView('decharacterization_form');
  };

  const handleSaveDechar = (form: DecharacterizationForm) => {
    const updated = saveSingleDecharacterization(form);
    setDecharacterizations(updated);
    // Reload spaces so that the newly decharacterized space is removed from the active EC inventory
    setSpaces(getStoredConfinedSpaces());
    showToast(`✓ Ficha SMS-F001 (${form.equipmentTag}) salva! Equipamento retirado da lista de ativos e transferido para a Descaracterização.`);
    setCurrentView('decharacterization_list');
    setEditingDechar(null);
  };

  const handleViewDecharReport = (form: DecharacterizationForm) => {
    setReportDechar(form);
    setCurrentView('decharacterization_report');
  };

  const handleDeleteDechar = (id: string) => {
    const updated = deleteDecharacterization(id);
    setDecharacterizations(updated);
    setSpaces(getStoredConfinedSpaces());
    showToast('Ficha de descaracterização removida.');
  };

  // Database Handlers
  const handleExportJSON = () => {
    const jsonStr = exportDatabaseJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NR33_UISA_Inventario_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup do inventário exportado com sucesso.');
  };

  const handleImportJSON = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importDatabaseJSON(content);
      if (success) {
        setSpaces(getStoredConfinedSpaces());
        showToast('Inventário importado e sincronizado com sucesso.');
      } else {
        alert('Erro ao importar arquivo JSON. Formato inválido.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllEC = () => {
    clearAllConfinedSpaces();
    setSpaces([]);
    showToast('Todo o inventário de Espaços Confinados foi limpo.');
  };

  const handleResetSeedData = () => {
    const reset = resetToSeedData();
    setSpaces(reset);
    setDecharacterizations(getStoredDecharacterizations());
    showToast('Dados de demonstração restaurados.');
  };

  // Active spaces count
  const activeSpacesCount = spaces.filter(s => !s.isDecharacterized).length;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-[#007960] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 text-xs font-bold border border-emerald-400 animate-in fade-in slide-in-from-top-2 no-print">
          <Check className="w-4 h-4 text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Header (Cleaned up, navigation items moved to Sidebar) */}
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        isSidebarCollapsed={isSidebarCollapsed}
        onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      {/* Full Layout: Left Collapsible Sidebar + Right Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Sidebar strictly containing the 8 requested items in exact sequence */}
        <Sidebar
          currentView={currentView}
          onNavigate={handleNavigate}
          onOpenSpecs={() => setIsSpecsOpen(true)}
          isMobileSimulator={isMobileSimulator}
          onToggleSimulator={() => setIsMobileSimulator(!isMobileSimulator)}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          counts={{
            spaces: activeSpacesCount,
            dechars: decharacterizations.length,
          }}
        />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto min-w-0">
          
          {/* Fullscreen Printable Reports */}
          {currentView === 'report' && reportSpace ? (
            <InspectionReport
              space={reportSpace}
              onBack={() => setCurrentView('list')}
            />
          ) : currentView === 'decharacterization_report' && reportDechar ? (
            <DecharacterizationReport
              form={reportDechar}
              onBack={() => setCurrentView('decharacterization_list')}
            />
          ) : isMobileSimulator ? (
            /* Smartphone Simulator Frame */
            <div className="py-8 flex justify-center bg-slate-800 min-h-[calc(100vh-80px)] px-4">
              <div className="w-full max-w-[400px] bg-slate-100 rounded-[44px] shadow-2xl border-[10px] border-slate-950 overflow-hidden flex flex-col relative h-[844px]">
                <div className="bg-slate-950 h-6 flex items-center justify-center shrink-0">
                  <div className="w-20 h-3.5 bg-black rounded-full mb-1"></div>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                  {currentView === 'technical_responsible' && (
                    <TechnicalResponsibleManagement
                      onNavigateToGovernance={() => handleOpenRevisionHistory('carta_rt')}
                    />
                  )}
                  {currentView === 'list' && (
                    <ConfinedSpaceList
                      spaces={spaces}
                      onAddNew={handleAddNewEC}
                      onEdit={handleEditEC}
                      onViewReport={handleViewReport}
                      onDelete={handleDeleteEC}
                      onDuplicate={handleDuplicateEC}
                      onExportJSON={handleExportJSON}
                      onImportJSON={handleImportJSON}
                      onResetSeedData={handleResetSeedData}
                      onOpenSpecs={() => setIsSpecsOpen(true)}
                      onOpenDecharacterizationList={() => setCurrentView('decharacterization_list')}
                      onOpenDecharacterizationForm={handleAddNewDechar}
                      onOpenRevisionHistory={handleOpenRevisionHistory}
                      onClearAll={handleClearAllEC}
                    />
                  )}
                  {currentView === 'form' && (
                    <ConfinedSpaceForm
                      initialData={editingSpace}
                      onSave={handleSaveSpace}
                      onCancel={() => {
                        setCurrentView('list');
                        setEditingSpace(null);
                      }}
                      onGenerateReportNow={handleGenerateReportNow}
                      onOpenDecharacterization={handleAddNewDechar}
                    />
                  )}
                  {currentView === 'decharacterization_list' && (
                    <DecharacterizationList
                      forms={decharacterizations}
                      onAddNew={() => handleAddNewDechar()}
                      onEdit={(form) => {
                        setEditingDechar(form);
                        setCurrentView('decharacterization_form');
                      }}
                      onViewReport={handleViewDecharReport}
                      onDelete={handleDeleteDechar}
                      onBackToInventory={() => setCurrentView('list')}
                    />
                  )}
                  {currentView === 'decharacterization_form' && (
                    <DecharacterizationModule
                      initialForm={editingDechar}
                      onSave={handleSaveDechar}
                      onCancel={() => {
                        setCurrentView('decharacterization_list');
                        setEditingDechar(null);
                      }}
                      onViewReport={handleViewDecharReport}
                    />
                  )}
                  {currentView === 'revision_history' && (
                    <RevisionHistoryView
                      onBackToInventory={() => setCurrentView('list')}
                      onNavigateToForm={handleAddNewEC}
                      onNavigateToDecharacterization={() => setCurrentView('decharacterization_list')}
                      onNavigateToDecharacterizationForm={handleAddNewDechar}
                      initialTab={revisionInitialTab}
                    />
                  )}
                </div>

                <div className="bg-white/80 backdrop-blur-sm h-5 flex items-center justify-center shrink-0 border-t border-slate-200">
                  <div className="w-28 h-1 bg-slate-400 rounded-full"></div>
                </div>
              </div>
            </div>
          ) : (
            /* Standard Full Responsive View */
            <div className="p-2 sm:p-4 md:p-6 max-w-7xl mx-auto">
              {currentView === 'technical_responsible' && (
                <TechnicalResponsibleManagement
                  onNavigateToGovernance={() => handleOpenRevisionHistory('carta_rt')}
                />
              )}
              {currentView === 'list' && (
                <ConfinedSpaceList
                  spaces={spaces}
                  onAddNew={handleAddNewEC}
                  onEdit={handleEditEC}
                  onViewReport={handleViewReport}
                  onDelete={handleDeleteEC}
                  onDuplicate={handleDuplicateEC}
                  onExportJSON={handleExportJSON}
                  onImportJSON={handleImportJSON}
                  onResetSeedData={handleResetSeedData}
                  onOpenSpecs={() => setIsSpecsOpen(true)}
                  onOpenDecharacterizationList={() => setCurrentView('decharacterization_list')}
                  onOpenDecharacterizationForm={handleAddNewDechar}
                  onOpenRevisionHistory={handleOpenRevisionHistory}
                  onClearAll={handleClearAllEC}
                />
              )}
              {currentView === 'form' && (
                <ConfinedSpaceForm
                  initialData={editingSpace}
                  onSave={handleSaveSpace}
                  onCancel={() => {
                    setCurrentView('list');
                    setEditingSpace(null);
                  }}
                  onGenerateReportNow={handleGenerateReportNow}
                  onOpenDecharacterization={handleAddNewDechar}
                />
              )}
              {currentView === 'decharacterization_list' && (
                <DecharacterizationList
                  forms={decharacterizations}
                  onAddNew={() => handleAddNewDechar()}
                  onEdit={(form) => {
                    setEditingDechar(form);
                    setCurrentView('decharacterization_form');
                  }}
                  onViewReport={handleViewDecharReport}
                  onDelete={handleDeleteDechar}
                  onBackToInventory={() => setCurrentView('list')}
                />
              )}
              {currentView === 'decharacterization_form' && (
                <DecharacterizationModule
                  initialForm={editingDechar}
                  onSave={handleSaveDechar}
                  onCancel={() => {
                    setCurrentView('decharacterization_list');
                    setEditingDechar(null);
                  }}
                  onViewReport={handleViewDecharReport}
                />
              )}
              {currentView === 'revision_history' && (
                <RevisionHistoryView
                  onBackToInventory={() => setCurrentView('list')}
                  onNavigateToForm={handleAddNewEC}
                  onNavigateToDecharacterization={() => setCurrentView('decharacterization_list')}
                  onNavigateToDecharacterizationForm={handleAddNewDechar}
                  initialTab={revisionInitialTab}
                />
              )}
            </div>
          )}
        </main>
      </div>

      {/* Technical Specifications Modal */}
      <TechnicalSpecsModal
        isOpen={isSpecsOpen}
        onClose={() => setIsSpecsOpen(false)}
      />
    </div>
  );
}
