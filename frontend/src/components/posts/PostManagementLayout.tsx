import type { ReactNode } from 'react'
import guideCat from '../../assets/home/hero-cat.jpg'

interface PostManagementIntroProps {
  eyebrow: string
  title: string
  description: string
  action?: ReactNode
}

export function PostManagementIntro({
  eyebrow,
  title,
  description,
  action,
}: PostManagementIntroProps) {
  return (
    <div className="paw-management-intro">
      <div>
        <span className="paw-page-kicker">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {action}
    </div>
  )
}

export function PostFormGuide() {
  return (
    <aside className="paw-post-form-guide">
      <span className="paw-page-kicker">ΛΙΓΕΣ ΛΕΠΤΟΜΕΡΕΙΕΣ ΒΟΗΘΟΥΝ</span>
      <h2>Κάνε την αγγελία σου να ξεχωρίζει.</h2>
      <ul>
        <li>Διάλεξε μια καθαρή φωτογραφία.</li>
        <li>Πρόσθεσε ιδιαίτερα χαρακτηριστικά.</li>
        <li>Γράψε την πόλη και την περιοχή.</li>
        <li>Ενημέρωσε όταν βρεθεί ο άνθρωπός του.</li>
      </ul>
      <img src={guideCat} alt="Γάτα στην κοινότητα PawSpot" />
    </aside>
  )
}
