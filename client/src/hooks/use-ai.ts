import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";

export function useAiRewrite() {
  return useMutation({
    mutationFn: async (data: { text: string; context?: string; tone?: 'concise' | 'recruiter-friendly' | 'ATS-friendly' | 'leadership-focused' }) => {
      const res = await fetch(api.ai.rewrite.path, {
        method: api.ai.rewrite.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to rewrite text");
      return api.ai.rewrite.responses[200].parse(await res.json());
    },
  });
}

export function useAiExtractJob() {
  return useMutation({
    mutationFn: async (data: { emailContent: string }) => {
      const res = await fetch(api.ai.extractJobFromEmail.path, {
        method: api.ai.extractJobFromEmail.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to extract job");
      return api.ai.extractJobFromEmail.responses[200].parse(await res.json());
    },
  });
}
