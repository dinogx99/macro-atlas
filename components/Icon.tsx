import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  name: 'play' | 'edit' | 'delete' | 'add' | 'save' | 'code' | 'list' | 'terminal' | 'upload' | 'layers' | 'plusCircle' | 'link' | 'unlink' | 'info';
  // className should include size (e.g., "w-5 h-5") and color (e.g., "text-blue-500")
}

export const Icon: React.FC<IconProps> = ({ name, className, ...props }) => {
  const glyphs = {
    play: '▶', edit: '✎', delete: '×', add: '+', save: '✓', code: '<>',
    list: '☰', terminal: '>_', upload: '↑', layers: '▤', plusCircle: '⊕',
    link: '↗', unlink: '−', info: 'ⓘ'
  };
  return <span aria-hidden="true" className={className}>{glyphs[name]}</span>;
};
