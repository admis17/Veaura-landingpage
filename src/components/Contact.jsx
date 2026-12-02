import ContactWithGlobe from './ui/contact-with-globe'

export default function Contact() {
  // The `dark` class switches the component's dark styles on inside this frosted ink panel.
  // The text colour is set here too, because the globe draws with the current text colour.
  return (
    <div
      id="contact"
      className="dark flex min-h-svh scroll-mt-28 flex-col justify-center overflow-hidden border-t border-ink/10 bg-gradient-to-br from-ink/80 via-ink/70 to-ink/85 text-zinc-300 backdrop-blur-3xl"
    >
      <ContactWithGlobe
        subtitle=""
        title="Ready to build your aura?"
        description="Book a free 30-minute strategy call. No obligations, no jargon. We are based in Navi Mumbai and work across India."
        className="bg-transparent py-8 dark:bg-transparent"
      />
    </div>
  )
}
