import React, { useState, useRef } from 'react';
import { FileUploader } from '../ui/FileUploader';
import { MdImage, MdDownload, MdRefresh } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const ResizeImageTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  
  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [maintainRatio, setMaintainRatio] = useState(true);
  const [originalRatio, setOriginalRatio] = useState<number>(1);
  const [outputName, setOutputName] = useState<string>('resized_image.png');
  const { saveFile } = useFileManager();

  const handleFiles = (files: File[]) => {
    if (files.length > 0) {
      const selected = files[0];
      setFile(selected);
      setOutputName(`resized_${selected.name}`);
      const url = URL.createObjectURL(selected);
      setImageUrl(url);

      const img = new Image();
      img.onload = () => {
        setWidth(img.width);
        setHeight(img.height);
        setOriginalRatio(img.width / img.height);
      };
      img.src = url;
    }
  };

  const handleWidthChange = (val: number) => {
    setWidth(val);
    if (maintainRatio) {
      setHeight(Math.round(val / originalRatio));
    }
  };

  const handleHeightChange = (val: number) => {
    setHeight(val);
    if (maintainRatio) {
      setWidth(Math.round(val * originalRatio));
    }
  };

  const resizeImage = async () => {
    if (!imageUrl) return;
    setIsProcessing(true);

    try {
      const img = new Image();
      img.crossOrigin = 'Anonymous';
      
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = imageUrl;
      });

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Could not get canvas context');

      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob((blob) => {
        if (!blob) return;
        const dataUrl = canvas.toDataURL(file?.type || 'image/png', 0.9);
        setOutputUrl(dataUrl);

        saveFile({
          name: `FileMint_Resize_${Date.now()}.jpg`,
          toolName: 'Resize Image',
          type: `image/jpeg`,
          size: blob.size
        }, blob);
      }, file?.type || 'image/jpeg', 0.9);

    } catch (e) {
      console.error(e);
      alert('Error resizing image.');
    } finally {
      setIsProcessing(false);
    }
  };


  if (outputUrl) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdImage className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">Image Resized!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">New dimensions: {width} x {height}px</p>
          
          <div className="flex gap-3 w-full">
            <a
              href={outputUrl}
              download={`FileMint_Resize_${Date.now()}.jpg`}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download
            </a>
            <button 
              onClick={() => { setFile(null); setImageUrl(null); setOutputUrl(null); }}
              className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-full font-bold text-center hover:bg-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdRefresh /> Start New
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto">
      {!file ? (
        <FileUploader 
          accept="image/*" 
          multiple={false} 
          onFilesSelected={handleFiles} 
          label="Select Image"
        />
      ) : (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-[48px] h-[48px] bg-blue-100 text-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <MdImage className="w-[24px] h-[24px]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-gray-900 dark:text-gray-100 truncate">{file.name}</p>
              <p className="text-[13px] text-gray-500 dark:text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button 
              onClick={() => { setFile(null); setImageUrl(null); }}
              className="text-gray-400 hover:text-gray-700 dark:text-gray-300 p-2"
            >
              Change
            </button>
          </div>
          
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <label className="text-[12px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1 block">Width (px)</label>
              <input 
                type="number" 
                value={width}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 text-gray-900 dark:text-gray-100 rounded-[14px] py-3 px-4 focus:outline-none focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink transition-all text-[15px]"
              />
            </div>
            <div className="flex flex-col justify-center translate-y-3">
              <span className="text-gray-400">×</span>
            </div>
            <div className="flex-1">
              <label className="text-[12px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1 block">Height (px)</label>
              <input 
                type="number" 
                value={height}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 text-gray-900 dark:text-gray-100 rounded-[14px] py-3 px-4 focus:outline-none focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink transition-all text-[15px]"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 mb-6 cursor-pointer">
            <div className="relative flex items-center justify-center">
              <input 
                type="checkbox" 
                checked={maintainRatio}
                onChange={(e) => setMaintainRatio(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-5 h-5 bg-gray-100 dark:bg-slate-800 border-2 border-gray-300 rounded peer-checked:bg-brand-pink peer-checked:border-brand-pink transition-colors"></div>
              <svg className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100 transition-opacity" viewBox="0 0 14 10" fill="none">
                <path d="M1 5L4.5 8.5L13 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="text-[14px] text-gray-700 dark:text-gray-300 font-medium select-none">Maintain aspect ratio</span>
          </label>
          
          <button 
            onClick={resizeImage}
            disabled={isProcessing || width <= 0 || height <= 0}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'Resizing...' : 'Resize Image'}
          </button>
        </div>
      )}
    </div>
  );
};
