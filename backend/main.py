from fastapi import FastAPI, Depends, HTTPException, status, UploadFile, File
from typing import Optional
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import pandas as pd
import io

import models, schemas, database, auth, ml

app = FastAPI(title="UPI Fraud Shield API")

models.Base.metadata.create_all(bind=database.engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/register", response_model=schemas.User)
def register_user(user: schemas.UserCreate, db: Session = Depends(database.get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Username already registered")
    hashed_password = auth.get_password_hash(user.password)
    db_user = models.User(username=user.username, hashed_password=hashed_password)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(database.get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/train-global")
def train_global_model():
    return {"message": "Global model previously trained"}

@app.post("/train-user")
async def train_user_model(file: Optional[UploadFile] = File(None), current_user: models.User = Depends(auth.get_current_user)):
    user_df = None
    if file:
        contents = await file.read()
        try:
            user_df = pd.read_csv(io.StringIO(contents.decode('utf-8')))
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error parsing uploaded CSV: {str(e)}")
            
    try:
        metrics = ml.train_personalized_model(current_user.id, user_df)
        return {"message": "Successfully trained personalized profile model.", "metrics": metrics}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error personalizing model: {str(e)}")

@app.post("/predict", response_model=schemas.PredictionResponse)
def predict(request: schemas.PredictionRequest, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    features = request.dict()
    features['user_id'] = current_user.id
    
    result = ml.predict_fraud(features)
    
    # Save history
    history_record = models.TransactionHistory(
        user_id=current_user.id,
        amount=request.amount,
        transaction_type="UPI",
        result=result['prediction'],
        probability=result['probability']
    )
    db.add(history_record)
    db.commit()
    
    return result

@app.get("/metrics")
def get_metrics():
    metrics = ml.get_metrics()
    if not metrics:
        return {"message": "Metrics not available yet. Train the model first."}
    return metrics

@app.get("/history")
def get_history(db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    history = db.query(models.TransactionHistory).filter(models.TransactionHistory.user_id == current_user.id).order_by(models.TransactionHistory.timestamp.desc()).all()
    return history
