import { useForm, useWatch } from 'react-hook-form'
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
  category_id: z.string().min(1, 'Choose a category'),
  name: z.string().trim().min(1, 'Enter a service name').max(255, 'Keep the name under 255 characters'),
  slug: slugField,
  description: z.string().max(2000, 'Keep the description under 2000 characters'),
  is_active: z.boolean(),
  founder_ids: z.array(z.string()),
})

const FIELDS = {
  service_category_id: 'category_id',
  name: 'name',
  slug: 'slug',
  description: 'description',
  is_active: 'is_active',
  founder_ids: 'founder_ids',
}

/*
 * Create a service (optionally preselecting `categoryId`), or edit `service`.
 * `categories` and `founders` come from the services page.
 */
export default function ServiceFormModal({ service, categoryId, categories, founders, onClose }) {
  const isEdit = Boolean(service)
  const assigned = new Set((service?.founders ?? []).map((f) => f.id))
  // Inactive founder accounts are only listed when already assigned, so they can be removed.
  const founderOptions = (founders ?? []).filter((f) => f.is_active || assigned.has(f.id))

  const {
    register,
    handleSubmit,
    setError,
    control,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      category_id: String(service?.category_id ?? categoryId ?? ''),
      name: service?.name ?? '',
      slug: service?.slug ?? '',
      description: service?.description ?? '',
      is_active: service?.is_active ?? true,
      founder_ids: [...assigned].map(String),
    },
  })

  const [categoryValue, founderValue] = useWatch({ control, name: ['category_id', 'founder_ids'] })
  const movingCategory = isEdit && categoryValue !== String(service.category_id)
  const noFounders = founderValue.length === 0

  const submit = async (values) => {
    try {
      if (isEdit) await catalogueService.updateService(service.id, values)
      else await catalogueService.createService(values)
      toast.success(isEdit ? 'Service updated' : 'Service added')
      onClose()
    } catch (error) {
      applyServerErrors(error, setError, FIELDS, 'Could not save the service.')
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      dismissible={!isSubmitting}
      size="lg"
      title={isEdit ? 'Edit service' : 'Add service'}
      description={isEdit ? service.name : 'New services are added to the end of their category.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" form="service-form" loading={isSubmitting}>
            {isEdit ? 'Save changes' : 'Add service'}
          </Button>
        </>
      }
    >
      <form id="service-form" onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
        <FormAlert message={errors.root?.message} className="sm:col-span-2" />

        <FormField id="svc-name" label="Name" error={errors.name?.message} className="sm:col-span-2">
          {(props) => <input type="text" className={inputClasses(errors.name)} data-autofocus {...props} {...register('name')} />}
        </FormField>

        <FormField
          id="svc-category"
          label="Category"
          error={errors.category_id?.message}
          hint={movingCategory ? 'The service will move to the end of this category.' : undefined}
        >
          {(props) => (
            <select className={inputClasses(errors.category_id)} {...props} {...register('category_id')}>
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                  {c.is_active ? '' : ' (inactive)'}
                </option>
              ))}
            </select>
          )}
        </FormField>

        <FormField
          id="svc-slug"
          label="Slug"
          optional
          error={errors.slug?.message}
          hint={isEdit ? 'Changing it can break existing website links.' : 'Leave blank to create one from the name.'}
        >
          {(props) => <input type="text" placeholder="e.g. reiki-healing" className={inputClasses(errors.slug)} {...props} {...register('slug')} />}
        </FormField>

        <FormField id="svc-description" label="Description" optional error={errors.description?.message} className="sm:col-span-2">
          {(props) => <textarea rows={3} className={cn(inputClasses(errors.description), 'resize-y')} {...props} {...register('description')} />}
        </FormField>

        <fieldset className="sm:col-span-2" aria-describedby="svc-founders-hint">
          <legend className="mb-1.5 text-sm font-medium text-heading">Offered by</legend>
          {founders === undefined ? (
            <p className="text-[13px] text-muted">Loading founders…</p>
          ) : founderOptions.length === 0 ? (
            <p className="text-[13px] text-muted">No founder accounts found.</p>
          ) : (
            <div className="grid gap-2 sm:grid-cols-2">
              {founderOptions.map((f) => (
                <label
                  key={f.id}
                  className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm text-body transition-colors select-none hover:bg-slate-50 has-checked:border-primary/40 has-checked:bg-lavender"
                >
                  <input type="checkbox" value={String(f.id)} className="size-4 rounded border-line accent-primary" {...register('founder_ids')} />
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-heading">{f.name}</span>
                    {(f.designation || !f.is_active) && (
                      <span className="block truncate text-xs text-muted">{f.is_active ? f.designation : 'Inactive account'}</span>
                    )}
                  </span>
                </label>
              ))}
            </div>
          )}
          <p id="svc-founders-hint" className={cn('mt-1.5 text-xs', errors.founder_ids ? 'text-error' : 'text-muted')}>
            {errors.founder_ids?.message ??
              (noFounders
                ? 'With no founder, the service is hidden from the website and can’t receive enquiries.'
                : founderValue.length > 1
                  ? 'If the visitor doesn’t pick a founder, each founder here gets their own copy of the enquiry.'
                  : 'Website enquiries for this service go to this founder.')}
          </p>
        </fieldset>

        <label className="flex cursor-pointer items-start gap-2.5 text-sm text-body select-none sm:col-span-2">
          <input type="checkbox" className="mt-0.5 size-4 rounded border-line accent-primary" {...register('is_active')} />
          <span>
            <span className="font-medium text-heading">Active</span>
            <span className="block text-[13px] text-muted">Inactive services are hidden from the website and enquiry form.</span>
          </span>
        </label>
      </form>
    </Modal>
  )
}
