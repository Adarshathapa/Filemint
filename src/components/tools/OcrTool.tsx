import React, { useState } from 'react';
import Tesseract from 'tesseract.js';
import { FileUploader } from '../ui/FileUploader';
import { MdTranslate, MdDownload, MdRefresh, MdContentCopy } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const OcrTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing...');
  const [extractedText, setExtractedText] = useState<string>('');
  const { saveFile } = useFileManager();

  const handleFiles = (files: File[]) => {
    if (files.length > 0) {
      setFile(files[0]);
      setImageUrl(URL.createObjectURL(files[0]));
      setExtractedText('');
      setProgress(0);
    }
  };

  const runOCR = async () => {
    if (!file || !imageUrl) return;
    setIsProcessing(true);
    setProgress(0);
    setExtractedText('');

    try {
      const result = await Tesseract.recognize(
        imageUrl,
        'eng',
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              setProgress(Math.round(m.progress * 100));
              setStatusText(`Scanning... ${Math.round(m.progress * 100)}%`);
            } else {
              setStatusText(m.status);
            }
          }
        }
      );
      
      setExtractedText(result.data.text);
      setIsProcessing(false);

      const blob = new Blob([result.data.text], { type: 'text/plain' });
      saveFile({
        name: `ocr_${file.name.split('.')[0]}.txt`,
        toolName: 'Image to Text',
        type: `text/plain`,
        size: blob?.size || 0
      }, blob);
    } catch (e) {
      console.error(e);
      alert('Error extracting text.');
      setIsProcessing(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    alert('Copied to clipboard!');
  };

  const downloadText = () => {
    const blob = new Blob([extractedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `extracted_${file?.name.split('.')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (extractedText) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdTranslate className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2 text-center">Text Extracted!</h3>
          
          <div className="mb-6">
            <textarea 
              readOnly 
              value={extractedText} 
              className="w-full h-[200px] bg-gray-50 dark:bg-slate-900 border border-gray-200 rounded-[16px] p-4 text-[14px] text-gray-700 dark:text-gray-300 focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 mb-3">
            <button 
              onClick={copyToClipboard}
              className="bg-brand-pink/10 text-brand-pink py-3 rounded-xl font-bold hover:bg-brand-pink/20 transition-colors flex justify-center items-center gap-2"
            >
              <MdContentCopy /> Copy
            </button>
            <button 
              onClick={downloadText}
              className="bg-brand-pink text-white py-3 rounded-xl font-bold hover:opacity-90 transition-opacity flex justify-center items-center gap-2 shadow-md hover:shadow-lg"
            >
              <MdDownload /> Save TXT
            </button>
          </div>
          <button 
            onClick={() => { setFile(null); setImageUrl(null); setExtractedText(''); }}
            className="w-full bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl font-bold hover:bg-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2"
          >
            <MdRefresh /> Scan New Image
          </button>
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
          label="Select Image for OCR"
        />
      ) : (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
          <div className="w-full rounded-[16px] overflow-hidden border border-gray-100 mb-6 bg-gray-50 dark:bg-slate-900 flex items-center justify-center max-h-[250px]">
            {imageUrl && <img src={imageUrl} alt="Document preview" className="w-full h-auto object-contain max-h-[250px]" />}
          </div>
          
          {isProcessing ? (
            <div className="mb-4">
              <div className="flex justify-between text-[13px] font-bold text-gray-700 dark:text-gray-300 mb-2">
                <span className="capitalize">{statusText}</span>
                <span className="text-brand-pink">{progress}%</span>
              </div>
              <div className="w-full h-2 bg-gray-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-brand-pink to-brand-orange transition-all duration-300"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          ) : (
            <button 
              onClick={runOCR}
              className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
            >
              <MdTranslate className="w-5 h-5" /> Extract Text
            </button>
          )}
        </div>
      )}
    </div>
  );
};
