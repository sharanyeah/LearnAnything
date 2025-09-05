import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useLearningPlan } from "@/hooks/use-learning-plan";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Note } from "@shared/schema";
import { Save, StickyNote, Trash2 } from "lucide-react";

export default function Notes() {
  const [location] = useLocation();
  const planId = location.match(/\/plan\/([^/]+)\/notes/)?.[1];
  const [quickNote, setQuickNote] = useState("");
  const { data: currentPlan } = useLearningPlan(planId);
  const queryClient = useQueryClient();

  const { data: notes = [], isLoading } = useQuery<Note[]>({
    queryKey: ["/api/note", currentPlan?.id],
    enabled: !!currentPlan?.id,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (content: string) => {
      const response = await apiRequest("POST", "/api/note", {
        planId: currentPlan?.id,
        content,
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/note", currentPlan?.id] });
      setQuickNote("");
    },
  });

  const deleteNoteMutation = useMutation({
    mutationFn: async (noteId: string) => {
      await apiRequest("DELETE", `/api/note/${noteId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/note", currentPlan?.id] });
    },
  });

  const saveNote = () => {
    if (!quickNote.trim()) return;
    createNoteMutation.mutate(quickNote.trim());
  };

  const deleteNote = (noteId: string) => {
    if (confirm("Are you sure you want to delete this note?")) {
      deleteNoteMutation.mutate(noteId);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="loading-spinner w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 fade-in">
      <Card>
        <CardHeader>
          <CardTitle>Learning Notes</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label htmlFor="quick-note">Quick Note</Label>
              <Textarea
                id="quick-note"
                className="h-32 resize-none mt-2"
                placeholder="Write your thoughts, insights, or questions..."
                value={quickNote}
                onChange={(e) => setQuickNote(e.target.value)}
                data-testid="textarea-quick-note"
              />
            </div>
            <Button 
              onClick={saveNote} 
              disabled={!quickNote.trim() || createNoteMutation.isPending}
              data-testid="button-save-note"
            >
              <Save className="mr-2" size={16} />
              {createNoteMutation.isPending ? "Saving..." : "Save Note"}
            </Button>
          </div>
          
          <div className="mt-8">
            <h4 className="text-lg font-medium mb-4">Saved Notes</h4>
            <div className="space-y-3" data-testid="container-saved-notes">
              {notes.length > 0 ? (
                notes.map(note => (
                  <div key={note.id} className="bg-muted rounded-lg p-4" data-testid={`note-${note.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-muted-foreground">
                        {new Date(note.createdAt!).toLocaleString()}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteNote(note.id)}
                        className="text-red-400 hover:text-red-300"
                        data-testid={`button-delete-note-${note.id}`}
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                    <p className="text-sm whitespace-pre-wrap">{note.content}</p>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <StickyNote className="mx-auto mb-4" size={48} />
                  <p>Your notes will appear here</p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
