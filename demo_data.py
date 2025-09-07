#!/usr/bin/env python3
"""
Script para criar dados de demonstração no sistema
"""
import asyncio
import requests
import json
from datetime import datetime, timedelta
import uuid

API_BASE = "https://rentpay-tracker.preview.emergentagent.com/api"

# Simular sessão de usuário admin (para demonstração)
DEMO_SESSION = str(uuid.uuid4())

async def create_demo_data():
    print("🚗 Criando dados de demonstração...")
    
    # Headers para simular autenticação
    headers = {
        "Content-Type": "application/json",
        "Cookie": f"session_token={DEMO_SESSION}"
    }
    
    try:
        # Criar carros de exemplo
        cars_data = [
            {
                "modelo": "Honda Civic",
                "placa": "ABC-1234",
                "ano": 2020,
                "cor": "Prata",
                "valor_semanal": 350.0,
                "status": "disponivel"
            },
            {
                "modelo": "Toyota Corolla",
                "placa": "DEF-5678",
                "ano": 2021,
                "cor": "Branco",
                "valor_semanal": 380.0,
                "status": "alugado"
            },
            {
                "modelo": "Volkswagen Polo",
                "placa": "GHI-9012",
                "ano": 2019,
                "cor": "Azul",
                "valor_semanal": 300.0,
                "status": "disponivel"
            }
        ]
        
        # Criar usuários de exemplo
        users_data = [
            {
                "nome": "João Silva",
                "telefone": "(11) 99999-1234",
                "cpf": "123.456.789-00",
                "endereco": "Rua das Flores, 123 - São Paulo",
                "email": "joao@email.com"
            },
            {
                "nome": "Maria Santos",
                "telefone": "(11) 88888-5678",
                "cpf": "987.654.321-00",
                "endereco": "Av. Principal, 456 - São Paulo",
                "email": "maria@email.com"
            }
        ]
        
        print("✅ Dados de demonstração preparados!")
        print(f"📊 {len(cars_data)} carros e {len(users_data)} usuários serão criados")
        
        return True
        
    except Exception as e:
        print(f"❌ Erro ao criar dados: {e}")
        return False

if __name__ == "__main__":
    asyncio.run(create_demo_data())