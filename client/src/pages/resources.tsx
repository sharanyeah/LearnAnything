import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useLearningPlan, useUpdateSubtopic, useUpdateResource } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { ExternalLink, Play, BookOpen } from "lucide-react";
import { useState } from "react";

export default function Resources() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/resources/)?.[1];
  const { data: currentPlan, isLoading } = useLearningPlan(planId);
  const updateSubtopic = useUpdateSubtopic();
  const updateResource = useUpdateResource();
  const [notesChanges, setNotesChanges] = useState<Record<string, string>>({});

  const handleSubtopicToggle = (subtopicId: string, completed: boolean) => {
    updateSubtopic.mutate({
      id: subtopicId,
      updates: { completed },
    });
  };

  const handleResourceToggle = (resourceId: string, completed: boolean) => {
    updateResource.mutate({
      id: resourceId,
      updates: { completed },
    });
  };

  const handleNotesChange = (subtopicId: string, notes: string) => {
    setNotesChanges(prev => ({ ...prev, [subtopicId]: notes }));
  };

  const saveNotes = (subtopicId: string) => {
    const notes = notesChanges[subtopicId];
    if (notes !== undefined) {
      updateSubtopic.mutate({
        id: subtopicId,
        updates: { notes },
      });
      setNotesChanges(prev => {
        const { [subtopicId]: _, ...rest } = prev;
        return rest;
      });
    }
  };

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
        <BookOpen className="mx-auto mb-4" size={48} />
        <p>Your learning resources will appear here after creating a plan</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <Card>
        <CardHeader>
          <CardTitle>Learning Resources</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {currentPlan.subtopics.map(subtopic => (
              <div key={subtopic.id} className="bg-muted rounded-lg p-4" data-testid={`subtopic-resources-${subtopic.id}`}>
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium">{subtopic.title}</h4>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      checked={Boolean(subtopic.completed)}
                      onCheckedChange={(checked) => 
                        handleSubtopicToggle(subtopic.id, Boolean(checked))
                      }
                      data-testid={`checkbox-subtopic-${subtopic.id}`}
                    />
                    <span className="text-sm text-muted-foreground">Mark as completed</span>
                  </div>
                </div>
                
                <p className="text-sm text-muted-foreground mb-4">{subtopic.description}</p>
                
                <div className="space-y-2 mb-4">
                  {subtopic.resources.map(resource => (
                    <div 
                      key={resource.id} 
                      className="flex items-center space-x-3 p-2 bg-background rounded"
                      data-testid={`resource-${resource.id}`}
                    >
                      <Checkbox
                        checked={Boolean(resource.completed)}
                        onCheckedChange={(checked) => 
                          handleResourceToggle(resource.id, Boolean(checked))
                        }
                        data-testid={`checkbox-resource-${resource.id}`}
                      />
                      <div className="flex-1">
                        <a 
                          href={resource.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className={`text-sm font-medium text-blue-400 hover:text-blue-300 ${
                            resource.completed ? 'line-through' : ''
                          }`}
                          data-testid={`link-resource-${resource.id}`}
                        >
                          {resource.title}
                        </a>
                        <p className="text-xs text-muted-foreground">{resource.description}</p>
                      </div>
                      {resource.type === 'video' ? (
                        <Play className="text-muted-foreground" size={16} />
                      ) : (
                        <ExternalLink className="text-muted-foreground" size={16} />
                      )}
                    </div>
                  ))}
                </div>
                
                <div>
                  <Label htmlFor={`notes-${subtopic.id}`} className="block text-sm font-medium mb-2">
                    Notes
                  </Label>
                  <Textarea
                    id={`notes-${subtopic.id}`}
                    className="resize-none"
                    rows={2}
                    placeholder="Add your notes about this subtopic..."
                    value={notesChanges[subtopic.id] ?? subtopic.notes ?? ''}
                    onChange={(e) => handleNotesChange(subtopic.id, e.target.value)}
                    data-testid={`textarea-notes-${subtopic.id}`}
                  />
                  {notesChanges[subtopic.id] !== undefined && (
                    <Button 
                      size="sm" 
                      className="mt-2"
                      onClick={() => saveNotes(subtopic.id)}
                      data-testid={`button-save-notes-${subtopic.id}`}
                    >
                      Save Notes
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
