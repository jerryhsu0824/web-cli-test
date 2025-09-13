
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import subprocess
import os

app = FastAPI()

# 設定 CORS
origins = [
    "http://localhost:3000",  # 預設的 React 開發伺服器地址
    "localhost:3000"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CommandRequest(BaseModel):
    command: str

@app.get("/")
def read_root():
    return {"message": "Web CLI Backend is running"}

@app.post("/api/command")
def execute_command(request: CommandRequest):
    try:
        # 安全性注意：在生產環境中，直接執行來自客戶端的指令是極其危險的。
        # 這裡僅為受控的測試環境。
        # 我們將指令限制在目前的工作目錄下執行。
        result = subprocess.run(
            request.command,
            shell=True,
            capture_output=True,
            text=True,
            cwd=os.getcwd(), # 在當前工作目錄執行
            timeout=30 # 設定 30 秒超時
        )
        
        output = result.stdout
        error = result.stderr

        if result.returncode != 0:
            return {
                "output": output,
                "error": error or f"Command failed with exit code {result.returncode}",
                "return_code": result.returncode
            }
        
        return {
            "output": output,
            "error": error,
            "return_code": result.returncode
        }
    except subprocess.TimeoutExpired:
        return {
            "output": "",
            "error": "Command timed out after 30 seconds.",
            "return_code": -1
        }
    except Exception as e:
        return {
            "output": "",
            "error": str(e),
            "return_code": -1
        }
