import React, { useCallback, useState } from 'react';
import { Upload, FileText, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  accept?: string;
  maxSize?: number; // in MB
  disabled?: boolean;
  className?: string;
}

export function FileDropzone({
  onFileSelect,
  accept = '.csv',
  maxSize = 10,
  disabled = false,
  className
}: FileDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = (file: File): string | null => {
    // Check file type
    if (accept) {
      const allowedExtensions = accept.split(',').map(ext => ext.trim().toLowerCase());
      const fileName = file.name.toLowerCase();
      const isValid = allowedExtensions.some(ext => fileName.endsWith(ext));
      
      if (!isValid) {
        return `Please select a ${accept} file`;
      }
    }

    // Check file size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSize) {
      return `File size must be less than ${maxSize}MB`;
    }

    return null;
  };

  const handleFile = useCallback((file: File) => {
    console.log('🟢 [DROPZONE] File received:', file.name, file.size, 'bytes');
    console.log('🟢 [DROPZONE] File type:', file.type);
    console.log('🟢 [DROPZONE] Accept:', accept);
    console.log('🟢 [DROPZONE] Max size:', maxSize, 'MB');
    
    const validationError = validateFile(file);
    
    if (validationError) {
      console.error('🔴 [DROPZONE] Validation error:', validationError);
      setError(validationError);
      setSelectedFile(null);
      return;
    }

    console.log('✅ [DROPZONE] File validated, calling onFileSelect');
    setError(null);
    setSelectedFile(file);
    onFileSelect(file);
  }, [onFileSelect, accept, maxSize]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    console.log('🟡 [DROPZONE] Drop event triggered');
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) {
      console.log('🟡 [DROPZONE] Disabled, ignoring drop');
      return;
    }

    const files = Array.from(e.dataTransfer.files);
    console.log('🟡 [DROPZONE] Files dropped:', files.length);
    if (files.length > 0) {
      console.log('🟡 [DROPZONE] Processing first file:', files[0].name);
      handleFile(files[0]);
    }
  }, [disabled, handleFile]);

  const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  }, [handleFile]);

  const handleRemoveFile = useCallback(() => {
    setSelectedFile(null);
    setError(null);
  }, []);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'relative border-2 border-dashed rounded-lg transition-all duration-200',
          {
            'border-blue-400 bg-blue-50': isDragging && !disabled,
            'border-gray-300 hover:border-gray-400': !isDragging && !disabled && !selectedFile,
            'border-green-400 bg-green-50': selectedFile && !error,
            'border-red-400 bg-red-50': error,
            'opacity-50 cursor-not-allowed': disabled,
            'cursor-pointer': !disabled
          }
        )}
      >
        <input
          type="file"
          accept={accept}
          onChange={handleFileInputChange}
          disabled={disabled}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          id="file-dropzone-input"
        />

        <div className="p-8 text-center">
          {!selectedFile && !error && (
            <>
              <Upload className={cn(
                'mx-auto h-12 w-12 mb-4 transition-colors',
                isDragging ? 'text-blue-600' : 'text-gray-400'
              )} />
              <p className="text-sm font-medium text-gray-700 mb-1">
                {isDragging ? 'Drop your file here' : 'Drag & drop your CSV file here'}
              </p>
              <p className="text-xs text-gray-500 mb-3">
                or click to browse
              </p>
              <p className="text-xs text-gray-400">
                {accept} files up to {maxSize}MB
              </p>
            </>
          )}

          {selectedFile && !error && (
            <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-green-200">
              <div className="flex items-center gap-3 flex-1">
                <FileText className="h-8 w-8 text-green-600 flex-shrink-0" />
                <div className="text-left flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500">{formatFileSize(selectedFile.size)}</p>
                </div>
                <CheckCircle2 className="h-5 w-5 text-green-600 flex-shrink-0" />
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile();
                }}
                className="ml-3 p-1 hover:bg-gray-100 rounded-full transition-colors"
                disabled={disabled}
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-3 bg-white p-4 rounded-lg border border-red-200">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div className="text-left flex-1">
                <p className="font-medium text-red-900">Upload Error</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveFile();
                }}
                className="p-1 hover:bg-red-100 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-red-500" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
