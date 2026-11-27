import React from 'react';

const statusConfig = {
  pending:    { label:'Pending',   cls:'bg-amber-50  text-amber-700  border-amber-200',   dot:'bg-amber-400'   },
  confirmed:  { label:'Confirmed', cls:'bg-indigo-50 text-indigo-700 border-indigo-200',  dot:'bg-indigo-500'  },
  completed:  { label:'Completed', cls:'bg-emerald-50 text-emerald-700 border-emerald-200',dot:'bg-emerald-500'},
  cancelled:  { label:'Cancelled', cls:'bg-rose-50   text-rose-700   border-rose-200',    dot:'bg-rose-500'    },
  'no-show':  { label:'No Show',   cls:'bg-slate-100 text-slate-600  border-slate-200',   dot:'bg-slate-400'   },
  approved:   { label:'Approved',  cls:'bg-emerald-50 text-emerald-700 border-emerald-200',dot:'bg-emerald-500'},
  rejected:   { label:'Rejected',  cls:'bg-rose-50   text-rose-700   border-rose-200',    dot:'bg-rose-500'    },
  published:  { label:'Published', cls:'bg-emerald-50 text-emerald-700 border-emerald-200',dot:'bg-emerald-500'},
  active:     { label:'Active',    cls:'bg-emerald-50 text-emerald-700 border-emerald-200',dot:'bg-emerald-500'},
  inactive:   { label:'Inactive',  cls:'bg-slate-100 text-slate-600  border-slate-200',   dot:'bg-slate-400'   },
  'in-person':{ label:'In-Person', cls:'bg-blue-50   text-blue-700   border-blue-200',    dot:'bg-blue-500'    },
  video:      { label:'Video',     cls:'bg-violet-50 text-violet-700 border-violet-200',  dot:'bg-violet-500'  },
  phone:      { label:'Phone',     cls:'bg-teal-50   text-teal-700   border-teal-200',    dot:'bg-teal-500'    },
};

const StatusBadge = ({ status, className = '' }) => {
  const cfg = statusConfig[status] || { label: status, cls: 'bg-slate-100 text-slate-600 border-slate-200', dot: 'bg-slate-400' };
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border tracking-wide ${cfg.cls} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${cfg.dot}`} />
      {cfg.label}
    </span>
  );
};

export default StatusBadge;
