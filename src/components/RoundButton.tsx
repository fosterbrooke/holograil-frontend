import React from 'react';
import Spinner from './Spinner';

interface RoundButtonProps {
  text?: string;
  isMain?: boolean;
  className?: string;
  loading?: boolean;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
  children?: React.ReactNode; // Add this to accept children as well
}

const RoundButton: React.FC<RoundButtonProps> = ({
  text,
  isMain = true,
  className = '',
  children,
  loading = false,
  onClick,
}) => {
  return children ? (
    // If children are passed, render them directly
    <button className={`${className} cursor-pointer`} onClick={onClick}>
      {children}
    </button>
  ) : (
    // Otherwise, render the default button with text
    <button
      className={`flex justify-center sm:text-[16px] text-[11px] sm:leading-[19px] sm:leading-[13px] sm:py-[16px] font-semibold transform duration-200 hover:scale-105 sm:px-[29px] px-[20px] border-2 border-primary ${isMain ? 'text-white bg-primary' : 'text-primary bg-white'} ${className} py-[11px] gap-x-2 ${loading ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      onClick={onClick}
      disabled={loading}
    >
      { loading ? <Spinner /> : null }
      {text}
    </button>
  );
};

export default RoundButton;
