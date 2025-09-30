"""NLP Worker for conversational adjustments using OpenAI."""
from fastapi import FastAPI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Split Billing NLP Worker", version="1.0.0")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "service": "nlp-worker",
        "version": "1.0.0",
    }


@app.post("/adjust")
async def process_adjustment(command: str, session_id: str):
    """
    Process natural language adjustment command.
    
    Args:
        command: Natural language command (e.g., "Remove Sarah from wine")
        session_id: Session ID to apply adjustment to
    
    Returns:
        Adjustment result
    """
    # TODO: Implement OpenAI NLP processing
    return {
        "status": "processed",
        "sessionId": session_id,
        "adjustment": {
            "type": "exclude",
            "confidence": 0.95,
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
