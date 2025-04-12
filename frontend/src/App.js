import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';
import MenuManagement from './components/menu/MenuManagement';
import UseCaseSelection from './components/UseCaseSelection';
import Header from './components/Header';

function App() {
  return (
    <Router>
      <div className="app">
        <Header />
        <main className="app-content">
          <Routes>
            <Route path="/" element={<UseCaseSelection />} />
            <Route path="/menu-management" element={<MenuManagement />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
