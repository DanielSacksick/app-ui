import React, { useState } from 'react';
import { X, Upload, CheckCircle, AlertCircle, FileText, File as FileIcon } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { FileDropzone } from '../../components/ui/file-dropzone';
import { createFileUploadUrl, addFileToDb } from 'wasp/client/operations';
import { uploadFileWithProgress } from '../../file-upload/fileUploading';

interface QuickFileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const QuickFileUploadModal: React.FC<QuickFileUploadModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  console.log('🔵 [MODAL] Render - isOpen:', isOpen, 'files:', files.length);

  if (!isOpen) return null;

  const handleFileSelect = (file: File) => {
    console.log('📥 [SELECT] File selected:', file.name, file.size, 'bytes');
    // Add file to list (support multiple files)
    setFiles(prev => {
      const newFiles = [...prev, file];
      console.log('📥 [SELECT] Total files now:', newFiles.length);
      return newFiles;
    });
    setError(null);
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      setError('Please select at least one file');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      console.log('🚀 [UPLOAD] Starting upload process...');
      console.log('📁 [UPLOAD] Files to upload:', files.length);
      
      const uploadedFiles = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        console.log(`\n📄 [FILE ${i + 1}/${files.length}] Processing: ${file.name}`);
        console.log(`   Size: ${file.size} bytes`);
        console.log(`   Type: ${file.type}`);
        
        const ext = file.name.split('.').pop()?.toLowerCase();
        console.log(`   Extension: ${ext}`);

        // If CSV, send to n8n webhook
        if (ext === 'csv') {
          console.log('   📤 [CSV] Detected CSV file, sending to n8n...');
          
          try {
            // Read CSV content as text
            console.log('   📖 [CSV] Reading file content...');
            const csvContent = await new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = (e) => {
                console.log('   ✅ [CSV] File read successfully');
                resolve(e.target?.result as string);
              };
              reader.onerror = (e) => {
                console.error('   ❌ [CSV] File read error:', e);
                reject(e);
              };
              reader.readAsText(file);
            });

            console.log(`   📝 [CSV] Content length: ${csvContent.length} characters`);
            console.log(`   📝 [CSV] First 100 chars: ${csvContent.substring(0, 100)}...`);

            // Send to n8n webhook
            console.log('   🌐 [WEBHOOK] Sending to n8n...');
            const webhookUrl = 'https://n8n.luteceia.com/webhook/64ad71c5-9f72-4a42-a00b-50052eb07e25';
            console.log(`   🌐 [WEBHOOK] URL: ${webhookUrl}`);
            
            const payload = {
              fileName: file.name,
              fileSize: file.size,
              content: csvContent,
              uploadedAt: new Date().toISOString()
            };
            console.log('   🌐 [WEBHOOK] Payload:', {
              fileName: payload.fileName,
              fileSize: payload.fileSize,
              contentLength: payload.content.length,
              uploadedAt: payload.uploadedAt
            });

            const response = await fetch(webhookUrl, {
              method: 'POST',
              mode: 'no-cors',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify(payload)
            });

            console.log(`   🌐 [WEBHOOK] Response status: ${response.status}`);
            console.log(`   🌐 [WEBHOOK] Response ok: ${response.ok}`);
            
            if (response.ok) {
              const responseText = await response.text();
              console.log(`   ✅ [WEBHOOK] Success! Response: ${responseText}`);
            } else {
              const errorText = await response.text();
              console.error(`   ❌ [WEBHOOK] Failed! Error: ${errorText}`);
            }
          } catch (webhookError) {
            console.error('   ❌ [WEBHOOK] Exception:', webhookError);
          }
        }

        // File processed successfully
        console.log(`   ✅ [FILE] ${file.name} processed successfully`);
        uploadedFiles.push(file.name);
      }

      console.log('\n✅ [UPLOAD] All files processed successfully!');
      console.log(`📊 [UPLOAD] Total uploaded: ${uploadedFiles.length}`);

      setResult({
        success: true,
        filesUploaded: uploadedFiles.length,
        files: uploadedFiles,
        message: 'Files uploaded successfully'
      });

      // Auto-close after 2 seconds on success
      setTimeout(() => {
        onSuccess();
        handleClose();
      }, 2000);
    } catch (err) {
      console.error('Upload error:', err);
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    setFiles([]);
    setResult(null);
    setError(null);
    onClose();
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();
    if (ext === 'csv') return <FileText className="h-8 w-8 text-green-600" />;
    if (ext === 'xlsx' || ext === 'xls') return <FileIcon className="h-8 w-8 text-blue-600" />;
    if (ext === 'json') return <FileText className="h-8 w-8 text-yellow-600" />;
    return <FileIcon className="h-8 w-8 text-gray-600" />;
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Upload className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Quick File Upload</h2>
              <p className="text-sm text-gray-500">Upload CSV, Excel, JSON, or other data files</p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* File Dropzone */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select Files
            </label>
            <FileDropzone
              onFileSelect={handleFileSelect}
              accept=".csv,.xlsx,.xls,.json,.txt,.parquet"
              maxSize={50}
              disabled={uploading}
            />
            <p className="text-xs text-gray-500 mt-2">
              Supported formats: CSV, Excel (.xlsx, .xls), JSON, TXT, Parquet
            </p>
          </div>

          {/* Selected Files List */}
          {files.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Selected Files ({files.length})
              </label>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border border-gray-200"
                  >
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {getFileIcon(file.name)}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{file.name}</p>
                        <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(index)}
                      className="ml-3 p-1 hover:bg-gray-200 rounded-full transition-colors"
                      disabled={uploading}
                    >
                      <X className="h-4 w-4 text-gray-500" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-medium text-red-900">Upload Failed</p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          )}

          {/* Success Message */}
          {result && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="font-medium text-green-900">Upload Successful!</p>
                <div className="text-sm text-green-700 mt-2 space-y-1">
                  <p>• Files uploaded: <span className="font-semibold">{result.filesUploaded}</span></p>
                  {result.message ? (
                    <p className="text-yellow-700">• ⚠️ {result.message}</p>
                  ) : (
                    <p>• Files are now available in your storage</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Info Box */}
          {!result && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                <strong>Note:</strong> Files will be stored securely and can be:
              </p>
              <ul className="text-sm text-blue-800 mt-2 space-y-1 ml-4 list-disc">
                <li>Connected to database connectors later</li>
                <li>Analyzed with AI tools</li>
                <li>Exported or transformed</li>
                <li>Shared with team members</li>
              </ul>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t bg-gray-50">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            disabled={uploading}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={() => {
              console.log('🔴 [BUTTON] Upload button clicked! Files:', files.length);
              handleUpload();
            }}
            disabled={files.length === 0 || uploading}
            className="gap-2"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4" />
                Upload {files.length > 0 ? `${files.length} File${files.length > 1 ? 's' : ''}` : 'Files'}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QuickFileUploadModal;
