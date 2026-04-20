import { useState, useCallback } from 'react';
import { useMetrics } from '../../hooks/useMetrics';
import { fetchFleetSummary } from '../../services/api';
import CpuChart from '../Charts/CpuChart';
import RamChart from '../Charts/RamChart';
import CostChart from '../Charts/CostChart';
import './Dashboard.css';

function Dashboard() {
  const [timeRange, setTimeRange] = useState(24);
  const fetchFn = useCallback(() => fetchFleetSummary(timeRange), [timeRange]);
  const { data, loading, error } = useMetrics(fetchFn, [timeRange]);

  if (loading && !data) {
    return (
      <div className="dashboard__loading">
        <div className="spinner"></div>
        <p>Aggregating fleet metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="dashboard__error">
        <h3>Error Loading Dashboard</h3>
        <p>{error || 'Could not fetch data'}</p>
      </div>
    );
  }

  const { summary, timeseries } = data;

  const timeFilters = [
    { label: '6H', value: 6 },
    { label: '12H', value: 12 },
    { label: '24H', value: 24 },
    { label: '72H', value: 72 },
  ];

  return (
    <div className="dashboard animation-fade-in">
      <div className="dashboard__header">
        <div>
          <h2 className="dashboard__title">Fleet Overview</h2>
          <p className="dashboard__subtitle">Aggregated metrics across all {summary.total_servers} instances</p>
        </div>
        
        <div className="dashboard__filters">
          {timeFilters.map((filter) => (
            <button
              key={filter.value}
              className={`dashboard__filter-btn ${timeRange === filter.value ? 'active' : ''}`}
              onClick={() => setTimeRange(filter.value)}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      <div className="dashboard__summary-grid">
        <div className="glass-card dashboard__stat-card">
          <div className="dashboard__stat-header">
            <h3>Active Instances</h3>
            <div className="dashboard__stat-icon icon-purple">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect><rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect><line x1="6" y1="6" x2="6.01" y2="6"></line><line x1="6" y1="18" x2="6.01" y2="18"></line></svg>
            </div>
          </div>
          <div className="dashboard__stat-value">{summary.total_servers}</div>
          <p className="dashboard__stat-desc">Across all regions</p>
        </div>

        <div className="glass-card dashboard__stat-card glow-blue">
          <div className="dashboard__stat-header">
            <h3>Avg CPU Usage</h3>
            <div className="dashboard__stat-icon icon-blue">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
            </div>
          </div>
          <div className="dashboard__stat-value">{summary.avg_cpu.toFixed(1)}%</div>
          <div className="dashboard__progress">
            <div className="dashboard__progress-fill fill-blue" style={{ width: `${summary.avg_cpu}%` }}></div>
          </div>
        </div>

        <div className="glass-card dashboard__stat-card glow-purple">
          <div className="dashboard__stat-header">
            <h3>Avg RAM Usage</h3>
            <div className="dashboard__stat-icon icon-purple">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>
            </div>
          </div>
          <div className="dashboard__stat-value">{summary.avg_ram.toFixed(1)}%</div>
          <div className="dashboard__progress">
            <div className="dashboard__progress-fill fill-purple" style={{ width: `${summary.avg_ram}%` }}></div>
          </div>
        </div>

        <div className="glass-card dashboard__stat-card glow-emerald">
          <div className="dashboard__stat-header">
            <h3>Estimated Cost</h3>
            <div className="dashboard__stat-icon icon-emerald">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            </div>
          </div>
          <div className="dashboard__stat-value">${summary.total_cost.toFixed(2)}</div>
          <p className="dashboard__stat-desc">Over last {timeRange} hours</p>
        </div>
      </div>

      <div className="dashboard__charts-grid">
        <div className="glass-card dashboard__chart-card">
          <div className="dashboard__chart-header">
            <h3>CPU Utilization</h3>
          </div>
          <div className="dashboard__chart-body">
            <CpuChart data={timeseries} />
          </div>
        </div>

        <div className="glass-card dashboard__chart-card">
          <div className="dashboard__chart-header">
            <h3>Memory Utilization</h3>
          </div>
          <div className="dashboard__chart-body">
            <RamChart data={timeseries} />
          </div>
        </div>

        <div className="glass-card dashboard__chart-card full-width">
          <div className="dashboard__chart-header">
            <h3>Hourly Fleet Cost Projection</h3>
          </div>
          <div className="dashboard__chart-body">
            <CostChart data={timeseries} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
