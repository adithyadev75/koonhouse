import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Plus } from 'lucide-react'
import { useShop } from '../hooks/useShop'
import Reveal from '../components/Reveal'

export default function FAQs() {
  const { business, products } = useShop()
  const [fresh, machine] = products
  const [current, setCurrent] = useState(null)
  const reduce = useReducedMotion()
  const questions = [
    ['How can I order oyster mushrooms?', `Choose your preferred pack weight and quantity under ${fresh.name}, then send us your enquiry. We’ll confirm availability and pricing.`],
    ['How do I check the harvest and expiry dates?', `When a batch is available, you’ll see its harvest and expiry dates under ${fresh.name} and in your order enquiry. You can also ask us about the next harvest.`],
    ['Can I purchase oyster mushrooms in bulk?', 'Yes. Send us a bulk enquiry. Include the quantity you need and your preferred date so we can check the harvest.'],
    ['Is the wrapping machine available?', `Check the stock indicator on the ${machine.name} card. Ask us for the current model, specifications and price.`],
    ['Can I order packing bags separately?', 'Yes. Choose the size, number of bags per pack and quantity on the packing bags card, then send your enquiry.'],
    ['How can I confirm delivery availability?', business.delivery || 'Share your location and the items you’d like. We’ll check whether delivery or collection is available for your order.'],
  ]
  return <section id="faq" className="wrap faq">
    <Reveal>
      <p className="eyebrow">FAQs</p>
      <h2>Frequently asked questions</h2>
    </Reveal>
    <div>
      {questions.map(([question, answer], index) => {
        const expanded = index === current
        return <div className="question" key={question}>
          <h3>
            <button aria-expanded={expanded} aria-controls={'answer-' + index}
              onClick={() => setCurrent(expanded ? null : index)}>
              {question}<Plus aria-hidden="true" size={21}/>
            </button>
          </h3>
          <div id={'answer-' + index}>
            <AnimatePresence initial={false}>
              {expanded && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.22 }} className="overflow-hidden">
                <p>{answer}</p>
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>
      })}
    </div>
  </section>
}
