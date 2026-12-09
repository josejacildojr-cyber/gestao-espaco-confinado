/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { DigitalSignature } from '../types/nr33.ts';
import { RotateCcw, Check, PenTool, UserCheck, Calendar } from 'lucide-react';

interface SignatureCanvasProps {
  label: string;
  roleTitle: string;
  signature: DigitalSignature;
  onChange: (signature: DigitalSignature) => void;
  required?: boolean;
}

export const SignatureCanvas: React.FC<SignatureCanvasProps> = ({
  label,
  roleTitle,
  signature,
  onChange,
  required = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(Boolean(signature.signatureDataUrl));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * (window.devicePixelRatio || 1);
    canvas.height = 140 * (window.devicePixelRatio || 1);
    ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

    // Initial clear
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, 140);

    // Dotted baseline for signature
    drawBaseline(ctx, rect.width, 140);

    if (signature.signatureDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, rect.width, 140);
        setHasDrawn(true);
      };
      img.src = signature.signatureDataUrl;
    }
  }, []);

  const drawBaseline = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.save();
    ctx.strokeStyle = '#cbd5e1';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(16, height - 28);
    ctx.lineTo(width - 16, height - 28);
    ctx.stroke();
    ctx.restore();
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top,
      };
    } else if ('clientX' in e) {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
    return { x: 0, y: 0 };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    if ('touches' in e) e.stopPropagation();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onChange({
      ...signature,
      signatureDataUrl: dataUrl,
      date: signature.date || new Date().toLocaleString('pt-BR'),
    });
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, rect.width, 140);
    drawBaseline(ctx, rect.width, 140);
    setHasDrawn(false);
    onChange({
      ...signature,
      signatureDataUrl: undefined,
    });
  };

  return (
    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-3">
      {/* Title & Role */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-slate-900 text-amber-400 flex items-center justify-center">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">{label}</div>
            <div className="text-[10px] text-slate-500">{roleTitle}</div>
          </div>
        </div>
        {hasDrawn ? (
          <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
            <Check className="w-3 h-3" />
            <span>Assinado</span>
          </span>
        ) : (
          <span className="text-[10px] text-amber-700 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
            Pendente
          </span>
        )}
      </div>

      {/* Inputs: Name and Registration */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Nome Legível <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={signature.name}
            onChange={(e) => onChange({ ...signature, name: e.target.value })}
            placeholder="Nome completo do signatário"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
            required={required}
          />
        </div>
        <div>
          <label className="block text-[11px] font-semibold text-slate-700 mb-1">
            Registro (CREA / MTE / Matrícula)
          </label>
          <input
            type="text"
            value={signature.registration || ''}
            onChange={(e) => onChange({ ...signature, registration: e.target.value })}
            placeholder="Ex: CREA 12345/D ou MTE 48219"
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs bg-white focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      {/* Signature Canvas Box */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-1">
            <PenTool className="w-3 h-3 text-amber-600" />
            <span>Assine na tela com o dedo ou caneta touch:</span>
          </span>
          <button
            type="button"
            onClick={handleClear}
            className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Limpar</span>
          </button>
        </div>

        <div className="relative border-2 border-slate-300 rounded-xl overflow-hidden bg-white shadow-inner touch-none">
          <canvas
            ref={canvasRef}
            className="w-full h-[140px] cursor-crosshair block"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
          />

          {!hasDrawn && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-slate-300 text-xs italic">
              Rubrica / Assinatura do {roleTitle}
            </div>
          )}
        </div>
      </div>

      {/* Date Timestamp */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-0.5">
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          <span>Data/Hora: {signature.date || new Date().toLocaleString('pt-BR')}</span>
        </span>
        <span className="text-[10px]">Autenticação Digital no Dispositivo</span>
      </div>
    </div>
  );
};
