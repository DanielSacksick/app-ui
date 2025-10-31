import { type AuthUser } from "wasp/auth";
import React, { useState, useEffect, useCallback } from 'react';
import { Plus, FolderOpen } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Badge } from "../../components/ui/badge";
import NavBar from "../../client/components/NavBar/NavBar";
import DataAnalystSidebar from "../components/DataAnalystSidebar";
import ChatInterface from "../components/ChatInterface";
import DashboardList from "../components/DashboardList";
import DashboardCard from "../components/DashboardCard";
import type { DataAnalystPageProps, DashboardCardProps } from "../types";

// Using types from ../types.ts

// Mock data for demonstration
const mockDashboards: DashboardCardProps[] = [
  {
    id: "1",
    title: "Sales Performance Q4",
    description: "Quarterly sales analysis with revenue trends and regional breakdown",
    embedUrl: "https://metabase.example.com/embed/dashboard/1",
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000),
    state: "success"
  },
  {
    id: "2", 
    title: "Customer Analytics",
    description: "Customer segmentation and behavior analysis",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
    state: "loading"
  },
  {
    id: "3",
    title: "Financial Overview",
    description: "Monthly financial metrics and KPIs",
    createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
    state: "error",
    error: "Failed to connect to data source"
  }
];

// Navigation items pour le NavBar
const navigationItems = [
  { name: "Insights", to: "/insights" },
  { name: "Dashboards", to: "/dashboards" },
  { name: "Analytics", to: "/analytics" },
  { name: "Connectors", to: "/connectors" },
];

const DataAnalystPage = ({ user }: DataAnalystPageProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true); // Fermée par défaut
  const [selectedDashboard, setSelectedDashboard] = useState<string | null>(null);
  const [dashboards, setDashboards] = useState<DashboardCardProps[]>(mockDashboards);
  const [isCreating, setIsCreating] = useState(false);
    const [hasMessages, setHasMessages] = useState(false); // État pour le mode chat
  const handleMessagesChange = useCallback((value: boolean) => {
    setHasMessages(value);
  }, []);
  
  // Debug: Log state changes
  useEffect(() => {
    console.log('🎭 DataAnalystPage hasMessages changed:', hasMessages);
  }, [hasMessages]);

  const handleDashboardClick = (id: string) => {
    setSelectedDashboard(id);
  };

  const handleCreateDashboard = useCallback((type: 'dashboard' | 'analysis', data: any) => {
    setIsCreating(true);
    // Simulate dashboard creation
    setTimeout(() => {
      const newDashboard: DashboardCardProps = {
        id: `dashboard-${Date.now()}`,
        title: data.title || "New Dashboard",
        description: data.description || "Created from conversation",
        createdAt: new Date(),
        updatedAt: new Date(),
        state: "idle" as const,
        thumbnailUrl: "/public-banner.webp"
      };
      setDashboards(prev => [newDashboard, ...prev]);
      setSelectedDashboard(newDashboard.id);
      setIsCreating(false);
    }, 2000);
  }, [setDashboards, setSelectedDashboard]);

  const handleCreateDashboardFromList = () => {
    handleCreateDashboard('dashboard', {
      title: "New Dashboard",
      description: "Creating dashboard from sidebar..."
    });
  };

  const handleDashboardEdit = (id: string) => {
    console.log("Edit dashboard:", id);
  };

  const handleDashboardDelete = (id: string) => {
    setDashboards(prev => prev.filter(d => d.id !== id));
    if (selectedDashboard === id) {
      setSelectedDashboard(null);
    }
  };

  const handleDashboardShare = (id: string) => {
    console.log("Share dashboard:", id);
  };

  const selectedDashboardData = dashboards.find(d => d.id === selectedDashboard);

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
        
        {/* Main Content Area avec container global */}
        <div className="relative flex flex-1 flex-col overflow-hidden">
          {/* NavBar existant avec animations */}
          <NavBar navigationItems={navigationItems} />

          <main className="flex-1 overflow-hidden">
            {/* Une seule instance de ChatInterface qui change de mode */}
            <div className={hasMessages ? "h-full w-full bg-background" : "min-h-screen w-full bg-background"}>
              {/* Une seule instance de ChatInterface - toujours présente */}
              <div className={hasMessages ? "h-full" : "relative z-10 max-w-7xl mx-auto px-4 lg:px-6"}>
                <section className={hasMessages ? "h-full" : "flex flex-col items-center justify-center text-center py-16"}>
                  <ChatInterface 
                    onArtifactCreate={handleCreateDashboard}
                    onMessagesChange={handleMessagesChange}
                  />
                </section>
              </div>
              
              {!hasMessages && (
                /* Container global pour cohérence - mode landing */
                <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-6">
                  {/* Dashboards section - encore plus d'espace */}
                  <section className="pt-32 pb-24">
                    <div className="mb-3 flex items-center justify-between">
                      <h2 className="text-xl font-semibold">Your Dashboards</h2>
                      <div className="flex items-center gap-2">
                        <Button variant="secondary" className="gap-2">
                          <FolderOpen className="h-4 w-4"/>Open
                        </Button>
                        <Button className="gap-2" onClick={handleCreateDashboardFromList}>
                          <Plus className="h-4 w-4"/>New
                        </Button>
                      </div>
                    </div>

                    {selectedDashboard && selectedDashboardData ? (
                      <div className="mb-6 p-4 border rounded-lg bg-card/50">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-medium">Selected Dashboard</h3>
                          <button 
                            onClick={() => setSelectedDashboard(null)}
                            className="text-sm text-muted-foreground hover:text-foreground"
                          >
                            Close Preview
                          </button>
                        </div>
                        <DashboardCard
                          {...selectedDashboardData}
                          className="max-w-md"
                          onEdit={handleDashboardEdit}
                          onDelete={handleDashboardDelete}
                          onShare={handleDashboardShare}
                        />
                      </div>
                    ) : null}

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {dashboards.map((dashboard) => (
                        <DashboardCard
                          key={dashboard.id}
                          {...dashboard}
                          className="hover:shadow-md transition-shadow cursor-pointer rounded-2xl border-muted"
                          onEdit={handleDashboardEdit}
                          onDelete={handleDashboardDelete}
                          onShare={handleDashboardShare}
                          onClick={() => handleDashboardClick(dashboard.id)}
                        />
                      ))}
                      
                      {isCreating && (
                        <div className="border-2 border-dashed border-muted rounded-2xl p-6 flex items-center justify-center">
                          <div className="text-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                            <p className="text-sm text-muted-foreground">Creating dashboard...</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              )}
            </div>
          </main>
          
        </div>
      </div>
    </div>
  );
};

export default DataAnalystPage;
