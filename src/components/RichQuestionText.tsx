import React from 'react';
import { WordIcon } from './WordIcon';

interface RichQuestionTextProps {
  text: string;
  className?: string;
}

export const RichQuestionText: React.FC<RichQuestionTextProps> = ({ text, className = '' }) => {
  const parts = text.split(/(\[icon:[a-z0-9-]+\])/g);
  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const m = part.match(/^\[icon:([a-z0-9-]+)\]$/);
        if (m) {
          return <WordIcon key={idx} iconKey={m[1]} />;
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
