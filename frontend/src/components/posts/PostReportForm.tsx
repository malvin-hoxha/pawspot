import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import {
  reportReasons,
  submitPostReport,
  type ReportReason,
} from '../../api/reports'

export function PostReportForm({ postId }: { postId: number }) {
    const [open, setOpen] = useState(false)
    const [reason, setReason] = useState<ReportReason | ''>('')
    const [description, setDescription] = useState('')

    const report = useMutation({
        mutationFn: (selectedReason: ReportReason) =>
            submitPostReport(postId, selectedReason, description.trim() || undefined)
    })

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
        if (!reason || report.isPending) return

        report.mutate(reason)
    }

    if (report.isSuccess) {
        return <p role="status" className="paw-report-success">Η αναφορά καταχωρίστηκε.</p>
    }

    if (!open) {
        return (
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="paw-report-open"
            >
                Αναφορά αγγελίας
            </button>
        )
    }

    return (
        <form onSubmit={handleSubmit} className="paw-report-form">
            <span className="paw-page-kicker">ΑΣΦΑΛΕΙΑ ΚΟΙΝΟΤΗΤΑΣ</span>
            <h2>Αναφορά αγγελίας</h2>
            <p>Πες μας τι σε προβλημάτισε. Η αναφορά θα εξεταστεί από την ομάδα διαχείρισης.</p>

            <fieldset disabled={report.isPending}>
                <label className="paw-page-field">
                    <span>Λόγος αναφοράς</span>
                    <select
                        required
                        value={reason}
                        onChange={(event) => setReason(event.target.value as ReportReason | '')}
                    >
                        <option value="" disabled>Επίλεξε λόγο</option>
                        {Object.entries(reportReasons).map(([value, label]) => (
                            <option key={value} value={value}>{label}</option>
                        ))}
                    </select>
                </label>

                <label className="paw-page-field">
                    <span>Περιγραφή (προαιρετική)</span>
                    <textarea
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        maxLength={1000}
                        rows={4}
                        placeholder="Πρόσθεσε περισσότερες πληροφορίες"
                    />
                    <small>{description.length}/1000 χαρακτήρες</small>
                </label>

                {report.isError && (
                    <p role="alert" className="paw-report-error">
                        Η αναφορά δεν καταχωρίστηκε. Προσπάθησε ξανά.
                    </p>
                )}

                <div className="paw-report-actions">
                    <button
                        type="submit"
                        disabled={!reason}
                        className="paw-page-button"
                    >
                        {report.isPending ? 'Υποβολή…' : 'Υποβολή αναφοράς'}
                    </button>
                    <button type="button" onClick={() => setOpen(false)}>
                        Ακύρωση
                    </button>
                </div>
            </fieldset>
        </form>
    )
}
