type Props = {
  activeTask: string;
};

export default function ActiveTaskCard({ activeTask }: Props) {
  return (
    <div className="rounded-2xl border p-4">
      <h2 className="text-lg font-semibold mb-2">Active Task</h2>
      <pre className="whitespace-pre-wrap text-sm">{activeTask}</pre>
    </div>
  );
}