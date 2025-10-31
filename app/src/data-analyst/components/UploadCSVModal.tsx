import React, { useState } from 'react';
import { X, Upload, Database, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { FileDropzone } from '../../components/ui/file-dropzone';
import { uploadAndLoadCSV } from 'wasp/client/operations';

interface UploadCSVModalProps {
  isOpen: boolean;
  onClose: () => void;
  connectors: any[];
  onSuccess: () => void;
}

const UploadCSVModal: React.FC<UploadCSVModalProps> = ({
  isOpen,
  onClose,
  connectors,
  onSuccess
}) => {
  const [selectedConnector, setSelectedConnector] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [tableName, setTableName] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError(null);
    // Auto-generate table name from filename
    const autoTableName = selectedFile.name
      .replace('.csv', '')
      .replace(/[^a-zA-Z0-9_]/g, '_')
      .toLowerCase();
    setTableName(autoTableName);
  };

  const handleUpload = async () => {
    if (!selectedConnector) {
      setError('Please select a connector');
      return;
    }

    if (!file) {
      setError('Please select a CSV file');
      return;
    }

    setUploading(true);
    setError(null);
    setResult(null);

    try {
      // Read file as base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64Content = btoa(e.target?.result as string);

        try {
          const response = await uploadAndLoadCSV({
            connectorId: selectedConnector,
            fileName: file.name,
            fileContent: base64Content,
            tableName: tableName || undefined
          });

          setResult(response);
          setUploading(false);
          
          // Auto-close after 2 seconds on success
          setTimeout(() => {
            onSuccess();
            handleClose();
          }, 2000);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Upload failed');
          setUploading(false);
        }
      };

      reader.onerror = () => {
        setError('Failed to read file');
        setUploading(false);
      };

      reader.readAsText(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedConnector('');
    setFile(null);
    setTableName('');
    setResult(null);
    setError(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Upload className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold">Upload CSV to Database</h2>
              <p className="text-sm text-gray-500">Load CSV data into your PostgreSQL database</p>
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
          {/* Connector Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Database className="h-4 w-4 inline mr-2" />
              Select Connector
            </label>
            <select
              value={selectedConnector}
              onChange={(e) => setSelectedConnector(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={uploading}
            >
              <option value="">Choose a database connector...</option>
              {connectors.map((conn) => (
                <option key={conn.id} value={conn.id}>
                  {conn.name} ({conn.config?.database})
                </option>
              ))}
            </select>
          </div>

          {/* File Upload with Drag & Drop */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              CSV File
            </label>
            <FileDropzone
              onFileSelect={handleFileSelect}
              accept=".csv"
              maxSize={10}
              disabled={uploading}
            />
          </div>

          {/* Table Name */}
          {file && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Table Name (optional)
              </label>
              <input
                type="text"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                placeholder="Auto-generated from filename"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                disabled={uploading}
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty to use: {file.name.replace('.csv', '').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase()}
              </p>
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
                  <p>• Table: <span className="font-mono">{result.tableName}</span></p>
                  <p>• Rows inserted: <span className="font-semibold">{result.rowsInserted}</span></p>
                  <p>• Columns: {result.columns.join(', ')}</p>
                </div>
              </div>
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
            onClick={handleUpload}
            disabled={!selectedConnector || !file || uploading}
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
                Upload CSV
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default UploadCSVModal;
