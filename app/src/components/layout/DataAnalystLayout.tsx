import { FC, ReactNode, useState } from "react";
import { type AuthUser } from "wasp/auth";
import { cn } from "../../lib/utils";
import DataAnalystHeader from "./DataAnalystHeader";
import DataAnalystSidebar from "../../data-analyst/components/DataAnalystSidebar";

interface Props {
  user: AuthUser;
  children?: ReactNode;
}

const DataAnalystLayout: FC<Props> = ({ children, user }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="bg-background text-foreground min-h-screen">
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
          {/* Header */}
          <DataAnalystHeader
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
            sidebarCollapsed={sidebarCollapsed}
            setSidebarCollapsed={setSidebarCollapsed}
            user={user}
          />
          
          {/* Main Content */}
          <main className="flex-1 overflow-hidden">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
};

export default DataAnalystLayout;
