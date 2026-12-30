import { EnquiryProvider } from '../components/Enquiry'
import Header from '../layouts/Header'
import Hero from '../sections/Hero'
import Products from '../sections/Products'
import About from '../sections/About'
import FAQs from '../sections/FAQs'
import Footer from '../layouts/Footer'
import '../styles/storefront.css'

export default function Storefront() {
  return <EnquiryProvider>
    <a className="skip" href="#products">Skip to products</a>
    <Header />
    <main>
      <Hero />
      <Products />
      <About />
      <FAQs />
    </main>
    <Footer />
  </EnquiryProvider>
}
