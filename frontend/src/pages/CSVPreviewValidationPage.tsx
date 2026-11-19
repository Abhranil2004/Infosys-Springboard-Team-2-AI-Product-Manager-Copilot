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
        return (
          <span style={{
            fontSize: '0.7rem',
            fontFamily: 'Space Mono, monospace',
            fontWeight: 800,
            background: '#B8F065',
            color: '#121212',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1.5px solid var(--border-color, #121212)'
          }}>
            VALID
          </span>
        );
      case 'Invalid':
        return (
          <span style={{
            fontSize: '0.7rem',
            fontFamily: 'Space Mono, monospace',
            fontWeight: 800,
            background: '#ef4444',
            color: '#ffffff',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1.5px solid var(--border-color, #121212)'
          }}>
            INVALID
          </span>
        );
      case 'Duplicate':
        return (
          <span style={{
            fontSize: '0.7rem',
            fontFamily: 'Space Mono, monospace',
            fontWeight: 800,
            background: '#f59e0b',
            color: '#121212',
            padding: '2px 8px',
            borderRadius: '4px',
            border: '1.5px solid var(--border-color, #121212)'
          }}>
            DUPLICATE
          </span>
        );
    }
  };

  const renderSourceBadge = (source: string) => {
    return (
      <span style={{
        fontSize: '0.7rem',
        fontFamily: 'Space Mono, monospace',
        fontWeight: 700,
        background: 'var(--bg-surface, #f8fafc)',
        color: 'var(--text-main, #121212)',
        padding: '2px 8px',
        borderRadius: '4px',
        border: '1.5px solid var(--border-color, #121212)'
      }}>
        {source || 'General'}
      </span>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '1440px', margin: '0 auto' }}>
      
      {/* ── 1. Top Neo-Brutalist Cockpit Banner ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '14px',
        padding: '24px 28px',
        boxShadow: '4px 4px 0px var(--border-color, #121212)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '20px'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px', flexWrap: 'wrap' }}>
            <span className="retro-sticker-orange" style={{ transform: 'rotate(-1deg)' }}>
              PRE-INGESTION SANITY CHECK
            </span>
            <span className="retro-sticker-yellow" style={{ transform: 'rotate(1deg)' }}>
              RFC 4180 COMPLIANT
            </span>
            <span style={{
              fontFamily: 'Space Mono, monospace',
              fontSize: '0.72rem',
              color: 'var(--text-secondary, #64748b)',
              fontWeight: 700
            }}>
              {rows.length} ROWS STAGED
            </span>
          </div>

          <h1 className="font-bebas" style={{
            fontSize: 'clamp(2.2rem, 3.8vw, 3.2rem)',
            letterSpacing: '0.04em',
            color: 'var(--text-main, #121212)',
            margin: '0 0 6px 0',
            lineHeight: 1
          }}>
            PREVIEW &amp; VALIDATE CSV INGESTION
          </h1>
          <p style={{
            margin: 0,
            fontSize: '0.88rem',
            color: 'var(--text-secondary, #4b5563)',
            maxWidth: '750px',
            lineHeight: 1.5,
            fontWeight: 500
          }}>
            Review extracted customer records before committing to MongoDB persistence. Uncheck flawed rows or resolve formatting errors.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            type="button" 
            className="retro-btn-brutalist"
            onClick={onBack}
            style={{
              padding: '10px 18px',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--bg-card, #ffffff)'
            }}
          >
            <RefreshCw size={14} />
            <span>CHANGE FILE</span>
          </button>
        </div>
      </div>

      {/* ── 2. File Information Bar ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '2.5px solid var(--border-color, #121212)',
        borderRadius: '10px',
        padding: '16px 22px',
        boxShadow: '3px 3px 0px var(--border-color, #121212)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '14px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '6px',
            background: '#B8F065',
            border: '2px solid var(--border-color, #121212)',
            boxShadow: '2px 2px 0px var(--border-color, #121212)',
            color: '#121212',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <FileSpreadsheet size={22} strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-bebas" style={{ fontSize: '1.25rem', letterSpacing: '0.04em', color: 'var(--text-main, #121212)', lineHeight: 1 }}>
              {fileName || 'customer_feedback_sample.csv'}
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary, #64748b)', fontFamily: 'Space Mono, monospace', marginTop: '4px' }}>
              {rows.length} total rows parsed &amp; normalized
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>
            STAGED IMPORT READY
          </span>
        </div>
      </div>

      {/* ── 3. Summary Stat Cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        {/* Valid Records */}
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '10px',
          padding: '18px 22px',
          boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '8px',
            background: '#B8F065',
            border: '2px solid var(--border-color, #121212)',
            boxShadow: '2px 2px 0px var(--border-color, #121212)',
            color: '#121212',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <CheckCircle2 size={24} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-secondary, #64748b)' }}>
              VALID RECORDS
            </div>
            <div className="font-bebas" style={{ fontSize: '2rem', color: '#16a34a', lineHeight: 1, marginTop: '2px' }}>
              {validCount}
            </div>
          </div>
        </div>

        {/* Invalid Records */}
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '10px',
          padding: '18px 22px',
          boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '8px',
            background: '#fee2e2',
            border: '2px solid var(--border-color, #121212)',
            boxShadow: '2px 2px 0px var(--border-color, #121212)',
            color: '#dc2626',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <AlertTriangle size={24} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-secondary, #64748b)' }}>
              INVALID RECORDS
            </div>
            <div className="font-bebas" style={{ fontSize: '2rem', color: '#dc2626', lineHeight: 1, marginTop: '2px' }}>
              {invalidCount}
            </div>
          </div>
        </div>

        {/* Duplicate Records */}
        <div style={{
          background: 'var(--bg-card, #ffffff)',
          border: '2.5px solid var(--border-color, #121212)',
          borderRadius: '10px',
          padding: '18px 22px',
          boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)',
          display: 'flex',
          alignItems: 'center',
          gap: '16px'
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '8px',
            background: '#fef3c7',
            border: '2px solid var(--border-color, #121212)',
            boxShadow: '2px 2px 0px var(--border-color, #121212)',
            color: '#d97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0
          }}>
            <Copy size={24} strokeWidth={2.5} />
          </div>
          <div>
            <div style={{ fontSize: '0.74rem', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-secondary, #64748b)' }}>
              DUPLICATE RECORDS
            </div>
            <div className="font-bebas" style={{ fontSize: '2rem', color: '#d97706', lineHeight: 1, marginTop: '2px' }}>
              {duplicateCount}
            </div>
          </div>
        </div>
      </div>

      {/* ── 4. Data Grid Table ── */}
      <div style={{
        background: 'var(--bg-card, #ffffff)',
        border: '3px solid var(--border-color, #121212)',
        borderRadius: '12px',
        boxShadow: '5px 5px 0px var(--border-color, #121212)',
        overflow: 'hidden'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
            <thead>
              <tr style={{ background: 'var(--bg-surface, #f8fafc)', borderBottom: '2.5px solid var(--border-color, #121212)' }}>
                <th style={{ width: '48px', padding: '12px 14px', textAlign: 'center' }}>
                  <input 
                    type="checkbox" 
                    checked={allValidSelected}
                    onChange={toggleSelectAll}
                    style={{ cursor: 'pointer', width: '16px', height: '16px', accentColor: '#121212' }}
                  />
                </th>
                <th style={{ width: '60px', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>ROW</th>
                <th style={{ padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>FEEDBACK TEXT</th>
                <th style={{ width: '140px', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>SOURCE</th>
                <th style={{ width: '110px', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>DATE</th>
                <th style={{ width: '110px', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>PRODUCT</th>
                <th style={{ width: '80px', padding: '12px 14px', textAlign: 'center', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>RATING</th>
                <th style={{ width: '110px', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>STATUS</th>
                <th style={{ width: '180px', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800, color: 'var(--text-main, #121212)' }}>ERROR / WARNING</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => {
                const isChecked = selectedRowIndices.has(idx);
                return (
                  <tr 
                    key={idx} 
                    style={{ 
                      borderBottom: '1px solid var(--border-color, #121212)',
                      background: row.status === 'Invalid' ? 'rgba(239, 68, 68, 0.08)' : row.status === 'Duplicate' ? 'rgba(245, 158, 11, 0.08)' : undefined 
                    }}
                  >
                    <td style={{ textAlign: 'center', padding: '12px 14px' }}>
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        disabled={row.status === 'Invalid'}
                        onChange={() => toggleRow(idx)}
                        style={{ cursor: row.status === 'Invalid' ? 'not-allowed' : 'pointer', width: '16px', height: '16px', accentColor: '#121212' }}
                      />
                    </td>
                    <td style={{ fontFamily: 'Space Mono, monospace', fontWeight: 700, color: 'var(--text-secondary, #64748b)', padding: '12px 14px' }}>
                      {row.row}
                    </td>
                    <td style={{ maxWidth: '340px', padding: '12px 14px', color: 'var(--text-main, #121212)', fontWeight: 600 }}>
                      {row.feedbackText || '(empty feedback text)'}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      {renderSourceBadge(row.source)}
                    </td>
                    <td style={{ padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontSize: '0.78rem', color: row.date.includes('Invalid') ? '#dc2626' : 'var(--text-secondary, #64748b)' }}>
                      {row.date}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: 'var(--text-main, #121212)' }}>
                      {row.product}
                    </td>
                    <td style={{ textAlign: 'center', padding: '12px 14px', fontFamily: 'Space Mono, monospace', fontWeight: 800 }}>
                      {row.rating} ★
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      {renderStatusBadge(row.status)}
                    </td>
                    <td style={{ padding: '12px 14px', color: row.error !== '-' ? (row.status === 'Invalid' ? '#dc2626' : '#d97706') : 'var(--text-secondary, #64748b)', fontSize: '0.78rem', fontFamily: 'Space Mono, monospace', fontWeight: 700 }}>
                      {row.error}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── 5. Bottom Action Bar ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', flexWrap: 'wrap', gap: '14px' }}>
        <button 
          type="button"
          className="retro-btn-brutalist" 
          onClick={onBack}
          style={{ padding: '10px 18px', fontSize: '0.86rem', display: 'flex', alignItems: 'center', gap: '8px', background: 'var(--bg-card, #ffffff)' }}
        >
          <ArrowLeft size={16} strokeWidth={2.5} />
          <span>BACK TO UPLOAD</span>
        </button>

        <button 
          type="button"
          className="retro-btn-brutalist"
          onClick={handleImport}
          style={{ 
            padding: '12px 24px', 
            fontSize: '0.92rem', 
            background: '#B8F065', 
            color: '#121212',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            boxShadow: '3.5px 3.5px 0px var(--border-color, #121212)'
          }}
        >
          <Check size={18} strokeWidth={3} />
          <span>CONFIRM &amp; IMPORT {selectedCount || validCount} VALID RECORDS</span>
        </button>
      </div>

    </div>
  );
};
