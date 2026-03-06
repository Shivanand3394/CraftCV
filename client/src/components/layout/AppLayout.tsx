import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { FileText, Briefcase, Plus, Menu } from "lucide-react";
import { 
  SidebarProvider, 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupLabel, 
  SidebarGroupContent, 
  SidebarMenu, 
  SidebarMenuItem, 
  SidebarMenuButton, 
  SidebarTrigger,
  SidebarHeader
} from "@/components/ui/sidebar";
import { useCreateResume } from "@/hooks/use-resumes";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location, setLocation] = useLocation();
  const createResume = useCreateResume();

  const handleCreateNew = async () => {
    try {
      const newResume = await createResume.mutateAsync({
        title: "Untitled Resume",
        templateId: "modern",
        contentJson: {
          personalInfo: { fullName: "", email: "", phone: "", location: "" },
          summary: "",
          experience: [],
          education: [],
          skills: []
        }
      });
      setLocation(`/resumes/${newResume.id}/edit`);
    } catch (e) {
      console.error("Failed to create resume", e);
    }
  };

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-secondary/30">
        <Sidebar className="border-r border-border/50 bg-sidebar">
          <SidebarHeader className="h-16 flex items-center px-6 border-b border-border/50">
            <h1 className="font-display text-2xl font-bold text-primary tracking-tight">CraftCV</h1>
          </SidebarHeader>
          <SidebarContent>
            <div className="p-4">
              <Button 
                onClick={handleCreateNew} 
                disabled={createResume.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold shadow-md hover-elevate"
              >
                <Plus className="w-4 h-4 mr-2" />
                {createResume.isPending ? "Creating..." : "New Resume"}
              </Button>
            </div>
            
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Workspace</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/" || location.startsWith("/resumes")}>
                      <Link href="/">
                        <FileText className="w-4 h-4" />
                        <span>Resumes</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive={location === "/jobs"}>
                      <Link href="/jobs">
                        <Briefcase className="w-4 h-4" />
                        <span>Job Tracker</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>
        
        <div className="flex flex-col flex-1 min-w-0">
          <header className="h-16 flex items-center px-4 md:px-6 border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-10 print-hide">
            <SidebarTrigger className="mr-4 text-muted-foreground hover:text-foreground" />
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-y-auto w-full max-w-[1600px] mx-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
