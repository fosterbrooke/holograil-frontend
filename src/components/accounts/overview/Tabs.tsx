import React from 'react';
import { TabItem } from '../../../types/Tab';
import { useNavigate } from 'react-router-dom';

interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (value: TabItem) => void;
}

const Tabs: React.FC<TabsProps> = ({ tabs, activeTab, onChange }) => {
  const navigate = useNavigate();

  return (
    <div className="flex">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          onClick={() => {
            onChange(tab);
            navigate(tab.path);
          }}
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