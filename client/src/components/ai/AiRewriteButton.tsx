import { useState } from "react";
import { Sparkles, Loader2, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAiRewrite } from "@/hooks/use-ai";

interface AiRewriteButtonProps {
  currentText: string;
  context?: string;
  onRewrite: (newText: string) => void;
}

const TONES = [
  { id: 'concise', label: 'Make it Concise' },
  { id: 'recruiter-friendly', label: 'Recruiter Friendly' },
  { id: 'ATS-friendly', label: 'ATS Optimized' },
  { id: 'leadership-focused', label: 'Leadership Focus' },
] as const;

export function AiRewriteButton({ currentText, context, onRewrite }: AiRewriteButtonProps) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const rewrite = useAiRewrite();

  const handleRewrite = async (tone: any) => {
    if (!currentText.trim()) return;
    try {
      const res = await rewrite.mutateAsync({ text: currentText, context, tone });
      setResult(res.rewrittenText);
    } catch (e) {
      console.error(e);
    }
  };

  const handleAccept = () => {
    if (result) {
      onRewrite(result);
      setResult(null);
      setOpen(false);
    }
  };

  const handleCancel = () => {
    setResult(null);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={(o) => {
      setOpen(o);
      if (!o) setResult(null);
    }}>
      <PopoverTrigger asChild>
        <Button 
          type="button" 
          variant="outline" 
          size="sm" 
          className="text-xs h-8 bg-gradient-to-r from-primary/10 to-accent/10 border-primary/20 text-primary hover:border-primary/40 hover:bg-primary/15 transition-all"
        >
          <Sparkles className="w-3 h-3 mr-1.5" />
          AI Enhance
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4 shadow-xl border-border/50 rounded-xl" align="end">
        {!result ? (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm flex items-center text-foreground">
              <Sparkles className="w-4 h-4 mr-2 text-primary" />
              How should we rewrite this?
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {TONES.map((t) => (
                <Button
                  key={t.id}
                  variant="secondary"
                  size="sm"
                  className="text-xs justify-start hover:bg-primary/10 hover:text-primary transition-colors"
                  onClick={() => handleRewrite(t.id)}
                  disabled={rewrite.isPending || !currentText.trim()}
                >
                  {rewrite.isPending ? <Loader2 className="w-3 h-3 animate-spin mr-1.5" /> : null}
                  {t.label}
                </Button>
              ))}
            </div>
            {!currentText.trim() && (
              <p className="text-xs text-destructive mt-2">Please enter some text first.</p>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <h4 className="font-semibold text-sm text-foreground">Suggested Rewrite</h4>
            <div className="bg-muted p-3 rounded-lg text-sm text-foreground/90 max-h-48 overflow-y-auto">
              {result}
            </div>
            <div className="flex gap-2 justify-end pt-2">
              <Button size="sm" variant="ghost" onClick={handleCancel}>
                <X className="w-4 h-4 mr-1" /> Discard
              </Button>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground" onClick={handleAccept}>
                <Check className="w-4 h-4 mr-1" /> Use this
              </Button>
            </div>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
