import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Table as TableIcon, 
  AlertCircle, 
  RefreshCw, 
  ChevronRight, 
  Trash2, 
  X, 
  AlertTriangle,
  Search,
  LayoutGrid,
  ListFilter,
  ChevronDown
} from 'lucide-react';

export default function DatabaseAdmin() {
  const [tables, setTables] = useState<string[]>([]);
  const [activeTable, setActiveTable] = useState<string | null>(null);
  const [results, setResults] = useState<{ rows: any[], fields: any[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<{ tableName: string; id: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileViewMode, setMobileViewMode] = useState<'cards' | 'table'>('cards');

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const res = await fetch('/api/admin-db/tables');
      if (!res.ok) throw new Error('Failed to fetch tables');
      const data = await res.json();
      setTables(data.tables || []);
      if (data.tables && data.tables.length > 0 && !activeTable) {
        handleTableSelect(data.tables[0]);
      }
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleInitSchema = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin-db/init-schema', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to initialize database schema');
      alert('Database schema and initial sample data initialized successfully!');
      fetchTables();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTableSelect = (tableName: string) => {
    setActiveTable(tableName);
    setSearchQuery('');
    const sql = `SELECT * FROM "${tableName}" LIMIT 100;`;
    executeQuery(sql);
  };

  const confirmDeleteRow = async () => {
    if (!rowToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/admin-db/tables/${rowToDelete.tableName}/rows/${encodeURIComponent(rowToDelete.id)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to delete row');
      }
      
      setRowToDelete(null);
      if (activeTable) {
        const sql = `SELECT * FROM "${activeTable}" LIMIT 100;`;
        executeQuery(sql);
      }
    } catch (err: any) {
      alert(`Error deleting row: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  const executeQuery = async (sqlToRun: string) => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    try {
      const res = await fetch('/api/admin-db/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlToRun })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to execute query');
      setResults(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Filter rows based on search input
  const filteredRows = (results?.rows || []).filter((row) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return Object.values(row).some((val) => 
      val !== null && val !== undefined && String(val).toLowerCase().includes(query)
    );
  });

  const hasIdColumn = results?.fields?.some((f: any) => f.name === 'id');

  return (
    <div className="flex flex-col md:flex-row min-h-[550px] md:h-[calc(100vh-140px)] bg-white rounded-2xl md:rounded-3xl shadow-sm border border-stone-200/80 overflow-hidden relative">
      
      {/* Mobile Top Navigation Bar */}
      <div className="md:hidden bg-stone-900 text-white p-3.5 space-y-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <Database className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs font-black uppercase tracking-wider text-stone-300">Database Manager</h2>
              <p className="text-[11px] font-bold text-stone-400 truncate">
                {activeTable ? `Table: ${activeTable}` : 'Select table'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-1.5 shrink-0">
            <button 
              type="button"
              onClick={fetchTables} 
              className="p-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl transition-colors cursor-pointer" 
              title="Refresh Tables"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-sky-400' : ''}`} />
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Table Selector */}
        <div className="relative">
          <select
            value={activeTable || ''}
            onChange={(e) => handleTableSelect(e.target.value)}
            className="w-full appearance-none bg-stone-800 border border-stone-700 text-stone-100 font-bold text-xs py-2.5 px-3.5 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
          >
            <option value="" disabled>-- Select a Table --</option>
            {tables.map((tbl) => (
              <option key={tbl} value={tbl}>
                {tbl} ({tbl === activeTable && results ? `${results.rows.length} rows` : 'table'})
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-stone-400 absolute right-3 top-3 pointer-events-none" />
        </div>
      </div>

      {/* Desktop Sidebar - Tables List */}
      <div className="hidden md:flex w-64 border-r border-stone-200 bg-stone-50/60 flex-col shrink-0">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50">
          <div className="flex items-center space-x-2 text-stone-800 font-extrabold">
            <Database className="w-4 h-4 text-sky-600" />
            <span className="text-xs uppercase tracking-wider">Database Tables</span>
          </div>
          <div className="flex items-center space-x-1">
            <button
              type="button"
              onClick={handleInitSchema}
              className="p-1.5 hover:bg-sky-100 text-sky-700 rounded-lg transition-colors cursor-pointer"
              title="Initialize Tables & Seed Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
            <button 
              type="button"
              onClick={fetchTables} 
              className="p-1.5 hover:bg-stone-200 text-stone-500 rounded-lg transition-colors cursor-pointer" 
              title="Refresh Tables"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {tables.map(table => (
            <button
              key={table}
              type="button"
              onClick={() => handleTableSelect(table)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                activeTable === table
                  ? 'bg-sky-600 text-white font-extrabold shadow-sm'
                  : 'text-stone-700 hover:bg-stone-200/60 font-bold'
              }`}
            >
              <div className="flex items-center space-x-2.5 min-w-0">
                <TableIcon className={`w-4 h-4 shrink-0 ${activeTable === table ? 'text-white' : 'text-stone-400'}`} />
                <span className="truncate">{table}</span>
              </div>
              {activeTable === table && <ChevronRight className="w-3.5 h-3.5 text-white/80 shrink-0" />}
            </button>
          ))}
          {tables.length === 0 && (
            <div className="text-center p-6 text-xs text-stone-400 font-medium">No tables found</div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-stone-50/40">
        
        {/* Table Toolbar / Controls */}
        {activeTable && (
          <div className="p-3 sm:p-4 bg-white border-b border-stone-200/80 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <div className="flex items-center space-x-2">
                <span className="px-2.5 py-1 bg-sky-100 text-sky-800 text-[11px] font-black rounded-lg uppercase tracking-wider">
                  {activeTable}
                </span>
                <span className="text-xs font-bold text-stone-500">
                  {filteredRows.length} {filteredRows.length === 1 ? 'record' : 'records'}
                </span>
              </div>

              {/* Mobile View Toggle Buttons */}
              <div className="flex md:hidden items-center bg-stone-100 p-0.5 rounded-xl border border-stone-200">
                <button
                  type="button"
                  onClick={() => setMobileViewMode('cards')}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
                    mobileViewMode === 'cards' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
                  }`}
                  title="Card View"
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileViewMode('table')}
                  className={`p-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1 ${
                    mobileViewMode === 'table' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500'
                  }`}
                  title="Table View"
                >
                  <ListFilter className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Quick Search Filter Bar */}
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search rows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all placeholder:text-stone-400"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2 top-2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Results Body */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start space-x-3 text-rose-700 shadow-xs">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-rose-500" />
              <div className="text-xs font-semibold leading-relaxed whitespace-pre-wrap">{error}</div>
            </div>
          )}

          {isLoading && (
            <div className="p-12 text-center text-stone-400 flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
              <p className="text-xs font-bold">Querying database records...</p>
            </div>
          )}

          {results && !error && !isLoading && (
            <>
              {/* MOBILE CARD VIEW (Default on phones for ultra-clean display) */}
              <div className={`${mobileViewMode === 'cards' ? 'block md:hidden' : 'hidden'} space-y-3`}>
                {filteredRows.length === 0 ? (
                  <div className="p-8 text-center text-xs text-stone-500 bg-white rounded-2xl border border-stone-200/80">
                    No matching records found.
                  </div>
                ) : (
                  filteredRows.map((row, rowIdx) => (
                    <div 
                      key={rowIdx} 
                      className="p-4 bg-white border border-stone-200/80 rounded-2xl shadow-2xs hover:border-stone-300 transition-all space-y-3"
                    >
                      <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                        <span className="text-[11px] font-black uppercase text-stone-400 tracking-wider">
                          Row #{rowIdx + 1}
                        </span>
                        {hasIdColumn && row.id && (
                          <div className="flex items-center space-x-2">
                            <span className="px-2 py-0.5 bg-stone-100 text-stone-700 font-mono text-[10px] font-bold rounded-md">
                              ID: {String(row.id)}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRowToDelete({ tableName: activeTable || '', id: String(row.id) })}
                              className="p-1.5 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                              title="Delete Row"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Fields Key-Value List */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        {results.fields?.map((f: any, fIdx: number) => {
                          const val = row[f.name];
                          const isValNull = val === null || val === undefined;
                          return (
                            <div key={fIdx} className="bg-stone-50/80 p-2 rounded-xl border border-stone-100">
                              <span className="text-[10px] font-extrabold uppercase text-stone-400 block mb-0.5">
                                {f.name}
                              </span>
                              <div className="font-mono text-xs text-stone-800 break-words leading-tight">
                                {isValNull ? (
                                  <span className="text-stone-400 italic text-[11px]">NULL</span>
                                ) : typeof val === 'object' ? (
                                  <pre className="text-[10px] text-stone-700 overflow-x-auto whitespace-pre-wrap font-mono">
                                    {JSON.stringify(val, null, 1)}
                                  </pre>
                                ) : (
                                  String(val)
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* TABLE VIEW (Default on Desktop, Optional on Mobile) */}
              <div className={`${mobileViewMode === 'table' ? 'block' : 'hidden md:block'}`}>
                <div className="bg-white border border-stone-200/80 rounded-2xl shadow-xs overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-stone-200">
                      <thead className="bg-stone-100/80">
                        <tr>
                          {results.fields?.map((field: any, i: number) => (
                            <th 
                              key={i} 
                              className="px-3.5 py-3 text-left text-[11px] font-black text-stone-600 uppercase tracking-wider whitespace-nowrap border-r border-stone-200/60 last:border-0"
                            >
                              {field.name}
                            </th>
                          ))}
                          {hasIdColumn && (
                            <th className="px-3.5 py-3 text-right text-[11px] font-black text-stone-600 uppercase tracking-wider whitespace-nowrap">
                              Actions
                            </th>
                          )}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-200/60 bg-white">
                        {filteredRows.length === 0 ? (
                          <tr>
                            <td 
                              colSpan={(results.fields?.length || 1) + 1} 
                              className="px-4 py-8 text-center text-xs text-stone-400 italic"
                            >
                              No matching records returned.
                            </td>
                          </tr>
                        ) : (
                          filteredRows.map((row, i) => (
                            <tr key={i} className="hover:bg-amber-50/30 transition-colors">
                              {results.fields?.map((field: any, j: number) => {
                                const val = row[field.name];
                                const isNull = val === null || val === undefined;
                                return (
                                  <td 
                                    key={j} 
                                    className="px-3.5 py-2.5 whitespace-nowrap text-xs text-stone-800 border-r border-stone-200/60 last:border-0 font-mono max-w-xs truncate"
                                    title={typeof val === 'object' ? JSON.stringify(val) : String(val ?? '')}
                                  >
                                    {isNull ? (
                                      <span className="text-stone-300 italic text-[11px]">NULL</span>
                                    ) : typeof val === 'object' ? (
                                      JSON.stringify(val)
                                    ) : (
                                      String(val)
                                    )}
                                  </td>
                                );
                              })}
                              {hasIdColumn && (
                                <td className="px-3 py-2 whitespace-nowrap text-right">
                                  <button 
                                    type="button"
                                    onClick={() => setRowToDelete({ tableName: activeTable || '', id: String(row.id) })}
                                    className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer"
                                    title="Delete Row"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </td>
                              )}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </>
          )}

          {!activeTable && !isLoading && (
            <div className="h-64 flex flex-col items-center justify-center text-stone-400 space-y-2">
              <Database className="w-10 h-10 text-stone-300" />
              <p className="text-xs font-bold">Select a database table to view records</p>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {rowToDelete && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-3xl max-w-md w-full p-5 sm:p-6 shadow-2xl border border-stone-200 space-y-4 animate-in slide-in-from-bottom sm:zoom-in-95">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center space-x-3 text-rose-600">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-stone-900">Delete Row Record</h3>
                  <p className="text-[11px] text-stone-500 font-medium">Permanent database removal</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRowToDelete(null)}
                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-500 hover:bg-stone-200 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-xs text-stone-700 leading-relaxed bg-stone-50 p-3.5 rounded-2xl border border-stone-200/80 font-mono">
              Are you sure you want to delete row with ID <strong className="text-stone-900">"{rowToDelete.id}"</strong> from table <strong className="text-stone-900">"{rowToDelete.tableName}"</strong>? This action cannot be undone.
            </p>

            <div className="flex items-center justify-end space-x-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRowToDelete(null)}
                disabled={isDeleting}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-extrabold text-xs hover:bg-stone-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteRow}
                disabled={isDeleting}
                className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs shadow-md transition-colors flex items-center justify-center space-x-1.5 disabled:opacity-50 cursor-pointer"
              >
                {isDeleting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
