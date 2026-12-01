import React from 'react'
import Hero from '../components/Hero'
import Navbar from '../components/Navbar'
import AboutMe from '../components/AboutMe'

function HomePage() {
  return (
    <main className="min-h-screen bg-[#F9DDB1] text-[#291C0E] font-zilla selection:bg-[#6E473B] selection:text-[#F3ECE2]">
      <Navbar />
      <Hero />
      <AboutMe />
    </main>
  )
}

export default HomePage