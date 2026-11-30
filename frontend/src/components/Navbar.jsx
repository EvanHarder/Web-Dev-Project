const navLinks = [
  { name: 'Home', href: '/' },
  { name: 'Vehicle Details', href: '/detail' },
  { name: 'Profile', href: '/profile' },
]

function Navbar() {
  return (
    <nav
      aria-label="Main navigation"
      className="fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-neutral-950/90 via-neutral-950/55 to-transparent"
    >
      <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <a
          href="/"
          className="text-xl font-semibold tracking-wide text-white transition-colors hover:text-(--accent)"
        >
          AutoVault
        </a>
        <ul className="flex flex-wrap items-center justify-end gap-1 text-sm font-medium text-white sm:gap-2 sm:text-base">
          {navLinks.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="inline-block rounded-full px-3 py-2 text-white/90 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
              >
                {link.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar;