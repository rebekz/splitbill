"""OCR Worker for receipt processing using Vertex AI Gemini Flash."""
from fastapi import FastAPI
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Split Billing OCR Worker", version="1.0.0")


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "service": "ocr-worker",
        "version": "1.0.0",
    }


@app.post("/process")
async def process_receipt(receipt_url: str, session_id: str):
    """
    Process receipt image from GCS.
    
    Args:
        receipt_url: GCS URL of the receipt image
        session_id: Session ID to update with results
    
    Returns:
        Processing status
    """
    # TODO: Implement Gemini Flash OCR processing
    return {
        "status": "processing",
        "sessionId": session_id,
        "message": "Receipt queued for processing",
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
