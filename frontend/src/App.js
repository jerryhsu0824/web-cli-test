import React, { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  const [command, setCommand] = useState('');
  const [output, setOutput] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const outputEndRef = useRef(null);

  const scrollToBottom = () => {
    outputEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    scrollToBottom();
  }, [output]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!command.trim()) return;

    setIsLoading(true);
    const commandToSend = command;
    setCommand('');
    setOutput(prev => [...prev, { type: 'command', text: `> ${commandToSend}` }]);

    try {
      const response = await fetch('http://127.0.0.1:8000/api/command', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ command: commandToSend }),
      });

      const data = await response.json();
      
      let resultText = '';
      if (data.output) {
        resultText += data.output;
      }
      if (data.error) {
        resultText += `\nError: ${data.error}`;
      }

      setOutput(prev => [...prev, { type: 'response', text: resultText.trim() }]);

    } catch (error) {
      setOutput(prev => [...prev, { type: 'response', text: `Failed to connect to backend: ${error.message}` }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h2>Web CLI Interface</h2>
      </header>
      <div className="terminal">
        <div className="output-area">
          {output.map((line, index) => (
            <pre key={index} className={`line ${line.type}`}>{line.text}</pre>
          ))}
          {isLoading && <div className="line response">Executing...</div>}
          <div ref={outputEndRef} />
        </div>
        <form onSubmit={handleSubmit} className="input-area">
          <span className="prompt">$</span>
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            className="command-input"
            placeholder="Enter command..."
            disabled={isLoading}
            autoFocus
          />
          <button type="submit" className="execute-btn" disabled={isLoading}>
            Execute
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;