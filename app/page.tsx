import { defaultData } from "@/lib/default-data"
import { formatPostDate, getAllPosts } from "@/lib/blog"
import {
  deloitteExperienceLead,
  deloitteRoleLine,
  deloitteStatusLabel,
} from "@/lib/role"
import { NameFoldNav } from "@/components/name-fold-nav"
import { HomeIndex } from "@/components/home-index"
import { MarginCoder } from "@/components/margin-coder"
import { googleSans } from "./fonts/google-sans"
import "./home.css"

/** Re-check Deloitte "incoming" -> live copy after the start date. */
export const revalidate = 3600

const FEATURED_EXPERIENCE_IDS = ["exp0", "res1", "exp1", "res2", "exp2"]

export default function Home() {
  const {
    personalInfo,
    experiences,
    projects,
    education,
    awards,
    skills,
    languages,
  } = defaultData

  const featuredExperiences = FEATURED_EXPERIENCE_IDS.flatMap((id) => {
    const item = experiences.find((entry) => entry.id === id)
    return item ? [item] : []
  })

  const allPosts = getAllPosts()
  const latestPosts = allPosts.slice(0, 3).map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    formattedDate: formatPostDate(post.date),
    readingMinutes: post.readingMinutes,
  }))

  const primaryEdu = education[0]

  return (
    <div className={`${googleSans.className} ${googleSans.variable}`}>
      <NameFoldNav
        href="/"
        scrollToTopOnSameRoute
        ariaLabel="Zhongquan Cheng — scroll to top"
      />
      <main className="index-page">
        <div className="index-intro">
          <p>{deloitteRoleLine()}</p>
          <p className="index-dim">
            Technology transformation · backend systems · applied research.
          </p>
          {primaryEdu ? (
            <p className="index-dim">{primaryEdu.degree} · WashU.</p>
          ) : null}
          <MarginCoder />
        </div>

        <HomeIndex
          experiences={featuredExperiences}
          projects={projects}
          latestPosts={latestPosts}
          totalPostCount={allPosts.length}
          education={education}
          awards={awards}
          skills={skills}
          languages={languages}
          location={personalInfo.location}
          deloitteStatusLabel={deloitteStatusLabel()}
          deloitteExperienceLead={deloitteExperienceLead()}
          email={personalInfo.email}
          github={personalInfo.github}
          linkedin={personalInfo.linkedin}
        />
      </main>
    </div>
  )
}
