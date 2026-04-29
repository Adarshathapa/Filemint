import React from 'react';
import { 
  MdLibraryAdd, 
  MdCompress, 
  MdContentCut, 
  MdRotateRight, 
  MdAutoFixHigh, 
  MdCloseFullscreen, 
  MdOpenInFull, 
  MdCrop, 
  MdDescription, 
  MdPictureAsPdf, 
  MdTextFormat,
  MdDocumentScanner,
  MdFolder,
  MdCameraAlt,
  MdDraw
} from 'react-icons/md';

interface IconProps {
  name: string;
  size?: number | string;
  color?: string;
  className?: string;
  fill?: string;
}

const ICON_MAP: Record<string, React.ElementType> = {
  'merge-pdf': MdLibraryAdd,
  'compress-pdf': MdCompress,
  'split-pdf': MdContentCut,
  'rotate-pdf': MdRotateRight,
  'magic': MdAutoFixHigh,
  'compress-image': MdCloseFullscreen,
  'resize-image': MdOpenInFull,
  'crop': MdCrop,
  'pdf-doc': MdDescription,
  'doc-pdf': MdPictureAsPdf,
  'text-ocr': MdTextFormat,
  'text-pdf': MdPictureAsPdf,
  'scan': MdCameraAlt,
  'folder': MdFolder,
  'edit-pdf': MdDraw,
};

export const Icon: React.FC<IconProps> = ({ name, size = 24, color = 'currentColor', className = '' }) => {
  const MappedIcon = ICON_MAP[name];
  
  if (!MappedIcon) {
    // Fallback if not found
    return <MdFolder size={size} color={color} className={className} />;
  }

  return <MappedIcon size={size} color={color} className={className} />;
};

