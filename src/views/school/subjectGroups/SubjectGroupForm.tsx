import { useState, useEffect, useRef } from 'react'
import type { FC } from 'react'
import { v4 as uuid } from 'uuid'
import { move } from '@dnd-kit/helpers'
import type { DragEndEvent, DragOverEvent } from '@dnd-kit/react'
import { DragDropProvider } from '@dnd-kit/react'
import styled from 'styled-components'
import {
  Button,
  Form,
  Input,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from 'reactstrap'
import { toast } from 'react-toastify'
import { GitBranch, Plus, Layers, X } from 'react-feather'

import { useAuthentication } from '@/hooks/useAuthentication'
import { formatError } from '@/utils/ErrorHelper'
import LiveView from '@/utils/LiveView'
import { branchOptions } from '@/utils/select/selectComponents'
import { useSubjectNotInGroup } from './useSubjectNotInGroup'
import { useForm } from 'react-hook-form'
import ControlledSelect from '@/@core/components/ui/forms/controlled-select'
import { useTranslation } from 'react-i18next'
import Column from './Column'
import { preventSubmitting } from '@/utils/helpers'
import ActionButtons from '@/@core/components/ui/forms/action-buttons'
import type { NiceModalHandler } from '@ebay/nice-modal-react'
import { TOAST_OPTIONS } from '@/utils/constants'
import {
  BranchCreatedDocument,
  useBranchesQuery,
  useSubjectGroupSaveMutation,
} from '@/gql/graphql'
import type { SubjectGroupInput, SubjectGroupUpdateInput } from '@/gql/graphql'
import FormSection from '@/@core/components/ui/forms/form-section'
import StickyActions from '@/@core/components/ui/forms/sticky-actions'

const DragDropContainer = styled.div`
  display: flex;
  gap: 20px;
  padding: 20px;
  overflow-x: auto;
  min-height: 600px;
  background-color: #f8fafc;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.06);

  .dark-layout & {
    background-color: #151e34;
    border-color: rgba(255, 255, 255, 0.08);
  }
`

const AddColumnButton = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-width: 280px;
  min-height: 200px;
  padding: 24px;
  border-radius: 12px;
  border: 2px dashed rgba(102, 126, 234, 0.3);
  background-color: rgba(102, 126, 234, 0.05);
  color: #667eea;
  cursor: pointer;
  transition: all 0.25s ease;
  flex-shrink: 0;

  &:hover {
    border-color: rgba(102, 126, 234, 0.5);
    background-color: rgba(102, 126, 234, 0.1);
    transform: translateY(-2px);
  }

  &:active {
    transform: translateY(0);
  }

  .dark-layout & {
    border-color: rgba(102, 126, 234, 0.4);
    background-color: rgba(102, 126, 234, 0.08);

    &:hover {
      border-color: rgba(102, 126, 234, 0.6);
      background-color: rgba(102, 126, 234, 0.15);
    }
  }
`

const AddColumnIcon = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  margin-bottom: 12px;
  transition: transform 0.25s ease;

  ${AddColumnButton}:hover & {
    transform: scale(1.1);
  }

  svg {
    width: 24px;
    height: 24px;
  }
`

const AddColumnText = styled.span`
  font-size: 0.95rem;
  font-weight: 600;
  text-align: center;
`

const AddColumnSubtext = styled.span`
  font-size: 0.8rem;
  color: #9ca3af;
  margin-top: 4px;

  .dark-layout & {
    color: #6b7280;
  }
`

const StyledModal = styled(Modal)`
  .modal-content {
    border-radius: 16px;
    border: none;
    box-shadow:
      0 20px 40px rgba(0, 0, 0, 0.15),
      0 8px 16px rgba(0, 0, 0, 0.1);
    overflow: hidden;
  }

  .dark-layout & .modal-content {
    background-color: #1e2840;
  }
`

const StyledModalHeader = styled(ModalHeader)`
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-bottom: none;
  padding: 20px 24px;

  .modal-title {
    font-weight: 600;
    font-size: 1.1rem;
  }

  .btn-close {
    filter: brightness(0) invert(1);
    opacity: 0.8;

    &:hover {
      opacity: 1;
    }
  }
`

const StyledModalBody = styled(ModalBody)`
  padding: 24px;
`

const StyledModalFooter = styled(ModalFooter)`
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  padding: 16px 24px;
  gap: 12px;

  .dark-layout & {
    border-color: rgba(255, 255, 255, 0.08);
  }
`

const StyledInput = styled(Input)`
  border-radius: 10px !important;
  padding: 12px 16px !important;
  font-size: 0.95rem !important;
  border: 2px solid rgba(0, 0, 0, 0.1) !important;
  transition: all 0.2s ease !important;

  &:focus {
    border-color: #667eea !important;
    box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.15) !important;
  }

  &.is-invalid {
    border-color: #ef4444 !important;
  }

  .dark-layout & {
    background-color: #151e34 !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #f3f4f6 !important;

    &:focus {
      border-color: #667eea !important;
    }
  }
`

const InputLabel = styled.label`
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #374151;
  margin-bottom: 8px;

  .dark-layout & {
    color: #d1d5db;
  }
`

const EmptyStateMessage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  color: #9ca3af;
  text-align: center;
  width: 100%;

  svg {
    width: 48px;
    height: 48px;
    margin-bottom: 16px;
    opacity: 0.5;
  }

  p {
    font-size: 0.95rem;
    margin: 0;
  }

  .dark-layout & {
    color: #6b7280;
  }
`

const AVAILABLE_COLUMN_ID = '0'

const createColumns = (
  groups: SubjectGroupFormProps['groups'],
  subjects: any[],
  branchId: number | null,
): Record<string, any> => {
  const columns: Record<string, any> = {
    [AVAILABLE_COLUMN_ID]: {
      id: null,
      name: 'Matières disponibles',
      items: subjects,
    },
  }

  // Only reuse the persisted groups when the current branch is the one those
  // groups belong to. Switching branch must not carry foreign subjects over.
  const useExistingGroups =
    groups != null && branchId != null && Number(groups.branch?.id) === branchId

  if (useExistingGroups) {
    for (const group of groups.subjectGroups ?? []) {
      columns[uuid()] = {
        id: group.id,
        name: group.name,
        items: (group.subjectGroupItemCollection ?? []).map((item: any) => ({
          ...item.subject,
        })),
      }
    }
  } else {
    columns[uuid()] = { id: null, name: 'Groupe 1', items: [] }
    columns[uuid()] = { id: null, name: 'Groupe 2', items: [] }
  }

  return columns
}

// Applies a drag operation to the column state.
// Returns the same object when nothing changed so React can bail out of the
// re-render (and so we never create needless new arrays during the drag).
const moveColumns = (
  columns: Record<string, any>,
  event: DragOverEvent | DragEndEvent,
): Record<string, any> => {
  if (
    ('canceled' in event && event.canceled) ||
    !event.operation.source ||
    !event.operation.target
  ) {
    return columns
  }

  const itemsByColumn = Object.fromEntries(
    Object.entries(columns).map(([columnId, column]: [string, any]) => [
      columnId,
      column.items,
    ]),
  )
  const movedItemsByColumn = move(itemsByColumn, event)

  const changed = Object.keys(columns).some(
    (columnId) =>
      (movedItemsByColumn[columnId] ?? columns[columnId].items) !==
      columns[columnId].items,
  )

  if (!changed) {
    return columns
  }

  const nextColumns = Object.fromEntries(
    Object.entries(columns).map(([columnId, column]: [string, any]) => {
      const items = movedItemsByColumn[columnId] ?? column.items

      return [columnId, items === column.items ? column : { ...column, items }]
    }),
  )

  return nextColumns
}

interface SubjectGroupFormProps extends BaseFormProps {
  groups?: { [key: string]: any }
  modal?: NiceModalHandler
  editing?: boolean
}

const SubjectGroupForm: FC<SubjectGroupFormProps> = (props) => {
  const [branchId, setBranchId] = useState(
    props.groups ? Number(props.groups.branch.id) : null,
  )
  const { subjects, loading: subjectsLoading } = useSubjectNotInGroup(branchId)
  const { groups } = props
  const { enterpriseId } = useAuthentication()
  const { t } = useTranslation()
  const [saveSubjectGroup, { loading: creatingGroup }] =
    useSubjectGroupSaveMutation()
  const inputRef = useRef<HTMLInputElement>(null)
  const previousColumnsRef = useRef<Record<string, any>>({})

  const { data, loading, subscribeToMore } = useBranchesQuery({
    variables: { id: enterpriseId },
  })

  const [columns, setColumns] = useState<Record<string, any>>(() =>
    createColumns(groups, subjects, branchId),
  )
  const [title, setTitle] = useState<string>('')
  const [showModal, setShowModal] = useState(false)

  const {
    control,
    handleSubmit,
    setValue,
    formState: { isDirty, isSubmitting },
  } = useForm<any>({
    mode: 'onBlur',
    defaultValues: {
      branchId: groups ? groups.branch : null,
    },
  })

  useEffect(() => {
    // Rebuild the board whenever the source data changes (branch, groups or
    // available subjects). The available subjects are fetched by
    // `useSubjectNotInGroup`, so there is no need to query them again here.
    setColumns(createColumns(groups, subjects, branchId))

    // set drawer size
    const root = document.documentElement
    root.style.setProperty('--offcanvas-width', '100%')
  }, [branchId, groups, subjects])

  const handleDragStart = () => {
    // Snapshot the state so a canceled drag can be reverted.
    previousColumnsRef.current = columns
  }

  const handleDragOver = (event: DragOverEvent) => {
    // Apply the move optimistically while dragging. Applying it only on
    // drag end lets @dnd-kit reorder the DOM nodes first, after which React's
    // reconciliation tries to remove a node that is no longer a child of its
    // previous parent ("Node.removeChild: ... not a child of this node").
    setColumns((cols) => moveColumns(cols, event))
  }

  const handleDragEnd = (event: DragEndEvent) => {
    if (event.canceled) {
      setColumns(previousColumnsRef.current)
    }
  }

  const onSubmit = (
    event: React.FormEvent<HTMLFormElement>,
    close?: boolean,
  ) => {
    event.preventDefault()
    event.stopPropagation()

    return handleSubmit(async () => {
      if (!branchId || !Number.isInteger(branchId)) {
        toast.error('Veuillez sélectionner une filière')
        return
      }

      const columnsToSave = Object.entries(columns).filter(
        ([columnId]) => columnId !== AVAILABLE_COLUMN_ID,
      )

      if (!columnsToSave.some(([, column]) => column.items.length > 0)) {
        toast.error('Veuillez spécifier les groupes à enregistrer')
        return
      }

      let numberOrder = 1
      let position = 1

      const subjectGroups: Array<{
        columnId: string
        group: SubjectGroupInput
      }> = columnsToSave
        .filter(
          ([, column]) =>
            column.items.length > 0 || (props.editing && column.id != null),
        )
        .map(([columnId, value]) => ({
          columnId,
          group: {
            numberOrder: numberOrder++,
            branchId,
            name: value.name,
            ...(value.id == null ? {} : { id: Number(value.id) }),
            subjectGroupItemCollection: value.items.map((item: any) => {
              return {
                subjectGroupItemPK: {
                  subjectId: Number(item.id),
                },
                position: position++,
              }
            }),
          },
        }))

      try {
        if (props.editing) {
          const existingGroups = subjectGroups
            .map(({ group }) => group)
            .filter(
              (group): group is SubjectGroupUpdateInput => group.id != null,
            )

          if (existingGroups.length > 0) {
            await props.action({
              variables: {
                group: { id: branchId, subjectGroups: existingGroups },
              },
            })
          }

          for (const { columnId, group } of subjectGroups) {
            if (group.id != null) continue

            const { data } = await saveSubjectGroup({ variables: { group } })
            const id = data?.subjectGroup?.id
            if (id == null) throw new Error('Le groupe créé est introuvable')

            // Retain the ID so a retry updates a group already created.
            setColumns((current) => ({
              ...current,
              [columnId]: { ...current[columnId], id },
            }))
          }
        } else {
          await props.action({
            variables: {
              group: {
                id: branchId,
                subjectGroups: subjectGroups.map(({ group }) => group),
              },
            },
          })
        }

        toast.success(`Groupes enregistrés`, { ...TOAST_OPTIONS })
        if (close) props.modal?.hide()
      } catch (error) {
        toast.error(`Impossible d'ajouter les groupes: ${formatError(error)}`)
      }
    })(event)
  }

  const handleNewColumn = () => {
    if (!title.trim()) return

    setColumns((cols: any) => {
      return {
        ...cols,
        [uuid()]: {
          id: null,
          name: title.trim(),
          items: [],
        },
      }
    })

    setShowModal(false)
    setTitle('')
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setTitle('')
  }

  const columnsCount = Object.keys(columns).length - 1 // Exclude the "available subjects" column

  return (
    <>
      <Form onSubmit={onSubmit} className="space-y-6">
        {/* Branch Selection Section */}
        <FormSection
          icon={<GitBranch className="w-5 h-5" />}
          title="Sélection de la filière"
          description="Choisissez la filière pour organiser les groupes de matières"
          color="#7367f0"
        >
          <div className="space-y-4">
            <LiveView
              document={BranchCreatedDocument}
              singleVar="branch"
              data={data}
              loading={loading}
              listVar="branches"
              subscribeToMore={subscribeToMore}
              sortField="name"
              triggerUpdate={true}
              enterpriseId={enterpriseId}
            >
              {({ branches }) => (
                <ControlledSelect
                  name="branchId"
                  control={control}
                  label={''}
                  loading={loading}
                  required={true}
                  onChange={(val) => {
                    setValue('branchId', val, { shouldDirty: true })
                    if (val) {
                      setBranchId(Number(val.id))
                    } else {
                      setBranchId(null)
                    }
                  }}
                  options={branches || undefined}
                  getOptionLabel={(option: any) => option.name}
                  getOptionValue={(option: any) => option.id}
                  components={{ Option: branchOptions }}
                  optionLabel="name"
                  prepend={<GitBranch size={16} />}
                />
              )}
            </LiveView>
          </div>
        </FormSection>

        {/* Drag and Drop Section */}
        <FormSection
          icon={<Layers className="w-5 h-5" />}
          title="Organisation des groupes"
          description={`Glissez-déposez les matières pour les organiser en groupes (${columnsCount} groupe${columnsCount > 1 ? 's' : ''} créé${columnsCount > 1 ? 's' : ''})`}
          color="#28c76f"
        >
          <DragDropContainer>
            {branchId && subjectsLoading ? (
              <EmptyStateMessage role="status">
                <p>Chargement des matières…</p>
              </EmptyStateMessage>
            ) : branchId ? (
              <>
                <DragDropProvider
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDragEnd={handleDragEnd}
                >
                  {Object.entries(columns).map(([columnId, column]) => (
                    <Column
                      key={columnId}
                      columnId={columnId}
                      column={column}
                      setColumns={setColumns}
                      columns={columns}
                    />
                  ))}
                </DragDropProvider>

                <AddColumnButton
                  type="button"
                  onClick={() => setShowModal(true)}
                >
                  <AddColumnIcon>
                    <Plus />
                  </AddColumnIcon>
                  <AddColumnText>Nouveau groupe</AddColumnText>
                  <AddColumnSubtext>
                    Cliquez pour ajouter un groupe
                  </AddColumnSubtext>
                </AddColumnButton>
              </>
            ) : (
              <EmptyStateMessage>
                <GitBranch />
                <p>
                  Sélectionnez une filière pour commencer à organiser les
                  groupes de matières
                </p>
              </EmptyStateMessage>
            )}
          </DragDropContainer>
        </FormSection>

        {/* Action Buttons */}
        <StickyActions>
          <ActionButtons
            cancelAction={props.modal?.hide}
            isSubmitting={isSubmitting || props.loading || creatingGroup}
            popover={props.popover}
            dirty={isDirty}
            onSubmit={onSubmit}
          />
        </StickyActions>
      </Form>

      {/* Add New Group Modal */}
      <StyledModal
        isOpen={showModal}
        toggle={handleCloseModal}
        unmountOnClose
        className="modal-dialog-centered"
        zIndex={1065}
        onOpened={() => inputRef.current?.focus()}
      >
        <StyledModalHeader toggle={handleCloseModal}>
          Créer un nouveau groupe
        </StyledModalHeader>
        <StyledModalBody>
          <InputLabel htmlFor="groupName">Nom du groupe</InputLabel>
          <StyledInput
            id="groupName"
            placeholder="Ex: Groupe Scientifique, Groupe Littéraire..."
            autoFocus
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setTitle(e.target.value)
            }
            onKeyPress={(e: React.KeyboardEvent) => {
              preventSubmitting(e, () => {
                handleNewColumn()
              })
            }}
            invalid={showModal && !title.trim()}
            innerRef={inputRef}
          />
        </StyledModalBody>
        <StyledModalFooter>
          <Button
            color="secondary"
            outline
            onClick={handleCloseModal}
            className="d-flex align-items-center gap-2"
          >
            <X size={16} />
            {t('label-cancel')}
          </Button>
          <Button
            color="primary"
            onClick={handleNewColumn}
            disabled={!title.trim()}
            className="d-flex align-items-center gap-2"
          >
            <Plus size={16} />
            Créer le groupe
          </Button>
        </StyledModalFooter>
      </StyledModal>
    </>
  )
}

export default SubjectGroupForm
