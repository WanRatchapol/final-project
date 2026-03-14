import { useState } from 'react';
import DynamicForm from '../../components/forms/DynamicForm';

/**
 * Function 6.5: DynamicFormDemoPage — Browser demo for Dynamic Form Engine
 *
 * Shows how a JSON fieldConfig drives form generation at runtime.
 * Includes conditional display (dependsOn), recursive groups, and multiple field types.
 */

// JSON field config — this drives the entire form (C1: Dynamic Rendering)
const FIELD_CONFIG = [
  {
    name: 'tripName',
    label: 'Trip Name',
    type: 'text',
    required: true,
    minLength: 2,
    placeholder: 'e.g. Bangkok Weekend',
  },
  {
    name: 'destination',
    label: 'Destination',
    type: 'text',
    required: true,
    placeholder: 'e.g. Thailand',
  },
  {
    name: 'budget',
    label: 'Budget',
    type: 'number',
    required: true,
    min: 0,
    placeholder: '0.00',
  },
  {
    name: 'tripType',
    label: 'Trip Type',
    type: 'select',
    required: true,
    options: [
      { value: 'leisure', label: 'Leisure' },
      { value: 'business', label: 'Business' },
      { value: 'adventure', label: 'Adventure' },
    ],
  },
  // C3: Conditional Display — only shows when tripType === 'business'
  {
    name: 'companyName',
    label: 'Company Name',
    type: 'text',
    placeholder: 'Required for business trips',
    dependsOn: { field: 'tripType', value: 'business' },
  },
  // C3: Conditional Display — only shows when tripType === 'adventure'
  {
    name: 'riskLevel',
    label: 'Risk Level',
    type: 'select',
    options: [
      { value: 'low', label: 'Low' },
      { value: 'medium', label: 'Medium' },
      { value: 'high', label: 'High' },
    ],
    dependsOn: { field: 'tripType', value: 'adventure' },
  },
  {
    name: 'startDate',
    label: 'Start Date',
    type: 'date',
  },
  {
    name: 'notes',
    label: 'Notes',
    type: 'textarea',
    placeholder: 'Additional details...',
    rows: 3,
    fullWidth: true,
  },
  // C5: Recursive field group — group can contain nested fields
  {
    name: 'preferences',
    label: 'Travel Preferences',
    type: 'group',
    children: [
      {
        name: 'notifications',
        label: 'Enable Notifications',
        type: 'switch',
      },
      {
        name: 'currency',
        label: 'Preferred Currency',
        type: 'select',
        options: [
          { value: 'THB', label: 'THB (Baht)' },
          { value: 'USD', label: 'USD (Dollar)' },
          { value: 'EUR', label: 'EUR (Euro)' },
          { value: 'JPY', label: 'JPY (Yen)' },
        ],
      },
      // C5: Nested group inside group (recursive)
      {
        name: 'accommodation',
        label: 'Accommodation Preferences',
        type: 'group',
        children: [
          {
            name: 'hotelStars',
            label: 'Hotel Stars',
            type: 'select',
            options: [
              { value: '3', label: '3 Stars' },
              { value: '4', label: '4 Stars' },
              { value: '5', label: '5 Stars' },
            ],
          },
          {
            name: 'breakfastIncluded',
            label: 'Breakfast Included',
            type: 'switch',
          },
        ],
      },
    ],
  },
];

const DynamicFormDemoPage = () => {
  const [submittedData, setSubmittedData] = useState(null);

  const handleSubmit = (data) => {
    setSubmittedData(data);
  };

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-title">Dynamic Form Engine</h1>
        <p className="text-white/40 text-sm mt-1">
          Function 6.5 — Form generated from JSON config at runtime
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-semibold text-white mb-1">Trip Planning Form</h2>
          <p className="text-white/30 text-xs mb-6">
            This form is auto-generated from a JSON config — no hardcoded fields
          </p>
          <DynamicForm
            fieldConfig={FIELD_CONFIG}
            onSubmit={handleSubmit}
            submitLabel="Plan Trip"
            defaultValues={{
              tripType: 'leisure',
              currency: 'THB',
              hotelStars: '4',
            }}
          />
        </div>

        {/* Output */}
        <div>
          {/* JSON Config Preview */}
          <div className="glass-card p-6 mb-4">
            <h3 className="text-sm font-semibold text-white/60 mb-3">JSON Field Config (C1)</h3>
            <pre className="text-xs text-white/40 overflow-x-auto max-h-60 overflow-y-auto">
              {JSON.stringify(FIELD_CONFIG, null, 2)}
            </pre>
          </div>

          {/* Submitted Data */}
          {submittedData && (
            <div className="glass-card p-6">
              <h3 className="text-sm font-semibold text-white/60 mb-3">Submitted Payload (C4)</h3>
              <pre className="text-xs text-emerald-400/80 overflow-x-auto">
                {JSON.stringify(submittedData, null, 2)}
              </pre>
            </div>
          )}

          {/* Feature Callouts */}
          <div className="glass-card p-6 mt-4">
            <h3 className="text-sm font-semibold text-white/60 mb-3">Features Demonstrated</h3>
            <ul className="space-y-2 text-xs text-white/40">
              <li className="flex items-start gap-2">
                <span className="text-primary-400 font-bold">C1</span>
                <span>Dynamic Rendering — form generated from JSON, no hardcoded fields</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-400 font-bold">C2</span>
                <span>Runtime Validation — Zod schema built from JSON at runtime</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-400 font-bold">C3</span>
                <span>Conditional Display — change Trip Type to see fields appear/hide</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-400 font-bold">C4</span>
                <span>Payload Construction — submit to see flat JSON output</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary-400 font-bold">C5</span>
                <span>Recursive Groups — &quot;Preferences&quot; contains nested &quot;Accommodation&quot; group</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DynamicFormDemoPage;
