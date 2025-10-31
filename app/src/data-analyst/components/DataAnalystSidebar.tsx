import {
  BarChart3,
  ChevronDown,
  ChevronRight,
  Database,
  FileText,
  FolderOpen,
  Home,
  Menu,
  Plus,
  Plug,
  Users,
  X,
} from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "../../lib/utils";
import { Button } from "../../components/ui/button";
import { Separator } from "../../components/ui/separator";

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (arg: boolean) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (arg: boolean) => void;
}

interface NavigationItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: string;
}

interface SectionItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
  children?: SubSectionItem[];
}

interface SubSectionItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
}

const navigationItems: NavigationItem[] = [
  { id: 'insights', label: 'Insights', icon: Home, href: '/insights' },
  { id: 'analysis', label: 'Analysis', icon: FileText, href: '/analysis' },
  { id: 'connectors', label: 'Connectors', icon: Plug, href: '/connectors' },
];

const sections: SectionItem[] = [
  { id: 'dashboards', label: 'Dashboards', icon: BarChart3, count: 12 },
];

const DataAnalystSidebar = ({ 
  sidebarOpen, 
  setSidebarOpen, 
  sidebarCollapsed, 
  setSidebarCollapsed 
}: SidebarProps) => {
  const location = useLocation();
  const { pathname } = location;
  const [expandedSections, setExpandedSections] = useState<string[]>(['knowledge']);

  const toggleSection = (sectionId: string) => {
    setExpandedSections(prev => 
      prev.includes(sectionId) 
        ? prev.filter(id => id !== sectionId)
        : [...prev, sectionId]
    );
  };

  const trigger = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLDivElement>(null);

  // Close sidebar on click outside (mobile)
  useEffect(() => {
    const clickHandler = ({ target }: MouseEvent) => {
      if (!sidebar.current || !trigger.current) return;
      if (
        !sidebarOpen ||
        sidebar.current.contains(target as Node) ||
        trigger.current.contains(target as Node)
      )
        return;
      setSidebarOpen(false);
    };
    document.addEventListener("click", clickHandler);
    return () => document.removeEventListener("click", clickHandler);
  }, [sidebarOpen, setSidebarOpen]);

  // Close sidebar on Escape key
  useEffect(() => {
    const keyHandler = ({ keyCode }: KeyboardEvent) => {
      if (!sidebarOpen || keyCode !== 27) return;
      setSidebarOpen(false);
    };
    document.addEventListener("keydown", keyHandler);
    return () => document.removeEventListener("keydown", keyHandler);
  }, [sidebarOpen, setSidebarOpen]);

  // Persist sidebar collapsed state
  useEffect(() => {
    const stored = localStorage.getItem("sidebar-collapsed");
    if (stored !== null) {
      setSidebarCollapsed(stored === "true");
    }
  }, [setSidebarCollapsed]);

  useEffect(() => {
    localStorage.setItem("sidebar-collapsed", sidebarCollapsed.toString());
  }, [sidebarCollapsed]);

  return (
    <>
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        ref={sidebar}
        className={cn(
          "fixed left-0 top-0 z-30 h-screen bg-card border-r border-border transition-all duration-300 ease-in-out lg:static lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
          sidebarCollapsed ? "w-16" : "w-72"
        )}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-border">
          {!sidebarCollapsed && (
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded bg-primary flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-lg font-semibold">Data Copilot</span>
            </div>
          )}
          
          {/* Mobile close button */}
          <Button
            ref={trigger}
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>

          {/* Desktop collapse button */}
          <Button
            variant="ghost"
            size="sm"
            className="hidden lg:flex"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>

        {/* Navigation */}
        <div className="flex flex-col h-full p-4 space-y-6">
          {/* Primary Navigation */}
          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <NavLink
                  key={item.id}
                  to={item.href}
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive 
                      ? "bg-primary text-primary-foreground" 
                      : "text-muted-foreground hover:text-foreground hover:bg-accent",
                    sidebarCollapsed && "justify-center px-2"
                  )}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <Icon className="h-5 w-5 flex-shrink-0" />
                  {!sidebarCollapsed && (
                    <>
                      <span>{item.label}</span>
                      {item.badge && (
                        <span className="ml-auto bg-accent text-accent-foreground px-2 py-0.5 rounded-full text-xs">
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>

          <Separator />

          {/* Sections */}
          <div className="space-y-4">
            {!sidebarCollapsed && (
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Workspace
              </h3>
            )}
            
            <nav className="space-y-2">
              {sections.map((section) => {
                const Icon = section.icon;
                const isExpanded = expandedSections.includes(section.id);
                const hasChildren = section.children && section.children.length > 0;
                
                return (
                  <div key={section.id} className="space-y-1">
                    <button
                      className={cn(
                        "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left",
                        "text-muted-foreground hover:text-foreground hover:bg-accent",
                        sidebarCollapsed && "justify-center px-2"
                      )}
                      title={sidebarCollapsed ? section.label : undefined}
                      onClick={() => hasChildren && toggleSection(section.id)}
                    >
                      <Icon className="h-5 w-5 flex-shrink-0" />
                      {!sidebarCollapsed && (
                        <>
                          <span>{section.label}</span>
                          <div className="ml-auto flex items-center gap-2">
                            {section.count !== undefined && (
                              <span className="text-xs text-muted-foreground">
                                {section.count}
                              </span>
                            )}
                            {hasChildren && (
                              isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )
                            )}
                          </div>
                        </>
                      )}
                    </button>
                    
                    {/* Children */}
                    {hasChildren && isExpanded && !sidebarCollapsed && (
                      <div className="ml-6 space-y-1">
                        {section.children!.map((child) => {
                          const ChildIcon = child.icon;
                          const isChildActive = pathname === child.href;
                          
                          return (
                            <NavLink
                              key={child.id}
                              to={child.href}
                              className={cn(
                                "flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                isChildActive 
                                  ? "bg-primary text-primary-foreground" 
                                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
                              )}
                            >
                              <ChildIcon className="h-4 w-4 flex-shrink-0" />
                              <span>{child.label}</span>
                            </NavLink>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Footer */}
          <div className="mt-auto">
            {!sidebarCollapsed && (
              <div className="p-3 bg-accent/50 rounded-lg">
                <p className="text-xs text-muted-foreground">
                  Ready to analyze your data with AI
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default DataAnalystSidebar;
