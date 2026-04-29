import React, { useState, useRef, useCallback } from 'react';
import { PDFDocument } from 'pdf-lib';
import { MdCameraAlt, MdCheck, MdRefresh, MdDownload } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const DocumentScannerTool: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { saveFile } = useFileManager();

  const startCamera = async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Could not access camera. Please ensure permissions are granted.");
    }
  };

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  // Clean up camera on unmount
  React.useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setCapturedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const saveAsPdf = async () => {
    if (!capturedImage) return;
    setIsProcessing(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const imageBytes = await fetch(capturedImage).then(res => res.arrayBuffer());
      const jpgImage = await pdfDoc.embedJpg(imageBytes);
      
      const page = pdfDoc.addPage([jpgImage.width, jpgImage.height]);
      page.drawImage(jpgImage, {
        x: 0,
        y: 0,
        width: jpgImage.width,
        height: jpgImage.height,
      });
      
      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);

      saveFile({
        name: `scan_${Date.now()}.pdf`,
        toolName: 'Document Scanner',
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
            <MdCheck className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">Scan Saved!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">Your scan was converted to PDF.</p>
          
          <div className="flex gap-3 w-full">
            <a
              href={outputUrl}
              download={`scan_${Date.now()}.pdf`}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download PDF
            </a>
            <button 
              onClick={() => { setCapturedImage(null); setOutputUrl(null); }}
              className="flex-1 bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-full font-bold text-center hover:bg-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdRefresh /> New Scan
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-md mx-auto">
      {!capturedImage ? (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700 flex flex-col items-center">
          <div className="w-full bg-gray-900 rounded-[16px] overflow-hidden aspect-[3/4] relative flex items-center justify-center mb-4 text-white">
            {!stream ? (
              <button 
                onClick={startCamera}
                className="bg-brand-pink text-white py-3 px-6 rounded-full font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
              >
                <MdCameraAlt /> Start Camera
              </button>
            ) : (
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full h-full object-cover"
              />
            )}
            
            {stream && (
              <div className="absolute inset-0 border-2 border-white dark:border-slate-700/20 pointer-events-none rounded-[16px] m-4">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-brand-pink"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-brand-pink"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-brand-pink"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-brand-pink"></div>
              </div>
            )}
          </div>
          
          {stream && (
            <button 
              onClick={capturePhoto}
              className="w-[72px] h-[72px] rounded-full border-4 border-gray-200 bg-white dark:bg-slate-800 shadow-xl hover:scale-105 active:scale-95 transition-all flex items-center justify-center group"
            >
              <div className="w-[56px] h-[56px] rounded-full bg-brand-pink opacity-80 group-hover:opacity-100 transition-opacity"></div>
            </button>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      ) : (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
          <div className="w-full rounded-[16px] overflow-hidden mb-6 bg-gray-50 dark:bg-slate-900 flex items-center justify-center">
            <img src={capturedImage} alt="Scan preview" className="w-full h-auto max-h-[60vh] object-contain" />
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => setCapturedImage(null)}
              className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-300 py-3.5 rounded-xl font-bold hover:bg-gray-200 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdRefresh /> Retake
            </button>
            <button 
              onClick={saveAsPdf}
              disabled={isProcessing}
              className="bg-brand-pink text-white py-3.5 rounded-xl font-bold hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2 shadow-md shadow-brand-pink/20"
            >
              {isProcessing ? 'Saving...' : 'Save PDF'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
