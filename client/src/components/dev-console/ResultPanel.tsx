import type { DevConsoleResult } from "@/lib/devConsoleTypes";

type Props = {
  result: DevConsoleResult;
};

export default function ResultPanel({ result }: Props) {
  return (
    <div className="rounded-2xl border p-4">
      <h2 className="text-lg font-semibold mb-3">Result</h2>

      {!result ? (
        <p className="text-sm">No result yet.</p>
      ) : result.type === "investigate" ? (
        <div className="space-y-4 text-sm">
          <p>{result.reply}</p>

          <div>
            <h3 className="font-medium">Affected Layers</h3>
            <ul className="list-disc pl-5">
              {result.affectedLayers.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-medium">Likely Files</h3>
            <ul className="list-disc pl-5">
              {result.likelyFiles.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-medium">Next Step</h3>
            <p>{result.nextStep}</p>
          </div>

          <div>
            <h3 className="font-medium">Risks</h3>
            <ul className="list-disc pl-5">
              {result.risks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-sm">
          <p>{result.reply}</p>

          <div>
            <h3 className="font-medium">Files to Change</h3>
            <ul className="list-disc pl-5">
              {result.filesToChange.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-medium">Rationale</h3>
            <ul className="list-disc pl-5">
              {result.rationale.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-medium">Validation Steps</h3>
            <ul className="list-disc pl-5">
              {result.validationSteps.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-medium">Risks</h3>
            <ul className="list-disc pl-5">
              {result.risks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
