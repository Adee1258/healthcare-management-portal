import React from 'react';

const LoadingSpinner = ({ text = 'Loading...', size = 'md' }) => {
  const dim = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  const inner = size === 'sm' ? 'inset-[3px]' : size === 'lg' ? 'inset-[5px]' : 'inset-[4px]';

  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className={`relative ${dim}`}>
        <div className="absolute inset-0 rounded-full border-[3px] border-indigo-100" />
        <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-indigo-600 animate-spin" />
        <div className={`absolute ${inner} rounded-full border-[2px] border-transparent border-t-violet-500 animate-spin`}
          style={{ animationDirection: 'reverse', animationDuration: '0.7s' }} />
      </div>
      {text && <p className="text-sm font-medium text-slate-400 animate-pulse-soft">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
