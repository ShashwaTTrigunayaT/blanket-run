import React from 'react';

const ROLE_META = {
  coordinator: { icon: 'shield_person', cls: 'bg-gradient-to-br from-[#5B2A5B] to-[#3A1C3A] text-white' },
  volunteer: { icon: 'volunteer_activism', cls: 'bg-gradient-to-br from-[#F472B6] to-[#BE185D] text-white' },
  shelter: { icon: 'home_work', cls: 'bg-gradient-to-br from-[#E9B3E9] to-[#D473D4] text-[#3B1A3B]' },
};

const SIZES = {
  sm: { wrap: 'w-7 h-7', icon: 'text-[15px]' },
  md: { wrap: 'w-9 h-9', icon: 'text-[18px]' },
  lg: { wrap: 'w-10 h-10', icon: 'text-[20px]' },
  xl: { wrap: 'w-12 h-12', icon: 'text-[24px]' },
};

export default function RoleAvatar({ role = 'volunteer', size = 'md', className = '' }) {
  const key = String(role || 'volunteer').toLowerCase();
  const meta = ROLE_META[key] || ROLE_META.volunteer;
  const sz = SIZES[size] || SIZES.md;
  return (
    <span
      aria-hidden="true"
      className={`${sz.wrap} rounded-full inline-flex items-center justify-center shrink-0 shadow-sm ring-1 ring-black/5 ${meta.cls} ${className}`}
    >
      <span className={`material-symbols-outlined ${sz.icon}`}>{meta.icon}</span>
    </span>
  );
}
