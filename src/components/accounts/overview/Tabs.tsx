import React from 'react';
import { AdminDashboardTabStatus } from '../../../types/Tab';

interface TabItem {
  label: string;
  value: string;
}

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (value: AdminDashboardTabStatus) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => {
  return (
    <div className="flex">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => onChange(tab.value as AdminDashboardTabStatus)}
          className="mr-[10px] last:mr-0"
        >
          <div
            className={`font-bold sm:text-[20px] text-[12px] ${
              tab.value === activeTab ? 'text-primary' : 'text-custom-gray2'
            }`}
          >
            {tab.label}
          </div>
          <div
            className={`sm:w-[130px] w-[80px] h-[2px] rounded-t-[2px] ${
              tab.value === activeTab ? 'bg-primary' : 'bg-custom-white'
            } sm:mt-[24px] mt-[8px]`}
          />
        </button>
      ))}
    </div>
  );
};

export default Tabs;