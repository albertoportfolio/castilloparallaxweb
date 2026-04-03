import { motion, useTransform, type MotionValue } from 'framer-motion';
import { ChevronDown, Mouse } from 'lucide-react';
import { cn } from '../lib/utils';

interface ScrollIndicatorProps {
  scrollYProgress: MotionValue<number>;
  className?: string;
}

export function ScrollIndicator({
  scrollYProgress,
  className,
}: ScrollIndicatorProps) {
  const opacity = useTransform(scrollYProgress, [0, 0.12], [1, 0]);

  return (
    <motion.div
      className={cn(
        'fixed bottom-10 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-3',
        className,
      )}
      style={{ opacity }}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2, duration: 1.2 }}
    >
      <Mouse className="h-6 w-6 text-amber-200/50" strokeWidth={1.5} />

      <motion.div
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <ChevronDown className="h-6 w-6 text-amber-300/40" strokeWidth={1.5} />
      </motion.div>

      <span className="text-[10px] font-light uppercase tracking-[0.35em] text-amber-200/30">
        Scroll
      </span>
    </motion.div>
  );
}
