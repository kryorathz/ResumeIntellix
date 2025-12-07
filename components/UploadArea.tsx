
import React, { useRef, useState } from 'react';

interface UploadAreaProps {
  onFilesSelected: (files: File[]) => void;
  compact?: boolean;
}

const UploadArea: React.FC<UploadAreaProps> = ({ onFilesSelected, compact = false }) => {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileClick = () => fileInputRef.current?.click();
  const handleFolderClick = () => folderInputRef.current?.click();

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) onFilesSelected(Array.from(e.target.files));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFolderInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) onFilesSelected(Array.from(e.target.files));
    if (folderInputRef.current) folderInputRef.current.value = '';
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative group rounded-xl border-2 border-dashed transition-all duration-300 text-center cursor-default
        ${isDragging 
          ? 'border-indigo-500 bg-indigo-50/50 scale-[1.01] shadow-lg shadow-indigo-100' 
          : 'border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-white hover:shadow-md'
        }
        ${compact ? 'p-6' : 'p-12'}
      `}
    >
      <input type="file" ref={fileInputRef} onChange={handleFileInput} className="hidden" multiple accept=".pdf,.doc,.docx,.jpg,.png" />
      <input type="file" ref={folderInputRef} onChange={handleFolderInput} className="hidden" {...({ webkitdirectory: "", directory: "" } as any)} />
      
      <div className="flex flex-col items-center justify-center space-y-3">
        <div className={`rounded-full flex items-center justify-center transition-all duration-300 ${
            compact ? 'w-10 h-10 text-lg' : 'w-16 h-16 text-3xl'
        } ${isDragging ? 'bg-indigo-100 text-indigo-600' : 'bg-white text-slate-400 shadow-sm border border-slate-100'}`}>
           <i className="fa-solid fa-cloud-arrow-up"></i>
        </div>
        
        <div>
          <h3 className={`font-bold text-slate-700 ${compact ? 'text-sm' : 'text-lg'}`}>
            {isDragging ? 'Drop files to upload' : 'Upload Resumes'}
          </h3>
          {!compact && (
              <p className="text-sm text-slate-500 mt-1 max-w-xs mx-auto">
                Drag & drop or select specific files/folders to process.
              </p>
          )}
        </div>
        
        <div className="flex items-center gap-3 mt-2">
             <button 
                type="button"
                onClick={handleFileClick}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2"
             >
                <i className="fa-regular fa-file"></i> Select Files
             </button>
             <button 
                type="button"
                onClick={handleFolderClick}
                className="px-4 py-2 bg-white border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-600 rounded-lg text-xs font-semibold shadow-sm transition-all active:scale-95 flex items-center gap-2"
             >
                <i className="fa-regular fa-folder"></i> Folder
             </button>
        </div>
      </div>
    </div>
  );
};

export default UploadArea;