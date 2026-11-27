import React from 'react';

const colorMap = {
  blue:   { grad:'linear-gradient(135deg,#4f46e5,#7c3aed)', shadow:'rgba(99,102,241,0.3)',   bg:'#ede9fe', iconColor:'#6d28d9', lightBg:'#f5f3ff'  },
  green:  { grad:'linear-gradient(135deg,#059669,#10b981)', shadow:'rgba(5,150,105,0.25)',   bg:'#d1fae5', iconColor:'#047857', lightBg:'#ecfdf5'  },
  yellow: { grad:'linear-gradient(135deg,#d97706,#f59e0b)', shadow:'rgba(217,119,6,0.25)',   bg:'#fde68a', iconColor:'#b45309', lightBg:'#fffbeb'  },
  red:    { grad:'linear-gradient(135deg,#e11d48,#f43f5e)', shadow:'rgba(225,29,72,0.25)',   bg:'#fecdd3', iconColor:'#be123c', lightBg:'#fff1f2'  },
  purple: { grad:'linear-gradient(135deg,#6d28d9,#9333ea)', shadow:'rgba(109,40,217,0.25)',  bg:'#ddd6fe', iconColor:'#5b21b6', lightBg:'#f5f3ff'  },
  teal:   { grad:'linear-gradient(135deg,#0f766e,#0d9488)', shadow:'rgba(15,118,110,0.25)',  bg:'#a7f3d0', iconColor:'#065f46', lightBg:'#ecfdf5'  },
  slate:  { grad:'linear-gradient(135deg,#334155,#475569)', shadow:'rgba(51,65,85,0.2)',     bg:'#e2e8f0', iconColor:'#1e293b', lightBg:'#f8fafc'  },
  cyan:   { grad:'linear-gradient(135deg,#0891b2,#06b6d4)', shadow:'rgba(8,145,178,0.25)',   bg:'#a5f3fc', iconColor:'#0e7490', lightBg:'#ecfeff'  },
  rose:   { grad:'linear-gradient(135deg,#be123c,#f43f5e)', shadow:'rgba(190,18,60,0.25)',   bg:'#fecdd3', iconColor:'#9f1239', lightBg:'#fff1f2'  },
};

const StatCard = ({ title, value, subtitle, icon, color = 'blue', trend }) => {
  const c = colorMap[color] || colorMap.blue;

  return (
    <div
      className="relative bg-white rounded-2xl border border-slate-100 p-5 flex items-start gap-4 overflow-hidden cursor-default group transition-all duration-300"
      style={{ boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow=`0 16px 36px rgba(0,0,0,0.1), 0 4px 16px ${c.shadow}`; e.currentTarget.style.borderColor=`${c.bg}`; }}
      onMouseLeave={e => { e.currentTarget.style.transform=''; e.currentTarget.style.boxShadow='0 2px 8px rgba(0,0,0,0.05)'; e.currentTarget.style.borderColor=''; }}>

      {/* Corner gradient accent */}
      <div className="absolute top-0 right-0 w-24 h-24 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ background:`radial-gradient(circle at top right, ${c.shadow} 0%, transparent 70%)` }} />

      {/* Icon */}
      <div className="relative flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-300"
        style={{ background: c.lightBg, border:`1px solid ${c.bg}` }}>
        <div style={{ color: c.iconColor, width:'20px', height:'20px', display:'flex', alignItems:'center', justifyContent:'center' }}>
          {icon}
        </div>
        {/* On hover — icon gets gradient bg */}
        <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: c.grad }} />
        <div className="absolute inset-0 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ color:'white', width:'44px', height:'44px' }}>
          <div style={{ width:'20px', height:'20px', display:'flex', alignItems:'center', justifyContent:'center' }}>
            {icon}
          </div>
        </div>
      </div>

      {/* Text */}
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-[0.1em] mb-0.5">{title}</p>
        <p className="text-2xl font-black text-slate-900 tracking-tight">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5 font-medium">{subtitle}</p>}
        {trend !== undefined && (
          <div className={`flex items-center gap-1 mt-1.5 text-xs font-bold ${trend >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d={trend >= 0 ? 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' : 'M13 17h8m0 0v-8m0 8l-8-8-4 4-6-6'} />
            </svg>
            {Math.abs(trend)}% this month
          </div>
        )}
      </div>
    </div>
  );
};

export default StatCard;
