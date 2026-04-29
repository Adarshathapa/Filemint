import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { FileUploader } from '../ui/FileUploader';
import { MdInsertDriveFile, MdDelete, MdArrowDownward, MdArrowUpward } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';
import { RatingPrompt } from '../ui/RatingPrompt';

export const MergePdfTool: React.FC = () => {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const { saveFile } = useFileManager();

  const handleFiles = (selectedFiles: File[]) => {
    setFiles(prev => [...prev, ...selectedFiles]);
    setOutputUrl(null);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
    setOutputUrl(null);
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index - 1];
    newFiles[index - 1] = temp;
    setFiles(newFiles);
    setOutputUrl(null);
  };

  const moveDown = (index: number) => {
    if (index === files.length - 1) return;
    const newFiles = [...files];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index + 1];
    newFiles[index + 1] = temp;
    setFiles(newFiles);
    setOutputUrl(null);
  };

  const mergePDFs = async () => {
    if (files.length < 2) return;
    setIsProcessing(true);
    try {
      const mergedPdf = await PDFDocument.create();
      for (const file of files) {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
      const pdfBytes = await mergedPdf.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);
      
      saveFile({
        name: `FileMint_MergePDF_${Date.now()}.pdf`,
        toolName: 'Merge PDF',
        type: `application/pdf`,
        size: blob?.size || 0
      }, blob);
    } catch (e) {
      console.error(e);
      alert('Error merging PDFs.');
    } finally {
      setIsProcessing(false);
    }
  };


  if (outputUrl) {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-white dark:bg-slate-800 rounded-[24px] shadow-sm max-w-md mx-auto">
        <div className="w-[64px] h-[64px] rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
          <MdInsertDriveFile className="w-[32px] h-[32px]" />
        </div>
        <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">Merge Complete!</h3>
        <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 text-center">Your PDFs have been successfully merged into a single document.</p>
        <div className="flex gap-3 w-full mb-2">
          <a
            href={outputUrl}
            download={`FileMint_MergePDF_${Date.now()}.pdf`}
            className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all"
          >
            Download PDF
          </a>
          <button 
            onClick={() => { setFiles([]); setOutputUrl(null); }}
            className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-full font-bold text-center hover:bg-gray-200 active:scale-95 transition-all"
          >
            Start New
          </button>
        </div>
        <div className="w-full mt-4">
          {RatingPrompt && <RatingPrompt />}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto">
      <FileUploader 
        accept="application/pdf" 
        multiple={true} 
        onFilesSelected={handleFiles} 
        label="Add PDF Files"
      />
      
      {files.length > 0 && (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-4 shadow-sm border border-white dark:border-slate-700">
          <h4 className="text-[15px] font-bold text-gray-800 mb-3 px-1">Selected Files ({files.length})</h4>
          <div className="flex flex-col gap-2 mb-4">
            {files.map((file, i) => (
              <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-slate-900 p-3 rounded-[16px] border border-gray-100">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-[36px] h-[36px] bg-red-100 text-red-500 rounded-full flex items-center justify-center flex-shrink-0">
                    <MdInsertDriveFile className="w-[20px] h-[20px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14px] font-bold text-gray-900 dark:text-gray-100 truncate">{file.name}</p>
                    <p className="text-[12px] text-gray-500 dark:text-gray-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <div className="flex flex-col">
                    <button onClick={() => moveUp(i)} disabled={i === 0} className="p-1 text-gray-400 hover:text-gray-700 dark:text-gray-300 disabled:opacity-30">
                      <MdArrowUpward />
                    </button>
                    <button onClick={() => moveDown(i)} disabled={i === files.length - 1} className="p-1 text-gray-400 hover:text-gray-700 dark:text-gray-300 disabled:opacity-30">
                      <MdArrowDownward />
                    </button>
                  </div>
                  <button onClick={() => removeFile(i)} className="p-2 text-red-400 hover:text-red-600 bg-red-50 hover:bg-red-100 rounded-full ml-1">
                    <MdDelete />
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <button 
            onClick={mergePDFs}
            disabled={files.length < 2 || isProcessing}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'Merging...' : 'Merge PDFs'}
          </button>
        </div>
      )}
    </div>
  );
};
