import { Code2, Cloud, GitBranch, Terminal } from 'lucide-react'
import { SocialTileGrid } from '../components/SocialLinks'

const skills = [
  { name: 'Development', icon: Code2 },
  { name: 'Cloud', icon: Cloud },
  { name: 'DevOps', icon: GitBranch },
  { name: 'Linux', icon: Terminal },
]

const About = () => (
  <div className="w-[min(1040px,calc(100%-clamp(2rem,8vw,6rem)))] max-w-full min-h-screen mx-auto py-20 md:py-28">
    <header className="max-w-[49rem] mb-10 md:mb-14">
      <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] font-medium uppercase mb-3">01 / About</p>
      <h2 className="m-0 font-bold tracking-[-0.065em] text-[#ffffff] text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.03]">
        $whoami<br /><span className="text-[#0092cc]">Built by doing.</span>
      </h2>
    </header>

    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(250px,0.75fr)] gap-4">
      <article className="relative rounded-[10px] border border-[#505050]/60 bg-[#000000] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_8px_30px_rgba(0,0,0,0.45)] transition-[border-color,box-shadow] duration-200 hover:border-[#ffffff]/60 p-5 md:p-8 text-left">
        <p className="text-[#ffffff] text-[1.12rem] leading-[1.85]">
          Hi, I’m Sandeep, a developer based in Gurgaon-NCR. I build robust systems and enjoy understanding how things work under the hood. From secure real-time communication with AbyssChat to a raycasting engine built from scratch with SayCaster, I like turning ideas into working systems.
        </p>
        <p className="text-[#a0a0a0] text-[0.96rem] leading-[1.85] mt-4">
          I’ve also built OrynReader, worked with AWS infrastructure, and experimented across different areas of software development. I learn new technologies by putting them to work in projects, not just reading about them.
        </p>
        <p className="text-[#a0a0a0] text-[0.96rem] leading-[1.85] mt-4">
          The <span className="mono text-[#0092cc] font-semibold">“80”</span> in nau80yal is a nod to the legacy port <span className="mono text-[#087099] font-medium">80</span> — a small reminder that the things I make are meant to connect ideas with people.
        </p>
        <blockquote className="my-7 py-3.5 pl-5 pr-4 border-l-2 border-[#0092cc] text-[#f0f0f0] text-[1.05rem] italic leading-[1.65]">
          <span className="text-[#087099] mr-1">“</span>Jack of all trades, master of none, still better than master of one.<span className="text-[#087099] ml-1">”</span>
        </blockquote>
      </article>

      <aside className="flex flex-col gap-4">
        <div className="relative rounded-[10px] border border-[#505050]/60 bg-[#000000] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_8px_30px_rgba(0,0,0,0.45)] transition-[border-color,box-shadow] duration-200 hover:border-[#ffffff]/60 p-5 md:p-8">
          <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] uppercase font-medium">What I work with</p>
          <div className="grid grid-cols-2 gap-3 mt-5">
            {skills.map(({ name, icon: Icon }) => (
              <button
                key={name}
                type="button"
                data-cursor-hover
                className="group relative flex flex-col items-center justify-center p-3.5 sm:p-4 rounded-xl border border-[#505050]/50 bg-[#000000] hover:bg-[#ffffff]/5 hover:border-[#ffffff] transition-all duration-200 hover:-translate-y-0.5 outline-none focus-visible:border-[#ffffff] shadow-sm"
              >
                <div className="w-10 h-10 rounded-lg border border-[#505050]/40 bg-[#505050]/15 flex items-center justify-center mb-2 text-[#a0a0a0] group-hover:text-[#ffffff] group-hover:border-[#ffffff] group-hover:bg-[#ffffff]/15 transition-all duration-200">
                  <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                </div>
                <span className="mono text-[0.7rem] tracking-[0.08em] uppercase text-[#a0a0a0] group-hover:text-[#ffffff] font-medium transition-colors text-center">
                  {name}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative rounded-[10px] border border-[#505050]/60 bg-[#000000] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_8px_30px_rgba(0,0,0,0.45)] transition-[border-color,box-shadow] duration-200 hover:border-[#ffffff]/60 p-5 md:p-8">
          <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] uppercase font-medium">On the internet</p>
          <p className="mt-3 text-[#a0a0a0] text-sm leading-relaxed">Open to ideas, collaborations, and good conversations.</p>
          <SocialTileGrid className="mt-5" />
        </div>
      </aside>
    </div>
  </div>
)

export default About
