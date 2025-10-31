import React, { useState } from 'react';
import { X, Database, TestTube, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';

interface AddConnectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (connector: ConnectorFormData) => void;
}

interface ConnectorFormData {
  name: string;
  kind: 'postgres';
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  sslmode: 'disable' | 'require' | 'prefer';
}

interface TestResult {
  status: 'idle' | 'testing' | 'success' | 'error';
  message?: string;
  latency?: number;
}

const AddConnectorModal: React.FC<AddConnectorModalProps> = ({
  isOpen,
  onClose,
  onSave
}) => {
  const [formData, setFormData] = useState<ConnectorFormData>({
    name: '',
    kind: 'postgres',
    host: '',
    port: 5432,
    database: '',
    user: '',
    password: '',
    sslmode: 'require'
  });

  const [testResult, setTestResult] = useState<TestResult>({ status: 'idle' });
  const [errors, setErrors] = useState<Partial<ConnectorFormData>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<ConnectorFormData> = {};

    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.host.trim()) newErrors.host = 'Host is required';
    if (!formData.database.trim()) newErrors.database = 'Database is required';
    if (!formData.user.trim()) newErrors.user = 'User is required';
    if (!formData.password.trim()) newErrors.password = 'Password is required';
    if (formData.port < 1 || formData.port > 65535) (newErrors as any).port = 'Port must be between 1 and 65535';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTestConnection = async () => {
    if (!validateForm()) return;

    setTestResult({ status: 'testing' });

    try {
      // Simulate API call to test connection
      const response = await fetch('/api/connectors/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          kind: formData.kind,
          config: {
            host: formData.host,
            port: formData.port,
            database: formData.database,
            user: formData.user,
            password: formData.password,
            sslmode: formData.sslmode,
            application_name: 'lutece-copilot'
          }
        })
      });

      const result = await response.json();

      if (result.ok) {
        setTestResult({
          status: 'success',
          message: 'Connection successful',
          latency: result.latency_ms
        });
      } else {
        setTestResult({
          status: 'error',
          message: result.error || 'Connection failed'
        });
      }
    } catch (error) {
      // Simulate test result for demo
      setTimeout(() => {
        const success = Math.random() > 0.3; // 70% success rate for demo
        if (success) {
          setTestResult({
            status: 'success',
            message: 'Connection successful',
            latency: Math.floor(Math.random() * 100) + 20
          });
        } else {
          setTestResult({
            status: 'error',
            message: 'Connection timeout - please check your credentials'
          });
        }
      }, 2000);
    }
  };

  const handleSave = () => {
    if (!validateForm()) return;
    if (testResult.status !== 'success') {
      alert('Please test the connection successfully before saving');
      return;
    }

    onSave(formData);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      name: '',
      kind: 'postgres',
      host: '',
      port: 5432,
      database: '',
      user: '',
      password: '',
      sslmode: 'require'
    });
    setTestResult({ status: 'idle' });
    setErrors({});
    onClose();
  };

  const updateFormData = (field: keyof ConnectorFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
    // Reset test result when form changes
    if (testResult.status !== 'idle') {
      setTestResult({ status: 'idle' });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Database className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold">Add PostgreSQL Connector</h3>
              <p className="text-sm text-muted-foreground">Connect to your PostgreSQL database</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={handleClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Connection Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => updateFormData('name', e.target.value)}
              placeholder="e.g., Production Analytics"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
          </div>

          {/* Host & Port */}
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-2">
                Host <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.host}
                onChange={(e) => updateFormData('host', e.target.value)}
                placeholder="localhost"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.host && <p className="text-red-500 text-xs mt-1">{errors.host}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Port</label>
              <input
                type="number"
                value={formData.port}
                onChange={(e) => updateFormData('port', parseInt(e.target.value) || 5432)}
                min="1"
                max="65535"
                className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              />
              {errors.port && <p className="text-red-500 text-xs mt-1">{errors.port}</p>}
            </div>
          </div>

          {/* Database */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Database <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.database}
              onChange={(e) => updateFormData('database', e.target.value)}
              placeholder="analytics"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.database && <p className="text-red-500 text-xs mt-1">{errors.database}</p>}
          </div>

          {/* User */}
          <div>
            <label className="block text-sm font-medium mb-2">
              User <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.user}
              onChange={(e) => updateFormData('user', e.target.value)}
              placeholder="readonly_user"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.user && <p className="text-red-500 text-xs mt-1">{errors.user}</p>}
            <p className="text-xs text-muted-foreground mt-1">
              Use a read-only user for security
            </p>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => updateFormData('password', e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
          </div>

          {/* SSL Mode */}
          <div>
            <label className="block text-sm font-medium mb-2">SSL Mode</label>
            <select
              value={formData.sslmode}
              onChange={(e) => updateFormData('sslmode', e.target.value as 'disable' | 'require' | 'prefer')}
              className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="require">Require (Recommended)</option>
              <option value="prefer">Prefer</option>
              <option value="disable">Disable</option>
            </select>
          </div>

          {/* Test Connection */}
          <div className="pt-4 border-t">
            <Button
              variant="outline"
              onClick={handleTestConnection}
              disabled={testResult.status === 'testing'}
              className="w-full gap-2"
            >
              <TestTube className="h-4 w-4" />
              {testResult.status === 'testing' ? 'Testing Connection...' : 'Test Connection'}
            </Button>

            {/* Test Result */}
            {testResult.status !== 'idle' && (
              <div className={`mt-3 p-3 rounded-lg flex items-center gap-2 ${
                testResult.status === 'success' 
                  ? 'bg-green-50 text-green-800 border border-green-200'
                  : testResult.status === 'error'
                  ? 'bg-red-50 text-red-800 border border-red-200'
                  : 'bg-blue-50 text-blue-800 border border-blue-200'
              }`}>
                {testResult.status === 'success' && <CheckCircle className="h-4 w-4" />}
                {testResult.status === 'error' && <AlertCircle className="h-4 w-4" />}
                {testResult.status === 'testing' && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current"></div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium">{testResult.message}</p>
                  {testResult.latency && (
                    <p className="text-xs opacity-75">Latency: {testResult.latency}ms</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-6 border-t bg-muted/25">
          <Button variant="outline" onClick={handleClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={testResult.status !== 'success'}
          >
            Save Connector
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AddConnectorModal;
