import { useEffect, useState } from "react";
import type {
  DevConsoleContext,
  DevConsoleResult,
  InvestigateResponse,
  PatchProposalResponse,
} from "@/lib/devConsoleTypes";

export function useDevConsole() {
  const [context, setContext] = useState<DevConsoleContext | null>(null);
  const [result, setResult] = useState<DevConsoleResult>(null);
  const [isLoadingContext, setIsLoadingContext] = useState(false);
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [isProposingPatch, setIsProposingPatch] = useState(false);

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
      const data: InvestigateResponse = await res.json();
      setResult(data);
    } finally {
      setIsInvestigating(false);
    }
  }

  async function proposePatch(observedBehavior?: string) {
    setIsProposingPatch(true);
    try {
      const res = await fetch("/api/dev-console/propose-patch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ observedBehavior }),
      });
      const data: PatchProposalResponse = await res.json();
      setResult(data);
    } finally {
      setIsProposingPatch(false);
    }
  }

  useEffect(() => {
    loadContext();
  }, []);

  return {
    context,
    result,
    isLoadingContext,
    isInvestigating,
    isProposingPatch,
    loadContext,
    investigate,
    proposePatch,
  };
}