import type { ReactNode } from "react"
import Link from "next/link"
import localFont from "next/font/local"
import { formatPostDate, getPostBySlug } from "@/lib/blog"
import { NameFoldNav } from "./name-fold-nav"
import "./benji-scroll.css"

const googleSans = localFont({
  src: [
    { path: "../../fonts/GoogleSans-Regular.woff2", weight: "400", style: "normal" },
    { path: "../../fonts/GoogleSans-Medium.woff2", weight: "500", style: "normal" },
  ],
  display: "swap",
  variable: "--font-google-sans",
})

const EMAIL = "mailto:chengzhongquan0630@gmail.com"
const EXP = [
  ["Deloitte", ", Analyst 1 · Technology Transformation", "Now"],
  ["AI for Health Institute · WashU", ", Graduate Researcher", "Now"],
  ["Undergraduation.com", ", Backend Engineering Intern", "2025"],
  ["Syracuse University · Salekin Lab", ", Research Assistant", "2025"],
  ["Asia Pulp & Paper", ", Data Science Intern", "2023"],
] as const
const PROJ = [
  ["Engineering Course Scheduler", ", Full-stack · React, Node, AWS", "2024", ""],
  ["ATS — Application Tracker", ", AI-assisted application screening", "2024", ""],
  ["IMU Depression-Signal Collector", "Android · sensor + audio pipeline", "2024", "benji-break"],
  ["Library VR", ", Unity · C# · gesture recognition", "2023", ""],
] as const

export default function BenjiScrollPreviewPage() {
  const note = getPostBySlug("joining-deloitte-shanghai")
  return (
    <div className={`${googleSans.className} ${googleSans.variable}`}>
      <NameFoldNav />
      <div className="benji-scroll-fade" aria-hidden="true" />
      <main className="benji-scroll-page">
        <div className="benji-scroll-intro">
          <p>Analyst 1 · Technology Transformation</p>
          <p className="benji-dim">Technology transformation · backend systems · applied research.</p>
          <p className="benji-dim">M.S. in Computer Science · WashU.</p>
        </div>
        <div className="benji-scroll-groups">
          <Sec title="Experience">
            {EXP.map(([n, noteText, w]) => (
              <li key={n}><p className="benji-line"><span className="benji-item"><span className="benji-name">{n}</span><span className="benji-note">{noteText}</span></span><span className="benji-when">{w}</span></p></li>
            ))}
          </Sec>
          <Sec title="Projects">
            {PROJ.map(([n, noteText, w, br]) => (
              <li key={n}><p className="benji-line"><span className="benji-item"><span className="benji-name">{n}</span><span className={br ? `benji-note ${br}` : "benji-note"}>{noteText}</span></span><span className="benji-when">{w}</span></p></li>
            ))}
          </Sec>
          <Sec title="Notes">
            <li><p className="benji-line"><span className="benji-item"><Link className="benji-name" href="/blog">Writing & field logs</Link></span></p></li>
          </Sec>
          <Sec title="Elsewhere">
            <li><p className="benji-line"><span className="benji-item"><a className="benji-name" href={EMAIL}>Email</a></span></p></li>
            <li><p className="benji-line"><span className="benji-item"><Link className="benji-name" href="/blog">Notes</Link></span></p></li>
            <li><p className="benji-line"><span className="benji-item"><a className="benji-name" href="https://github.com/petercheng123321" target="_blank" rel="noreferrer">GitHub</a></span></p></li>
            <li><p className="benji-line"><span className="benji-item"><a className="benji-name" href="https://www.linkedin.com/in/zhongquan-cheng/" target="_blank" rel="noreferrer">LinkedIn</a></span></p></li>
          </Sec>
        </div>
        {note && (
          <article className="benji-note-body">
            <header className="benji-note-head">
              <h2>Writing & field logs</h2>
              <p className="benji-note-title">{note.title}</p>
              <p className="benji-dim">{formatPostDate(note.date)}</p>
            </header>
            <NoteBody content={note.content} />
          </article>
        )}
      </main>
    </div>
  )
}

function Sec({ title, children }: { title: string; children: ReactNode }) {
  return <section><h2>{title}</h2><ul className="benji-list">{children}</ul></section>
}

function NoteBody({ content }: { content: string }) {
  return (
    <>
      {content.trim().split(/\n\n+/).map((block, i) => {
        const t = block.trim()
        if (t.startsWith("## ")) return <h3 key={i}>{t.slice(3).replace(/\*\*([^*]+)\*\*/g, "$1")}</h3>
        if (/^\d+\.\s/.test(t) || t.startsWith("- ")) {
          const ordered = /^\d+\.\s/.test(t)
          const List = ordered ? "ol" : "ul"
          return (
            <List key={i}>
              {t.split(/\n/).filter(Boolean).map((item, j) => (
                <li key={j}>{item.replace(/^\d+\.\s|^-\s/, "").replace(/\*\*([^*]+)\*\*/g, "$1")}</li>
              ))}
            </List>
          )
        }
        return <p key={i}>{inlineMd(t)}</p>
      })}
    </>
  )
}

function inlineMd(text: string): ReactNode {
  const parts: ReactNode[] = []
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index))
    if (m[1] && m[2]) parts.push(<a key={k++} href={m[2]}>{m[1]}</a>)
    else if (m[3]) parts.push(m[3])
    last = m.index + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return parts.length ? parts : text
}
