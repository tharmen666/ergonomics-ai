import { motion } from 'framer-motion';
import { useFatigueStore } from '../../logic/Fatigue-Check/fatigueStore';
import { NellySafetyHelmetAvatar } from '../governance/NellySafetyHelmetAvatar';

interface NellyCoreProps {
    isSpeaking: boolean;
    onClick: () => void;
}

export const NellyCore = ({ isSpeaking, onClick }: NellyCoreProps) => {
    const { fatigueLevel } = useFatigueStore();

    return (
        <motion.div
            className={`relative group w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16 rounded-full border-2 sm:border-4 border-ohs-orange/30 p-0.5 sm:p-1 bg-[#002E4E] shadow-2xl overflow-visible cursor-pointer pointer-events-auto flex-shrink-0 aspect-square flex items-center justify-center`}
            layoutId="nelly-core"
            onClick={onClick}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
            role="button"
            tabIndex={0}
            whileTap={{ scale: 0.95 }}
            aria-label="Nelly AI Avatar — Safety Helmet Emblem"
            title="Nelly • Global OHS Guru & AI Governance Architect"
        >
            <div className={`w-full h-full rounded-full overflow-hidden relative border-[2px] flex items-center justify-center transition-colors duration-500 flex-shrink-0 aspect-square ${
                fatigueLevel === 'nominal' ? 'border-[#006097] bg-[#002E4E]' : 
                fatigueLevel === 'warning' ? 'border-[#F59E0B] bg-[#002E4E]' : 
                'border-red-500 bg-[#002E4E]'
            }`}>
                <NellySafetyHelmetAvatar
                    size="lg"
                    isSpeaking={isSpeaking}
                    className="w-full h-full"
                    label="Nelly • Safety Helmet Emblem"
                />
            </div>
        </motion.div>
    );
};
