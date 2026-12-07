import NiceModal, { useModal } from '@ebay/nice-modal-react'
import ModalForm from '@/@core/components/ui/modal-form'
// import SchoolYearAdd from '@/views/school/schoolYears/SchoolYearAdd'
// import SchoolYearUpdate from "@/views/school/schoolYears/SchoolYearUpdate";
import { useTranslation } from 'react-i18next'
import { lazy, Suspense } from 'react'
import {
  FormSkeleton,
  SkeletonBlock,
} from '@/@core/components/ui/forms/form.style'

const SchoolYearUpdate = lazy(
  () => import('@/views/school/schoolYears/SchoolYearUpdate'),
)
const SchoolYearAdd = lazy(
  () => import('@/views/school/schoolYears/SchoolYearAdd'),
)

const SchoolYearFormSkeleton = ({ label }: { label: string }) => (
  <FormSkeleton
    role="status"
    aria-live="polite"
    aria-busy="true"
    aria-label={label}
  >
    <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
      <div className="col-span-full rounded-lg border border-gray-200 p-3 dark:border-gray-700">
        <div className="mb-3 space-y-2">
          <SkeletonBlock $width="10rem" $height="1.25rem" />
          <SkeletonBlock $width="14rem" $height="0.875rem" />
        </div>
        <div className="grid grid-cols-1 gap-1 md:grid-cols-3">
          {[0, 1, 2].map((field) => (
            <div className="space-y-2" key={field}>
              <SkeletonBlock $width="6rem" $height="0.875rem" />
              <SkeletonBlock $height="2.5rem" />
            </div>
          ))}
        </div>
      </div>

      {[0, 1].map((section) => (
        <div
          className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
          key={section}
        >
          <div className="mb-3 space-y-2">
            <SkeletonBlock $width="7rem" $height="1.25rem" />
            <SkeletonBlock $width="12rem" $height="0.875rem" />
          </div>
          <div className="space-y-2">
            {[0, 1].map((field) => (
              <div className="space-y-2" key={field}>
                <SkeletonBlock $width="5rem" $height="0.875rem" />
                <SkeletonBlock $height="2.5rem" />
              </div>
            ))}
          </div>
        </div>
      ))}

      <div className="col-span-full rounded-lg border border-gray-200 p-3 dark:border-gray-700">
        <div className="mb-3 space-y-2">
          <SkeletonBlock $width="8rem" $height="1.25rem" />
          <SkeletonBlock $width="13rem" $height="0.875rem" />
        </div>
        <div className="grid grid-cols-1 gap-1 md:grid-cols-2">
          {[0, 1].map((field) => (
            <div className="space-y-2" key={field}>
              <SkeletonBlock $width="5rem" $height="0.875rem" />
              <SkeletonBlock $height="2.5rem" />
            </div>
          ))}
        </div>
      </div>
    </div>

    <div className="flex justify-end gap-2">
      <SkeletonBlock $width="5rem" $height="2.5rem" />
      <SkeletonBlock $width="6rem" $height="2.5rem" />
    </div>
  </FormSkeleton>
)

export default NiceModal.create(({ schoolYear, update }: any) => {
  const modal = useModal()
  const { t } = useTranslation()

  return (
    <ModalForm
      modal={modal}
      className="modal-lg"
      // fullscreen={"md"}
      title={
        update ? t('action.update_schoolYear') : t('action.add_schoolYear')
      }
    >
      <Suspense
        fallback={<SchoolYearFormSkeleton label={t('common.loading')} />}
      >
        {update ? (
          <SchoolYearUpdate schoolYear={schoolYear} modal={modal} />
        ) : (
          <SchoolYearAdd modal={modal} />
        )}
      </Suspense>
    </ModalForm>
  )
})
