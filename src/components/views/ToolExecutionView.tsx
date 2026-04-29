import React from 'react';
import { ToolItem } from '../../types';
import { MdArrowBack } from 'react-icons/md';
import { Icon } from '../ui/Icon';
import { MergePdfTool } from '../tools/MergePdfTool';
import { CompressImageTool } from '../tools/CompressImageTool';
import { SplitPdfTool } from '../tools/SplitPdfTool';
import { TextPdfTool } from '../tools/TextPdfTool';
import { ResizeImageTool } from '../tools/ResizeImageTool';
import { RotatePdfTool } from '../tools/RotatePdfTool';
import { CompressPdfTool } from '../tools/CompressPdfTool';
import { BgRemoverTool } from '../tools/BgRemoverTool';
import { CropRotateTool } from '../tools/CropRotateTool';
import { OcrTool } from '../tools/OcrTool';
import { DocumentScannerTool } from '../tools/DocumentScannerTool';
import { MockApiTool } from '../tools/MockApiTool';
import { SignatureGenTool } from '../tools/SignatureGenTool';
import { RelatedTools } from '../ui/RelatedTools';

const TOOL_COMPONENTS: Record<string, React.FC> = {
  'merge-pdf': MergePdfTool,
  'split-pdf': SplitPdfTool,
  'compress-img': CompressImageTool,
  'resize-img': ResizeImageTool,
  'text-pdf': TextPdfTool,
  'rotate-pages': RotatePdfTool,
  'compress-pdf': CompressPdfTool,
  'bg-remover': BgRemoverTool,
  'crop-rotate': CropRotateTool,
  'pdf-text': OcrTool,
  'scanner': DocumentScannerTool,
  'pdf-doc': () => <MockApiTool title="PDF for DOC Conversion" accept="application/pdf" outputExtension="doc" toolName="PDF → DOC" />,
  'doc-pdf': () => <MockApiTool title="DOC for PDF Conversion" accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" outputExtension="pdf" toolName="DOC → PDF" />,
  'signature-gen': SignatureGenTool,
};

export const ToolExecutionView: React.FC<{ tool: ToolItem; onBack: () => void; onToolSelect?: (tool: ToolItem) => void }> = ({ tool, onBack, onToolSelect }) => {
  const ToolComponent = TOOL_COMPONENTS[tool.id];

  return (
    <div className="flex flex-col h-full w-full bg-bg-light animate-in fade-in slide-in-from-right-4 duration-300">
      
      {/* Header */}
      <div className="flex items-center px-4 py-4 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border-b border-gray-100 z-10 sticky top-0">
        <button 
          onClick={onBack}
          className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-50 dark:bg-slate-900 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:bg-slate-800 active:scale-95 transition-all mr-3"
        >
          <MdArrowBack className="w-6 h-6" />
        </button>
        
        <div className="flex items-center gap-3">
          <div className="w-[36px] h-[36px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] flex items-center justify-center text-white shadow-sm">
            <Icon name={tool.iconName} size={18} />
          </div>
          <div>
            <h1 className="text-[17px] font-bold text-gray-900 dark:text-gray-100 leading-tight">{tool.name}</h1>
            <p className="text-[12px] text-gray-500 dark:text-gray-400 font-medium">{tool.description}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 content-area pb-24">
        {tool.status === 'soon' ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center pb-20">
            <div className="w-[80px] h-[80px] rounded-[24px] bg-[#FF2D8D]/10 flex items-center justify-center text-[#FF2D8D] mb-2">
              <Icon name={tool.iconName} size={40} />
            </div>
            <h2 className="text-[22px] font-bold text-gray-900 dark:text-gray-100">{tool.name}</h2>
            <p className="text-[15px] text-gray-500 dark:text-gray-400 max-w-[260px]">
              We are working hard to bring this feature to you soon!
            </p>
            <div className="mt-4 bg-[#FF2D8D]/10 text-[#FF2D8D] text-[12px] px-4 py-1.5 rounded-full font-bold uppercase tracking-wider">
              Coming Soon
            </div>
          </div>
        ) : ToolComponent ? (
          <>
            <ToolComponent />
            {onToolSelect && <RelatedTools currentToolId={tool.id} onToolSelect={onToolSelect} />}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center pb-20 text-gray-500 dark:text-gray-400">
            Component not implemented yet.
          </div>
        )}
      </div>

    </div>
  );
};




