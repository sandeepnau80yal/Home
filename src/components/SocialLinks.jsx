const socialPlatforms = [
  {
    name: 'LinkedIn',
    href: 'https://linkedin.com/in/sandeepnau80yal',
    path: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    name: 'GitHub',
    href: 'https://github.com/sandeepnau80yal',
    path: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  {
    name: 'Email',
    href: 'mailto:sandeep@nau80yal.in',
    path: 'M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z',
  },
]

export function SocialIcon({ href, label, className = '', children }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`inline-flex items-center justify-center rounded-full border border-[#505050] bg-transparent transition-colors duration-150 hover:border-[#ffffff] hover:bg-[#ffffff]/10 group ${className || 'w-9 h-9'}`}
    >
      {children}
    </a>
  )
}

export function SocialLinks({ className = '', linkClassName = '', iconClassName = 'w-4 h-4' }) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {socialPlatforms.map(({ name, href, path }) => (
        <SocialIcon key={name} href={href} label={name} className={linkClassName}>
          <svg className={`${iconClassName} fill-[#a0a0a0] group-hover:fill-[#ffffff] transition-colors duration-150`} viewBox="0 0 24 24">
            <path d={path} />
          </svg>
        </SocialIcon>
      ))}
    </div>
  )
}

export function SocialTileGrid({ className = '' }) {
  return (
    <div className={`grid grid-cols-3 gap-3 w-full ${className}`}>
      {socialPlatforms.map(({ name, href, path }) => (
        <a
          key={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={name}
          data-cursor-hover
          className="group relative flex items-center justify-center h-14 sm:h-16 w-full rounded-xl border border-[#505050]/50 bg-[#000000] hover:bg-[#ffffff]/5 hover:border-[#ffffff] transition-all duration-200 hover:-translate-y-0.5 outline-none focus-visible:border-[#ffffff] shadow-sm"
        >
          <svg
            className="w-5 h-5 sm:w-6 sm:h-6 text-[#a0a0a0] group-hover:text-[#ffffff] group-hover:scale-110 transition-all duration-200"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d={path} />
          </svg>
        </a>
      ))}
    </div>
  )
}
