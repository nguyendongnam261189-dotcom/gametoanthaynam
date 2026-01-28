import React, { useEffect, useRef, memo } from 'react';

/**
 * MathText - Component render LaTeX với MathJax
 */

declare global {
  interface Window {
    MathJax?: {
      typesetPromise?: (elements?: HTMLElement[]) => Promise<void>;
      typesetClear?: (elements?: HTMLElement[]) => void;
    };
  }
}

interface MathTextProps {
  text: string;
  className?: string;
}

const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const contentHash = useRef('');

  useEffect(() => {
    if (!ref.current) return;
    
    const newHash = text || '';
    if (contentHash.current === newHash) {
      return;
    }
    
    // Set HTML content
    ref.current.innerHTML = newHash;
    contentHash.current = newHash;
    
    // Typeset MathJax
    const timer = setTimeout(() => {
      if (ref.current && window.MathJax?.typesetPromise) {
        window.MathJax.typesetClear?.([ref.current]);
        
        window.MathJax.typesetPromise([ref.current])
          .catch(err => console.error('MathText typeset error:', err));
      }
    }, 10);

    return () => clearTimeout(timer);
  }, [text]);

  return <span ref={ref} className={`math-content ${className}`} />;
};

export default memo(MathText);
