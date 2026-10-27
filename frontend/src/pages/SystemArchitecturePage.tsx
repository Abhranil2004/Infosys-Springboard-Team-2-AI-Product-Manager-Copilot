import React, { useState } from 'react';
import { 
  Database, 
  Cpu, 
  ArrowDown, 
  CheckCircle2, 
  Server, 
  Layout 
} from 'lucide-react';

interface SystemArchitecturePageProps {
  isBackendConnected: boolean;
}

export const SystemArchitecturePage: React.FC<SystemArchitecturePageProps> = ({
  isBackendConnected
}) => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'schema' | 'pipeline' | 'requirements'>('architecture');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      {/* ── Page Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>
            System Architecture
          </h1>
          <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '4px 0 0' }}>
            Overview of the application architecture, database schema and data pipeline.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', color: isBackendConnected ? '#047857' : '#d97706', background: isBackendConnected ? '#ecfdf5' : '#fffbeb', padding: '5px 12px', borderRadius: '9999px', border: `1px solid ${isBackendConnected ? '#a7f3d0' : '#fde68a'}` }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: isBackendConnected ? '#10b981' : '#f59e0b' }} />
          <span>{isBackendConnected ? 'Backend & MongoDB Atlas Active' : 'Local In-Memory Mode'}</span>
        </div>
      </div>

      {/* ── 4 Navigation Tabs matching reference ── */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid #e2e8f0', paddingBottom: '12px' }}>
        <button 
          onClick={() => setActiveTab('architecture')}
          className={activeTab === 'architecture' ? 'btn-primary-blue' : 'btn-secondary-white'}
          style={{ borderRadius: '8px', padding: '8px 18px' }}
        >
          Architecture
        </button>
        <button 
          onClick={() => setActiveTab('schema')}
          className={activeTab === 'schema' ? 'btn-primary-blue' : 'btn-secondary-white'}
          style={{ borderRadius: '8px', padding: '8px 18px' }}
        >
          Database Schema
        </button>
        <button 
          onClick={() => setActiveTab('pipeline')}
          className={activeTab === 'pipeline' ? 'btn-primary-blue' : 'btn-secondary-white'}
          style={{ borderRadius: '8px', padding: '8px 18px' }}
        >
          Data Pipeline
        </button>
        <button 
          onClick={() => setActiveTab('requirements')}
          className={activeTab === 'requirements' ? 'btn-primary-blue' : 'btn-secondary-white'}
          style={{ borderRadius: '8px', padding: '8px 18px' }}
        >
          Requirements
        </button>
      </div>

      {/* ── TAB 1: Architecture Diagram ── */}
      {activeTab === 'architecture' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Main Diagram Area */}
          <div className="ref-card" style={{ padding: '36px 32px', background: '#ffffff' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', alignItems: 'center', position: 'relative' }}>
              {/* Block 1: Frontend */}
              <div style={{ 
                border: '1.5px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '24px 20px', 
                background: '#ffffff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Layout size={26} />
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                  Frontend
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500, marginBottom: '12px' }}>
                  (React / TS)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.6, textAlign: 'center' }}>
                  User Interface<br />
                  Dashboard<br />
                  Feedback Import<br />
                  Analysis & Visualization
                </div>
              </div>

              {/* Block 2: Backend API */}
              <div style={{ 
                border: '1.5px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '24px 20px', 
                background: '#ffffff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                position: 'relative'
              }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#f0fdf4', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Server size={26} />
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                  Backend API
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500, marginBottom: '12px' }}>
                  (FastAPI / Python)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.6, textAlign: 'center' }}>
                  Authentication<br />
                  Feedback Processing<br />
                  Data Cleaning<br />
                  Categorization<br />
                  REST APIs
                </div>
              </div>

              {/* Block 3: Database */}
              <div style={{ 
                border: '1.5px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '24px 20px', 
                background: '#ffffff',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center'
              }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: '#ecfdf5', color: '#047857', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' }}>
                  <Database size={26} />
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                  Database
                </div>
                <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 500, marginBottom: '12px' }}>
                  (MongoDB Atlas)
                </div>
                <div style={{ fontSize: '0.78rem', color: '#475569', lineHeight: 1.6, textAlign: 'center' }}>
                  Workspaces<br />
                  Feedback Data<br />
                  Analysis Results<br />
                  Import History
                </div>
              </div>
            </div>

            {/* Down arrow to LLM Services */}
            <div style={{ display: 'flex', justifyContent: 'center', margin: '20px 0 10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', color: '#94a3b8' }}>
                <ArrowDown size={28} />
              </div>
            </div>

            {/* Block 4: LLM / AI Services & Key Components Side-by-Side */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '24px', alignItems: 'stretch' }}>
              {/* LLM Card */}
              <div style={{ 
                border: '1.5px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '24px 26px', 
                background: '#faf5ff',
                display: 'flex',
                alignItems: 'center',
                gap: '20px'
              }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '14px', background: '#f3e8ff', color: '#9333ea', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Cpu size={32} />
                </div>
                <div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                    LLM / AI Services
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#7e22ce', fontWeight: 500, marginBottom: '6px' }}>
                    (LangChain + LLM Provider / Google Gemini)
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#475569', lineHeight: 1.5 }}>
                    Text Cleaning · Categorization · Theme Extraction (Future)
                  </div>
                </div>
              </div>

              {/* Key Components Card matching reference design */}
              <div style={{ 
                border: '1.5px solid #e2e8f0', 
                borderRadius: '12px', 
                padding: '24px 26px', 
                background: '#ffffff'
              }}>
                <div style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0f172a', marginBottom: '14px' }}>
                  Key Components
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#334155' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle2 size={13} />
                    </div>
                    <span>Scalable and modular architecture</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#334155' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle2 size={13} />
                    </div>
                    <span>Secure API endpoints</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#334155' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle2 size={13} />
                    </div>
                    <span>MongoDB Atlas for data storage</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#334155' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle2 size={13} />
                    </div>
                    <span>LLM integration for analysis</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.84rem', color: '#334155' }}>
                    <div style={{ width: '18px', height: '18px', borderRadius: '50%', background: '#dcfce7', color: '#16a34a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <CheckCircle2 size={13} />
                    </div>
                    <span>Extensible for future modules (PRDs, roadmap, etc.)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: Database Schema ── */}
      {activeTab === 'schema' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}>
          {/* Collection 1: feedbacks */}
          <div className="ref-card">
            <div className="ref-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Database size={18} color="#2563eb" />
                <span className="ref-card-title">Collection: feedbacks</span>
              </div>
              <span className="badge-pill badge-status-valid">MongoDB Document</span>
            </div>
            <div className="ref-table-container">
              <table className="ref-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>_id</code></td>
                    <td>ObjectId</td>
                    <td>Primary key (auto-generated index)</td>
                  </tr>
                  <tr>
                    <td><code>feedback_id</code></td>
                    <td>String (Indexed)</td>
                    <td>Unique identifier (e.g. FB-1001)</td>
                  </tr>
                  <tr>
                    <td><code>feedback_text</code></td>
                    <td>String</td>
                    <td>Original raw feedback submitted</td>
                  </tr>
                  <tr>
                    <td><code>cleaned_text</code></td>
                    <td>String</td>
                    <td>Preprocessed & normalized text</td>
                  </tr>
                  <tr>
                    <td><code>source</code></td>
                    <td>Enum String</td>
                    <td>Support Ticket, Review, Feature Request</td>
                  </tr>
                  <tr>
                    <td><code>category</code></td>
                    <td>Enum String</td>
                    <td>Bug, Feature, Usability, Performance...</td>
                  </tr>
                  <tr>
                    <td><code>sentiment</code></td>
                    <td>Enum String</td>
                    <td>Positive, Neutral, Negative</td>
                  </tr>
                  <tr>
                    <td><code>status</code></td>
                    <td>Enum String</td>
                    <td>Processed, Pending, Invalid</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Collection 2: import_history */}
          <div className="ref-card">
            <div className="ref-card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Database size={18} color="#16a34a" />
                <span className="ref-card-title">Collection: import_history</span>
              </div>
              <span className="badge-pill badge-status-valid">Audit Log</span>
            </div>
            <div className="ref-table-container">
              <table className="ref-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Type</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><code>_id</code></td>
                    <td>ObjectId</td>
                    <td>Batch log ID</td>
                  </tr>
                  <tr>
                    <td><code>fileName</code></td>
                    <td>String</td>
                    <td>Uploaded CSV file name</td>
                  </tr>
                  <tr>
                    <td><code>totalRecords</code></td>
                    <td>Integer</td>
                    <td>Total rows parsed</td>
                  </tr>
                  <tr>
                    <td><code>processed</code></td>
                    <td>Integer</td>
                    <td>Successfully imported valid rows</td>
                  </tr>
                  <tr>
                    <td><code>failed</code></td>
                    <td>Integer</td>
                    <td>Invalid or corrupted rows filtered</td>
                  </tr>
                  <tr>
                    <td><code>importedAt</code></td>
                    <td>ISODate</td>
                    <td>Timestamp of ingestion</td>
                  </tr>
                  <tr>
                    <td><code>status</code></td>
                    <td>String</td>
                    <td>Completed | Processing | Failed</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 3: Data Pipeline ── */}
      {activeTab === 'pipeline' && (
        <div className="ref-card" style={{ padding: '28px' }}>
          <div style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', marginBottom: '20px' }}>
            5-Stage Data Ingestion & Preprocessing Pipeline
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                1
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>Stage 1: Ingestion & CSV Parsing</div>
                <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.5 }}>
                  Reads RFC 4180 compliant CSV files and direct manual inputs. Handles multiline entries, escaped quotes, and encoding variants with robust boundary checks.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                2
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>Stage 2: Normalization & Text Cleaning</div>
                <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.5 }}>
                  Normalizes curly quotation marks, strips zero-width non-printable characters, collapses consecutive whitespaces and tabs, and preserves semantically important punctuation.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                3
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>Stage 3: Duplicate Detection & Data Validation</div>
                <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.5 }}>
                  Detects empty records, flags corrupted date stamps, and marks duplicate feedback submissions using normalized text matching before committing to persistence.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                4
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>Stage 4: Automated Classification & Categorization</div>
                <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.5 }}>
                  Classifies each entry into primary PM categories: Bug/Technical, Feature Request, Usability/UI, Performance, Pricing/Billing, Customer Support, or General Feedback.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: '#f8fafc', padding: '16px 20px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#2563eb', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, flexShrink: 0 }}>
                5
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a' }}>Stage 5: MongoDB Atlas Persistence & Real-time Metrics</div>
                <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.5 }}>
                  Stores cleaned records with idempotency, updates workspace category aggregation counters, and streams live metrics to the executive dashboard.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 4: Requirements ── */}
      {activeTab === 'requirements' && (
        <div className="ref-card" style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
              Milestone 1 System Requirements & Deliverables
            </span>
            <span className="badge-pill badge-status-completed">
              100% Completed
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>1. Product Management Workflows & System Requirements</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  Defined end-to-end PM journey from customer feedback ingestion, review aggregation, ticket triage, and categorization to strategic insight extraction.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>2. System Architecture, Database Schema, & Data Pipelines</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  Designed 3-tier architecture with React TypeScript frontend, FastAPI Python asynchronous backend, and MongoDB Atlas cloud document persistence.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>3. Mechanisms for Importing Customer Feedback, Reviews, & Support Tickets</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  Implemented drag-and-drop CSV importer, single-feedback manual intake, format validation, and automated sample CSV generation for presentations.
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <CheckCircle2 size={18} color="#16a34a" style={{ marginTop: '2px', flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 600, color: '#0f172a', fontSize: '0.88rem' }}>4. Data Cleaning, Preprocessing, & Categorization Workflows</div>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  Delivered real-time whitespace normalization, duplicate detection, quote cleaning, and multi-category classification into 7 distinct product domains.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
