import React from 'react';
import { Macro, Process } from '../types';
import { Icon } from './Icon';
import { formatDistanceToNow } from 'date-fns';

interface SidebarProps {
  currentView: 'macros' | 'processes';
  macros: Macro[];
  processes: Process[];
  selectedMacro: Macro | null;
  selectedProcess: Process | null;
  onSelectMacro: (macro: Macro) => void;
  onAddNewMacro: () => void;
  onEditMacro: (macro: Macro) => void;
  onDeleteMacro: (macroId: string) => void;
  onRunMacroByObject?: (macro: Macro) => void; // For play button on macro item, now optional

  onSelectProcess: (process: Process) => void;
  onAddNewProcess: () => void;
  onDeleteProcess: (processId: string) => void;

  onUploadMacros: () => void;
  isMacroActionInProgress: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  macros,
  processes,
  selectedMacro,
  selectedProcess,
  onSelectMacro,
  onAddNewMacro,
  onEditMacro,
  onDeleteMacro,
  onRunMacroByObject,
  onSelectProcess,
  onAddNewProcess,
  onDeleteProcess,
  onUploadMacros,
  isMacroActionInProgress
}) => {

  const AddNewButton = () => (
    <button
      onClick={currentView === 'macros' ? onAddNewMacro : onAddNewProcess}
      className="w-full flex items-center justify-center px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <Icon name="add" className="w-5 h-5 mr-2" />
      {currentView === 'macros' ? 'New Macro (VBS/VBA)' : 'New Process'}
    </button>
  );

  const UploadMacrosButton = () => (
     currentView === 'macros' && (
        <>
            <button
            onClick={onUploadMacros}
            className="w-full flex items-center justify-center px-4 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-teal-400"
            aria-label="Upload VBScript or VBA macro text files (.vbs, .txt)"
            >
            <Icon name="upload" className="w-5 h-5 mr-2" />
            Upload Macros (.vbs, .txt)
            </button>
            <p className="text-xs text-gray-400 mt-2 px-1">
            For macros from Office files (e.g., <code>.docm</code>, <code>.xlsm</code>):
            Copy the VBA code into a plain text file (<code>.txt</code> or <code>.vbs</code>), then upload.
            </p>
        </>
     )
  );

  return (
    <div className="w-1/4 min-w-[350px] max-w-[450px] bg-gray-800 border-r border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700 space-y-3">
        <AddNewButton />
        <UploadMacrosButton />
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {currentView === 'macros' && (
          <>
            {macros.length === 0 && (
              <p className="text-gray-400 text-center p-4">No macros found. Create or upload one!</p>
            )}
            {macros.map(macro => (
              <div
                key={macro.id}
                onClick={() => onSelectMacro(macro)}
                className={`p-3 rounded-md cursor-pointer group hover:bg-gray-700 transition-colors
                            ${selectedMacro?.id === macro.id ? 'bg-gray-700 ring-2 ring-blue-500' : 'bg-gray-800'}`}
                role="button"
                tabIndex={0}
                aria-label={`Select macro ${macro.name}`}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelectMacro(macro); }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-200 truncate flex items-center" title={macro.name}>
                     <Icon name="code" className="w-4 h-4 mr-2 text-blue-300 flex-shrink-0" />
                    {macro.name}
                  </span>
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button
                      onClick={(e) => { e.stopPropagation(); onEditMacro(macro); }}
                      className="p-1 text-gray-400 hover:text-blue-400"
                      title="Edit Macro" aria-label={`Edit macro ${macro.name}`}
                    ><Icon name="edit" className="w-4 h-4" /></button>
                    {onRunMacroByObject &&
                        <button
                            onClick={(e) => { e.stopPropagation(); onRunMacroByObject(macro); }}
                            disabled={isMacroActionInProgress}
                            className="p-1 text-gray-400 hover:text-green-400 disabled:opacity-50"
                            title="Copy Script to Clipboard" aria-label={`Copy script code for macro ${macro.name} to clipboard`}
                        ><Icon name="play" className="w-4 h-4" /></button>
                    }
                    <button
                      onClick={(e) => { e.stopPropagation(); onDeleteMacro(macro.id); }}
                      className="p-1 text-gray-400 hover:text-red-400"
                      title="Delete Macro" aria-label={`Delete macro ${macro.name}`}
                    ><Icon name="delete" className="w-4 h-4" /></button>
                  </div>
                </div>
                {macro.description && <p className="text-xs text-gray-400 mt-1 truncate" title={macro.description}>{macro.description}</p>}
                <div className="text-xs text-gray-500 mt-1">
                  Created: {formatDistanceToNow(new Date(macro.createdAt), { addSuffix: true })}
                  {macro.lastRanAt && (
                    <span className="ml-2">| Last action: {formatDistanceToNow(new Date(macro.lastRanAt), { addSuffix: true })} ({macro.executionCount})</span>
                  )}
                </div>
              </div>
            ))}
          </>
        )}
        {currentView === 'processes' && (
           <>
            {processes.length === 0 && (
              <p className="text-gray-400 text-center p-4">No processes found. Create one!</p>
            )}
            {(() => {
              // Group processes by job category
              const processesByCategory = processes.reduce((acc, process) => {
                const category = process.jobCategory || 'Uncategorized';
                if (!acc[category]) {
                  acc[category] = [];
                }
                acc[category].push(process);
                return acc;
              }, {} as Record<string, Process[]>);

              // Sort processes within each category by priority
              Object.values(processesByCategory).forEach(categoryProcesses => {
                categoryProcesses.sort((a, b) => {
                  if (a.priority === undefined && b.priority === undefined) return 0;
                  if (a.priority === undefined) return 1;
                  if (b.priority === undefined) return -1;
                  return a.priority - b.priority;
                });
              });

              // Sort categories alphabetically, but keep "Uncategorized" at the end
              const sortedCategories = Object.keys(processesByCategory).sort((a, b) => {
                if (a === 'Uncategorized') return 1;
                if (b === 'Uncategorized') return -1;
                return a.localeCompare(b);
              });

              return sortedCategories.map(category => (
                <div key={category} className="mb-4">
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
                    {category}
                  </h3>
                  <div className="space-y-2">
                    {processesByCategory[category].map(process => (
                      <div
                        key={process.id}
                        onClick={() => onSelectProcess(process)}
                        className={`p-3 rounded-md cursor-pointer group hover:bg-gray-700 transition-colors
                                  ${selectedProcess?.id === process.id ? 'bg-gray-700 ring-2 ring-purple-500' : 'bg-gray-800'}`}
                        role="button"
                        tabIndex={0}
                        aria-label={`Select process ${process.name}`}
                        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onSelectProcess(process); }}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-medium text-gray-200 truncate flex items-center" title={process.name}>
                            <Icon name="layers" className="w-4 h-4 mr-2 text-purple-300 flex-shrink-0" />
                            {process.name}
                            {process.priority !== undefined && (
                              <span className="ml-2 px-1.5 py-0.5 bg-gray-600 text-xs rounded-full">
                                P{process.priority}
                              </span>
                            )}
                          </span>
                          <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                            <button
                              onClick={(e) => { e.stopPropagation(); onDeleteProcess(process.id); }}
                              className="p-1 text-gray-400 hover:text-red-400"
                              title="Delete Process" aria-label={`Delete process ${process.name}`}
                            ><Icon name="delete" className="w-4 h-4" /></button>
                          </div>
                        </div>
                        {process.description && <p className="text-xs text-gray-400 mt-1 truncate" title={process.description}>{process.description}</p>}
                        <div className="text-xs text-gray-500 mt-1">
                          Fields: {process.fields.length} | Updated: {formatDistanceToNow(new Date(process.updatedAt), { addSuffix: true })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ));
            })()}
           </>
        )}
      </div>
    </div>
  );
};
