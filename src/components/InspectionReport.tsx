/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ConfinedSpace } from '../types/nr33.ts';
import { Printer, ArrowLeft, AlertTriangle, ShieldCheck, MapPin, Zap, Lock, Compass, CheckCircle2, XCircle } from 'lucide-react';

interface InspectionReportProps {
  space: ConfinedSpace;
  onBack: () => void;
}

export const InspectionReport: React.FC<InspectionReportProps> = ({ space, onBack }) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50 py-6 px-4 md:px-8">
      {/* Action Bar (Hidden during print) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between no-print">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 shadow-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Aplicativo</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 shadow-sm transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Salvar em PDF</span>
          </button>
        </div>
      </div>

      {/* Official NR 33 Document Sheet */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-300 shadow-sm rounded-xl p-6 md:p-10 text-slate-900 print:shadow-none print:border-none print:p-0">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-4 mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold tracking-wider text-amber-600 uppercase">Norma Regulamentadora NR 33</span>
                <span className="text-xs text-slate-400">·</span>
                <span className="text-xs text-slate-500">MTE / Portaria MTP 1.690</span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-0.5">
                Ficha de Cadastro e Caracterização de Espaço Confinado
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Inventário Oficial de Espaços Confinados (Item 33.3.1 - Gestão de Segurança e Saúde)
              </p>
            </div>

            <div className="text-right border border-slate-200 p-2.5 rounded-lg bg-slate-50 text-xs shrink-0">
              <div className="font-mono text-sm font-bold text-slate-900">TAG: {space.equipmentTag || 'N/A'}</div>
              <div className="text-slate-500">Data: {new Date(space.surveyDate).toLocaleDateString('pt-BR')}</div>
              <div className="mt-1">
                <span className={`inline-flex px-2 py-0.5 text-[11px] font-bold rounded ${
                  space.condition === 'Ativo' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                }`}>
                  EC {space.condition.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 1: IDENTIFICAÇÃO DO EC */}
        <div className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded flex items-center gap-1.5 mb-3 border border-slate-200">
            <span className="w-4 h-4 bg-slate-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold">1</span>
            Cabeçalho e Identificação do Espaço Confinado
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Nome do EC</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5">{space.name}</div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Quantidade de Boca de visitas</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.multiplesQuantity} {space.multiplesQuantity > 1 ? 'bocas de visita' : 'boca de visita'}</div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Unidade / Setor</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {space.unit ? `${space.unit}${space.sector ? ` · ${space.sector}` : ''}` : (space.unitSector || 'Não especificado')}
              </div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Localização / Local</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.location || 'Não especificado'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs mt-3">
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Responsável Elaboração (SST)</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.inspectorName || 'Técnico de SST'}</div>
              {space.inspectorRegistration && (
                <div className="text-[11px] text-slate-500">{space.inspectorRegistration}</div>
              )}
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Resp. Técnico EC (SST)</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.technicalResponsibleName || 'Não especificado'}</div>
              {space.technicalResponsibleRegistration && (
                <div className="text-[11px] text-slate-500">{space.technicalResponsibleRegistration}</div>
              )}
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Responsável da Área (Acompanhamento)</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.areaResponsibleName || 'Não informado'}</div>
              {space.areaResponsibleRole && (
                <div className="text-[11px] text-slate-500">{space.areaResponsibleRole}</div>
              )}
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Gestor da área</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.areaManagerName || 'Não informado'}</div>
              {space.areaManagerRole && (
                <div className="text-[11px] text-slate-500">{space.areaManagerRole}</div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mt-3">
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Sinalização no Local (NR 33)</div>
              <div className="mt-1 flex items-center gap-1.5 font-semibold">
                {space.isSignposted ? (
                  <span className="text-emerald-700 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Sinalizado Conforme Norma
                  </span>
                ) : (
                  <span className="text-red-700 flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5" /> NÃO SINALIZADO (Não Conformidade)
                  </span>
                )}
              </div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Geolocalização GPS</div>
              <div className="font-mono text-[11px] text-slate-900 mt-1 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-amber-600 shrink-0" />
                {space.gpsLatitude && space.gpsLongitude ? (
                  <span>{space.gpsLatitude.toFixed(6)}, {space.gpsLongitude.toFixed(6)}</span>
                ) : (
                  <span className="text-slate-400 italic">Não georreferenciado</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: CONTEÚDO, FINALIDADE E ACESSO */}
        <div className="mb-6">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded flex items-center gap-1.5 mb-3 border border-slate-200">
            <span className="w-4 h-4 bg-slate-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold">2</span>
            Conteúdo, Finalidade e Condições de Acesso
          </h2>

          <div className="border border-slate-200 rounded p-3 text-xs mb-3">
            <div className="text-slate-400 text-[10px] uppercase font-semibold">Conteúdo e Finalidade Operacional</div>
            <p className="text-slate-800 text-xs mt-1 leading-relaxed">{space.contentPurpose || 'Sem descrição cadastrada.'}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3">
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-400 text-[10px] uppercase font-semibold mb-1.5">
                Motivos de Acesso Registrados & Periodicidade Individual
              </div>
              {space.accessReasons.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {space.accessReasons.map((reason) => {
                    const freq = space.accessReasonFrequencies?.[reason];
                    return (
                      <span
                        key={reason}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-[11px] font-medium"
                      >
                        <span>• {reason}</span>
                        {freq && (
                          <span className="px-1.5 py-0.5 bg-emerald-100 text-[#007960] font-bold text-[10px] rounded uppercase font-mono">
                            {freq}
                          </span>
                        )}
                      </span>
                    );
                  })}
                  {space.accessReasonOther && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-[11px] font-medium">
                      <span>• Outro: {space.accessReasonOther}</span>
                      {space.accessReasonFrequencies?.['Outros'] && (
                        <span className="px-1.5 py-0.5 bg-emerald-100 text-[#007960] font-bold text-[10px] rounded uppercase font-mono">
                          {space.accessReasonFrequencies['Outros']}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-slate-400 italic">Nenhum motivo selecionado.</span>
              )}
            </div>

            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-400 text-[10px] uppercase font-semibold mb-1">
                Frequência Geral / Síntese
              </div>
              <div className="font-bold text-slate-900 text-sm">
                {space.entryPeriodicity || 'Conforme motivos mapeados'}
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100">
                <div className="text-slate-400 text-[10px] uppercase font-semibold">Produtos Químicos Envolvidos</div>
                {space.chemicalInvolved ? (
                  <div className="mt-1 text-slate-800">
                    <div className="font-semibold text-red-700">SIM - {space.chemicalProductName || 'Produto não especificado'}</div>
                    <div className="text-slate-500 text-[11px] mt-0.5">FISPQ/FDS: {space.fispqLocation || 'Consultar SST'}</div>
                  </div>
                ) : (
                  <div className="mt-1 text-slate-600 font-medium">NÃO - Sem presença de substâncias químicas perigosas reportadas</div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: DESCRIÇÃO, ESTRUTURA E LOTO */}
        <div className="mb-6 print-break-inside-avoid">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded flex items-center gap-1.5 mb-3 border border-slate-200">
            <span className="w-4 h-4 bg-slate-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold">3</span>
            Descrição, Estrutura e Bloqueios de Segurança (LOTO)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3">
            <div className="border border-slate-200 rounded p-3">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Descrição Técnica do Equipamento</div>
              <p className="text-slate-800 text-xs mt-1 leading-relaxed">{space.description || 'Sem descrição.'}</p>

              <div className="mt-3 pt-2 border-t border-slate-100">
                <div className="text-slate-400 text-[10px] uppercase font-semibold">Equipamentos Acoplados</div>
                <p className="text-slate-800 text-xs mt-0.5">{space.attachedEquipments || 'Nenhum equipamento acoplado informado.'}</p>
              </div>

              <div className="mt-3 pt-2 border-t border-slate-100">
                <div className="text-slate-400 text-[10px] uppercase font-semibold">Material Estrutural</div>
                <div className="text-slate-800 font-medium mt-0.5">
                  {space.structureMaterials.join(', ') || 'Não informado'}
                </div>
              </div>
            </div>

            {/* Croqui / Esboço */}
            <div className="border border-slate-200 rounded p-3 flex flex-col items-center justify-center bg-slate-50/50">
              <div className="w-full text-slate-400 text-[10px] uppercase font-semibold mb-1 flex items-center justify-between">
                <span>Croqui Esquemático do EC</span>
                <span className="text-amber-700 font-bold">BVs & LOTO / Raqueteamento</span>
              </div>
              {space.sketchDataUrl ? (
                <img
                  src={space.sketchDataUrl}
                  alt="Croqui do Espaço Confinado"
                  className="max-h-60 w-full object-contain rounded border border-slate-300 bg-white p-1"
                />
              ) : (
                <div className="h-44 w-full flex flex-col items-center justify-center text-slate-400 border border-dashed border-slate-300 rounded bg-white">
                  <Compass className="w-6 h-6 mb-1 text-slate-300" />
                  <span className="text-xs italic">Croqui digital não anexado</span>
                </div>
              )}
            </div>
          </div>

          {/* LOTO Table */}
          <div className="border border-slate-200 rounded overflow-hidden text-xs">
            <div className="bg-slate-800 text-white px-3 py-1.5 font-bold flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                Matriz de Bloqueio e Etiquetagem (LOTO / NR 33)
              </span>
              <span className="text-[10px] font-normal text-slate-300">NR 10 / NR 12 / NR 33</span>
            </div>
            
            <div className="divide-y divide-slate-200">
              {space.lotoPoints && space.lotoPoints.length > 0 ? (
                space.lotoPoints.map((loto) => (
                  <div key={loto.id} className="p-2.5 flex items-start justify-between gap-3 bg-white">
                    <div className="flex items-start gap-2">
                      <span className="px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-200 rounded text-[10px] font-bold shrink-0">
                        {loto.type}
                      </span>
                      <div>
                        <div className="font-semibold text-slate-900">{loto.notes || 'Bloqueio obrigatório'}</div>
                        {loto.photoDate && (
                          <div className="text-[10px] text-slate-400 mt-0.5">Inspecionado em: {loto.photoDate}</div>
                        )}
                      </div>
                    </div>
                    {loto.photoUrl && (
                      <img
                        src={loto.photoUrl}
                        alt={`LOTO ${loto.type}`}
                        className="w-14 h-14 object-cover rounded border border-slate-200 shrink-0"
                      />
                    )}
                  </div>
                ))
              ) : (
                <div className="p-3 text-center text-slate-400 italic">Nenhum ponto de LOTO cadastrado para este EC.</div>
              )}
            </div>
          </div>
        </div>

        {/* SECTION 4: DIMENSÕES E CARACTERÍSTICAS FÍSICAS */}
        <div className="mb-6 print-break-inside-avoid">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 bg-slate-100 px-3 py-1.5 rounded flex items-center gap-1.5 mb-3 border border-slate-200">
            <span className="w-4 h-4 bg-slate-900 text-white rounded-full text-[10px] flex items-center justify-center font-bold">4</span>
            Dimensões, Características Físicas e Riscos Externos
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 text-xs mb-3">
            <div className="p-2 border border-slate-200 rounded bg-slate-50/50">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Altura</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5 font-mono">{space.heightMeters || 0} m</div>
            </div>
            <div className="p-2 border border-slate-200 rounded bg-slate-50/50">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Largura</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5 font-mono">{space.widthMeters || 0} m</div>
            </div>
            <div className="p-2 border border-slate-200 rounded bg-slate-50/50">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Comprimento</div>
              <div className="font-bold text-slate-900 text-sm mt-0.5 font-mono">{space.lengthMeters || 0} m</div>
            </div>
            <div className="p-2 border border-slate-200 rounded bg-slate-50/50">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Geometria</div>
              <div className="font-semibold text-slate-900 text-xs mt-0.5">{space.geometry}</div>
            </div>
            <div className="p-2 border border-amber-300 rounded bg-amber-50">
              <div className="text-amber-800 text-[10px] uppercase font-bold">Volume Total</div>
              <div className="font-extrabold text-amber-900 text-base mt-0.5 font-mono">{space.volumeM3 || 0} m³</div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 text-xs mb-3">
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">BV Superior</div>
              <div className="font-semibold text-slate-900 mt-0.5 font-mono">Ø {space.bvUpperDiameterMeters || 0} m</div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">BV Inferior</div>
              <div className="font-semibold text-slate-900 mt-0.5 font-mono">Ø {space.bvLowerDiameterMeters || 0} m</div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Qtd de Bocas de Visita</div>
              <div className="font-semibold text-slate-900 mt-0.5">{space.bvQuantity || 0} BVs</div>
            </div>
            <div className="p-2 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Iluminação</div>
              <div className="font-semibold text-slate-900 mt-0.5 truncate">{space.lightingType || 'Não especificada'}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs mb-3">
            <div className="p-3 border border-slate-200 rounded">
              <div className="text-slate-400 text-[10px] uppercase font-semibold mb-1">Tipos de Sinalização Instalados</div>
              <div className="text-slate-800">
                {space.signageTypes.length > 0 ? space.signageTypes.join('; ') : 'Nenhuma'}
              </div>
            </div>

            <div className="p-3 border border-red-200 bg-red-50/30 rounded">
              <div className="text-red-700 text-[10px] uppercase font-bold mb-1 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Riscos Externos Mapeados
              </div>
              <div className="text-slate-800">
                {space.externalRisks.length > 0 ? space.externalRisks.join('; ') : 'Nenhum risco externo reportado'}
              </div>
            </div>
          </div>

          {/* Observações Gerais */}
          {space.generalObservations && (
            <div className="border border-slate-200 rounded p-3 text-xs mb-3">
              <div className="text-slate-400 text-[10px] uppercase font-semibold">Observações e Recomendações de Segurança</div>
              <p className="text-slate-800 text-xs mt-1 leading-relaxed">{space.generalObservations}</p>
            </div>
          )}
        </div>

        {/* FOTOS DE CAMPO */}
        {space.mainPhotoUrl && (
          <div className="mb-6 print-break-inside-avoid">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
              Registro Fotográfico de Campo (Equipamento & Acesso)
            </h3>
            <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 flex flex-col md:flex-row gap-4 items-center">
              <img
                src={space.mainPhotoUrl}
                alt="Registro do EC"
                className="max-h-60 object-contain rounded-lg border border-slate-300 bg-white p-1"
              />
              <div className="text-xs text-slate-700 space-y-1.5 flex-1">
                <div className="font-bold text-slate-900">Vaso de Processo Industrial - TAG: {space.equipmentTag}</div>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Evidência fotográfica in loco do vaso cilíndrico vertical, trecho cônico superior com bocal/BV superior, corpo intermediário, Boca de Visita (BV inferior) com articulação e escada marinheiro amarela com guarda-corpo de proteção.
                </p>
                <div className="text-[10px] text-slate-400">
                  Levantamento cadastrado para o inventário de Espaços Confinados UISA SST.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ASSINATURAS FORMAIS (NR 33) */}
        <div className="mt-10 pt-6 border-t-2 border-slate-900 text-xs print-break-inside-avoid">
          <div className="text-[11px] font-bold text-slate-900 uppercase mb-6 text-center">
            Termo de Responsabilidade Técnica e Aprovação de Inventário NR 33
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="border-b border-slate-400 mb-2 h-10 flex items-end justify-center pb-1 text-slate-500 italic text-[11px]">
                {space.inspectorName}
              </div>
              <div className="font-bold text-slate-900">{space.inspectorName || 'Responsável Elaboração'}</div>
              <div className="text-[10px] text-slate-500">{space.inspectorRegistration || 'Téc. Segurança do Trabalho'}</div>
              <div className="text-[9px] text-emerald-800 font-bold uppercase mt-1">Responsável Elaboração (SST)</div>
            </div>

            <div className="text-center">
              <div className="border-b border-slate-400 mb-2 h-10 flex items-end justify-center pb-1 text-slate-500 italic text-[11px]">
                {space.technicalResponsibleName || space.inspectorName}
              </div>
              <div className="font-bold text-slate-900">{space.technicalResponsibleName || 'Responsável Técnico'}</div>
              <div className="text-[10px] text-slate-500">{space.technicalResponsibleRegistration || 'Eng. Seg. Trabalho / CREA'}</div>
              <div className="text-[9px] text-teal-800 font-bold uppercase mt-1">Responsável Técnico de espaço confinado (SST)</div>
            </div>

            <div className="text-center">
              <div className="border-b border-slate-400 mb-2 h-10 flex items-end justify-center pb-1 text-slate-500 italic text-[11px]">
                {space.areaResponsibleName}
              </div>
              <div className="font-bold text-slate-900">{space.areaResponsibleName || 'Responsável da Área'}</div>
              <div className="text-[10px] text-slate-500">{space.areaResponsibleRole || 'Acompanhamento de Campo'}</div>
              <div className="text-[9px] text-blue-800 font-bold uppercase mt-1">Responsável da Área (Acompanhamento)</div>
            </div>

            <div className="text-center">
              <div className="border-b border-slate-400 mb-2 h-10 flex items-end justify-center pb-1 text-slate-500 italic text-[11px]">
                {space.areaManagerName}
              </div>
              <div className="font-bold text-slate-900">{space.areaManagerName || 'Gestor da Área'}</div>
              <div className="text-[10px] text-slate-500">{space.areaManagerRole || 'Liderança / Gestão da Unidade'}</div>
              <div className="text-[9px] text-purple-800 font-bold uppercase mt-1">Gestor da área</div>
            </div>
          </div>

          <div className="text-center text-[10px] text-slate-400 mt-8">
            Documento emitido digitalmente via Sistema NR 33 ConfinApp · UISA SST · Armazenamento auditável em conformidade com o PGR / GRO
          </div>
        </div>

      </div>
    </div>
  );
};
