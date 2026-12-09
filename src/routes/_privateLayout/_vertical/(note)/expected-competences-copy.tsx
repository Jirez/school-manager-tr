import CopyExpectedCompetences from '#/views/mark/expectedCompetences/CopyExpectedCompetences'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_privateLayout/_vertical/(note)/expected-competences-copy',
)({
  component: CopyExpectedCompetences,
  staticData: {
    meta: {
      resource: 'config',
    },
  },
})
