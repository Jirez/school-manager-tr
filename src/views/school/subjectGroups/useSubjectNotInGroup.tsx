import { useEffect, useState } from 'react'
import { useApolloClient } from '@apollo/client'
import { toast } from 'react-toastify'

import { formatError } from '@/utils/ErrorHelper'
import { SubjectsNotInGroupDocument } from '@/gql/graphql'
import type { SubjectsNotInGroupQuery } from '@/gql/graphql'

type Subject = NonNullable<
  NonNullable<SubjectsNotInGroupQuery['subjects']>[number]
>
const EMPTY_SUBJECTS: Subject[] = []

export const useSubjectNotInGroup = (branchId: number | null) => {
  const [result, setResult] = useState<{
    branchId: number
    subjects: Subject[]
  } | null>(null)
  const client = useApolloClient()

  useEffect(() => {
    setResult(null)
    if (!branchId) {
      return
    }

    let active = true

    const findSubjects = async () => {
      const { data } = await client.query<SubjectsNotInGroupQuery>({
        query: SubjectsNotInGroupDocument,
        variables: { id: Number(branchId) },
        fetchPolicy: 'no-cache',
      })

      // Ignore a response that arrives after the branch changed again.
      if (active) {
        setResult({
          branchId,
          subjects: (data?.subjects ?? []).filter(
            (subject): subject is Subject => subject != null,
          ),
        })
      }
    }

    findSubjects().catch((error) => {
      if (!active) return
      setResult({ branchId, subjects: [] })
      toast.error(formatError(error))
    })

    return () => {
      active = false
    }
  }, [branchId, client])

  const currentResult = result?.branchId === branchId ? result : null

  return {
    subjects: currentResult?.subjects ?? EMPTY_SUBJECTS,
    loading: branchId != null && currentResult == null,
  }
}
