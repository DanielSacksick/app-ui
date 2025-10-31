import { type AuthUser } from "wasp/auth";
import React, { useState, useEffect } from 'react';
import { Plus, Database, TestTube, Trash2, Settings, Upload } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import NavBar from "../../client/components/NavBar/NavBar";
import DataAnalystSidebar from "../components/DataAnalystSidebar";
import AddConnectorModal from "../components/AddConnectorModal";
import UploadCSVModal from "../components/UploadCSVModal";
import QuickFileUploadModal from "../components/QuickFileUploadModal";
import type { ConnectorsPageProps, Connector, NavigationItem } from "../types";
import { getUserConnectors, createConnector, deleteConnector } from "wasp/client/operations";

// Using types from ../types.ts

// Types moved to ../types.ts

// Mock data pour démonstration
const mockConnectors: Connector[] = [
  {
    id: "1",
    name: "Production Analytics",
    kind: "postgres",
    host: "prod-db.company.com",
    port: 5432,
    database: "analytics",
    user: "readonly_user",
    status: "connected",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
  },
  {
    id: "2",
    name: "Staging Database",
    kind: "postgres", 
    host: "staging-db.company.com",
    port: 5432,
    database: "staging_data",
    user: "test_user",
    status: "error",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
    error: "Connection timeout"
  }
];

// Navigation items pour le NavBar
const navigationItems = [
  { name: "Insights", to: "/insights" },
  { name: "Dashboards", to: "/dashboards" },
  { name: "Analytics", to: "/analytics" },
  { name: "Connectors", to: "/connectors" },
];

const ConnectorsPage = ({ user }: ConnectorsPageProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [connectors, setConnectors] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showQuickUploadModal, setShowQuickUploadModal] = useState(false);
  const [testingConnector, setTestingConnector] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load connectors on mount
  useEffect(() => {
    loadConnectors();
  }, []);

  const loadConnectors = async () => {
    try {
      setLoading(true);
      const data = await getUserConnectors({});
      setConnectors(data);
    } catch (error) {
      console.error('Failed to load connectors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestConnection = async (id: string) => {
    // TODO: Implement test connection for existing connectors
    alert('Test connection for existing connectors coming soon!');
  };

  const handleDeleteConnector = async (id: string) => {
    if (!confirm('Are you sure you want to delete this connector?')) {
      return;
    }

    try {
      await deleteConnector({ connectorId: id });
      await loadConnectors(); // Reload list
    } catch (error) {
      console.error('Failed to delete connector:', error);
      alert('Failed to delete connector');
    }
  };

  const handleSaveConnector = async (connectorData: any) => {
    try {
      await createConnector({
        name: connectorData.name,
        kind: connectorData.kind,
        config: {
          host: connectorData.host,
          port: connectorData.port,
          database: connectorData.database,
          user: connectorData.user,
          password: connectorData.password,
          sslmode: connectorData.sslmode
        }
      });
      await loadConnectors(); // Reload list
      setShowAddModal(false);
    } catch (error) {
      console.error('Failed to create connector:', error);
      alert('Failed to create connector');
    }
  };

  const getStatusBadge = (connector: any) => {
    // Pour l'instant, tous les connecteurs sauvegardés sont considérés comme "connected"
    return <Badge variant="default" className="bg-green-100 text-green-800 border-green-200">Saved</Badge>;
  };

  return (
    <div className="bg-background text-foreground min-h-screen w-full">
      <div className="flex h-screen overflow-hidden">
        {/* Sidebar */}
        <DataAnalystSidebar 
          sidebarOpen={sidebarOpen} 
          setSidebarOpen={setSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />
        
        {/* Main Content Area */}
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* NavBar */}
          <NavBar navigationItems={navigationItems} />

          <main className="flex-1 overflow-auto">
            <div className="max-w-7xl mx-auto px-4 lg:px-6 py-8">
              {/* Header */}
              <div className="mb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-3xl font-bold">Data Connectors</h1>
                    <p className="text-muted-foreground mt-2">
                      Manage your database connections and data sources
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <div className="relative group">
                      <Button 
                        variant="outline"
                        className="gap-2" 
                        onClick={() => setShowUploadModal(true)}
                        disabled={connectors.length === 0}
                      >
                        <Upload className="h-4 w-4" />
                        Upload CSV
                      </Button>
                      {connectors.length === 0 && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-sm rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                          Add a connector first to upload CSV files
                          <div className="absolute top-full left-1/2 -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-900"></div>
                        </div>
                      )}
                    </div>
                    <Button 
                      className="gap-2" 
                      onClick={() => setShowAddModal(true)}
                    >
                      <Plus className="h-4 w-4" />
                      Add Connector
                    </Button>
                  </div>
                </div>
              </div>

              {/* Quick File Upload Section */}
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6 mb-8">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Quick File Upload
                    </h3>
                    <p className="text-sm text-gray-600 mb-4">
                      Upload CSV, Excel, or other data files directly. Files will be stored and can be connected to databases later.
                    </p>
                    <div className="flex gap-3">
                      <Button 
                        className="gap-2"
                        onClick={() => setShowQuickUploadModal(true)}
                      >
                        <Upload className="h-4 w-4" />
                        Upload Files
                      </Button>
                      <Button 
                        variant="outline"
                        className="gap-2"
                        onClick={() => {/* TODO: Navigate to files page */}}
                      >
                        View Uploaded Files
                      </Button>
                    </div>
                  </div>
                  <div className="hidden md:block">
                    <div className="w-24 h-24 bg-blue-100 rounded-lg flex items-center justify-center">
                      <Upload className="h-12 w-12 text-blue-600" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-card border rounded-lg p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Database className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">PostgreSQL</p>
                      <p className="text-2xl font-bold">
                        {connectors.filter(c => c.kind === 'postgres').length}
                      </p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-card border rounded-lg p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Database className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Connectors</p>
                      <p className="text-2xl font-bold">{connectors.length}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-card border rounded-lg p-6">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Database className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Recent</p>
                      <p className="text-2xl font-bold">
                        {connectors.filter(c => {
                          const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                          return new Date(c.createdAt) > dayAgo;
                        }).length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Connectors Table */}
              <div className="bg-card border rounded-lg">
                <div className="p-6 border-b">
                  <h2 className="text-xl font-semibold">Your Connectors</h2>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b bg-muted/50">
                      <tr>
                        <th className="text-left p-4 font-medium">Name</th>
                        <th className="text-left p-4 font-medium">Type</th>
                        <th className="text-left p-4 font-medium">Host</th>
                        <th className="text-left p-4 font-medium">Database</th>
                        <th className="text-left p-4 font-medium">Status</th>
                        <th className="text-left p-4 font-medium">Last Updated</th>
                        <th className="text-left p-4 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {connectors.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="text-center p-12 text-muted-foreground">
                            <Database className="h-16 w-16 mx-auto mb-4 opacity-50" />
                            <p className="text-lg font-medium mb-2">No connectors yet</p>
                            <p className="mb-4">Add your first database connection to get started</p>
                            <div className="flex flex-col items-center gap-3 mt-6">
                              <Button 
                                onClick={() => setShowAddModal(true)}
                                className="gap-2"
                              >
                                <Plus className="h-4 w-4" />
                                Add Your First Connector
                              </Button>
                              <p className="text-sm text-gray-500">
                                Once added, you'll be able to upload CSV files directly to your database
                              </p>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        connectors.map((connector) => (
                          <tr key={connector.id} className="border-b hover:bg-muted/25">
                            <td className="p-4">
                              <div className="font-medium">{connector.name}</div>
                            </td>
                            <td className="p-4">
                              <Badge variant="outline" className="capitalize">
                                {connector.kind}
                              </Badge>
                            </td>
                            <td className="p-4 font-mono text-sm">
                              {connector.config?.host || 'N/A'}:{connector.config?.port || 'N/A'}
                            </td>
                            <td className="p-4 font-mono text-sm">{connector.config?.database || 'N/A'}</td>
                            <td className="p-4">{getStatusBadge(connector)}</td>
                            <td className="p-4 text-sm text-muted-foreground">
                              {new Date(connector.updatedAt).toLocaleDateString()}
                            </td>
                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleTestConnection(connector.id)}
                                  disabled={testingConnector === connector.id}
                                  className="gap-1"
                                >
                                  <TestTube className="h-3 w-3" />
                                  {testingConnector === connector.id ? 'Testing...' : 'Test'}
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="gap-1"
                                >
                                  <Settings className="h-3 w-3" />
                                  Edit
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleDeleteConnector(connector.id)}
                                  className="gap-1 text-red-600 hover:text-red-700"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  Delete
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Connector Modal */}
              <AddConnectorModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onSave={handleSaveConnector}
              />

              {/* Upload CSV Modal */}
              <UploadCSVModal
                isOpen={showUploadModal}
                onClose={() => setShowUploadModal(false)}
                connectors={connectors}
                onSuccess={loadConnectors}
              />

              {/* Quick File Upload Modal */}
              <QuickFileUploadModal
                isOpen={showQuickUploadModal}
                onClose={() => setShowQuickUploadModal(false)}
                onSuccess={() => {
                  // TODO: Refresh files list
                  console.log('Files uploaded successfully');
                }}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
};

export default ConnectorsPage;
