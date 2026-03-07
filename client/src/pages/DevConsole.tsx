import ActiveTaskCard from "@/components/dev-console/ActiveTaskCard";
import ActionPanel from "@/components/dev-console/ActionPanel";
import ResultPanel from "@/components/dev-console/ResultPanel";
import { useDevConsole } from "@/hooks/useDevConsole";

export default function DevConsole() {
  const {
    context,
    investigation,
    isLoadingContext,
    isInvestigating,
    investigate,
  } = useDevConsole();

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold">CraftCV Dev Console</h1>

      {isLoadingContext ? (
        <p>Loading context...</p>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <ActiveTaskCard activeTask={context?.activeTask || "No active task loaded."} />
          </div>

          <div className="lg:col-span-1">
            <ActionPanel onInvestigate={investigate} isInvestigating={isInvestigating} />
          </div>

          <div className="lg:col-span-1">
            <ResultPanel result={investigation} />
          </div>
        </div>
      )}
    </div>
  );
}