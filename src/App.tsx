import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Warp, WorldArt } from './Biomes'
import { Dino } from './PixelArt'
import { beats, code, contact, entries, portals, worlds, profile, skills, training, tofuSystems, portraitImage, resumeFiles, type PortfolioImage } from './story'
import { usePreparedImage, retryImage, markImageUnavailable } from './imageReadiness'
import { chapterStops, readingStops, routeLength, useJourney, type ReadingStopId } from './useJourney'
import { useJourneyAudio } from './useJourneyAudio'
import { bindScenery } from './scenery'
import resumeUrl from './assets/aslan-resume.txt?url'

const iconPaths = {
  list: 'M3 4h3v3H3z M9 4h12v3H9z M3 11h3v3H3z M9 11h12v3H9z M3 18h3v3H3z M9 18h12v3H9z',
  dino: 'M14 3h8v2h2v9h-7v5h-2v4h-4v-4H8v4H5v-5H3v-2H1v-5h2v3h4v-2h3V7h2V5h2Z M17 6v2h2V6Z M19 11v1h5v-1Z',
  arrow: 'M12 4h3v3h3v3h3v4h-3v3h-3v3h-3v-4h3v-3H3v-3h12V8h-3Z',
  mouse: 'M8 2h8v2h3v16h-3v2H8v-2H5V4h3ZM8 5v14h8V5ZM11 6h2v5h-2Z',
  flag: 'M4 3h16v11h-3v-3H7v11H4Zm3 3v2h10V6Z',
  star: 'M10 2h4v7h7v4h-7v8h-4v-8H3V9h7Z',
  crystal: 'M10 2h4v4h4v4h3v5h-3v3h-4v4h-4v-4H6v-3H3v-5h3V6h4Zm0 8v5h4v-5Z',
  box: 'M4 5h16v3h2v13H2V8h2Zm2 3v2h12V8Zm-1 5v5h14v-5h-5v2h-4v-2Z',
  signal: 'M4 5h16v2h2v12H2V7h2Zm1 4v6h14V9l-5 4h-4Zm2-1 5 3 5-3Z',
  profile: 'M9 4h6v2h2v7h-2v2H9v-2H7V6h2ZM7 16h10v2h3v4H4v-4h3Z',
  previous: 'M14 4h3v4h-4v3h8v3h-8v3h4v4h-3v-3h-4v-3H6v-5h4V7h4Z',
  next: 'M10 4H7v4h4v3H3v3h8v3H7v4h3v-3h4v-3h4v-5h-4V7h-4Z',
  swipe: 'M10 2h4v3h3v3h3v3h-4V9h-2V7h-4v2H8v2H4V8h3V5h3ZM10 12h4v3h3v3h3v3h-4v-2h-2v-2h-4v2H8v2H4v-3h3v-3h3Z',
  play: 'M6 3h3v2h3v2h3v2h3v2h3v3h-3v2h-3v2h-3v2H9v2H6Z',
  pause: 'M5 4h5v16H5Zm9 0h5v16h-5Z',
  settings: 'M3 6h6V3h4v3h8v3h-8v3H9V9H3Zm0 10h12v-3h4v3h2v3h-2v3h-4v-3H3Z',
  soundOn: 'M2 9h4V7h3V5h3v14H9v-2H6v-2H2Zm13-1h2v2h2v4h-2v2h-2v-3h2v-2h-2Zm4-4h2v3h2v10h-2v3h-2v-4h2V8h-2Z',
  soundOff: 'M2 9h4V7h3V5h3v14H9v-2H6v-2H2Zm13-1h2v2h2V8h2v3h-2v2h2v3h-2v-2h-2v2h-2v-3h2v-2h-2Z',
}

const worldIcons = ['star', 'crystal', 'box', 'signal'] as const
type Detail = 'quick' | 'profile' | 'skills' | 'training' | 'contact' | 'settings' | 'entry' | 'system'
type OpenDetail = (kind: Detail, id?: string) => void

function Icon({ name }: { name: keyof typeof iconPaths }) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" fillRule="evenodd" shapeRendering="crispEdges" aria-hidden="true"><path d={iconPaths[name]} /></svg>
}

function Tags({ tags }: { tags: readonly string[] }) {
  return <ul className="skill-tags">{tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
}

function DetailButton({ onClick, children = 'View details' }: { onClick: () => void; children?: ReactNode }) {
  return <button className="detail-button" onClick={onClick}>{children}</button>
}

function Screenshot({ image, expanded = false, open, demoUrl }: { image: PortfolioImage; expanded?: boolean; open?: () => void; demoUrl?: string }) {
  const preview = usePreparedImage(image.preview?.src)
  const detail = usePreparedImage(expanded ? image.detail?.src : undefined)
  if (!image.preview || !image.full) return null
  const target = expanded && image.detail ? image.detail : image.preview
  const status = expanded && image.detail ? detail : preview
  const display = status === 'ready' ? target : preview === 'ready' ? image.preview : undefined
  const picture = display
    ? <img src={display.src} width={display.width} height={display.height} alt={image.alt} onError={() => markImageUnavailable(display.src)} />
    : <span className="media-placeholder">{status === 'failed' ? 'Image unavailable' : 'Loading image…'}</span>
  return <figure className={`screenshot${expanded ? ' screenshot-expanded' : ''}`}>
    <div className="preview-media" style={{ '--media-ratio': `${image.full.width} / ${image.full.height}` } as CSSProperties}>
      {demoUrl || expanded
        ? <a className="screenshot-frame" href={demoUrl || image.full.src} target="_blank" rel="noopener noreferrer" aria-label={`${demoUrl ? 'Open project website' : 'Open full-size image'}: ${image.alt}`}>{picture}</a>
        : <button type="button" className="screenshot-frame" onClick={open} aria-label={`Open details: ${image.alt}`}>{picture}</button>}
      {status === 'failed' && <button className="media-retry" onClick={() => retryImage(target.src)} aria-label={`Retry image: ${image.alt}`}>Retry image</button>}
    </div>
    {expanded && <figcaption><span>{image.caption}</span><a href={image.full.src} target="_blank" rel="noopener noreferrer" aria-label={`View image: ${image.alt} (opens in a new tab)`}>View image</a></figcaption>}
  </figure>
}

function ProfileCard({ open }: { open: OpenDetail }) {
  const portrait = portraitImage.preview
  const status = usePreparedImage(portrait?.src)
  return <aside className="story-card profile-card" aria-label="Player profile">
    <div className="profile-print">
      <div className="actual-portrait">
        {portrait && status === 'ready'
          ? <img src={portrait.src} width={portrait.width} height={portrait.height} alt={portraitImage.alt} onError={() => markImageUnavailable(portrait.src)} />
          : <div className="portrait-placeholder">AP{status === 'failed' && portrait && <button className="media-retry" onClick={() => retryImage(portrait.src)}>Retry portrait</button>}</div>}
      </div>
      <div className="print-byline"><b>{profile.name}</b><Icon name="dino" /></div>
    </div>
    <div className="profile-actions">
      <DetailButton onClick={() => open('profile')}>My story</DetailButton>
    </div>
  </aside>
}

const skillHighlights = skills.filter(group => !['ai', 'service'].includes(group.id))

function SkillsCard({ open }: { open: OpenDetail }) {
  return <aside className="story-card skills-card" aria-label="Skill inventory">
    <div className="skill-preview">
      {skillHighlights.map(group => <section key={group.id}><h3>{group.label}</h3><p>{group.items.join(' · ')}</p></section>)}
    </div>
    <DetailButton onClick={() => open('skills')}>View all skills</DetailButton>
  </aside>
}

type Navigate = (id: ReadingStopId) => void
const historyStops = [
  { id: 'icare', label: 'iCare' },
  { id: 'tofu', label: 'Tofu Skincare' },
  { id: 'training', label: 'Generation' },
] as const
const personalProjects = entries.filter(entry => entry.demoUrl)
const storeProject = entries.find(entry => entry.id === 'tofu-systems')!

function StoreIndex({ open, goTo }: { open: OpenDetail; goTo: Navigate }) {
  return <article className="story-card store-index" data-entry-id={storeProject.id}>
    <div className="photo-bar"><Icon name="box" /> Store tools <span>In use</span></div>
    <ol>{tofuSystems.map((app, i) => <li key={app.id}>
      <button onClick={() => goTo(app.id)}><span>{code(i + 1)}</span>{app.name}<Icon name="arrow" /></button>
    </li>)}</ol>
    <div className="store-footer"><span>Google Apps Script · Google Sheets</span><button className="text-action" onClick={() => open('entry', storeProject.id)}>Details</button></div>
  </article>
}

function ProjectScreen({ name, image, label, status, demo, open }: {
  name: string; image?: PortfolioImage; label: string; status?: string; demo?: string; open: () => void
}) {
  return <article className="story-card project-screen" aria-label={name}>
    <div className="photo-bar"><Icon name="crystal" />{label}<span>{status}</span></div>
    {image && <Screenshot image={image} demoUrl={demo} open={open} />}
    <div className="media-actions">
      <DetailButton onClick={open}>Behind the build</DetailButton>
      {demo && <a className="text-action" href={demo} target="_blank" rel="noopener noreferrer">Open demo</a>}
    </div>
  </article>
}

function FieldPhoto({ image, id, open, goTo }: { image?: PortfolioImage; id: string; open: () => void; goTo: Navigate }) {
  return <article className="story-card field-photo">
    {image && <Screenshot image={image} open={open} />}
    <div className="media-actions">
      <DetailButton onClick={open}>{id === 'training' ? 'Bootcamp details' : 'Role details'}</DetailButton>
      {id === 'tofu' && <button className="text-action" onClick={() => goTo('tofu-systems')}>See my 5 apps</button>}
    </div>
  </article>
}

function ResumeDownloads() {
  return <div className="resume-downloads">
    {resumeFiles.map(file => file.src && <a key={file.id} className="detail-button" href={file.src} download={file.expectedFilename}>{file.label} <span>PDF</span></a>)}
    <a className="text-action summary-download" href={resumeUrl} download="aslan-resume.txt">Summary · TXT</a>
  </div>
}

function ContactLinks() {
  return <div className="contact-actions">
    {contact.links.map(({ label, href }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label}</a>)}
  </div>
}

function ContactInfo() {
  return <>
    <a className="mail-link" href={`mailto:${contact.email}`}>{contact.email}</a>
    <a className="phone-link" href={contact.phoneHref}>{contact.phone}</a>
    <ContactLinks />
    <ResumeDownloads />
  </>
}

function ContactCard({ open }: { open: OpenDetail }) {
  return <aside className="story-card contact-card" aria-label="Contact details">
    <div className="contact-identity"><Icon name="signal" /> Aslan Promjit</div>
    <ContactInfo />
    <button className="text-action more-contact" onClick={() => open('contact')}>Links & résumés</button>
  </aside>
}

const StoryScene = memo(function StoryScene({ stop, open, goTo, covered }: {
  stop: typeof readingStops[number]; open: OpenDetail; goTo: Navigate; covered: boolean
}) {
  const beat = beats[stop.beatIndex]
  const entry = entries.find(item => item.id === stop.id)
  const system = tofuSystems.find(item => item.id === stop.id)
  const [line, accent] = beat.title.split('|')
  const photo = stop.id === 'training' ? training : entry
  const label = system ? `TOFU SKINCARE  /  ${code(tofuSystems.indexOf(system) + 1)} OF 05` : beat.label
  const question = system?.problem ?? (entry?.demoUrl ? beat.copy : '')
  const copy = system?.summary ?? (entry?.demoUrl || stop.world === 2 ? photo?.copy : beat.copy)
  const showEntry = () => open('entry', stop.id)
  return <section className="story-scene reading-layout" data-stop-id={stop.id} inert={covered} aria-labelledby="reading-title">
    <div className="reading-intro">
      <p className="eyebrow"><i />{label}</p>
      <h2 id="reading-title" className="reading-title" tabIndex={-1}>{line}{accent && <><br /><span>{accent}</span></>}</h2>
      {question && <p className="lead-question">{question}</p>}
      {copy && <p className="intro-copy">{copy}</p>}
      {stop.world === 2 && <nav className="field-route" aria-label="Work and training">
        {historyStops.map(item => <button key={item.id} aria-current={item.id === stop.id ? 'step' : undefined} onClick={() => goTo(item.id)}>{item.label}</button>)}
      </nav>}
    </div>
    <div className="reading-panel">
      {stop.id === 'profile' ? <ProfileCard open={open} />
        : stop.id === 'skills' ? <SkillsCard open={open} />
        : stop.id === 'contact' ? <ContactCard open={open} />
        : stop.id === 'tofu-systems' ? <StoreIndex open={open} goTo={goTo} />
        : system ? <ProjectScreen name={system.name} label="Built by Aslan Promjit" image={system.images[0]} status={system.badge} open={() => open('system', system.id)} />
        : entry?.demoUrl ? <ProjectScreen name={entry.name} label={entry.category} image={entry.images?.[0]} status={entry.badge} demo={entry.demoUrl} open={showEntry} />
        : <FieldPhoto id={stop.id} image={photo?.images?.[0]} open={stop.id === 'training' ? () => open('training') : showEntry} goTo={goTo} />}
    </div>
  </section>
})

function QuickView({ jump }: { jump: Navigate }) {
  return <div className="quick-view">
    <div><h3>{profile.name}</h3><p>{profile.title}</p><a href={`mailto:${contact.email}`}>{contact.email}</a></div>
    <ResumeDownloads />
    <section>
      <h3>Tools I built for Tofu Skincare</h3>
      <p>Google Apps Script · Google Sheets</p>
      {tofuSystems.map(tool => <button key={tool.id} onClick={() => jump(tool.id)}>{tool.name}<Icon name="arrow" /></button>)}
    </section>
    <section>
      <h3>Web projects</h3>
      {personalProjects.map(item => <button key={item.id} onClick={() => jump(item.id)}>{item.name}<small>{item.badge}</small><Icon name="arrow" /></button>)}
      <h3>Work &amp; training</h3>
      {historyStops.map(item => <button key={item.id} onClick={() => jump(item.id)}>{item.label}<Icon name="arrow" /></button>)}
    </section>
    <nav aria-label="Shortcuts"><button onClick={() => jump('profile')}>About</button><button onClick={() => jump('skills')}>Skills</button><button onClick={() => jump('contact')}>Contact</button></nav>
  </div>
}

function BuildNotes({ notes }: { notes: readonly { heading: string; body: string }[] }) {
  return <div className="build-notes">{notes.map(note =>
    <section key={note.heading}><h3>{note.heading}</h3><p>{note.body}</p></section>
  )}</div>
}

function Modal({ title, close, motion, children }: { title: string; close: () => void; motion: boolean; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const entranceFinished = useRef(0)
  const [entering, setEntering] = useState(motion)
  const [closing, setClosing] = useState(false)
  const requestClose = () => motion ? setClosing(true) : close()
  useEffect(() => {
    if (!motion) {
      setEntering(false)
      return
    }
    if (!entering || closing) return
    // Animation events normally settle the full dust sequence. Release the
    // decorative layer even if a browser cancels or omits an ending event.
    const timer = window.setTimeout(() => setEntering(false), 1000)
    return () => window.clearTimeout(timer)
  }, [entering, closing, motion])
  useEffect(() => {
    if (!closing) return
    const timer = window.setTimeout(close, motion ? 320 : 0)
    return () => window.clearTimeout(timer)
  }, [closing, close, motion])
  useEffect(() => {
    const node = dialog.current
    if (!node) return
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const root = document.documentElement
    const overflow = root.style.overflowY
    root.style.overflowY = 'hidden'
    node.showModal()
    return () => {
      if (node.open) node.close()
      root.style.overflowY = overflow
      opener?.focus({ preventScroll: true })
    }
  }, [])
  return <dialog ref={dialog} className="detail-dialog" aria-labelledby="dialog-title" data-transition={motion ? closing ? 'exit' : entering ? 'enter' : 'settled' : 'none'}
    onAnimationEnd={event => {
      if (!entering || closing || (event.animationName !== 'dust-gather' && event.animationName !== 'panel-materialize')) return
      entranceFinished.current += 1
      // Wait for every grain and the panel, including staggered grain delays.
      if (entranceFinished.current >= dustGrains.length + 1) setEntering(false)
    }}
    onCancel={event => { event.preventDefault(); requestClose() }}
    onClick={event => {
      if (event.target !== event.currentTarget) return
      const bounds = event.currentTarget.getBoundingClientRect()
      // The materializing surface temporarily has transparent cut-outs. A
      // click in those gaps is still inside the panel, not on the backdrop.
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) requestClose()
    }}
    onKeyDown={event => {
      if (event.key !== 'Tab') return
      const focusable = [...event.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]')]
        .filter(element => element.getClientRects().length > 0)
      const first = focusable[0], last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last?.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first?.focus()
      }
    }}>
    {motion && (entering || closing) && <PixelDust />}
    <div className="dialog-surface">
      <header className="dialog-header"><h2 id="dialog-title">{title}</h2><button className="detail-button" onClick={requestClose}>Close details <span aria-hidden="true">×</span></button></header>
      <div className="dialog-content">{children}</div>
    </div>
  </dialog>
}

// Fixed seeds keep the dust stable through React updates. Every grain has a
// destination on the panel, so it gathers into the content rather than raining
// over the page. The layer is decorative and never catches pointer events.
const dustGrains = Array.from({ length: 84 }, (_, index) => {
  const column = index % 12
  const row = Math.floor(index / 12)
  const seed = (index * 37 + 19) % 101
  const angle = index * 2.399963
  const distance = 65 + seed * 1.25
  return {
    left: `${(column + .5) / 12 * 100}%`,
    top: `${(row + .5) / 7 * 100}%`,
    '--dust-x': `${Math.round(Math.cos(angle) * distance)}px`,
    '--dust-y': `${Math.round(Math.sin(angle) * distance)}px`,
    '--dust-size': `${4 + index % 3 * 3}px`,
    '--dust-delay': `${seed * .7}ms`,
    '--dust-ink': ['#f8f8ed', '#9bcab5', '#527962', '#d5e7c9'][index % 4],
  } as CSSProperties
})

function PixelDust() {
  return <div className="pixel-dust" aria-hidden="true">{dustGrains.map((style, index) => <i className="pixel-grain" key={index} style={style} />)}</div>
}

function ImageGallery({ images, demoUrl }: { images?: readonly PortfolioImage[]; demoUrl?: string }) {
  const supplied = images?.filter(image => image.preview)
  return supplied?.length ? <div className="detail-gallery">{supplied.map(image => <Screenshot key={image.id} image={image} expanded demoUrl={demoUrl} />)}</div> : null
}

function StartSign({ offset, playing }: { offset: number; playing: boolean }) {
  return <div className="trail-signs" aria-hidden="true">
    <div className="trail-post" style={{ '--offset': offset } as CSSProperties}>
      <div className="trail-board">
        {playing ? <><b>01</b>Start</> : <>
          <span className="desktop-guide"><Icon name="mouse" />Scroll to walk</span>
          <span className="touch-guide"><Icon name="swipe" />Swipe up to walk</span>
        </>}
      </div>
    </div>
  </div>
}

export default function App() {
  const track = useRef<HTMLElement>(null)
  const paintScenery = useRef<ReturnType<typeof bindScenery> | null>(null)
  const screen = useRef<HTMLDivElement>(null)
  const focusStartAfterReplay = useRef(false)
  const replayButton = useRef<HTMLButtonElement>(null)
  const [detail, setDetail] = useState<{ kind: Detail; id?: string } | null>(null)
  const journey = useJourney(track, screen, detail !== null)
  const { stop, stopIndex, world, portal, phase, cover, progress, running, direction, playing, autoState, ended, reduced, motion, speed, goTo, next, previous, play, pause, pauseForInteraction, setSpeed, setMotion } = journey
  const { replayState, replaySeconds, replayOpacity, replayAuto, replayNow, stayHere } = journey
  const returning = replayState === 'returning'
  const chapter = worlds[world]
  const sound = useJourneyAudio({ world: chapter.themeIndex, portal: reduced ? -1 : portal, returning, blocked: detail !== null })
  const soundLabel = sound.pending ? 'Cancel sound activation' : sound.enabled ? 'Turn sound off' : 'Turn sound on'
  const returnPending = !reduced && (replayState === 'counting' || replayState === 'waiting')
  const canPause = playing || (ended && (replayAuto || returnPending))
  const playbackLabel = canPause ? 'Pause Auto Run' : 'Play Auto Run'
  const open = useCallback<OpenDetail>((kind, id) => {
    pauseForInteraction()
    window.scrollTo({ top: window.scrollY, behavior: 'instant' })
    setDetail({ kind, id })
  }, [pauseForInteraction])
  const close = useCallback(() => setDetail(null), [])
  useEffect(() => {
    if (focusStartAfterReplay.current && !returning && stop.id === 'profile') {
      screen.current?.querySelector<HTMLButtonElement>('.brand')?.focus({ preventScroll: true })
      focusStartAfterReplay.current = false
    }
  }, [returning, stop.id])
  const jump = portal === 0 ? Math.sin(phase * Math.PI) : portal > 0 ? Math.sin(phase * Math.PI) * .32 : 0
  // Only the visible rails move. Scroll frames must not invalidate inherited
  // styles on the navigation, story, photos, or hundreds of SVG descendants.
  const { sceneryTileWidth, sceneryDistance, sceneryLandmarkDistance } = journey
  useLayoutEffect(() => {
    if (!screen.current) return
    paintScenery.current = bindScenery(screen.current, sceneryTileWidth)
    return () => { paintScenery.current = null }
  }, [chapter, sceneryTileWidth])
  useLayoutEffect(() => {
    paintScenery.current?.(sceneryDistance, sceneryLandmarkDistance, reduced)
  }, [chapter, sceneryTileWidth, sceneryDistance, sceneryLandmarkDistance, reduced])
  const style = {
    '--soil': chapter.soil,
    '--scenery-tile-width': `${sceneryTileWidth}px`,
    '--jump': reduced ? 0 : jump, '--facing': direction,
  } as CSSProperties
  const prop = chapter.themeIndex === 2 ? entries.find(entry => entry.id === stop.id)?.art ?? 'package' : 'package'
  const detailEntry = detail?.kind === 'entry' ? entries.find(entry => entry.id === detail.id) : undefined
  const detailSystem = detail?.kind === 'system' ? tofuSystems.find(system => system.id === detail.id) : undefined
  let modalTitle = '', modalContent: ReactNode = null

  const shortcut = useRef<ReadingStopId | null>(null)
  const jumpTo = (id: ReadingStopId) => {
    shortcut.current = id
    close()
  }
  useEffect(() => {
    if (detail || !shortcut.current) return
    const destination = shortcut.current
    if (stop.id !== destination) {
      goTo(destination, true)
      return
    }
    shortcut.current = null
    screen.current?.querySelector<HTMLElement>('#reading-title')?.focus({ preventScroll: true })
  }, [detail, stop.id, goTo])

  if (detail?.kind === 'quick') {
    modalTitle = 'Quick view'
    modalContent = <QuickView jump={jumpTo} />
  } else if (detail?.kind === 'profile') {
    modalTitle = profile.name
    modalContent = <><p className="dialog-role">{profile.title}</p>{profile.detail.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      <button className="detail-button" onClick={() => jumpTo('tofu-systems')}>Explore my store tools</button></>
  } else if (detail?.kind === 'skills') {
    modalTitle = 'Skills & workflow'
    modalContent = <div className="full-skills">{skills.map(group => <section key={group.id}><h3>{group.label}</h3><p>{group.items.join(' · ')}</p></section>)}</div>
  } else if (detailEntry) {
    modalTitle = detailEntry.name
    modalContent = <>
      <p className="dialog-role">{[detailEntry.category, detailEntry.badge].filter(Boolean).join(' · ')}</p>
      {detailEntry.id === 'tofu-systems' ? <>
        <p>{detailEntry.detail[0]}</p><Tags tags={detailEntry.tags} />
        <div className="system-jumps">{tofuSystems.map(tool => <button key={tool.id} onClick={() => jumpTo(tool.id)}>{tool.name}<Icon name="arrow" /></button>)}</div>
      </> : detailEntry.demoUrl ? <>
        <BuildNotes notes={[
          { heading: detailEntry.id === 'maipaws' ? 'How we built it' : 'How it works', body: detailEntry.detail[0] },
          { heading: detailEntry.id === 'deck-forge' ? 'What I’m testing' : 'Who can do what', body: detailEntry.detail[1] },
        ]} />
        <Tags tags={detailEntry.tags} />
        <a href={detailEntry.demoUrl} target="_blank" rel="noopener noreferrer">Open {detailEntry.name} demo</a>
      </> : <>
        <p>{detailEntry.copy}</p>{detailEntry.detail.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {detailEntry.id === 'tofu' && <button className="detail-button" onClick={() => jumpTo('tofu-systems')}>See my 5 apps</button>}
      </>}
      <ImageGallery images={detailEntry.images} demoUrl={detailEntry.demoUrl} />
    </>
  } else if (detailSystem) {
    modalTitle = detailSystem.name
    modalContent = <><p className="dialog-role">Tofu Skincare · Built by Aslan Promjit</p>
      <BuildNotes notes={[
        { heading: detailSystem.problem, body: detailSystem.summary },
        { heading: detailSystem.id === 'gift' ? 'What changed' : 'At the counter', body: detailSystem.detail[0] },
        ...('improvement' in detailSystem && detailSystem.improvement ? [{ heading: 'What I’d change for a second iPad', body: detailSystem.improvement }] : []),
      ]} />
      <p className="stack-note">Google Apps Script · Google Sheets</p><ImageGallery images={detailSystem.images} /></>
  } else if (detail?.kind === 'training') {
    modalTitle = training.name
    modalContent = <><p>{training.copy}</p>{training.detail.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<ImageGallery images={training.images} /></>
  } else if (detail?.kind === 'contact') {
    modalTitle = contact.title
    modalContent = <ContactInfo />
  } else if (detail?.kind === 'settings') {
    modalTitle = 'Tour settings'
    modalContent = <><fieldset className="speed-options"><legend>Auto Run speed</legend>{(['Slow', 'Normal', 'Fast'] as const).map(value => <label key={value}><input type="radio" name="tour-speed" checked={speed === value} onChange={() => setSpeed(value)} /> {value}</label>)}</fieldset>
      <label className="motion-setting"><input type="checkbox" checked={motion && !reduced} disabled={reduced} onChange={event => setMotion(event.target.checked)} /> Motion</label>
      <div className="sound-setting"><span>World music &amp; sound effects</span><button type="button" className="detail-button" onClick={sound.toggle} disabled={!sound.supported} aria-pressed={sound.enabled}>{sound.pending ? 'Cancel' : sound.enabled ? 'Sound on' : 'Sound off'}</button></div>
      <p>Scroll down or swipe up to walk. Reverse to retrace your steps. Use the arrow buttons above or the left and right arrow keys to move one stop at a time.</p>
      <p>Turn sound on for each world’s melody, jumps, and portals.</p>
      <p>{reduced ? 'Your reduced-motion preference keeps the world still and Auto Run unavailable.' : 'Auto Run travels continuously through every world. Choose a comfortable speed, or pause whenever you want to read. Scrolling, opening details, or leaving this tab pauses the tour; choose Play to continue.'}</p>
      {!reduced && <p>Motion controls the mascot’s idle gestures, background drift, and pixel dust transitions.</p>}</>
  }

  return (
    <main className="scroll-track" ref={track} style={{ '--route-size': routeLength } as CSSProperties}>
      <h1 className="sr-only">Aslan Promjit — Junior Full-Stack Developer</h1>
      <p className="sr-only">Scroll, use the arrow keys, or press Previous stop and Next stop to follow all {readingStops.length} stops. The world tabs jump to each chapter.</p>
      <div className={`game-screen stage world-${chapter.themeIndex}${!motion || reduced ? ' motion-off' : ''}${reduced ? ' reduced-motion' : ''}`} ref={screen} style={style}>
        <div className="scene-plane">
          <WorldArt world={chapter.themeIndex} prop={prop} tileCount={journey.sceneryTileCount} />
          {stop.id === 'profile' && <StartSign offset={motion && !reduced ? stop.at - journey.travelPosition : 0} playing={playing} />}
          <header className="masthead" inert={returning}>
            <div className="frame-width masthead-inner">
              <button className="brand" onClick={() => goTo('profile')} aria-label="ASLAN.EXE Pixel Runner — back to start">
                <span className="brand-mark"><Icon name="dino" /></span>
                <span className="brand-wordmark"><strong>ASLAN<span>.EXE</span></strong><small>PIXEL RUNNER</small></span>
              </button>
              <nav className="site-nav" aria-label="Portfolio worlds">
                {worlds.map((item, index) => <button className="world-tab" key={item.id} onClick={() => goTo(chapterStops[index])} aria-current={world === index ? 'location' : undefined} title={item.theme} style={{ '--nav-tint': item.tint } as CSSProperties}>
                  <span className="nav-icon"><Icon name={worldIcons[item.themeIndex]} /></span><span className="nav-label">{item.navLabel}</span>
                </button>)}
              </nav>
              <div className="journey-controls" role="group" aria-label="Journey controls">
                <button className="journey-control" onClick={previous} disabled={stopIndex === 0} aria-label="Previous stop" title="Previous stop"><Icon name="previous" /></button>
                <button className="journey-control" onClick={next} disabled={stopIndex === readingStops.length - 1} aria-label="Next stop" title="Next stop"><Icon name="next" /></button>
                <button data-auto-play className="journey-control auto-play" onClick={canPause ? pause : play} disabled={reduced || (ended && !canPause)} aria-label={playbackLabel} title={playbackLabel}><Icon name={canPause ? 'pause' : 'play'} /><span>{canPause ? 'Pause' : 'Play'}</span></button>
                <button type="button" data-audio-toggle data-audio-state={sound.pending ? 'starting' : sound.enabled ? 'on' : 'off'} className="journey-control sound-toggle" onClick={sound.toggle} disabled={!sound.supported} aria-pressed={sound.enabled} aria-busy={sound.pending} aria-label={sound.supported ? 'Sound' : 'Sound unavailable in this browser'} title={sound.supported ? soundLabel : 'Sound unavailable in this browser'}><Icon name={sound.enabled ? 'soundOn' : 'soundOff'} /></button>
                <button className="journey-control" onClick={() => open('settings')} aria-label="Tour settings" title="Tour settings" aria-haspopup="dialog"><Icon name="settings" /></button>
              </div>
            </div>
            {sound.error && <p className="sound-feedback" role="status">{sound.error}</p>}
          </header>
          <Dino running={!reduced && running} unicorn={chapter.themeIndex === 1} stopId={stop.id} motion={motion && !reduced} interactive={portal < 0 && !returning && detail === null} onJump={sound.jump} />
          <div className="game-shell frame-width" inert={returning}>
            <div className="stage-hud">
              <span className="world-tag"><Icon name={portal >= 0 ? 'star' : worldIcons[chapter.themeIndex]} /> {portal >= 0 && !reduced ? portals[portal].name : <>WORLD {code(world + 1)} <b>/</b> {chapter.theme}</>}</span>
              <button className="quick-toggle" aria-haspopup="dialog" onClick={() => open('quick')}><Icon name="list" />Quick view</button>
              <div className="stage-progress">
                <span className="reading-count" aria-label={`Stop ${stopIndex + 1} of ${readingStops.length}`}>{code(stopIndex + 1)}/{readingStops.length}</span>
                <div className="progress-meter" role="progressbar" aria-label="Story progress" aria-valuenow={Math.round(progress * 100)}><span style={{ width: `${progress * 100}%` }} /></div>
                <span className="tour-status" data-auto-state={autoState}><span role="status">{autoState === 'travelling' ? 'Auto Run' : autoState === 'ended' ? 'Finished' : <><span className="desktop-guide">Scroll</span><span className="touch-guide">Swipe</span></>}</span></span>
              </div>
              {ended && !returning && <div className="endpoint-return" data-replay-state={replayState}>
                {returnPending && <span className="return-countdown" style={{ visibility: replaySeconds === null ? 'hidden' : 'visible' }}>Returning to start in <span>{replaySeconds ?? 30}</span>s</span>}
                {replayState === 'stayed' && <span role="status">Staying at Contact</span>}
                {returnPending && <button type="button" onClick={() => { stayHere(); replayButton.current?.focus({ preventScroll: true }) }}>Stay here</button>}
                <button type="button" ref={replayButton} onClick={() => { focusStartAfterReplay.current = true; replayNow() }}>Replay now</button>
              </div>}
            </div>
            <div className="scene-track">
              <StoryScene key={stop.id} stop={stop} open={open} goTo={goTo} covered={!reduced && cover >= .65} />
            </div>
          </div>
        </div>
        {portal >= 0 && !reduced && <Warp portal={portal} title={portals[portal].name} opacity={cover} />}
        {replayOpacity !== null && <Warp replay portal={0} title={portals[0].name} opacity={replayOpacity} />}
      </div>
      {detail && <Modal title={modalTitle} close={close} motion={motion && !reduced}>{modalContent}</Modal>}
    </main>
  )
}
