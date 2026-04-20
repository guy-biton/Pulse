import { useState } from 'react';
import { useMetrics } from '../../hooks/useMetrics';
import { fetchFleetServers } from '../../services/api';
import './ServerList.css';

function ServerList() {
  const { data: servers, loading, error } = useMetrics(fetchFleetServers);
  const [searchTerm, setSearchTerm] = useState('');

  if (loading && !servers) {
    return (
      <div className="server-list__loading">
        <div className="spinner"></div>
        <p>Loading servers...</p>
      </div>
    );
  }

  if (error || !servers) {
    return (
      <div className="server-list__error">
        <h3>Error Loading Servers</h3>
        <p>{error || 'Could not fetch data'}</p>
      </div>
    );
  }

  const filteredServers = servers.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.region.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.instance_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.status.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getMetricColor = (val) => {
    if (val > 80) return 'bg-rose';
    if (val > 60) return 'bg-amber';
    return 'bg-emerald';
  };

  return (
    <div className="server-list animation-fade-in">
      <div className="server-list__header">
        <div>
          <h2 className="server-list__title">Server Fleet</h2>
          <p className="server-list__subtitle">Manage and monitor all instances ({servers.length} total)</p>
        </div>
        
        <div className="server-list__search">
          <svg className="search-icon" xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
          <input 
            type="text" 
            placeholder="Search servers..." 
            className="search-input"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-card static-card server-list__container">
        <div className="table-responsive">
          <table className="server-table">
            <thead>
              <tr>
                <th>Instance</th>
                <th>Region</th>
                <th>Type</th>
                <th>Status</th>
                <th className="w-200">CPU (Live)</th>
                <th className="w-200">RAM (Live)</th>
              </tr>
            </thead>
            <tbody>
              {filteredServers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-state">
                    No servers matched your search.
                  </td>
                </tr>
              ) : (
                filteredServers.map((server) => {
                  const cpu = server.latest_metric?.cpu_percent || 0;
                  const ram = server.latest_metric?.ram_percent || 0;
                  
                  return (
                    <tr key={server.id}>
                      <td>
                        <div className="server-name">
                          <div className="server-icon">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
                          </div>
                          <span>{server.name}</span>
                        </div>
                      </td>
                      <td className="text-secondary">{server.region}</td>
                      <td className="text-secondary font-mono">{server.instance_type}</td>
                      <td>
                        <div className={`status-badge status-${server.status}`}>
                          <span className={`status-dot ${server.status === 'running' ? 'pulse' : ''}`}></span>
                          {server.status.toUpperCase()}
                        </div>
                      </td>
                      <td>
                        <div className="metric-bar-container">
                          <span className="metric-text">{cpu.toFixed(1)}%</span>
                          <div className="metric-track">
                            <div className={`metric-fill ${getMetricColor(cpu)}`} style={{ width: `${cpu}%` }}></div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="metric-bar-container">
                          <span className="metric-text">{ram.toFixed(1)}%</span>
                          <div className="metric-track">
                            <div className={`metric-fill ${getMetricColor(ram)}`} style={{ width: `${ram}%` }}></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ServerList;
