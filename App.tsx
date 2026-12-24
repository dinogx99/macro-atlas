import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Macro, ExecutionResult, Process, ProcessField } from './types';
import { LOCAL_STORAGE_MACROS_KEY, LOCAL_STORAGE_PROCESSES_KEY } from './constants';
import { Sidebar } from './components/Sidebar';
import { MainContentPanel } from './components/MainContentPanel';
import { Modal } from './components/Modal';
import { Icon } from './components/Icon';
import { ProcessDetailPanel } from './components/ProcessDetailPanel'; // New import
import useLocalStorage from './hooks/useLocalStorage';


const App: React.FC = () => {
  type ViewMode = 'macros' | 'processes';

  const [macros, setMacros] = useLocalStorage<Macro[]>(LOCAL_STORAGE_MACROS_KEY, []);
  const [processes, setProcesses] = useLocalStorage<Process[]>(LOCAL_STORAGE_PROCESSES_KEY, []);

  const [selectedMacro, setSelectedMacro] = useState<Macro | null>(null);
  const [editingMacro, setEditingMacro] = useState<Partial<Macro> | null>(null);

  const [selectedProcess, setSelectedProcess] = useState<Process | null>(null);
  // Editing process is handled inline in ProcessDetailPanel for now

  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true); // Initial load combined for macros and processes
  const [isMacroActionInProgress, setIsMacroActionInProgress] = useState<boolean>(false);

  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState<Macro | Process | null>(null);
  const [deleteType, setDeleteType] = useState<'macro' | 'process' | null>(null);

  const [searchTerm, setSearchTerm] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [currentView, setCurrentView] = useState<ViewMode>('macros');

  // Combined initial loading
  useEffect(() => {
    // useLocalStorage handles initial load from localStorage
    setIsLoading(false);
  }, []);


  const generateId = (): string => Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

  // --- View Toggling ---
  const switchToMacrosView = () => {
    setCurrentView('macros');
    setSelectedProcess(null);
    setExecutionResult(null);
    setSearchTerm(''); // Clear search when switching views
  };

  const switchToProcessesView = () => {
    setCurrentView('processes');
    setSelectedMacro(null);
    setEditingMacro(null);
    setExecutionResult(null);
    setSearchTerm('');
  };

  // --- Macro Handlers ---
  const handleSelectMacro = useCallback((macro: Macro) => {
    setSelectedMacro(macro);
    setEditingMacro(null);
    setExecutionResult(null);
  }, []);

  const handleAddNewMacro = useCallback(() => {
    const newMacroTemplate: Partial<Macro> = {
      name: 'New VBS/VBA Macro',
      code: `' Your VBScript/VBA code here\nMsgBox "Hello from new macro!"`,
      description: '',
    };
    setSelectedMacro(null);
    setEditingMacro(newMacroTemplate);
    setExecutionResult(null);
  }, []);

  const handleEditMacro = useCallback((macro: Macro) => {
    setSelectedMacro(macro); // Keep selected while editing
    setEditingMacro({...macro});
    setExecutionResult(null);
  }, []);

  const handleSaveMacro = useCallback((macroData: Partial<Macro>) => {
    if (!macroData.name || macroData.name.trim() === '') {
      alert('Macro name cannot be empty.');
      return;
    }
    if (macroData.id) {
      setMacros(prev => prev.map(m => m.id === macroData.id ? { ...m, ...macroData } as Macro : m));
    } else {
      const newMacro: Macro = {
        id: generateId(),
        name: macroData.name || 'Untitled Macro',
        description: macroData.description || '',
        code: macroData.code || '',
        createdAt: new Date().toISOString(),
        executionCount: 0,
      };
      setMacros(prev => [newMacro, ...prev]);
      setSelectedMacro(newMacro);
    }
    setEditingMacro(null);
  }, [setMacros]);

  const handleDeleteMacro = useCallback((macroId: string) => {
    const macroToDelete = macros.find(m => m.id === macroId);
    if (macroToDelete) {
      setShowDeleteConfirmation(macroToDelete);
      setDeleteType('macro');
    }
  }, [macros]);

  const confirmDeleteMacro = useCallback(() => {
    if (showDeleteConfirmation && deleteType === 'macro') {
      const macroIdToDelete = showDeleteConfirmation.id;
      setMacros(prev => prev.filter(m => m.id !== macroIdToDelete));

      // Unassign this macro from any process fields
      setProcesses(prevProcesses => prevProcesses.map(proc => ({
        ...proc,
        fields: proc.fields.map(field =>
          field.assignedMacroId === macroIdToDelete
            ? { ...field, assignedMacroId: null }
            : field
        ),
        updatedAt: new Date().toISOString(),
      })));

      if (selectedMacro?.id === macroIdToDelete) {
        setSelectedMacro(null);
        setEditingMacro(null);
      }
      setShowDeleteConfirmation(null);
      setDeleteType(null);
    }
  }, [showDeleteConfirmation, deleteType, selectedMacro, setMacros, setProcesses]);

  const handleRunMacro = useCallback(async (macroId: string) => {
    const macroToRun = macros.find(m => m.id === macroId);
    if (!macroToRun) {
      setExecutionResult({ message: "Macro not found.", error: "Cannot run a macro that doesn't exist."});
      return;
    }

    setIsMacroActionInProgress(true);
    setExecutionResult(null);
    const startTime = performance.now();
    let resultMessage = '';
    let errorMsg: string | undefined;

    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        throw new Error("Clipboard API not available. Please copy the code manually.");
      }
      await navigator.clipboard.writeText(macroToRun.code);
      resultMessage = `Script code for "${macroToRun.name}" copied to clipboard.
Paste it into a .vbs file, Office VBA editor, or other VBS/VBA-aware application to run.`;

      setMacros(prev => prev.map(m => m.id === macroToRun.id ? {...m, lastRanAt: new Date().toISOString(), executionCount: (m.executionCount || 0) + 1} : m));
      // If running from a process field, the selectedMacro might not be the one run.
      // Update the specific macro in the list.
      if (selectedMacro && selectedMacro.id === macroToRun.id) {
          setSelectedMacro(prev => prev ? {...prev, lastRanAt: new Date().toISOString(), executionCount: (prev.executionCount || 0) + 1} : null);
      }


    } catch (e: any) {
      errorMsg = e.message || 'Failed to copy script code to clipboard. Please try copying manually.';
      resultMessage = `Action for "${macroToRun.name}" failed.`;
    }
    const endTime = performance.now();
    const durationMs = endTime - startTime;

    setExecutionResult({
      message: resultMessage,
      error: errorMsg,
      durationMs,
      logs: errorMsg ? [errorMsg] : undefined
    });
    setIsMacroActionInProgress(false);
  }, [macros, setMacros, selectedMacro]);

  const handleUploadMacros = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newUploadedMacros: Macro[] = [];
    let filesRead = 0, filesFailed = 0;

    for (const file of Array.from(files)) {
      if (!/\.(vbs|txt)$/i.test(file.name) && !file.type.startsWith('text/')) {
         console.warn(`Skipping file ${file.name}. Invalid type.`);
         filesFailed++;
         continue;
      }
      try {
        const code = await file.text();
        const name = file.name.replace(/\.(vbs|txt)$/i, '') || 'Uploaded Script';
        newUploadedMacros.push({
          id: generateId(), name, code, createdAt: new Date().toISOString(), executionCount: 0, description: file.name
        });
        filesRead++;
      } catch (err) { console.error("Failed to read file:", file.name, err); filesFailed++; }
    }

    if (newUploadedMacros.length > 0) setMacros(prev => [...newUploadedMacros, ...prev]);

    let alertMessage = `${filesRead} script(s) uploaded.`;
    if (filesFailed > 0) alertMessage += ` ${filesFailed} failed.`;
    alert(alertMessage);
    if(fileInputRef.current) fileInputRef.current.value = "";
  }, [setMacros]);

  const triggerFileUpload = useCallback(() => fileInputRef.current?.click(), []);

  // --- Process Handlers ---
  const handleSelectProcess = useCallback((process: Process) => {
    setSelectedProcess(process);
    setExecutionResult(null); // Clear execution results when selecting a new process
  }, []);

  const handleAddNewProcess = useCallback(() => {
    const newProcess: Process = {
      id: generateId(),
      name: 'New Process',
      description: '',
      jobCategory: undefined,
      priority: undefined,
      fields: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setProcesses(prev => [newProcess, ...prev]);
    setSelectedProcess(newProcess);
    setExecutionResult(null);
  }, [setProcesses]);

  const handleUpdateProcess = useCallback((processId: string, updates: Partial<Process>) => {
    // Clean up empty strings to undefined for optional fields
    const cleanUpdates = {
      ...updates,
      jobCategory: updates.jobCategory?.trim() || undefined,
      priority: updates.priority,
      updatedAt: new Date().toISOString()
    };

    setProcesses(prev => prev.map(p => p.id === processId ? {...p, ...cleanUpdates} : p));
    if(selectedProcess?.id === processId) {
        setSelectedProcess(prev => prev ? {...prev, ...cleanUpdates} : null);
    }
  }, [setProcesses, selectedProcess]);

  const handleDeleteProcess = useCallback((processId: string) => {
    const processToDelete = processes.find(p => p.id === processId);
    if (processToDelete) {
      setShowDeleteConfirmation(processToDelete);
      setDeleteType('process');
    }
  }, [processes]);

  const confirmDeleteProcess = useCallback(() => {
    if (showDeleteConfirmation && deleteType === 'process') {
      setProcesses(prev => prev.filter(p => p.id !== showDeleteConfirmation.id));
      if (selectedProcess?.id === showDeleteConfirmation.id) {
        setSelectedProcess(null);
      }
      setShowDeleteConfirmation(null);
      setDeleteType(null);
    }
  }, [showDeleteConfirmation, deleteType, selectedProcess, setProcesses]);

  const handleAddFieldToProcess = useCallback((processId: string, fieldName: string) => {
    const newField: ProcessField = { id: generateId(), name: fieldName, assignedMacroId: null };
    setProcesses(prev => prev.map(p => p.id === processId ? {...p, fields: [...p.fields, newField], updatedAt: new Date().toISOString()} : p));
     if(selectedProcess?.id === processId) {
        setSelectedProcess(prev => prev ? {...prev, fields: [...prev.fields, newField], updatedAt: new Date().toISOString() } : null);
    }
  }, [setProcesses, selectedProcess]);

  const handleUpdateFieldInProcess = useCallback((processId: string, fieldId: string, updates: Partial<ProcessField>) => {
    setProcesses(prevProcs => prevProcs.map(p => {
      if (p.id === processId) {
        return {
          ...p,
          fields: p.fields.map(f => f.id === fieldId ? {...f, ...updates} : f),
          updatedAt: new Date().toISOString(),
        };
      }
      return p;
    }));
     if(selectedProcess?.id === processId) {
        setSelectedProcess(prev => prev ? {
            ...prev,
            fields: prev.fields.map(f => f.id === fieldId ? {...f, ...updates} : f),
            updatedAt: new Date().toISOString()
        } : null);
    }
  }, [setProcesses, selectedProcess]);

  const handleDeleteFieldFromProcess = useCallback((processId: string, fieldId: string) => {
    setProcesses(prevProcs => prevProcs.map(p => {
      if (p.id === processId) {
        return {
          ...p,
          fields: p.fields.filter(f => f.id !== fieldId),
          updatedAt: new Date().toISOString(),
        };
      }
      return p;
    }));
     if(selectedProcess?.id === processId) {
        setSelectedProcess(prev => prev ? {
            ...prev,
            fields: prev.fields.filter(f => f.id !== fieldId),
            updatedAt: new Date().toISOString()
        } : null);
    }
  }, [setProcesses, selectedProcess]);


  // --- Filtered Data for Display ---
  const filteredMacros = macros.filter(macro =>
    macro.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (macro.description && macro.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
    macro.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProcesses = processes.filter(process =>
    process.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (process.description && process.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (process.jobCategory && process.jobCategory.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // --- Combined Delete Confirmation ---
  const confirmDelete = () => {
    if (deleteType === 'macro') confirmDeleteMacro();
    if (deleteType === 'process') confirmDeleteProcess();
  };

  const cancelDelete = () => {
    setShowDeleteConfirmation(null);
    setDeleteType(null);
  };


  if (isLoading) {
    return <div className="flex items-center justify-center h-screen bg-gray-900 text-white"><Icon name="code" className="w-12 h-12 animate-pulse" />Loading Data...</div>;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-800 text-gray-100">
      <header className="bg-gray-900 p-4 shadow-md flex justify-between items-center">
        <div className="flex items-center space-x-3">
          <Icon name="code" className="w-8 h-8 text-blue-400" />
          <h1 className="text-2xl font-semibold text-gray-100">Macro & Process Tool</h1>
        </div>
        <div className="flex items-center space-x-4">
            <button
                onClick={switchToMacrosView}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'macros' ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
            >
                <Icon name="code" className="w-5 h-5 mr-2 inline-block" />Macros
            </button>
            <button
                onClick={switchToProcessesView}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${currentView === 'processes' ? 'bg-purple-600 text-white' : 'bg-gray-700 hover:bg-gray-600 text-gray-300'}`}
            >
                <Icon name="layers" className="w-5 h-5 mr-2 inline-block" />Processes
            </button>
        </div>
        <input
          type="text"
          placeholder={`Search ${currentView}...`}
          className="px-3 py-2 bg-gray-700 text-gray-200 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none w-1/3"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </header>

      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          currentView={currentView}
          macros={filteredMacros}
          processes={filteredProcesses}
          selectedMacro={selectedMacro}
          selectedProcess={selectedProcess}
          onSelectMacro={handleSelectMacro}
          onAddNewMacro={handleAddNewMacro}
          onEditMacro={handleEditMacro} // only for macros view
          onDeleteMacro={handleDeleteMacro} // only for macros view
          onRunMacroByObject={currentView === 'macros' && selectedMacro ? () => handleRunMacro(selectedMacro.id) : undefined} // For play button on macro item
          onSelectProcess={handleSelectProcess}
          onAddNewProcess={handleAddNewProcess}
          onDeleteProcess={handleDeleteProcess} // only for processes view
          onUploadMacros={triggerFileUpload} // only for macros view
          isMacroActionInProgress={isMacroActionInProgress}
        />

        {currentView === 'macros' && (
            <MainContentPanel
            selectedMacro={selectedMacro}
            editingMacro={editingMacro}
            onSaveMacro={handleSaveMacro}
            onCancelEdit={() => setEditingMacro(null)}
            executionResult={executionResult}
            isMacroRunning={isMacroActionInProgress} // Renamed from isMacroActionInProgress for clarity in panel
            />
        )}
        {currentView === 'processes' && selectedProcess && (
            <ProcessDetailPanel
                process={selectedProcess}
                macros={macros} // Pass all macros for assignment
                onUpdateProcess={handleUpdateProcess}
                onAddField={handleAddFieldToProcess}
                onUpdateField={handleUpdateFieldInProcess}
                onDeleteField={handleDeleteFieldFromProcess}
                onRunMacro={handleRunMacro} // Pass the generic run macro by ID
                executionResult={executionResult}
                isMacroActionInProgress={isMacroActionInProgress}
            />
        )}
        {currentView === 'processes' && !selectedProcess && (
             <div className="flex-1 p-6 flex flex-col items-center justify-center text-gray-500 bg-gray-800">
                <Icon name="layers" className="w-16 h-16 mb-4 text-gray-600" />
                <h2 className="text-xl">No Process Selected</h2>
                <p>Select a process from the list or create a new one.</p>
            </div>
        )}

      </div>
      {showDeleteConfirmation && (
        <Modal
          isOpen={!!showDeleteConfirmation}
          onClose={cancelDelete}
          title={`Delete ${deleteType === 'macro' ? 'Macro' : 'Process'}: ${showDeleteConfirmation.name}?`}
        >
          <p className="text-gray-300">Are you sure you want to delete this {deleteType}? This action cannot be undone.</p>
          {deleteType === 'macro' && <p className="text-sm text-yellow-400 mt-2">This will also unassign the macro from any process fields.</p>}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              onClick={cancelDelete}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-md transition-colors"
            >
              Delete
            </button>
          </div>
        </Modal>
      )}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleUploadMacros}
        className="hidden"
        accept=".vbs,.txt,text/plain,application/vbs"
        multiple
      />
    </div>
  );
};

export default App;
