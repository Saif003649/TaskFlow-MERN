import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import TaskDetails from './pages/TaskDetails';

function NotFoundPage() {
  return (
    <section className="page">
      <div className="surface state-box">
        <h1 className="page-title">Page not found</h1>
        <p>The page you requested does not exist.</p>
        <Link to="/" className="btn btn-secondary btn-sm">
          Return to dashboard
        </Link>
      </div>
    </section>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tasks/:id" element={<TaskDetails />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}

export default App;
