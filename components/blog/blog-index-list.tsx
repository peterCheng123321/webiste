"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { motion, useReducedMotion, type Variants } from "motion/react"

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

const listVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.03,
    },
  },
}

const rowVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.34, ease: EASE },
  },
}

type Filter = "all" | "systems" | "ai" | "field"

type Post = {
  slug: string
  title: string
  description?: string
  date: string
  formattedDate: string
  readingMinutes: number
  tags?: string[]
}

function groupsFor(post: Post) {
  const terms = `${post.title} ${(post.tags ?? []).join(" ")}`.toLowerCase()
  const groups = new Set<Filter>()
  if (/systems?|backend|local-first|loop|gateway/.test(terms)) groups.add("systems")
  if (/ai|llm|agents?|research|local-first/.test(terms)) groups.add("ai")
  if (/career|deloitte|shanghai|product|notes|meta/.test(terms)) groups.add("field")
  if (groups.size === 0) groups.add("field")
  return groups
}

export function BlogIndexList({ posts }: { posts: Post[] }) {
  const reduceMotion = useReducedMotion() ?? false
  const [filter, setFilter] = useState<Filter>("all")
  const visible = useMemo(
    () => posts.filter((post) => filter === "all" || groupsFor(post).has(filter)),
    [filter, posts],
  )

  const filters: Array<{ id: Filter; label: string }> = [
    { id: "all", label: "All" },
    { id: "systems", label: "Systems" },
    { id: "ai", label: "AI + research" },
    { id: "field", label: "Field notes" },
  ]

  return (
    <>
      <div className="index-filter-bar" aria-label="Filter notes">
        <div className="index-filters">
          {filters.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`index-filter-btn${filter === item.id ? " is-active" : ""}`}
              aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="index-filter-count">
          {String(visible.length).padStart(2, "0")}
        </span>
      </div>

      <motion.ol
        key={filter}
        className="index-notes-list"
        variants={listVariants}
        initial={reduceMotion ? false : "hidden"}
        animate="visible"
      >
        {visible.map((post) => (
          <motion.li key={post.slug} variants={rowVariants}>
            <Link
              href={`/blog/${post.slug}`}
              className="index-row-link index-note-row-link"
            >
              <span className="index-item">
                <span className="index-name">{post.title}</span>
                {post.description ? (
                  <span className="index-note-row-desc">{post.description}</span>
                ) : null}
              </span>
              <span className="index-when">
                <time dateTime={post.date}>{post.formattedDate}</time>
              </span>
            </Link>
          </motion.li>
        ))}
      </motion.ol>
    </>
  )
}
