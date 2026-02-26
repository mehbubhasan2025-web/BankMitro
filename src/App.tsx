import { BrowserRouter, useRoutes } from 'react-router-dom';
import { Suspense } from 'react';
import { routes } from './routes';
import Spinner from './components/Spinner';
import { Toaster } from '@/components/ui/sonner';

function Router() {
  return useRoutes(routes);
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Spinner />}>
        <Router />
      </Suspense>
      <Toaster />
    </BrowserRouter>
  );
}
