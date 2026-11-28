import { useState } from 'react'

const questions = [
  {
    question: 'Τι χρειάζεται για να δημιουργήσω μια αγγελία;',
    answer: 'Μια καθαρή φωτογραφία, η περιοχή και η ημερομηνία, μαζί με μια σύντομη περιγραφή και ιδιαίτερα χαρακτηριστικά που βοηθούν στην αναγνώριση.',
  },
  {
    question: 'Πώς μπορώ να αναζητήσω ένα κατοικίδιο;',
    answer: 'Στις αγγελίες μπορείς να επιλέξεις αν χάθηκε ή βρέθηκε, να γράψεις πόλη ή περιοχή και να φιλτράρεις ανά είδος ζώου.',
  },
  {
    question: 'Μπορώ να δω αγγελίες χωρίς λογαριασμό;',
    answer: 'Ναι. Η περιήγηση και η αναζήτηση στις δημόσιες αγγελίες είναι διαθέσιμες και στους επισκέπτες.',
  },
  {
    question: 'Τι κάνω αν βρω ένα ζωάκι;',
    answer: 'Έλεγξε πρώτα τις αγγελίες για την περιοχή σου. Αν δεν βρεις κάποια που να ταιριάζει, δημιούργησε μια αγγελία «Βρέθηκε» με φωτογραφία και όσα στοιχεία γνωρίζεις.',
  },
  {
    question: 'Πώς επικοινωνώ με τον δημιουργό μιας αγγελίας;',
    answer: 'Συνδέσου, άνοιξε μια ενεργή αγγελία που ανήκει σε άλλο μέλος και επίλεξε «Επικοινωνία» για να ξεκινήσεις ιδιωτική συνομιλία.',
  },
]

export function HomeFaqSection() {
  const [openQuestion, setOpenQuestion] = useState<number | null>(null)

  return (
    <section id="faq" className="paw-home-wrap paw-home-faq" aria-labelledby="paw-home-faq-title">
      <div className="paw-home-faq-intro">
        <span className="paw-home-mini-label">FAQ</span>
        <h2 id="paw-home-faq-title">Καλές<br />ερωτήσεις.</h2>
        <p>
          Μερικά πράγματα που ίσως αναρωτιέσαι.<br />
          Μαζί, κάνουμε το επόμενο βήμα πιο απλό.
        </p>
      </div>

      <div className="paw-home-faq-list">
        {questions.map((item, index) => {
          const open = openQuestion === index
          const answerId = `paw-home-faq-answer-${index}`

          return (
            <article className={open ? 'is-open' : ''} key={item.question}>
              <h3>
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={answerId}
                  onClick={() => setOpenQuestion(open ? null : index)}
                >
                  <span>{item.question}</span>
                  <span aria-hidden="true">{open ? '−' : '+'}</span>
                </button>
              </h3>
              <div id={answerId} hidden={!open}>
                <p>{item.answer}</p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
