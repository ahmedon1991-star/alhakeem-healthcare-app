import React from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
}

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{label}</div>
        <div className="stat-value mono">{value}</div>
        {hint ? <div className="stat-hint">{hint}</div> : null}
      </div>
      <div className="stat-icon">{icon}</div>
    </div>
  );
}
