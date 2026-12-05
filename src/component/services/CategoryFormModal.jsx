import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import Modal from '../common/Modal'
import Button from '../common/Button'
import FormField from '../common/FormField'
import FormAlert from './FormAlert'
import { applyServerErrors, slugField } from './catalogueForm'
import { catalogueService } from '../../services/catalogue.service'
import { cn, inputClasses } from '../../utils/classes'

const schema = z.object({
  name: z.string().trim().min(1, 'Enter a category name').max(255, 'Keep the name under 255 characters'),
  slug: slugField,
  description: z.string().max(2000, 'Keep the description under 2000 characters'),
  is_active: z.boolean(),
})

const FIELDS = { name: 'name', slug: 'slug', description: 'description', is_active: 'is_active' }

// Create a category, or edit `category` when given.
export default function CategoryFormModal({ category, onClose }) {
  const isEdit = Boolean(category)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: category?.name ?? '',
      slug: category?.slug ?? '',
      description: category?.description ?? '',
      is_active: category?.is_active ?? true,
    },
  })

  const submit = async (values) => {
    try {
      if (isEdit) await catalogueService.updateCategory(category.id, values)
      else await catalogueService.createCategory(values)
      toast.success(isEdit ? 'Category updated' : 'Category added')
      onClose()
    } catch (error) {
      applyServerErrors(error, setError, FIELDS, 'Could not save the category.')
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      title={isEdit ? 'Edit category' : 'Add category'}
      description={isEdit ? category.name : 'New categories are added to the end of the catalogue.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="category-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Add category'}
          </Button>
        </>
      }
    >
      <form id="category-form" onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
        <FormAlert message={errors.root?.message} />

        <FormField id="cat-name" label="Name" error={errors.name?.message}>
          {(props) => <input type="text" className={inputClasses(errors.name)} data-autofocus {...props} {...register('name')} />}
        </FormField>

        <FormField
          id="cat-slug"
          label="Slug"
          optional
          error={errors.slug?.message}
          hint={isEdit ? 'Used in website links. Changing it can break existing links.' : 'Leave blank to create one from the name.'}
        >
          {(props) => <input type="text" placeholder="e.g. healings" className={inputClasses(errors.slug)} {...props} {...register('slug')} />}
        </FormField>

        <FormField id="cat-description" label="Description" optional error={errors.description?.message}>
          {(props) => <textarea rows={3} className={cn(inputClasses(errors.description), 'resize-y')} {...props} {...register('description')} />}
        </FormField>

        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-body select-none">
          <input type="checkbox" className="mt-0.5 size-4 rounded border-line accent-primary" {...register('is_active')} />
          <span>
            <span className="font-medium text-heading">Active</span>
            <span className="block text-[13px] text-muted">Inactive categories are hidden from the website.</span>
          </span>
        </label>
      </form>
    </Modal>
  )
}
