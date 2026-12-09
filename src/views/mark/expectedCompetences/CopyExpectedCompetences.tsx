import { Suspense } from 'react'
import { useTitle } from 'ahooks'
import { AlertTriangle } from 'lucide-react'
import { m } from '@/paraglide/messages'
import PageHeader from '@/@core/components/ui/page-header'
import LoadingSpinner from '@/@core/components/spinner/Loading-spinner'
import CopyExpectedCompetenceAdd from './CopyExpectedCompetenceAdd'

const CopyExpectedCompetences = () => {
  const title = m.action_copyExpectedCompetences()
  useTitle(title)

  return (
    <main className="flex w-full flex-col gap-1">
      <PageHeader title={title} />
      <div
        role="note"
        className="flex items-start gap-2 rounded-md border border-amber-300 bg-amber-50 p-1 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-900/20 dark:text-amber-100"
      >
        <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
        <p>{m.warning_expectedCompetencesClassNamesMustMatch()}</p>
      </div>

      <section className="w-full">
        <Suspense fallback={<LoadingSpinner />}>
          <CopyExpectedCompetenceAdd />
        </Suspense>
      </section>
    </main>
  )
}

export default CopyExpectedCompetences
