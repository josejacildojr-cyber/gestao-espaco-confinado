/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from 'react';
import { Camera, Upload, X, Image as ImageIcon, Eye } from 'lucide-react';

interface CameraCaptureProps {
  label: string;
  sublabel?: string;
  photoUrl?: string;
  onPhotoChange: (url: string | undefined) => void;
  required?: boolean;
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  label,
  sublabel,
  photoUrl,
  onPhotoChange,
  required = false,
}) => {
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  // Compress and convert image to Base64 to save storage space
  const processImageFile = (file: File) => {
    setIsProcessing(true);
    const reader = new FileReader();

    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 1200;
        const MAX_HEIGHT = 1200;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          onPhotoChange(compressedDataUrl);
        }
        setIsProcessing(false);
      };
      img.src = event.target?.result as string;
    };

    reader.onerror = () => {
      setIsProcessing(false);
    };

    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    // reset input so same file can be reselected
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-800 flex items-center gap-1">
          <span>{label}</span>
          {required && <span className="text-red-500">*</span>}
        </label>
        {sublabel && <span className="text-[11px] text-slate-400">{sublabel}</span>}
      </div>

      {photoUrl ? (
        <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-900 group">
          <img
            src={photoUrl}
            alt={label}
            className="w-full h-44 object-cover cursor-pointer"
            onClick={() => setShowPreviewModal(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end justify-between p-2.5">
            <button
              type="button"
              onClick={() => setShowPreviewModal(true)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-white/20 backdrop-blur-sm rounded-lg hover:bg-white/30 transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Visualizar</span>
            </button>
            <button
              type="button"
              onClick={() => onPhotoChange(undefined)}
              className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-red-600/90 rounded-lg hover:bg-red-600 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
              <span>Remover</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {/* Native Mobile Camera trigger */}
          <button
            type="button"
            onClick={() => cameraInputRef.current?.click()}
            disabled={isProcessing}
            className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-amber-300 bg-amber-50/50 hover:bg-amber-100/50 active:scale-95 transition-all text-amber-900 text-center gap-1.5 min-h-[96px]"
          >
            <Camera className="w-6 h-6 text-amber-600" />
            <span className="text-xs font-bold leading-tight">Tirar Foto na Câmera</span>
            <span className="text-[10px] text-amber-700/70">Disparo em Campo</span>
          </button>

          {/* Gallery / File Picker */}
          <button
            type="button"
            onClick={() => galleryInputRef.current?.click()}
            disabled={isProcessing}
            className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 hover:bg-slate-100 active:scale-95 transition-all text-slate-700 text-center gap-1.5 min-h-[96px]"
          >
            <Upload className="w-6 h-6 text-slate-500" />
            <span className="text-xs font-semibold leading-tight">Galeria / Arquivo</span>
            <span className="text-[10px] text-slate-400">Anexar existente</span>
          </button>
        </div>
      )}

      {/* Hidden file inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleFileChange}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {isProcessing && (
        <p className="text-xs text-amber-600 animate-pulse text-center">Processando e comprimindo foto...</p>
      )}

      {/* Fullscreen Photo Modal */}
      {showPreviewModal && photoUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4 backdrop-blur-sm"
          onClick={() => setShowPreviewModal(false)}
        >
          <div className="relative max-w-lg w-full max-h-[85vh] flex flex-col items-center">
            <button
              onClick={() => setShowPreviewModal(false)}
              className="absolute -top-10 right-0 p-2 text-white hover:text-amber-400"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={photoUrl}
              alt={label}
              className="max-w-full max-h-[80vh] object-contain rounded-lg shadow-2xl"
            />
            <p className="text-white text-xs mt-3 text-center">{label}</p>
          </div>
        </div>
      )}
    </div>
  );
};
