import Dashboard from './pages/Dashboard.jsx';
import Toasts from './components/Toasts.jsx';
import { useToasts } from './hooks/useToasts.js';

export default function App() {
  const { toasts, notify, dismiss } = useToasts();
  return (
    <>
      <Dashboard notify={notify} />
      <Toasts toasts={toasts} onDismiss={dismiss} />
    </>
  );
}
