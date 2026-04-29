import React, { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { MdTextFormat, MdDownload, MdRefresh } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const TextPdfTool: React.FC = () => {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const { saveFile } = useFileManager();

  const generatePDF = async () => {
    if (!text.trim()) return;
    setIsProcessing(true);
    
    try {
      const pdfDoc = await PDFDocument.create();
      let page = pdfDoc.addPage();
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      
      const { width, height } = page.getSize();
      const fontSize = 12;
      const margin = 50;
      let y = height - margin;
      
      const textLines = text.split('\n');
      
      for (const line of textLines) {
        // Very basic simple text wrapping could go here, but for simplicity we rely on manual newlines or truncation
        // In a real app we'd compute layout text widths
        const words = line.split(' ');
        let currentLine = '';
        
        for (const word of words) {
          const testLine = currentLine ? `${currentLine} ${word}` : word;
          const textWidth = font.widthOfTextAtSize(testLine, fontSize);
          
          if (textWidth > width - margin * 2 && currentLine !== '') {
            page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
            y -= fontSize + 6;
            currentLine = word;
            
            if (y < margin) {
              page = pdfDoc.addPage();
              y = height - margin;
            }
          } else {
            currentLine = testLine;
          }
        }
        
        page.drawText(currentLine, { x: margin, y, size: fontSize, font, color: rgb(0, 0, 0) });
        y -= fontSize + 6;
        
        if (y < margin) {
          page = pdfDoc.addPage();
          y = height - margin;
        }
      }

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);

      saveFile({
        name: `text_to_pdf.pdf`,
        toolName: 'Text to PDF',
        type: `application/pdf`,
        size: blob?.size || 0
      }, blob);
    } catch (e) {
      console.error(e);
      alert('Error creating PDF.');
    } finally {
      setIsProcessing(false);
    }
  };


  if (outputUrl) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdTextFormat className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">PDF Generated!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">Your text has been converted to PDF.</p>
          
          <div className="flex gap-3 w-full">
            <a
              href={outputUrl}
              download="document.pdf"
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download
            </a>
            <button 
              onClick={() => { setText(''); setOutputUrl(null); }}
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
      <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
        <div className="mb-4">
          <label className="text-[15px] font-bold text-gray-900 dark:text-gray-100 mb-2 block">Enter Text</label>
          <textarea 
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste your text here..."
            className="w-full h-[250px] bg-gray-50 dark:bg-slate-900 border border-gray-200 rounded-[16px] p-4 text-[15px] text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink transition-all resize-none"
          ></textarea>
        </div>
        
        <button 
          onClick={generatePDF}
          disabled={!text.trim() || isProcessing}
          className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
        >
          {isProcessing ? 'Generating...' : 'Convert to PDF'}
        </button>
      </div>
    </div>
  );
};
