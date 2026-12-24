import Link from "next/link"
import localFont from "next/font/local"
import "./home.css"

const googleSans = localFont({
  src: [
    {
      path: "./fonts/GoogleSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/GoogleSans-Medium.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  display: "swap",
  variable: "--font-google-sans",
})

const EMAIL = "mailto:chengzhongquan0630@gmail.com"
const GITHUB = "https://github.com/petercheng123321"
const LINKEDIN = "https://www.linkedin.com/in/zhongquan-cheng/"

export default function Home() {
  return (
    <main className={`${googleSans.className} ${googleSans.variable} index-page`}>
      <header className="index-head">
        <h1>Zhongquan Cheng</h1>
        <p className="index-alt">Peter Cheng</p>
        <span className="index-rule" aria-hidden="true" />
      </header>

      <div className="index-intro">
        <p>Analyst 1 · Technology Transformation</p>
        <p className="index-dim">
          Technology transformation · backend systems · applied research.
        </p>
        <p className="index-dim">M.S. in Computer Science · WashU.</p>
      </div>

      <div className="index-groups">
        <section>
          <h2>Experience</h2>
          <ul>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">Deloitte</span>
                  <span className="index-note">
                    , Analyst 1 · Technology Transformation
                  </span>
                </span>
                <span className="index-when">Now</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">
                    AI for Health Institute · WashU
                  </span>
                  <span className="index-note">, Graduate Researcher</span>
                </span>
                <span className="index-when">Now</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">Undergraduation.com</span>
                  <span className="index-note">, Backend Engineering Intern</span>
                </span>
                <span className="index-when">2025</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">
                    Syracuse University · Salekin Lab
                  </span>
                  <span className="index-note">, Research Assistant</span>
                </span>
                <span className="index-when">2025</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">Asia Pulp & Paper</span>
                  <span className="index-note">, Data Science Intern</span>
                </span>
                <span className="index-when">2023</span>
              </p>
            </li>
          </ul>
        </section>

        <section>
          <h2>Projects</h2>
          <ul>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">Engineering Course Scheduler</span>
                  <span className="index-note">
                    , Full-stack · React, Node, AWS
                  </span>
                </span>
                <span className="index-when">2024</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">ATS — Application Tracker</span>
                  <span className="index-note">
                    , AI-assisted application screening
                  </span>
                </span>
                <span className="index-when">2024</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">
                    IMU Depression-Signal Collector
                  </span>
                  <span className="index-note index-break">
                    Android · sensor + audio pipeline
                  </span>
                </span>
                <span className="index-when">2024</span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <span className="index-name">Library VR</span>
                  <span className="index-note">
                    , Unity · C# · gesture recognition
                  </span>
                </span>
                <span className="index-when">2023</span>
              </p>
            </li>
          </ul>
        </section>

        <section>
          <h2>Notes</h2>
          <ul>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <Link className="index-name" href="/blog">
                    Writing & field logs
                  </Link>
                </span>
              </p>
            </li>
          </ul>
        </section>

        <section>
          <h2>Elsewhere</h2>
          <ul>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <a className="index-name" href={EMAIL}>
                    Email
                  </a>
                </span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <Link className="index-name" href="/blog">
                    Notes
                  </Link>
                </span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <a
                    className="index-name"
                    href={GITHUB}
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                </span>
              </p>
            </li>
            <li>
              <p className="index-line">
                <span className="index-item">
                  <a
                    className="index-name"
                    href={LINKEDIN}
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn
                  </a>
                </span>
              </p>
            </li>
          </ul>
        </section>
      </div>
    </main>
  )
}
