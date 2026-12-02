import { motion } from 'framer-motion';
import { useInViewReveal } from '../../hooks/useInViewReveal';

/**
 * Scroll-triggered reveal wrapper backed by the native Intersection Observer API
 * and Framer Motion spring curves.
 */
export function SectionReveal({
  children,
  delay = 0,
  yOffset = 28,
  className = '',
  style = {},
}) {
  const { ref, isVisible } = useInViewReveal();

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: yOffset }}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: yOffset }}
      transition={{
        duration: 0.75,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
      style={style}
    >
      {children}
    </motion.div>
  );
}
