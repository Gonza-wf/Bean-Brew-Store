import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

/**
 * PageWrapper — wraps every route with a smooth fade+slide-up transition.
 * Drop this around any page element in App.tsx via the <Route> wrapper.
 */
export default function PageWrapper({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
    >
      {children}
    </motion.div>
  );
}
