import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { generateDynamicSchema } from '../../schemas';

/**
 * Function 6.5: DynamicForm component
 *
 * Accepts a JSON `fieldConfig` array and auto-generates:
 *   1. Zod schema using generateDynamicSchema
 *   2. React Hook Form fields with validation
 *   3. Appropriate input type per field definition
 *
 * This demonstrates:
 * - C1 Dynamic Rendering: JSON → UI, no code change needed
 * - C2 Runtime Validation: generateDynamicSchema builds Zod from JSON
 * - C3 Conditional Display: fields can depend on other field values (dependsOn)
 * - C4 Payload Construction: flat JSON output
 * - C5 Component Recursion: renderFieldGroup calls itself for nested groups
 *
 * @param {Array} fieldConfig - JSON field config
 * @param {Function} onSubmit - Callback with validated data
 * @param {string} submitLabel - Label for submit button
 *
 * Example fieldConfig:
 * [
 *   { name: 'title', label: 'Title', type: 'text', required: true, minLength: 2 },
 *   { name: 'role', label: 'Role', type: 'select', options: [{value:'user',label:'User'},{value:'admin',label:'Admin'}] },
 *   { name: 'adminCode', label: 'Admin Code', type: 'text', dependsOn: { field: 'role', value: 'admin' } },
 *   { name: 'settings', label: 'Settings', type: 'group', children: [
 *       { name: 'notifications', label: 'Enable Notifications', type: 'switch' },
 *   ]},
 * ]
 */
const DynamicForm = ({ fieldConfig = [], onSubmit, submitLabel = 'Submit', defaultValues = {} }) => {
  // Function 6.5 C2: Generate Zod schema from JSON at runtime
  // Flatten nested group children for schema generation
  const flatFields = flattenFieldConfig(fieldConfig);
  const schema = generateDynamicSchema(flatFields);

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues,
  });

  // Function 6.5 C3: Watch all values for conditional display logic
  const watchedValues = watch();

  /**
   * Function 6.5 C3: Check if a field should be visible based on dependsOn config.
   * Supports { field: 'role', value: 'admin' } — only show when role === 'admin'.
   */
  const isFieldVisible = (field) => {
    if (!field.dependsOn) return true;
    const { field: depField, value: depValue } = field.dependsOn;
    return watchedValues[depField] === depValue;
  };

  /**
   * Render the correct input element for each field type.
   * Function 6.5 C1: Dynamic Rendering based on field.type
   */
  const renderField = (field, depth = 0) => {
    // Function 6.5 C3: Skip hidden fields
    if (!isFieldVisible(field)) return null;

    // Function 6.5 C5: Recursive field group — self-calling component
    if (field.type === 'group') {
      return renderFieldGroup(field, depth);
    }

    const error = errors[field.name];

    return (
      <div key={field.name} className={field.fullWidth ? 'col-span-full' : ''}>
        <label htmlFor={field.name} className="form-label">
          {field.label}
          {field.required && <span className="text-danger ml-1">*</span>}
        </label>

        {field.type === 'textarea' ? (
          <textarea
            id={field.name}
            className="form-input resize-none"
            rows={field.rows || 3}
            placeholder={field.placeholder}
            {...register(field.name)}
          />
        ) : field.type === 'select' ? (
          <select id={field.name} className="form-input" {...register(field.name)}>
            {!field.required && <option value="">Select...</option>}
            {field.options?.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        ) : field.type === 'switch' || field.type === 'checkbox' ? (
          <Controller
            name={field.name}
            control={control}
            render={({ field: f }) => (
              <label className="flex items-center gap-3 cursor-pointer">
                <div
                  onClick={() => f.onChange(!f.value)}
                  className={`w-11 h-6 rounded-full transition-colors duration-200 flex items-center px-1 cursor-pointer
                    ${f.value ? 'bg-primary-500' : 'bg-white/10'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white shadow transition-transform duration-200
                    ${f.value ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
                <span className="text-sm text-white/60">{field.placeholder || field.label}</span>
              </label>
            )}
          />
        ) : (
          <input
            id={field.name}
            type={field.type || 'text'}
            className="form-input"
            placeholder={field.placeholder}
            step={field.step}
            min={field.min}
            max={field.max}
            {...register(field.name)}
          />
        )}

        {error && <p className="form-error">{error.message}</p>}
        {field.help && <p className="text-xs text-white/30 mt-1">{field.help}</p>}
      </div>
    );
  };

  /**
   * Function 6.5 C5: Recursive field group renderer.
   * A group can contain children fields — including nested groups.
   * This is a self-calling (recursive) component with finite depth guard.
   */
  const MAX_DEPTH = 5; // Finite loop guard — prevents infinite recursion

  const renderFieldGroup = (group, depth = 0) => {
    if (depth >= MAX_DEPTH) {
      console.warn(`[DynamicForm] Max nesting depth (${MAX_DEPTH}) reached for group "${group.name}"`);
      return null;
    }

    // Function 6.5 C3: Group-level conditional display
    if (!isFieldVisible(group)) return null;

    return (
      <div key={group.name} className="col-span-full">
        <fieldset className="glass-card p-4 space-y-4">
          <legend className="text-sm font-semibold text-white/70 px-2">{group.label}</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {/* Function 6.5 C5: Recursive call — children can also be groups */}
            {group.children?.map((child) => renderField(child, depth + 1))}
          </div>
        </fieldset>
      </div>
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Function 6.5 C1: Dynamic rendering — iterate and render fields from JSON */}
        {fieldConfig.map((field) => renderField(field, 0))}
      </div>

      <div className="mt-6">
        <button type="submit" disabled={isSubmitting} className="btn-primary w-full">
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Submitting...
            </span>
          ) : (
            submitLabel
          )}
        </button>
      </div>
    </form>
  );
};

/**
 * Utility: Flatten nested field groups into a flat array for schema generation.
 * Recursively extracts children from group-type fields.
 */
const flattenFieldConfig = (fields) => {
  const flat = [];
  for (const field of fields) {
    if (field.type === 'group' && field.children) {
      flat.push(...flattenFieldConfig(field.children));
    } else {
      flat.push(field);
    }
  }
  return flat;
};

export default DynamicForm;
