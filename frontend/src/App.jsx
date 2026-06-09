import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import AdminDashboard from './pages/AdminDashboard';
import CompanyDashboard from './pages/CompanyDashboard';
import CareerRoadmap from './pages/CareerRoadmap';
import AdminRoute from './components/AdminRoute';
import CompanyRoute from './components/CompanyRoute';
import CandidateRoute from './components/CandidateRoute';
import PrivateRoute from './components/PrivateRoute';
import ApplicationDetail from './pages/ApplicationDetail';
import ActiveJobs from './pages/ActiveJobs';
import TotalApplications from './pages/TotalApplications';
import PendingReviews from './pages/PendingReviews';
import ApplicationTracker from './pages/ApplicationTracker';
import TechnicalInterview from './pages/TechnicalInterview';
import InterviewTracker from './pages/InterviewTracker';
import CandidateApplicationDetail from './pages/CandidateApplicationDetail';
import JobApplicants from './pages/JobApplicants';
import RejectedApplications from './pages/RejectedApplications';
import PassedApplications from './pages/PassedApplications';
import ActiveInterviews from './pages/ActiveInterviews';
import MalpracticeAlerts from './pages/MalpracticeAlerts';
import JobQuestionManagement from './pages/JobQuestionManagement';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const AppContent = () => {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className={isAdminRoute ? '' : 'pt-16'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/technical-interview/:token" element={<TechnicalInterview />} />

          {/* Candidate Routes */}
          <Route element={<CandidateRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/application-tracker" element={<ApplicationTracker />} />
            <Route path="/applications/candidate/:id" element={<CandidateApplicationDetail />} />
            <Route path="/career-roadmap/:role" element={<CareerRoadmap />} />
          </Route>

          {/* Shared Authenticated Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Admin Routes */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminDashboard />} />
          </Route>

          {/* Company Routes */}
          <Route element={<CompanyRoute />}>
            <Route path="/company-dashboard" element={<CompanyDashboard />} />
            <Route path="/applications/:id" element={<ApplicationDetail />} />
            <Route path="/company/job-applicants/:jobId" element={<JobApplicants />} />
            <Route path="/company/active-jobs" element={<ActiveJobs />} />
            <Route path="/company/total-applications" element={<TotalApplications />} />
            <Route path="/company/pending-reviews" element={<PendingReviews />} />
            <Route path="/company/rejected" element={<RejectedApplications />} />
            <Route path="/company/passed" element={<PassedApplications />} />
            <Route path="/company/active-interviews" element={<ActiveInterviews />} />
            <Route path="/company/interview-tracker" element={<InterviewTracker />} />
            <Route path="/company/malpractice-alerts" element={<MalpracticeAlerts />} />
            <Route path="/company/job-questions/:jobId" element={<JobQuestionManagement />} />
          </Route>
        </Routes>
      </main>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
