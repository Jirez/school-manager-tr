import { useEffect, useState } from 'react'
import { useApolloClient } from '@apollo/client'
import { toast } from 'react-toastify'

import { formatError } from '@/utils/ErrorHelper'
import { SubjectsNotInGroupDocument } from '@/gql/graphql'

export const useSubjectNotInGroup = (branchId: number | null) => {
  const [subjects, setSubjects] = useState([])
  const client = useApolloClient()

  useEffect(() => {
    if (!branchId) {
      setSubjects([])
      return
    }

    let active = true

    const findSubjects = async () => {
      const { data } = await client.query({
        query: SubjectsNotInGroupDocument,
        variables: { id: Number(branchId) },
        fetchPolicy: 'no-cache',
      })

      // Ignore a response that arrives after the branch changed again.
      if (active) {
        setSubjects(data?.subjects ?? [])
      }
    }

    findSubjects().catch((error) => {
      if (!active) return
      setSubjects([])
      toast.error(formatError(error))
    })

    return () => {
      active = false
    }
  }, [branchId, client])

  return subjects
}
