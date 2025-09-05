import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLearningPlan } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import ProgressChart from "@/components/progress-chart";
import { TrendingUp, PieChart } from "lucide-react";

export default function Progress() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/progress/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="loading-spinner w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!currentPlan) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <PieChart className="mx-auto mb-4" size={48} />
        <p>Progress tracking will appear here after creating a plan</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp size={20} />
            <span>Learning Progress</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ProgressChart subtopics={currentPlan.subtopics} />
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Subtopic Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {currentPlan.subtopics.map(subtopic => {
              const completedResources = subtopic.resources.filter(r => r.completed).length;
              const totalResources = subtopic.resources.length;
              const progress = totalResources > 0 ? Math.round((completedResources / totalResources) * 100) : 0;
              
              return (
                <div 
                  key={subtopic.id} 
                  className="flex items-center justify-between p-3 bg-muted rounded-lg"
                  data-testid={`subtopic-progress-${subtopic.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm font-medium">{subtopic.title}</span>
                      {subtopic.completed && (
                        <div className="w-4 h-4 rounded-full bg-green-400 flex items-center justify-center">
                          <svg className="w-2 h-2 text-white" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        </div>
                      )}
                    </div>
                    <div className="w-full bg-border rounded-full h-2">
                      <div 
                        className="progress-bar bg-primary h-2 rounded-full" 
                        style={{ width: `${progress}%` }}
                        data-testid={`progress-bar-${subtopic.id}`}
                      />
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="text-sm font-medium" data-testid={`progress-percent-${subtopic.id}`}>
                      {progress}%
                    </div>
                    <div className="text-xs text-muted-foreground" data-testid={`progress-fraction-${subtopic.id}`}>
                      {completedResources}/{totalResources}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
