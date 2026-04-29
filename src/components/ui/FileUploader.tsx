import React, { useRef } from 'react';
import { MdCloudUpload, MdImage, MdPictureAsPdf } from 'react-icons/md';

interface FileUploaderProps {
  onFilesSelected: (files: File[]) => void;
  accept: string;
  multiple?: boolean;
  maxFiles?: number;
  label?: string;
}

export const FileUploader: React.FC<FileUploaderProps> = ({ onFilesSelected, accept, multiple = false, maxFiles, label = 'Select Files' }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files);
      if (maxFiles && files.length > maxFiles) {
        onFilesSelected(files.slice(0, maxFiles));
      } else {
        onFilesSelected(files);
      }
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div 
      className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] rounded-[24px] border-2 border-dashed border-[#FF2D8D]/20 p-8 flex flex-col items-center justify-center text-center gap-3 w-full transition-all duration-200 hover:border-[#FF2D8D]/40 hover:bg-[#FF2D8D]/5 cursor-pointer max-w-sm mx-auto shadow-sm"
      onClick={() => fileInputRef.current?.click()}
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept={accept} 
        multiple={multiple} 
        className="hidden" 
      />
      <div className="w-[56px] h-[56px] rounded-full bg-gradient-to-br from-[#FF2D8D] to-[#FF8A3D] text-white flex items-center justify-center shadow-[0_4px_12px_rgba(255,45,141,0.25)] mb-2">
        <MdCloudUpload className="w-[28px] h-[28px] drop-shadow-sm" />
      </div>
      <div>
        <h3 className="text-[17px] font-bold text-gray-900 dark:text-gray-100 mb-1">{label}</h3>
        <p className="text-[13px] text-gray-500 dark:text-gray-400 font-medium">
          {multiple ? 'Tap to select multiple files' : 'Tap to select a file'}
        </p>
      </div>
    </div>
  );
};
