import Link from "next/link"
import type { Metadata } from "next"
import { formatPostDate, getAllPosts } from "@/lib/blog"
import { BlogIndexList } from "@/components/blog/blog-index-list"
import { BlogListTracker } from "@/components/blog/blog-list-tracker"
import { MarginCoder } from "@/components/margin-coder"
import { NameFoldNav } from "@/components/name-fold-nav"
import { googleSans } from "../fonts/google-sans"
import "../home.css"

export const metadata: Metadata = {
  title: "Notes — Zhongquan Cheng",
  description:
    "Writing from Zhongquan (Peter) Cheng — systems notes, research crumbs, and career logs.",
}

export default function BlogIndexPage() {
  const posts = getAllPosts()

  return (
    <div className={`${googleSans.className} ${googleSans.variable}`}>
      <NameFoldNav
        href="/"
        ariaLabel="Back to portfolio"
        mobileBackHint="Portfolio"
      />
      <MarginCoder mode="notes-index" />

      <main className="index-page">
        <header className="index-notes-head">
          <h1>Notes</h1>
          <p className="index-notes-lede">
            Working memory, made public. Systems lessons, research crumbs, and
            career logs — edited for signal.
          </p>
        </header>

        <BlogListTracker count={posts.length} />

        {posts.length === 0 ? (
          <p className="index-empty">No published posts yet.</p>
        ) : (
          <BlogIndexList
            posts={posts.map((post) => ({
              ...post,
              formattedDate: formatPostDate(post.date),
            }))}
          />
        )}

        <footer className="index-foot">
          <Link href="/">Portfolio</Link>
          <a
            href="https://substack.com/@petercheng2"
            target="_blank"
            rel="noreferrer"
          >
            Substack
          </a>
          <a href="/resume.pdf" target="_blank" rel="noreferrer">
            Résumé
          </a>
          <a href="mailto:chengzhongquan0630@gmail.com">Email</a>
          <span className="index-foot-mark">Shanghai · 2026</span>
        </footer>
      </main>
    </div>
  )
}
