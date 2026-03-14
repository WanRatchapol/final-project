import { useParams } from 'react-router-dom';
import { ArrowRight, Loader2, TrendingUp, Users, DollarSign } from 'lucide-react';
import { useSettlement } from '../../hooks/useExpenses';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

/**
 * Function 4.5: Surfaces MongoDB Aggregation Pipeline result
 * Function 1.5: Promise.all parallel fetch in useSettlement
 */
const SettlementPage = () => {
  const { tripId } = useParams();
  const { settlement, memberSummary, isLoading } = useSettlement(tripId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-40">
        <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
      </div>
    );
  }

  const transactions = settlement?.transactions || [];
  const currency = settlement?.currency || '';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            label: 'Total Expenses',
            value: settlement?.summary?.totalExpenses || 0,
            icon: DollarSign,
            sub: 'transactions',
          },
          {
            label: 'Total Amount',
            value: `${currency} ${(settlement?.summary?.totalAmount || 0).toLocaleString()}`,
            icon: TrendingUp,
            sub: 'spent',
          },
          {
            label: 'Settlements Needed',
            value: transactions.length,
            icon: Users,
            sub: 'transfers',
          },
        ].map(({ label, value, icon: Icon, sub }) => (
          <div key={label} className="glass-card p-5">
            <div className="flex items-center gap-3 mb-1">
              <div className="w-8 h-8 rounded-lg bg-primary-500/15 flex items-center justify-center">
                <Icon className="w-4 h-4 text-primary-400" />
              </div>
              <span className="text-xs text-white/40">{label}</span>
            </div>
            <p className="text-xl font-bold text-white">{value}</p>
            <p className="text-xs text-white/30">{sub}</p>
          </div>
        ))}
      </div>

      {/* Member Summary Chart */}
      {memberSummary.length > 0 && (
        <div className="glass-card p-6">
          <h3 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-400" /> Who Paid the Most
          </h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={memberSummary} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.4)', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                labelStyle={{ color: '#fff' }}
                formatter={(v) => [`${currency} ${v.toLocaleString()}`, 'Paid']}
              />
              <Bar dataKey="totalPaid" radius={[8, 8, 0, 0]}>
                {memberSummary.map((_, i) => (
                  <Cell key={i} fill={i % 2 === 0 ? '#0ea5e9' : '#6366f1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Transactions — who owes whom */}
      <div className="glass-card p-6">
        <h3 className="text-base font-semibold text-white mb-4">💸 Settlement Plan</h3>

        {transactions.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-success text-2xl mb-2">✓</p>
            <p className="text-white/50 text-sm">All settled up! No transfers needed.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((tx, i) => {
              const fromMember = memberSummary.find((m) => m.userId === tx.from || m.userId?.toString() === tx.from?.toString());
              const toMember = memberSummary.find((m) => m.userId === tx.to || m.userId?.toString() === tx.to?.toString());

              return (
                <div key={i} className="flex items-center gap-4 p-4 bg-white/3 rounded-xl border border-white/5">
                  <div className="text-center">
                    <div className="w-9 h-9 rounded-full bg-danger/20 flex items-center justify-center mb-1">
                      <span className="text-xs font-semibold text-danger">{fromMember?.name?.charAt(0) || '?'}</span>
                    </div>
                    <p className="text-xs text-white/40 w-16 truncate text-center">{fromMember?.name || 'Unknown'}</p>
                  </div>

                  <div className="flex-1 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="flex-1 h-px bg-danger/30" />
                      <div className="glass-card px-3 py-1 text-sm font-semibold text-danger">
                        {currency} {tx.amount.toLocaleString()}
                      </div>
                      <ArrowRight className="w-4 h-4 text-danger" />
                    </div>
                  </div>

                  <div className="text-center">
                    <div className="w-9 h-9 rounded-full bg-success/20 flex items-center justify-center mb-1">
                      <span className="text-xs font-semibold text-success">{toMember?.name?.charAt(0) || '?'}</span>
                    </div>
                    <p className="text-xs text-white/40 w-16 truncate text-center">{toMember?.name || 'Unknown'}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default SettlementPage;
