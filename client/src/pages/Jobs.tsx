import { useState } from "react";
import { format } from "date-fns";
import { AppLayout } from "@/components/layout/AppLayout";
import { useJobs, useCreateJob, useUpdateJob, useDeleteJob } from "@/hooks/use-jobs";
import { useAiExtractJob } from "@/hooks/use-ai";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Mail, Plus, MapPin, Building, Calendar, Link as LinkIcon, Trash2, Loader2, GripVertical } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const STATUSES = ['saved', 'applied', 'interviewing', 'offered', 'rejected'] as const;

export default function JobsPage() {
  const { data: jobs, isLoading } = useJobs();
  const createJob = useCreateJob();
  const updateJob = useUpdateJob();
  const deleteJob = useDeleteJob();
  const extractJob = useAiExtractJob();
  const { toast } = useToast();

  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [emailContent, setEmailContent] = useState("");
  
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<any>({
    company: "", role: "", status: "saved", dateApplied: "", source: "", notes: ""
  });

  const handleAiExtract = async () => {
    if (!emailContent.trim()) return;
    try {
      const extracted = await extractJob.mutateAsync({ emailContent });
      setFormData({
        company: extracted.company || "",
        role: extracted.role || "",
        status: "applied", // Assume applied if from email
        dateApplied: format(new Date(), 'yyyy-MM-dd'),
        source: extracted.source || "",
        notes: extracted.notes || ""
      });
      setIsAiDialogOpen(false);
      setEmailContent("");
      setIsFormOpen(true);
      toast({ title: "Information extracted successfully!" });
    } catch (e) {
      toast({ title: "Failed to extract job information.", variant: "destructive" });
    }
  };

  const handleSaveJob = async () => {
    try {
      if (formData.id) {
        await updateJob.mutateAsync({ id: formData.id, ...formData });
        toast({ title: "Job updated." });
      } else {
        await createJob.mutateAsync(formData);
        toast({ title: "Job added." });
      }
      setIsFormOpen(false);
    } catch (e) {
      toast({ title: "Error saving job.", variant: "destructive" });
    }
  };

  const handleStatusChange = async (id: number, newStatus: string) => {
    try {
      await updateJob.mutateAsync({ id, status: newStatus });
    } catch (e) {
      toast({ title: "Failed to update status.", variant: "destructive" });
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Job Tracker</h1>
            <p className="text-muted-foreground mt-2">Organize your job hunt pipeline.</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setIsAiDialogOpen(true)} className="border-primary/20 text-primary hover:bg-primary/10 bg-card shadow-sm hover-elevate">
              <Mail className="w-4 h-4 mr-2" /> Import from Email
            </Button>
            <Button onClick={() => { setFormData({ company: "", role: "", status: "saved" }); setIsFormOpen(true); }} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover-elevate">
              <Plus className="w-4 h-4 mr-2" /> Add Job
            </Button>
          </div>
        </div>

        {/* Kanban Board */}
        <div className="flex gap-6 overflow-x-auto pb-8 snap-x pt-4">
          {STATUSES.map(status => {
            const columnJobs = jobs?.filter(j => j.status === status) || [];
            
            return (
              <div key={status} className="flex-none w-[320px] snap-center bg-card/50 rounded-2xl p-4 border border-border/50 flex flex-col h-[calc(100vh-220px)]">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="font-semibold capitalize text-foreground flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-2 ${
                      status === 'saved' ? 'bg-slate-400' :
                      status === 'applied' ? 'bg-blue-500' :
                      status === 'interviewing' ? 'bg-amber-500' :
                      status === 'offered' ? 'bg-green-500' : 'bg-red-500'
                    }`} />
                    {status}
                  </h3>
                  <span className="bg-background text-muted-foreground text-xs py-0.5 px-2 rounded-full border border-border">
                    {columnJobs.length}
                  </span>
                </div>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                  {isLoading ? (
                    <div className="h-24 bg-muted/50 rounded-xl animate-pulse" />
                  ) : columnJobs.map(job => (
                    <Card key={job.id} className="p-4 rounded-xl shadow-sm border border-border hover:border-primary/30 transition-all bg-card cursor-default group relative hover-elevate">
                      <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="ghost" size="icon" className="h-6 w-6 text-muted-foreground hover:text-destructive" onClick={() => deleteJob.mutate(job.id)}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      
                      <div className="pr-6 cursor-pointer" onClick={() => { setFormData(job); setIsFormOpen(true); }}>
                        <h4 className="font-bold text-sm text-foreground mb-1 leading-tight">{job.role}</h4>
                        <div className="flex items-center text-xs text-muted-foreground font-medium mb-3">
                          <Building className="w-3 h-3 mr-1" /> {job.company}
                        </div>
                        
                        {job.dateApplied && (
                          <div className="flex items-center text-xs text-muted-foreground/80 mb-2">
                            <Calendar className="w-3 h-3 mr-1" /> {format(new Date(job.dateApplied), "MMM d, yyyy")}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 pt-3 border-t border-border/50">
                        <Select value={job.status} onValueChange={(val) => handleStatusChange(job.id, val)}>
                          <SelectTrigger className="h-7 text-xs border-none bg-secondary/50 hover:bg-secondary focus:ring-0">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {STATUSES.map(s => <SelectItem key={s} value={s} className="text-xs capitalize">{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* AI Email Extraction Dialog */}
      <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center text-xl font-display">
              <SparklesIcon className="w-5 h-5 mr-2 text-primary" /> Auto-fill from Email
            </DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Label className="text-sm text-muted-foreground mb-2 block">Paste the recruiter email or job description here:</Label>
            <Textarea 
              className="min-h-[200px] resize-none rounded-xl" 
              placeholder="Hi there,\n\nWe are excited to invite you to interview for the Senior Frontend Developer role at TechCorp..."
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsAiDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAiExtract} disabled={extractJob.isPending || !emailContent.trim()} className="bg-primary">
              {extractJob.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <SparklesIcon className="w-4 h-4 mr-2" />}
              Extract Details
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Job Edit/Create Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-display">{formData.id ? "Edit Job" : "Add Job"}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Company *</Label>
                <Input value={formData.company} onChange={e => setFormData({...formData, company: e.target.value})} className="rounded-lg" />
              </div>
              <div className="space-y-2">
                <Label>Role *</Label>
                <Input value={formData.role} onChange={e => setFormData({...formData, role: e.target.value})} className="rounded-lg" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={v => setFormData({...formData, status: v})}>
                  <SelectTrigger className="rounded-lg capitalize"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date Applied</Label>
                <Input type="date" value={formData.dateApplied || ""} onChange={e => setFormData({...formData, dateApplied: e.target.value})} className="rounded-lg" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Source / Link</Label>
              <Input placeholder="https://..." value={formData.source || ""} onChange={e => setFormData({...formData, source: e.target.value})} className="rounded-lg" />
            </div>

            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea placeholder="Interviewer names, important details..." value={formData.notes || ""} onChange={e => setFormData({...formData, notes: e.target.value})} className="rounded-xl min-h-[100px]" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setIsFormOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveJob} disabled={!formData.company || !formData.role} className="bg-primary text-primary-foreground">
              Save Job
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </AppLayout>
  );
}

function SparklesIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" {...props}>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>
      <path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
    </svg>
  );
}
