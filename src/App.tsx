import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { TaskFlowProvider } from './context/TaskFlowContext';
import DashboardLayout from './layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Tasks from './pages/Tasks';
import CalendarPage from './pages/Calendar';
import Team from './pages/Team';
import Settings from './pages/Settings';
import NotFound from './pages/NotFound';
import TaskModal from './component/TaskModal';
import ProjectModal from './component/ProjectModal';
import ConfirmModal from './component/ConfirmModal';
import ToastContainer from './component/Toast';

function App() {
  return (
    <ThemeProvider>
      <TaskFlowProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetails />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/calendar" element={<CalendarPage />} />
              <Route path="/team" element={<Team />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
          <TaskModal />
          <ProjectModal />
          <ConfirmModal />
          <ToastContainer />
        </BrowserRouter>
      </TaskFlowProvider>
    </ThemeProvider>
  );
}

export default App;
