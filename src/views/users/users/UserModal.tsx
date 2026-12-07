import NiceModal, { useModal } from '@ebay/nice-modal-react'
import ModalForm from '@/@core/components/ui/modal-form'
// import UserAdd from '@/views/users/users/UserAdd'
import { useTranslation } from 'react-i18next'
import { lazy, Suspense } from 'react'
import {
  FormSkeleton,
  SkeletonBlock,
} from '#/@core/components/ui/forms/form.style'
// import UserUpdate from './UserUpdate'

const UserUpdate = lazy(() => import('./UserUpdate'))
const UserAdd = lazy(() => import('./UserAdd'))

const UserFormSkeleton = ({
  label,
  showAccountHolder,
}: {
  label: string
  showAccountHolder: boolean
}) => (
  <FormSkeleton role="status" aria-label={label}>
    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
      <div className="mb-4 space-y-2">
        <SkeletonBlock $width="9rem" $height="1.25rem" />
        <SkeletonBlock $width="15rem" $height="0.875rem" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {showAccountHolder && (
          <div className="space-y-2">
            <SkeletonBlock $width="7rem" $height="0.875rem" />
            <SkeletonBlock $height="2.5rem" />
          </div>
        )}
        <div className="space-y-2">
          <SkeletonBlock $width="4rem" $height="0.875rem" />
          <SkeletonBlock $height="2.5rem" />
        </div>
      </div>
    </div>

    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
      <div className="mb-4 space-y-2">
        <SkeletonBlock $width="7rem" $height="1.25rem" />
        <SkeletonBlock $width="17rem" $height="0.875rem" />
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {[0, 1].map((field) => (
          <div className="space-y-2" key={field}>
            <SkeletonBlock $width="6rem" $height="0.875rem" />
            <SkeletonBlock $height="2.5rem" />
          </div>
        ))}
      </div>
    </div>

    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
      <div className="mb-4 space-y-2">
        <SkeletonBlock $width="5rem" $height="1.25rem" />
        <SkeletonBlock $width="14rem" $height="0.875rem" />
      </div>
      <SkeletonBlock $height="2.5rem" />
    </div>

    <div className="rounded-lg border border-gray-200 p-3 dark:border-gray-700">
      <div className="mb-4 space-y-2">
        <SkeletonBlock $width="6rem" $height="1.25rem" />
        <SkeletonBlock $width="12rem" $height="0.875rem" />
      </div>
      <div className="space-y-3">
        {[0, 1].map((option) => (
          <div className="flex items-center justify-between" key={option}>
            <div className="space-y-2">
              <SkeletonBlock $width="5rem" $height="1rem" />
              <SkeletonBlock $width="12rem" $height="0.875rem" />
            </div>
            <SkeletonBlock $width="2.5rem" $height="1.5rem" />
          </div>
        ))}
      </div>
    </div>

    <div className="flex justify-end gap-2">
      <SkeletonBlock $width="5rem" $height="2.5rem" />
      <SkeletonBlock $width="6rem" $height="2.5rem" />
    </div>
  </FormSkeleton>
)

export default NiceModal.create(({ user, update, history }: any) => {
  const modal = useModal()
  const { t } = useTranslation()

  return (
    <ModalForm
      modal={modal}
      className="max-w-5xl"
      title={update ? t('action.update_user') : t('action.add_user')}
    >
      <Suspense
        fallback={
          <UserFormSkeleton
            label={t('common.loading')}
            showAccountHolder={!update}
          />
        }
      >
        {update ? (
          <UserUpdate user={user} history={history} modal={modal} />
        ) : (
          <UserAdd user={user} history={history} modal={modal} />
        )}
      </Suspense>
    </ModalForm>
  )
})
