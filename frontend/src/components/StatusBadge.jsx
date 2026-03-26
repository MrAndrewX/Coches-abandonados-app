import React from 'react';

const labels = {
  pending:   { text: 'Pendent',    cls: 'badge-pending',   dot: 'bg-amber-500 animate-pulse' },
  reviewing: { text: 'En revisió', cls: 'badge-reviewing', dot: 'bg-blue-600' },
  resolved:  { text: 'Resolt',     cls: 'badge-resolved',  dot: 'bg-emerald-500' },
  closed:    { text: 'Tancat',     cls: 'badge-closed',    dot: 'bg-gray-400' },
  invalid:   { text: 'Invàlid',    cls: 'badge-invalid',   dot: 'bg-red-500' },
};

export default function StatusBadge({ status }) {
  const { text, cls, dot } = labels[status] || { text: status, cls: 'badge-pending', dot: 'bg-amber-500' };
  return (
    <span className={cls}>
      <span className={`police-dot ${dot}`} />
      {text}
    </span>
  );
}
