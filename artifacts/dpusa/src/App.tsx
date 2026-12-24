import { type ReactNode } from 'react';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import { Layout } from '@/components/layout';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import About from '@/pages/about';
import Clubs from '@/pages/clubs';
import Contact from '@/pages/contact';
import ContentPage from '@/pages/content-page';
import Home from '@/pages/home';
import NotFound from '@/pages/not-found';
import TournamentDetail from '@/pages/tournament-detail';
import Tournaments from '@/pages/tournaments';

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function Routes() {
  return (
    <TooltipProvider>
      <Layout>
        <RoutedErrorBoundary>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/about" component={About} />
            <Route path="/national-tournaments" component={Tournaments} />
            <Route path="/national-tournaments/:slug" component={TournamentDetail} />
            <Route path="/deaf-pickleball-clubs" component={Clubs} />
            <Route path="/contact-dpusa" component={Contact} />
            <Route path="/:slug" component={ContentPage} />
            <Route component={NotFound} />
          </Switch>
        </RoutedErrorBoundary>
      </Layout>
      <Toaster />
    </TooltipProvider>
  );
}

function App() {
  return (
    <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <Routes />
    </WouterRouter>
  );
}

export default App;
