import React, { useState, useEffect } from 'react';
import { Macro, ExecutionResult } from '../types';
import { Icon } from './Icon';

interface MainContentPanelProps {
  selectedMacro: Macro | null;
  editingMacro: Partial<Macro> | null;
  onSaveMacro: (macroData: Partial<Macro>) => void;
  onCancelEdit: () => void;
  executionResult: ExecutionResult | null;
  isMacroRunning: boolean;
}

export const MainContentPanel: React.FC<MainContentPanelProps> = ({
  selectedMacro,
  editingMacro,
  onSaveMacro,
  onCancelEdit,
  executionResult,
  isMacroRunning
}) => {
  const [currentName, setCurrentName] = useState('');
  const [currentDescription, setCurrentDescription] = useState('');
  const [currentCode, setCurrentCode] = useState('');

  useEffect(() => {
    if (editingMacro) {
      setCurrentName(editingMacro.name || '');
      setCurrentDescription(editingMacro.description || '');
      setCurrentCode(editingMacro.code || '');
    } else if (selectedMacro) {
        // if not editing, but selected, ensure local state is for display (though not directly used for display inputs)
        setCurrentName(selectedMacro.name);
        setCurrentDescription(selectedMacro.description || '');
        setCurrentCode(selectedMacro.code);
    }
  }, [editingMacro, selectedMacro]);

  const handleSave = () => {
    onSaveMacro({ ...editingMacro, name: currentName, description: currentDescription, code: currentCode });
  };

  const displayMacro = editingMacro ? null : selectedMacro;

  if (!selectedMacro && !editingMacro) {
    return (
      <div className="flex-1 p-6 flex flex-col items-center justify-center text-gray-500 bg-gray-800">
        <Icon name="code" className="w-16 h-16 mb-4 text-gray-600" />
        <h2 className="text-xl">No Macro Selected</h2>
        <p>Select a VBScript/VBA macro from the list or create a new one.</p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-gray-800 overflow-hidden">
      {editingMacro && (
        <div className="p-6 border-b border-gray-700 space-y-4 overflow-y-auto">
          <h2 className="text-xl font-semibold text-gray-100 flex items-center">
            <Icon name="edit" className="w-6 h-6 mr-2 text-blue-400" />
            {editingMacro.id ? 'Edit Macro (VBS/VBA)' : 'Create New Macro (VBS/VBA)'}
          </h2>
          <div>
            <label htmlFor="macroName" className="block text-sm font-medium text-gray-300 mb-1">Macro Name</label>
            <input
              type="text"
              id="macroName"
              value={currentName}
              onChange={(e) => setCurrentName(e.target.value)}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter macro name"
            />
          </div>
           <div>
            <label htmlFor="macroDescription" className="block text-sm font-medium text-gray-300 mb-1">Description (Optional)</label>
            <textarea
              id="macroDescription"
              value={currentDescription}
              onChange={(e) => setCurrentDescription(e.target.value)}
              rows={2}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              placeholder="Briefly describe what this macro does..."
            />
          </div>
          <div>
            <label htmlFor="macroCode" className="block text-sm font-medium text-gray-300 mb-1">Macro Code (VBScript/VBA)</label>
            <textarea
              id="macroCode"
              value={currentCode}
              onChange={(e) => setCurrentCode(e.target.value)}
              rows={15}
              className="w-full p-2 bg-gray-700 text-gray-100 rounded-md border border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-mono text-sm"
              placeholder={`' Example VBScript or VBA code\nMsgBox "Hello, world!"`}
              spellCheck="false"
            />
          </div>
          <div className="flex justify-end space-x-3">
            <button
              onClick={onCancelEdit}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-md transition-colors flex items-center"
            >
              <Icon name="save" className="w-5 h-5 mr-2" />
              Save Macro
            </button>
          </div>
        </div>
      )}

      {displayMacro && !editingMacro && (
         <div className="p-6 border-b border-gray-700 overflow-y-auto">
            <h2 className="text-xl font-semibold text-gray-100 flex items-center mb-1">
                <Icon name="info" className="w-6 h-6 mr-2 text-purple-400" />
                {displayMacro.name}
            </h2>
            {displayMacro.description && <p className="text-sm text-gray-400 mb-2 ml-8">{displayMacro.description}</p>}
            <p className="text-sm text-gray-400 mt-1 ml-8">Created: {new Date(displayMacro.createdAt).toLocaleString()}</p>
            {displayMacro.lastRanAt && <p className="text-sm text-gray-400 ml-8">Last action: {new Date(displayMacro.lastRanAt).toLocaleString()} ({displayMacro.executionCount} times)</p>}
            <h3 className="text-md font-semibold text-gray-200 mt-4 mb-2 ml-8 flex items-center">
                <Icon name="code" className="w-5 h-5 mr-2 text-gray-300" />
                Script Code
            </h3>
            <pre className="mt-1 p-3 bg-gray-900 rounded-md text-sm text-gray-200 max-h-80 overflow-y-auto font-mono ml-8" aria-label="VBScript/VBA code">
              {displayMacro.code}
            </pre>
         </div>
      )}

      <div className="flex-1 p-6 overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-200 mb-3 flex items-center">
          <Icon name="terminal" className="w-5 h-5 mr-2 text-green-400"/>
          Action Log
        </h3>
        {isMacroRunning && (
          <div className="flex items-center text-yellow-400 mb-2">
            <Icon name="play" className="w-4 h-4 animate-ping mr-2" />
            Processing action...
          </div>
        )}
        {executionResult ? (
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
              className="bg-gray-900 p-3 rounded-md text-sm text-gray-300 whitespace-pre-wrap break-all font-mono max-h-[500px] overflow-y-auto"
              aria-live="polite"
            >
              {executionResult.message || (executionResult.error ? '' : 'No action performed or no message generated.')}
              {executionResult.logs && executionResult.logs.length > 0 && `\n\nDetails:\n${executionResult.logs.join('\n')}`}
            </pre>
          </div>
        ) : (
          <p className="text-gray-500 italic">
            {selectedMacro && !editingMacro ? `Click the play icon on "${selectedMacro.name}" in the sidebar to copy its script code.` : "No macro selected or action performed yet."}
          </p>
        )}
      </div>
    </div>
  );
};
