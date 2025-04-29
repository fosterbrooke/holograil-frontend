import React from 'react';

interface ShippingSelectProps {
    value: string;
    data: string[];
    readOnly?: boolean;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
}

const ShippingSelect: React.FC<ShippingSelectProps> = ({
    value,
    data,
    onChange,
}) => {
    return (
        <select
            value={value}
            onChange={onChange}
            className="bg-transparent sm:text-[24px] text-[12px] rounded-[10px] font-semibold p-2 w-[50%]"
        >
            {data.map((item) => (
                <option key={item} value={item}>
                    {item}
                </option>
            ))}
        </select>
    );
};

export default ShippingSelect;