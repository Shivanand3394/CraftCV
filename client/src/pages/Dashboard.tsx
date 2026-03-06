import { Link } from "wouter";
import { format } from "date-fns";
import { FileText, MoreVertical, Copy, Trash2, Edit3, ExternalLink } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useResumes, useDeleteResume, useCreateResume } from "@/hooks/use-resumes";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { data: resumes, isLoading } = useResumes();
  const deleteResume = useDeleteResume();
  const createResume = useCreateResume();
  const { toast } = useToast();

  const handleDuplicate = async (resume: any) => {
    try {
      await createResume.mutateAsync({
        title: `${resume.title} (Copy)`,
        templateId: resume.templateId,
        contentJson: resume.contentJson
      });
      toast({ title: "Resume duplicated successfully." });
    } catch (e) {
      toast({ title: "Failed to duplicate resume.", variant: "destructive" });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this resume?")) {
      try {
        await deleteResume.mutateAsync(id);
        toast({ title: "Resume deleted." });
      } catch (e) {
        toast({ title: "Failed to delete resume.", variant: "destructive" });
      }
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-display font-bold text-foreground">Your Resumes</h1>
          <p className="text-muted-foreground mt-2">Manage and edit your professional profiles.</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="h-[280px] rounded-2xl border-border/50">
                <Skeleton className="h-full w-full rounded-2xl" />
              </Card>
            ))}
          </div>
        ) : resumes?.length === 0 ? (
          <div className="text-center py-20 bg-card border border-border/50 rounded-3xl shadow-sm">
            <FileText className="w-12 h-12 text-primary/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground">No resumes yet</h3>
            <p className="text-muted-foreground mt-2 mb-6">Create your first resume to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {resumes?.map((resume) => (
              <Card key={resume.id} className="group relative rounded-2xl bg-card border border-border/50 hover:border-primary/30 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <CardHeader className="pb-4 relative z-10 flex-1">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-bold text-foreground leading-tight line-clamp-2">
                      {resume.title}
                    </CardTitle>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 -mr-2 text-muted-foreground hover:text-foreground">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl">
                        <DropdownMenuItem asChild>
                          <Link href={`/resumes/${resume.id}/edit`} className="cursor-pointer">
                            <Edit3 className="w-4 h-4 mr-2" /> Edit Resume
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/resumes/${resume.id}/preview`} className="cursor-pointer">
                            <ExternalLink className="w-4 h-4 mr-2" /> Preview & Print
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleDuplicate(resume)} className="cursor-pointer">
                          <Copy className="w-4 h-4 mr-2" /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDelete(resume.id)} className="cursor-pointer text-destructive focus:text-destructive">
                          <Trash2 className="w-4 h-4 mr-2" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                  <CardDescription className="mt-2 text-xs text-muted-foreground">
                    Template: <span className="capitalize text-foreground font-medium">{resume.templateId}</span>
                  </CardDescription>
                </CardHeader>
                <CardFooter className="pt-0 border-t border-border/20 mt-auto bg-muted/20 pb-4 px-6 flex justify-between items-center relative z-10">
                  <div className="text-xs text-muted-foreground">
                    Updated {format(new Date(resume.updatedAt), "MMM d, yyyy")}
                  </div>
                  <Button asChild size="sm" variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
                    <Link href={`/resumes/${resume.id}/edit`}>Edit</Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
