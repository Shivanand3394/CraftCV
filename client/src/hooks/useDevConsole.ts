import { useEffect, useState } from "react";
import type {
  DevConsoleContext,
  DevConsoleResult,
  InvestigateResponse,
  PatchProposalResponse,
  ApplyPatchResponse,
} from "@/lib/devConsoleTypes";

export function useDevConsole() {
  const [context, setContext] = useState<DevConsoleContext | null>(null);
  const [result, setResult] = useState<DevConsoleResult>(null);
  const [isLoadingContext, setIsLoadingContext] = useState(false);
  const [isInvestigating, setIsInvestigating] = useState(false);
  const [isProposingPatch, setIsProposingPatch] = useState(false);
  const [revisionNotes, setRevisionNotes] = useState("");
  const [isRevisingPatch, setIsRevisingPatch] = useState(false);
  const [isApplyingPatch, setIsApplyingPatch] = useState(false);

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

  async function revisePatch() {
    setIsRevisingPatch(true);
    try {
      const res = await fetch("/api/dev-console/revise-patch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ revisionNotes }),
      });
      const data: PatchProposalResponse = await res.json();
      setResult(data);
    } finally {
      setIsRevisingPatch(false);
    }
  }

  async function applyPatch(proposedChanges: any[]) {
    setIsApplyingPatch(true);
    try {
      const res = await fetch("/api/dev-console/apply-patch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proposedChanges }),
      });
      return (await res.json()) as ApplyPatchResponse;
    } finally {
      setIsApplyingPatch(false);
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
    revisionNotes,
    setRevisionNotes,
    isRevisingPatch,
    isApplyingPatch,
    loadContext,
    investigate,
    proposePatch,
    revisePatch,
    applyPatch,
  };
}