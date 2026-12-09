import AddItem from '@/utils/forms/create'
import { EvalCompCopyDocument } from '@/gql/graphql'
import CopyExpectedCompetenceForm from './CopyExpectedCompetenceForm'

const CopyExpectedCompetenceAdd = (props: any) => (
  <AddItem
    mutation={EvalCompCopyDocument}
    form={<CopyExpectedCompetenceForm {...props} />}
  />
)

export default CopyExpectedCompetenceAdd
