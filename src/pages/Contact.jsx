import { useState } from 'react'
import { SocialLinks } from '../components/SocialLinks'
import { Button } from '@/components/ui/button'
import { ArrowUpRight, Check } from 'lucide-react'

const Contact = () => {
  const [submitted, setSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [form, setForm] = useState({ name: '', email: '', message: '' })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setIsSubmitting(true)
    setSubmitError('')

    try {
      const response = await fetch(`https://formspree.io/f/${import.meta.env.VITE_YOUR_FORM_ID}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          ...form,
          _subject: `Portfolio Contact from ${form.name}`,
        }),
      })

      if (!response.ok) throw new Error('Message could not be sent')
      setSubmitted(true)
      setForm({ name: '', email: '', message: '' })
    } catch (error) {
      console.error(error)
      setSubmitError('Could not send right now. Please try emailing sandeep@nau80yal.in directly.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }))
    if (submitError) setSubmitError('')
  }

  return (
    <div className="w-full max-w-[1120px] mx-auto py-20 md:py-28">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-start gap-10 lg:gap-16">
        {/* Left Column: Clean editorial typography & direct links (no extra boxes) */}
        <div className="flex flex-col">
          <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] font-medium uppercase mb-3">
            03 / Get in touch
          </p>

          <h2 className="m-0 font-bold tracking-[-0.065em] text-[#ffffff] text-[clamp(2.6rem,5.5vw,4.3rem)] leading-[1.03]">
            You got something?<br />
            <span className="text-[#0092cc]">Let’s talk!</span>
          </h2>

          <p className="mt-5 text-[#a0a0a0] text-[clamp(0.95rem,1.2vw,1.05rem)] leading-[1.75] max-w-[30rem]">
            Have something to say, or something interesting to build? I’d be glad to hear from you.
          </p>

          <div className="w-full h-px my-7 bg-[#505050]/40" />

          <div className="flex flex-col gap-6">
            <div>
              <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] uppercase font-medium">
                Direct line
              </p>
              <a
                className="inline-flex items-center gap-2 mt-2 text-[#ffffff] text-[clamp(0.9rem,4vw,1.05rem)] md:text-[clamp(1.05rem,1.4vw,1.22rem)] font-medium hover:text-[#0092cc] transition-colors group"
                href="mailto:sandeep@nau80yal.in"
                data-cursor-hover
              >
                <span>sandeep@nau80yal.in</span>
                <ArrowUpRight
                  className="w-4 h-4 text-[#0092cc] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>
            </div>

            <div>
              <p className="mono text-[0.68rem] tracking-[0.13em] text-[#087099] uppercase font-medium mb-3">
                Connect over
              </p>
              <SocialLinks linkClassName="w-10 h-10" iconClassName="w-4.5 h-4.5" />
            </div>

            <p className="text-[#a0a0a0] text-[0.84rem] leading-[1.6] flex items-center gap-2.5 pt-1">
              <span
                className="inline-block w-1.5 h-1.5 rounded-full bg-[#0092cc] shadow-[0_0_8px_rgba(0,146,204,0.65)] shrink-0"
                aria-hidden="true"
              />
              <span>
                Tech ain’t tech if it ain’t fun. <span className="text-[#f0f0f0] font-medium">Cheers!</span>
              </span>
            </p>
          </div>
        </div>

        {/* Right Column: Single clean Form Card matching the site's card surface */}
        <div className="relative rounded-[10px] border border-[#505050]/60 bg-[#000000] shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_8px_30px_rgba(0,0,0,0.45)] transition-[border-color,box-shadow] duration-200 hover:border-[#ffffff]/60 p-4 min-[400px]:p-6 sm:p-8 w-full">
          {submitted ? (
            <div className="py-12 px-4 text-center" role="status">
              <span className="grid w-11 h-11 place-items-center mx-auto rounded-full border border-[#0092cc] text-[#0092cc]">
                <Check className="w-5 h-5" />
              </span>
              <h3 className="mt-4 mb-2 text-2xl text-[#ffffff] font-bold tracking-tight">
                Message sent.
              </h3>
              <p className="text-[#a0a0a0] text-sm leading-relaxed max-w-[28ch] mx-auto">
                Thanks for reaching out. I’ll get back to you soon.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                data-cursor-hover
                className="mt-6 text-xs mono text-[#0092cc] hover:text-[#ffffff] transition-colors underline underline-offset-4 outline-none"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-5">
              <label htmlFor="contact-name" className="grid gap-2 text-[#a0a0a0] text-[0.68rem] mono tracking-[0.13em] uppercase">
                Name
                <input
                  id="contact-name"
                  type="text"
                  placeholder="Your name"
                  value={form.name}
                  onChange={handleChange('name')}
                  required
                  className="w-full px-4 py-3 border border-[#505050]/60 rounded-lg outline-none text-[#f0f0f0] bg-[#000000] text-sm placeholder:text-[#a0a0a0]/45 focus:border-[#0092cc] transition-colors font-sans normal-case"
                />
              </label>

              <label htmlFor="contact-email" className="grid gap-2 text-[#a0a0a0] text-[0.68rem] mono tracking-[0.13em] uppercase">
                Email
                <input
                  id="contact-email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange('email')}
                  required
                  className="w-full px-4 py-3 border border-[#505050]/60 rounded-lg outline-none text-[#f0f0f0] bg-[#000000] text-sm placeholder:text-[#a0a0a0]/45 focus:border-[#0092cc] transition-colors font-sans normal-case"
                />
              </label>

              <label htmlFor="contact-message" className="grid gap-2 text-[#a0a0a0] text-[0.68rem] mono tracking-[0.13em] uppercase">
                Message
                <textarea
                  id="contact-message"
                  placeholder="What would you like to talk about?"
                  value={form.message}
                  onChange={handleChange('message')}
                  rows={5}
                  required
                  className="w-full px-4 py-3 border border-[#505050]/60 rounded-lg outline-none text-[#f0f0f0] bg-[#000000] text-sm placeholder:text-[#a0a0a0]/45 focus:border-[#0092cc] transition-colors font-sans normal-case resize-y"
                />
              </label>

              {submitError && (
                <p
                  role="alert"
                  className="text-xs text-[#f0f0f0] border border-[#087099]/60 bg-[#087099]/10 rounded-lg px-3.5 py-2.5"
                >
                  {submitError}
                </p>
              )}

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="bg-[#0092cc] text-[#000000] hover:bg-[#ffffff] hover:text-[#000000] font-semibold mt-1 px-5.5 py-2.5 h-auto justify-self-start text-[0.9rem] transition-colors disabled:opacity-50"
              >
                {isSubmitting ? 'Sending...' : 'Send message'}
                <ArrowUpRight className="ml-1 w-4 h-4" />
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default Contact
