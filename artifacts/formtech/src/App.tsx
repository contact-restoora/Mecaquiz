import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Dashboard";
import Apprendre from "@/pages/Apprendre";
import FicheTechnique from "@/pages/FicheTechnique";
import Quiz from "@/pages/Quiz";
import QuizSession from "@/pages/QuizSession";
import QuizResultats from "@/pages/QuizResultats";
import Panne from "@/pages/Panne";
import PanneScenario from "@/pages/PanneScenario";
import PanneSession from "@/pages/PanneSession";
import PanneResultats from "@/pages/PanneResultats";
import Statistiques from "@/pages/Statistiques";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30000,
      retry: 1,
    },
  },
});

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/apprendre" component={Apprendre} />
        <Route path="/apprendre/fiche/:categoryId" component={FicheTechnique} />
        <Route path="/quiz" component={Quiz} />
        <Route path="/quiz/session/:sessionId" component={QuizSession} />
        <Route path="/quiz/resultats/:sessionId" component={QuizResultats} />
        <Route path="/panne" component={Panne} />
        <Route path="/panne/scenario/:id" component={PanneScenario} />
        <Route path="/panne/session/:sessionId" component={PanneSession} />
        <Route path="/panne/resultats/:sessionId" component={PanneResultats} />
        <Route path="/statistiques" component={Statistiques} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
