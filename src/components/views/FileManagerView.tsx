import React, { useState } from 'react';
import { MdDelete, MdDownload, MdFolderZip, MdInsertDriveFile, MdImage, MdPictureAsPdf, MdPreview, MdClose, MdShare } from 'react-icons/md';
import { useFileManager } from '../../hooks/useFileManager';
import { FileItem } from '../../types';

export const FileManagerView: React.FC = () => {
  const { files, deleteFile, clearAllFiles, getFileData } = useFileManager();
  const [selectedFile, setSelectedFile] = useState<FileItem | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return <MdPictureAsPdf className="w-8 h-8 text-red-500" />;
    if (type.includes('image')) return <MdImage className="w-8 h-8 text-blue-500" />;
    if (type.includes('zip')) return <MdFolderZip className="w-8 h-8 text-orange-500" />;
    return <MdInsertDriveFile className="w-8 h-8 text-gray-500" />;
  };

  const handleDownload = async (file: FileItem) => {
    const data = await getFileData(file.id);
    if (!data) return;
    
    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async (file: FileItem) => {
    const data = await getFileData(file.id);
    if (!data) return;
    
    try {
      const shareFile = new File([data], file.name, { type: file.type });
      if (navigator.canShare && navigator.canShare({ files: [shareFile] })) {
        await navigator.share({
          files: [shareFile],
          title: file.name,
          text: `Checkout this file: ${file.name}`
        });
      } else {
        alert("Sharing not supported on this device/browser.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleView = async (file: FileItem) => {
    const data = await getFileData(file.id);
    if (!data) return;
    
    // For images or pdfs
    const url = URL.createObjectURL(data);
    setPreviewUrl(url);
    setSelectedFile(file);
  };

  const closePreview = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
  };

  return (
    <div className="flex flex-col p-4 animate-in fade-in slide-in-from-bottom-2 duration-400">
      
      <div className="flex flex-col items-center justify-center py-6 mb-2">
        <div className="w-[64px] h-[64px] rounded-[22px] bg-gradient-to-br from-[#10B981] to-[#047857] flex items-center justify-center text-white shadow-[0_8px_16px_-6px_rgba(16,185,129,0.3)] mb-4">
          <MdInsertDriveFile className="w-[32px] h-[32px] drop-shadow-md" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100 leading-tight mb-1">File Manager</h1>
        <p className="text-gray-500 font-medium text-[15px]">View and manage processed files.</p>
      </div>

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-[18px] font-bold text-gray-900 dark:text-gray-100">All Files ({files.length})</h2>
        {files.length > 0 && (
          <button 
            onClick={clearAllFiles}
            className="flex items-center justify-center gap-2 px-4 py-2 text-red-500 border border-[#F3E5E5] dark:border-red-500/20 bg-white dark:bg-red-500/10 rounded-full text-[14px] font-bold shadow-[0_2px_6px_rgba(0,0,0,0.02)] hover:bg-red-50 dark:hover:bg-red-500/20 active:bg-red-100 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 pb-8">
        {files.length === 0 ? (
          <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] rounded-[24px] border border-white dark:border-slate-700/60 p-8 text-center flex flex-col items-center shadow-sm">
            <div className="w-16 h-16 bg-gray-50 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4 text-gray-300 dark:text-gray-600">
              <MdInsertDriveFile className="w-8 h-8" />
            </div>
            <h3 className="text-[17px] font-bold text-gray-900 dark:text-gray-100 mb-1">No files yet</h3>
            <p className="text-[14px] text-gray-500 dark:text-gray-400">Process some files using the tools to see them here.</p>
          </div>
        ) : (
          files.map((file) => (
            <div 
              key={file.id}
              className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-[16px] p-4 rounded-[22px] border border-white dark:border-slate-700/60 shadow-[0_8px_20px_-8px_rgba(0,0,0,0.06)] flex items-start gap-4 transition-all duration-250 ease-out hover:shadow-[0_12px_24px_-8px_rgba(16,185,129,0.12)] hover:-translate-y-0.5"
            >
              <div className="w-[48px] h-[48px] bg-gray-50 dark:bg-slate-900 rounded-xl flex items-center justify-center flex-shrink-0">
                {getFileIcon(file.type)}
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-center mt-[-2px]">
                <h4 className="text-[15px] font-bold text-gray-900 dark:text-gray-100 truncate mb-0.5">{file.name}</h4>
                <div className="flex items-center gap-2 text-[12px] font-medium text-gray-500 whitespace-nowrap">
                  <span>{file.toolName}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                  <span>{formatSize(file.size)}</span>
                  <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                  <span>{new Date(file.date).toLocaleDateString()}</span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {(file.type.includes('image') || file.type.includes('pdf') || file.type.includes('text')) && (
                  <button 
                    onClick={() => handleView(file)}
                    className="w-8 h-8 rounded-full flex items-center justify-center text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-500/10 transition-colors"
                  >
                    <MdPreview className="w-5 h-5" />
                  </button>
                )}
                <button 
                  onClick={() => handleDownload(file)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-brand-pink hover:bg-[#FFF0F0] dark:hover:bg-brand-pink/10 transition-colors"
                  title="Download"
                >
                  <MdDownload className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => handleShare(file)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10 transition-colors"
                  title="Share"
                >
                  <MdShare className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => deleteFile(file.id)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                  title="Delete"
                >
                  <MdDelete className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {previewUrl && selectedFile && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col animate-in fade-in duration-200">
          <div className="flex items-center justify-between p-4 bg-black/50 text-white">
            <h3 className="font-bold truncate max-w-[200px]">{selectedFile.name}</h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleDownload(selectedFile)}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <MdDownload className="w-6 h-6" />
              </button>
              <button 
                onClick={closePreview}
                className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <MdClose className="w-6 h-6" />
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            {selectedFile.type.includes('image') ? (
              <img src={previewUrl} alt={selectedFile.name} className="max-w-full max-h-full object-contain rounded-lg" />
            ) : (
              <iframe src={previewUrl} className="w-full h-full rounded-lg bg-white" title={selectedFile.name} />
            )}
          </div>
        </div>
      )}

    </div>
  );
};
