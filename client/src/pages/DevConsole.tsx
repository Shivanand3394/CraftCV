import ActiveTaskCard from "@/components/dev-console/ActiveTaskCard";
import ActionPanel from "@/components/dev-console/ActionPanel";
import ResultPanel from "@/components/dev-console/ResultPanel";
import { useDevConsole } from "@/hooks/useDevConsole";

export default function DevConsole() {
  const {
    context,
    result,
    isLoadingContext,
    isInvestigating,
    isProposingPatch,
    revisionNotes,
    setRevisionNotes,
    isRevisingPatch,
    isApplyingPatch,
    investigate,
    proposePatch,
    revisePatch,
    applyPatch,
  } = useDevConsole();

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">CraftCV Dev Console</h1>

      {isLoadingContext ? (
        <p>Loading context...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT COLUMN */}
          <ActiveTaskCard activeTask={context?.activeTask || "No active task loaded."} />

          {/* CENTER COLUMN */}
          <ActionPanel
            onInvestigate={investigate}
            onProposePatch={() => proposePatch()}
            onRevisePatch={revisePatch}
            onApplyPatch={async () => {
              if (result?.type === "propose-patch") {
                const applyResult = await applyPatch(result.proposedChanges ?? []);
                alert(applyResult.message || "Patch applied.");
              }
            }}
            revisionNotes={revisionNotes}
            setRevisionNotes={setRevisionNotes}
            isInvestigating={isInvestigating}
            isProposingPatch={isProposingPatch}
            isRevisingPatch={isRevisingPatch}
            isApplyingPatch={isApplyingPatch}
            applyDisabled={
              result?.type !== "propose-patch" ||
              result?.safetyVerdict === "reject"
            }
          />

          {/* RIGHT COLUMN */}
          <ResultPanel result={result} />

        </div>
      )}
    </div>
  );
}