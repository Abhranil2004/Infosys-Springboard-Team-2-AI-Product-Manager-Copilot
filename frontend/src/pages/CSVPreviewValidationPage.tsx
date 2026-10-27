import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  ArrowLeft, 
  Check, 
  RefreshCw 
} from 'lucide-react';
import { CSVRowPreview } from '../utils/copilotData';

interface CSVPreviewValidationPageProps {
  fileName: string;
  rows: CSVRowPreview[];
  validCount: number;
  invalidCount: number;
  duplicateCount: number;
  onBack: () => void;
  onConfirmImport: (selectedValidRows: CSVRowPreview[]) => void;
}

export const CSVPreviewValidationPage: React.FC<CSVPreviewValidationPageProps> = ({
  fileName,
  rows,
  validCount,
  invalidCount,
  duplicateCount,
  onBack,
  onConfirmImport
}) => {
  // Checkbox state for rows
  const [selectedRowIndices, setSelectedRowIndices] = useState<Set<number>>(() => {
    // By default select all valid rows
    const initial = new Set<number>();
    rows.forEach((r, idx) => {
      if (r.status === 'Valid') initial.add(idx);
    });
    return initial;
  });

  const allValidSelected = rows
    .filter(r => r.status === 'Valid')
    .every((_, idx) => selectedRowIndices.has(idx));

  const toggleSelectAll = () => {
    if (allValidSelected) {
      setSelectedRowIndices(new Set());
    } else {
      const next = new Set<number>();
      rows.forEach((r, idx) => {
        if (r.status === 'Valid') next.add(idx);
      });
      setSelectedRowIndices(next);
    }
  };

  const toggleRow = (idx: number) => {
    const next = new Set(selectedRowIndices);
    if (next.has(idx)) {
      next.delete(idx);
    } else {
      next.add(idx);
    }
    setSelectedRowIndices(next);
  };

  const selectedCount = selectedRowIndices.size;

  const handleImport = () => {
    const validRowsToImport = rows.filter((_, idx) => selectedRowIndices.has(idx));
    onConfirmImport(validRowsToImport);
  };

  const renderStatusBadge = (status: CSVRowPreview['status']) => {
    switch (status) {
      case 'Valid':
        return <span className="badge-pill badge-status-valid">Valid</span>;
      case 'Invalid':
        return <span className="badge-pill badge-status-invalid">Invalid</span>;
      case 'Duplicate':
        return <span className="badge-pill badge-status-duplicate">Duplicate</span>;
    }
  };

  const renderSourceBadge = (source: string) => {
    if (source.includes('Support')) {
      return <span className="badge-pill badge-source-support">{source}</span>;
    }
    if (source.includes('Feature')) {
      return <span className="badge-pill badge-source-feature">{source}</span>;
    }
    if (source.includes('Review')) {
      return <span className="badge-pill badge-source-review">{source}</span>;
    }
    return <span className="badge-pill badge-source-general">{source || 'General'}</span>;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* ── Page Header ── */}
      <div>
        <h1 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Preview & Validate CSV
        </h1>
        <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '4px 0 0' }}>
          Review your data before importing. Please check for any errors or warnings.
        </p>
      </div>

      {/* ── File Information Bar ── */}
      <div className="ref-card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <FileSpreadsheet size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.94rem', fontWeight: 600, color: '#0f172a' }}>
              {fileName || 'customer_feedback_nov.csv'}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '1px' }}>
              {rows.length || 248} records detected
            </div>
          </div>
        </div>

        <button className="btn-secondary-white" onClick={onBack}>
          <RefreshCw size={14} />
          <span>Change File</span>
        </button>
      </div>

      {/* ── 3 Summary Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '18px' }}>
        {/* Valid Records */}
        <div className="ref-card" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <CheckCircle2 size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Valid Records</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#16a34a', lineHeight: 1.1 }}>
              {validCount || 220}
            </div>
          </div>
        </div>

        {/* Invalid Records */}
        <div className="ref-card" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#fee2e2', color: '#dc2626', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <AlertTriangle size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Invalid Records</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#dc2626', lineHeight: 1.1 }}>
              {invalidCount || 10}
            </div>
          </div>
        </div>

        {/* Duplicate Records */}
        <div className="ref-card" style={{ padding: '18px 22px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Copy size={22} />
          </div>
          <div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500 }}>Duplicate Records</div>
            <div style={{ fontSize: '1.75rem', fontWeight: 700, color: '#9333ea', lineHeight: 1.1 }}>
              {duplicateCount || 18}
            </div>
          </div>
        </div>
      </div>

      {/* ── Data Grid Table ── */}
      <div className="ref-card" style={{ padding: '0', overflow: 'hidden' }}>
        <div className="ref-table-container" style={{ border: 'none' }}>
          <table className="ref-table">
            <thead>
              <tr>
                <th style={{ width: '40px', textAlign: 'center' }}>
                  <input 
                    type="checkbox" 
                    checked={allValidSelected}
                    onChange={toggleSelectAll}
                    style={{ cursor: 'pointer', width: '16px', height: '16px' }}
                  />
                </th>
                <th style={{ width: '60px' }}>Row</th>
                <th>Feedback Text</th>
                <th style={{ width: '130px' }}>Source</th>
                <th style={{ width: '110px' }}>Date</th>
                <th style={{ width: '110px' }}>Product</th>
                <th style={{ width: '70px', textAlign: 'center' }}>Rating</th>
                <th style={{ width: '100px' }}>Status</th>
                <th style={{ width: '180px' }}>Error / Warning</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
                const isChecked = selectedRowIndices.has(idx);
                return (
                  <tr key={idx} style={{ background: row.status === 'Invalid' ? '#fff5f5' : row.status === 'Duplicate' ? '#fffdf5' : undefined }}>
                    <td style={{ textAlign: 'center' }}>
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        disabled={row.status === 'Invalid'}
                        onChange={() => toggleRow(idx)}
                        style={{ cursor: row.status === 'Invalid' ? 'not-allowed' : 'pointer', width: '16px', height: '16px' }}
                      />
                    </td>
                    <td style={{ color: '#64748b', fontWeight: 500 }}>{row.row}</td>
                    <td style={{ maxWidth: '320px', color: row.feedbackText ? '#0f172a' : '#94a3b8', fontStyle: row.feedbackText ? 'normal' : 'italic' }}>
                      {row.feedbackText || '(empty feedback text)'}
                    </td>
                    <td>{renderSourceBadge(row.source)}</td>
                    <td style={{ color: row.date.includes('Invalid') ? '#dc2626' : '#64748b', fontWeight: row.date.includes('Invalid') ? 600 : 400 }}>
                      {row.date}
                    </td>
                    <td style={{ color: '#475569' }}>{row.product}</td>
                    <td style={{ textAlign: 'center', color: '#475569' }}>{row.rating}</td>
                    <td>{renderStatusBadge(row.status)}</td>
                    <td style={{ color: row.error !== '-' ? (row.status === 'Invalid' ? '#dc2626' : '#d97706') : '#94a3b8', fontSize: '0.8rem', fontWeight: row.error !== '-' ? 500 : 400 }}>
                      {row.error}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Bottom Action Bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '6px 0' }}>
        <button className="btn-secondary-white" onClick={onBack}>
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <button 
          className="btn-primary-blue"
          onClick={handleImport}
          style={{ padding: '10px 22px', fontSize: '0.9rem' }}
        >
          <Check size={16} />
          <span>Import {selectedCount || validCount || 220} Valid Records</span>
        </button>
      </div>
    </div>
  );
};
