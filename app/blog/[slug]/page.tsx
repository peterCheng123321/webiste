import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { formatPostDate, getAllSlugs, getPostBySlug } from "@/lib/blog"
import { BlogMarkdown } from "@/components/blog/blog-markdown"
import { BlogReadingTracker } from "@/components/blog/blog-reading-tracker"
import { MarginCoder } from "@/components/margin-coder"
import { NameFoldNav } from "@/components/name-fold-nav"
import { googleSans } from "../../fonts/google-sans"
import "../../home.css"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) return { title: "Not found" }
  return {
    title: `${post.title} — Zhongquan Cheng`,
    description: post.description || undefined,
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  if (!post) notFound()

  const tags = (post.tags ?? []).slice(0, 3)

  return (
    <div className={`${googleSans.className} ${googleSans.variable}`}>
      <BlogReadingTracker slug={post.slug} title={post.title} />
      <div className="index-reading-progress" aria-hidden="true" />
      <NameFoldNav
        href="/blog"
        ariaLabel="Back to all notes"
        mobileBackHint="All notes"
      />
      <MarginCoder mode="article" />

      <main className="index-page index-article-page">
        <article>
          <header className="index-article-head">
            <h1>{post.title}</h1>
            <p className="index-article-meta">
              <time dateTime={post.date}>{formatPostDate(post.date)}</time>
              <span aria-hidden="true">·</span>
              <span>{post.readingMinutes} min read</span>
              {tags.length > 0 ? (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{tags.join(", ")}</span>
                </>
              ) : null}
            </p>
          </header>

          {post.description ? (
            <p className="index-article-deck">{post.description}</p>
          ) : null}

          <BlogMarkdown content={post.content} slug={post.slug} />
        </article>

        <footer className="index-foot">
          <Link href="/blog">← All notes</Link>
          <Link href="/">Portfolio</Link>
          <a href="mailto:chengzhongquan0630@gmail.com">Email</a>
          <span className="index-foot-mark">{post.date.slice(0, 4)}</span>
        </footer>
      </main>
    </div>
  )
}
