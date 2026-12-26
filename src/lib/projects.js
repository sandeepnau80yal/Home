import { BookOpen, MessagesSquare, Wrench } from 'lucide-react'

// The homepage shortcuts and Selected Work use the same names and destinations.
export const webProjects = [
  {
    id: 'oryn-reader',
    name: 'Oryn Reader',
    icon: BookOpen,
    shortcut: 'EPUBs & PDFs',
    stack: 'EPUB / PDF',
    description: 'Read EPUBs and PDFs in one browser library. Switch devices and pick up where you left off.',
    tags: ['JavaScript', 'epub.js', 'React'],
    github: 'https://github.com/sandeepnau80yal/OrynReader',
    live: 'https://oryn.nau80yal.in/',
    media: {
      type: 'gallery',
      images: [
        {
          src: '/images/projects/oryn-reader/01home.png',
          label: 'Sign In',
          alt: 'Oryn Reader sign-in screen',
        },
        {
          src: '/images/projects/oryn-reader/02library.png',
          label: 'Library',
          alt: 'Oryn Reader library view with uploaded books',
        },
        {
          src: '/images/projects/oryn-reader/03dark.png',
          label: 'Dark Theme',
          alt: 'Oryn Reader displaying a book in dark theme',
        },
        {
          src: '/images/projects/oryn-reader/04sepia.png',
          label: 'Sepia Theme',
          alt: 'Oryn Reader displaying a book in sepia theme',
        },
      ],
    },
  },

  {
    id: 'abyss-chat',
    name: 'AbyssChat',
    icon: MessagesSquare,
    shortcut: 'Temporary rooms',
    stack: 'MERN / REAL-TIME',
    description: 'Create a temporary chat room and share its code. Messages disappear when the last person leaves.',
    tags: ['React', 'Node.js', 'Express', 'Socket.io'],
    github: 'https://github.com/sandeepnau80yal/AbyssChat',
    live: 'https://abyss.nau80yal.in/',
    media: {
      type: 'gallery',
      images: [
        {
          src: '/images/projects/abyss-chat/01home.png',
          label: 'Home',
          alt: 'AbyssChat home screen with options to create or join a room',
        },
        {
          src: '/images/projects/abyss-chat/02join.png',
          label: 'Join Room',
          alt: 'AbyssChat joining a room with a room code',
        },
        {
          src: '/images/projects/abyss-chat/03pass.png',
          label: 'Password',
          alt: 'AbyssChat room password prompt',
        },
        {
          src: '/images/projects/abyss-chat/04interface.png',
          label: 'Live Room',
          alt: 'AbyssChat live room with messages and participant status',
        },
      ],
    },
  },

  {
    id: 'web-tools',
    name: 'Web Tools',
    icon: Wrench,
    shortcut: 'In progress',
    stack: 'VITE / TYPESCRIPT',
    description: 'A collection of small browser utilities. The hub is live, and I’m building a to-do list as the first tool.',
    tags: ['Vite', 'TypeScript', 'Vercel'],
    live: 'https://tools.nau80yal.in/',
    media: { type: 'illustration', src: '/images/projects/web-tools/toolbox.svg' },
  },
]

export const engineeringProjects = [
  {
    id: 'saycaster',
    name: 'SayCaster',
    stack: 'PYTHON / PYGAME',
    description: 'A pseudo-3D raycasting engine built with custom vector math, trigonometric rendering, and fisheye correction.',
    tags: ['Python', 'PyGame', 'Vector Math'],
    github: 'https://github.com/sandeepnau80yal/SayCaster',
    media: {
      type: 'gallery',
      images: [
        {
          src: '/images/projects/saycaster/preview-still.png',
          label: 'Still',
          alt: 'SayCaster raycasting engine screenshot with 2D minimap',
        },
        {
          src: '/images/projects/saycaster/preview.gif',
          optimizedSrc: '/images/projects/saycaster/preview.webp',
          poster: '/images/projects/saycaster/preview-still.png',
          isGif: true,
          label: 'Demo GIF',
          alt: 'SayCaster live raycasting demo animation',
        },
      ],
    },
  },

  {
    id: 'mc-ec2',
    name: 'Minecraft EC2',
    stack: 'AWS / EC2',
    description: 'A self-hosted Minecraft server on AWS, configured for ten concurrent players with mods and server tuning.',
    tags: ['AWS', 'Linux', 'EC2', 'DevOps'],
    github: '',
    media: { type: 'single', image: null },
  },
]
