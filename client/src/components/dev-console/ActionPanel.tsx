type Props = {
  onInvestigate: () => void;
  onProposePatch: () => void;
  isInvestigating: boolean;
  isProposingPatch: boolean;
};

export default function ActionPanel({
  onInvestigate,
  onProposePatch,
  isInvestigating,
  isProposingPatch,
}: Props) {
  return (
    <div className="rounded-2xl border p-4 space-y-3">
      <h2 className="text-lg font-semibold mb-3">Actions</h2>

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
    </div>
  );
}