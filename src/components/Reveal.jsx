import { motion, useReducedMotion } from 'framer-motion'

export default function Reveal({ children, className, delay = 0 }) {
  const reduce = useReducedMotion()
  return <motion.div className={className}
    initial={reduce ? false : { opacity: 0, y: 15 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '0px 0px 45px 0px' }}
    transition={{ duration: 0.43, delay }}>
    {children}
  </motion.div>
}
