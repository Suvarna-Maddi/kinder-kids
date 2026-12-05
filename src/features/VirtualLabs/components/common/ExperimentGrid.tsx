import React from "react";

interface ExperimentGridProps {
  children: React.ReactNode;
  className?: string;
}

export const ExperimentGrid: React.FC<ExperimentGridProps> = ({
  children,
  className = "",
}) => {
  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 w-full ${className}`}
    >
      {children}
    </div>
  );
};
