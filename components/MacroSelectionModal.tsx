import React from 'react';
import { Macro } from '../types';
import { Modal } from './Modal';
import { Icon } from './Icon';

interface MacroSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  macros: Macro[];
  onSelectMacro: (macroId: string) => void;
  title?: string;
}

export const MacroSelectionModal: React.FC<MacroSelectionModalProps> = ({
  isOpen,
  onClose,
  macros,
  onSelectMacro,
  title = "Select Macro to Assign"
}) => {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      {macros.length === 0 ? (
        <p className="text-gray-400">No macros available. Please create a macro first.</p>
      ) : (
        <ul className="max-h-96 overflow-y-auto space-y-2">
          {macros.map(macro => (
            <li key={macro.id}>
              <button
                onClick={() => {
                  onSelectMacro(macro.id);
                  onClose();
                }}
                className="w-full text-left px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <div className="flex items-center justify-between">
                    <span>{macro.name}</span>
                    <Icon name="link" className="w-4 h-4 text-gray-400"/>
                </div>
                {macro.description && <p className="text-xs text-gray-400 mt-1">{macro.description}</p>}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex justify-end">
        <button
          onClick={onClose}
          className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white rounded-md transition-colors"
        >
          Cancel
        </button>
      </div>
    </Modal>
  );
};
