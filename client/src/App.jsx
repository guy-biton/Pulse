import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar/Sidebar';
import Header from './components/Header/Header';
import Dashboard from './components/Dashboard/Dashboard';
import ServerList from './components/ServerList/ServerList';
import CostOptimizer from './components/CostOptimizer/CostOptimizer';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-layout">
        <Sidebar />
        <div className="app-content">
          <Header />
          <main className="app-main">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/servers" element={<ServerList />} />
              <Route path="/optimizer" element={<CostOptimizer />} />
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
