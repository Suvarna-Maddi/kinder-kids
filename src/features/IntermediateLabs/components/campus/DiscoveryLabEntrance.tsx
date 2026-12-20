import React from "react";
import { motion } from "framer-motion";
import { AnimatedDoubleDoor } from "./AnimatedDoubleDoor";

interface DiscoveryLabEntranceProps {
  existingExperimentCount?: number;
  onEnter: () => void;
}

export const DiscoveryLabEntrance: React.FC<DiscoveryLabEntranceProps> = ({
  onEnter,
}) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-[360px] flex flex-col items-center"
    >
      {/* Thick 3D Arched Wooden Frame */}
      <div className="w-full rounded-t-[180px] rounded-b-none p-3.5 sm:p-4 pb-0 bg-gradient-to-b from-[#B86A28] via-[#9E561C] to-[#7D4011] border-2 border-[#6B340B] shadow-[0_18px_36px_-12px_rgba(92,45,12,0.35)]">
        {/* Inner Arched Transom */}
        <div className="rounded-t-[165px] bg-gradient-to-b from-[#255DAA] to-[#1A437E] pt-8 pb-4 px-4 text-center border-b-2 border-[#6B340B] shadow-inner">
          <h2 className="text-xl sm:text-2xl font-display font-extrabold text-white tracking-wide uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
            Discovery
            <br />
            Lab
          </h2>
          <p className="mt-1 text-xs sm:text-sm font-bold text-sky-200 tracking-wider uppercase">
            Kids Lab
          </p>
        </div>

        {/* Full-Height Rectangular Double Wooden Doors */}
        <AnimatedDoubleDoor
          theme="discovery"
          enterLabel="Enter Discovery Lab"
          onEnter={onEnter}
        />
      </div>
    </motion.section>
  );
};
