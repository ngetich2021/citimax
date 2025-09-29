import type { Metadata } from "next"
import LandingPage from "./components/landing-page"

export const metadata: Metadata = {
  title: "Cherry360 - Enterprise Resource Management",
  description: "Simplify and automate your business processes and grow with Cherry360",
}

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <LandingPage />
    </div>
  )
}
