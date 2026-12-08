import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#0092cc] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default:
          'bg-[#0092cc] text-[#000000] shadow hover:bg-[#ffffff] hover:text-[#000000]',
        destructive:
          'bg-[#505050] text-[#ffffff] shadow-sm hover:bg-[#a0a0a0] hover:text-[#000000]',
        outline:
          'border border-[#505050] bg-[#000000]/80 text-[#f0f0f0] shadow-sm hover:border-[#ffffff] hover:text-[#ffffff] hover:bg-[#ffffff]/10',
        secondary:
          'bg-[#505050]/25 text-[#f0f0f0] shadow-sm hover:bg-[#505050]/45 hover:text-[#ffffff]',
        ghost: 'hover:bg-[#ffffff]/10 hover:text-[#ffffff]',
        link: 'text-[#0092cc] underline-offset-4 hover:underline hover:text-[#ffffff]',
      },
      size: {
        default: 'h-9 px-4 py-2',
        sm: 'h-8 rounded-md px-3 text-xs',
        lg: 'h-10 rounded-md px-8',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  const Comp = asChild ? Slot : 'button'
  return (
    <Comp
      className={cn(buttonVariants({ variant, size, className }))}
      ref={ref}
      {...props}
    />
  )
})
Button.displayName = 'Button'

// eslint-disable-next-line react-refresh/only-export-components
export { Button, buttonVariants }
