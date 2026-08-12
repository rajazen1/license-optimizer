"""Auth router — simple demo/admin login."""
from __future__ import annotations
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import json

router = APIRouter()

DEMO_USERS = {
    "demo": {"password": "demo123", "role": "demo", "name": "Demo User", "company": "Acme Corp"},
    "admin": {"password": "admin123", "role": "admin", "name": "Admin"},
}

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    token: str
    role: str
    name: str
    company: str | None = None

@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest):
    user = DEMO_USERS.get(body.username.lower())
    if not user or user["password"] != body.password:
        raise HTTPException(401, "Invalid credentials")
    token = f"{body.username}:{user['role']}"
    return LoginResponse(
        token=json.dumps({"user": body.username, "role": user["role"]}),
        role=user["role"],
        name=user["name"],
        company=user.get("company"),
    )
