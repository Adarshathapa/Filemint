import React, { useState, useRef, useEffect } from 'react';
import ReactCrop, { Crop, PixelCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import { FileUploader } from '../ui/FileUploader';
import { MdCrop, MdDownload, MdRefresh, MdRotateRight } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';

export const CropRotateTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState('');
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop>();
  const [rotation, setRotation] = useState(0);
  
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { saveFile } = useFileManager();

  const handleFiles = (files: File[]) => {
    if (files && files.length > 0) {
      setCrop(undefined); // Makes crop preview update between images.
      const reader = new FileReader();
      reader.addEventListener('load', () => setImgSrc(reader.result?.toString() || ''));
      reader.readAsDataURL(files[0]);
      setFile(files[0]);
      setOutputUrl(null);
    }
  };

  const onLoad = (img: React.SyntheticEvent<HTMLImageElement>) => {
    imgRef.current = img.currentTarget;
  };

  const getCroppedImg = async () => {
    try {
      if (!imgRef.current) return;
      setIsProcessing(true);

      const canvas = document.createElement('canvas');
      const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
      const scaleY = imgRef.current.naturalHeight / imgRef.current.height;

      // Handle rotation manually on canvas
      const targetCtx = canvas.getContext('2d');
      if (!targetCtx) {
        throw new Error('No 2d context');
      }

      // If no crop is selected, crop whole image
      let pxCrop = completedCrop;
      if (!pxCrop || pxCrop.width === 0 || pxCrop.height === 0) {
        pxCrop = {
          x: 0,
          y: 0,
          width: imgRef.current.width,
          height: imgRef.current.height,
          unit: 'px'
        };
      }

      const pixelRatio = window.devicePixelRatio;
      
      canvas.width = Math.floor(pxCrop.width * scaleX * pixelRatio);
      canvas.height = Math.floor(pxCrop.height * scaleY * pixelRatio);

      targetCtx.scale(pixelRatio, pixelRatio);
      targetCtx.imageSmoothingQuality = 'high';

      const cropX = pxCrop.x * scaleX;
      const cropY = pxCrop.y * scaleY;
      
      // Calculate rotation
      const centerX = imgRef.current.naturalWidth / 2;
      const centerY = imgRef.current.naturalHeight / 2;

      targetCtx.save();
      
      // Move to center of final canvas
      targetCtx.translate(-cropX, -cropY);
      targetCtx.translate(centerX, centerY);
      targetCtx.rotate((rotation * Math.PI) / 180);
      targetCtx.translate(-centerX, -centerY);
      
      targetCtx.drawImage(
        imgRef.current,
        0,
        0,
        imgRef.current.naturalWidth,
        imgRef.current.naturalHeight,
        0,
        0,
        imgRef.current.naturalWidth,
        imgRef.current.naturalHeight
      );

      targetCtx.restore();

      canvas.toBlob((blob) => {
        if (!blob) return;
        const base64Image = canvas.toDataURL('image/png', 1.0);
        setOutputUrl(base64Image);
        setIsProcessing(false);

        saveFile({
          name: `cropped_${file?.name || 'image.png'}`,
          toolName: 'Crop & Rotate',
          type: `image/png`,
          size: blob.size
        }, blob);
      }, 'image/png');

    } catch (e) {
      console.error(e);
      alert('Failed to crop image');
      setIsProcessing(false);
    }
  };

  if (outputUrl) {
    return (
      <div className="flex flex-col gap-5 w-full max-w-md mx-auto">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-6 shadow-sm border border-white dark:border-slate-700 text-center">
          <div className="w-[64px] h-[64px] mx-auto rounded-full bg-green-100 text-green-500 flex items-center justify-center mb-4">
            <MdCrop className="w-[32px] h-[32px]" />
          </div>
          <h3 className="text-[20px] font-bold text-gray-900 dark:text-gray-100 mb-2">Image Processed!</h3>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mb-6 px-4">Your image has been cropped and rotated.</p>
          
          <div className="mb-6 rounded-[16px] overflow-hidden border border-gray-100 bg-[#f0f0f0] relative flex justify-center">
            <img src={outputUrl} alt="Result" className="w-full h-auto object-contain max-h-[250px]" />
          </div>

          <div className="flex gap-3 w-full">
            <a
              href={outputUrl}
              download={`processed_${file?.name || 'image.png'}`}
              className="flex-1 bg-gradient-to-r from-brand-pink to-brand-orange text-white py-3.5 rounded-full font-bold text-center shadow-md hover:opacity-90 active:scale-95 transition-all flex justify-center items-center gap-2"
            >
              <MdDownload /> Download (PNG)
            </a>
            <button 
              onClick={() => { setFile(null); setImgSrc(''); setOutputUrl(null); }}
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
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto">
      {!imgSrc ? (
        <FileUploader 
          accept="image/*" 
          multiple={false} 
          onFilesSelected={handleFiles} 
          label="Select Image"
        />
      ) : (
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-[24px] p-5 shadow-sm border border-white dark:border-slate-700">
          <div className="flex items-center gap-4 mb-4">
            <button 
              onClick={() => { setFile(null); setImgSrc(''); }}
              className="text-gray-400 hover:text-gray-700 dark:text-gray-300 p-2 text-sm font-bold bg-gray-100 dark:bg-slate-800 rounded-full px-4"
            >
              Change Image
            </button>
            <button 
              onClick={() => setRotation(r => r + 90)}
              className="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:text-gray-100 border border-gray-200 p-2 text-sm font-bold bg-white dark:bg-slate-800 rounded-full px-4 flex items-center gap-1"
            >
              <MdRotateRight className="w-4 h-4"/> 90°
            </button>
          </div>
          
          <div className="w-full rounded-[16px] overflow-hidden border border-gray-100 mb-6 bg-gray-900 flex items-center justify-center relative pointer-events-auto touch-none">
            <ReactCrop
              crop={crop}
              onChange={(_, percentCrop) => setCrop(percentCrop)}
              onComplete={(c) => setCompletedCrop(c)}
            >
              <img
                src={imgSrc}
                onLoad={onLoad}
                style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 0.3s ease' }}
                alt="Upload preview"
                className="max-h-[50vh] w-auto pointer-events-auto"
              />
            </ReactCrop>
          </div>
          
          <button 
            onClick={getCroppedImg}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-brand-pink to-brand-orange text-white py-4 rounded-full font-bold shadow-[0_4px_12px_rgba(255,45,141,0.25)] disabled:opacity-50 disabled:shadow-none hover:opacity-90 active:scale-[0.98] transition-all flex justify-center items-center gap-2"
          >
            {isProcessing ? 'Processing...' : 'Apply & Save'}
          </button>
        </div>
      )}
    </div>
  );
};
