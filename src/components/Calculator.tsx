import React, { useState, useEffect, useCallback } from 'react';
import { Delete } from 'lucide-react';

export function Calculator() {
  const [display, setDisplay] = useState('0');
  const [previousValue, setPreviousValue] = useState<number | null>(null);
  const [operator, setOperator] = useState<string | null>(null);
  const [waitingForNewValue, setWaitingForNewValue] = useState(false);

  const inputDigit = useCallback((digit: string) => {
    if (waitingForNewValue) {
      setDisplay(digit);
      setWaitingForNewValue(false);
    } else {
      setDisplay(display === '0' ? digit : display + digit);
    }
  }, [display, waitingForNewValue]);

  const inputDecimal = useCallback(() => {
    if (waitingForNewValue) {
      setDisplay('0.');
      setWaitingForNewValue(false);
      return;
    }
    if (!display.includes('.')) {
      setDisplay(display + '.');
    }
  }, [display, waitingForNewValue]);

  const clear = useCallback(() => {
    setDisplay('0');
    setPreviousValue(null);
    setOperator(null);
    setWaitingForNewValue(false);
  }, []);

  const handleDelete = useCallback(() => {
    if (waitingForNewValue) return;
    setDisplay(display.length > 1 ? display.slice(0, -1) : '0');
  }, [display, waitingForNewValue]);

  const toggleSign = useCallback(() => {
    if (waitingForNewValue) return;
    setDisplay(display.charAt(0) === '-' ? display.substring(1) : '-' + display);
  }, [display, waitingForNewValue]);

  const inputPercent = useCallback(() => {
    if (waitingForNewValue) return;
    const value = parseFloat(display);
    setDisplay(String(value / 100));
  }, [display, waitingForNewValue]);

  const performOperation = useCallback((nextOperator: string) => {
    const inputValue = parseFloat(display);

    if (previousValue == null) {
      setPreviousValue(inputValue);
    } else if (operator) {
      const currentValue = previousValue || 0;
      let newValue = currentValue;

      if (operator === '+') newValue = currentValue + inputValue;
      else if (operator === '-') newValue = currentValue - inputValue;
      else if (operator === '*') newValue = currentValue * inputValue;
      else if (operator === '/') newValue = currentValue / inputValue;

      setPreviousValue(newValue);
      // Format to avoid long decimals like 0.1 + 0.2 = 0.30000000000000004
      setDisplay(String(parseFloat(newValue.toFixed(8))));
    }

    setWaitingForNewValue(true);
    setOperator(nextOperator);
  }, [display, previousValue, operator]);

  const calculateResult = useCallback(() => {
    if (!operator || previousValue == null) return;

    const inputValue = parseFloat(display);
    let newValue = previousValue;

    if (operator === '+') newValue = previousValue + inputValue;
    else if (operator === '-') newValue = previousValue - inputValue;
    else if (operator === '*') newValue = previousValue * inputValue;
    else if (operator === '/') newValue = previousValue / inputValue;

    // Reset precision issues
    setDisplay(String(parseFloat(newValue.toFixed(8))));
    setPreviousValue(null);
    setOperator(null);
    setWaitingForNewValue(true); // So next digit resets display
  }, [display, previousValue, operator]);

  // Keyboard Support
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent default for keys that might scroll or trigger browser actions
      if (e.key === 'Backspace' || e.key === 'Enter' || e.key === ' ') {
        // e.preventDefault(); (only prevent where necessary, backspace might be needed in inputs elsewhere but safe here)
      }

      if (e.key >= '0' && e.key <= '9') {
        inputDigit(e.key);
      } else if (e.key === '.') {
        inputDecimal();
      } else if (e.key === 'Escape') {
        clear();
      } else if (e.key === 'Backspace') {
        handleDelete();
      } else if (e.key === '+' || e.key === '-' || e.key === '*') {
        performOperation(e.key);
      } else if (e.key === '/') {
        e.preventDefault(); // prevent quick search in some browsers
        performOperation('/');
      } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault(); // prevent form submit behavior if any
        calculateResult();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputDigit, inputDecimal, clear, handleDelete, performOperation, calculateResult]);

  // Styling utilities
  const bgColors = {
    screen: 'bg-[#1c1c1e]',
    btnDefault: 'bg-[#333336] hover:bg-[#444446] text-white',
    btnAction: 'bg-[#ff9f0a] hover:bg-[#ffb03a] text-white',
    btnActionActive: 'bg-white text-[#ff9f0a]',
    btnUtility: 'bg-[#a5a5a5] hover:bg-[#d4d4d2] text-black',
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="w-full max-w-sm p-5 pb-8 mx-auto bg-black rounded-[40px] border-4 border-[#2c2c2e] shadow-2xl overflow-hidden font-sans select-none">
        
        {/* Display */}
        <div className="flex flex-col justify-end w-full h-32 px-4 mb-4 text-right">
          <div className="font-mono text-gray-400 h-6 text-sm flex justify-end items-center gap-2 mb-1 tracking-wider">
             {previousValue !== null ? `${previousValue} ${operator}` : ''}
          </div>
          <div 
            className="text-white text-6xl font-light tracking-tight truncate pb-2"
            style={{ 
              fontFamily: 'Inter, sans-serif',
              fontSize: display.length > 8 ? '2.5rem' : '4rem',
              transition: 'font-size 0.2s ease-in-out'
            }}
          >
            {display}
          </div>
        </div>

        {/* Buttons Grid */}
        <div className="grid grid-cols-4 gap-3">
          {/* Row 1 */}
          <button onClick={clear} className={`h-16 md:h-20 rounded-full text-2xl font-medium transition-colors ${bgColors.btnUtility}`}>
            {display === '0' && previousValue === null ? 'AC' : 'C'}
          </button>
          <button onClick={toggleSign} className={`h-16 md:h-20 rounded-full text-2xl font-medium transition-colors ${bgColors.btnUtility}`}>
            +/-
          </button>
          <button onClick={inputPercent} className={`h-16 md:h-20 rounded-full text-2xl font-medium transition-colors ${bgColors.btnUtility}`}>
            %
          </button>
          <button 
            onClick={() => performOperation('/')} 
            className={`h-16 md:h-20 rounded-full text-3xl font-medium transition-colors flex items-center justify-center ${operator === '/' && waitingForNewValue ? bgColors.btnActionActive : bgColors.btnAction}`}
          >
            ÷
          </button>

          {/* Row 2 */}
          <button onClick={() => inputDigit('7')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>7</button>
          <button onClick={() => inputDigit('8')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>8</button>
          <button onClick={() => inputDigit('9')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>9</button>
          <button 
            onClick={() => performOperation('*')} 
            className={`h-16 md:h-20 rounded-full text-3xl font-medium transition-colors flex items-center justify-center pb-2 ${operator === '*' && waitingForNewValue ? bgColors.btnActionActive : bgColors.btnAction}`}
          >
            ×
          </button>

          {/* Row 3 */}
          <button onClick={() => inputDigit('4')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>4</button>
          <button onClick={() => inputDigit('5')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>5</button>
          <button onClick={() => inputDigit('6')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>6</button>
          <button 
            onClick={() => performOperation('-')} 
            className={`h-16 md:h-20 rounded-full text-4xl font-medium transition-colors flex items-center justify-center pb-1 ${operator === '-' && waitingForNewValue ? bgColors.btnActionActive : bgColors.btnAction}`}
          >
            -
          </button>

          {/* Row 4 */}
          <button onClick={() => inputDigit('1')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>1</button>
          <button onClick={() => inputDigit('2')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>2</button>
          <button onClick={() => inputDigit('3')} className={`h-16 md:h-20 rounded-full text-3xl font-normal transition-colors ${bgColors.btnDefault}`}>3</button>
          <button 
            onClick={() => performOperation('+')} 
            className={`h-16 md:h-20 rounded-full text-3xl font-medium transition-colors flex items-center justify-center pb-1 ${operator === '+' && waitingForNewValue ? bgColors.btnActionActive : bgColors.btnAction}`}
          >
            +
          </button>

          {/* Row 5 */}
          <button onClick={() => inputDigit('0')} className={`h-16 md:h-20 rounded-full col-span-2 text-3xl font-normal transition-colors flex items-center pl-8 ${bgColors.btnDefault}`}>
            0
          </button>
          <button onClick={inputDecimal} className={`h-16 md:h-20 rounded-full text-4xl font-normal transition-colors pb-3 ${bgColors.btnDefault}`}>.</button>
          <button onClick={calculateResult} className={`h-16 md:h-20 rounded-full text-3xl font-medium transition-colors pb-1 ${bgColors.btnAction}`}>
            =
          </button>
        </div>
      </div>
    </div>
  );
}
