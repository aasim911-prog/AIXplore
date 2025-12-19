import os
import json
import logging
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import google.generativeai as genai

# Load environment variables
load_dotenv()

# Configure Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Configure Gemini
API_KEY = os.getenv("GEMINI_API_KEY")
if not API_KEY:
    logger.warning("GEMINI_API_KEY not found in .env file.")

genai.configure(api_key=API_KEY)
# Using 'gemini-flash-latest' as it is verified working with this key
model = genai.GenerativeModel('gemini-flash-latest')

app = FastAPI()

# CORS config allowing frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Tools Data
TOOLS_DB = []
try:
    # Use simple filename as CWD is backend/ when running uvicorn
    # If running from root, it might fail, but consistent with uvicorn call
    filename = "tools_data.json"
    if not os.path.exists(filename):
         # Try backend/ prefix if needed
         if os.path.exists(f"backend/{filename}"):
             filename = f"backend/{filename}"
    
    with open(filename, "r") as f:
        TOOLS_DB = json.load(f)
    logger.info(f"Loaded {len(TOOLS_DB)} tools from database.")
except Exception as e:
    logger.error(f"Failed to load tools_data.json: {e}")

# Pydantic Models
class UserRequest(BaseModel):
    message: str

class Tool(BaseModel):
    name: str
    category: str
    pricing: str
    description: str
    website: str
    best_for: str

class ChatResponse(BaseModel):
    response: str
    recommended_tools: List[Tool]

@app.get("/")
def read_root():
    return {"message": "AIXplore Backend is running!"}

@app.post("/api/chat")
async def chat_endpoint(request: UserRequest):
    user_query = request.message
    
    tools_context = json.dumps(TOOLS_DB)
    
    prompt = f"""
    You are an intelligent AI assistant named AIXplore. Your goal is to recommend the top 3 AI tools based on the user's request.
    
    Here is the database of available tools:
    {tools_context}
    
    User Query: "{user_query}"
    
    Instructions:
    1. **Analyze the User Query:**
       - If the user says "hi", "hello", or purely conversational greetings: Reply warmly and professionally like ChatGPT. Ask how you can assist them with finding AI tools. DO NOT provide a list of tools yet.
       - If the user asks for tools/recommendations: Proceed to step 2-6.
    
    2. **Determine Quantity:** Check if the user asked for a specific number of tools (e.g. "one tool", "just 1", "top 5"). If yes, provide that exact number. If not specified, default to the top 3.
    3. Select the relevant tools from the provided database.
    4. Formulate a helpful response explaining why you picked these tools.
    4. **For Tool Requests:** Start your response DIRECTLY with the recommendations. Avoid "Based on your request...". Just dive straight into the value.
    5. **Formatting:**
       - If providing **ONE** tool: Present it as the clear "Best Choice". Focus deeply on why it's the winner.
       - If providing **MULTIPLE** tools: Use a Markdown table or clear list format to compare them.
       - Highlight tool names in bold. Include pricing and "Best For".
    6. At the end, list the tools in a summary.
    """
    
    try:
        response = model.generate_content(prompt)
        ai_reply = response.text
        return {"response": ai_reply, "recommended_tools": []}
        
    except Exception as e:
        logger.error(f"Gemini API Error: {e}")
        
        # FALLBACK: Simple keyword search if AI fails
        logger.info("Switching to fallback keyword search...")
        query_words = user_query.lower().split()
        relevant_tools = []
        
        for tool in TOOLS_DB:
            # Check for matches in name, category, or description
            score = 0
            text_to_search = (tool['name'] + " " + tool['category'] + " " + tool['description']).lower()
            for word in query_words:
                if word in text_to_search:
                    score += 1
            
            if score > 0:
                relevant_tools.append((score, tool))
        
        # Sort by relevance (score)
        relevant_tools.sort(key=lambda x: x[0], reverse=True)
        top_tools = [t[1] for t in relevant_tools[:3]]
        
        if not top_tools:
            # Emergency Fallback: If no keywords specific match, show popular tools
            # Default to: ChatGPT, Perplexity, Midjourney
            fallback_response = "I couldn't find a specific match in my offline database for that query, but here are the **Most Popular AI Tools** that usually cover almost any task:\n\n"
            
            popular_names = ["ChatGPT (GPT-4o)", "Perplexity AI", "Midjourney"]
            top_tools = [t for t in TOOLS_DB if t['name'] in popular_names]
            
        else:
            # Respect "just one" request in fallback
            if any(w in user_query.lower() for w in ["one", "1", "single", "best tool"]):
                 top_tools = top_tools[:1]
                 fallback_response = "I'm currently operating in **Offline Mode** (API Quota Exceeded). However, here is the **top recommendation** from my local database:\n\n"
            else:
                 fallback_response = "I'm currently operating in **Offline Mode** (API Quota Exceeded), but I found these tools in my local database:\n\n"

        for t in top_tools:
            fallback_response += f"### **{t['name']}** ({t['pricing']})\n"
            fallback_response += f"*{t['description']}*\n"
            fallback_response += f"**Best For:** {t['best_for']}\n\n"
        
        return {"response": fallback_response, "recommended_tools": top_tools}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
