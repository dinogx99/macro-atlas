import React, { useState, useEffect } from 'react';
import { Process, ProcessField, Macro, ExecutionResult } from '../types';
import { Icon } from './Icon';
import { MacroSelectionModal } from './MacroSelectionModal';

interface ProcessDetailPanelProps {
  process: Process;
  macros: Macro[];
  onUpdateProcess: (processId: string, updates: Partial<Process>) => void;
  onAddField: (processId: string, fieldName: string) => void;
  onUpdateField: (processId: string, fieldId: string, updates: Partial<ProcessField>) => void;
  onDeleteField: (processId: string, fieldId: string) => void;
  onRunMacro: (macroId: string) => Promise<void>;
  executionResult: ExecutionResult | null;
  isMacroActionInProgress: boolean;
}

export const ProcessDetailPanel: React.FC<ProcessDetailPanelProps> = ({
  process,
  macros,
  onUpdateProcess,
  onAddField,
  onUpdateField,
  onDeleteField,
  onRunMacro,
  executionResult,
  isMacroActionInProgress
}) => {
  const [editingProcessName, setEditingProcessName] = useState(process.name);
  const [editingJobCategory, setEditingJobCategory] = useState(process.jobCategory || '');
  const [editingPriority, setEditingPriority] = useState(process.priority?.toString() || '');
  const [editingProcessDescription, setEditingProcessDescription] = useState(process.description || '');
  const [newFieldName, setNewFieldName] = useState('');
  const [showMacroSelectionModal, setShowMacroSelectionModal] = useState<ProcessField | null>(null);

  useEffect(() => {
    setEditingProcessName(process.name);
    setEditingJobCategory(process.jobCategory || '');
    setEditingPriority(process.priority?.toString() || '');
    setEditingProcessDescription(process.description || '');
  }, [process]);

  const handleProcessNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingProcessName(e.target.value);
  };

  const handleJobCategoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditingJobCategory(e.target.value);
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '' || /^[0-9]+$/.test(val)) {
      setEditingPriority(val);
    }
  };

  const handleProcessDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setEditingProcessDescription(e.target.value);
  };

  const handleSaveProcessDetails = () => {
    if (editingProcessName.trim() === '') {
      alert('Process name cannot be empty.');
      setEditingProcessName(process.name);
      return;
    }

    const updates: Partial<Process> = {
      name: editingProcessName,
      description: editingProcessDescription,
      jobCategory: editingJobCategory || undefined,
      priority: editingPriority ? parseInt(editingPriority) : undefined,
    };

    onUpdateProcess(process.id, updates);
  };

  const handleAddNewField = () => {
    if (newFieldName.trim() === '') {
      alert('Field name cannot be empty.');
      return;
    }
    onAddField(process.id, newFieldName.trim());
    setNewFieldName('');
  };

  const handleAssignMacro = (field: ProcessField, macroId: string) => {
    onUpdateField(process.id, field.id, { assignedMacroId: macroId });
    setShowMacroSelectionModal(null);
  };

  const handleUnassignMacro = (fieldId: string) => {
    onUpdateField(process.id, fieldId, { assignedMacroId: null });
  };

  const getMacroName = (macroId: string | null): string => {
    if (!macroId) return 'N/A';
    const macro = macros.find(m => m.id === macroId);
    return macro ? macro.name : 'Macro not found';
  };

  return (
    <div className="flex-1 flex flex-col bg-gray-800 overflow-hidden">
      <div className="p-6 border-b border-gray-700 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-gray-100 flex items-center">
            <Icon name="layers" className="w-7 h-7 mr-3 text-purple-400" />
            Process Details
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="processName" className="block text-sm font-medium text-gray-300 mb-1">Process Name</label>
            <input
              type="text"
              id="processName"
              value={editingProcessName}
              onChange={handleProcessNameChange}
              onBlur={handleSaveProcessDetails}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="jobCategory" className="block text-sm font-medium text-gray-300 mb-1">Job Category</label>
            <input
              type="text"
              id="jobCategory"
              value={editingJobCategory}
              onChange={handleJobCategoryChange}
              onBlur={handleSaveProcessDetails}
              placeholder="e.g., Accounting, HR, Sales"
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium text-gray-300 mb-1">Priority (Optional)</label>
            <input
              type="text"
              id="priority"
              value={editingPriority}
              onChange={handlePriorityChange}
              onBlur={handleSaveProcessDetails}
              placeholder="Enter a number"
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="processDescription" className="block text-sm font-medium text-gray-300 mb-1">Process Description (Optional)</label>
            <textarea
              id="processDescription"
              value={editingProcessDescription}
              onChange={handleProcessDescriptionChange}
              onBlur={handleSaveProcessDetails}
              rows={2}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              placeholder="Describe what this process is for..."
            />
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4 flex-1 overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center">
          <Icon name="list" className="w-5 h-5 mr-2 text-teal-400"/>
          Macro Fields
        </h3>
        {process.fields.length === 0 && <p className="text-gray-500">No macro fields defined for this process. Add one below.</p>}
        <ul className="space-y-3">
          {process.fields.map(field => (
            <li key={field.id} className="p-3 bg-gray-700 rounded-md shadow hover:bg-gray-650 transition-colors">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-gray-200">{field.name}</span>
                <button
                    onClick={() => onDeleteField(process.id, field.id)}
                    className="p-1 text-gray-400 hover:text-red-400 transition-colors"
                    title="Delete Field"
                    aria-label={`Delete field ${field.name}`}
                >
                    <Icon name="delete" className="w-4 h-4" />
                </button>
              </div>
              <div className="text-sm text-gray-400 mb-2">
                Assigned Macro: <span className="font-semibold text-gray-300">{getMacroName(field.assignedMacroId)}</span>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowMacroSelectionModal(field)}
                  className="flex items-center px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs rounded-md transition-colors"
                  title="Assign or Change Macro"
                >
                  <Icon name="link" className="w-4 h-4 mr-1.5" />
                  {field.assignedMacroId ? 'Change Macro' : 'Assign Macro'}
                </button>
                {field.assignedMacroId && (
                  <>
                    <button
                      onClick={() => handleUnassignMacro(field.id)}
                      className="flex items-center px-3 py-1.5 bg-yellow-600 hover:bg-yellow-500 text-white text-xs rounded-md transition-colors"
                      title="Unassign Macro"
                    >
                      <Icon name="unlink" className="w-4 h-4 mr-1.5" />
                      Unassign
                    </button>
                    <button
                      onClick={() => field.assignedMacroId && onRunMacro(field.assignedMacroId)}
                      disabled={isMacroActionInProgress}
                      className="flex items-center px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-xs rounded-md transition-colors disabled:opacity-50"
                      title="Run Assigned Macro (Copy to Clipboard)"
                    >
                      <Icon name="play" className="w-4 h-4 mr-1.5" />
                      Run
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-6 pt-4 border-t border-gray-700">
          <h4 className="text-md font-semibold text-gray-200 mb-2">Add New Macro Field</h4>
          <div className="flex space-x-2">
            <input
              type="text"
              value={newFieldName}
              onChange={(e) => setNewFieldName(e.target.value)}
              placeholder="Enter new field name"
              className="flex-grow p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleAddNewField}
              className="flex items-center px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-md transition-colors"
            >
              <Icon name="plusCircle" className="w-5 h-5 mr-2" />
              Add Field
            </button>
          </div>
        </div>
      </div>

      {executionResult && (
        <div className="p-6 border-t border-gray-700 max-h-64 overflow-y-auto">
          <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center">
            <Icon name="terminal" className="w-5 h-5 mr-2 text-green-400"/>
            Action Log (from Field Macro)
          </h3>
          {isMacroActionInProgress && (
            <div className="flex items-center text-yellow-400 mb-2">
              <Icon name="play" className="w-4 h-4 animate-ping mr-2" />
              Processing action...
            </div>
          )}
           <div className="space-y-2">
            {executionResult.durationMs !== undefined && (
               <p className="text-xs text-gray-500">Action duration: {executionResult.durationMs.toFixed(2)} ms</p>
            )}
            {executionResult.error && (
              <div className="p-3 bg-red-900 bg-opacity-50 text-red-300 rounded-md font-mono text-sm" role="alert">
                <strong>Error:</strong> {executionResult.error}
              </div>
            )}
            <pre
              className="bg-gray-900 p-3 rounded-md text-sm text-gray-300 whitespace-pre-wrap break-all font-mono"
              aria-live="polite"
            >
              {executionResult.message || (executionResult.error ? '' : 'No action performed or no message generated.')}
              {executionResult.logs && executionResult.logs.length > 0 && `\n\nDetails:\n${executionResult.logs.join('\n')}`}
            </pre>
          </div>
        </div>
      )}

      {showMacroSelectionModal && (
        <MacroSelectionModal
          isOpen={!!showMacroSelectionModal}
          onClose={() => setShowMacroSelectionModal(null)}
          macros={macros}
          onSelectMacro={(macroId) => handleAssignMacro(showMacroSelectionModal, macroId)}
          title={`Assign Macro to Field: ${showMacroSelectionModal.name}`}
        />
      )}
    </div>
  );
};
