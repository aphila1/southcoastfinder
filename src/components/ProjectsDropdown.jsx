import { useState, useRef, useEffect } from 'react'
import { FolderGit2, ExternalLink, ChevronDown } from 'lucide-react'

const MY_PROJECTS = [
  {
    name: 'Learn to Game',
    description: 'Play games to cure boredom',
    url: 'https://learn-to-game.netlify.app'
  },
  {
    name: 'Your own website',
    description: 'Want me to build you one? contact me',
	url: 'https://docs.google.com/forms/d/e/1FAIpQLSdcut1xTxsc7HhFAdaBO5QQ0uBWgCm2CkhZwnKgx1t3kZ6LvQ/viewform?usp=publish-editor'
  }
]

export default function ProjectsDropdown() {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef(null)

  // Close dropdown automatically when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-xs border border-white/25 text-white px-3 py-1.5 rounded-full transition cursor-pointer"
      >
        <FolderGit2 className="h-3.5 w-3.5" />
        Projects
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 rounded-xl bg-white text-slate-900 shadow-xl border border-slate-200 py-1.5 z-50 text-left">
          <p className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            More Apps & Games Built by Me
          </p>

          {MY_PROJECTS.map((project, idx) => (
            <a
              key={idx}
              href={project.url}
              target="_blank"
              rel="noreferrer"
              onClick={() => setIsOpen(false)}
              className="block px-3.5 py-2.5 hover:bg-teal-50 transition group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 group-hover:text-teal-700">
                  {project.name}
                </span>
                <ExternalLink className="h-3 w-3 text-slate-400 group-hover:text-teal-700" />
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                {project.description}
              </p>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}