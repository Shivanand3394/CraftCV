type Props = {
  onInvestigate: () => void;
  onProposePatch: () => void;
  onRevisePatch: () => void;
  onApplyPatch: () => void;
  revisionNotes: string;
  setRevisionNotes: (value: string) => void;
  isInvestigating: boolean;
  isProposingPatch: boolean;
  isRevisingPatch: boolean;
  isApplyingPatch: boolean;
  applyDisabled: boolean;
};

export default function ActionPanel({
  onInvestigate,
  onProposePatch,
  onRevisePatch,
  onApplyPatch,
  revisionNotes,
  setRevisionNotes,
  isInvestigating,
  isProposingPatch,
  isRevisingPatch,
  isApplyingPatch,
  applyDisabled,
}: Props) {
  return (
    <div className="rounded-2xl border p-4 space-y-3">
      <h2 className="text-lg font-semibold">Actions</h2>

      <button
        onClick={onInvestigate}
        disabled={isInvestigating}
        className="rounded-xl border px-4 py-2 w-full"
      >
        {isInvestigating ? "Investigating..." : "Investigate"}
      </button>

      <button
        onClick={onProposePatch}
        disabled={isProposingPatch}
        className="rounded-xl border px-4 py-2 w-full"
      >
        {isProposingPatch ? "Proposing..." : "Propose Patch"}
      </button>

      <textarea
        value={revisionNotes}
        onChange={(e) => setRevisionNotes(e.target.value)}
        placeholder="Revision notes, e.g. no schema changes, no new dependencies, preserve current save flow..."
        className="w-full min-h-28 rounded-xl border p-3 text-sm"
      />

      <button
        onClick={onRevisePatch}
        disabled={isRevisingPatch}
        className="rounded-xl border px-4 py-2 w-full"
      >
        {isRevisingPatch ? "Revising..." : "Revise Patch"}
      </button>

      <button
        onClick={onApplyPatch}
        disabled={applyDisabled || isApplyingPatch}
        className="rounded-xl border px-4 py-2 w-full"
      >
        {isApplyingPatch ? "Applying..." : "Apply Patch"}
      </button>
    </div>
  );
}