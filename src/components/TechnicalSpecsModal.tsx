/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, Database, Smartphone, Layers, Code, Copy, Check, Terminal, ExternalLink, ShieldAlert } from 'lucide-react';

interface TechnicalSpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TechnicalSpecsModal: React.FC<TechnicalSpecsModalProps> = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState<'database' | 'decision_tree' | 'uxflow' | 'lowcode' | 'mobile_code'>('database');
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  if (!isOpen) return null;

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(id);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const sqlSchema = `-- ====================================================================
-- ARQUITETURA DE BANCO DE DADOS - SISTEMA NR 33 ESPAÇOS CONFINADOS
-- Dialeto: PostgreSQL (Compatível com Cloud SQL, Supabase, Neon)
-- ====================================================================

-- 1. Tabela Principal de Espaços Confinados (EC)
CREATE TABLE IF NOT EXISTS espacos_confinados (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tag_equipamento VARCHAR(60) NOT NULL UNIQUE,
    nome_ec VARCHAR(120) NOT NULL,
    quantidade_multiplos INTEGER NOT NULL DEFAULT 1,
    condicao VARCHAR(20) NOT NULL CHECK (condicao IN ('Ativo', 'Inativo')),
    unidade_setor VARCHAR(100) NOT NULL,
    localizacao VARCHAR(150) NOT NULL,
    data_levantamento DATE NOT NULL DEFAULT CURRENT_DATE,
    inspetor_nome VARCHAR(120) NOT NULL,
    inspetor_registro VARCHAR(60),
    foto_identificacao_url TEXT,

    -- Conteúdo e Acesso
    conteudo_finalidade TEXT NOT NULL,
    motivos_acesso TEXT[] NOT NULL DEFAULT '{}',
    motivo_acesso_outro TEXT,
    periodicidade_entrada VARCHAR(30) NOT NULL,
    produto_quimico_envolvido BOOLEAN NOT NULL DEFAULT FALSE,
    produto_quimico_nome VARCHAR(150),
    localizacao_fispq_fds VARCHAR(200),

    -- Descrição e Estrutura
    descricao_tecnica TEXT,
    croqui_dados_url TEXT, -- Base64 do croqui desenhado no mobile
    equipamentos_acoplados TEXT,
    sinalizado BOOLEAN NOT NULL DEFAULT FALSE,
    estruturas_materiais TEXT[] NOT NULL DEFAULT '{}',
    estrutura_outro VARCHAR(100),

    -- Dimensões e Características Físicas
    altura_metros NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    largura_metros NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    comprimento_metros NUMERIC(6, 2) NOT NULL DEFAULT 0.00,
    geometria VARCHAR(50) NOT NULL DEFAULT 'Cilíndrico Vertical',
    volume_m3 NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    diametro_bv_superior_metros NUMERIC(5, 2) DEFAULT 0.00,
    diametro_bv_inferior_metros NUMERIC(5, 2) DEFAULT 0.00,
    quantidade_bvs INTEGER NOT NULL DEFAULT 1,
    tipos_sinalizacao TEXT[] NOT NULL DEFAULT '{}',
    tipo_iluminacao VARCHAR(100),
    riscos_externos TEXT[] NOT NULL DEFAULT '{}',
    
    -- Geolocalização
    latitude NUMERIC(10, 7),
    longitude NUMERIC(10, 7),
    precisao_gps_metros NUMERIC(5, 1),
    
    observacoes_gerais TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabela Filha: Pontos de Bloqueio e Etiquetagem (LOTO)
CREATE TABLE IF NOT EXISTS loto_bloqueios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    espaco_confinado_id UUID NOT NULL REFERENCES espacos_confinados(id) ON DELETE CASCADE,
    tipo_bloqueio VARCHAR(30) NOT NULL CHECK (
        tipo_bloqueio IN ('Elétrico', 'Elétrico CCM', 'Mecânico', 'Pneumático', 'Outros')
    ),
    descricao_bloqueio TEXT NOT NULL,
    foto_evidencia_url TEXT,
    data_registro TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Tabela de Fichas de Descaracterização de Espaço Confinado (SMS-F001-REV00)
CREATE TABLE IF NOT EXISTS descaracterizacoes_ec (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo_documento VARCHAR(30) NOT NULL DEFAULT 'SMS-F001-REV00',
    empresa VARCHAR(120) NOT NULL,
    setor VARCHAR(100) NOT NULL,
    tag_equipamento VARCHAR(60) NOT NULL,
    local_espaco_confinado TEXT NOT NULL,
    solicitante_nome VARCHAR(120) NOT NULL,
    data_hora_avaliacao TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    espaco_confinado_id UUID REFERENCES espacos_confinados(id) ON DELETE SET NULL,

    -- Critérios dos 3 Pilares e Trava de Segurança
    projetado_ocupacao_continua BOOLEAN NOT NULL,
    comentario_ocupacao_continua TEXT,
    meios_limitados_entrada_saida BOOLEAN NOT NULL,
    comentario_meios_limitados TEXT,
    atmosfera_perigosa BOOLEAN NOT NULL,
    comentario_atmosfera_perigosa TEXT,
    risco_engolfamento_afogamento BOOLEAN NOT NULL,
    comentario_engolfamento TEXT,

    -- Planos de Ação Requeridos
    plano_acao_pop_requerido BOOLEAN NOT NULL DEFAULT TRUE,
    plano_acao_pop_notas TEXT,
    plano_acao_apr_pt_requerido BOOLEAN NOT NULL DEFAULT TRUE,
    plano_acao_apr_pt_notas TEXT,

    status VARCHAR(40) NOT NULL CHECK (
        status IN ('Descaracterizado', 'Em Análise', 'Bloqueado por Engolfamento')
    ),
    declaracao_conclusao_texto TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabela de Assinaturas Digitais Coletadas em Tela Touch
CREATE TABLE IF NOT EXISTS assinaturas_descaracterizacao (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    descaracterizacao_id UUID NOT NULL REFERENCES descaracterizacoes_ec(id) ON DELETE CASCADE,
    papel_signatario VARCHAR(40) NOT NULL CHECK (
        papel_signatario IN ('Responsável Técnico', 'Técnico em Segurança do Trabalho (TST)', 'Gestor da Área')
    ),
    nome_legivel VARCHAR(120) NOT NULL,
    registro_profissional VARCHAR(60), -- CREA, MTE ou Matrícula
    data_hora_assinatura TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    assinatura_base64_url TEXT NOT NULL
);

-- Índices de Alta Performance para Busca em Campo
CREATE INDEX IF NOT EXISTS idx_ec_setor ON espacos_confinados(unidade_setor);
CREATE INDEX IF NOT EXISTS idx_ec_tag ON espacos_confinados(tag_equipamento);
CREATE INDEX IF NOT EXISTS idx_ec_condicao ON espacos_confinados(condicao);
CREATE INDEX IF NOT EXISTS idx_loto_ec_id ON loto_bloqueios(espaco_confinado_id);
CREATE INDEX IF NOT EXISTS idx_descaracterizacao_tag ON descaracterizacoes_ec(tag_equipamento);
CREATE INDEX IF NOT EXISTS idx_assinaturas_desc_id ON assinaturas_descaracterizacao(descaracterizacao_id);`;

  const powerAppsFormula = `// ====================================================================
// GUIA MICROSOFT POWER APPS (CANVAS APP MOBILE)
// ====================================================================

// 1. CÁLCULO AUTOMÁTICO DE VOLUME NO POWER APPS:
// Na propriedade 'Default' do TextInput de Volume (txtVolume):
Switch(
    ddlGeometria.Selected.Value;
    "Cilíndrico Vertical"; Round(Pi() * Power(Value(txtDiametro.Text) / 2; 2) * Value(txtAltura.Text); 2);
    "Retangular / Cúbico"; Round(Value(txtAltura.Text) * Value(txtLargura.Text) * Value(txtComprimento.Text); 2);
    "Esférico"; Round((4/3) * Pi() * Power(Value(txtDiametro.Text) / 2; 3); 2);
    Value(txtVolumeManual.Text)
)

// 2. CAPTURA DE GPS NATIVO NO BOTÃO 'Capturar GPS':
UpdateContext({
    locLat: Location.Latitude;
    locLong: Location.Longitude;
    locAccuracy: Location.Accuracy
});
Notify("Coordenadas GPS registradas com sucesso!"; NotificationType.Success)

// 3. CAPTURA DE FOTO DA CÂMERA INTEGRADA (AddPicture control):
// Na ação OnSelect de Salvar Ficha:
Patch(
    'Espaços Confinados';
    Defaults('Espaços Confinados');
    {
        TAG: txtTag.Text;
        NomeEC: txtNome.Text;
        Latitude: locLat;
        Longitude: locLong;
        FotoPrincipal: UploadedImage1.Image;
        CroquiDesenho: PenInput1.Image
    }
);;
// 4. SUPORTE OFFLINE NO POWER APPS:
// Use LoadData(ColecaoEC; "OfflineEC"; true) e SaveData(ColecaoEC; "OfflineEC")`;

  const flutterSnippet = `// ====================================================================
// GUIA FLUTTER / DART MOBILE COM SUPORTE OFFLINE (ISAR / SQFLITE)
// ====================================================================

import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'package:image_picker/image_picker.dart';

class FormularioECNR33 extends StatefulWidget {
  @override
  _FormularioECNR33State createState() => _FormularioECNR33State();
}

class _FormularioECNR33State extends State<FormularioECNR33> {
  Position? _posicaoAtual;
  XFile? _fotoIdentificacao;
  final ImagePicker _picker = ImagePicker();

  // Captura GPS com alta precisão
  Future<void> _capturarGps() async {
    bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) return;
    
    LocationPermission permission = await Geolocator.requestPermission();
    if (permission == LocationPermission.denied) return;

    Position pos = await Geolocator.getCurrentPosition(
      desiredAccuracy: LocationAccuracy.high,
    );
    setState(() => _posicaoAtual = pos);
  }

  // Captura direta pela câmera nativa
  Future<void> _tirarFoto() async {
    final XFile? foto = await _picker.pickImage(
      source: ImageSource.camera,
      imageQuality: 80, // Compressão otimizada para campo
    );
    if (foto != null) {
      setState(() => _fotoIdentificacao = foto);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('Novo Espaço Confinado (NR 33)')),
      body: SingleChildScrollView(
        child: Column(
          children: [
            // Botões de captura rápida
            ElevatedButton.icon(
              icon: Icon(Icons.gps_fixed),
              label: Text(_posicaoAtual == null ? 'Capturar GPS' : 'GPS Atualizado'),
              onPressed: _capturarGps,
            ),
            ElevatedButton.icon(
              icon: Icon(Icons.camera_alt),
              label: Text('Tirar Foto do Equipamento'),
              onPressed: _tirarFoto,
            ),
          ],
        ),
      ),
    );
  }
}`;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 no-print">
      <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Header - Unified UISA Gradient Header Banner */}
        <div className="bg-gradient-to-r from-[#004d3c] via-[#007960] to-[#009677] text-white p-5 sm:p-6 border-b-4 border-[#F58220] flex items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[10px] font-black tracking-wider uppercase bg-[#F58220] text-slate-950 px-2.5 py-0.5 rounded-full shadow-xs">
                NR 33 · GUIA DE ENGENHARIA & SP
              </span>
              <span className="text-[11px] font-bold text-emerald-200">
                UISA Bioenergia · Especificações Técnicas
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2.5">
              <Code className="w-5 h-5 text-[#F58220]" />
              <span>Arquitetura Técnica & Guia de Implementação</span>
            </h2>
            <p className="text-xs sm:text-sm text-emerald-100/90 mt-1">
              Especificações de engenharia para banco de dados relacional, árvores de decisão, UI mobile e integrações.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-emerald-100 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            title="Fechar Guia"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Buttons */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 pt-2">
          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'database'
                ? 'bg-white text-slate-900 border-amber-600 shadow-sm'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Database className="w-4 h-4 text-amber-600" />
            <span>1. Banco de Dados (ERD & SQL)</span>
          </button>

          <button
            onClick={() => setActiveTab('decision_tree')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'decision_tree'
                ? 'bg-white text-slate-900 border-amber-600 shadow-sm'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <ShieldAlert className="w-4 h-4 text-amber-600" />
            <span>2. Fluxograma Condicional (Decision Tree)</span>
          </button>

          <button
            onClick={() => setActiveTab('uxflow')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'uxflow'
                ? 'bg-white text-slate-900 border-amber-600 shadow-sm'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Smartphone className="w-4 h-4 text-amber-600" />
            <span>3. Fluxo de Telas (UX/UI Mobile)</span>
          </button>

          <button
            onClick={() => setActiveTab('lowcode')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'lowcode'
                ? 'bg-white text-slate-900 border-amber-600 shadow-sm'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Layers className="w-4 h-4 text-amber-600" />
            <span>4. Low-Code (Power Apps)</span>
          </button>

          <button
            onClick={() => setActiveTab('mobile_code')}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors border-b-2 ${
              activeTab === 'mobile_code'
                ? 'bg-white text-slate-900 border-amber-600 shadow-sm'
                : 'text-slate-600 border-transparent hover:text-slate-900'
            }`}
          >
            <Terminal className="w-4 h-4 text-amber-600" />
            <span>4. Flutter / React Native</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 text-sm text-slate-700 space-y-4">
          
          {/* TAB 1: BANCO DE DADOS */}
          {activeTab === 'database' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Esquema Relacional Recomendado (PostgreSQL / Cloud SQL)</h3>
                  <p className="text-xs text-slate-500">
                    Projetado para integridade referencial, histórico de inspeções e suporte a sincronização offline.
                  </p>
                </div>
                <button
                  onClick={() => copyToClipboard(sqlSchema, 'sql')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  {copiedSection === 'sql' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSection === 'sql' ? 'Copiado!' : 'Copiar DDL SQL'}</span>
                </button>
              </div>

              {/* Data Model Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                  <div className="font-bold text-amber-900 mb-1">Tabela 'espacos_confinados'</div>
                  <p className="text-amber-800 text-[11px]">
                    Armazena o cadastro mestre, dimensões físicas com precisão decimal (NUMERIC), cálculo de volume, TAG único e coordenadas GPS com 7 casas decimais.
                  </p>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <div className="font-bold text-blue-900 mb-1">Tabela 1:N 'loto_bloqueios'</div>
                  <p className="text-blue-800 text-[11px]">
                    Cada EC pode conter múltiplos pontos de bloqueio (Elétrico, Elétrico CCM, Mecânico, Pneumático) associados a fotos de evidência.
                  </p>
                </div>
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="font-bold text-emerald-900 mb-1">Suporte a Mídia & Offline</div>
                  <p className="text-emerald-800 text-[11px]">
                    Croquis e assinaturas armazenados como URLs de Cloud Storage (ou Base64 durante operação offline local no smartphone).
                  </p>
                </div>
              </div>

              {/* SQL Code Block */}
              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 text-xs font-mono text-slate-400">
                  schema_nr33_postgresql.sql
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed max-h-96">
                  {sqlSchema}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 2: FLUXOGRAMA CONDICIONAL (DECISION TREE) */}
          {activeTab === 'decision_tree' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">
                    Fluxograma da Lógica Condicional (Decision Tree): NR 33
                  </h3>
                  <p className="text-xs text-slate-500">
                    Regra de transição automática entre Caracterização de Espaço Confinado e Ficha de Descaracterização (SMS-F001-REV00).
                  </p>
                </div>
              </div>

              {/* Visual Flowchart Tree */}
              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs overflow-x-auto leading-relaxed border border-slate-800">
                <pre>{`========================================================================================
   FLUXOGRAMA DE DECISÃO TÉCNICA - NR 33 (SMS-F001-REV00)
========================================================================================

                 [ INÍCIO: AVALIAÇÃO DO AMBIENTE EM CAMPO ]
                                    │
                                    ▼
       ┌────────────────────────────────────────────────────────┐
       │   AVALIAÇÃO DOS 3 PILARES CUMULATIVOS DA NR 33         │
       │   1. Foi projetado para ocupação humana contínua?      │
       │   2. Possui meios limitados de entrada e saída?        │
       │   3. Existe ou possa existir atmosfera perigosa?       │
       └────────────────────────────┬───────────────────────────┘
                                    │
               ┌────────────────────┴────────────────────┐
               │                                         │
        TODOS OS 3 SÃO                         PELO MENOS UM É
       "SIM" PARA O CRITÉRIO                   "NÃO" AO ENQUADRAMENTO
               │                                         │
               ▼                                         ▼
   ┌───────────────────────┐            ┌──────────────────────────────────┐
   │ ENQUADRADO COMO EC    │            │ ALERTA AUTOMÁTICO EMITIDO:       │
   │ Mantém Inventário EC  │            │ "Critérios para Descaracterização│
   │ Exige PET, Vigia e    │            │  conforme itens 33.2.2 e 33.3.2" │
   │ Treinamento NR 33     │            └────────────────┬─────────────────┘
   └───────────────────────┘                             │
                                                         ▼
                                        ┌──────────────────────────────────┐
                                        │ EXCEÇÃO OBRIGATÓRIA (TRAVA SEG): │
                                        │ "Existe risco de armazenagem de  │
                                        │  material com potencial para     │
                                        │  engolfar ou afogar o obreiro?"  │
                                        └────────────────┬─────────────────┘
                                                         │
                                        ┌────────────────┴────────────────┐
                                        │                                 │
                                    RESPOSTA:                         RESPOSTA:
                                      "SIM"                             "NÃO"
                                        │                                 │
                                        ▼                                 ▼
                     ┌──────────────────────────────────┐  ┌──────────────────────────────────┐
                     │ ⛔ TRAVA ATIVADA (NR 33 33.2.2.2)│  │ ✓ DESCARACTERIZAÇÃO AUTORIZADA   │
                     │ Força manutenção como EC.        │  │ Habilita botão para emitir:      │
                     │ Bloqueia descaracterização.      │  │ FICHA SMS-F001-REV00             │
                     └──────────────────────────────────┘  └────────────────┬─────────────────┘
                                                                            │
                                                                            ▼
                                                           ┌──────────────────────────────────┐
                                                           │ COLETA DAS 3 ASSINATURAS TOUCH:  │
                                                           │ 1. Responsável Técnico (CREA)    │
                                                           │ 2. Téc. Seg. Trabalho (MTE)      │
                                                           │ 3. Gestor da Área (Matrícula)    │
                                                           └────────────────┬─────────────────┘
                                                                            │
                                                                            ▼
                                                           ┌──────────────────────────────────┐
                                                           │ PLANOS DE AÇÃO COMPULSÓRIOS:     │
                                                           │ [x] Elaborar/Revisar POP         │
                                                           │ [x] Emitir APR / PT de riscos    │
                                                           └──────────────────────────────────┘`}</pre>
              </div>

              {/* Explanation Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl">
                  <div className="font-bold text-blue-900 mb-1">Pilar Cumulativo NR 33</div>
                  <p className="text-blue-800 text-[11px]">
                    Para ser EC, o local não pode ter sido projetado para ocupação contínua, deve possuir entrada limitada e atmosfera perigosa real ou potencial.
                  </p>
                </div>

                <div className="p-3 bg-red-50 border border-red-200 rounded-xl">
                  <div className="font-bold text-red-900 mb-1">Trava Rígida de Engolfamento</div>
                  <p className="text-red-800 text-[11px]">
                    Conforme o item 33.2.2.2, tanques ou moegas com grãos, açúcar ou fluidos acumuláveis NUNCA podem ser descaracterizados devido ao risco de asfixia mecânica.
                  </p>
                </div>

                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="font-bold text-emerald-900 mb-1">Validação Tripartite</div>
                  <p className="text-emerald-800 text-[11px]">
                    A descaracterização só adquire validade jurídica perante o MTE com a assinatura digital conjunta do Engenheiro (RT), do TST e do Gestor da Área.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FLUXO DE TELAS UX/UI */}
          {activeTab === 'uxflow' && (
            <div className="space-y-4">
              <h3 className="font-bold text-slate-900 text-base">Fluxo de Telas Ideal para Smartphone em Campo (NR 33)</h3>
              <p className="text-xs text-slate-500">
                O operador em campo normalmente utiliza luvas ou está sob sol forte. O fluxo é desenhado com alvos de toque amplos (mínimo de 48x48px), navegação por passos progressivos e salvamento contínuo no aparelho.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2">
                    1
                  </div>
                  <div className="font-bold text-slate-900 text-xs mb-1">Tela Inicial / Inventário</div>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Lista de ECs com busca por TAG ou Setor</li>
                    <li>• Indicador de Conectividade (Offline/Online)</li>
                    <li>• Botão flutuante "Novo Levantamento"</li>
                    <li>• Status de Sincronização pendente</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2">
                    2
                  </div>
                  <div className="font-bold text-slate-900 text-xs mb-1">Passos 1 e 2: Identificação & Finalidade</div>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Foto rápida da placa/equipamento</li>
                    <li>• Preenchimento da TAG e múltiplos</li>
                    <li>• Chips de toque para motivos de acesso</li>
                    <li>• Validação de produtos químicos e FISPQ</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2">
                    3
                  </div>
                  <div className="font-bold text-slate-900 text-xs mb-1">Passo 3: Croqui & LOTO</div>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Canvas touch para desenho do esboço</li>
                    <li>• Seleção de pontos de bloqueio LOTO</li>
                    <li>• Câmera para foto de cada cadeado/disjuntor</li>
                    <li>• Alerta visual se NÃO estiver sinalizado</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl bg-slate-50">
                  <div className="w-7 h-7 rounded-full bg-slate-900 text-white font-bold text-xs flex items-center justify-center mb-2">
                    4
                  </div>
                  <div className="font-bold text-slate-900 text-xs mb-1">Passo 4: Dimensões & Relatório</div>
                  <ul className="text-xs text-slate-600 space-y-1">
                    <li>• Botão 'Capturar GPS' com geolocalização</li>
                    <li>• Cálculo automático de Volume em tempo real</li>
                    <li>• Geração instantânea do PDF da Ficha NR 33</li>
                    <li>• Assinatura digital do Responsável Técnico</li>
                  </ul>
                </div>
              </div>

              <div className="p-4 bg-slate-100 rounded-xl text-xs space-y-2">
                <div className="font-bold text-slate-900">Princípios de Ergonomia em Campo:</div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <div className="p-2.5 bg-white rounded border border-slate-200">
                    <span className="font-semibold text-slate-800">Touch Zone Inferior:</span> Botões críticos de salvar, avançar e tirar foto sempre posicionados na faixa de alcance do polegar (40% inferior da tela).
                  </div>
                  <div className="p-2.5 bg-white rounded border border-slate-200">
                    <span className="font-semibold text-slate-800">Preenchimento com 1 Toque:</span> Chips selecionáveis para motivos de acesso e riscos evitam digitação com luvas.
                  </div>
                  <div className="p-2.5 bg-white rounded border border-slate-200">
                    <span className="font-semibold text-slate-800">Resiliência Zero-Data-Loss:</span> Cada alteração de campo salva no banco local antes do envio para a nuvem.
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LOW-CODE (POWER APPS & APPSHEET) */}
          {activeTab === 'lowcode' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Implementação em Microsoft Power Apps & Google AppSheet</h3>
                  <p className="text-xs text-slate-500">
                    Estratégia No-Code/Low-Code corporativa para implantação ágil em 48 horas.
                  </p>
                </div>
                <button
                  onClick={() => copyToClipboard(powerAppsFormula, 'powerapps')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  {copiedSection === 'powerapps' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSection === 'powerapps' ? 'Copiado!' : 'Copiar Fórmulas'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-purple-700 text-white font-bold text-xs flex items-center justify-center">
                      PA
                    </div>
                    <span className="font-bold text-slate-900 text-xs">Microsoft Power Apps (Dataverse / SharePoint)</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5">
                    <li>• <strong>Controles Utilizados:</strong> <code>AddMediaButton</code> (câmera), <code>PenInput</code> (croqui digital), <code>Location</code> (GPS).</li>
                    <li>• <strong>Modo Offline:</strong> Ative a propriedade <i>Offline sync enabled</i> na solução ou utilize a função <code>SaveData()</code> / <code>LoadData()</code>.</li>
                    <li>• <strong>Geração de PDF:</strong> Integre via Power Automate utilizando o conector <i>HTML to PDF</i> da OneDrive / Adobe PDF Services com modelo padronizado da NR 33.</li>
                  </ul>
                </div>

                <div className="p-4 border border-slate-200 rounded-xl bg-white space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-blue-600 text-white font-bold text-xs flex items-center justify-center">
                      AS
                    </div>
                    <span className="font-bold text-slate-900 text-xs">Google AppSheet (Google Workspace / Sheets)</span>
                  </div>
                  <ul className="text-xs text-slate-600 space-y-1.5">
                    <li>• <strong>Colunas Nativas:</strong> Tipo <code>LatLong</code> com preenchimento automático <code>HERE()</code>.</li>
                    <li>• <strong>Tipo Imagem / Croqui:</strong> Coluna com tipo <code>Drawing</code> (permite desenhar o croqui na tela) e tipo <code>Image</code> com fonte de câmera.</li>
                    <li>• <strong>Offline Nativo:</strong> AppSheet funciona offline por padrão no app mobile, enfileirando mudanças até retorno de conexão Wi-Fi/4G.</li>
                    <li>• <strong>Botão de Ação:</strong> Workflow Template para gerar arquivo Google Docs/PDF automático da ficha de caracterização.</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 text-xs font-mono text-slate-400">
                  powerapps_expressions.fx
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed max-h-60">
                  {powerAppsFormula}
                </pre>
              </div>
            </div>
          )}

          {/* TAB 4: FLUTTER & REACT NATIVE */}
          {activeTab === 'mobile_code' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-base">Implementação Nativa Mobile (Flutter & React Native)</h3>
                  <p className="text-xs text-slate-500">
                    Para aplicativos industriais de alto desempenho com acesso a hardware de câmera, GPS e sincronização em segundo plano.
                  </p>
                </div>
                <button
                  onClick={() => copyToClipboard(flutterSnippet, 'flutter')}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  {copiedSection === 'flutter' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedSection === 'flutter' ? 'Copiado!' : 'Copiar Código'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-bold text-slate-900 mb-1">Pacotes Flutter Recomendados:</div>
                  <ul className="text-slate-600 space-y-0.5">
                    <li>• <code>geolocator: ^12.0.0</code> (GPS de alta precisão)</li>
                    <li>• <code>image_picker: ^1.1.0</code> (Câmera do celular)</li>
                    <li>• <code>signature: ^5.4.0</code> (Croqui touch / desenho)</li>
                    <li>• <code>pdf: ^3.10.8</code> & <code>printing: ^5.11.0</code> (Geração de PDF)</li>
                    <li>• <code>isar: ^3.1.0</code> ou <code>sqflite</code> (Banco offline local)</li>
                  </ul>
                </div>
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="font-bold text-slate-900 mb-1">Pacotes React Native / Expo:</div>
                  <ul className="text-slate-600 space-y-0.5">
                    <li>• <code>expo-location</code> (Geolocalização nativa)</li>
                    <li>• <code>expo-camera</code> / <code>expo-image-picker</code></li>
                    <li>• <code>react-native-signature-canvas</code> (Croqui digital)</li>
                    <li>• <code>expo-print</code> & <code>expo-sharing</code> (PDF oficial)</li>
                    <li>• <code>@op-engineering/op-sqlite</code> (SQLite ultra-rápido)</li>
                  </ul>
                </div>
              </div>

              <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200">
                <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 text-xs font-mono text-slate-400">
                  flutter_form_nr33.dart
                </div>
                <pre className="p-4 text-xs font-mono overflow-x-auto leading-relaxed max-h-60">
                  {flutterSnippet}
                </pre>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Conformidade Técnica: NR 33 · ABNT NBR 16577 · Portaria MTP 1.690
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Fechar Especificações
          </button>
        </div>

      </div>
    </div>
  );
};
