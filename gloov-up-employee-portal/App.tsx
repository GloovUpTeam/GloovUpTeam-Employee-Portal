
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Tickets from './pages/Tickets';
import Attendance from './pages/Attendance';
import Payroll from './pages/Payroll';
import Chat from './pages/Chat';
import Files from './pages/Files';
import Notifications from './pages/Notifications';
import Activity from './pages/Activity';
import { NotificationProvider } from './context/NotificationContext';

const App: React.FC = () => {
  return (
    <Router>
      <NotificationProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/payroll" element={<Payroll />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/files" element={<Files />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/activity" element={<Activity />} />
          </Routes>
        </Layout>
      </NotificationProvider>
    </Router>
  );
};

export default App;
