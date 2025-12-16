import React, { useRef, useEffect, useState } from 'react';
import { MemeText } from '../types';
import { Download, Type as TypeIcon, Trash2 } from 'lucide-react';

interface MemeCanvasProps {
  imageSrc: string | null;
  texts: MemeText[];
  setTexts: React.Dispatch<React.SetStateAction<MemeText[]>>;
  onDownload: () => void;
}

export const MemeCanvas: React.FC<MemeCanvasProps> = ({ imageSrc, texts, setTexts, onDownload }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  // Draw canvas whenever image or texts change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !imageSrc) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.src = imageSrc;
    img.onload = () => {
      // Resize logic to fit container max width while maintaining aspect ratio
      const maxWidth = containerRef.current?.clientWidth || 500;
      const scale = maxWidth / img.naturalWidth;
      const width = maxWidth;
      const height = img.naturalHeight * scale;

      canvas.width = width;
      canvas.height = height;

      // Draw Image
      ctx.drawImage(img, 0, 0, width, height);

      // Draw Texts
      texts.forEach(text => {
        ctx.font = `bold ${text.fontSize}px Impact`;
        ctx.fillStyle = text.color;
        ctx.strokeStyle = 'black';
        ctx.lineWidth = text.fontSize / 8;
        ctx.textAlign = 'center';
        
        // Handle multiline logic if needed, simple for now
        ctx.strokeText(text.content, text.x, text.y);
        ctx.fillText(text.content, text.x, text.y);
        
        // Draw selection box if selected
        if (text.id === selectedId) {
            ctx.strokeStyle = '#3b82f6'; // blue-500
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            const metrics = ctx.measureText(text.content);
            const textHeight = text.fontSize; 
            ctx.strokeRect(
                text.x - metrics.width / 2 - 10, 
                text.y - textHeight + 5, 
                metrics.width + 20, 
                textHeight + 10
            );
            ctx.setLineDash([]);
        }
      });
    };
  }, [imageSrc, texts, selectedId]);

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Check if clicked on a text (simple hit detection)
    // Reverse loop to select top-most text
    let clickedId: string | null = null;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    for (let i = texts.length - 1; i >= 0; i--) {
        const text = texts[i];
        ctx.font = `bold ${text.fontSize}px Impact`;
        const metrics = ctx.measureText(text.content);
        const textHeight = text.fontSize;
        const halfWidth = metrics.width / 2;
        
        // Bounding box approximation
        if (
            x >= text.x - halfWidth - 10 &&
            x <= text.x + halfWidth + 10 &&
            y >= text.y - textHeight && 
            y <= text.y + 10
        ) {
            clickedId = text.id;
            break;
        }
    }

    if (clickedId) {
        setSelectedId(clickedId);
        setIsDragging(true);
        setDragStart({ x, y });
    } else {
        setSelectedId(null);
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDragging || !selectedId) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const dx = x - dragStart.x;
    const dy = y - dragStart.y;

    setTexts(prev => prev.map(t => {
        if (t.id === selectedId) {
            return { ...t, x: t.x + dx, y: t.y + dy };
        }
        return t;
    }));

    setDragStart({ x, y });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleDeleteSelected = () => {
      if (selectedId) {
          setTexts(prev => prev.filter(t => t.id !== selectedId));
          setSelectedId(null);
      }
  };

  const handleDownload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      // Temporarily remove selection box for download
      const tempSelected = selectedId;
      setSelectedId(null);
      
      setTimeout(() => {
        const link = document.createElement('a');
        link.download = `meme-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        setSelectedId(tempSelected);
      }, 0);
  };

  if (!imageSrc) {
    return (
      <div className="w-full aspect-video bg-slate-800 rounded-xl flex items-center justify-center border-2 border-dashed border-slate-600">
        <div className="text-slate-400 text-center">
          <p className="mb-2">Select a template or upload an image</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full" ref={containerRef}>
      <div className="relative shadow-2xl rounded-lg overflow-hidden bg-slate-900 border border-slate-700">
        <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className="cursor-crosshair max-w-full h-auto"
        />
        {selectedId && (
             <button 
                onClick={handleDeleteSelected}
                className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors"
                title="Delete Text"
             >
                 <Trash2 size={16} />
             </button>
        )}
      </div>

      <div className="flex gap-4 mt-4 w-full justify-between items-center">
         <div className="text-sm text-slate-400">
            {texts.length > 0 ? "Drag text to position. Click to select." : "Add text to start creating."}
         </div>
         <button
            onClick={handleDownload}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-full transition-all shadow-lg hover:shadow-green-500/20"
         >
            <Download size={18} />
            Download Meme
         </button>
      </div>
    </div>
  );
};
