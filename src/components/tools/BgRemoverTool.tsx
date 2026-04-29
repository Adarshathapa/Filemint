import React, { useState } from 'react';
import { FileUploader } from '../ui/FileUploader';
import { MdImage, MdAutoFixHigh, MdDownload, MdRefresh, MdColorLens } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';
import { removeBackground as removeBackgroundImgly } from "@imgly/background-removal";

export const BgRemoverTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressMsg, setProgressMsg] = useState('Removing background and polishing edges...');
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [bgColor, setBgColor] = useState<string>('transparent');
  const { saveFile } = useFileManager();
  const [errorMsg, setErrorMsg] = useState('');

  const handleFiles = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setImageUrl(URL.createObjectURL(files[0]));
      setOutputUrl(null);
      setBgColor('transparent');
      setErrorMsg('');
    }
  };

  const removeBackground = async () => {
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg('');
    setProgressMsg('Loading AI Model... First time takes a few seconds.');
    
    try {
      const blob = await removeBackgroundImgly(file, {
        model: 'small', // Use a smaller, faster model for mobile
        output: {
          format: 'image/png',
          quality: 0.8 // slight optimization for speed
        },
        progress: (key, current, total) => {
          if (key.includes('fetch')) {
             setProgressMsg(`Downloading AI model: ${Math.round((current / total) * 100)}%`);
          } else {
             setProgressMsg('Processing image...');
          }
        }
      });
      
      const outputDataUrl = URL.createObjectURL(blob);
      setOutputUrl(outputDataUrl);
      
      saveFile({
        name: `FileMint_BGRemove_${Date.now()}.png`,
        toolName: 'Background Remover',
        type: `image/png`,
        size: blob.size
      }, blob);
    } catch (err: any) {
      console.error('BG removal error:', err);
      setErrorMsg(err.message || 'Failed to process image locally.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImageWithBg = async () => {
    if (!outputUrl) return;
    setIsProcessing(true);
    
    try {
      if (bgColor === 'transparent') {
        const response = await fetch(outputUrl);
        const outputBlob = await response.blob();
        saveFile({
          name: `FileMint_BGRemove_${Date.now()}.png`,
          toolName: 'Background Remover',
          type: `image/png`,
          size: outputBlob.size
        }, outputBlob);
        
        const a = document.createElement('a');
        a.href = outputUrl;
        a.download = `FileMint_BGRemove_${Date.now()}.png`;
        a.click();
        return;
      }

      // Merge foreground with background
      const img = new Image();
      img.src = outputUrl;
      await new Promise(r => { img.onload = r; });

      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      canvas.toBlob(blob => {
        if (!blob) return;
        saveFile({
          name: `FileMint_BGRemove_${Date.now()}.png`,
          toolName: 'Background Remover',
          type: `image/png`,
          size: blob.size
        }, blob);
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `FileMint_BGRemove_${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }, 'image/png');
    } catch (err) {
      console.error('Download error:', err);
    } finally {
      setIsProcessing(false);
    }
  };

  if (outputUrl) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center animate-in fade-in duration-300">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdAutoFixHigh className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">Background Removed!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">Customise the background or download as transparent.</p>
          
          <div 
            className="mb-5 rounded-[16px] overflow-hidden border border-gray-100 dark:border-slate-600 relative flex items-center justify-center transition-colors" 
            style={
              bgColor === 'transparent' ? 
              { 
                backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)', 
                backgroundSize: '20px 20px', 
                backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
                backgroundColor: '#f0f0f0' 
              } : {
                backgroundColor: bgColor
              }
            }
          >
            <img src={outputUrl} alt="Result" className="w-full h-auto object-contain max-h-[250px] relative z-10 p-2" />
          </div>

          <div className="mb-6 flex flex-col gap-2">
            <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 text-left flex items-center gap-1.5 focus-within:text-brand-pink transition-colors">
              <MdColorLens className="w-[18px] h-[18px]" /> Background Color
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button 
                onClick={() => setBgColor('transparent')}
                className={`w-11 h-11 rounded-full border-2 transition-all ${bgColor === 'transparent' ? 'border-brand-pink scale-110 shadow-md ring-2 ring-brand-pink/20' : 'border-gray-200 dark:border-slate-600 hover:scale-105'}`}
                style={{ backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)', backgroundSize: '10px 10px' }}
                title="Transparent (Default)"
              />
              <button 
                onClick={() => setBgColor('#ffffff')}
                className={`w-11 h-11 rounded-full border-2 transition-all ${bgColor === '#ffffff' ? 'border-brand-pink scale-110 shadow-md ring-2 ring-brand-pink/20' : 'border-gray-200 dark:border-slate-600 hover:scale-105'}`}
                style={{ backgroundColor: '#ffffff' }}
                title="White"
              />
              <button 
                onClick={() => setBgColor('#E0F2FE')}
                className={`w-11 h-11 rounded-full border-2 transition-all ${bgColor === '#E0F2FE' ? 'border-brand-pink scale-110 shadow-md ring-2 ring-brand-pink/20' : 'border-transparent hover:scale-105'}`}
                style={{ backgroundColor: '#E0F2FE' }}
                title="Light Blue"
              />
              <button 
                onClick={() => setBgColor('#FEF08A')}
                className={`w-11 h-11 rounded-full border-2 transition-all ${bgColor === '#FEF08A' ? 'border-brand-pink scale-110 shadow-md ring-2 ring-brand-pink/20' : 'border-transparent hover:scale-105'}`}
                style={{ backgroundColor: '#FEF08A' }}
                title="Soft Yellow"
              />
              <div className={`relative w-11 h-11 rounded-full border-2 overflow-hidden transition-all ${!['transparent', '#ffffff', '#E0F2FE', '#FEF08A'].includes(bgColor) ? 'border-brand-pink scale-110 shadow-md ring-2 ring-brand-pink/20' : 'border-gray-200 dark:border-slate-600 hover:scale-105'}`}>
                <div className="absolute inset-0 right-0 pointer-events-none rounded-full" style={{ background: 'conic-gradient(red, yellow, lime, aqua, blue, magenta, red)' }}></div>
                <input 
                  type="color" 
                  value={['transparent', '#ffffff', '#E0F2FE', '#FEF08A'].includes(bgColor) ? '#FF8A3D' : bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="absolute inset-[-10px] w-16 h-16 cursor-pointer opacity-0"
                  title="Custom Color"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-3 w-full">
            <button
              onClick={downloadImageWithBg}
              disabled={isProcessing}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              {isProcessing ? 'Processing...' : <><MdDownload /> Download</>}
            </button>
            <button 
              onClick={() => { setFile(null); setImageUrl(null); setOutputUrl(null); setBgColor('transparent'); }}
              disabled={isProcessing}
              className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-full font-bold text-center hover:bg-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdRefresh /> New
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto animate-in fade-in duration-300">
      {!file ? (
        <FileUploader 
          accept="image/*" 
          multiple={false} 
          onFilesSelected={handleFiles} 
          label="Select Image"
        />
      ) : (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-[48px] h-[48px] bg-blue-100 text-blue-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <MdImage className="w-[24px] h-[24px]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-gray-900 dark:text-gray-100 truncate">{file.name}</p>
              <p className="text-[13px] text-gray-500 dark:text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button 
              onClick={() => { setFile(null); setImageUrl(null); setBgColor('transparent'); }}
              className="text-brand-pink font-bold text-[14px] hover:text-[#e0257a] p-2"
            >
              Change
            </button>
          </div>
          
          <div className="w-full rounded-[16px] overflow-hidden border border-gray-100 dark:border-slate-700 mb-6 bg-gray-50 dark:bg-slate-900 flex items-center justify-center min-h-[150px]">
            {imageUrl && <img src={imageUrl} alt="Preview" className="w-full h-auto object-contain max-h-[200px]" />}
          </div>
          
          {errorMsg && (
            <div className="mb-4 bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400 px-4 py-3 rounded-[12px] text-[13px] font-medium text-center shadow-sm">
              {errorMsg}
            </div>
          )}

          <button 
            onClick={removeBackground}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'AI Processing...' : 'Remove Background'}
          </button>
          
          {isProcessing && (
            <p className="text-center text-[12px] text-gray-500 dark:text-gray-400 mt-4 animate-pulse font-medium">{progressMsg}</p>
          )}
        </div>
      )}
    </div>
  );
};
