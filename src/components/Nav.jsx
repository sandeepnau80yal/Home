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
  return (
    <TooltipProvider delayDuration={80}>
      <nav
        aria-label="Section navigation"
        className="section-nav fixed top-1/2 -translate-y-1/2 z-50 flex items-center"
      >
        <div
          className="relative w-12 md:w-14 flex flex-col items-center py-1 md:py-1.5 bg-[#0b0c0e]/95 border border-white/15 rounded-full"
          role="group"
          aria-label="Portfolio sections"
          data-cursor-hover
        >
          <div className="flex flex-col items-center gap-1 md:gap-2">
            {navItems.map(({ name, id, icon: Icon, index }) => {
              const isActive = activeSection === id

              return (
                <Tooltip key={id}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      onClick={() => onNavigate(id)}
                      aria-current={isActive ? 'location' : undefined}
                      aria-label={`${name} section`}
                      className={cn(
                        'group relative flex items-center justify-center size-11 touch-manipulation focus-visible:ring-2 focus-visible:ring-white rounded-full transition-all duration-200 outline-none',
                        isActive
                          ? 'bg-brand-cyan text-black'
                          : 'text-[#a0a0a0] hover:text-[#ffffff] hover:bg-[#ffffff]/10'
                      )}
                    >
                      <Icon className="w-4 h-4 md:w-4.5 md:h-4.5 transition-transform duration-200 group-hover:scale-110" />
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
        </div>
      </nav>
    </TooltipProvider>
  )
}

export default Nav
