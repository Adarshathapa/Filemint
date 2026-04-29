import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { FileUploader } from '../ui/FileUploader';
import { MdInsertDriveFile, MdContentCut, MdDownload, MdRefresh } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const SplitPdfTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [pageRange, setPageRange] = useState<string>('');
  const [totalPages, setTotalPages] = useState<number>(0);
  const { saveFile } = useFileManager();

  const handleFiles = async (files: File[]) => {
    if (files.length > 0) {
      const selectedFile = files[0];
      setFile(selectedFile);
      setOutputUrl(null);
      // Get total pages
      try {
        const arrayBuffer = await selectedFile.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        setTotalPages(pdf.getPageCount());
      } catch (e) {
        console.error(e);
      }
    }
  };

  const splitPDF = async () => {
    if (!file || !pageRange) return;
    setIsProcessing(true);
    
    try {
      // Parse page range e.g. "1-3" or "1,3,4"
      const indicesToKeep = new Set<number>();
      const parts = pageRange.split(',');
      for (const part of parts) {
        if (part.includes('-')) {
          const [startStr, endStr] = part.split('-');
          const start = parseInt(startStr.trim());
          const end = parseInt(endStr.trim());
          if (!isNaN(start) && !isNaN(end) && start > 0 && end >= start) {
            for (let i = start; i <= end; i++) {
              indicesToKeep.add(i - 1); // 0-indexed
            }
          }
        } else {
          const page = parseInt(part.trim());
          if (!isNaN(page) && page > 0) {
            indicesToKeep.add(page - 1);
          }
        }
      }

      const indicesArray = Array.from(indicesToKeep).filter(i => i >= 0 && i < totalPages).sort((a,b) => a - b);
      
      if (indicesArray.length === 0) {
        alert('Invalid page range. Please use format like 1-3 or 2,4,5');
        setIsProcessing(false);
        return;
      }

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const newPdf = await PDFDocument.create();
      const copiedPages = await newPdf.copyPages(pdf, indicesArray);
      copiedPages.forEach((page) => newPdf.addPage(page));
      
      const pdfBytes = await newPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);

      saveFile({
        name: `FileMint_SplitPDF_${Date.now()}.pdf`,
        toolName: 'Split PDF',
        type: `application/pdf`,
        size: blob?.size || 0
      }, blob);
    } catch (e) {
      console.error(e);
      alert('Error splitting PDF.');
    } finally {
      setIsProcessing(false);
    }
  };


  if (outputUrl) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdContentCut className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">Split Complete!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">Your extracted pages are ready.</p>
          
          <div className="flex gap-3 w-full">
            <a
              href={outputUrl}
              download={`FileMint_SplitPDF_${Date.now()}.pdf`}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download
            </a>
            <button 
              onClick={() => { setFile(null); setOutputUrl(null); setPageRange(''); }}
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
              <p className="text-[13px] text-gray-500 dark:text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB • {totalPages} Pages</p>
            </div>
            <button 
              onClick={() => { setFile(null); setPageRange(''); }}
              className="text-gray-400 hover:text-gray-700 dark:text-gray-300 p-2"
            >
              Change
            </button>
          </div>
          
          <div className="mb-6">
            <label className="text-[14px] font-bold text-gray-700 dark:text-gray-300 mb-2 block">Pages to Extract</label>
            <input 
              type="text" 
              placeholder="e.g. 1-3, 5, 8" 
              value={pageRange}
              onChange={(e) => setPageRange(e.target.value)}
              className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 text-gray-900 dark:text-gray-100 rounded-[14px] py-3 px-4 focus:outline-none focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink transition-all text-[15px]"
            />
            <p className="text-[12px] text-gray-500 dark:text-gray-400 mt-2">Enter page numbers and/or ranges separated by commas.</p>
          </div>
          
          <button 
            onClick={splitPDF}
            disabled={!pageRange || isProcessing}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'Splitting...' : 'Extract Pages'}
          </button>
        </div>
      )}
    </div>
  );
};
