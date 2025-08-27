import React, { useState } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: 'Hello, I am your AI assistant. How can I help you?'
    },
    {
      id: 2,
      type: 'ai',
      content: `<WorkFlow>
{
  "id": 1,
  "p_id": [0],
  "type": "button",
  "action": "skip",
  "content": "Hello",
  "prompt": "Please click to start conversation",
  "actived": false
}
</WorkFlow>`
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');

  // Quick message list
  const quickMessages = [
    'Just browsing'
  ];

  // Send message (generic function)
  const sendMessageToAI = async (message) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message
    };

    setMessages(prev => [...prev, userMessage]);

    // Call backend AI chat API
    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: message
        }),
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: data.response
        };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        // Error handling
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: 'Sorry, I cannot reply to your message right now. Please try again later.'
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('Chat API call failed:', error);
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: 'Network connection problem. Please check your network and try again.'
      };
      setMessages(prev => [...prev, aiMessage]);
    }
  };

  // Form submission handling
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputEnabled) return;
    await sendMessageToAI(inputMessage);
    setInputMessage('');
  };

  // Quick button click handling
  const handleQuickMessage = async (message) => {
    await sendMessageToAI(message);
  };

  // Parse WorkFlow content
  const parseWorkFlow = (content) => {
    const workflowMatch = content.match(/<WorkFlow>(.*?)<\/WorkFlow>/s);
    if (workflowMatch) {
      try {
        return JSON.parse(workflowMatch[1].trim());
      } catch (e) {
        console.error('WorkFlow JSON parsing error:', e);
        return null;
      }
    }
    return null;
  };

  // Parse FunctionCall content
  const parseFunctionCall = (content) => {
    console.log('Parsing FunctionCall content:', content);
    const functionMatch = content.match(/<FunctionCall>(.*?)<\/FunctionCall>/s);
    if (functionMatch) {
      console.log('Matched FunctionCall:', functionMatch[1].trim());
      try {
        const result = JSON.parse(functionMatch[1].trim());
        console.log('Parsing successful:', result);
        return result;
      } catch (e) {
        console.error('FunctionCall JSON parsing error:', e);
        return null;
      }
    }
    console.log('No FunctionCall matched');
    return null;
  };

  // openTableList method - render table on the right side
  const openTableList = (jsonData) => {
    console.log('openTableList called, data:', jsonData);
    
    // Ensure data is in array format
    let data = jsonData;
    if (typeof jsonData === 'string') {
      try {
        data = JSON.parse(jsonData);
      } catch (e) {
        console.error('JSON parsing failed:', e);
        return;
      }
    }
    
    if (!Array.isArray(data) || data.length === 0) {
      console.error('Data format error or empty:', data);
      return;
    }
    
    console.log('Processed data:', data);
    
    // Get all column names
    const columns = Object.keys(data[0]);
    console.log('Table column names:', columns);
    
    // Update the content of the right display panel
    const tableElement = (
      <div className="table-container">
        <h3>Flight Information</h3>
        <table className="data-table">
          <thead>
            <tr>
              {columns.map(column => (
                <th key={column}>{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, index) => (
              <tr key={index}>
                {columns.map(column => (
                  <td key={column}>{row[column]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
    
    console.log('Setting right panel content, columns:', columns.length, 'rows:', data.length);
    setRightPanelContent(tableElement);
  };

  // Right panel content state
  const [rightPanelContent, setRightPanelContent] = useState(null);
  
  // Input box enabled state
  const [inputEnabled, setInputEnabled] = useState(false);
  
  // Set of processed message IDs to avoid duplicate processing
  const [processedMessages, setProcessedMessages] = useState(new Set());

  return (
    <div className="App">
      <div className="app-header">
        <h1>AI Assistant</h1>
      </div>
      
      <div className="main-container">
        {/* Left chat window */}
        <div className="chat-panel">
          <div className="chat-messages">
            {messages.map((message) => {
              // Check if it contains WorkFlow or FunctionCall
              const workflow = parseWorkFlow(message.content);
              const functionCall = parseFunctionCall(message.content);
              
              return (
                <div key={message.id} className={`message ${message.type}`}>
                  <div className="message-avatar">
                    {message.type === 'ai' ? '🤖' : '👤'}
                  </div>
                  <div className="message-bubble">
                    {workflow ? (
                      <div className="workflow-container">
                        <div className="workflow-prompt">{workflow.prompt}</div>
                        {workflow.type === 'button' && (
                          <div className="workflow-buttons">
                            {workflow.content.split(';').filter(btn => btn.trim()).map((buttonText, index) => (
                              <button
                                key={index}
                                className="workflow-btn"
                                onClick={() => {
                                  handleQuickMessage(buttonText.trim());
                                  // Only unlock chat box after user operation when workflow.actived is true
                                  if (workflow.actived === true) {
                                    setTimeout(() => setInputEnabled(true), 500);
                                  }
                                }}
                              >
                                {buttonText.trim()}
                              </button>
                            ))}
                          </div>
                        )}
                        {workflow.type === 'calendar' && (
                          <div className="workflow-calendar">
                            <input
                              type="date"
                              className="calendar-input"
                              onChange={(e) => {
                                if (e.target.value) {
                                  handleQuickMessage(`Query flight information for ${e.target.value}`);
                                  // Only unlock chat box after user operation when workflow.actived is true
                                  if (workflow.actived === true) {
                                    setTimeout(() => setInputEnabled(true), 500);
                                  }
                                }
                              }}
                            />
                          </div>
                        )}
                        {/* Check actived status and update input box status */}
                        {(() => {
                          const messageId = `${message.timestamp}-workflow`;
                          if (workflow.actived !== undefined && !processedMessages.has(messageId)) {
                            setProcessedMessages(prev => new Set([...prev, messageId]));
                            setTimeout(() => setInputEnabled(workflow.actived), 100);
                          }
                          return null;
                        })()}
                      </div>
                    ) : functionCall ? (
                      <div className="function-call-container">
                        <div className="function-info">Please check the results in the display area</div>
                        {/* Execute FunctionCall */}
                        {(() => {
                          const messageId = `${message.timestamp}-function`;
                          if (!processedMessages.has(messageId)) {
                            setProcessedMessages(prev => new Set([...prev, messageId]));
                            
                            functionCall.forEach(func => {
                              if (func.name === 'openTableList') {
                                console.log('FunctionCall details:', func);
                                console.log('params type:', typeof func.params);
                                console.log('params content:', func.params);
                                
                                // Use params directly as table data
                                let tableData = func.params;
                                
                                // If params is a string, try to parse it
                                if (typeof func.params === 'string') {
                                  try {
                                    // Try direct parsing first
                                    tableData = JSON.parse(func.params);
                                  } catch (e) {
                                    console.error('Direct params parsing failed:', e);
                                    // If direct parsing fails, try to handle Python dictionary format
                                    try {
                                      // Convert Python dictionary format to JSON format
                                      let jsonStr = func.params
                                        .replace(/'/g, '"')  // Convert single quotes to double quotes
                                        .replace(/True/g, 'true')
                                        .replace(/False/g, 'false')
                                        .replace(/None/g, 'null');
                                      tableData = JSON.parse(jsonStr);
                                      console.log('Python format conversion successful:', tableData);
                                    } catch (e2) {
                                      console.error('Python format conversion also failed:', e2);
                                      tableData = null;
                                    }
                                  }
                                }
                                
                                console.log('Final table data:', tableData);
                                
                                if (tableData && Array.isArray(tableData) && tableData.length > 0) {
                                  setTimeout(() => {
                                    openTableList(tableData);
                                    // Unlock chat box after FunctionCall execution is complete
                                    setInputEnabled(true);
                                  }, 100);
                                } else {
                                  console.log('params data invalid, using default data');
                                  const defaultData = [
                                    {
                                      "Time": "7:00:00",
                                      "Name": "T1323",
                                      "Takeoff location": "New York",
                                      "Destination": "Washington"
                                    }
                                  ];
                                  setTimeout(() => {
                                    openTableList(defaultData);
                                    // Also unlock chat box after using default data
                                    setInputEnabled(true);
                                  }, 100);
                                }
                              }
                            });
                          }
                          return null;
                        })()}
                      </div>
                    ) : (
                      message.content
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick buttons area */}
          <div className="quick-buttons">
            {quickMessages.map((message, index) => (
              <button
                key={index}
                className="quick-btn"
                onClick={() => handleQuickMessage(message)}
                disabled={!inputEnabled}
              >
                {message}
              </button>
            ))}
          </div>

          <form className="chat-input" onSubmit={sendMessage}>
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={inputEnabled ? "Enter message..." : "Please complete the above operation first..."}
              disabled={!inputEnabled}
            />
            <button type="submit" disabled={!inputEnabled}>Send</button>
          </form>
        </div>

        {/* Right display panel */}
        <div className="display-panel">
          <div className="panel-content">
            {rightPanelContent || (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <h3>Waiting for Data Display</h3>
                <p>When the AI assistant calls functions, related data will be displayed here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
