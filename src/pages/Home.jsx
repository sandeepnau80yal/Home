import { Link } from 'react-router-dom'
import { SocialLinks } from '../components/SocialLinks'
import { Button } from '@/components/ui/button'
import { ArrowUpRight, ArrowDown } from 'lucide-react'

const Home = () => (
  <div className="w-full max-w-[1120px] min-h-[100svh] mx-auto flex flex-col justify-between pt-8 sm:pt-[clamp(7rem,12vh,9.5rem)] pb-8 md:pb-12">
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.2fr)_minmax(290px,0.8fr)] items-center gap-[clamp(2.5rem,7vw,7rem)] flex-1 py-[clamp(2.5rem,6vh,5rem)]">
      <div className="min-w-0 flex flex-col [container-type:inline-size]">
        <p className="mono text-[0.82rem] tracking-[0.16em] text-[#087099] font-medium uppercase mb-5">
          MERN · C++ · PYTHON · AWS/GCP
        </p>
        <h1 className="m-0 font-bold tracking-[-0.075em] text-[#ffffff] text-[min(11.5cqw,3.2rem)] lg:text-[clamp(3.2rem,6.2vw,5.2rem)] leading-[0.98] max-w-[13ch]">
          I build things<br />
          <span className="text-[#0092cc] sm:whitespace-nowrap">
            for the open{' '}
            <Link
              to="/web"
              data-cursor-hover
              data-cursor-text="PLAY"
              aria-label="Open secret Mario-style tech runner game"
              className="group relative inline-block text-inherit no-underline transition-colors duration-200 hover:text-[#a855f7] focus-visible:text-[#a855f7] hover:drop-shadow-[0_0_20px_rgba(168,85,247,0.85)] outline-none"
            >
              web
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-1 left-0 right-0 h-[3px] rounded-full bg-gradient-to-r from-[#a855f7] via-[#c084fc] to-[#a855f7] opacity-0 scale-x-50 group-hover:opacity-100 group-hover:scale-x-100 transition-all duration-200 shadow-[0_0_12px_rgba(168,85,247,0.9)]"
              />
            </Link>
            .
          </span>
        </h1>
        <p className="max-w-[34rem] mt-7 text-[#a0a0a0] text-[clamp(0.98rem,1.4vw,1.12rem)] leading-[1.8]">
          Hey, I'm Sandeep. I've built ephemeral chat rooms, a raycasting engine in Pygame, an EPUB reader, and a modded Minecraft server on AWS.
        </p>
        <div className="flex flex-wrap gap-3.5 mt-9">
          <Button asChild size="lg" className="bg-[#0092cc] text-[#000000] hover:bg-[#ffffff] hover:text-[#000000] font-semibold px-5.5 py-2.5">
            <Link to="/#projects">
              Explore my work <ArrowUpRight className="ml-1 w-4 h-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-[#505050] bg-[#000000]/80 text-[#f0f0f0] hover:bg-[#ffffff]/10 hover:text-[#ffffff] hover:border-[#ffffff] px-5.5 py-2.5">
            <Link to="/#about">
              A little about me <ArrowDown className="ml-1 w-4 h-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-[#505050] bg-[#000000]/80 text-[#f0f0f0] hover:bg-[#ffffff]/10 hover:text-[#ffffff] hover:border-[#ffffff] px-5.5 py-2.5">
            <a
              href="/Sandeep%20Nautiyal%20-%20Resume.pdf"
              download="Sandeep-Nautiyal-Resume.pdf"
            >
              Resume <ArrowDown className="ml-1 w-4 h-4" />
            </a>
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-5 mt-11">
          <span className="mono text-[0.75rem] tracking-[0.14em] text-[#087099] uppercase">Find me elsewhere</span>
          <SocialLinks linkClassName="w-11 h-11" iconClassName="w-5 h-5" />
        </div>
      </div>

      <aside className="relative p-2 md:p-4 w-full max-w-[30rem] mx-auto lg:max-w-none" aria-label="Developer focus">
        <div className="absolute -inset-x-2 sm:-inset-x-6 -inset-y-10 overflow-hidden opacity-35 pointer-events-none" aria-hidden="true">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[17rem] aspect-square rounded-full border border-[#087099]/30" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[23rem] aspect-square rounded-full border border-[#087099]/30" />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[29rem] aspect-square rounded-full border border-[#087099]/30" />
        </div>

        <div className="relative rounded-[12px] border border-[#505050]/60 bg-[#000000] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_12px_40px_rgba(0,0,0,0.5)] transition-[border-color,box-shadow] duration-200 hover:border-[#ffffff]/60 p-6 md:p-8">
          <div className="grid place-items-center w-[clamp(7.5rem,13vw,9.5rem)] aspect-square mx-auto my-7 overflow-hidden rounded-full border border-[#505050] bg-[#000000] shadow-[0_0_0_6px_rgba(0,146,204,0.08),0_0_30px_rgba(0,146,204,0.12)]">
            <img src="/Profile.jpg" alt="Sandeep Nau80yal" className="block w-full h-full object-cover rounded-full aspect-square" />
          </div>

          <div className="flex items-center justify-between gap-4 pt-5 mt-5 border-t border-[#505050]/60">
            <div>
              <span className="mono text-xs text-[#087099] uppercase tracking-widest font-medium">Currently exploring</span>
              <p className="mt-1.5 text-[#f0f0f0] text-sm md:text-[0.95rem] leading-snug">
                Cloud infrastructure<br /> Developer tools<br /> &amp; AI Integration
              </p>
            </div>
            <img
              src="/icons/bat.svg"
              alt="Bat"
              className="w-7 h-7 object-contain opacity-75 hover:opacity-100 transition-opacity"
            />
          </div>
        </div>
      </aside>
    </div>

    <div className="flex items-center gap-4 text-[#087099] mono text-[0.62rem] tracking-[0.13em] uppercase pt-6 mt-auto">
      <span className="w-14 h-px bg-[#505050]" />
      <span>Scroll to explore</span>
      <span className="w-14 h-px bg-[#505050]" />
    </div>
  </div>
)

export default Home
