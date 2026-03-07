type Props = {
  onInvestigate: () => void;
  isInvestigating: boolean;
};

export default function ActionPanel({ onInvestigate, isInvestigating }: Props) {
  return (
    <div className="rounded-2xl border p-4">
      <h2 className="text-lg font-semibold mb-3">Actions</h2>
      <button
        onClick={onInvestigate}
        disabled={isInvestigating}
        className="rounded-xl border px-4 py-2"
      >
        {isInvestigating ? "Investigating..." : "Investigate"}
      </button>
    </div>
  );
}