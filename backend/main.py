from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random
import time

app = FastAPI(title="KPMG AI Chat API", version="1.0.0")

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React开发服务器地址
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 聊天数据模型
class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    timestamp: float


@app.get("/")
async def root():
    """欢迎页面"""
    return {"message": "欢迎使用 KPMG AI 聊天助手", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    """健康检查接口"""
    return {"status": "healthy", "message": "AI聊天服务运行正常"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_ai(message: ChatMessage):
    """AI聊天接口"""
    user_message = message.message.strip()
    
    if not user_message:
        raise HTTPException(status_code=400, detail="消息不能为空")


    # 模拟AI思考时间
    time.sleep(random.uniform(0.5, 1.5))



    if any(keyword in user_message.lower() for keyword in ['你好', 'hi']):
        ai_response = """
            <WorkFlow>
                {
                  "id": 2,
                  "p_id": [
                      1
                  ],
                  "type": "button",
                  "action": "skip",
                  "content": "航班信息;我要订票;投诉建议;",
                  "prompt": "请问有什么能为您服务?",
                  "actived": false
                }
            </WorkFlow>
        """
        return ChatResponse(
            response=ai_response,
            timestamp=time.time()
        )
    elif '查询' in user_message and '航班信息' in user_message:
        import json as json_module
        flight_data = [
            {"Time": "06:30:00", "Name": "CA1801", "Takeoff location": "Beijing", "Destination": "Shanghai"},
            {"Time": "07:15:00", "Name": "MU5137", "Takeoff location": "Shanghai", "Destination": "Guangzhou"},
            {"Time": "08:45:00", "Name": "CZ3251", "Takeoff location": "Guangzhou", "Destination": "Shenzhen"},
            {"Time": "09:20:00", "Name": "HU7823", "Takeoff location": "Haikou", "Destination": "Beijing"},
            {"Time": "10:30:00", "Name": "3U8633", "Takeoff location": "Chengdu", "Destination": "Lhasa"},
            {"Time": "11:45:00", "Name": "9C8817", "Takeoff location": "Shanghai", "Destination": "Kunming"},
            {"Time": "13:15:00", "Name": "FM9166", "Takeoff location": "Shanghai", "Destination": "Seoul"},
            {"Time": "14:50:00", "Name": "MF8116", "Takeoff location": "Xiamen", "Destination": "Taipei"},
            {"Time": "16:25:00", "Name": "JD5759", "Takeoff location": "Beijing", "Destination": "Tokyo"},
            {"Time": "18:40:00", "Name": "KN5951", "Takeoff location": "Kunming", "Destination": "Bangkok"}
        ]
        
        ai_response = f"""<FunctionCall>
[{{"name":"openTableList","params":{json_module.dumps(flight_data)}}}]
</FunctionCall>"""
        
        return ChatResponse(
            response=ai_response,
            timestamp=time.time()
        )
    elif '航班信息' in user_message:
        ai_response = """
            <WorkFlow>
                {
                  "id": 3,
                  "p_id": [
                      2
                  ],
                  "type": "calendar",
                  "action": "skip",
                  "content": "",
                  "prompt": "请问需要查询哪天的航班信息:",
                  "actived": true
                }
            </WorkFlow>
        """
        return ChatResponse(
            response=ai_response,
            timestamp=time.time()
        )

    simple_responses = [
        f"收到您的消息：「{user_message}」",
        f"关于「{user_message}」，我想了解更多细节。",
        f"「{user_message}」是个有趣的话题！",
        f"感谢您提到「{user_message}」，请继续说下去。"
    ]
    ai_response = random.choice(simple_responses)

    return ChatResponse(
        response=ai_response,
        timestamp=time.time()
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
