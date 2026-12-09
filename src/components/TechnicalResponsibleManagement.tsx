/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Component: Cadastro de Responsável Técnico e Representante Legal (NR 33)
 * Manages appointments, periods of responsibility (start and end dates),
 * SST Technical Responsible and Company Legal Representative credentials,
 * digital signature collection, PDF printing/export, scanned signed PDF uploads,
 * Excel / JSON import and export, and live synchronization with Carta RT (Governança Documental).
 */

import React, { useState, useEffect, useRef } from 'react';
import { TechnicalResponsibleRecord, PersonRegistration, DigitalSignature } from '../types/nr33.ts';
import { 
  getStoredTechnicalResponsibles, 
  saveTechnicalResponsibleRecord, 
  deleteTechnicalResponsibleRecord,
  clearTechnicalResponsibleHistory,
  getCurrentTechnicalResponsible,
  uploadScannedPdfToCurrent,
  saveSignatureToCurrent
} from '../services/technicalResponsibleStorage.ts';
import { 
  exportTechnicalResponsiblesToExcel, 
  parseTechnicalResponsiblesFromExcel 
} from '../services/excelService.ts';
import { SignatureCanvas } from './SignatureCanvas.tsx';
import { 
  ShieldCheck, 
  UserCheck, 
  Calendar, 
  FileText, 
  Upload, 
  Printer, 
  Save, 
  Plus, 
  Trash2, 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  Edit3, 
  PenTool, 
  Building2, 
  Award, 
  Briefcase, 
  Clock, 
  FileCheck,
  Check,
  X,
  ExternalLink,
  ChevronRight,
  Smartphone
} from 'lucide-react';

interface TechnicalResponsibleManagementProps {
  onNavigateToGovernance?: () => void;
}

export const TechnicalResponsibleManagement: React.FC<TechnicalResponsibleManagementProps> = ({
  onNavigateToGovernance,
}) => {
  const [records, setRecords] = useState<TechnicalResponsibleRecord[]>([]);
  const [selectedRecordId, setSelectedRecordId] = useState<string>('');
  const [editingRecord, setEditingRecord] = useState<TechnicalResponsibleRecord | null>(null);

  // Digital Signature Modal
  const [signingTarget, setSigningTarget] = useState<'rt' | 'legal' | null>(null);

  // Scanned PDF Viewer Modal
  const [viewingScannedPdf, setViewingScannedPdf] = useState<string | null>(null);

  // Print Mode
  const [isPrintPreview, setIsPrintPreview] = useState<boolean>(false);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const excelImportInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    loadRecords();
    const handleUpdate = () => loadRecords();
    window.addEventListener('nr33_technical_responsible_updated', handleUpdate);
    return () => window.removeEventListener('nr33_technical_responsible_updated', handleUpdate);
  }, []);

  const loadRecords = () => {
    const list = getStoredTechnicalResponsibles();
    setRecords(list);
    const current = list.find(r => r.isCurrent) || list[0];
    if (current && (!editingRecord || !list.some(r => r.id === editingRecord.id))) {
      setSelectedRecordId(current.id);
      setEditingRecord({ ...current });
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSelectRecord = (record: TechnicalResponsibleRecord) => {
    setSelectedRecordId(record.id);
    setEditingRecord({ ...record });
  };

  const handleCreateNew = () => {
    const newRecord: TechnicalResponsibleRecord = {
      id: `tr-${Date.now()}`,
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      isCurrent: records.length === 0,
      status: records.length === 0 ? 'Vigente' : 'Em Análise',
      artNumber: 'ART CREA-SP nº 280' + Math.floor(1000000 + Math.random() * 9000000),
      notes: 'Nomeação formal de Responsável Técnico em conformidade com o item 33.3.1 da NR 33.',
      technicalResponsible: {
        matricula: '',
        cpf: '',
        nome: '',
        cargo: 'Engenheiro de Segurança do Trabalho',
        registroProfissional: 'CREA ',
      },
      legalRepresentative: {
        matricula: '',
        cpf: '',
        nome: '',
        cargo: 'Diretor de Gente, Inovação e Administração',
        registroProfissional: 'Procurador Legal',
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setEditingRecord(newRecord);
    setSelectedRecordId(newRecord.id);
    showToast('Novo formulário de nomeação pronto para preenchimento.');
  };

  const handleSave = () => {
    if (!editingRecord) return;
    if (!editingRecord.technicalResponsible.nome.trim()) {
      showToast('⚠️ Informe o nome completo do Responsável Técnico (SST).');
      return;
    }
    if (!editingRecord.startDate) {
      showToast('⚠️ Informe a data de início da responsabilidade.');
      return;
    }

    const updatedList = saveTechnicalResponsibleRecord(editingRecord);
    setRecords(updatedList);
    setSelectedRecordId(editingRecord.id);
    showToast('✓ Cadastro salvo e sincronizado automaticamente com a Carta RT na Governança Documental!');
  };

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro de Responsável Técnico?')) {
      const remaining = deleteTechnicalResponsibleRecord(id);
      setRecords(remaining);
      if (remaining.length > 0) {
        setEditingRecord({ ...remaining[0] });
        setSelectedRecordId(remaining[0].id);
      } else {
        handleCreateNew();
      }
      showToast('Registro excluído com sucesso.');
    }
  };

  const handleClearHistory = () => {
    if (confirm('Deseja realmente apagar o histórico de nomeações anteriores, mantendo apenas o mandato vigente?')) {
      const remaining = clearTechnicalResponsibleHistory(true);
      setRecords(remaining);
      if (remaining.length > 0) {
        setEditingRecord({ ...remaining[0] });
        setSelectedRecordId(remaining[0].id);
      }
      showToast('✓ Histórico de nomeações anteriores apagado com sucesso.');
    }
  };

  const handleSetAsCurrent = (record: TechnicalResponsibleRecord) => {
    const updated = {
      ...record,
      isCurrent: true,
      status: 'Vigente' as const,
    };
    const list = saveTechnicalResponsibleRecord(updated);
    setRecords(list);
    setEditingRecord(updated);
    showToast(`✓ ${record.technicalResponsible.nome} definido como Responsável Técnico vigente!`);
  };

  // Upload Scanned Signed PDF
  const handleScannedPdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingRecord) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && !file.type.includes('pdf')) {
      alert('Por favor, selecione um arquivo em formato PDF.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      const updated: TechnicalResponsibleRecord = {
        ...editingRecord,
        scannedPdf: {
          fileName: file.name,
          fileSize: `${(file.size / 1024).toFixed(1)} KB`,
          uploadDate: new Date().toLocaleDateString('pt-BR'),
          dataUrl,
        },
      };
      setEditingRecord(updated);
      saveTechnicalResponsibleRecord(updated);
      showToast(`✓ PDF escaneado "${file.name}" anexado e salvo com sucesso!`);
    };
    reader.readAsDataURL(file);
  };

  // Digital Signature Complete
  const handleSignatureSaved = (dataUrl: string) => {
    if (!editingRecord || !signingTarget) return;

    const dateStr = new Date().toLocaleString('pt-BR');
    let updated: TechnicalResponsibleRecord;

    if (signingTarget === 'rt') {
      updated = {
        ...editingRecord,
        technicalResponsible: {
          ...editingRecord.technicalResponsible,
          signatureUrl: dataUrl,
          signatureDate: dateStr,
        },
      };
    } else {
      updated = {
        ...editingRecord,
        legalRepresentative: {
          ...editingRecord.legalRepresentative,
          signatureUrl: dataUrl,
          signatureDate: dateStr,
        },
      };
    }

    setEditingRecord(updated);
    saveTechnicalResponsibleRecord(updated);
    setSigningTarget(null);
    showToast(`✓ Assinatura digital do ${signingTarget === 'rt' ? 'Responsável Técnico' : 'Representante Legal'} gravada!`);
  };

  // Excel Export
  const handleExportExcel = () => {
    exportTechnicalResponsiblesToExcel(records);
    showToast('✓ Planilha Excel com cadastro de Responsáveis Técnicos gerada com sucesso.');
  };

  // Excel Import
  const handleExcelImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const result = await parseTechnicalResponsiblesFromExcel(file);
      if (result.count === 0) {
        showToast('Nenhum registro válido encontrado na planilha.');
        return;
      }
      let currentList = getStoredTechnicalResponsibles();
      result.records.forEach(rec => {
        saveTechnicalResponsibleRecord(rec);
      });
      loadRecords();
      showToast(`✓ ${result.count} registro(s) de Responsável Técnico importado(s) com sucesso da planilha Excel!`);
    } catch (err: any) {
      alert(`Falha ao importar planilha Excel: ${err?.message || err}`);
    }
  };

  // JSON Export & Import
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(records, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `Responsaveis_Tecnicos_NR33_UISA_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast('✓ Arquivo JSON exportado com sucesso.');
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0) {
          localStorage.setItem('nr33_technical_responsibles_v1', JSON.stringify(parsed));
          loadRecords();
          showToast(`✓ ${parsed.length} registro(s) restaurados com sucesso.`);
        }
      } catch (err) {
        alert('Arquivo JSON inválido.');
      }
    };
    reader.readAsText(file);
  };

  if (!editingRecord) {
    return <div className="p-8 text-center text-slate-500">Carregando cadastros...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6 space-y-6 pb-28 font-sans">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-24 right-4 z-50 bg-[#007960] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2 border border-emerald-400 text-xs font-bold animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-4 h-4 text-amber-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] text-white p-5 sm:p-6 rounded-2xl shadow-lg border-b-4 border-[#F58220] flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[#F58220] text-white text-[10px] font-black uppercase tracking-wider">
              NR 33 · ITEM 33.3.1
            </span>
            <span className="text-emerald-200 text-xs font-semibold">
              Gestão de Nomeações e Responsabilidades Formais
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6 text-amber-400" />
            <span>Cadastro de Responsável Técnico & Representante Legal</span>
          </h1>
        </div>

        {/* Header Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleCreateNew}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-amber-300" />
            <span>Nova Nomeação</span>
          </button>

          <button
            onClick={() => setIsPrintPreview(!isPrintPreview)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-amber-300" />
            <span>{isPrintPreview ? 'Voltar ao Formulário' : 'Imprimir Carta RT'}</span>
          </button>

          <button
            onClick={handleSave}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F58220] hover:bg-[#e07519] text-white text-xs font-black shadow-md transition-all active:scale-95 cursor-pointer ring-2 ring-orange-300/40"
          >
            <Save className="w-4 h-4 text-white" />
            <span>Salvar e Sincronizar</span>
          </button>
        </div>
      </div>

      {/* Main Body: Print Preview Mode OR Interactive Edit Form */}
      {isPrintPreview ? (
        /* Printable Document View */
        <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 sm:p-10 shadow-lg space-y-6 text-slate-900">
          <div className="flex justify-between items-center border-b pb-4 no-print">
            <div className="text-xs font-bold text-slate-500">Visualização de Impressão da Carta de Nomeação (NR 33)</div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir / Gerar PDF</span>
              </button>
              <button
                onClick={() => setIsPrintPreview(false)}
                className="px-3.5 py-1.5 rounded-xl border border-slate-300 text-xs font-bold hover:bg-slate-50 cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>

          <div className="border border-slate-300 rounded-xl overflow-hidden">
            <div className="grid grid-cols-3 bg-white border-b border-slate-300 p-4 items-center">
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

            <div className="grid grid-cols-2 bg-slate-50 border-b border-slate-300 p-3 text-xs font-medium">
              <div><strong>Unidade:</strong> Usinas Itamarati S/A (Nova Olímpia – MT)</div>
              <div className="text-right"><strong>Período de Vigência:</strong> {editingRecord.startDate} a {editingRecord.endDate || 'Vigente'}</div>
            </div>

            <div className="p-6 bg-white space-y-5 text-sm">
              <p className="text-justify leading-relaxed">
                A empresa <strong>Usinas Itamarati SA</strong>, inscrita no CNPJ sob nº <strong>15.009.178/0001-70</strong>, CNAE 19.31-4-00, com sede na Fazenda Guanabara, Zona Rural, Nova Olímpia – MT, vem formalizar a designação do profissional legalmente habilitado como <strong>Responsável Técnico</strong> pelo cumprimento integral da <strong>NR-33 - SEGURANÇA E SAÚDE NOS TRABALHOS EM ESPAÇOS CONFINADOS</strong> (Portaria MTP nº 1.690/2022, subitem 33.3.1, alínea &ldquo;a&rdquo;), conforme dados a seguir:
              </p>

              {/* Tabela de Nomeação Oficial */}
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
                      <td className="p-2.5 border-r border-slate-300 font-bold text-emerald-900">Responsável Técnico (SST)</td>
                      <td className="p-2.5 border-r border-slate-300 font-mono font-bold">{editingRecord.technicalResponsible.matricula || '-'}</td>
                      <td className="p-2.5 border-r border-slate-300 font-mono">{editingRecord.technicalResponsible.cpf || '-'}</td>
                      <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900">{editingRecord.technicalResponsible.nome}</td>
                      <td className="p-2.5 border-r border-slate-300">{editingRecord.technicalResponsible.cargo}</td>
                      <td className="p-2.5 font-mono font-bold text-emerald-800">{editingRecord.technicalResponsible.registroProfissional}</td>
                    </tr>
                    <tr className="bg-slate-50/50">
                      <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900">Representante Legal da Empresa</td>
                      <td className="p-2.5 border-r border-slate-300 font-mono font-bold">{editingRecord.legalRepresentative.matricula || '-'}</td>
                      <td className="p-2.5 border-r border-slate-300 font-mono">{editingRecord.legalRepresentative.cpf || '-'}</td>
                      <td className="p-2.5 border-r border-slate-300 font-bold text-slate-900">{editingRecord.legalRepresentative.nome}</td>
                      <td className="p-2.5 border-r border-slate-300">{editingRecord.legalRepresentative.cargo}</td>
                      <td className="p-2.5 font-mono font-bold text-slate-800">{editingRecord.legalRepresentative.registroProfissional}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-200">
                <strong>Anotação de Responsabilidade Técnica (ART):</strong> {editingRecord.artNumber || 'Em emissão'}<br />
                <strong>Período de Nomeação:</strong> {editingRecord.startDate} a {editingRecord.endDate || 'Vigente até nova deliberação'} ({editingRecord.status})
              </div>

              {/* Bloco de Assinaturas na Impressão */}
              <div className="pt-8 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center">
                <div className="space-y-2 border-t border-slate-400 pt-3">
                  {editingRecord.technicalResponsible.signatureUrl ? (
                    <img src={editingRecord.technicalResponsible.signatureUrl} alt="Assinatura RT" className="h-16 mx-auto object-contain" />
                  ) : (
                    <div className="h-16 flex items-center justify-center text-xs text-slate-400 italic">Assinatura do Responsável Técnico</div>
                  )}
                  <strong className="block text-slate-900 text-xs">{editingRecord.technicalResponsible.nome}</strong>
                  <span className="text-[11px] text-slate-600 block">{editingRecord.technicalResponsible.cargo}</span>
                  <span className="text-[10px] font-mono text-emerald-800 block">{editingRecord.technicalResponsible.registroProfissional}</span>
                </div>

                <div className="space-y-2 border-t border-slate-400 pt-3">
                  {editingRecord.legalRepresentative.signatureUrl ? (
                    <img src={editingRecord.legalRepresentative.signatureUrl} alt="Assinatura Representante" className="h-16 mx-auto object-contain" />
                  ) : (
                    <div className="h-16 flex items-center justify-center text-xs text-slate-400 italic">Assinatura do Representante Legal</div>
                  )}
                  <strong className="block text-slate-900 text-xs">{editingRecord.legalRepresentative.nome}</strong>
                  <span className="text-[11px] text-slate-600 block">{editingRecord.legalRepresentative.cargo}</span>
                  <span className="text-[10px] font-mono text-slate-700 block">{editingRecord.legalRepresentative.registroProfissional}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Form View */
        <div className="space-y-6">

          {/* Import / Export & Navigation Bar */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-700 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-emerald-700" />
                <span>Gestão Documental:</span>
              </span>
              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-mono font-bold">
                {records.length} nomeações no histórico
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {/* Import Excel */}
              <label 
                title="Importar Responsáveis Técnicos de Planilha Excel (.xlsx)"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-emerald-600 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold cursor-pointer transition-colors"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-700" />
                <span>Importar Excel</span>
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                  onChange={handleExcelImport}
                />
              </label>

              {/* Export Excel */}
              <button
                onClick={handleExportExcel}
                title="Exportar Cadastro para Planilha Excel (.xlsx)"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-700" />
                <span>Exportar Excel</span>
              </button>

              {/* Export JSON */}
              <button
                onClick={handleExportJSON}
                title="Exportar Backup JSON completo"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-blue-600" />
                <span>Exportar JSON</span>
              </button>

              {/* Import JSON */}
              <label 
                title="Importar Backup JSON"
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold cursor-pointer transition-colors"
              >
                <Upload className="w-3.5 h-3.5 text-slate-600" />
                <span>Importar JSON</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImportJSON}
                />
              </label>

              {onNavigateToGovernance && (
                <button
                  onClick={onNavigateToGovernance}
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold transition-colors cursor-pointer ml-1"
                >
                  <span>Ver Carta RT</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Card 1: Período de Início e Término da Responsabilidade */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-black text-slate-900">
                    Período de Responsabilidade Técnica (NR 33)
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Defina com exatidão as datas de início e término do mandato legal perante o CREA e MTE.
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full text-xs font-black uppercase tracking-wider border ${
                  editingRecord.status === 'Vigente'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : editingRecord.status === 'Encerrado'
                    ? 'bg-slate-100 text-slate-700 border-slate-300'
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  ● {editingRecord.status}
                </span>

                {editingRecord.isCurrent ? (
                  <span className="px-2.5 py-1 rounded-full bg-[#F58220] text-white text-xs font-black">
                    Mandato Atual Vigente
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetAsCurrent(editingRecord)}
                    className="px-2.5 py-1 rounded-full bg-slate-200 hover:bg-emerald-600 hover:text-white text-slate-700 text-xs font-bold transition-all cursor-pointer"
                  >
                    Tornar Vigente
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Data de Início da Responsabilidade *
                </label>
                <input
                  type="date"
                  required
                  value={editingRecord.startDate}
                  onChange={(e) => setEditingRecord({ ...editingRecord, startDate: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Data de Término da Responsabilidade
                </label>
                <input
                  type="date"
                  value={editingRecord.endDate}
                  onChange={(e) => setEditingRecord({ ...editingRecord, endDate: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600"
                  placeholder="Deixe em branco se vigente"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Status do Mandato
                </label>
                <select
                  value={editingRecord.status}
                  onChange={(e) => setEditingRecord({ ...editingRecord, status: e.target.value as any })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600"
                >
                  <option value="Vigente">Vigente (Ativo)</option>
                  <option value="Encerrado">Encerrado</option>
                  <option value="Em Análise">Em Análise / Renovação</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Nº da ART (CREA)
                </label>
                <input
                  type="text"
                  value={editingRecord.artNumber}
                  onChange={(e) => setEditingRecord({ ...editingRecord, artNumber: e.target.value })}
                  placeholder="Ex: ART CREA-SP nº 2802026..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editingRecord.isCurrent}
                  onChange={(e) => setEditingRecord({ 
                    ...editingRecord, 
                    isCurrent: e.target.checked,
                    status: e.target.checked ? 'Vigente' : editingRecord.status
                  })}
                  className="w-4 h-4 rounded text-emerald-700 focus:ring-emerald-600"
                />
                <span className="text-xs font-bold text-slate-800">
                  Definir este mandato como o formalmente ativo em todo o sistema UISA e na Carta RT de Governança
                </span>
              </label>
            </div>
          </div>

          {/* Cards dos Dois Atores: RT de Espaço Confinado (SST) & Representante Legal */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Bloco 1: Responsável Técnico de espaço confinado (SST) */}
            <div className="bg-white rounded-2xl border-2 border-emerald-600/40 shadow-xs p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center font-black">
                    RT
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-emerald-950 uppercase tracking-tight">
                      Responsável Técnico de Espaço Confinado (SST)
                    </h3>
                    <span className="text-[10px] text-emerald-700 font-bold">
                      Profissional Legalmente Habilitado (Eng. de Segurança)
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded border border-emerald-200">
                  NR 33.3.1
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Matrícula *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.technicalResponsible.matricula}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      technicalResponsible: { ...editingRecord.technicalResponsible, matricula: e.target.value }
                    })}
                    placeholder="Ex: 10482"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">CPF *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.technicalResponsible.cpf}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      technicalResponsible: { ...editingRecord.technicalResponsible, cpf: e.target.value }
                    })}
                    placeholder="000.000.000-00"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-800 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.technicalResponsible.nome}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      technicalResponsible: { ...editingRecord.technicalResponsible, nome: e.target.value }
                    })}
                    placeholder="Ex: Carlos Eduardo Mendes"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Cargo *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.technicalResponsible.cargo}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      technicalResponsible: { ...editingRecord.technicalResponsible, cargo: e.target.value }
                    })}
                    placeholder="Engenheiro de Segurança do Trabalho"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Registro Profissional *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.technicalResponsible.registroProfissional}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      technicalResponsible: { ...editingRecord.technicalResponsible, registroProfissional: e.target.value }
                    })}
                    placeholder="Ex: CREA 148920/D"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-emerald-900"
                  />
                </div>
              </div>

              {/* Assinatura Digital do RT */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Assinatura Digital do RT</span>
                  </span>
                  {editingRecord.technicalResponsible.signatureUrl ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Assinado digitalmente
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      Pendente
                    </span>
                  )}
                </div>

                {editingRecord.technicalResponsible.signatureUrl ? (
                  <div className="relative group bg-white border border-slate-300 rounded-lg p-2 flex items-center justify-center">
                    <img
                      src={editingRecord.technicalResponsible.signatureUrl}
                      alt="Assinatura Digital RT"
                      className="h-14 max-w-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSigningTarget('rt')}
                        className="px-2.5 py-1 bg-white text-slate-900 text-xs font-bold rounded-lg cursor-pointer hover:bg-slate-100"
                      >
                        Refazer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRecord({
                            ...editingRecord,
                            technicalResponsible: {
                              ...editingRecord.technicalResponsible,
                              signatureUrl: undefined,
                              signatureDate: undefined,
                            }
                          });
                        }}
                        className="px-2.5 py-1 bg-red-600 text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-red-700"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSigningTarget('rt')}
                    className="w-full py-2.5 px-3 rounded-lg border-2 border-dashed border-emerald-600 bg-emerald-50/60 hover:bg-emerald-100/60 text-emerald-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <PenTool className="w-4 h-4 text-emerald-700" />
                    <span>Assinar Digitalmente (Tela Touch / Mouse)</span>
                  </button>
                )}
                {editingRecord.technicalResponsible.signatureDate && (
                  <div className="text-[10px] text-slate-500 text-right">
                    Assinado em: {editingRecord.technicalResponsible.signatureDate}
                  </div>
                )}
              </div>
            </div>

            {/* Bloco 2: Representante legal da empresa */}
            <div className="bg-white rounded-2xl border-2 border-slate-300 shadow-xs p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center font-black">
                    RL
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                      Representante Legal da Empresa
                    </h3>
                    <span className="text-[10px] text-slate-500 font-bold">
                      Diretoria Executiva / Procurador Constituído UISA
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-300">
                  Outorgante
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">Matrícula *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.legalRepresentative.matricula}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      legalRepresentative: { ...editingRecord.legalRepresentative, matricula: e.target.value }
                    })}
                    placeholder="Ex: 04192"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">CPF *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.legalRepresentative.cpf}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      legalRepresentative: { ...editingRecord.legalRepresentative, cpf: e.target.value }
                    })}
                    placeholder="000.000.000-00"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-slate-800 mb-1">Nome Completo *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.legalRepresentative.nome}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      legalRepresentative: { ...editingRecord.legalRepresentative, nome: e.target.value }
                    })}
                    placeholder="Ex: Rodrigo Ribeiro Gonçalves"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Cargo *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.legalRepresentative.cargo}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      legalRepresentative: { ...editingRecord.legalRepresentative, cargo: e.target.value }
                    })}
                    placeholder="Diretor de Gente, Inovação e Administração"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Registro Profissional / Documento *</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.legalRepresentative.registroProfissional}
                    onChange={(e) => setEditingRecord({
                      ...editingRecord,
                      legalRepresentative: { ...editingRecord.legalRepresentative, registroProfissional: e.target.value }
                    })}
                    placeholder="Ex: CRA-MT 004819 / Procurador"
                    className="w-full p-2 bg-slate-50 border border-slate-300 rounded-lg font-mono font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Assinatura Digital do Representante Legal */}
              <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <PenTool className="w-3.5 h-3.5 text-slate-700" />
                    <span>Assinatura Digital do Representante Legal</span>
                  </span>
                  {editingRecord.legalRepresentative.signatureUrl ? (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                      ✓ Assinado digitalmente
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                      Pendente
                    </span>
                  )}
                </div>

                {editingRecord.legalRepresentative.signatureUrl ? (
                  <div className="relative group bg-white border border-slate-300 rounded-lg p-2 flex items-center justify-center">
                    <img
                      src={editingRecord.legalRepresentative.signatureUrl}
                      alt="Assinatura Digital Representante"
                      className="h-14 max-w-full object-contain"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSigningTarget('legal')}
                        className="px-2.5 py-1 bg-white text-slate-900 text-xs font-bold rounded-lg cursor-pointer hover:bg-slate-100"
                      >
                        Refazer
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingRecord({
                            ...editingRecord,
                            legalRepresentative: {
                              ...editingRecord.legalRepresentative,
                              signatureUrl: undefined,
                              signatureDate: undefined,
                            }
                          });
                        }}
                        className="px-2.5 py-1 bg-red-600 text-white text-xs font-bold rounded-lg cursor-pointer hover:bg-red-700"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSigningTarget('legal')}
                    className="w-full py-2.5 px-3 rounded-lg border-2 border-dashed border-slate-400 bg-slate-100 hover:bg-slate-200 text-slate-900 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <PenTool className="w-4 h-4 text-slate-700" />
                    <span>Assinar Digitalmente (Tela Touch / Mouse)</span>
                  </button>
                )}
                {editingRecord.legalRepresentative.signatureDate && (
                  <div className="text-[10px] text-slate-500 text-right">
                    Assinado em: {editingRecord.legalRepresentative.signatureDate}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card 3: Documento Escaneado com Assinatura Física (PDF) */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-[#F58220] flex items-center justify-center font-bold">
                  <FileText className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-slate-900">
                    Documento Oficial Escaneado (PDF Assinado a Punho / Cartório)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Você pode imprimir a carta em PDF, assinar fisicamente, e subir o arquivo escaneado aqui para arquivamento definitivo.
                  </p>
                </div>
              </div>

              {editingRecord.scannedPdf && (
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-300">
                  ✓ PDF Escaneado Anexado ({editingRecord.scannedPdf.fileSize})
                </span>
              )}
            </div>

            {editingRecord.scannedPdf ? (
              <div className="border border-emerald-200 rounded-xl p-4 bg-emerald-50/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
                      {editingRecord.scannedPdf.fileName}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      Tamanho: {editingRecord.scannedPdf.fileSize} · Enviado em: {editingRecord.scannedPdf.uploadDate}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => setViewingScannedPdf(editingRecord.scannedPdf!.dataUrl)}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    <span>Visualizar no App</span>
                  </button>

                  <a
                    href={editingRecord.scannedPdf.dataUrl}
                    download={editingRecord.scannedPdf.fileName}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span>Baixar</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Deseja remover o PDF escaneado deste registro?')) {
                        const updated = { ...editingRecord, scannedPdf: undefined };
                        setEditingRecord(updated);
                        saveTechnicalResponsibleRecord(updated);
                        showToast('PDF escaneado removido.');
                      }
                    }}
                    className="p-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors cursor-pointer"
                    title="Excluir PDF escaneado"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 p-6 rounded-2xl border-2 border-dashed border-slate-300 hover:border-emerald-600 bg-slate-50 hover:bg-emerald-50/40 transition-all cursor-pointer text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 block">
                    Subir PDF Escaneado da Carta RT Assinada
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Clique para selecionar do computador ou celular (formato PDF)
                  </span>
                </div>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleScannedPdfUpload}
                />
              </label>
            )}
          </div>

          {/* Card 4: Histórico Geral de Nomeações */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-600" />
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                  Histórico de Nomeações de RT (UISA)
                </h3>
                <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                  {records.length} {records.length === 1 ? 'registro' : 'registros'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 text-xs font-bold border border-rose-200 transition-colors shadow-2xs cursor-pointer active:scale-95"
                  title="Apagar histórico de nomeações anteriores mantendo a vigente"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                  <span>Apagar Histórico</span>
                </button>
                <span className="hidden md:inline text-xs text-slate-500 font-medium">
                  Clique na linha para editar ou ativar
                </span>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 font-black text-slate-900">
                    <th className="p-3">Status</th>
                    <th className="p-3">Responsável Técnico (SST)</th>
                    <th className="p-3">Matrícula / CPF</th>
                    <th className="p-3">Registro Profissional</th>
                    <th className="p-3">Representante Legal</th>
                    <th className="p-3">Período de Responsabilidade</th>
                    <th className="p-3">Doc. Escaneado</th>
                    <th className="p-3 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {records.map((rec) => {
                    const isSelected = rec.id === editingRecord.id;
                    return (
                      <tr 
                        key={rec.id} 
                        className={`hover:bg-slate-50 transition-colors cursor-pointer ${
                          isSelected ? 'bg-amber-50/70' : ''
                        }`}
                        onClick={() => handleSelectRecord(rec)}
                      >
                        <td className="p-3">
                          {rec.isCurrent ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black border border-emerald-300">
                              ★ VIGENTE
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                              {rec.status}
                            </span>
                          )}
                        </td>
                        <td className="p-3 font-bold text-slate-900">
                          {rec.technicalResponsible.nome}
                          <div className="text-[10px] font-normal text-slate-500">{rec.technicalResponsible.cargo}</div>
                        </td>
                        <td className="p-3 font-mono">
                          Mat: {rec.technicalResponsible.matricula || '-'}
                          <div className="text-[10px] text-slate-500">{rec.technicalResponsible.cpf || '-'}</div>
                        </td>
                        <td className="p-3 font-mono font-bold text-emerald-800">
                          {rec.technicalResponsible.registroProfissional}
                        </td>
                        <td className="p-3 font-medium text-slate-800">
                          {rec.legalRepresentative.nome}
                        </td>
                        <td className="p-3 text-[11px] font-medium">
                          {rec.startDate} a {rec.endDate || 'Vigente'}
                        </td>
                        <td className="p-3">
                          {rec.scannedPdf ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              Sim (PDF)
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-400">Pendente</span>
                          )}
                        </td>
                        <td className="p-3 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            {!rec.isCurrent && (
                              <button
                                onClick={() => handleSetAsCurrent(rec)}
                                title="Ativar como mandato vigente"
                                className="px-2 py-1 rounded bg-slate-200 hover:bg-emerald-600 hover:text-white text-[10px] font-bold transition-colors cursor-pointer"
                              >
                                Ativar
                              </button>
                            )}
                            <button
                              onClick={() => handleDelete(rec.id)}
                              title="Excluir registro"
                              className="p-1 rounded text-red-500 hover:bg-red-50 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Modal: Digital Signature Collector */}
      {signingTarget && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="text-base font-black text-slate-900">
                  {signingTarget === 'rt' ? 'Assinatura do Responsável Técnico' : 'Assinatura do Representante Legal'}
                </h3>
                <p className="text-xs text-slate-500">
                  {signingTarget === 'rt' ? editingRecord.technicalResponsible.nome : editingRecord.legalRepresentative.nome}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSigningTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <SignatureCanvas
              label={signingTarget === 'rt' ? 'Assinatura do Responsável Técnico (SST)' : 'Assinatura do Representante Legal'}
              roleTitle={signingTarget === 'rt' ? editingRecord.technicalResponsible.cargo : editingRecord.legalRepresentative.cargo}
              signature={{
                name: signingTarget === 'rt' ? editingRecord.technicalResponsible.nome : editingRecord.legalRepresentative.nome,
                role: signingTarget === 'rt' ? editingRecord.technicalResponsible.cargo : editingRecord.legalRepresentative.cargo,
                registration: signingTarget === 'rt' ? editingRecord.technicalResponsible.registroProfissional : editingRecord.legalRepresentative.registroProfissional,
                date: new Date().toLocaleDateString('pt-BR'),
                signatureDataUrl: signingTarget === 'rt' ? editingRecord.technicalResponsible.signatureUrl : editingRecord.legalRepresentative.signatureUrl,
              }}
              onChange={(sig: DigitalSignature) => {
                if (sig.signatureDataUrl) {
                  handleSignatureSaved(sig.signatureDataUrl);
                }
              }}
            />

            <div className="text-right">
              <button
                type="button"
                onClick={() => setSigningTarget(null)}
                className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: In-App Scanned PDF Viewer */}
      {viewingScannedPdf && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in">
          <div className="bg-white rounded-2xl w-full max-w-4xl h-[85vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-amber-400" />
                <span className="font-bold text-sm">Visualização de Documento Escaneado (Carta RT)</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={viewingScannedPdf}
                  download="Carta_RT_Assinada_Escaneada.pdf"
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar Arquivo</span>
                </a>
                <button
                  type="button"
                  onClick={() => setViewingScannedPdf(null)}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-slate-100 p-2 sm:p-4 overflow-hidden flex items-center justify-center">
              <iframe
                src={viewingScannedPdf}
                title="Carta RT Escaneada"
                className="w-full h-full rounded-xl border border-slate-300 bg-white"
              />
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
