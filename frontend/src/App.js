import React, { useState } from 'react';
import './App.css';

function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      type: 'ai',
      content: '你好，我是您的AI助手，有什么可以帮您的吗？'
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
  "content": "你好",
  "prompt": "请点击开始对话",
  "actived": false
}
</WorkFlow>`
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');

  // 快捷消息列表
  const quickMessages = [
    '随便看看'
  ];

  // 发送消息（通用函数）
  const sendMessageToAI = async (message) => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now(),
      type: 'user',
      content: message
    };

    setMessages(prev => [...prev, userMessage]);

    // 调用后端AI聊天API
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
        // 错误处理
        const aiMessage = {
          id: Date.now() + 1,
          type: 'ai',
          content: '抱歉，我现在无法回复您的消息，请稍后再试。'
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      console.error('聊天API调用失败:', error);
      const aiMessage = {
        id: Date.now() + 1,
        type: 'ai',
        content: '网络连接出现问题，请检查网络后重试。'
      };
      setMessages(prev => [...prev, aiMessage]);
    }
  };

  // 表单提交处理
  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputEnabled) return;
    await sendMessageToAI(inputMessage);
    setInputMessage('');
  };

  // 快捷按钮点击处理
  const handleQuickMessage = async (message) => {
    await sendMessageToAI(message);
  };

  // 解析WorkFlow内容
  const parseWorkFlow = (content) => {
    const workflowMatch = content.match(/<WorkFlow>(.*?)<\/WorkFlow>/s);
    if (workflowMatch) {
      try {
        return JSON.parse(workflowMatch[1].trim());
      } catch (e) {
        console.error('WorkFlow JSON解析错误:', e);
        return null;
      }
    }
    return null;
  };

  // 解析FunctionCall内容
  const parseFunctionCall = (content) => {
    console.log('解析FunctionCall内容:', content);
    const functionMatch = content.match(/<FunctionCall>(.*?)<\/FunctionCall>/s);
    if (functionMatch) {
      console.log('匹配到FunctionCall:', functionMatch[1].trim());
      try {
        const result = JSON.parse(functionMatch[1].trim());
        console.log('解析成功:', result);
        return result;
      } catch (e) {
        console.error('FunctionCall JSON解析错误:', e);
        return null;
      }
    }
    console.log('未匹配到FunctionCall');
    return null;
  };

  // openTableList方法 - 在右侧渲染表格
  const openTableList = (jsonData) => {
    console.log('openTableList被调用，数据:', jsonData);
    
    // 确保数据是数组格式
    let data = jsonData;
    if (typeof jsonData === 'string') {
      try {
        data = JSON.parse(jsonData);
      } catch (e) {
        console.error('JSON解析失败:', e);
        return;
      }
    }
    
    if (!Array.isArray(data) || data.length === 0) {
      console.error('数据格式错误或为空:', data);
      return;
    }
    
    console.log('处理后的数据:', data);
    
    // 获取所有列名
    const columns = Object.keys(data[0]);
    console.log('表格列名:', columns);
    
    // 更新右侧展示面板的内容
    const tableElement = (
      <div className="table-container">
        <h3>航班信息</h3>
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
    
    console.log('设置右侧面板内容，列数:', columns.length, '行数:', data.length);
    setRightPanelContent(tableElement);
  };

  // 右侧面板内容状态
  const [rightPanelContent, setRightPanelContent] = useState(null);
  
  // 输入框启用状态
  const [inputEnabled, setInputEnabled] = useState(false);
  
  // 已处理的消息ID集合，避免重复处理
  const [processedMessages, setProcessedMessages] = useState(new Set());

  return (
    <div className="App">
      <div className="app-header">
        <h1>AI 助手</h1>
      </div>
      
      <div className="main-container">
        {/* 左侧聊天窗口 */}
        <div className="chat-panel">
          <div className="chat-messages">
            {messages.map((message) => {
              // 检查是否包含WorkFlow或FunctionCall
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
                                  // 只有当workflow.actived为true时，用户操作后才解锁聊天框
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
                                  handleQuickMessage(`查询${e.target.value}的航班信息`);
                                  // 只有当workflow.actived为true时，用户操作后才解锁聊天框
                                  if (workflow.actived === true) {
                                    setTimeout(() => setInputEnabled(true), 500);
                                  }
                                }
                              }}
                            />
                          </div>
                        )}
                        {/* 检查actived状态并更新输入框状态 */}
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
                        <div className="function-info">请在展示区查看结果</div>
                        {/* 执行FunctionCall */}
                        {(() => {
                          const messageId = `${message.timestamp}-function`;
                          if (!processedMessages.has(messageId)) {
                            setProcessedMessages(prev => new Set([...prev, messageId]));
                            
                            functionCall.forEach(func => {
                              if (func.name === 'openTableList') {
                                console.log('FunctionCall详细信息:', func);
                                console.log('params类型:', typeof func.params);
                                console.log('params内容:', func.params);
                                
                                // 直接使用params作为表格数据
                                let tableData = func.params;
                                
                                // 如果params是字符串，尝试解析
                                if (typeof func.params === 'string') {
                                  try {
                                    // 先尝试直接解析
                                    tableData = JSON.parse(func.params);
                                  } catch (e) {
                                    console.error('直接解析params失败:', e);
                                    // 如果直接解析失败，尝试处理Python字典格式
                                    try {
                                      // 将Python字典格式转换为JSON格式
                                      let jsonStr = func.params
                                        .replace(/'/g, '"')  // 单引号转双引号
                                        .replace(/True/g, 'true')
                                        .replace(/False/g, 'false')
                                        .replace(/None/g, 'null');
                                      tableData = JSON.parse(jsonStr);
                                      console.log('Python格式转换成功:', tableData);
                                    } catch (e2) {
                                      console.error('Python格式转换也失败:', e2);
                                      tableData = null;
                                    }
                                  }
                                }
                                
                                console.log('最终表格数据:', tableData);
                                
                                if (tableData && Array.isArray(tableData) && tableData.length > 0) {
                                  setTimeout(() => {
                                    openTableList(tableData);
                                    // FunctionCall执行完成后解锁聊天框
                                    setInputEnabled(true);
                                  }, 100);
                                } else {
                                  console.log('params数据无效，使用默认数据');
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
                                    // 使用默认数据后也要解锁聊天框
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

          {/* 快捷按钮区域 */}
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
              placeholder={inputEnabled ? "输入消息..." : "请先完成上述操作..."}
              disabled={!inputEnabled}
            />
            <button type="submit" disabled={!inputEnabled}>发送</button>
          </form>
        </div>

        {/* 右侧展示面板 */}
        <div className="display-panel">
          <div className="panel-content">
            {rightPanelContent || (
              <div className="empty-state">
                <div className="empty-icon">📊</div>
                <h3>等待数据展示</h3>
                <p>当AI助手调用功能时，相关数据将在此处显示</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
