import { useEffect, useState } from "react";
import type { DevConsoleContext, InvestigateResponse } from "@/lib/devConsoleTypes";

export function useDevConsole() {
  const [context, setContext] = useState<DevConsoleContext | null>(null);
  const [investigation, setInvestigation] = useState<InvestigateResponse | null>(null);
  const [isLoadingContext, setIsLoadingContext] = useState(false);
  const [isInvestigating, setIsInvestigating] = useState(false);

  async function loadContext() {
    setIsLoadingContext(true);
    try {
      const res = await fetch("/api/dev-console/context");
      const data = await res.json();
      setContext(data);
    } finally {
      setIsLoadingContext(false);
    }
  }

  async function investigate() {
    setIsInvestigating(true);
    try {
      const res = await fetch("/api/dev-console/investigate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      setInvestigation(data);
    } finally {
      setIsInvestigating(false);
    }
  }

  useEffect(() => {
    loadContext();
  }, []);

  return {
    context,
    investigation,
    isLoadingContext,
    isInvestigating,
    loadContext,
    investigate,
  };
}