from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import random
import time

app = FastAPI(title="KPMG AI Chat API", version="1.0.0")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # React development server address
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Chat data models
class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str
    timestamp: float


@app.get("/")
async def root():
    """Welcome page"""
    return {"message": "Welcome to KPMG AI Chat Assistant", "version": "1.0.0"}

@app.get("/api/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy", "message": "AI chat service is running normally"}

@app.post("/api/chat", response_model=ChatResponse)
async def chat_with_ai(message: ChatMessage):
    """AI chat endpoint"""
    user_message = message.message.strip()
    
    if not user_message:
        raise HTTPException(status_code=400, detail="Message cannot be empty")


    # Simulate AI thinking time
    time.sleep(random.uniform(0.5, 1.5))



    if any(keyword in user_message.lower() for keyword in ['hello', 'hi']):
        ai_response = """
            <WorkFlow>
                {
                  "id": 2,
                  "p_id": [
                      1
                  ],
                  "type": "button",
                  "action": "skip",
                  "content": "Flight Information;Book Tickets;Complaints & Suggestions;",
                  "prompt": "How can I help you?",
                  "actived": false
                }
            </WorkFlow>
        """
        return ChatResponse(
            response=ai_response,
            timestamp=time.time()
        )
    elif 'query' in user_message.lower() and ('flight' in user_message.lower() or '航班信息' in user_message):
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
    elif 'flight information' in user_message.lower() or '航班信息' in user_message:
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
                  "prompt": "Which date would you like to query flight information for:",
                  "actived": true
                }
            </WorkFlow>
        """
        return ChatResponse(
            response=ai_response,
            timestamp=time.time()
        )

    simple_responses = [
        f"Received your message: '{user_message}'",
        f"Regarding '{user_message}', I'd like to know more details.",
        f"'{user_message}' is an interesting topic!",
        f"Thank you for mentioning '{user_message}', please continue."
    ]
    ai_response = random.choice(simple_responses)

    return ChatResponse(
        response=ai_response,
        timestamp=time.time()
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
