import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import { FileUploader } from '../ui/FileUploader';
import { MdImage, MdDownload, MdRefresh } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';
import { RatingPrompt } from '../ui/RatingPrompt';

export const CompressImageTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [compressionRatio, setCompressionRatio] = useState<number>(50); // 0-100
  const { saveFile } = useFileManager();

  const handleFiles = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setCompressedFile(null);
    }
  };

  const compressImage = async () => {
    if (!file) return;
    setIsProcessing(true);
    
    // map 0-100 to 0.1-1.0
    const maxSizeMB = 1; // max 1MB for aggressive compression
    const quality = (100 - compressionRatio) / 100;
    const fallbackQuality = Math.max(0.1, quality);
    
    const options = {
      maxSizeMB: maxSizeMB,
      maxWidthOrHeight: 1920,
      useWebWorker: true,
      initialQuality: fallbackQuality,
    };

    try {
      const result = await imageCompression(file, options);
      setCompressedFile(result);

      saveFile({
        name: `compressed_${file.name}`,
        toolName: 'Compress Image Size',
        type: result.type,
        size: result.size
      }, result);
    } catch (error) {
      console.error(error);
      alert('Error compressing image.');
    } finally {
      setIsProcessing(false);
    }
  };


  if (compressedFile && file) {
    const originalSize = (file.size / 1024 / 1024).toFixed(2);
    const newSize = (compressedFile.size / 1024 / 1024).toFixed(2);
    const reduced = (100 - (compressedFile.size / file.size) * 100).toFixed(0);
    const url = URL.createObjectURL(compressedFile);

    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdImage className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-1">Image Compressed</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">Size reduced by {reduced}%</p>
          
          <div className="flex justify-center items-center gap-6 mb-6">
            <div className="text-center">
              <p className="text-[12px] text-gray-400 font-bold uppercase tracking-wide mb-1">Original</p>
              <p className="text-[18px] font-bold text-gray-900 dark:text-gray-100">{originalSize} MB</p>
            </div>
            <div className="text-gray-300">→</div>
            <div className="text-center">
              <p className="text-[12px] text-brand-pink font-bold uppercase tracking-wide mb-1">New Size</p>
              <p className="text-[18px] font-bold text-gray-900 dark:text-gray-100">{newSize} MB</p>
            </div>
          </div>

          <div className="flex gap-3 w-full mb-2">
            <a
              href={url}
              download={compressedFile.name}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download
            </a>
            <button 
              onClick={() => { setFile(null); setCompressedFile(null); }}
              className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-full font-bold text-center hover:bg-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdRefresh /> New
            </button>
          </div>
          <RatingPrompt />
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
              onClick={() => setFile(null)}
              className="text-gray-400 hover:text-gray-700 dark:text-gray-300 p-2"
            >
              Change
            </button>
          </div>
          
          <div className="mb-6">
            <div className="flex justify-between items-end mb-2">
              <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300">Compression Level</label>
              <span className="text-[14px] font-bold text-brand-pink">{compressionRatio}%</span>
            </div>
            <input 
              type="range" 
              min="10" 
              max="90" 
              value={compressionRatio} 
              onChange={(e) => setCompressionRatio(Number(e.target.value))}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-brand-pink"
            />
            <div className="flex justify-between mt-2 text-[12px] font-medium text-gray-400">
              <span>High Quality (Large file)</span>
              <span>Low Quality (Small file)</span>
            </div>
          </div>
          
          <button 
            onClick={compressImage}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'Compressing...' : 'Compress Image'}
          </button>
        </div>
      )}
    </div>
  );
};
