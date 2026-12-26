import { Link } from 'react-router-dom'
import { webProjects } from '../lib/projects'
import { SocialLinks } from '../components/SocialLinks'
import { Button } from '@/components/ui/button'
import { ArrowUpRight, ArrowDown } from 'lucide-react'

const Home = () => (
  <div className="w-full max-w-[1120px] min-h-[100svh] mx-auto flex flex-col justify-between pt-6 sm:pt-16 pb-7 md:pb-10">
    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.66fr)_minmax(17rem,1fr)] items-center gap-12 lg:gap-[7vw] flex-1 py-[clamp(2.5rem,6vh,5rem)]">
      <div className="min-w-0 flex flex-col [container-type:inline-size]">
        <p className="eyebrow mono mb-6">
          MERN · C++ · PYTHON · AWS/GCP
        </p>
        <h1 className="m-0 font-bold tracking-[-0.065em] text-white text-[min(11.6cqw,5rem)] leading-[1.04]">
          I build things<br />
          <span className="text-brand-cyan whitespace-nowrap">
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
        <p className="max-w-[34rem] mt-6 text-palette-mid text-[clamp(1rem,1.3vw,1.12rem)] leading-[1.7]">
          Hey, I’m Sandeep, a developer based in Gurgaon. I build web apps and experiment with graphics and cloud infrastructure.
        </p>
        <div className="hero-actions mt-8">
          <Button asChild size="lg" className="bg-brand-cyan text-black font-semibold">
            <Link to="/#projects">
              Explore my work <ArrowUpRight className="ml-1 w-4 h-4" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-white/20">
            <Link to="/#about">
              A little about me <ArrowDown className="ml-1 w-4 h-4" />
            </Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="text-palette-light">
            <a
              href="/Sandeep%20Nautiyal%20-%20Resume.pdf"
              download="Sandeep-Nautiyal-Resume.pdf"
            >
              Resume <ArrowDown className="ml-1 w-4 h-4" />
            </a>
          </Button>
        </div>
        <nav
          aria-label="Project shortcuts"
          className="mt-6 grid gap-x-3 border-t border-white/15 pt-3 @min-[31rem]:grid-cols-3"
        >
          {webProjects.map(({ id, name, live, icon: Icon, shortcut }) => (
            <a
              key={id}
              href={live}
              target="_blank"
              rel="noopener noreferrer"
              className="group grid min-h-12 grid-cols-[auto_1fr_auto] items-center gap-x-2 rounded-md py-2 @min-[31rem]:grid-cols-[auto_1fr]"
            >
              <Icon aria-hidden="true" className="size-[1.15rem] text-brand-cyan @min-[31rem]:row-span-2" />
              <span className="flex items-center gap-1 text-[0.93rem] font-semibold leading-snug text-white transition-colors group-hover:text-brand-cyan group-focus-visible:text-brand-cyan">
                {name}
                <ArrowUpRight aria-hidden="true" className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
              <span className="text-[0.81rem] leading-snug text-palette-mid @max-[17rem]:col-start-2 @min-[31rem]:col-start-2">
                {shortcut}
              </span>
            </a>
          ))}
        </nav>
        <div className="hero-socials flex flex-wrap items-center gap-x-4 mt-5">
          <span className="mono text-[0.67rem] tracking-[0.13em] text-palette-mid uppercase">Find me elsewhere</span>
          <SocialLinks linkClassName="size-11" iconClassName="size-[1.15rem]" />
        </div>
      </div>

      <aside className="w-full max-w-[21rem] sm:max-lg:max-w-none sm:max-lg:grid sm:max-lg:grid-cols-[minmax(0,17rem)_1fr] sm:max-lg:items-center sm:max-lg:gap-10 lg:justify-self-end" aria-label="Developer focus">
        <img
          src="/Profile.jpg"
          alt="Sandeep Nau80yal"
          width="400"
          height="400"
          className="block w-full rounded-xl grayscale hover:grayscale-0 transition-[filter] duration-300"
        />
        <div className="flex items-start justify-between gap-4 pt-5 sm:max-lg:pt-0 sm:max-lg:flex-col-reverse">
          <div>
            <span className="eyebrow mono">Currently exploring</span>
            <p className="mt-2 text-palette-light text-base leading-snug">
              Cloud infrastructure<br /> Developer tools<br /> &amp; AI Integration
            </p>
          </div>
          <img src="/icons/bat.svg" alt="Bat" className="size-8 mt-1" />
        </div>
      </aside>
    </div>

    <div className="flex items-center gap-4 text-palette-mid mono text-[0.62rem] tracking-[0.13em] uppercase pt-6 mt-auto">
      <span className="w-8 h-px bg-brand-cyan" />
      <span>Scroll to explore</span>
      <span className="flex-1 h-px bg-white/15" />
    </div>
  </div>
)

export default Home
