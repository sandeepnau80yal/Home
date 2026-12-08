import { useState } from 'react'
import { Home, User, FolderGit2, Mail } from 'lucide-react'
import {
  TooltipProvider,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const navItems = [
  { name: 'Home', id: 'home', icon: Home, index: '00' },
  { name: 'About', id: 'about', icon: User, index: '01' },
  { name: 'Projects', id: 'projects', icon: FolderGit2, index: '02' },
  { name: 'Contact', id: 'contact', icon: Mail, index: '03' },
]

const Nav = ({ activeSection, onNavigate }) => {
  const [localActive, setLocalActive] = useState('home')
  const active = activeSection ?? localActive

  const handleLinkClick = (id) => {
    setLocalActive(id)
    if (onNavigate) {
      onNavigate(id)
    } else {
      document.getElementById(id)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
  }

  return (
    <TooltipProvider delayDuration={80}>
      <nav
        aria-label="Section navigation"
        className="fixed right-3 md:right-8 top-1/2 -translate-y-1/2 z-50 h-[50vh] min-h-[280px] max-h-[500px] flex items-center"
      >
        <div
          className="relative h-full w-12 md:w-14 flex flex-col items-center justify-between py-4 md:py-6 bg-[#000000]/85 backdrop-blur-xl border border-[#505050]/80 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.8),0_0_0_1px_rgba(255,255,255,0.05)] transition-all cursor-none [&_*]:cursor-none"
          role="group"
          aria-label="Portfolio sections"
          data-cursor-hover
        >
          {/* Subtle top indicator dot */}
          <div className="w-1 h-1 rounded-full bg-[#087099]/70" aria-hidden="true" />

          {/* Section Logo / Icon Buttons */}
          <div className="flex flex-col items-center gap-3 md:gap-5 my-auto">
            {navItems.map(({ name, id, icon: Icon, index }) => {
              const isActive = active === id

              return (
                <Tooltip key={id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => handleLinkClick(id)}
                      aria-current={isActive ? 'location' : undefined}
                      aria-label={`${name} section`}
                      className={cn(
                        'group relative flex items-center justify-center w-9 h-9 md:w-10 md:h-10 rounded-full transition-all duration-200 outline-none',
                        isActive
                          ? 'bg-[#0092cc] text-[#000000] shadow-[0_0_16px_rgba(0,146,204,0.55)] scale-105'
                          : 'text-[#a0a0a0] hover:text-[#ffffff] hover:bg-[#ffffff]/10'
                      )}
                    >
                      <Icon className="w-4 h-4 md:w-4.5 md:h-4.5 transition-transform duration-200 group-hover:scale-110" />
                      {isActive && (
                        <span
                          className="absolute -right-1 w-1.5 h-1.5 rounded-full bg-[#0092cc] shadow-[0_0_8px_#0092cc]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="left"
                    sideOffset={12}
                    className="font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 bg-[#000000] border border-[#087099]/50 text-[#f0f0f0] shadow-xl"
                  >
                    <span className="text-[#087099] font-semibold">{index}</span>
                    <span className="font-semibold text-[#ffffff]">{name}</span>
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </div>

          {/* Subtle bottom indicator dot */}
          <div className="w-1 h-1 rounded-full bg-[#087099]/70" aria-hidden="true" />
        </div>
      </nav>

      <div className="fixed bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-[#000000] to-transparent pointer-events-none z-20" aria-hidden="true" />
    </TooltipProvider>
  )
}

export default Nav
