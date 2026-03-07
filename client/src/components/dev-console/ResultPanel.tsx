import type { InvestigateResponse } from "@/lib/devConsoleTypes";

type Props = {
  result: InvestigateResponse | null;
};

export default function ResultPanel({ result }: Props) {
  return (
    <div className="rounded-2xl border p-4">
      <h2 className="text-lg font-semibold mb-3">Result</h2>

      {!result ? (
        <p className="text-sm">No result yet.</p>
      ) : (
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
      )}
    </div>
  );
}