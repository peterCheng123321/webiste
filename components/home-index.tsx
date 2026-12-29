"use client"

import { useState } from "react"
import Link from "next/link"
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  type Variants,
} from "motion/react"
import type {
  Award,
  Education,
  Experience,
  Language,
  Project,
  Skill,
} from "@/lib/default-data"

type PostSummary = {
  slug: string
  title: string
  description?: string
  date: string
  formattedDate: string
  readingMinutes: number
}

type Props = {
  experiences: Experience[]
  projects: Project[]
  latestPosts: PostSummary[]
  totalPostCount: number
  education: Education[]
  awards: Award[]
  skills: Skill[]
  languages: Language[]
  location: string
  deloitteStatusLabel: string
  deloitteExperienceLead: string
  email: string
  github?: string
  linkedin?: string
}

const SKILL_GROUPS: Array<{ key: Skill["category"]; label: string }> = [
  { key: "languages", label: "Languages" },
  { key: "ml", label: "ML & Data" },
  { key: "mobile", label: "Mobile & VR" },
  { key: "tools", label: "Systems" },
]

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const SECTION_VIEWPORT = {
  once: true,
  amount: "some" as const,
  margin: "0px 0px -20px 0px",
}

const sectionVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.032,
    },
  },
}

const headingVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: EASE },
  },
}

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 7 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: EASE },
  },
}

const footerVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: EASE },
  },
}

function formatYearLabel(exp: Experience, deloitteStatus: string): string {
  if (exp.id === "exp0") return deloitteStatus
  if (exp.current) return "Now"
  if (exp.endDate) return exp.endDate.slice(0, 4)
  return exp.startDate.slice(0, 4)
}

function formatDateRange(exp: Experience, deloitteStatus: string): string {
  const end =
    exp.id === "exp0"
      ? deloitteStatus
      : exp.current
        ? "Present"
        : exp.endDate || ""
  return end ? `${exp.startDate} – ${end}` : exp.startDate
}

function formatShortDate(iso: string): string {
  const raw = String(iso ?? "")
  const d = new Date(raw.includes("T") ? raw : `${raw.slice(0, 10)}T12:00:00`)
  if (Number.isNaN(d.getTime())) return raw
  return d.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  })
}

export function HomeIndex({
  experiences,
  projects,
  latestPosts,
  totalPostCount,
  education,
  awards,
  skills,
  languages,
  location,
  deloitteStatusLabel,
  deloitteExperienceLead,
  email,
  github,
  linkedin,
}: Props) {
  const reduceMotion = useReducedMotion() ?? false
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 240,
    damping: 32,
    restDelta: 0.001,
  })
  const [openExpId, setOpenExpId] = useState<string | null>(null)
  const [openProjId, setOpenProjId] = useState<string | null>(null)

  const toggleExp = (id: string) => {
    setOpenExpId((cur) => (cur === id ? null : id))
  }

  const toggleProj = (id: string) => {
    setOpenProjId((cur) => (cur === id ? null : id))
  }

  const sectionInitial = reduceMotion ? false : "hidden"

  return (
    <>
      {!reduceMotion ? (
        <motion.div
          className="index-scroll-line"
          aria-hidden="true"
          style={{ scaleX }}
        />
      ) : null}

      <div className="index-groups">
        <motion.section
          aria-labelledby="index-exp-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-exp-heading" variants={headingVariants}>
            Experience
          </motion.h2>
          <ul>
            {experiences.map((exp) => {
              const isOpen = openExpId === exp.id
              const isDeloitte = exp.id === "exp0"
              const yearLabel = formatYearLabel(exp, deloitteStatusLabel)
              const bullets = isDeloitte
                ? [deloitteExperienceLead, ...exp.description.slice(1)]
                : exp.description

              return (
                <motion.li
                  key={exp.id}
                  variants={itemVariants}
                  className={`index-entry${isOpen ? " is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="index-row-btn"
                    aria-expanded={isOpen}
                    aria-controls={`exp-drawer-${exp.id}`}
                    onClick={() => toggleExp(exp.id)}
                  >
                    <span className="index-item">
                      <span
                        className={`index-name${isDeloitte ? " index-name-live" : ""}`}
                      >
                        {isDeloitte ? (
                          <span className="index-live-dot" aria-hidden="true" />
                        ) : null}
                        {exp.company}
                      </span>
                      <span className="index-note">, {exp.title}</span>
                      <span className="index-chevron" aria-hidden="true">
                        +
                      </span>
                    </span>
                    <span className="index-when">{yearLabel}</span>
                  </button>

                  <div
                    id={`exp-drawer-${exp.id}`}
                    className="index-drawer"
                    aria-hidden={!isOpen}
                  >
                    <div className="index-drawer-inner">
                      <div className="index-drawer-content">
                        <p className="index-drawer-meta">
                          <span>{formatDateRange(exp, deloitteStatusLabel)}</span>
                          {exp.location ? <span> · {exp.location}</span> : null}
                          <span>
                            {" "}
                            · {exp.type === "research" ? "Research" : "Industry"}
                          </span>
                        </p>
                        <ul className="index-drawer-list">
                          {bullets.map((bullet, idx) => (
                            <li key={idx}>{bullet}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        </motion.section>

        <motion.section
          aria-labelledby="index-proj-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-proj-heading" variants={headingVariants}>
            Projects
          </motion.h2>
          <ul>
            {projects.map((project) => {
              const isOpen = openProjId === project.id

              return (
                <motion.li
                  key={project.id}
                  variants={itemVariants}
                  className={`index-entry${isOpen ? " is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="index-row-btn"
                    aria-expanded={isOpen}
                    aria-controls={`proj-drawer-${project.id}`}
                    onClick={() => toggleProj(project.id)}
                  >
                    <span className="index-item">
                      <span className="index-name">{project.title}</span>
                      {project.subtitle ? (
                        <span className="index-note">, {project.subtitle}</span>
                      ) : null}
                      <span className="index-chevron" aria-hidden="true">
                        +
                      </span>
                    </span>
                    {project.year ? (
                      <span className="index-when">{project.year}</span>
                    ) : null}
                  </button>

                  <div
                    id={`proj-drawer-${project.id}`}
                    className="index-drawer"
                    aria-hidden={!isOpen}
                  >
                    <div className="index-drawer-inner">
                      <div className="index-drawer-content">
                        <p className="index-drawer-desc">{project.description}</p>
                        {project.tags.length > 0 ? (
                          <p className="index-drawer-tags">
                            {project.tags.join(" · ")}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        </motion.section>

        <motion.section
          aria-labelledby="index-notes-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-notes-heading" variants={headingVariants}>
            Notes
          </motion.h2>
          <ul>
            {latestPosts.map((post) => (
              <motion.li key={post.slug} variants={itemVariants}>
                <Link
                  className="index-row-link index-note-row-link"
                  href={`/blog/${post.slug}`}
                >
                  <span className="index-item">
                    <span className="index-name">{post.title}</span>
                    {post.description ? (
                      <span className="index-note-row-desc">
                        {post.description}
                      </span>
                    ) : null}
                  </span>
                  <span className="index-when">
                    <time dateTime={post.date}>
                      {formatShortDate(post.date)}
                    </time>
                  </span>
                </Link>
              </motion.li>
            ))}
            <motion.li variants={itemVariants}>
              <Link className="index-row-link index-row-more" href="/blog">
                <span className="index-item">
                  <span className="index-note">
                    All notes ({totalPostCount})
                  </span>
                  <span className="index-ext" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            </motion.li>
          </ul>
        </motion.section>

        <motion.section
          aria-labelledby="index-edu-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-edu-heading" variants={headingVariants}>
            Education
          </motion.h2>
          <ul>
            {education.map((edu) => (
              <motion.li key={edu.id} variants={itemVariants}>
                <div className="index-line">
                  <span className="index-item">
                    <span className="index-name">{edu.school}</span>
                    <span className="index-note">, {edu.degree}</span>
                    {edu.notes ? (
                      <span className="index-note-row-desc">{edu.notes}</span>
                    ) : null}
                  </span>
                  <span className="index-when">
                    {edu.startDate.slice(0, 4)}–{edu.endDate.slice(0, 4)}
                  </span>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.section>

        <motion.section
          aria-labelledby="index-awards-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-awards-heading" variants={headingVariants}>
            Recognition
          </motion.h2>
          <ul>
            {awards.map((award) => (
              <motion.li key={award.id} variants={itemVariants}>
                <div className="index-line">
                  <span className="index-item">
                    <span className="index-name">{award.title}</span>
                    <span className="index-note">, {award.organization}</span>
                  </span>
                  <span className="index-when">{award.year}</span>
                </div>
              </motion.li>
            ))}
          </ul>
        </motion.section>

        <motion.section
          aria-labelledby="index-stack-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-stack-heading" variants={headingVariants}>
            Stack
          </motion.h2>
          <ul>
            {SKILL_GROUPS.map(({ key, label }) => {
              const items = skills
                .filter((skill) => skill.category === key)
                .map((skill) => skill.name)
              if (items.length === 0) return null
              return (
                <motion.li key={key} variants={itemVariants}>
                  <div className="index-line">
                    <span className="index-item index-stack-item">
                      <span className="index-name">{label}</span>
                      <span className="index-note"> — {items.join(", ")}</span>
                    </span>
                  </div>
                </motion.li>
              )
            })}
          </ul>
        </motion.section>

        <motion.section
          aria-labelledby="index-elsewhere-heading"
          variants={sectionVariants}
          initial={sectionInitial}
          whileInView="visible"
          viewport={SECTION_VIEWPORT}
        >
          <motion.h2 id="index-elsewhere-heading" variants={headingVariants}>
            Elsewhere
          </motion.h2>
          <ul>
            <motion.li variants={itemVariants}>
              <a className="index-row-link" href={`mailto:${email}`}>
                <span className="index-item">
                  <span className="index-name">Email</span>
                  <span className="index-ext" aria-hidden="true">
                    ↗
                  </span>
                </span>
              </a>
            </motion.li>
            <motion.li variants={itemVariants}>
              <a
                className="index-row-link"
                href="/resume.pdf"
                target="_blank"
                rel="noreferrer"
              >
                <span className="index-item">
                  <span className="index-name">Résumé</span>
                  <span className="index-note">, PDF</span>
                  <span className="index-ext" aria-hidden="true">
                    ↗
                  </span>
                </span>
              </a>
            </motion.li>
            {github ? (
              <motion.li variants={itemVariants}>
                <a
                  className="index-row-link"
                  href={github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="index-item">
                    <span className="index-name">GitHub</span>
                    <span className="index-ext" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </a>
              </motion.li>
            ) : null}
            {linkedin ? (
              <motion.li variants={itemVariants}>
                <a
                  className="index-row-link"
                  href={linkedin}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span className="index-item">
                    <span className="index-name">LinkedIn</span>
                    <span className="index-ext" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                </a>
              </motion.li>
            ) : null}
            <motion.li variants={itemVariants} className="index-desktop-only">
              <Link className="index-row-link" href="/os" prefetch={false}>
                <span className="index-item">
                  <span className="index-name">PeterOS</span>
                  <span className="index-note">, interactive desktop</span>
                  <span className="index-ext" aria-hidden="true">
                    →
                  </span>
                </span>
              </Link>
            </motion.li>
            <motion.li variants={itemVariants} className="index-mobile-only">
              <p className="index-line">
                <span className="index-item">
                  <span className="index-note">PeterOS · desktop only</span>
                </span>
              </p>
            </motion.li>
          </ul>
        </motion.section>
      </div>

      <motion.footer
        className="index-foot"
        variants={footerVariants}
        initial={sectionInitial}
        whileInView="visible"
        viewport={SECTION_VIEWPORT}
      >
        <span>
          {languages.map((lang) => `${lang.name} (${lang.level})`).join(" · ")}
        </span>
        <span className="index-foot-mark">{location} · UTC+08:00 · 2026</span>
      </motion.footer>
    </>
  )
}
