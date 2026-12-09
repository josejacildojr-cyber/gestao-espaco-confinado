/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 * 
 * Gestão de Controle de Saída e Retorno de Equipamento Medidor de Gás
 * Registro de Saída, Conferência de Retorno e Alerta Automático > 24 Horas
 */

export type GasMeterType = 
  | 'Medidor de gás Pré-entrada' 
  | 'Medidor gás contínuo' 
  | 'Medidor 4 gases amarelo';

export type GasMeterUnit = 
  | 'ADM' 
  | 'Industria' 
  | 'Agrícola' 
  | 'GMA' 
  | 'Posto de combustível' 
  | 'Empacotamento';

export interface GasMeterMovement {
  id: string;
  // --- Dados de Saída ---
  saidaData: string; // YYYY-MM-DD
  saidaHora: string; // HH:mm
  unidade: GasMeterUnit;
  setor: string;
  matricula: string;
  solicitanteNome: string;
  tipoEquipamento: GasMeterType;
  identificacaoEquipamento: string; // Ex: TAG / Patrimônio / Nº Série
  motivoTrabalho?: string;

  // --- Dados de Retorno ---
  status: 'Em Campo' | 'Retornado';
  retornoNome?: string;
  retornoIdentificacao?: string;
  retornoData?: string;
  retornoHora?: string;
  retornoCondicao?: 'Em Perfeitas Condições' | 'Necessita Calibração' | 'Avaria / Manutenção' | 'Bateria Baixa';
  observacoes?: string;

  createdAt: string;
  updatedAt: string;
}

export const UNIT_SECTORS: Record<GasMeterUnit, string[]> = {
  ADM: [
    'Sede Administrativa',
    'Almoxarifado Central',
    'SESMT / Segurança do Trabalho',
    'CPD / Sala de Servidores',
    'Portaria Principal'
  ],
  Industria: [
    'Fábrica de Açúcar',
    'Destilaria de Etanol',
    'Caldeiras & Geradores de Vapor',
    'Moenda & Recepção de Cana',
    'Tratamento de Caldo (ETA / ETDI)',
    'Laboratório Industrial'
  ],
  Agrícola: [
    'Vinhaça & Fertirrigação',
    'Pivôs Centrais de Irrigação',
    'Oficina Agrícola Campo',
    'Canais de Drenagem e Diques',
    'Poços Artesianos & Captação'
  ],
  GMA: [
    'Oficina Automotiva Pesada',
    'Oficina de Colhedoras',
    'Lavador de Máquinas Agrícolas',
    'Borracharia Industrial',
    'Bancada Hidráulica'
  ],
  'Posto de combustível': [
    'Tanques Subterrâneos de Diesel',
    'Pista de Abastecimento Frotas',
    'Sumps e Caixas Separadoras (SAO)',
    'Dique de Contenção de Lubrificantes',
    'Descarga de Caminhões-Tanque'
  ],
  Empacotamento: [
    'Silos Pulmão de Açúcar',
    'Linha de Ensaque Big Bags (1.200 kg)',
    'Ensacadeiras Automáticas (50 kg)',
    'Armazém de Produto Acabado',
    'Túneis de Transporte & Elevadores'
  ]
};

export const GAS_METER_TYPES: GasMeterType[] = [
  'Medidor de gás Pré-entrada',
  'Medidor gás contínuo',
  'Medidor 4 gases amarelo'
];

export const GAS_METER_UNITS: GasMeterUnit[] = [
  'ADM',
  'Industria',
  'Agrícola',
  'GMA',
  'Posto de combustível',
  'Empacotamento'
];

const STORAGE_KEY = 'uisa_gas_meter_movements_v1';

/**
 * Calcula o tempo decorrido a partir de saidaData e saidaHora.
 * Se o equipamento ainda estiver 'Em Campo', conta até o momento atual (now).
 * Se já foi devolvido, conta até retornoData e retornoHora.
 */
export function calculateElapsed(
  saidaData: string,
  saidaHora: string,
  status: 'Em Campo' | 'Retornado',
  retornoData?: string,
  retornoHora?: string
): {
  totalHoursDecimal: number;
  hours: number;
  minutes: number;
  formatted: string;
  isOverdue: boolean; // True if status is 'Em Campo' and elapsed >= 24h
} {
  try {
    const startStr = `${saidaData}T${saidaHora || '00:00'}`;
    const startTime = new Date(startStr).getTime();
    if (isNaN(startTime)) {
      return { totalHoursDecimal: 0, hours: 0, minutes: 0, formatted: '0h 00m', isOverdue: false };
    }

    let endTime: number;
    if (status === 'Retornado' && retornoData) {
      const endStr = `${retornoData}T${retornoHora || '00:00'}`;
      endTime = new Date(endStr).getTime();
      if (isNaN(endTime)) endTime = Date.now();
    } else {
      endTime = Date.now();
    }

    const diffMs = Math.max(0, endTime - startTime);
    const totalMinutes = Math.floor(diffMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const totalHoursDecimal = diffMs / (1000 * 60 * 60);
    const isOverdue = status === 'Em Campo' && totalHoursDecimal >= 24;

    const formatted = `${hours}h ${minutes.toString().padStart(2, '0')}m`;

    return {
      totalHoursDecimal,
      hours,
      minutes,
      formatted,
      isOverdue
    };
  } catch {
    return { totalHoursDecimal: 0, hours: 0, minutes: 0, formatted: '0h 00m', isOverdue: false };
  }
}

// Retorna data no formato YYYY-MM-DD com offset de horas
function getDateWithHourOffset(offsetHours: number): { date: string; time: string } {
  const d = new Date(Date.now() + offsetHours * 3600 * 1000);
  const pad = (n: number) => n.toString().padStart(2, '0');
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const time = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  return { date, time };
}

// Dados semente representativos para a UISA
export function getSeedGasMeterMovements(): GasMeterMovement[] {
  const now = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const todayStr = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;

  // 1. Equipamento atrasado (+26 horas em campo, gerando alerta crítico imediato)
  const overdueCheckout = getDateWithHourOffset(-26.5);
  // 2. Equipamento recente em campo (4 horas atrás)
  const recentCheckout = getDateWithHourOffset(-4.2);
  // 3. Equipamento retornado ontem
  const returnedYesterdayCheckout = getDateWithHourOffset(-30);
  const returnedYesterdayCheckin = getDateWithHourOffset(-22);
  // 4. Equipamento retornado hoje cedo
  const returnedTodayCheckout = getDateWithHourOffset(-8);
  const returnedTodayCheckin = getDateWithHourOffset(-2);

  return [
    {
      id: 'gas-mov-001',
      saidaData: overdueCheckout.date,
      saidaHora: overdueCheckout.time,
      unidade: 'Agrícola',
      setor: 'Vinhaça & Fertirrigação',
      matricula: '10482',
      solicitanteNome: 'Marcos Vinicius de Souza',
      tipoEquipamento: 'Medidor 4 gases amarelo',
      identificacaoEquipamento: 'ALTAIR-4XR-UISA-003 (S/N: 2024-AM-894)',
      motivoTrabalho: 'Manutenção em válvula e tubulação de duto subterrâneo de vinhaça',
      status: 'Em Campo',
      createdAt: new Date(Date.now() - 26.5 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 26.5 * 3600 * 1000).toISOString(),
    },
    {
      id: 'gas-mov-002',
      saidaData: recentCheckout.date,
      saidaHora: recentCheckout.time,
      unidade: 'Industria',
      setor: 'Fábrica de Açúcar',
      matricula: '08741',
      solicitanteNome: 'Rafael Augusto Lima',
      tipoEquipamento: 'Medidor de gás Pré-entrada',
      identificacaoEquipamento: 'X-AM-5000-PE-01 (Patrimônio: 84920)',
      motivoTrabalho: 'Avaliação atmosférica de pré-entrada em Cozinhador nº 02',
      status: 'Em Campo',
      createdAt: new Date(Date.now() - 4.2 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 4.2 * 3600 * 1000).toISOString(),
    },
    {
      id: 'gas-mov-003',
      saidaData: returnedTodayCheckout.date,
      saidaHora: returnedTodayCheckout.time,
      unidade: 'Posto de combustível',
      setor: 'Tanques Subterrâneos de Diesel',
      matricula: '12994',
      solicitanteNome: 'José Carlos Peixoto',
      tipoEquipamento: 'Medidor gás contínuo',
      identificacaoEquipamento: 'VENTIS-PRO5-CONT-07 (S/N: VP-2023-771)',
      motivoTrabalho: 'Inspeção e teste de estanqueidade em caixa separadora SAO',
      status: 'Retornado',
      retornoNome: 'José Carlos Peixoto (recebido por Lucas SST)',
      retornoIdentificacao: 'VENTIS-PRO5-CONT-07 (Conferido)',
      retornoData: returnedTodayCheckin.date,
      retornoHora: returnedTodayCheckin.time,
      retornoCondicao: 'Em Perfeitas Condições',
      observacoes: 'Bump test realizado com sucesso no retorno. Bateria recarregando.',
      createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
    },
    {
      id: 'gas-mov-004',
      saidaData: returnedYesterdayCheckout.date,
      saidaHora: returnedYesterdayCheckout.time,
      unidade: 'Empacotamento',
      setor: 'Silos Pulmão de Açúcar',
      matricula: '05621',
      solicitanteNome: 'Anderson Ferreira',
      tipoEquipamento: 'Medidor 4 gases amarelo',
      identificacaoEquipamento: 'ALTAIR-4XR-UISA-001 (S/N: 2024-AM-112)',
      motivoTrabalho: 'Limpeza interna de Silo e verificação de O2 / CO',
      status: 'Retornado',
      retornoNome: 'Anderson Ferreira (conferido por Rogério SST)',
      retornoIdentificacao: 'ALTAIR-4XR-UISA-001 (Conferido)',
      retornoData: returnedYesterdayCheckin.date,
      retornoHora: returnedYesterdayCheckin.time,
      retornoCondicao: 'Em Perfeitas Condições',
      observacoes: 'Filtro de poeira substituído preventivamente.',
      createdAt: new Date(Date.now() - 30 * 3600 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 22 * 3600 * 1000).toISOString(),
    }
  ];
}

export function getGasMeterMovements(): GasMeterMovement[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = getSeedGasMeterMovements();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    const seed = getSeedGasMeterMovements();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  } catch {
    return getSeedGasMeterMovements();
  }
}

export function saveGasMeterMovements(list: GasMeterMovement[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Falha ao salvar movimentos de medidores de gás:', err);
  }
}

export function addGasMeterMovement(
  data: Omit<GasMeterMovement, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): GasMeterMovement[] {
  const current = getGasMeterMovements();
  const newMovement: GasMeterMovement = {
    ...data,
    id: `gas-mov-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    status: 'Em Campo',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const updated = [newMovement, ...current];
  saveGasMeterMovements(updated);
  return updated;
}

export function recordGasMeterReturn(
  id: string,
  returnData: {
    retornoNome: string;
    retornoIdentificacao: string;
    retornoData: string;
    retornoHora: string;
    retornoCondicao?: 'Em Perfeitas Condições' | 'Necessita Calibração' | 'Avaria / Manutenção' | 'Bateria Baixa';
    observacoes?: string;
  }
): GasMeterMovement[] {
  const current = getGasMeterMovements();
  const updated = current.map(item => {
    if (item.id === id) {
      return {
        ...item,
        status: 'Retornado' as const,
        retornoNome: returnData.retornoNome.trim(),
        retornoIdentificacao: returnData.retornoIdentificacao.trim(),
        retornoData: returnData.retornoData,
        retornoHora: returnData.retornoHora,
        retornoCondicao: returnData.retornoCondicao || 'Em Perfeitas Condições',
        observacoes: returnData.observacoes || item.observacoes,
        updatedAt: new Date().toISOString()
      };
    }
    return item;
  });
  saveGasMeterMovements(updated);
  return updated;
}

export function deleteGasMeterMovement(id: string): GasMeterMovement[] {
  const current = getGasMeterMovements();
  const updated = current.filter(item => item.id !== id);
  saveGasMeterMovements(updated);
  return updated;
}

export function clearAllGasMeterMovements(): GasMeterMovement[] {
  const empty: GasMeterMovement[] = [];
  saveGasMeterMovements(empty);
  return empty;
}

export function clearReturnedGasMeterMovements(): GasMeterMovement[] {
  const current = getGasMeterMovements();
  const remaining = current.filter(item => item.status === 'Em Campo');
  saveGasMeterMovements(remaining);
  return remaining;
}

export function resetGasMeterSeedData(): GasMeterMovement[] {
  const seed = getSeedGasMeterMovements();
  saveGasMeterMovements(seed);
  return seed;
}
