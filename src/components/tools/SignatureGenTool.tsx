import React, { useState, useRef } from 'react';
import SignatureCanvas from 'react-signature-canvas';
import { MdDraw, MdTextFields, MdUndo, MdClear, MdColorLens, MdCheck } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

type TabMode = 'draw' | 'type';

function trimCanvas(c: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = c.getContext('2d');
  if (!ctx) return c;
  const copy = document.createElement('canvas').getContext('2d');
  if (!copy) return c;

  const pixels = ctx.getImageData(0, 0, c.width, c.height);
  const l = pixels.data.length;
  let bound = { top: -1, left: -1, right: -1, bottom: -1 };
  let x, y;

  for (let i = 0; i < l; i += 4) {
    if (pixels.data[i + 3] !== 0) {
      x = (i / 4) % c.width;
      y = Math.floor((i / 4) / c.width);

      if (bound.top === -1) bound.top = y;
      if (bound.left === -1) bound.left = x;
      else if (x < bound.left) bound.left = x;

      if (bound.right === -1) bound.right = x;
      else if (bound.right < x) bound.right = x;

      if (bound.bottom === -1) bound.bottom = y;
      else if (bound.bottom < y) bound.bottom = y;
    }
  }

  if (bound.top === -1) return c;

  const padding = 20;
  const trimHeight = bound.bottom - bound.top + padding * 2;
  const trimWidth = bound.right - bound.left + padding * 2;
  const trimmed = copy.canvas;

  trimmed.width = trimWidth;
  trimmed.height = trimHeight;
  copy.drawImage(c, bound.left - padding, bound.top - padding, trimWidth, trimHeight, 0, 0, trimWidth, trimHeight);

  return trimmed;
}

export const SignatureGenTool: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabMode>('draw');
  
  const sigCanvas = useRef<SignatureCanvas>(null);
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(2.5);
  
  const [typedText, setTypedText] = useState('John Doe');
  const [selectedFont, setSelectedFont] = useState('Dancing Script');
  const fonts = ['Caveat', 'Dancing Script', 'Great Vibes', 'Pacifico', 'Satisfy', 'Qwitcher Grypen', 'Marck Script'];

  const [resizeImageSource, setResizeImageSource] = useState<string | null>(null);
  const [resizeExamConfig, setResizeExamConfig] = useState('ssc');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const { saveFile } = useFileManager();

  const handleClear = () => sigCanvas.current?.clear();
  const handleUndo = () => {
    const data = sigCanvas.current?.toData();
    if (data && data.length > 0) {
      data.pop();
      sigCanvas.current?.fromData(data);
    }
  };

  const getSignatureDataUrl = async (): Promise<string | null> => {
    if (activeTab === 'draw') {
      if (sigCanvas.current?.isEmpty()) return null;
      return trimCanvas(sigCanvas.current!.getCanvas()).toDataURL('image/png');
    } else if (activeTab === 'type') {
      if (!typedText.trim()) return null;
      await document.fonts.ready;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = 1000;
        canvas.height = 400;
        ctx.font = `80px "${selectedFont}"`;
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(typedText, 500, 200);
        return trimCanvas(canvas).toDataURL('image/png');
      }
    }
    return null;
  };

  const handleDownloadPng = async () => {
    setIsProcessing(true);
    try {
      const dataUrl = await getSignatureDataUrl();
      if (!dataUrl) return;
      const r = await fetch(dataUrl);
      const blob = await r.blob();
      saveFile({
        name: `FileMint_Signature_${Date.now()}.png`,
        toolName: 'Signature Gen',
        type: 'image/png',
        size: blob.size
      }, blob);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `Signature_${Date.now()}.png`;
      a.click();
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUseCreatedSignature = async () => {
    const dataUrl = await getSignatureDataUrl();
    if (dataUrl) {
      setResizeImageSource(dataUrl);
    } else {
      alert("Please draw or type a signature first.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setResizeImageSource(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleResizeSignature = async () => {
    if (!resizeImageSource) return;
    setIsProcessing(true);
    try {
      const canvas = document.createElement('canvas');
      let w = 140;
      let h = 60;
      if (resizeExamConfig === 'upsc') { w = 200; h = 100; }
      
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);

        const img = new Image();
        img.src = resizeImageSource;
        await new Promise((resolve) => { img.onload = resolve; });
        
        const scale = Math.min((w - 4) / img.width, (h - 4) / img.height);
        const iw = img.width * scale;
        const ih = img.height * scale;
        const x = (w - iw) / 2;
        const y = (h - ih) / 2;
        
        ctx.drawImage(img, x, y, iw, ih);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        
        const r = await fetch(dataUrl);
        const blob = await r.blob();
        saveFile({
          name: `FileMint_Resized_${resizeExamConfig}_${Date.now()}.jpg`,
          toolName: 'Signature Gen',
          type: 'image/jpeg',
          size: blob.size
        }, blob);
        
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `Signature_Resized_${resizeExamConfig.toUpperCase()}.jpg`;
        a.click();
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const colors = ['#000000', '#1D4ED8', '#DC2626', '#FF2D8D', '#047857'];

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-300">
      
      {/* 1. HEADER CONTENT */}
      <div className="text-center px-2 py-4">
        <h1 className="text-[28px] font-bold text-gray-900 dark:text-white mb-2">Signature Generator</h1>
        <p className="text-[15px] text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">Create your digital signature by drawing or typing. Download as PNG and resize it for exams and online forms instantly.</p>
      </div>

      {/* 2. TOOL SECTION (STEP 1) */}
      <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] rounded-[24px] border border-white dark:border-slate-700/60 shadow-sm p-5 md:p-6 text-left">
        <div className="mb-5">
           <h2 className="text-[20px] font-bold text-gray-900 dark:text-white mb-1">Create Your Signature</h2>
           <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-4">Draw or type your signature below. Once done, download it or resize it for exams.</p>
           
           <div className="bg-green-50 text-green-700 dark:bg-green-500/10 dark:text-green-400 text-[13px] px-3 py-2.5 rounded-[12px] flex items-center gap-2 font-medium">
              <span className="text-[16px]">🔒</span> 
              <span>Your signature is created locally on your device. No data is uploaded.</span>
           </div>
        </div>

        <div className="bg-gray-100 p-1 dark:bg-slate-900/50 rounded-full flex w-full max-w-[320px] mx-auto mb-5 pb-0">
          <button 
            onClick={() => setActiveTab('draw')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-full text-[13px] font-bold transition-colors ${activeTab === 'draw' ? 'bg-white dark:bg-slate-700 text-brand-pink shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          >
            <MdDraw className="w-4 h-4" /> Draw
          </button>
          <button 
            onClick={() => setActiveTab('type')}
            className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-full text-[13px] font-bold transition-colors ${activeTab === 'type' ? 'bg-white dark:bg-slate-700 text-brand-pink shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
          >
            <MdTextFields className="w-4 h-4" /> Type
          </button>
        </div>

        <div className="mb-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
             <div className="flex items-center gap-2">
                {colors.map(c => (
                  <button
                    key={c}
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${color === c ? 'border-brand-pink scale-110 shadow-sm' : 'border-transparent scale-100'}`}
                    style={{ backgroundColor: c }}
                  />
                ))}
             </div>
             {activeTab === 'draw' && (
                <div className="flex items-center gap-2">
                  <button onClick={handleUndo} className="px-3 py-1.5 bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-gray-300 rounded-[10px] text-[13px] font-bold hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors flex items-center gap-1">
                    <MdUndo className="w-4 h-4 text-gray-500" /> Undo
                  </button>
                  <button onClick={handleClear} className="px-3 py-1.5 bg-gray-50 dark:bg-slate-700 text-gray-600 dark:text-gray-300 rounded-[10px] text-[13px] font-bold hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center gap-1">
                    <MdClear className="w-4 h-4 text-gray-500" /> Clear
                  </button>
                </div>
             )}
          </div>

          {activeTab === 'draw' && (
             <div className="bg-gray-50 dark:bg-slate-900 rounded-[18px] border-2 border-dashed border-gray-200 dark:border-slate-700 h-[260px] overflow-hidden w-full touch-none relative cursor-crosshair">
                 <SignatureCanvas 
                   ref={sigCanvas} 
                   penColor={color}
                   canvasProps={{ className: 'w-full h-full' }} 
                   velocityFilterWeight={0.7}
                   minWidth={strokeWidth / 2}
                   maxWidth={strokeWidth * 1.5}
                   dotSize={strokeWidth}
                   clearOnResize={false}
                 />
                 <div className="absolute top-4 left-4 pointer-events-none text-gray-300 dark:text-slate-700 font-bold select-none text-[18px]">
                   Sign Here
                 </div>
                 <div className="absolute inset-x-8 bottom-8 h-[2px] bg-gray-200 dark:bg-slate-700/50 pointer-events-none rounded-full" />
             </div>
          )}

          {activeTab === 'type' && (
             <div className="flex flex-col gap-4">
                <input 
                  type="text" 
                  value={typedText}
                  onChange={e => setTypedText(e.target.value)}
                  placeholder="Type your name..."
                  className="w-full bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-700 placeholder-gray-400 text-gray-900 dark:text-white rounded-[16px] py-[16px] px-[20px] focus:outline-none focus:ring-2 focus:ring-brand-pink/20 focus:border-brand-pink/40 font-medium text-[16px] transition-all"
                />
                
                <div className="bg-gray-50 flex items-center justify-center p-4 rounded-[18px] border-2 border-dashed border-gray-200 dark:border-slate-700 dark:bg-slate-900 h-[140px] overflow-hidden">
                   <span 
                     style={{ fontFamily: selectedFont, color, fontSize: '48px', lineHeight: 1 }}
                     className="whitespace-nowrap"
                   >
                     {typedText || 'Signature'}
                   </span>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mt-2">
                  {fonts.map(f => (
                    <button
                      key={f}
                      onClick={() => setSelectedFont(f)}
                      className={`py-3 px-2 rounded-[14px] text-center transition-all ${selectedFont === f ? 'bg-brand-pink/10 border-brand-pink/40 border text-brand-pink' : 'bg-gray-50 dark:bg-slate-800 border border-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
                      style={{ fontFamily: f, fontSize: '18px' }}
                    >
                      {typedText || f}
                    </button>
                  ))}
                </div>
             </div>
          )}
        </div>

        <button 
           onClick={handleDownloadPng}
           className="w-full bg-gradient-to-r from-brand-pink to-[#FF8A3D] text-white py-[16px] rounded-[18px] font-bold text-[17px] shadow-lg active:scale-[0.98] transition-all flex items-center justify-center"
        >
           Download PNG
        </button>
      </section>

      {/* 3. RESIZE SECTION (STEP 2) */}
      <section className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] rounded-[24px] border border-gray-100 dark:border-slate-700/60 shadow-sm p-5 md:p-6 text-left">
        <h2 className="text-[20px] font-bold text-gray-900 dark:text-white mb-1">Resize for Exam Forms</h2>
        <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-5">Use your created signature or upload an existing one. Resize it to meet exam requirements like SSC, UPSC, NEET, IBPS, and more.</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
           <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileUpload} />
           <button onClick={() => fileInputRef.current?.click()} className="py-3 px-4 bg-gray-50 text-gray-800 dark:bg-slate-700 dark:text-gray-200 border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-600 rounded-[16px] font-bold text-[14px] transition-all">
             Upload Signature
           </button>
           <button onClick={handleUseCreatedSignature} className="py-3 px-4 bg-brand-pink/10 text-brand-pink border border-brand-pink/20 hover:bg-brand-pink/20 rounded-[16px] font-bold text-[14px] transition-all">
             Use Created Signature
           </button>
        </div>

        {resizeImageSource && (
          <div className="animate-in fade-in zoom-in-95 duration-300">
             <div className="bg-checkered w-full rounded-xl p-4 mb-4 relative overflow-hidden flex items-center justify-center border border-gray-200 dark:border-slate-700 h-[160px]">
                <div className="absolute inset-0 opacity-20 dark:opacity-10 pointer-events-none" style={{ backgroundImage: 'linear-gradient(45deg, #ccc 25%, transparent 25%), linear-gradient(-45deg, #ccc 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #ccc 75%), linear-gradient(-45deg, transparent 75%, #ccc 75%)', backgroundSize: '16px 16px', backgroundPosition: '0 0, 0 8px, 8px -8px, -8px 0px' }}></div>
                <img src={resizeImageSource} className="max-w-full max-h-full object-contain relative z-10" alt="To Resize" />
             </div>
             
             <div className="flex gap-3 mb-4 items-center">
                <span className="text-[14px] font-bold text-gray-700 dark:text-gray-300">Format:</span>
                <select 
                  value={resizeExamConfig} 
                  onChange={e => setResizeExamConfig(e.target.value)}
                  className="bg-gray-100 dark:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 rounded-[10px] text-[14px] font-medium outline-none"
                >
                  <option value="ssc">SSC / IBPS (140x60)</option>
                  <option value="upsc">UPSC / NEET (200x100)</option>
                </select>
             </div>

             <button 
               onClick={handleResizeSignature}
               disabled={isProcessing}
               className="w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 py-[16px] rounded-[18px] font-bold text-[17px] active:scale-[0.98] transition-all"
             >
               {isProcessing ? 'Processing...' : 'Resize Signature'}
             </button>
          </div>
        )}
      </section>

      {/* 4. FEATURES SECTION */}
      <section className="mt-4 p-5">
        <h3 className="text-[18px] font-bold text-gray-900 dark:text-white mb-3">Why Use FileMint Signature Tool?</h3>
        <ul className="space-y-2 text-[14px] text-gray-600 dark:text-gray-400">
           <li className="flex items-start gap-2"><MdCheck className="text-brand-pink mt-1 min-w-[16px]" /> Draw or type your signature easily</li>
           <li className="flex items-start gap-2"><MdCheck className="text-brand-pink mt-1 min-w-[16px]" /> Resize instantly for exam forms</li>
           <li className="flex items-start gap-2"><MdCheck className="text-brand-pink mt-1 min-w-[16px]" /> 100% private and secure</li>
           <li className="flex items-start gap-2"><MdCheck className="text-brand-pink mt-1 min-w-[16px]" /> Works on mobile and desktop</li>
           <li className="flex items-start gap-2"><MdCheck className="text-brand-pink mt-1 min-w-[16px]" /> Download high-quality PNG</li>
           <li className="flex items-start gap-2"><MdCheck className="text-brand-pink mt-1 min-w-[16px]" /> Simple and fast to use</li>
        </ul>
      </section>

      {/* 5. SEO ARTICLE */}
      <article className="px-5 text-gray-600 dark:text-gray-400">
        <h3 className="text-[18px] font-bold text-gray-900 dark:text-white mb-2">Create Your Digital Signature Online Free</h3>
        <div className="text-[14px] leading-relaxed space-y-3">
          <p>FileMint Signature Generator helps you create a clean and professional digital signature in seconds. You can draw your signature using your finger or type your name using stylish signature fonts.</p>
          <p>Many government exams like SSC, UPSC, NEET, IBPS, and others require a digital signature with specific size and format rules. Instead of scanning your signature, you can create a perfect one directly in this tool.</p>
          <p>After creating your signature, you can resize it instantly to match exam requirements such as file size (KB), dimensions, and format.</p>
          <h4 className="font-bold text-gray-800 dark:text-gray-200 mt-2">Key Benefits:</h4>
          <ul className="list-disc pl-5 space-y-1">
             <li>No login required</li>
             <li>Fast and easy process</li>
             <li>Works on all devices</li>
             <li>Secure and private</li>
          </ul>
          <p>Whether you need a signature for online forms, PDFs, or documents, FileMint makes the process simple and quick.</p>
        </div>
      </article>

      {/* 6. TIPS SECTION */}
      <section className="bg-[#FF8A3D]/10 dark:bg-[#FF8A3D]/5 rounded-[20px] p-5 mt-4">
        <h3 className="text-[16px] font-bold text-[#FF8A3D] mb-3">Tips for Best Results</h3>
        <ul className="list-disc pl-5 space-y-1 text-[14px] text-gray-700 dark:text-gray-300">
           <li>Use black color for better compatibility</li>
           <li>Keep your signature simple and clear</li>
           <li>Avoid very thin or very thick strokes</li>
           <li>Keep the signature centered</li>
           <li>Match your real signature style</li>
        </ul>
      </section>

      {/* 7. FAQ SECTION */}
      <section className="p-5">
        <h3 className="text-[18px] font-bold text-gray-900 dark:text-white mb-4">Frequently Asked Questions</h3>
        <div className="space-y-4 text-[14px]">
           <div>
              <p className="font-bold text-gray-800 dark:text-gray-200">Q. Is this tool free to use?</p>
              <p className="text-gray-600 dark:text-gray-400">Yes, FileMint Signature Generator is completely free.</p>
           </div>
           <div>
              <p className="font-bold text-gray-800 dark:text-gray-200">Q. Is my signature safe?</p>
              <p className="text-gray-600 dark:text-gray-400">Yes, everything is processed locally on your device.</p>
           </div>
           <div>
              <p className="font-bold text-gray-800 dark:text-gray-200">Q. Can I use this for exam forms?</p>
              <p className="text-gray-600 dark:text-gray-400">Yes, it is suitable for SSC, UPSC, NEET, IBPS, and other exams.</p>
           </div>
           <div>
              <p className="font-bold text-gray-800 dark:text-gray-200">Q. Which is better: draw or type?</p>
              <p className="text-gray-600 dark:text-gray-400">Draw for a natural look, type for a clean and quick signature.</p>
           </div>
           <div>
              <p className="font-bold text-gray-800 dark:text-gray-200">Q. Can I use this on mobile?</p>
              <p className="text-gray-600 dark:text-gray-400">Yes, it works perfectly on all devices.</p>
           </div>
        </div>
      </section>
      
    </div>
  );
};
