import { FileCode, Upload } from 'lucide-react';
import CodeMirrorEditor from '../utility_Components/CodeMirrorEditor';

export default function DootImportTab({
  rawImportText,
  setRawImportText,
  onApplyRawJson,
  onDirectDootfileImport,
  showDirectImport,
  isSaving
}) {
  return (
    <div className="u-flex u-flex-col u-gap-3">
      <p className="u-muted u-text-xs" style={{ margin: 0 }}>
        Paste a <code className="p-code">.doot</code> (dootfile) JSON or <code className="p-code">{`{ api, config }`}</code> object below to populate the form or import directly. Click gutter dots to toggle <code className="p-code">!required</code> / <code className="p-code">?optional</code>.
      </p>
      <div
        className="p-panel"
        style={{ height: 420, minHeight: 220, maxHeight: '85vh', resize: 'vertical', overflow: 'hidden', borderRadius: 6 }}
      >
        <CodeMirrorEditor
          lang="json"
          enableDootfileGutter={true}
          value={rawImportText}
          onChange={(val) => setRawImportText(val)}
          placeholderText={'{\n  "!dootfile": "1.0",\n  "!title": "GitHub Profile API",\n  "!baseUrl": "https://api.github.com",\n  "!endpoints": []\n}'}
        />
      </div>
      <div className="u-flex u-items-center u-gap-2 u-flex-wrap">
        <button
          type="button"
          className="p-btn p-btn-sm"
          disabled={!rawImportText.trim()}
          onClick={onApplyRawJson}
        >
          <FileCode size={14} /> Load into Editor
        </button>
        {showDirectImport && (
          <button
            type="button"
            className="p-btn p-btn-sm c-brand"
            disabled={!rawImportText.trim() || isSaving}
            onClick={onDirectDootfileImport}
          >
            <Upload size={14} /> Direct Backend Import
          </button>
        )}
      </div>
    </div>
  );
}
