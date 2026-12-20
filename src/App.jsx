import Navbar from './components/Navbar'
import Hero from './components/HeroSection'
import About from './components/About'
import Services from './components/Services'
import RealEstate from './components/RealEstate'
import Results from './components/Results'
import Pricing from './components/Pricing'
import Process from './components/Process'
import Contact from './components/Contact'

export default function App() {
  return (
    <div className="min-h-screen bg-pearl">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Services />
        <RealEstate />
        <Process />
        <Results />
        <Pricing />
        <Contact />
      </main>
    </div>
  )
}
