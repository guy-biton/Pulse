import { useState } from 'react';
import { useMetrics } from '../../hooks/useMetrics';
import { fetchRecommendations, applyRecommendation } from '../../services/api';
import './CostOptimizer.css';

function CostOptimizer() {
  const { data, loading, error, refetch } = useMetrics(fetchRecommendations);
  const [processingId, setProcessingId] = useState(null);

  const handleApply = async (serverId, action) => {
    setProcessingId(serverId);
    try {
      await applyRecommendation(serverId, action);
      await refetch();
    } catch (err) {
      alert('Failed to apply recommendation');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading && !data) {
    return (
      <div className="optimizer__loading">
        <div className="spinner"></div>
        <p>Analyzing fleet usage for cost savings...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="optimizer__error">
        <h3>Error Loading Optimizer</h3>
        <p>{error || 'Could not fetch data'}</p>
      </div>
    );
  }

  const { recommendations, total_monthly_savings, recommendation_count } = data;

  const getActionClass = (action) => {
    switch(action) {
      case 'TERMINATE': return 'btn-terminate';
      case 'DOWNSCALE': return 'btn-downscale';
      case 'RESIZE': return 'btn-resize';
      default: return 'btn-default';
    }
  };

  const getBadgeClass = (action) => {
    switch(action) {
      case 'TERMINATE': return 'badge-terminate';
      case 'DOWNSCALE': return 'badge-downscale';
      case 'RESIZE': return 'badge-resize';
      default: return 'badge-default';
    }
  };

  return (
    <div className="optimizer animation-fade-in">
      <div className="optimizer__header">
        <h2 className="optimizer__title">Cost Optimizer</h2>
        <p className="optimizer__subtitle">AI-driven recommendations based on 24-hour utilization</p>
      </div>

      <div className="optimizer__summary">
        <div className="glass-card static-card optimizer__savings-card">
          <div className="savings-icon">
            <svg width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <h3 className="savings-label">Potential Monthly Savings</h3>
          <div className="savings-value">${total_monthly_savings.toFixed(2)}</div>
        </div>

        <div className="glass-card static-card optimizer__counts-card">
          <div className="count-item text-center">
            <div className="count-value text-rose">{recommendation_count.TERMINATE}</div>
            <div className="count-label">Terminate</div>
            <div className="count-desc">Idle instances</div>
          </div>
          <div className="divider"></div>
          <div className="count-item text-center">
            <div className="count-value text-amber">{recommendation_count.DOWNSCALE}</div>
            <div className="count-label">Downscale</div>
            <div className="count-desc">&lt; 20% CPU</div>
          </div>
          <div className="divider"></div>
          <div className="count-item text-center">
            <div className="count-value text-blue">{recommendation_count.RESIZE}</div>
            <div className="count-label">Resize</div>
            <div className="count-desc">RAM &lt; 30%</div>
          </div>
        </div>
      </div>

      <div className="optimizer__recommendations">
        <h3 className="section-title">Actionable Recommendations</h3>
        
        {recommendations.length === 0 ? (
          <div className="glass-card static-card empty-recommendations">
            <div className="empty-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
            </div>
            <h3>Fleet is highly optimized</h3>
            <p>No cost saving recommendations at this time.</p>
          </div>
        ) : (
          <div className="recommendations-grid">
            {recommendations.map((rec) => (
              <div key={rec.serverId} className="glass-card rec-card">
                <div className="rec-card__header">
                  <div className="rec-card__title-row">
                    <h4 className="rec-card__title">{rec.serverName}</h4>
                    <span className={`rec-badge ${getBadgeClass(rec.recommendedAction)}`}>
                      {rec.classification}
                    </span>
                  </div>
                  <div className="rec-card__subtitle">{rec.instanceType} • {rec.region}</div>
                </div>

                <div className="rec-card__body">
                  <div className="rec-metrics">
                    <div className="rec-metric">
                      <div className="rec-metric-label">Avg CPU</div>
                      <div className="rec-metric-value">{rec.avgCpu.toFixed(1)}%</div>
                    </div>
                    <div className="rec-metric">
                      <div className="rec-metric-label">Avg RAM</div>
                      <div className="rec-metric-value">{rec.avgRam.toFixed(1)}%</div>
                    </div>
                  </div>

                  <div className="rec-savings">
                    <span className="rec-savings-label">Est. Savings:</span>
                    <span className="rec-savings-value">${rec.projectedMonthlySavings.toFixed(2)}/mo</span>
                  </div>
                </div>

                <div className="rec-card__footer">
                  <button
                    onClick={() => handleApply(rec.serverId, rec.recommendedAction)}
                    disabled={processingId === rec.serverId}
                    className={`apply-btn ${getActionClass(rec.recommendedAction)}`}
                  >
                    {processingId === rec.serverId ? 'Applying...' : `Apply ${rec.recommendedAction}`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default CostOptimizer;
