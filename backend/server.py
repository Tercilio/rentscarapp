from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File, Depends, Cookie, Response
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Optional
import uuid
from datetime import datetime, timedelta, timezone
from enum import Enum
import qrcode
import io
import base64
import json
import requests
import schedule

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Security
security = HTTPBearer(auto_error=False)

# Enums
class CarStatus(str, Enum):
    DISPONIVEL = "disponivel"
    ALUGADO = "alugado"
    MANUTENCAO = "manutencao"

class PaymentStatus(str, Enum):
    PENDENTE = "pendente"
    PAGO = "pago"
    ATRASADO = "atrasado"

# Auth Models
class SessionData(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AuthUser(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    name: str
    picture: Optional[str] = None
    is_admin: bool = True  # Por enquanto, todos são admin
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Models
class Car(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    modelo: str
    placa: str
    ano: int
    cor: str
    valor_semanal: float
    status: CarStatus = CarStatus.DISPONIVEL
    fotos: List[str] = []
    documentos: dict = {}
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CarCreate(BaseModel):
    modelo: str
    placa: str
    ano: int
    cor: str
    valor_semanal: float
    status: CarStatus = CarStatus.DISPONIVEL

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    nome: str
    telefone: str
    cpf: str
    endereco: str
    email: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    nome: str
    telefone: str
    cpf: str
    endereco: str
    email: Optional[str] = None

class Contract(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    car_id: str
    dia_pagamento: int  # 1-7 (segunda a domingo)
    valor_semanal: float
    data_inicio: datetime
    data_fim: Optional[datetime] = None
    ativo: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContractCreate(BaseModel):
    user_id: str
    car_id: str
    dia_pagamento: int
    valor_semanal: float
    data_inicio: datetime

class Payment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    contract_id: str
    valor_original: float
    valor_multa: float = 0.0
    valor_total: float
    data_vencimento: datetime
    data_pagamento: Optional[datetime] = None
    status: PaymentStatus = PaymentStatus.PENDENTE
    qr_code_pix: Optional[str] = None
    pix_id: Optional[str] = None
    dias_atraso: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentCreate(BaseModel):
    contract_id: str
    valor_original: float
    data_vencimento: datetime

def prepare_for_mongo(data):
    """Convert datetime objects to ISO strings for MongoDB storage"""
    if isinstance(data, dict):
        for key, value in data.items():
            if isinstance(value, datetime):
                data[key] = value.isoformat()
            elif isinstance(value, dict):
                data[key] = prepare_for_mongo(value)
            elif isinstance(value, list):
                data[key] = [prepare_for_mongo(item) if isinstance(item, dict) else item for item in value]
    return data

def parse_from_mongo(item):
    """Parse datetime strings from MongoDB back to datetime objects"""
    if isinstance(item, dict):
        for key, value in item.items():
            if isinstance(value, str) and 'T' in value:
                try:
                    item[key] = datetime.fromisoformat(value.replace('Z', '+00:00'))
                except:
                    pass
            elif isinstance(value, dict):
                item[key] = parse_from_mongo(value)
            elif isinstance(value, list):
                item[key] = [parse_from_mongo(subitem) if isinstance(subitem, dict) else subitem for subitem in value]
    return item

def generate_pix_qr_code(valor: float, descricao: str, chave_pix: str = "exemplo@email.com"):
    """Generate PIX QR Code - simplified version"""
    pix_data = f"PIX:{chave_pix}:{valor:.2f}:{descricao}"
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(pix_data)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    
    # Convert to base64
    buffer = io.BytesIO()
    img.save(buffer, format='PNG')
    buffer.seek(0)
    img_base64 = base64.b64encode(buffer.getvalue()).decode()
    
    return f"data:image/png;base64,{img_base64}"

def calculate_payment_value(original_value: float, days_late: int) -> float:
    """Calculate payment value with late fees"""
    return original_value + (days_late * 50.0)

async def get_current_user(
    session_token: Optional[str] = Cookie(None),
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security)
):
    """Get current authenticated user"""
    token = session_token
    if not token and credentials:
        token = credentials.credentials
    
    if not token:
        raise HTTPException(status_code=401, detail="Token de sessão necessário")
    
    # Check session in database
    session = await db.sessions.find_one({"session_token": token})
    if not session:
        raise HTTPException(status_code=401, detail="Sessão inválida")
    
    session_obj = SessionData(**parse_from_mongo(session))
    
    # Check if session is expired
    if session_obj.expires_at < datetime.now(timezone.utc):
        await db.sessions.delete_one({"session_token": token})
        raise HTTPException(status_code=401, detail="Sessão expirada")
    
    # Get user
    user = await db.auth_users.find_one({"id": session_obj.user_id})
    if not user:
        raise HTTPException(status_code=401, detail="Usuário não encontrado")
    
    return AuthUser(**parse_from_mongo(user))

# Auth endpoints
@api_router.post("/auth/session")
async def create_session(session_id: str):
    """Create session from Emergent OAuth"""
    try:
        # Call Emergent auth API
        headers = {"X-Session-ID": session_id}
        response = requests.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers=headers
        )
        
        if response.status_code != 200:
            raise HTTPException(status_code=400, detail="Sessão inválida")
        
        user_data = response.json()
        
        # Check if user exists
        existing_user = await db.auth_users.find_one({"email": user_data["email"]})
        
        if not existing_user:
            # Create new user
            auth_user = AuthUser(
                email=user_data["email"],
                name=user_data["name"],
                picture=user_data.get("picture")
            )
            await db.auth_users.insert_one(prepare_for_mongo(auth_user.dict()))
            user_id = auth_user.id
        else:
            user_id = existing_user["id"]
        
        # Create session
        session_token = user_data["session_token"]
        expires_at = datetime.now(timezone.utc) + timedelta(days=7)
        
        session = SessionData(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at
        )
        
        await db.sessions.insert_one(prepare_for_mongo(session.dict()))
        
        return {
            "session_token": session_token,
            "user": {
                "email": user_data["email"],
                "name": user_data["name"],
                "picture": user_data.get("picture")
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao criar sessão: {str(e)}")

@api_router.get("/auth/me")
async def get_me(current_user: AuthUser = Depends(get_current_user)):
    """Get current user info"""
    return current_user

@api_router.post("/auth/logout")
async def logout(
    current_user: AuthUser = Depends(get_current_user),
    session_token: Optional[str] = Cookie(None)
):
    """Logout user"""
    if session_token:
        await db.sessions.delete_one({"session_token": session_token})
    return {"message": "Logout realizado com sucesso"}

# Cars endpoints (protected)
@api_router.post("/cars", response_model=Car)
async def create_car(car: CarCreate, current_user: AuthUser = Depends(get_current_user)):
    car_dict = prepare_for_mongo(car.dict())
    car_obj = Car(**car.dict())
    await db.cars.insert_one(prepare_for_mongo(car_obj.dict()))
    return car_obj

@api_router.get("/cars", response_model=List[Car])
async def get_cars(current_user: AuthUser = Depends(get_current_user)):
    cars = await db.cars.find().to_list(1000)
    return [Car(**parse_from_mongo(car)) for car in cars]

@api_router.get("/cars/{car_id}", response_model=Car)
async def get_car(car_id: str, current_user: AuthUser = Depends(get_current_user)):
    car = await db.cars.find_one({"id": car_id})
    if not car:
        raise HTTPException(status_code=404, detail="Carro não encontrado")
    return Car(**parse_from_mongo(car))

@api_router.put("/cars/{car_id}", response_model=Car)
async def update_car(car_id: str, car_update: CarCreate, current_user: AuthUser = Depends(get_current_user)):
    car = await db.cars.find_one({"id": car_id})
    if not car:
        raise HTTPException(status_code=404, detail="Carro não encontrado")
    
    update_data = prepare_for_mongo(car_update.dict())
    await db.cars.update_one({"id": car_id}, {"$set": update_data})
    
    updated_car = await db.cars.find_one({"id": car_id})
    return Car(**parse_from_mongo(updated_car))

# Users endpoints (protected)
@api_router.post("/users", response_model=User)
async def create_user(user: UserCreate, current_user: AuthUser = Depends(get_current_user)):
    user_obj = User(**user.dict())
    await db.users.insert_one(prepare_for_mongo(user_obj.dict()))
    return user_obj

@api_router.get("/users", response_model=List[User])
async def get_users(current_user: AuthUser = Depends(get_current_user)):
    users = await db.users.find().to_list(1000)
    return [User(**parse_from_mongo(user)) for user in users]

@api_router.get("/users/{user_id}", response_model=User)
async def get_user(user_id: str, current_user: AuthUser = Depends(get_current_user)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    return User(**parse_from_mongo(user))

# Contracts endpoints (protected)
@api_router.post("/contracts", response_model=Contract)
async def create_contract(contract: ContractCreate, current_user: AuthUser = Depends(get_current_user)):
    # Check if car exists and is available
    car = await db.cars.find_one({"id": contract.car_id})
    if not car:
        raise HTTPException(status_code=404, detail="Carro não encontrado")
    if car["status"] != CarStatus.DISPONIVEL:
        raise HTTPException(status_code=400, detail="Carro não está disponível")
    
    # Check if user exists
    user = await db.users.find_one({"id": contract.user_id})
    if not user:
        raise HTTPException(status_code=404, detail="Usuário não encontrado")
    
    contract_obj = Contract(**contract.dict())
    await db.contracts.insert_one(prepare_for_mongo(contract_obj.dict()))
    
    # Update car status to rented
    await db.cars.update_one({"id": contract.car_id}, {"$set": {"status": CarStatus.ALUGADO}})
    
    return contract_obj

@api_router.get("/contracts", response_model=List[Contract])
async def get_contracts(current_user: AuthUser = Depends(get_current_user)):
    contracts = await db.contracts.find().to_list(1000)
    return [Contract(**parse_from_mongo(contract)) for contract in contracts]

@api_router.get("/contracts/{contract_id}", response_model=Contract)
async def get_contract(contract_id: str, current_user: AuthUser = Depends(get_current_user)):
    contract = await db.contracts.find_one({"id": contract_id})
    if not contract:
        raise HTTPException(status_code=404, detail="Contrato não encontrado")
    return Contract(**parse_from_mongo(contract))

# Payments endpoints (protected)
@api_router.post("/payments", response_model=Payment)
async def create_payment(payment: PaymentCreate, current_user: AuthUser = Depends(get_current_user)):
    contract = await db.contracts.find_one({"id": payment.contract_id})
    if not contract:
        raise HTTPException(status_code=404, detail="Contrato não encontrado")
    
    payment_obj = Payment(**payment.dict(), valor_total=payment.valor_original)
    
    # Generate PIX QR Code
    qr_code = generate_pix_qr_code(
        payment.valor_original, 
        f"Aluguel semanal - Contrato {payment.contract_id[:8]}"
    )
    payment_obj.qr_code_pix = qr_code
    payment_obj.pix_id = str(uuid.uuid4())
    
    await db.payments.insert_one(prepare_for_mongo(payment_obj.dict()))
    return payment_obj

@api_router.get("/payments", response_model=List[Payment])
async def get_payments(current_user: AuthUser = Depends(get_current_user)):
    payments = await db.payments.find().to_list(1000)
    return [Payment(**parse_from_mongo(payment)) for payment in payments]

@api_router.get("/payments/overdue")
async def get_overdue_payments(current_user: AuthUser = Depends(get_current_user)):
    """Get overdue payments and update their status/values"""
    now = datetime.now(timezone.utc)
    payments = await db.payments.find({"status": {"$ne": PaymentStatus.PAGO}}).to_list(1000)
    
    overdue_payments = []
    for payment_data in payments:
        payment = Payment(**parse_from_mongo(payment_data))
        
        if payment.data_vencimento < now:
            days_late = (now - payment.data_vencimento).days
            if days_late > payment.dias_atraso:
                # Update payment with new late fees
                new_total = calculate_payment_value(payment.valor_original, days_late)
                new_multa = days_late * 50.0
                
                # Generate new QR code with updated value
                qr_code = generate_pix_qr_code(
                    new_total,
                    f"Aluguel semanal + multa ({days_late} dias) - Contrato {payment.contract_id[:8]}"
                )
                
                # Update in database
                await db.payments.update_one(
                    {"id": payment.id},
                    {"$set": {
                        "dias_atraso": days_late,
                        "valor_multa": new_multa,
                        "valor_total": new_total,
                        "status": PaymentStatus.ATRASADO,
                        "qr_code_pix": qr_code
                    }}
                )
                
                payment.dias_atraso = days_late
                payment.valor_multa = new_multa
                payment.valor_total = new_total
                payment.status = PaymentStatus.ATRASADO
                payment.qr_code_pix = qr_code
            
            overdue_payments.append(payment)
    
    return overdue_payments

@api_router.put("/payments/{payment_id}/pay")
async def mark_payment_as_paid(payment_id: str, current_user: AuthUser = Depends(get_current_user)):
    payment = await db.payments.find_one({"id": payment_id})
    if not payment:
        raise HTTPException(status_code=404, detail="Pagamento não encontrado")
    
    await db.payments.update_one(
        {"id": payment_id},
        {"$set": {
            "status": PaymentStatus.PAGO,
            "data_pagamento": datetime.now(timezone.utc).isoformat()
        }}
    )
    
    return {"message": "Pagamento marcado como pago"}

# Dashboard endpoints (protected)
@api_router.get("/dashboard/stats")
async def get_dashboard_stats(current_user: AuthUser = Depends(get_current_user)):
    # Count totals
    total_cars = await db.cars.count_documents({})
    total_users = await db.users.count_documents({})
    total_contracts = await db.contracts.count_documents({"ativo": True})
    
    # Payment stats
    pending_payments = await db.payments.count_documents({"status": PaymentStatus.PENDENTE})
    overdue_payments = await db.payments.count_documents({"status": PaymentStatus.ATRASADO})
    paid_payments = await db.payments.count_documents({"status": PaymentStatus.PAGO})
    
    # Revenue calculation
    paid_payments_data = await db.payments.find({"status": PaymentStatus.PAGO}).to_list(1000)
    total_revenue = sum(payment.get("valor_total", 0) for payment in paid_payments_data)
    
    # Pending revenue
    pending_payments_data = await db.payments.find({"status": {"$ne": PaymentStatus.PAGO}}).to_list(1000)
    pending_revenue = sum(payment.get("valor_total", 0) for payment in pending_payments_data)
    
    return {
        "total_cars": total_cars,
        "total_users": total_users,
        "active_contracts": total_contracts,
        "pending_payments": pending_payments,
        "overdue_payments": overdue_payments,
        "paid_payments": paid_payments,
        "total_revenue": total_revenue,
        "pending_revenue": pending_revenue,
        "cars_available": await db.cars.count_documents({"status": CarStatus.DISPONIVEL}),
        "cars_rented": await db.cars.count_documents({"status": CarStatus.ALUGADO}),
        "cars_maintenance": await db.cars.count_documents({"status": CarStatus.MANUTENCAO})
    }

@api_router.get("/contracts/with-details")
async def get_contracts_with_details(current_user: AuthUser = Depends(get_current_user)):
    """Get contracts with user and car details"""
    contracts = await db.contracts.find({"ativo": True}).to_list(1000)
    
    detailed_contracts = []
    for contract_data in contracts:
        contract = parse_from_mongo(contract_data)
        
        # Get user details
        user = await db.users.find_one({"id": contract["user_id"]})
        car = await db.cars.find_one({"id": contract["car_id"]})
        
        # Get latest payment for this contract
        latest_payment = await db.payments.find_one(
            {"contract_id": contract["id"]},
            sort=[("created_at", -1)]
        )
        
        contract["user"] = parse_from_mongo(user) if user else None
        contract["car"] = parse_from_mongo(car) if car else None
        contract["latest_payment"] = parse_from_mongo(latest_payment) if latest_payment else None
        
        detailed_contracts.append(contract)
    
    return detailed_contracts

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()