import { HeroSection } from '../components/home/HeroSection'
import { LostFoundSection } from '../components/home/LostFoundSection'
import { LatestPostsSection } from '../components/home/LatestPostsSection'
import { HomeFaqSection } from '../components/home/HomeFaqSection'
import { HomeClosingSection } from '../components/home/HomeClosingSection'

export function HomePage() {
  return (
    <div className="paw-home">
      <HeroSection />
      <LatestPostsSection />
      <LostFoundSection />
      <HomeFaqSection />
      <HomeClosingSection />
    </div>
  )
  
}
