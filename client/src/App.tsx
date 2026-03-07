import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Dashboard from "@/pages/Dashboard";
import JobsPage from "@/pages/Jobs";
import ResumeEditor from "@/pages/ResumeEditor";
import ResumePreview from "@/pages/ResumePreview";
import DevConsole from "@/pages/DevConsole";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/jobs" component={JobsPage} />
      <Route path="/resumes/:id/edit" component={ResumeEditor} />
      <Route path="/resumes/:id/preview" component={ResumePreview} />
      <Route path="/dev-console" component={DevConsole} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
