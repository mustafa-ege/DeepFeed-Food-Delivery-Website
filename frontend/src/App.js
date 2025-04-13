import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import MenuManagement from './components/menu/MenuManagement';
import UseCaseSelection from './components/UseCaseSelection';
import Header from './components/Header';
import CourierDashboard from './components/courier/courier-dashboard';
import AdminCourierManagement from './components/admin/admin-courier-management';

function App() {
  return (
      <Router>
        <div className="app">
          <Header />
          <main className="app-content">
            <Routes>
              <Route path="/" element={<UseCaseSelection />} />
              <Route path="/menu-management" element={<MenuManagement />} />
              <Route path="/courier-dashboard" element={<CourierDashboard />} />
              <Route path="/admin/courier-management" element={<AdminCourierManagement />} />
            </Routes>
          </main>
        </div>
      </Router>
  );
}

export default App;