/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Ficha de Descaracterização de Espaço Confinado (SMS-F001-REV00)
 * Layout rigorosamente fiel ao documento oficial em anexo (image/pdf SMS-F001)
 */

import React from 'react';
import { DecharacterizationForm } from '../types/nr33.ts';
import { Printer, ArrowLeft, Download } from 'lucide-react';

interface DecharacterizationReportProps {
  form: DecharacterizationForm;
  onBack: () => void;
}

export const DecharacterizationReport: React.FC<DecharacterizationReportProps> = ({ form, onBack }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 md:px-8 font-sans">
      {/* Top Action Bar (Hidden during print) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3.5 py-2 text-xs font-bold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Aplicativo</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-xl shadow-md transition-all cursor-pointer border border-emerald-900"
          >
            <Printer className="w-4 h-4 text-amber-300" />
            <span>Imprimir / Salvar em PDF (SMS-F001)</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PÁGINA 1: LAYOUT PADRÃO OFICIAL SMS-F001-REV00 */}
      {/* ========================================================================= */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-300 shadow-xl rounded-xl p-6 sm:p-10 text-slate-900 print:shadow-none print:border-none print:p-0 print:m-0 space-y-4 mb-8">
        
        {/* Top Code Line */}
        <div className="text-right text-[11px] font-bold text-slate-700 uppercase tracking-tight">
          SMS-F001-REV00 Ficha de Descaracterização de Espaço Confinado
        </div>

        {/* Header Box: Logo UISA + Title */}
        <div className="border border-slate-400 grid grid-cols-12 items-center">
          <div className="col-span-3 border-r border-slate-400 p-2 sm:p-3 flex items-center justify-center bg-white">
            <img 
              src="/assets/aistudio/UISA_8f51f7be.png" 
              alt="UISA - Bioenergia + Açúcar" 
              className="h-10 sm:h-12 w-auto object-contain max-w-[150px]" 
            />
          </div>
          <div className="col-span-9 p-3 sm:p-4 text-center">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
              Ficha de Descaracterização de Espaço Confinado
            </h1>
          </div>
        </div>

        {/* Orange Metadata Table matching PDF */}
        <div className="border border-slate-400 text-xs">
          {/* Row 1: Empresa, Unidade, Setor, Nº TAG */}
          <div className="grid grid-cols-12 border-b border-slate-400">
            <div className="col-span-3 bg-[#F58220] text-slate-950 font-bold p-2 border-r border-slate-400">
              Empresa:
            </div>
            <div className="col-span-3 p-2 font-medium text-slate-900 border-r border-slate-400">
              {form.company || 'Usinas Itamarati S/A - UISA'}
            </div>
            <div className="col-span-1 bg-[#F58220] text-slate-950 font-bold p-2 border-r border-slate-400">
              Setor
            </div>
            <div className="col-span-3 p-2 font-medium text-slate-900 border-r border-slate-400">
              {form.unidade ? `${form.unidade} - ` : ''}{form.sector || 'Não informado'}
            </div>
            <div className="col-span-1 bg-[#F58220] text-slate-950 font-bold p-2 border-r border-slate-400 text-center">
              N° TAG:
            </div>
            <div className="col-span-1 p-2 font-black font-mono text-slate-950 text-center">
              {form.equipmentTag}
            </div>
          </div>

          {/* Row 2: Local do Espaço Confinado, Solicitante */}
          <div className="grid grid-cols-12">
            <div className="col-span-3 bg-[#F58220] text-slate-950 font-bold p-2 border-r border-slate-400">
              Local do Espaço Confinado:
            </div>
            <div className="col-span-4 p-2 font-medium text-slate-900 border-r border-slate-400">
              {form.confinedSpaceLocation || 'Não especificado'}
            </div>
            <div className="col-span-2 bg-[#F58220] text-slate-950 font-bold p-2 border-r border-slate-400">
              Solicitante:
            </div>
            <div className="col-span-3 p-2 font-medium text-slate-900">
              {form.applicantName}
            </div>
          </div>
        </div>

        {/* Intro text */}
        <p className="text-xs text-slate-900 font-normal pt-1">
          Considera-se espaço confinado qualquer área ou ambiente que atenda simultaneamente aos seguintes requisitos:
        </p>

        {/* Table 1: Os 3 Requisitos Cumulativos */}
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-[#F58220] text-slate-950 font-bold border-b border-slate-400">
              <th className="p-2 text-left border-r border-slate-400">Descrição</th>
              <th className="p-2 text-center w-14 border-r border-slate-400">Sim</th>
              <th className="p-2 text-center w-14">Não</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-400">
            <tr>
              <td className="p-2 border-r border-slate-400 text-slate-900">
                Foi projetado para ocupação humana contínua?
              </td>
              <td className="p-2 border-r border-slate-400 text-center font-bold text-base">
                {form.criteria.designedForContinuousHumanOccupancy ? 'X' : ''}
              </td>
              <td className="p-2 text-center font-bold text-base">
                {!form.criteria.designedForContinuousHumanOccupancy ? 'X' : ''}
              </td>
            </tr>
            <tr>
              <td className="p-2 border-r border-slate-400 text-slate-900">
                Possuir meios limitados de entrada e saída?
              </td>
              <td className="p-2 border-r border-slate-400 text-center font-bold text-base">
                {form.criteria.hasLimitedEntryExit ? 'X' : ''}
              </td>
              <td className="p-2 text-center font-bold text-base">
                {!form.criteria.hasLimitedEntryExit ? 'X' : ''}
              </td>
            </tr>
            <tr>
              <td className="p-2 border-r border-slate-400 text-slate-900">
                Existe ou possa existir atmosfera perigosa?
              </td>
              <td className="p-2 border-r border-slate-400 text-center font-bold text-base">
                {form.criteria.hasDangerousAtmosphere ? 'X' : ''}
              </td>
              <td className="p-2 text-center font-bold text-base">
                {!form.criteria.hasDangerousAtmosphere ? 'X' : ''}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Comment Box 1 */}
        <div className="border border-slate-400 p-2.5 text-xs text-slate-900 space-y-1">
          <div className="font-bold">Comentário:</div>
          <p className="leading-relaxed">
            Caso algum item acima seja ticado na opção <strong>NÃO</strong> esse espaço / equipamento poderá ser descaracterizado como espaço confinado mediante avaliação e autorização do responsável técnico ou SESMT, <strong>conforme NR 33 itens 33.2.2 e 33.3.2 (alínea A)</strong>
          </p>
          {form.criteria.commentContinuousOccupancy && (
            <p className="text-[11px] text-slate-600 italic pt-0.5">
              Obs. Avaliador: {form.criteria.commentContinuousOccupancy}
            </p>
          )}
        </div>

        {/* Comment Box 2: Definição de Atmosfera Perigosa */}
        <div className="border border-slate-400 p-2.5 text-xs text-slate-900 space-y-1">
          <div className="font-bold">Comentário:</div>
          <p>Considera-se atmosfera perigosa aquela em que estejam presentes uma das seguintes condições:</p>
          <p className="pl-2">a) deficiência ou enriquecimento de oxigênio;</p>
          <p className="pl-2">b) presença de contaminantes com potencial de causar danos à saúde do trabalhador; ou</p>
          <p className="pl-2">c) seja caracterizada como uma atmosfera explosiva.</p>
          <p className="font-bold">Conforme NR 33 item 33.2.2.1</p>
        </div>

        {/* Table 2: Critério de Engolfamento ou Afogamento */}
        <table className="w-full border-collapse border border-slate-400 text-xs">
          <thead>
            <tr className="bg-[#F58220] text-slate-950 font-bold border-b border-slate-400">
              <th className="p-2 text-left border-r border-slate-400">Descrição</th>
              <th className="p-2 text-center w-14 border-r border-slate-400">Sim</th>
              <th className="p-2 text-center w-14">Não</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="p-2 border-r border-slate-400 text-slate-900">
                É um espaço não destinados à ocupação humana, com meios limitados de entrada e saída, utilizados para armazenagem de material com potencial para engolfar ou afogar o trabalhador ?
              </td>
              <td className="p-2 border-r border-slate-400 text-center font-bold text-base">
                {form.criteria.hasEngulfmentRisk ? 'X' : ''}
              </td>
              <td className="p-2 text-center font-bold text-base">
                {!form.criteria.hasEngulfmentRisk ? 'X' : ''}
              </td>
            </tr>
          </tbody>
        </table>

        {/* Comment Box 3: Regra de Engolfamento */}
        <div className="border border-slate-400 p-2.5 text-xs text-slate-900 space-y-1">
          <div className="font-bold">Comentário:</div>
          <p className="leading-relaxed">
            Mesmo que não há risco de atmosfera perigosa, porém existe o risco de engolfar ou afogar o trabalhador será caracterizado espaço confinado, <strong>conforme NR 33 item 33.2.2.2</strong>
          </p>
        </div>

        {/* EQUIPE RESPONSÁVEL PELA DESCARACTERIZAÇÃO */}
        <div className="border border-slate-400">
          <div className="bg-[#F58220] text-slate-950 font-bold p-2 text-center text-xs tracking-wider uppercase border-b border-slate-400">
            EQUIPE RESPONSÁVEL PELA DESCARACTERIZAÇÃO
          </div>

          <div className="divide-y divide-slate-400 text-xs p-3 space-y-3">
            {/* 1. Responsável Técnico */}
            <div className="pt-2">
              <div className="font-bold text-slate-900">Responsável Técnico:</div>
              <p className="leading-normal text-slate-700 mt-0.5">
                Eu avaliei e preenchi todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 pt-1">
                <div className="border-b border-slate-600 pb-1">
                  <span className="font-semibold text-slate-500 text-[10px] uppercase block">(nome legível)</span>
                  <span className="font-bold text-slate-900">{form.technicalResponsible.name} {form.technicalResponsible.registration ? `(${form.technicalResponsible.registration})` : ''}</span>
                </div>
                <div className="border-b border-slate-600 pb-1 flex flex-col justify-end">
                  <span className="font-semibold text-slate-500 text-[10px] uppercase block">(assinatura)</span>
                  <span className="font-mono text-xs text-slate-800">
                    {form.technicalResponsible.name} • {form.technicalResponsible.date}
                  </span>
                </div>
              </div>
            </div>

            {/* 2. Técnico em segurança do trabalho */}
            <div className="pt-3">
              <div className="font-bold text-slate-900">Técnico em segurança do trabalho:</div>
              <p className="leading-normal text-slate-700 mt-0.5">
                Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 pt-1">
                <div className="border-b border-slate-600 pb-1">
                  <span className="font-semibold text-slate-500 text-[10px] uppercase block">(nome legível)</span>
                  <span className="font-bold text-slate-900">{form.safetyTechnician.name} {form.safetyTechnician.registration ? `(${form.safetyTechnician.registration})` : ''}</span>
                </div>
                <div className="border-b border-slate-600 pb-1 flex flex-col justify-end">
                  <span className="font-semibold text-slate-500 text-[10px] uppercase block">(assinatura)</span>
                  <span className="font-mono text-xs text-slate-800">
                    {form.safetyTechnician.name} • {form.safetyTechnician.date}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Gestor da área */}
            <div className="pt-3">
              <div className="font-bold text-slate-900">Gestor da área:</div>
              <p className="leading-normal text-slate-700 mt-0.5">
                Eu avaliei e concordo com o preenchimento de todos os itens desta ficha de descaracterização de espaço confinado e revisei o local para ter certeza que está de acordo com o requerido por esta ficha e requisitos da NR 33.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3 pt-1">
                <div className="border-b border-slate-600 pb-1">
                  <span className="font-semibold text-slate-500 text-[10px] uppercase block">(nome legível)</span>
                  <span className="font-bold text-slate-900">{form.areaManager.name} {form.areaManager.registration ? `(${form.areaManager.registration})` : ''}</span>
                </div>
                <div className="border-b border-slate-600 pb-1 flex flex-col justify-end">
                  <span className="font-semibold text-slate-500 text-[10px] uppercase block">(assinatura)</span>
                  <span className="font-mono text-xs text-slate-800">
                    {form.areaManager.name} • {form.areaManager.date}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* PÁGINA 2: CONCLUSÃO (EXATAMENTE CONFORME PÁGINA 2 DO PDF) */}
      {/* ========================================================================= */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-300 shadow-xl rounded-xl p-6 sm:p-10 text-slate-900 print:shadow-none print:border-none print:p-0 print:m-0 space-y-4 print:break-before-page">
        
        {/* Top Code Line */}
        <div className="text-right text-[11px] font-bold text-slate-700 uppercase tracking-tight">
          SMS-F001-REV00 Ficha de Descaracterização de Espaço Confinado
        </div>

        {/* Header Box: Logo UISA + Title */}
        <div className="border border-slate-400 grid grid-cols-12 items-center">
          <div className="col-span-3 border-r border-slate-400 p-3 sm:p-4 flex items-center justify-center">
            <img
              src="/assets/aistudio/UISA_8f51f7be.png"
              alt="UISA Bioenergia"
              className="h-10 sm:h-12 w-auto object-contain max-h-12"
            />
          </div>
          <div className="col-span-9 p-3 sm:p-4 text-center">
            <h1 className="text-lg sm:text-2xl font-bold text-slate-900 tracking-tight">
              Ficha de Descaracterização de Espaço Confinado
            </h1>
          </div>
        </div>

        {/* Conclusão Box matching Page 2 */}
        <div className="border border-slate-400 p-4 text-xs text-slate-900 space-y-2 mt-4">
          <div className="font-bold text-sm">Conclusão:</div>
          <p className="leading-relaxed text-justify">
            Este espaço confinado foi descaracterizado mediante avaliação do responsável técnico, técnico em segurança do trabalho e gestor da área, porém ressaltamos a obrigatoriedade da elaboração de um Procedimento Operacional Padrão (POP), APR (Análise Preliminar de Risco ou Permissão de Trabalho contemplando os riscos existentes e medidas de controle em possíveis intervenções.
          </p>

          {/* Action Plans Detail */}
          {(form.actionPlanPopRequired || form.actionPlanAprPtRequired) && (
            <div className="pt-3 border-t border-slate-300 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              {form.actionPlanPopRequired && (
                <div className="bg-slate-50 p-2.5 rounded border border-slate-300">
                  <span className="font-bold text-emerald-800 block">✓ Procedimento POP Requerido:</span>
                  <span className="text-slate-700">{form.actionPlanPopNotes || 'Elaboração de POP específico antes de qualquer intervenção interna.'}</span>
                </div>
              )}
              {form.actionPlanAprPtRequired && (
                <div className="bg-slate-50 p-2.5 rounded border border-slate-300">
                  <span className="font-bold text-amber-800 block">✓ APR / Permissão de Trabalho Requerida:</span>
                  <span className="text-slate-700">{form.actionPlanAprPtNotes || 'Emissão de APR e PT convencional para trabalhos a quente, altura ou eletricidade.'}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Registro Fotográfico Oficial do Espaço Confinado (Invertido: Foto 1 Interior Geral, Foto 2 Entrada de BV) */}
        {(form.photo1Url || form.photo2Url) && (
          <div className="border border-slate-400 mt-4 overflow-hidden">
            <div className="bg-[#007960] text-white font-bold p-2 text-center text-xs tracking-wider uppercase">
              REGISTRO FOTOGRÁFICO OFICIAL DO ESPAÇO CONFINADO (NR 33)
            </div>
            <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50">
              {form.photo1Url && (
                <div className="space-y-1.5 bg-white p-2.5 rounded border border-slate-300">
                  <div className="text-[10px] font-black uppercase text-slate-700 flex items-center justify-between">
                    <span>Foto 1: Interior Geral</span>
                    <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Interior</span>
                  </div>
                  <div className="aspect-video w-full rounded overflow-hidden bg-slate-900 border border-slate-200">
                    <img
                      src={form.photo1Url}
                      alt="Foto 1: Interior Geral"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono">
                    TAG: {form.equipmentTag} · Condições estruturais internas e atmosfera
                  </div>
                </div>
              )}

              {form.photo2Url && (
                <div className="space-y-1.5 bg-white p-2.5 rounded border border-slate-300">
                  <div className="text-[10px] font-black uppercase text-slate-700 flex items-center justify-between">
                    <span>Foto 2: Entrada de BV</span>
                    <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">Entrada BV</span>
                  </div>
                  <div className="aspect-video w-full rounded overflow-hidden bg-slate-900 border border-slate-200">
                    <img
                      src={form.photo2Url}
                      alt="Foto 2: Entrada de BV"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="text-[9px] text-slate-500 font-mono">
                    TAG: {form.equipmentTag} · Evidência de acesso e boca de visita
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Footer Audit Stamp */}
        <div className="text-[10px] text-slate-500 text-center pt-8 border-t border-slate-200">
          UISA · Usinas Itamarati S/A · Segurança e Saúde no Trabalho (SESMT) · Documento Oficial SMS-F001-REV00
        </div>
      </div>
    </div>
  );
};
