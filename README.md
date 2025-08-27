# KPMG Demo - AI聊天助手

这是一个前后端分离的AI聊天助手项目，包含：
- 前端：React AI聊天界面
- 后端：FastAPI 服务

## 功能特性
- 🤖 AI聊天对话界面
- 📋 智能表单生成和展示
- 💬 实时消息交互
- 📱 响应式设计

## 项目结构
```
kpmg-demo/
├── frontend/          # React 前端项目
│   ├── src/
│   │   ├── App.js    # AI聊天主界面
│   │   └── App.css   # 界面样式
│   └── package.json
├── backend/           # FastAPI 后端项目
│   ├── .venv/        # Python虚拟环境
│   ├── main.py       # API服务
│   └── requirements.txt
└── README.md
```

## 快速开始

### 后端启动
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### 前端启动
```bash
cd frontend
npm install
npm start
```

## 界面说明
- **左侧聊天窗口**: 与AI助手进行对话交互
- **右侧展示面板**: 显示AI生成的培训课程报名表
- **消息发送**: 支持实时消息发送和AI回复

## API 接口
- GET `/` - 欢迎页面
- GET `/api/users` - 获取用户列表
- POST `/api/users` - 创建新用户
- GET `/api/health` - 健康检查
