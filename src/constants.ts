import { ToolItem } from './types';

export const TOOLS: ToolItem[] = [
  {
    id: 'merge-pdf',
    name: 'Merge PDF Files',
    description: 'Combine multiple PDF files into one document easily',
    category: 'pdf',
    iconName: 'merge-pdf',
    color: 'bg-[#FF5A5A]',
    status: 'active'
  },
  {
    id: 'compress-pdf',
    name: 'Compress PDF Size',
    description: 'Compress PDF without losing quality, reduce file size instantly',
    category: 'pdf',
    iconName: 'compress-pdf',
    color: 'bg-[#FF7A18]',
    status: 'active'
  },
  {
    id: 'split-pdf',
    name: 'Split PDF Pages',
    description: 'Extract specific pages or split your PDF into multiple files',
    category: 'pdf',
    iconName: 'split-pdf',
    color: 'bg-[#FF5A5A]',
    status: 'active'
  },
  {
    id: 'rotate-pages',
    name: 'Rotate PDF Pages',
    description: 'Rotate any page in a PDF file quickly and easily',
    category: 'pdf',
    iconName: 'rotate-pdf',
    color: 'bg-[#FF5A5A]',
    status: 'active'
  },
  {
    id: 'bg-remover',
    name: 'Remove Image Background',
    description: 'Remove image background online instantly with our AI tools',
    category: 'image',
    iconName: 'magic',
    color: 'bg-[#FF7A18]',
    status: 'active'
  },
  {
    id: 'compress-img',
    name: 'Compress Image Size',
    description: 'Shrink JPEG and PNG sizes, fast image compressor online',
    category: 'image',
    iconName: 'compress-image',
    color: 'bg-[#FF7A18]',
    status: 'active'
  },
  {
    id: 'resize-img',
    name: 'Resize Image Online',
    description: 'Change custom dimension resolutions, fast resize image tool',
    category: 'image',
    iconName: 'resize-image',
    color: 'bg-[#FF7A18]',
    status: 'active'
  },
  {
    id: 'crop-rotate',
    name: 'Crop & Rotate Images',
    description: 'Trim, flip, and rotate picture files with high precision',
    category: 'image',
    iconName: 'crop',
    color: 'bg-[#FF7A18]',
    status: 'soon'
  },
  {
    id: 'pdf-doc',
    name: 'Convert PDF to Word',
    description: 'Convert PDF to DOC free to make an editable Word document',
    category: 'conversion',
    iconName: 'pdf-doc',
    color: 'bg-[#FFA4B6]',
    status: 'soon'
  },
  {
    id: 'doc-pdf',
    name: 'Word to PDF Converter',
    description: 'Easily convert Word documents and text to standard PDF files',
    category: 'conversion',
    iconName: 'doc-pdf',
    color: 'bg-[#FFA4B6]',
    status: 'soon'
  },
  {
    id: 'pdf-text',
    name: 'OCR Scanner',
    description: 'Extract text from image or PDF using advanced OCR tools',
    category: 'conversion',
    iconName: 'text-ocr',
    color: 'bg-[#FFA4B6]',
    status: 'soon'
  },
  {
    id: 'text-pdf',
    name: 'Text to PDF',
    description: 'Convert plain text notes or data into a secure PDF document',
    category: 'conversion',
    iconName: 'text-pdf',
    color: 'bg-[#FF5A5A]',
    status: 'active'
  },
  {
    id: 'scanner',
    name: 'Scan Document to PDF',
    description: 'Camera scan physical papers directly into a clear PDF file',
    category: 'scan_files',
    iconName: 'scan',
    color: 'bg-[#76D3A0]',
    status: 'soon'
  },
  {
    id: 'signature-gen',
    name: 'Signature Generator',
    description: 'Create your digital signature by drawing or typing. Download as PNG and resize it for exams and online forms instantly.',
    category: 'image',
    iconName: 'edit-pdf',
    color: 'bg-[#FF5A5A]',
    status: 'active'
  },
  {
    id: 'my-files',
    name: 'File Manager',
    description: 'Browse your recent processed file tools history securely',
    category: 'scan_files',
    iconName: 'folder',
    color: 'bg-[#50B2C0]',
    status: 'active'
  }
];

export const POPULAR_TOOLS = ['merge-pdf', 'compress-pdf', 'bg-remover', 'compress-img'];
