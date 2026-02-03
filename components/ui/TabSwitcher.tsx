
import React from 'react';
import { TabType } from '../../types';

interface Props {
  activeTab: TabType;
  setActiveTab: (tab: TabType) => void;
}

const TabSwitcher: React.FC<Props> = ({ activeTab, setActiveTab }) => {
  const tabs: { id: TabType; label: string; icon: string }[] = [
    { id: 'create', label: '생성', icon: 'fa-paint-brush' },
    { id: 'clothing', label: '의류', icon: 'fa-vest' },
    { id: 'food', label: '음식', icon: 'fa-utensils' },
  ];

  return (
    <div className="flex bg-slate-800 rounded-lg p-1">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`flex-1 py-2 text-xs font-medium rounded-md transition-all flex items-center justify-center gap-2 ${
            activeTab === tab.id ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <i className={`fas ${tab.icon} text-[10px]`}></i>
          {tab.label}
        </button>
      ))}
    </div>
  );
};

export default TabSwitcher;
