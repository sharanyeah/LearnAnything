import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { Brain, LayoutDashboard, Plus, Route, BookOpen, TrendingUp, StickyNote, X, List } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { LearningPlan } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isMobile: boolean;
}

const getNavigation = (currentPlanId: string | null) => [
  { path: "/", label: "Dashboard", icon: LayoutDashboard },
  { path: "/create", label: "Create Plan", icon: Plus },
  ...(currentPlanId ? [
    { path: `/plan/${currentPlanId}/roadmap`, label: "Learning Roadmap", icon: Route },
    { path: `/plan/${currentPlanId}/resources`, label: "Resources", icon: BookOpen },
    { path: `/plan/${currentPlanId}/progress`, label: "Progress", icon: TrendingUp },
    { path: `/plan/${currentPlanId}/notes`, label: "Notes", icon: StickyNote },
  ] : [])
];


export default function Sidebar({ isOpen, onClose, isMobile }: SidebarProps) {
  const [location, setLocation] = useLocation();
  
  const { data: allPlans = [] } = useQuery<LearningPlan[]>({
    queryKey: ["/api/learning-plans"],
  });

  const { data: currentPlan } = useQuery<any>({
    queryKey: ["/api/learning-plan/current"],
  });

  const currentPlanId = currentPlan?.id || null;
  const navigation = getNavigation(currentPlanId);

  const setCurrentPlan = async (planId: string) => {
    try {
      await apiRequest("POST", `/api/learning-plan/${planId}/set-current`);
      setLocation(`/plan/${planId}`);
      if (isMobile) {
        onClose();
      }
    } catch (error) {
      console.error("Failed to set current plan:", error);
    }
  };

  return (
    <>
      {}
      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40"
          onClick={onClose}
        />
      )}
      
      {}
      <div className={cn(
        "bg-card border-r border-border w-64 flex-shrink-0 flex flex-col z-50",
        isMobile ? "fixed inset-y-0 left-0" : "relative",
        isMobile && !isOpen && "-translate-x-full",
        "transition-transform duration-300 ease-in-out"
      )}>
        {}
        <div className="p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-lg gradient-bg flex items-center justify-center">
                <Brain className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">Learning AI</h1>
                <p className="text-sm text-muted-foreground">Personal Assistant</p>
              </div>
            </div>
            {isMobile && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={onClose}
                data-testid="button-close-sidebar"
              >
                <X size={20} />
              </Button>
            )}
          </div>
        </div>
        
        {}
        <nav className="flex-1 px-4 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            
            return (
              <Link key={item.path} href={item.path}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start space-x-3 transition-all duration-300 hover-lift",
                    isActive && "bg-primary text-primary-foreground scale-in"
                  )}
                  onClick={isMobile ? onClose : undefined}
                  data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </Button>
              </Link>
            );
          })}
        </nav>
        
        {}
        {allPlans.length > 0 && (
          <div className="p-4 border-t border-border">
            <div className="mb-3">
              <div className="flex items-center space-x-2 text-sm font-medium">
                <List size={16} />
                <span>My Learning Plans</span>
              </div>
            </div>
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {allPlans.map((plan, index) => (
                <button
                  key={plan.id}
                  onClick={() => setCurrentPlan(plan.id)}
                  className={`w-full text-left p-2 rounded text-xs transition-all duration-300 hover-lift ${index < 3 ? 'stagger-fade' : 'fade-in'} ${
                    currentPlanId === plan.id 
                      ? 'bg-primary text-primary-foreground scale-in' 
                      : 'bg-muted hover:bg-accent'
                  }`}
                  data-testid={`plan-selector-${plan.id}`}
                >
                  <div className="font-medium truncate">{plan.topic}</div>
                  <div className={`text-xs ${currentPlanId === plan.id ? 'text-primary-foreground opacity-80' : 'text-muted-foreground'}`}>
                    {plan.duration} days
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
