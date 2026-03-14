import { useEffect, useState } from 'react';
import { Cpu, HardDrive, Clock, Shield, Activity, Loader2, RefreshCw } from 'lucide-react';
import { systemApi } from '../../api';

/**
 * Function 3.2: System Monitor — displays CPU, RAM, uptime, security stats
 * This page is admin-only (protected by AdminRoute + restrictTo('admin'))
 * Function 6.2: Conditional rendering (loading/data/error states)
 */
const colorMap = {
  primary: { bg: 'bg-primary-500/15', text: 'text-primary-400' },
  warning: { bg: 'bg-warning-500/15', text: 'text-warning-400' },
  accent:  { bg: 'bg-accent-500/15',  text: 'text-accent-400' },
  success: { bg: 'bg-success-500/15', text: 'text-success-400' },
};

const MetricCard = ({ icon: Icon, label, value, sub, color = 'primary' }) => {
  const colors = colorMap[color] || colorMap.primary;
  return (
    <div className="glass-card p-5">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-8 h-8 rounded-lg ${colors.bg} flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${colors.text}`} />
        </div>
        <span className="text-xs text-white/40">{label}</span>
      </div>
      <p className="text-xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-white/30 mt-0.5">{sub}</p>}
    </div>
  );
};

const SystemMonitorPage = () => {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const fetchInfo = async () => {
    try {
      setRefreshing(true);
      const res = await systemApi.getSystemInfo();
      setInfo(res.data.data.systemInfo);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch system info');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Function 6.2: Side effect — poll every 30 seconds
  useEffect(() => {
    fetchInfo();
    const interval = setInterval(fetchInfo, 30000);
    return () => clearInterval(interval); // cleanup on unmount
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="glass-card p-8 text-center">
          <p className="text-danger mb-2">Error: {error}</p>
          <button onClick={fetchInfo} className="btn-ghost text-sm">Retry</button>
        </div>
      </div>
    );
  }

  const formatUptime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    return `${h}h ${m}m`;
  };

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="section-title">System Monitor</h1>
          <p className="text-white/40 text-sm mt-1">
            {info?.server?.hostname} · {info?.server?.platform} · Node {info?.server?.nodeVersion}
          </p>
        </div>
        <button onClick={fetchInfo} disabled={refreshing} className="btn-ghost flex items-center gap-2 text-sm">
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {/* System Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <MetricCard
          icon={Cpu} label="CPU Cores" color="primary"
          value={info?.cpu?.cores} sub={info?.cpu?.model?.slice(0, 30)}
        />
        <MetricCard
          icon={Activity} label="CPU Usage" color="warning"
          value={`${info?.cpu?.usagePercent}%`} sub="current load"
        />
        <MetricCard
          icon={HardDrive} label="Memory Used" color="accent"
          value={`${info?.memory?.usedMB} MB`} sub={`of ${info?.memory?.totalMB} MB`}
        />
        <MetricCard
          icon={Clock} label="Uptime" color="success"
          value={formatUptime(info?.server?.uptime?.process)} sub="process uptime"
        />
      </div>

      {/* Node.js Process Memory */}
      <div className="glass-card p-6 mb-6">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-primary-400" /> Node.js Process Memory
        </h3>
        <div className="grid grid-cols-3 gap-4">
          {[
            ['Heap Used', `${info?.memory?.heapUsedMB} MB`],
            ['Heap Total', `${info?.memory?.heapTotalMB} MB`],
            ['RSS', `${info?.memory?.rssMB} MB`],
          ].map(([label, val]) => (
            <div key={label}>
              <p className="text-xs text-white/30 mb-1">{label}</p>
              <p className="text-lg font-semibold text-white">{val}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Security Stats */}
      <div className="glass-card p-6 mb-6">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Shield className="w-4 h-4 text-accent-400" /> Security
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-white/30 mb-1">Blacklisted Tokens</p>
            <p className="text-xl font-bold text-white">{info?.security?.blacklistedTokens}</p>
          </div>
          <div>
            <p className="text-xs text-white/30 mb-1">Last Updated</p>
            <p className="text-sm text-white/70">{new Date(info?.timestamp).toLocaleTimeString()}</p>
          </div>
        </div>
      </div>

      {/* Circuit Breaker Stats (Function 3.3) */}
      <div className="glass-card p-6">
        <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
          <Activity className="w-4 h-4 text-warning-400" /> Circuit Breakers
        </h3>
        {info?.circuitBreakers && Object.keys(info.circuitBreakers).length > 0 ? (
          <div className="space-y-2">
            {Object.entries(info.circuitBreakers).map(([ip, circuit]) => (
              <div key={ip} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <span className="text-sm text-white/70 font-mono">{ip}</span>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    circuit.state === 'CLOSED' ? 'bg-success/20 text-success' :
                    circuit.state === 'OPEN' ? 'bg-danger/20 text-danger' :
                    'bg-warning/20 text-warning'
                  }`}>
                    {circuit.state}
                  </span>
                  <span className="text-xs text-white/30">failures: {circuit.failures}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-white/30">No circuit breaker activity — all circuits CLOSED</p>
        )}
      </div>
    </div>
  );
};

export default SystemMonitorPage;
