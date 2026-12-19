import React from "react";
import { motion } from "framer-motion";
import { AnimatedDoubleDoor } from "./AnimatedDoubleDoor";

interface IntermediateLabEntranceProps {
  intermediateBoardCount?: number;
  intermediateExperimentCount?: number;
  onEnter: () => void;
}

export const IntermediateLabEntrance: React.FC<IntermediateLabEntranceProps> = ({
  onEnter,
}) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.08 }}
      className="w-full max-w-[360px] flex flex-col items-center"
    >
      {/* Thick 3D Arched Wooden Frame */}
      <div className="w-full rounded-t-[180px] rounded-b-none p-3.5 sm:p-4 pb-0 bg-gradient-to-b from-[#B86A28] via-[#9E561C] to-[#7D4011] border-2 border-[#6B340B] shadow-[0_18px_36px_-12px_rgba(92,45,12,0.35)]">
        {/* Inner Arched Transom */}
        <div className="rounded-t-[165px] bg-gradient-to-b from-[#208843] to-[#145C2B] pt-8 pb-4 px-4 text-center border-b-2 border-[#6B340B] shadow-inner">
          <h2 className="text-lg sm:text-xl font-display font-extrabold text-white leading-tight tracking-wide uppercase drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
            Intermediate
            <br />
            Science Labs
          </h2>
          <span className="mt-1.5 inline-block px-2.5 py-0.5 rounded-full bg-amber-100/95 text-[#132F2B] text-[10px] font-extrabold">
            Class 11 &amp; Class 12
          </span>
        </div>

        {/* Full-Height Rectangular Double Wooden Doors */}
        <AnimatedDoubleDoor
          theme="intermediate"
          enterLabel="Enter Intermediate Labs"
          onEnter={onEnter}
        />
      </div>
    </motion.section>
  );
};
