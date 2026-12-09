import { useEffect } from 'react'
import type { FC } from 'react'
import { Form } from 'reactstrap'
import { toast } from 'react-toastify'
import { useAuthentication } from '@/hooks/useAuthentication'
import { useSelector } from '@tanstack/react-form'
import { z } from 'zod'
import { CalendarRange, GraduationCap } from 'lucide-react'

import { m } from '@/paraglide/messages'
import { useAppForm, defaultMeta } from '#/hooks/form/form'
import Button from '@/@core/components/button'
import { TOAST_OPTIONS } from '@/utils/constants'
import { formatError } from '@/utils/ErrorHelper'
import { messageService } from '@/utils/message.service'
import FormSection from '@/@core/components/ui/forms/form-section'
import GraphQLError from '@/@core/components/errors/graphql-error'
import {
  usePeriodBySchoolYearQuery,
  usePeriodsQuery,
  useSchoolYearActiveQuery,
  useSchoolYearsQuery,
} from '@/gql/graphql'
import type { PeriodsQuery, SchoolYearsQuery } from '@/gql/graphql'

const schoolYearOptionSchema = z.object({
  id: z.number().int(),
  label: z.string(),
})

const periodOptionSchema = z.object({
  id: z.number().int(),
  label: z.string(),
})

const copyExpectedCompetenceSchema = z
  .object({
    sourceSchoolYear: schoolYearOptionSchema.nullable(),
    sourcePeriod: periodOptionSchema.nullable(),
    destinationPeriod: periodOptionSchema.nullable(),
  })
  .superRefine((values, ctx) => {
    if (!values.sourceSchoolYear) {
      ctx.addIssue({
        code: 'custom',
        path: ['sourceSchoolYear'],
        message: m.label_selectSchoolYear(),
      })
    }

    if (!values.sourcePeriod) {
      ctx.addIssue({
        code: 'custom',
        path: ['sourcePeriod'],
        message: m.label_selectPeriod(),
      })
    }

    if (!values.destinationPeriod) {
      ctx.addIssue({
        code: 'custom',
        path: ['destinationPeriod'],
        message: m.label_selectPeriod(),
      })
    }

    if (
      values.sourcePeriod &&
      values.destinationPeriod &&
      values.sourcePeriod.id === values.destinationPeriod.id
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['destinationPeriod'],
        message: m.error_expectedCompetenceSamePeriod(),
      })
    }
  })

type SchoolYearOption = NonNullable<SchoolYearsQuery['schoolYears']>[number]
type PeriodOption = NonNullable<PeriodsQuery['periods']>[number]
type CopyExpectedCompetenceFormValues = z.infer<
  typeof copyExpectedCompetenceSchema
>

const CopyExpectedCompetenceForm: FC<BaseFormProps> = ({
  action,
  loading,
  modal,
  popover,
  onModalClose,
}) => {
  const { enterpriseId } = useAuthentication()
  const {
    data: schoolYearsData,
    loading: schoolYearsLoading,
    error: schoolYearsError,
  } = useSchoolYearsQuery({
    variables: { id: enterpriseId, removeArchived: false },
  })
  const { data: activeSchoolYearData, error: activeSchoolYearError } =
    useSchoolYearActiveQuery({
      variables: { schoolId: enterpriseId },
    })

  const { handleSubmit, setFieldValue, store, AppField } = useAppForm({
    defaultValues: {
      sourceSchoolYear: null,
      sourcePeriod: null,
      destinationPeriod: null,
    } as any,
    validators: {
      onChange: copyExpectedCompetenceSchema,
    },
    onSubmitMeta: defaultMeta,
    async onSubmit({ value, meta }) {
      const values = copyExpectedCompetenceSchema.parse(value)
      const sourcePeriod = values.sourcePeriod
      const destinationPeriod = values.destinationPeriod

      if (!sourcePeriod || !destinationPeriod) {
        toast.error(m.label_selectPeriod())
        return
      }

      try {
        await action({
          variables: {
            schoolId: enterpriseId,
            fromPeriodId: sourcePeriod.id,
            toPeriodId: destinationPeriod.id,
          },
        })
        toast.success(m.label_expectedCompetencesCopied(), {
          ...TOAST_OPTIONS,
        })
        messageService.sendMessage('expectedCompetence', true)

        if (popover) {
          onModalClose?.()
        }
        if (meta.close) {
          modal?.hide()
        }
      } catch (error) {
        toast.error(
          `${m.label_expectedCompetencesCopyFailed()}: ${formatError(error)}`,
        )
      }
    },
  })

  const values = useSelector(store, (state) => state.values)

  const {
    data: sourcePeriodsData,
    loading: sourcePeriodsLoading,
    error: sourcePeriodsError,
  } = usePeriodBySchoolYearQuery({
    variables: { id: Number(values.sourceSchoolYear?.id ?? -1) },
    skip: !values.sourceSchoolYear,
  })
  const {
    data: destinationPeriodsData,
    loading: destinationPeriodsLoading,
    error: destinationPeriodsError,
  } = usePeriodsQuery({
    variables: { id: enterpriseId },
  })

  useEffect(() => {
    const activeSchoolYear = activeSchoolYearData?.schoolYear
    if (!activeSchoolYear) {
      return
    }

    if (!values.sourceSchoolYear) {
      setFieldValue('sourceSchoolYear', activeSchoolYear)
    }
  }, [activeSchoolYearData, setFieldValue, values.sourceSchoolYear])

  const schoolYears = schoolYearsData?.schoolYears ?? []
  const sourcePeriods = sourcePeriodsData?.periods ?? []
  const destinationPeriods = destinationPeriodsData?.periods ?? []

  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      {schoolYearsError && <GraphQLError error={schoolYearsError} />}
      {activeSchoolYearError && <GraphQLError error={activeSchoolYearError} />}
      {sourcePeriodsError && <GraphQLError error={sourcePeriodsError} />}
      {destinationPeriodsError && (
        <GraphQLError error={destinationPeriodsError} />
      )}

      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
        <FormSection
          icon={<GraduationCap />}
          title={m.label_origin()}
          color="#7367f0"
        >
          <div className="space-y-2">
            <AppField
              name="sourceSchoolYear"
              children={(field) => (
                <field.ControlledSelect
                  label={m.label_schoolYear()}
                  required
                  options={schoolYears}
                  loading={schoolYearsLoading}
                  getOptionLabel={(option: SchoolYearOption) => option.label}
                  getOptionValue={(option: SchoolYearOption) =>
                    String(option.id)
                  }
                  placeholder={m.label_selectSchoolYear()}
                  onChange={() => {
                    setFieldValue('sourcePeriod', null)
                  }}
                />
              )}
            />
            <AppField
              name="sourcePeriod"
              children={(field) => (
                <field.ControlledSelect
                  label={m.label_period()}
                  required
                  options={sourcePeriods}
                  loading={sourcePeriodsLoading}
                  isDisabled={!values.sourceSchoolYear}
                  getOptionLabel={(option: PeriodOption) => option.label}
                  getOptionValue={(option: PeriodOption) => String(option.id)}
                  placeholder={m.label_selectPeriod()}
                  onChange={() => {}}
                />
              )}
            />
          </div>
        </FormSection>

        <FormSection
          icon={<CalendarRange />}
          title={m.label_destination()}
          color="#28c76f"
        >
          <div className="space-y-2">
            <AppField
              name="destinationPeriod"
              children={(field) => (
                <field.ControlledSelect
                  label={m.label_period()}
                  required
                  options={destinationPeriods}
                  loading={destinationPeriodsLoading}
                  getOptionLabel={(option: PeriodOption) => option.label}
                  getOptionValue={(option: PeriodOption) => String(option.id)}
                  placeholder={m.label_selectPeriod()}
                  onChange={() => {}}
                />
              )}
            />
          </div>
        </FormSection>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          color="primary"
          className="round"
          loading={loading}
          disabled={loading}
          onClick={() => handleSubmit(defaultMeta)}
        >
          {m.label_save()}
        </Button>
      </div>
    </Form>
  )
}

export default CopyExpectedCompetenceForm
