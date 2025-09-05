import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLearningPlan, useAllLearningPlans } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { Link } from "wouter";
import { 
  GraduationCap, 
  List, 
  CheckCircle, 
  Flame, 
  Calendar,
  Plus,
  Lightbulb,
} from "lucide-react";

export default function Dashboard() {
  const [location, setLocation] = useLocation();
  const { data: allPlans = [] } = useAllLearningPlans();
  const planId = location.match(/\/plan\/([^/]+)/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);

  useEffect(() => {
    if (planId && !isLoading && !currentPlan && allPlans.length > 0) {
      setLocation('/');
    }
  }, [planId, currentPlan, isLoading, allPlans, setLocation]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="loading-spinner w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!currentPlan && allPlans.length > 0) {
    return (
      <div className="space-y-6 fade-in">
        <Card>
          <CardHeader>
            <CardTitle>Your Learning Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {allPlans.map((plan) => {
                const progress = 0; // We'll calculate this when we load the full plan
                return (
                  <Link key={plan.id} href={`/plan/${plan.id}`}>
                    <div className="bg-card border rounded-lg cursor-pointer hover:bg-accent transition-colors">
                      <div className="p-4">
                        <h4 className="font-medium mb-2" data-testid={`plan-card-${plan.id}`}>
                          {plan.topic}
                        </h4>
                        <div className="text-sm text-muted-foreground mb-3">
                          {plan.duration} days
                        </div>
                        <div className="w-full bg-border rounded-full h-2">
                          <div 
                            className="progress-bar bg-primary h-2 rounded-full" 
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {progress}% Complete
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
            <div className="mt-6 text-center">
              <Link href="/create">
                <Button>
                  <Plus className="mr-2" size={16} />
                  Create New Plan
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentPlan && allPlans.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="max-w-md mx-auto">
          <div className="w-24 h-24 rounded-full gradient-bg flex items-center justify-center mx-auto mb-6">
            <GraduationCap className="text-3xl text-white" size={32} />
          </div>
          <h3 className="text-2xl font-bold mb-4">Start Your Learning Journey</h3>
          <p className="text-muted-foreground mb-8">
            Create your first learning plan to get personalized study roadmaps.
          </p>
          <Link href="/create">
            <Button className="bg-primary text-primary-foreground" data-testid="button-create-first-plan">
              <Plus className="mr-2" size={16} />
              Create Learning Plan
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!currentPlan) return null;

  const completedSubtopics = currentPlan.subtopics.filter(s => s.completed).length;
  const totalSubtopics = currentPlan.subtopics.length;
  const overallProgress = totalSubtopics > 0 ? Math.round((completedSubtopics / totalSubtopics) * 100) : 0;
  
  const daysLeft = currentPlan.duration;
  
  const nextSubtopic = currentPlan.subtopics.find(s => !s.completed);
  
  const studyStreak = Math.min(7, Math.max(1, completedSubtopics));

  return (
    <div className="space-y-6 fade-in">
      {}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Subtopics</p>
                <p className="text-2xl font-bold" data-testid="text-total-subtopics">{totalSubtopics}</p>
              </div>
              <List className="text-2xl text-primary" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-400" data-testid="text-completed-subtopics">
                  {completedSubtopics}
                </p>
              </div>
              <CheckCircle className="text-2xl text-green-400" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Study Streak</p>
                <p className="text-2xl font-bold text-orange-400" data-testid="text-study-streak">
                  {studyStreak}
                </p>
              </div>
              <Flame className="text-2xl text-orange-400" size={24} />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Days Left</p>
                <p className="text-2xl font-bold text-blue-400" data-testid="text-days-left">
                  {daysLeft}
                </p>
              </div>
              <Calendar className="text-2xl text-blue-400" size={24} />
            </div>
          </CardContent>
        </Card>
      </div>

      {}
      <Card>
        <CardHeader>
          <CardTitle>Current Learning Topic</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-muted rounded-lg p-4">
            <h4 className="font-medium text-lg" data-testid="text-current-topic">
              {currentPlan.topic}
            </h4>
            <p className="text-muted-foreground text-sm mt-1" data-testid="text-current-subtopic">
              {nextSubtopic ? `Next: ${nextSubtopic.title}` : 'All subtopics completed!'}
            </p>
            <div className="mt-4">
              <div className="flex justify-between text-sm mb-2">
                <span>Progress</span>
                <span data-testid="text-current-progress">{overallProgress}%</span>
              </div>
              <div className="w-full bg-border rounded-full h-2">
                <div 
                  className="progress-bar bg-primary h-2 rounded-full" 
                  style={{ width: `${overallProgress}%` }}
                  data-testid="progress-current-topic"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Link href={`/plan/${currentPlan.id}/roadmap`}>
              <Button variant="outline" className="w-full h-16 flex flex-col items-center space-y-2">
                <Calendar size={20} />
                <span className="text-xs">View Roadmap</span>
              </Button>
            </Link>
            <Link href={`/plan/${currentPlan.id}/resources`}>
              <Button variant="outline" className="w-full h-16 flex flex-col items-center space-y-2">
                <List size={20} />
                <span className="text-xs">Study Resources</span>
              </Button>
            </Link>
            <Link href={`/plan/${currentPlan.id}/progress`}>
              <Button variant="outline" className="w-full h-16 flex flex-col items-center space-y-2">
                <CheckCircle size={20} />
                <span className="text-xs">Track Progress</span>
              </Button>
            </Link>
            <Link href="/create">
              <Button variant="outline" className="w-full h-16 flex flex-col items-center space-y-2">
                <Plus size={20} />
                <span className="text-xs">New Plan</span>
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
