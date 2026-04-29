import React, { useState } from 'react';
import { PDFDocument, degrees } from 'pdf-lib';
import { FileUploader } from '../ui/FileUploader';
import { MdInsertDriveFile, MdRotateRight, MdDownload, MdRefresh } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const RotatePdfTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [rotation, setRotation] = useState<number>(90);
  const { saveFile } = useFileManager();

  const handleFiles = async (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setOutputUrl(null);
    }
  };

  const rotatePDF = async () => {
    if (!file) return;
    setIsProcessing(true);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPages();
      
      pages.forEach(page => {
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees(currentRotation + rotation));
      });
      
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);

      saveFile({
        name: `rotated_${file.name}`,
        toolName: 'Rotate PDF',
        type: `application/pdf`,
        size: blob?.size || 0
      }, blob);
    } catch (e) {
      console.error(e);
      alert('Error rotating PDF.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (outputUrl) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdRotateRight className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">PDF Rotated!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">All pages have been rotated.</p>
          
          <div className="flex gap-3 w-full">
            <a
              href={outputUrl}
              download={`rotated_${file?.name}`}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download
            </a>
            <button 
              onClick={() => { setFile(null); setOutputUrl(null); }}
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
          accept="application/pdf" 
          multiple={false} 
          onFilesSelected={handleFiles} 
          label="Select PDF File"
        />
      ) : (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-[48px] h-[48px] bg-red-100 text-red-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <MdInsertDriveFile className="w-[24px] h-[24px]" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-bold text-gray-900 dark:text-gray-100 truncate">{file.name}</p>
              <p className="text-[13px] text-gray-500 dark:text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
            </div>
            <button 
              onClick={() => { setFile(null); }}
              className="text-gray-400 hover:text-gray-700 dark:text-gray-300 p-2"
            >
              Change
            </button>
          </div>
          
          <div className="mb-6">
            <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 mb-2 block">Rotation Angle</label>
            <div className="grid grid-cols-3 gap-2">
              <button 
                onClick={() => setRotation(90)} 
                className={`py-2 rounded-[12px] font-medium transition-all text-[14px] ${rotation === 90 ? 'bg-brand-pink text-white shadow-md' : 'bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 border border-gray-200'}`}
              >
                90° Right
              </button>
              <button 
                onClick={() => setRotation(-90)} 
                className={`py-2 rounded-[12px] font-medium transition-all text-[14px] ${rotation === -90 ? 'bg-brand-pink text-white shadow-md' : 'bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 border border-gray-200'}`}
              >
                90° Left
              </button>
              <button 
                onClick={() => setRotation(180)} 
                className={`py-2 rounded-[12px] font-medium transition-all text-[14px] ${rotation === 180 ? 'bg-brand-pink text-white shadow-md' : 'bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 border border-gray-200'}`}
              >
                180° Flip
              </button>
            </div>
          </div>
          
          <button 
            onClick={rotatePDF}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'Rotating...' : 'Rotate PDF'}
          </button>
        </div>
      )}
    </div>
  );
};
