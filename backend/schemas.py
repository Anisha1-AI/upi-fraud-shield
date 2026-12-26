from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class UserBase(BaseModel):
    username: str

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class PredictionRequest(BaseModel):
    amount: float
    transaction_date: str
    transaction_time: str
    transaction_frequency: int
    location: int
    device: int
    receiver_type: str

class PredictionResponse(BaseModel):
    prediction: str
    probability: float
    status: str
    explanations: List[str]

class TransactionHistoryBase(BaseModel):
    amount: float
    transaction_type: str
    result: str
    probability: float

class TransactionHistoryCreate(TransactionHistoryBase):
    pass

class TransactionHistory(TransactionHistoryBase):
    id: int
    user_id: int
    timestamp: datetime
    
    class Config:
        orm_mode = True
