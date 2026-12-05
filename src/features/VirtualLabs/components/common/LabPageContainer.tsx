import React from "react";

interface LabPageContainerProps {
  children: React.ReactNode;
  className?: string;
  maxWidth?: string;
}

export const LabPageContainer: React.FC<LabPageContainerProps> = ({
  children,
  className = "",
  maxWidth = "max-w-6xl",
}) => {
  return (
    <div
      className={`relative w-full h-full flex flex-col pt-16 sm:pt-20 pb-12 px-4 sm:px-6 md:px-8 mx-auto overflow-y-auto select-none ${maxWidth} ${className}`}
    >
      {children}
    </div>
  );
};
