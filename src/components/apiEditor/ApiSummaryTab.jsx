import { CustomDropdown } from '../utility_Components/CustomDropdown';
import { METHOD_OPTIONS, RESPONSE_TYPE_OPTIONS, STATUS_OPTIONS } from './apiEditorHelpers';

export default function ApiSummaryTab({ apiForm, isAdmin, onChange }) {
  const statusList = (isAdmin ? STATUS_OPTIONS : ['published', 'pending', 'draft']).map((s) => ({
    value: s,
    label: s.toUpperCase()
  }));

  return (
    <div className="u-flex u-flex-col u-gap-3">
      <div className="u-grid u-grid-2 u-gap-3">
        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">API Name *</label>
          <input
            type="text"
            className="p-input"
            placeholder="GitHub Profile API"
            value={apiForm.name}
            onChange={(e) => onChange('name', e.target.value)}
          />
        </div>

        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">Category</label>
          <input
            type="text"
            className="p-input"
            placeholder="Developer, Testing, AI..."
            value={apiForm.category}
            onChange={(e) => onChange('category', e.target.value)}
          />
        </div>
      </div>

      <div className="u-grid u-grid-3 u-gap-3">
        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">Primary Method</label>
          <CustomDropdown
            value={apiForm.method}
            options={METHOD_OPTIONS}
            onChange={(e) => onChange('method', e.target.value)}
          />
        </div>

        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">Response Type</label>
          <CustomDropdown
            value={apiForm.responseType}
            options={RESPONSE_TYPE_OPTIONS}
            onChange={(e) => onChange('responseType', e.target.value)}
          />
        </div>

        <div className="u-flex u-flex-col u-gap-1">
          <label className="p-label">Visibility Status</label>
          <CustomDropdown
            value={apiForm.status}
            options={statusList}
            onChange={(e) => onChange('status', e.target.value)}
          />
        </div>
      </div>

      <div className="u-flex u-flex-col u-gap-1">
        <label className="p-label">Sample Endpoint URL * (used when user clicks card)</label>
        <input
          type="text"
          className="p-input u-mono"
          placeholder="https://api.github.com/users/octocat"
          value={apiForm.endpoint}
          onChange={(e) => onChange('endpoint', e.target.value)}
        />
      </div>

      <div className="u-flex u-flex-col u-gap-1">
        <label className="p-label">Description</label>
        <textarea
          className="p-input"
          rows={3}
          placeholder="Short summary shown on the Fetch Data library card..."
          value={apiForm.description}
          onChange={(e) => onChange('description', e.target.value)}
        />
      </div>
    </div>
  );
}
