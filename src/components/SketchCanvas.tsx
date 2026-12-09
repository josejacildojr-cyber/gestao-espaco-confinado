/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Camera,
  Upload,
  Image as ImageIcon,
  Sparkles,
  RotateCcw,
  Trash2,
  Palette,
  Maximize2,
  Minimize2,
  Square,
  Circle,
  ArrowRight,
  Minus,
  PenTool,
  Sliders,
  Eye,
  EyeOff,
  Check,
  AlertCircle,
  X,
  Layers,
  Type,
  Grid,
  Tag
} from 'lucide-react';

interface SketchCanvasProps {
  initialDataUrl?: string;
  equipmentPhotoUrl?: string;
  onSave: (dataUrl: string) => void;
  label?: string;
  required?: boolean;
}

type ToolMode = 'freehand' | 'line' | 'arrow' | 'rect' | 'circle' | 'text';
type ImageFilterMode = 'original' | 'sketch' | 'blueprint' | 'hidden';

export const SketchCanvas: React.FC<SketchCanvasProps> = ({
  initialDataUrl,
  equipmentPhotoUrl,
  onSave,
  label = 'Croqui / Esboço Técnico do EC',
  required = true,
}) => {
  // Main display canvas
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  
  // Offscreen canvas storing only user's drawn vector strokes & stamps
  const drawingCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Hidden file inputs
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  // State
  const [hasBaseImage, setHasBaseImage] = useState<boolean>(false);
  const [baseImageElement, setBaseImageElement] = useState<HTMLImageElement | null>(null);
  const [processedSketchImage, setProcessedSketchImage] = useState<HTMLImageElement | null>(null);
  const [processedBlueprintImage, setProcessedBlueprintImage] = useState<HTMLImageElement | null>(null);

  const [filterMode, setFilterMode] = useState<ImageFilterMode>('original');
  const [imageOpacity, setImageOpacity] = useState<number>(0.65); // 0.2 to 1.0
  const [showGrid, setShowGrid] = useState<boolean>(true);

  // Drawing tools
  const [activeTool, setActiveTool] = useState<ToolMode>('freehand');
  const [color, setColor] = useState<string>('#dc2626'); // Red perigo by default
  const [lineWidth, setLineWidth] = useState<number>(3);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);

  // History for Undo
  const [history, setHistory] = useState<ImageData[]>([]);
  const [hasDrawnContent, setHasDrawnContent] = useState<boolean>(Boolean(initialDataUrl));

  // Fullscreen / Zoom modal for high precision mobile drafting
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Live Webcam Modal (for desktop / laptop testing or webcams)
  const [isWebcamOpen, setIsWebcamOpen] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Text stamp input
  const [customText, setCustomText] = useState<string>('');
  const [showTextPrompt, setShowTextPrompt] = useState<boolean>(false);

  // Initialize offscreen drawing canvas
  useEffect(() => {
    if (!drawingCanvasRef.current) {
      drawingCanvasRef.current = document.createElement('canvas');
    }
  }, []);

  // Compute Sobel Edge Detection (Algorithmic Technical Sketch & Blueprint)
  const computeImageFilters = (img: HTMLImageElement, width: number, height: number) => {
    const offCanvas = document.createElement('canvas');
    offCanvas.width = width;
    offCanvas.height = height;
    const ctx = offCanvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(img, 0, 0, width, height);
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;
    const totalPixels = width * height;
    const gray = new Float32Array(totalPixels);

    // 1. Grayscale
    for (let i = 0, j = 0; i < data.length; i += 4, j++) {
      gray[j] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    }

    // 2. Sobel Edge Detection
    const sketchOutput = ctx.createImageData(width, height);
    const sData = sketchOutput.data;

    const blueprintOutput = ctx.createImageData(width, height);
    const bData = blueprintOutput.data;

    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = y * width + x;
        const gx =
          -1 * gray[idx - width - 1] + 1 * gray[idx - width + 1] +
          -2 * gray[idx - 1]         + 2 * gray[idx + 1] +
          -1 * gray[idx + width - 1] + 1 * gray[idx + width + 1];

        const gy =
          -1 * gray[idx - width - 1] - 2 * gray[idx - width] - 1 * gray[idx - width + 1] +
           1 * gray[idx + width - 1] + 2 * gray[idx + width] + 1 * gray[idx + width + 1];

        const mag = Math.min(255, Math.sqrt(gx * gx + gy * gy) * 1.6);
        const pixelIdx = idx * 4;

        // Sketch Mode (White background, black pencil lines)
        const isEdge = mag > 38;
        const val = isEdge ? Math.max(15, 255 - Math.round(mag * 2.2)) : 255;
        sData[pixelIdx] = val;
        sData[pixelIdx + 1] = val;
        sData[pixelIdx + 2] = val;
        sData[pixelIdx + 3] = 255;

        // Blueprint Mode (Dark engineering blueprint blue with white/cyan lines)
        if (isEdge) {
          bData[pixelIdx] = 230;     // R
          bData[pixelIdx + 1] = 245; // G
          bData[pixelIdx + 2] = 255; // B
          bData[pixelIdx + 3] = 255;
        } else {
          bData[pixelIdx] = 16;      // R
          bData[pixelIdx + 1] = 42;  // G
          bData[pixelIdx + 2] = 77;  // B
          bData[pixelIdx + 3] = 255;
        }
      }
    }

    // Save sketch image
    ctx.putImageData(sketchOutput, 0, 0);
    const sketchImg = new Image();
    sketchImg.onload = () => setProcessedSketchImage(sketchImg);
    sketchImg.src = offCanvas.toDataURL('image/png');

    // Save blueprint image
    ctx.putImageData(blueprintOutput, 0, 0);
    const blueprintImg = new Image();
    blueprintImg.onload = () => setProcessedBlueprintImage(blueprintImg);
    blueprintImg.src = offCanvas.toDataURL('image/png');
  };

  // Re-composite canvas layers: Background (Photo/Filter/Grid) + Drawing layer
  const renderCompositeCanvas = useCallback((previewDrag?: { x: number; y: number }) => {
    const canvas = canvasRef.current;
    const drawingCanvas = drawingCanvasRef.current;
    if (!canvas || !drawingCanvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const width = rect.width;
    const height = rect.height || 340;

    // Clear display canvas
    ctx.clearRect(0, 0, width, height);

    // Background fill
    ctx.fillStyle = filterMode === 'blueprint' ? '#0f2942' : '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 1. Render Base Image Layer (if available and not hidden)
    if (baseImageElement && filterMode !== 'hidden') {
      ctx.save();
      ctx.globalAlpha = imageOpacity;

      let sourceToDraw = baseImageElement;
      if (filterMode === 'sketch' && processedSketchImage) {
        sourceToDraw = processedSketchImage;
        ctx.globalAlpha = Math.min(1.0, imageOpacity * 1.2);
      } else if (filterMode === 'blueprint' && processedBlueprintImage) {
        sourceToDraw = processedBlueprintImage;
        ctx.globalAlpha = 1.0;
      }

      // Draw fitted image keeping aspect ratio
      const scale = Math.min(width / sourceToDraw.width, height / sourceToDraw.height);
      const drawW = sourceToDraw.width * scale;
      const drawH = sourceToDraw.height * scale;
      const offsetX = (width - drawW) / 2;
      const offsetY = (height - drawH) / 2;

      ctx.drawImage(sourceToDraw, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    }

    // 2. Render Technical Grid (for engineering drafting feel)
    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = filterMode === 'blueprint' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(15, 23, 42, 0.06)';
      ctx.lineWidth = 1;
      const gridSize = 24;

      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3. Render Drawing Layer (User's strokes, shapes, and stamps)
    ctx.drawImage(drawingCanvas, 0, 0, width, height);

    // 4. Render Live Shape Preview while dragging (Line, Arrow, Rect, Circle)
    if (isDrawing && startPoint && previewDrag && activeTool !== 'freehand') {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([4, 4]);

      const sx = startPoint.x;
      const sy = startPoint.y;
      const ex = previewDrag.x;
      const ey = previewDrag.y;

      if (activeTool === 'line') {
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(ex, ey);
        ctx.stroke();
      } else if (activeTool === 'arrow') {
        drawArrowOnContext(ctx, sx, sy, ex, ey, lineWidth, color);
      } else if (activeTool === 'rect') {
        ctx.strokeRect(Math.min(sx, ex), Math.min(sy, ey), Math.abs(ex - sx), Math.abs(ey - sy));
      } else if (activeTool === 'circle') {
        const radius = Math.sqrt(Math.pow(ex - sx, 2) + Math.pow(ey - sy, 2));
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }, [baseImageElement, processedSketchImage, processedBlueprintImage, filterMode, imageOpacity, showGrid, activeTool, isDrawing, startPoint, color, lineWidth]);

  // Sync and resize canvases
  useEffect(() => {
    const canvas = canvasRef.current;
    const drawingCanvas = drawingCanvasRef.current;
    if (!canvas || !drawingCanvas) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const targetHeight = isFullscreen ? window.innerHeight - 170 : 340;

    canvas.width = rect.width * dpr;
    canvas.height = targetHeight * dpr;

    drawingCanvas.width = rect.width * dpr;
    drawingCanvas.height = targetHeight * dpr;

    const ctx = canvas.getContext('2d');
    const drawCtx = drawingCanvas.getContext('2d');
    if (ctx) ctx.scale(dpr, dpr);
    if (drawCtx) drawCtx.scale(dpr, dpr);

    if (initialDataUrl) {
      const img = new Image();
      img.onload = () => {
        // If it was a saved croqui, set as base or load onto drawing canvas
        setBaseImageElement(img);
        setHasBaseImage(true);
        computeImageFilters(img, rect.width, targetHeight);
        saveHistoryState();
      };
      img.src = initialDataUrl;
    } else {
      saveHistoryState();
    }
  }, [isFullscreen]);

  useEffect(() => {
    renderCompositeCanvas();
  }, [renderCompositeCanvas]);

  // Load a new image as base reference layer (from camera or gallery)
  const handleLoadBaseImage = (imageDataUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const targetHeight = isFullscreen ? window.innerHeight - 170 : 340;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setBaseImageElement(img);
      setHasBaseImage(true);
      setHasDrawnContent(true);
      computeImageFilters(img, rect.width, targetHeight);
      saveHistoryState();
      persistData();
    };
    img.src = imageDataUrl;
  };

  // Auto-generate technical croqui from equipment photo if provided and no existing saved sketch
  useEffect(() => {
    if (equipmentPhotoUrl && !initialDataUrl && !baseImageElement) {
      handleLoadBaseImage(equipmentPhotoUrl);
      setFilterMode('sketch');
    }
  }, [equipmentPhotoUrl]);

  // Image file handler for Camera and Gallery inputs
  const handleImageFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (result) {
        handleLoadBaseImage(result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Load Official UISA Model
  const loadUisaTemplate = () => {
    handleLoadBaseImage('/assets/aistudio/image_924a2fc7.png');
  };

  // Start live webcam stream
  const openWebcam = async () => {
    setIsWebcamOpen(true);
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      mediaStreamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.warn('Webcam stream unavailable, fallback to file camera:', err);
      setCameraError('Câmera direta indisponível neste navegador. Usando câmera padrão do sistema.');
      // Fallback: trigger native file camera directly
      setIsWebcamOpen(false);
      cameraInputRef.current?.click();
    }
  };

  const closeWebcam = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }
    setIsWebcamOpen(false);
  };

  const captureWebcamPhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const snapCanvas = document.createElement('canvas');
    snapCanvas.width = video.videoWidth || 1280;
    snapCanvas.height = video.videoHeight || 720;
    const ctx = snapCanvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, snapCanvas.width, snapCanvas.height);
      const dataUrl = snapCanvas.toDataURL('image/jpeg', 0.88);
      handleLoadBaseImage(dataUrl);
    }
    closeWebcam();
  };

  // History State for Undo
  const saveHistoryState = () => {
    const drawingCanvas = drawingCanvasRef.current;
    if (!drawingCanvas) return;
    const ctx = drawingCanvas.getContext('2d');
    if (!ctx) return;
    const imageData = ctx.getImageData(0, 0, drawingCanvas.width, drawingCanvas.height);
    setHistory((prev) => [...prev.slice(-12), imageData]);
  };

  const handleUndo = () => {
    if (history.length <= 1) return;
    const drawingCanvas = drawingCanvasRef.current;
    if (!drawingCanvas) return;
    const ctx = drawingCanvas.getContext('2d');
    if (!ctx) return;

    const newHistory = history.slice(0, -1);
    const lastState = newHistory[newHistory.length - 1];
    ctx.putImageData(lastState, 0, 0);
    setHistory(newHistory);
    renderCompositeCanvas();
    persistData();
  };

  const handleClearAll = () => {
    if (window.confirm('Deseja limpar todos os traços e croquis da tela?')) {
      const drawingCanvas = drawingCanvasRef.current;
      if (drawingCanvas) {
        const ctx = drawingCanvas.getContext('2d');
        if (ctx) ctx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
      }
      setBaseImageElement(null);
      setHasBaseImage(false);
      setProcessedSketchImage(null);
      setProcessedBlueprintImage(null);
      setHasDrawnContent(false);
      saveHistoryState();
      renderCompositeCanvas();
      onSave('');
    }
  };

  const handleClearDrawingOnly = () => {
    const drawingCanvas = drawingCanvasRef.current;
    if (drawingCanvas) {
      const ctx = drawingCanvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, drawingCanvas.width, drawingCanvas.height);
    }
    saveHistoryState();
    renderCompositeCanvas();
    persistData();
  };

  const persistData = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl);
  };

  // Helper to draw Arrow
  const drawArrowOnContext = (
    ctx: CanvasRenderingContext2D,
    fromX: number,
    fromY: number,
    toX: number,
    toY: number,
    width: number,
    arrowColor: string
  ) => {
    const headlen = Math.max(10, width * 3.5);
    const angle = Math.atan2(toY - fromY, toX - fromX);

    ctx.save();
    ctx.strokeStyle = arrowColor;
    ctx.fillStyle = arrowColor;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(fromX, fromY);
    ctx.lineTo(toX, toY);
    ctx.stroke();

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(toX, toY);
    ctx.lineTo(toX - headlen * Math.cos(angle - Math.PI / 6), toY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.lineTo(toX - headlen * Math.cos(angle + Math.PI / 6), toY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Coordinates helper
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
        x: (e as React.MouseEvent).clientX - rect.left,
        y: (e as React.MouseEvent).clientY - rect.top,
      };
    }
    return { x: 0, y: 0 };
  };

  // Pointer & Touch Events
  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if ('touches' in e) e.stopPropagation();
    const coords = getCoordinates(e);
    setIsDrawing(true);
    setStartPoint(coords);
    setHasDrawnContent(true);

    if (activeTool === 'freehand') {
      const drawingCanvas = drawingCanvasRef.current;
      if (!drawingCanvas) return;
      const ctx = drawingCanvas.getContext('2d');
      if (!ctx) return;
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    if ('touches' in e) e.stopPropagation();
    const coords = getCoordinates(e);

    if (activeTool === 'freehand') {
      const drawingCanvas = drawingCanvasRef.current;
      if (!drawingCanvas) return;
      const ctx = drawingCanvas.getContext('2d');
      if (!ctx) return;
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      renderCompositeCanvas();
    } else {
      // For geometric shapes, render preview
      renderCompositeCanvas(coords);
    }
  };

  const stopDrawing = (e?: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !startPoint) return;
    setIsDrawing(false);

    const drawingCanvas = drawingCanvasRef.current;
    if (drawingCanvas) {
      const ctx = drawingCanvas.getContext('2d');
      if (ctx) {
        const coords = e ? getCoordinates(e) : startPoint;
        const sx = startPoint.x;
        const sy = startPoint.y;
        const ex = coords.x;
        const ey = coords.y;

        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (activeTool === 'line') {
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(ex, ey);
          ctx.stroke();
        } else if (activeTool === 'arrow') {
          drawArrowOnContext(ctx, sx, sy, ex, ey, lineWidth, color);
        } else if (activeTool === 'rect') {
          ctx.strokeRect(Math.min(sx, ex), Math.min(sy, ey), Math.abs(ex - sx), Math.abs(ey - sy));
        } else if (activeTool === 'circle') {
          const radius = Math.sqrt(Math.pow(ex - sx, 2) + Math.pow(ey - sy, 2));
          ctx.beginPath();
          ctx.arc(sx, sy, radius, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    }

    setStartPoint(null);
    saveHistoryState();
    renderCompositeCanvas();
    persistData();
  };

  // Stamp Engineering Annotations
  const stampTechnicalTag = (text: string, tagColor: string = '#dc2626') => {
    const drawingCanvas = drawingCanvasRef.current;
    if (!drawingCanvas) return;
    const ctx = drawingCanvas.getContext('2d');
    if (!ctx) return;

    const canvas = canvasRef.current;
    const width = canvas ? canvas.getBoundingClientRect().width : 400;

    const x = width / 2;
    const y = 50 + Math.random() * 120;

    ctx.save();
    ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';

    const textWidth = ctx.measureText(text).width;
    const padX = 14;
    const boxW = textWidth + padX * 2;
    const boxH = 26;

    // Background Badge
    ctx.fillStyle = tagColor === '#dc2626' ? '#fef2f2' : tagColor === '#0f172a' ? '#f8fafc' : '#fffbeb';
    ctx.strokeStyle = tagColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x - boxW / 2, y - boxH / 2, boxW, boxH, 6);
    ctx.fill();
    ctx.stroke();

    // Text Label
    ctx.fillStyle = tagColor;
    ctx.fillText(text, x, y + 4);
    ctx.restore();

    setHasDrawnContent(true);
    saveHistoryState();
    renderCompositeCanvas();
    persistData();
  };

  const colors = [
    { label: 'Perigo / Bloqueio LOTO (Vermelho)', value: '#dc2626' },
    { label: 'Estrutura / Grafite (Preto)', value: '#0f172a' },
    { label: 'Alerta / Risco (Laranja)', value: '#ea580c' },
    { label: 'Fluido / Hidráulico (Azul)', value: '#2563eb' },
    { label: 'Segurança / Conforme (Verde)', value: '#16a34a' },
    { label: 'Atenção / Atmosfera (Amarelo)', value: '#eab308' },
    { label: 'Branco Técnico', value: '#ffffff' },
  ];

  return (
    <div className={`space-y-3 ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 p-4 flex flex-col' : ''}`}>
      
      {/* Header and Mandatory Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
        <div>
          <div className="flex items-center gap-2">
            <label className="font-bold text-sm flex items-center gap-1.5 text-slate-900">
              <PenTool className="w-4 h-4 text-[#F58220]" />
              <span>{label}</span>
            </label>
            {required && (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-100 text-red-800 border border-red-300">
                Obrigatório NR 33
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Capture com a câmera ou anexe a foto do EC. Com base na imagem, realize o desenho técnico e marque os pontos de bloqueio/acesso.
          </p>
        </div>

        {/* Fullscreen & Status indicator */}
        <div className="flex items-center gap-2 self-start sm:self-auto">
          {hasDrawnContent ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200">
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Croqui Elaborado</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-1 rounded-md border border-amber-200">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
              <span>Aguardando Imagem / Desenho</span>
            </span>
          )}

          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold flex items-center gap-1"
            title={isFullscreen ? 'Reduzir tela' : 'Expandir para tela cheia'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Sair' : 'Expandir'}</span>
          </button>
        </div>
      </div>

      {/* BANNER DE CROQUI TÉCNICO AUTOMÁTICO A PARTIR DA FOTO DO EQUIPAMENTO */}
      {equipmentPhotoUrl && (
        <div className="p-3.5 bg-gradient-to-r from-emerald-50 via-teal-50 to-orange-50 border-2 border-emerald-500/40 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#007960] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-4 h-4 text-[#F58220]" />
            </div>
            <div>
              <div className="text-xs font-black text-slate-900 flex items-center gap-1.5 flex-wrap">
                <span>Croqui Técnico da Foto do Equipamento</span>
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                  Sobel Edge & Contornos
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5">
                A foto tirada no levantamento foi convertida em desenho técnico vetorial/croqui com detecção de bordas.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0 flex-wrap">
            <button
              type="button"
              onClick={() => {
                handleLoadBaseImage(equipmentPhotoUrl);
                setFilterMode('sketch');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#007960] hover:bg-[#00604c] text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Gerar desenho técnico / traçado a lápis da foto"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Traçado Técnico</span>
            </button>
            <button
              type="button"
              onClick={() => {
                handleLoadBaseImage(equipmentPhotoUrl);
                setFilterMode('blueprint');
              }}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
              title="Gerar em modo Blueprint de Engenharia"
            >
              <Grid className="w-3.5 h-3.5 text-cyan-400" />
              <span>Blueprint</span>
            </button>
          </div>
        </div>
      )}

      {/* MANDATORY SOURCE BUTTONS: CÂMERA & ANEXAR IMAGEM */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        {/* 1. Abrir Câmera */}
        <button
          type="button"
          onClick={() => {
            // Priority: if on mobile, open native camera file directly; if desktop, try live modal or native file
            if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) {
              cameraInputRef.current?.click();
            } else {
              openWebcam();
            }
          }}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 border-dashed border-[#F58220] bg-orange-50/70 hover:bg-orange-100/70 active:scale-[0.98] transition-all text-[#004d3c] text-xs font-bold shadow-xs group"
        >
          <Camera className="w-4 h-4 text-[#F58220] group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <div className="font-extrabold text-slate-900 leading-tight">1. Abrir Câmera (Tirar Foto)</div>
            <div className="text-[10px] text-slate-500 font-normal">Fotografar o EC no local</div>
          </div>
        </button>

        {/* 2. Anexar Imagem */}
        <button
          type="button"
          onClick={() => galleryInputRef.current?.click()}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border-2 border-dashed border-emerald-600/50 bg-emerald-50/60 hover:bg-emerald-100/60 active:scale-[0.98] transition-all text-emerald-950 text-xs font-bold shadow-xs group"
        >
          <Upload className="w-4 h-4 text-emerald-700 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <div className="font-extrabold text-slate-900 leading-tight">2. Anexar Imagem / Planta</div>
            <div className="text-[10px] text-slate-500 font-normal">Carregar foto da galeria</div>
          </div>
        </button>

        {/* 3. Modelo UISA Padrão */}
        <button
          type="button"
          onClick={loadUisaTemplate}
          className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 active:scale-[0.98] transition-all text-slate-800 text-xs font-bold shadow-xs group"
          title="Carregar desenho técnico esquemático com calandra e bocas de visita"
        >
          <Sparkles className="w-4 h-4 text-amber-600 group-hover:scale-110 transition-transform" />
          <div className="text-left">
            <div className="font-extrabold text-slate-900 leading-tight">Modelo Técnico UISA</div>
            <div className="text-[10px] text-slate-500 font-normal">Esquema padrão pré-definido</div>
          </div>
        </button>
      </div>

      {/* Hidden File Inputs */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleImageFilePicked}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageFilePicked}
      />

      {/* FILTER & REFERENCE IMAGE CONTROLS (Através da mesma fazer o croqui) */}
      {hasBaseImage && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-slate-100 border border-slate-200 text-xs">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="font-bold text-slate-700 flex items-center gap-1 mr-1">
              <Layers className="w-3.5 h-3.5 text-slate-600" />
              <span>Estilo da Foto de Fundo:</span>
            </span>

            <button
              type="button"
              onClick={() => setFilterMode('original')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterMode === 'original'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              Foto Real
            </button>

            <button
              type="button"
              onClick={() => setFilterMode('sketch')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                filterMode === 'sketch'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-amber-900 border border-amber-300 hover:bg-amber-50'
              }`}
              title="Transforma a foto automaticamente em linhas de croqui técnico preto e branco"
            >
              <Sparkles className="w-3 h-3" />
              <span>Traçado Croqui (P&B)</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode('blueprint')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                filterMode === 'blueprint'
                  ? 'bg-blue-700 text-white shadow-xs'
                  : 'bg-white text-blue-900 border border-blue-200 hover:bg-blue-50'
              }`}
            >
              Blueprint Azul
            </button>

            <button
              type="button"
              onClick={() => setFilterMode(filterMode === 'hidden' ? 'original' : 'hidden')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                filterMode === 'hidden'
                  ? 'bg-slate-700 text-white'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
              title="Oculta a foto para visualizar exclusivamente os traços desenhados"
            >
              {filterMode === 'hidden' ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
              <span>{filterMode === 'hidden' ? 'Foto Oculta' : 'Ocultar Foto'}</span>
            </button>
          </div>

          {/* Opacity Slider */}
          {filterMode !== 'hidden' && (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-300">
              <span className="text-[11px] text-slate-600 font-medium">Opacidade:</span>
              <input
                type="range"
                min="0.2"
                max="1.0"
                step="0.1"
                value={imageOpacity}
                onChange={(e) => setImageOpacity(parseFloat(e.target.value))}
                className="w-20 accent-slate-800"
              />
              <span className="text-[10px] font-mono text-slate-700 w-8">{Math.round(imageOpacity * 100)}%</span>
            </div>
          )}
        </div>
      )}

      {/* DRAWING TOOLBAR: Tools, Colors, Line Widths */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        
        {/* Tool Selectors */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTool('freehand')}
            className={`p-1.5 rounded-md flex items-center gap-1 ${
              activeTool === 'freehand' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Traço Livre (Dedo / Touch)"
          >
            <PenTool className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-semibold text-[11px]">Livre</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('line')}
            className={`p-1.5 rounded-md flex items-center gap-1 ${
              activeTool === 'line' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Linha Reta / Cota"
          >
            <Minus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-semibold text-[11px]">Reta</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('arrow')}
            className={`p-1.5 rounded-md flex items-center gap-1 ${
              activeTool === 'arrow' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Seta Técnica de Fluxo / Acesso"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-semibold text-[11px]">Seta</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('circle')}
            className={`p-1.5 rounded-md flex items-center gap-1 ${
              activeTool === 'circle' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Círculo / Flange / Boca de Visita (BV)"
          >
            <Circle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-semibold text-[11px]">Círculo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTool('rect')}
            className={`p-1.5 rounded-md flex items-center gap-1 ${
              activeTool === 'rect' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Retângulo / Tanque / Estrutura"
          >
            <Square className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-semibold text-[11px]">Retângulo</span>
          </button>
        </div>

        {/* Color Palette */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-xs">
          <Palette className="w-3.5 h-3.5 text-slate-400 mx-1" />
          {colors.map((c) => (
            <button
              key={c.value}
              type="button"
              onClick={() => setColor(c.value)}
              title={c.label}
              className={`w-5 h-5 rounded-full transition-transform ${
                color === c.value ? 'scale-125 ring-2 ring-slate-900 ring-offset-1' : 'opacity-85 hover:opacity-100'
              } ${c.value === '#ffffff' ? 'border border-slate-400' : ''}`}
              style={{ backgroundColor: c.value }}
            />
          ))}
        </div>

        {/* Line Thickness */}
        <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200 shadow-xs">
          {[2, 4, 7].map((w) => (
            <button
              key={w}
              type="button"
              onClick={() => setLineWidth(w)}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                lineWidth === w ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {w === 2 ? 'Fino' : w === 4 ? 'Médio' : 'Grosso'}
            </button>
          ))}
        </div>

        {/* Toggle Grid */}
        <button
          type="button"
          onClick={() => setShowGrid(!showGrid)}
          className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 ${
            showGrid ? 'bg-slate-200 border-slate-300 text-slate-800' : 'bg-white border-slate-200 text-slate-500'
          }`}
          title="Alternar Papel Milimetrado Técnico"
        >
          <Grid className="w-3.5 h-3.5" />
          <span className="hidden lg:inline text-[11px]">Grade</span>
        </button>

        {/* Undo and Clear */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length <= 1}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 transition-colors shadow-xs"
            title="Desfazer último traço"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="text-[11px] font-medium">Desfazer</span>
          </button>

          <button
            type="button"
            onClick={handleClearDrawingOnly}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors shadow-xs"
            title="Limpar apenas os desenhos mantendo a foto"
          >
            <span className="text-[11px] font-medium">Limpar Traços</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 transition-colors shadow-xs"
            title="Excluir tudo (imagem e desenho)"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* QUICK NR 33 ENGINEERING STAMPS */}
      <div className="flex items-center gap-1.5 flex-wrap pt-0.5">
        <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1">
          <Tag className="w-3 h-3 text-slate-500" />
          <span>Carimbos Rápidos:</span>
        </span>

        <button
          type="button"
          onClick={() => stampTechnicalTag('BV SUPERIOR ⬇', '#0f172a')}
          className="px-2 py-1 text-[11px] font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-md shadow-2xs transition-colors"
        >
          + BV Superior
        </button>

        <button
          type="button"
          onClick={() => stampTechnicalTag('BV INFERIOR ⬆', '#0f172a')}
          className="px-2 py-1 text-[11px] font-bold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-md shadow-2xs transition-colors"
        >
          + BV Inferior
        </button>

        <button
          type="button"
          onClick={() => stampTechnicalTag('LOTO: BLOQUEIO ELÉTRICO', '#dc2626')}
          className="px-2 py-1 text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md shadow-2xs transition-colors"
        >
          + LOTO Elétrico
        </button>

        <button
          type="button"
          onClick={() => stampTechnicalTag('RAQUETEAMENTO OBRIGATÓRIO', '#dc2626')}
          className="px-2 py-1 text-[11px] font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-md shadow-2xs transition-colors"
        >
          + Raqueteamento
        </button>

        <button
          type="button"
          onClick={() => stampTechnicalTag('VÁLVULA DE ENTRADA BLOQUEADA', '#ea580c')}
          className="px-2 py-1 text-[11px] font-bold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-md shadow-2xs transition-colors"
        >
          + Válvula Bloqueada
        </button>

        <button
          type="button"
          onClick={() => stampTechnicalTag('INSUFLAÇÃO / VENTILAÇÃO', '#2563eb')}
          className="px-2 py-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md shadow-2xs transition-colors"
        >
          + Ventilação
        </button>

        <button
          type="button"
          onClick={() => setShowTextPrompt(!showTextPrompt)}
          className="px-2 py-1 text-[11px] font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md shadow-2xs transition-colors flex items-center gap-1"
        >
          <Type className="w-3 h-3" />
          <span>+ Texto Personalizado</span>
        </button>
      </div>

      {/* Custom Text Prompt Input */}
      {showTextPrompt && (
        <div className="flex items-center gap-2 p-2 bg-slate-100 rounded-xl border border-slate-300 animate-in fade-in duration-100">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Digite o texto ou cota técnica (ex: Calandra interna Ø 3,2m)..."
            className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white text-slate-900"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && customText.trim()) {
                stampTechnicalTag(customText.trim(), color);
                setCustomText('');
                setShowTextPrompt(false);
              }
            }}
          />
          <button
            type="button"
            onClick={() => {
              if (customText.trim()) {
                stampTechnicalTag(customText.trim(), color);
                setCustomText('');
                setShowTextPrompt(false);
              }
            }}
            className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-bold"
          >
            Carimbar
          </button>
        </div>
      )}

      {/* MAIN DRAFTING CANVAS BOX */}
      <div className={`relative border-2 rounded-xl overflow-hidden shadow-inner touch-none select-none transition-all ${
        filterMode === 'blueprint' ? 'border-blue-900 bg-[#0f2942]' : 'border-slate-300 bg-white'
      } ${isFullscreen ? 'flex-1 min-h-[400px]' : 'h-[340px]'}`}>
        
        <canvas
          ref={canvasRef}
          className="w-full h-full cursor-crosshair block"
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
        />

        {/* Empty state guidance */}
        {!hasDrawnContent && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4 text-center bg-white/70 backdrop-blur-2xs">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-[#F58220] flex items-center justify-center mb-2 shadow-xs">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-xs font-bold text-slate-800">
              Passo Obrigatório: Abra a Câmera ou Anexe a Imagem
            </p>
            <p className="text-[11px] text-slate-500 max-w-sm mt-0.5">
              Fotografe o Espaço Confinado para gerar o croqui técnico esquemático com os pontos de acesso (BV) e LOTO.
            </p>
          </div>
        )}
      </div>

      {/* FOOTER HELPER */}
      <div className="flex items-center justify-between text-[11px] text-slate-500 px-1">
        <span>Toque e arraste na tela com o dedo ou mouse para traçar elementos técnicos sobre a imagem.</span>
        <span className="font-mono text-slate-400">Dimensões automáticas proporcionais</span>
      </div>

      {/* LIVE WEBCAM CAPTURE MODAL (For Desktop / Webcams) */}
      {isWebcamOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
          <div className="w-full max-w-lg bg-slate-900 text-white rounded-2xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col">
            <div className="flex items-center justify-between p-3.5 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#F58220]" />
                <span className="text-sm font-bold">Câmera de Campo - Foto do EC</span>
              </div>
              <button
                type="button"
                onClick={closeWebcam}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-full h-full object-cover"
              />
              {cameraError && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-4 text-center">
                  <AlertCircle className="w-8 h-8 text-amber-500 mb-2" />
                  <p className="text-xs text-slate-300 max-w-xs">{cameraError}</p>
                </div>
              )}
            </div>

            <div className="p-4 flex items-center justify-between bg-slate-950">
              <button
                type="button"
                onClick={closeWebcam}
                className="px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={captureWebcamPhoto}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#F58220] hover:bg-[#e06b12] text-white text-xs font-bold shadow-lg transition-transform active:scale-95"
              >
                <Camera className="w-4 h-4" />
                <span>Capturar Foto do EC</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
