import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CompleteLearningPlan, InsertLearningPlan, LearningPlan } from "@shared/schema";
import { useLocalStorageWithSync } from "./use-local-storage";
import { useLocation } from "wouter";

export function useLearningPlan(planId?: string) {
  const [location] = useLocation();
  const pathPlanId = location.match(/\/plan\/([^/]+)/)?.[1];
  const actualPlanId = planId || pathPlanId;
  
  return useQuery<CompleteLearningPlan | null>({
    queryKey: actualPlanId ? ["/api/learning-plan", actualPlanId] : ["/api/learning-plan/current"],
    queryFn: async () => {
      if (actualPlanId) {
        const response = await fetch(`/api/learning-plan/${actualPlanId}`);
        if (!response.ok) return null;
        return response.json();
      } else {
        const response = await fetch('/api/learning-plan/current');
        if (!response.ok) return null;
        return response.json();
      }
    },
  });
}

export function useAllLearningPlans() {
  const apiQuery = useQuery<LearningPlan[]>({
    queryKey: ["/api/learning-plans"],
  });
  
  const [localPlans, setLocalPlans] = useLocalStorageWithSync<LearningPlan>(
    'learning-plans',
    [],
    apiQuery.data
  );
  
  return {
    ...apiQuery,
    data: localPlans.length > 0 ? localPlans : (apiQuery.data || [])
  };
}

export function useCreateLearningPlan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertLearningPlan) => {
      const response = await apiRequest("POST", "/api/learning-plan", data);
      const newPlan = await response.json();
      
      try {
        const existingPlans = JSON.parse(localStorage.getItem('learning-plans') || '[]');
        const updatedPlans = [...existingPlans, newPlan];
        localStorage.setItem('learning-plans', JSON.stringify(updatedPlans));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
      
      return newPlan;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plans"] });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plan/current"] });
    },
  });
}

export function useUpdateLearningPlan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CompleteLearningPlan> }) => {
      const response = await apiRequest("PATCH", `/api/learning-plan/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plan/current"] });
    },
  });
}

export function useUpdateSubtopic() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/subtopic/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plan/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plan"] });
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      const response = await apiRequest("PATCH", `/api/resource/${id}`, updates);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plan/current"] });
      queryClient.invalidateQueries({ queryKey: ["/api/learning-plan"] });
    },
  });
}
