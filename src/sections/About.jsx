import { ArrowRight, HandPlatter, Package, Sprout, Truck } from 'lucide-react'
import { ChatButton } from '../components/Enquiry'
import Reveal from '../components/Reveal'
import { Sprig } from '../components/Brand'

const steps = [[Sprout, 'Growing'], [HandPlatter, 'Harvesting'], [Package, 'Packing'], [Truck, 'Delivery or collection']]

export default function About() {
  return <section id="about" className="about">
    <Reveal className="wrap about-inner">
      <img src="/images/about.webp" alt="A grower gathering a cluster of oyster mushrooms" width="1080" height="810" loading="lazy"/>
      <div>
        <p className="eyebrow"><Sprig/>About us</p>
        <h2>Inside The Koon House</h2>
        <p>We’re a small business growing oyster mushrooms for home kitchens and local buyers. Every day, we pick the mushrooms that are ready and check each batch before packing.</p>
        <p>We also help fellow growers find a wrapping machine and bags for their own harvests.</p>
        <ol className="process">
          {steps.map(([Icon, label], i) => <li key={label}>
            <Icon size={26} strokeWidth={1.6} aria-hidden="true"/>
            {label}
            {i < 3 && <ArrowRight size={15} className="process-arrow" aria-hidden="true"/>}
          </li>)}
        </ol>
      </div>
    </Reveal>
    <div className="bulk">
      <div className="wrap flex flex-wrap items-center justify-between gap-6">
        <div>
          <h2>Ordering in bulk?</h2>
          <p>Restaurants, retail shops, mushroom growers and wholesale buyers can ask us about quantities and pricing.</p>
        </div>
        <ChatButton bulk>Enquire on WhatsApp</ChatButton>
      </div>
    </div>
  </section>
}
