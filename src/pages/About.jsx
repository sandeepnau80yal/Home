import { Code2, Cloud, GitBranch, Terminal } from 'lucide-react'
import { SocialTileGrid } from '../components/SocialLinks'

const skills = [
  { name: 'Development', icon: Code2 },
  { name: 'Cloud', icon: Cloud },
  { name: 'DevOps', icon: GitBranch },
  { name: 'Linux', icon: Terminal },
]

const About = () => (
  <div className="w-full max-w-[1120px] mx-auto py-20 md:py-28">
    <header className="max-w-[49rem] mb-10 md:mb-14">
      <p className="eyebrow mono mb-4">01 / About</p>
      <h2 className="m-0 font-bold tracking-[-0.065em] text-[#ffffff] text-[clamp(2.6rem,6vw,4.6rem)] leading-[1.03]">
        $whoami<br /><span className="text-brand-cyan">Built by doing.</span>
      </h2>
    </header>

    <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.7fr)_minmax(16rem,1fr)] gap-10 lg:gap-[8vw]">
      <article className="max-w-[42rem]">
        <p className="text-[#ffffff] text-[1.12rem] leading-[1.85]">
          Hi, I’m Sandeep, a developer based in Gurgaon-NCR. I build robust systems and enjoy understanding how things work under the hood. From secure real-time communication with AbyssChat to a raycasting engine built from scratch with SayCaster, I like turning ideas into working systems.
        </p>
        <p className="text-palette-mid text-[0.96rem] leading-[1.85] mt-4">
          I’ve also built Oryn Reader, worked with AWS infrastructure, and experimented across different areas of software development. I learn new technologies by putting them to work in projects, not just reading about them.
        </p>
        <p className="text-palette-mid text-[0.96rem] leading-[1.85] mt-4">
          The <span className="mono text-brand-cyan font-semibold">“80”</span> in nau80yal is a nod to the legacy port <span className="mono text-brand-cyan font-medium">80</span> — a small reminder that the things I make are meant to connect ideas with people.
        </p>
        <blockquote className="mt-7 pl-5 border-l-2 border-brand-cyan text-[#f0f0f0] text-[1.05rem] italic leading-[1.65]">
          <span className="text-brand-cyan mr-1">“</span>Jack of all trades, master of none, still better than master of one.<span className="text-brand-cyan ml-1">”</span>
        </blockquote>
      </article>

      <aside className="grid sm:grid-cols-2 lg:grid-cols-1 gap-9 content-start">
        <div>
          <p className="mono text-[0.68rem] tracking-[0.13em] text-brand-cyan uppercase font-medium">What I work with</p>
          <div className="mt-4 divide-y divide-white/10 border-y border-white/10">
            {skills.map(({ name, icon: Icon }) => (
              <div
                key={name}
                className="flex items-center gap-4 py-3.5"
              >
                <Icon className="size-5 text-palette-mid" />
                <span className="text-base font-medium">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mono text-[0.68rem] tracking-[0.13em] text-brand-cyan uppercase font-medium">On the internet</p>
          <p className="mt-3 text-palette-mid text-sm leading-relaxed">Open to ideas, collaborations, and good conversations.</p>
          <SocialTileGrid className="mt-5" />
        </div>
      </aside>
    </div>
  </div>
)

export default About
