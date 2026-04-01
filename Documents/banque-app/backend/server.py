from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import resend
from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import cm
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Resend configuration
resend.api_key = os.environ.get('RESEND_API_KEY')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'noreply@lre-certif.fr')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ===================== MODELS =====================

class LoginRequest(BaseModel):
    identifiant: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    message: str
    user: Optional[dict] = None

class User(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    identifiant: str
    password: str
    nom: str
    prenom: str
    email: str
    adresse: str
    ville: str
    code_postal: str
    telephone: str

class Account(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type_compte: str  # "Compte Bancaire", "Carte Bleue Visa", "Compte Épargne"
    numero_compte: str
    libelle: str
    solde: float
    iban: str
    bic: str
    code_banque: str
    code_guichet: str
    cle_rib: str
    statut: str = "actif"

class TransferRequest(BaseModel):
    compte_source_id: str
    beneficiaire_nom: str
    beneficiaire_iban: str
    montant: float
    motif: str
    email_confirmation: EmailStr

class Transfer(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    compte_source_id: str
    beneficiaire_nom: str
    beneficiaire_iban: str
    montant: float
    motif: str
    date: str
    statut: str  # "en_cours", "effectue", "refuse"
    reference: str
    email_confirmation: str

class DirectDebit(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    compte_id: str
    creancier: str
    reference_mandat: str
    montant: float
    frequence: str  # "mensuel", "trimestriel", "annuel"
    prochaine_echeance: str
    statut: str = "actif"

class Notification(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    type: str  # "refus", "info", "alerte"
    titre: str
    message: str
    date: str
    lu: bool = False

class AgencyInfo(BaseModel):
    nom: str
    adresse: str
    code_postal: str
    ville: str
    email: str
    telephone: str
    horaires: dict

# ===================== SEED DATA =====================

async def seed_database():
    """Initialize database with demo data"""
    
    # Check if user exists
    existing_user = await db.users.find_one({"identifiant": "990303"}, {"_id": 0})
    if existing_user:
        logger.info("Database already seeded")
        return
    
    logger.info("Seeding database with demo data...")
    
    # Create demo user
    user = User(
        id="user-001",
        identifiant="990303",
        password="0275",
        nom="Duriez",
        prenom="Angelle Julienne",
        email="angelle.duriez@email.fr",
        adresse="15 Quartier du moulin Grand",
        ville="Chanac",
        code_postal="48230",
        telephone="04 66 48 XX XX"
    )
    
    user_dict = user.model_dump()
    await db.users.insert_one(user_dict)
    
    # Create demo accounts
    accounts = [
        Account(
            id="acc-001",
            user_id="user-001",
            type_compte="Compte Bancaire",
            numero_compte="03050123456",
            libelle="Compte courant",
            solde=195559.00,
            iban="FR76 1313 5000 8003 0501 2345 678",
            bic="SOGEFRPPXXX",
            code_banque="13135",
            code_guichet="00080",
            cle_rib="78",
            statut="actif"
        ),
        Account(
            id="acc-002",
            user_id="user-001",
            type_compte="Carte Bleue Visa",
            numero_compte="4973 5599 1709 0896",
            libelle="Carte Visa Premier",
            solde=0,
            iban="",
            bic="",
            code_banque="",
            code_guichet="",
            cle_rib="",
            statut="actif"
        ),
        Account(
            id="acc-003",
            user_id="user-001",
            type_compte="Compte Épargne",
            numero_compte="03050789012",
            libelle="Livret A",
            solde=22950.00,
            iban="FR76 1313 5000 8003 0507 8901 234",
            bic="SOGEFRPPXXX",
            code_banque="13135",
            code_guichet="00080",
            cle_rib="45",
            statut="actif"
        )
    ]
    
    for account in accounts:
        await db.accounts.insert_one(account.model_dump())
    
    # Create demo transfers
    transfers = [
        Transfer(
            id="tr-001",
            user_id="user-001",
            compte_source_id="acc-001",
            beneficiaire_nom="EDF",
            beneficiaire_iban="FR76 3000 4028 3700 0100 0000 026",
            montant=125.50,
            motif="Facture électricité janvier",
            date="2026-01-10T10:30:00",
            statut="effectue",
            reference="VIR2026011001",
            email_confirmation="angelle.duriez@email.fr"
        ),
        Transfer(
            id="tr-002",
            user_id="user-001",
            compte_source_id="acc-001",
            beneficiaire_nom="Orange",
            beneficiaire_iban="FR76 3000 4000 0100 0000 0000 123",
            montant=45.99,
            motif="Abonnement mobile",
            date="2026-01-15T14:20:00",
            statut="effectue",
            reference="VIR2026011502",
            email_confirmation="angelle.duriez@email.fr"
        ),
        Transfer(
            id="tr-003",
            user_id="user-001",
            compte_source_id="acc-001",
            beneficiaire_nom="SARL Martin",
            beneficiaire_iban="FR76 2004 1010 0500 0001 2345 678",
            montant=1500.00,
            motif="Facture travaux",
            date="2026-01-18T09:15:00",
            statut="en_cours",
            reference="VIR2026011803",
            email_confirmation="angelle.duriez@email.fr"
        )
    ]
    
    for transfer in transfers:
        await db.transfers.insert_one(transfer.model_dump())
    
    # Create demo direct debits
    direct_debits = [
        DirectDebit(
            id="dd-001",
            user_id="user-001",
            compte_id="acc-001",
            creancier="Assurance Habitation AXA",
            reference_mandat="MANDAT-AXA-2024-001",
            montant=45.00,
            frequence="mensuel",
            prochaine_echeance="2026-02-05",
            statut="actif"
        ),
        DirectDebit(
            id="dd-002",
            user_id="user-001",
            compte_id="acc-001",
            creancier="Netflix",
            reference_mandat="MANDAT-NETFLIX-2023-001",
            montant=13.99,
            frequence="mensuel",
            prochaine_echeance="2026-02-01",
            statut="actif"
        ),
        DirectDebit(
            id="dd-003",
            user_id="user-001",
            compte_id="acc-001",
            creancier="Impôts Fonciers",
            reference_mandat="MANDAT-IMPOTS-2024-001",
            montant=850.00,
            frequence="trimestriel",
            prochaine_echeance="2026-04-15",
            statut="actif"
        )
    ]
    
    for dd in direct_debits:
        await db.direct_debits.insert_one(dd.model_dump())
    
    # Create demo notifications
    notifications = [
        Notification(
            id="notif-001",
            user_id="user-001",
            type="info",
            titre="Virement effectué",
            message="Votre virement de 125.50€ vers EDF a été effectué avec succès.",
            date="2026-01-10T10:35:00",
            lu=True
        ),
        Notification(
            id="notif-002",
            user_id="user-001",
            type="refus",
            titre="Prélèvement refusé",
            message="Le prélèvement de 89.00€ par Canal+ a été refusé pour provision insuffisante.",
            date="2026-01-12T08:00:00",
            lu=False
        )
    ]
    
    for notif in notifications:
        await db.notifications.insert_one(notif.model_dump())
    
    logger.info("Database seeded successfully!")

# ===================== AUTH ROUTES =====================

@api_router.post("/auth/login", response_model=LoginResponse)
async def login(request: LoginRequest):
    user = await db.users.find_one(
        {"identifiant": request.identifiant, "password": request.password},
        {"_id": 0}
    )
    
    if not user:
        raise HTTPException(status_code=401, detail="Identifiant ou mot de passe incorrect")
    
    return LoginResponse(
        success=True,
        message="Connexion réussie",
        user={
            "id": user["id"],
            "nom": user["nom"],
            "prenom": user["prenom"],
            "email": user["email"]
        }
    )

@api_router.get("/user/{user_id}")
async def get_user(user_id: str):
    user = await db.users.find_one({"id": user_id}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    return user

# ===================== ACCOUNTS ROUTES =====================

@api_router.get("/accounts/{user_id}")
async def get_accounts(user_id: str):
    accounts = await db.accounts.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return accounts

@api_router.get("/account/{account_id}")
async def get_account(account_id: str):
    account = await db.accounts.find_one({"id": account_id}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Compte non trouvé")
    return account

# ===================== TRANSFERS ROUTES =====================

@api_router.get("/transfers/{user_id}")
async def get_transfers(user_id: str):
    transfers = await db.transfers.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    # Sort by date descending
    transfers.sort(key=lambda x: x.get("date", ""), reverse=True)
    return transfers

@api_router.post("/transfers")
async def create_transfer(request: TransferRequest, user_id: str):
    # Get source account
    account = await db.accounts.find_one({"id": request.compte_source_id}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Compte source non trouvé")
    
    # Check sufficient balance
    if account["solde"] < request.montant:
        raise HTTPException(status_code=400, detail="Solde insuffisant")
    
    # Create transfer
    reference = f"VIR{datetime.now().strftime('%Y%m%d%H%M%S')}"
    transfer = Transfer(
        user_id=user_id,
        compte_source_id=request.compte_source_id,
        beneficiaire_nom=request.beneficiaire_nom,
        beneficiaire_iban=request.beneficiaire_iban,
        montant=request.montant,
        motif=request.motif,
        date=datetime.now(timezone.utc).isoformat(),
        statut="effectue",
        reference=reference,
        email_confirmation=request.email_confirmation
    )
    
    # Deduct from account balance
    new_balance = account["solde"] - request.montant
    await db.accounts.update_one(
        {"id": request.compte_source_id},
        {"$set": {"solde": new_balance}}
    )
    
    # Save transfer
    await db.transfers.insert_one(transfer.model_dump())
    
    # Send confirmation email
    try:
        await send_transfer_confirmation_email(transfer, account, new_balance)
    except Exception as e:
        logger.error(f"Failed to send email: {e}")
    
    # Create notification
    notification = Notification(
        user_id=user_id,
        type="info",
        titre="Virement effectué",
        message=f"Votre virement de {request.montant:.2f}€ vers {request.beneficiaire_nom} a été effectué.",
        date=datetime.now(timezone.utc).isoformat()
    )
    await db.notifications.insert_one(notification.model_dump())
    
    return {
        "success": True,
        "message": "Virement effectué avec succès",
        "transfer": transfer.model_dump(),
        "new_balance": new_balance
    }

async def send_transfer_confirmation_email(transfer: Transfer, account: dict, new_balance: float):
    """Send transfer confirmation email with bordereau"""
    
    html_content = f"""
    <!DOCTYPE html>
    <html>
    <head>
        <meta charset="UTF-8">
        <style>
            body {{ font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f4f5f7; }}
            .container {{ max-width: 600px; margin: 0 auto; background: white; border: 1px solid #e5e7eb; }}
            .header {{ background: #E60028; color: white; padding: 20px; text-align: center; }}
            .content {{ padding: 30px; }}
            .bordereau {{ border: 2px solid #1F2937; margin: 20px 0; }}
            .bordereau-header {{ background: #1F2937; color: white; padding: 15px; font-weight: bold; }}
            .bordereau-body {{ padding: 20px; }}
            .row {{ display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }}
            .label {{ color: #4B5563; font-weight: 500; }}
            .value {{ color: #111827; font-weight: 600; }}
            .montant {{ font-size: 24px; color: #E60028; font-weight: bold; text-align: center; padding: 20px; }}
            .footer {{ background: #f4f5f7; padding: 20px; text-align: center; color: #6B7280; font-size: 12px; }}
            .success {{ color: #10B981; font-weight: bold; }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 style="margin: 0;">BANQUE SOCIÉTÉ GÉNÉRALE</h1>
                <p style="margin: 10px 0 0 0;">Confirmation de Virement</p>
            </div>
            <div class="content">
                <p class="success">✓ Votre virement a été effectué avec succès</p>
                
                <div class="bordereau">
                    <div class="bordereau-header">
                        BORDEREAU DE VIREMENT - Référence: {transfer.reference}
                    </div>
                    <div class="bordereau-body">
                        <div class="row">
                            <span class="label">Date d'exécution</span>
                            <span class="value">{datetime.fromisoformat(transfer.date.replace('Z', '+00:00')).strftime('%d/%m/%Y à %H:%M')}</span>
                        </div>
                        <div class="row">
                            <span class="label">Compte débité</span>
                            <span class="value">{account['numero_compte']}</span>
                        </div>
                        <div class="row">
                            <span class="label">Bénéficiaire</span>
                            <span class="value">{transfer.beneficiaire_nom}</span>
                        </div>
                        <div class="row">
                            <span class="label">IBAN bénéficiaire</span>
                            <span class="value">{transfer.beneficiaire_iban}</span>
                        </div>
                        <div class="row">
                            <span class="label">Motif</span>
                            <span class="value">{transfer.motif}</span>
                        </div>
                        <div class="montant">
                            Montant: {transfer.montant:.2f} €
                        </div>
                        <div class="row">
                            <span class="label">Nouveau solde</span>
                            <span class="value">{new_balance:.2f} €</span>
                        </div>
                    </div>
                </div>
                
                <p style="color: #6B7280; font-size: 14px;">
                    Ce document constitue votre bordereau de virement. Conservez-le pour vos archives.
                </p>
            </div>
            <div class="footer">
                <p>Société Générale - Agence Marvejols</p>
                <p>24 B Boulevard de Chambrun, 48100 Marvejols, France</p>
                <p>Ce message est envoyé automatiquement. Merci de ne pas y répondre.</p>
            </div>
        </div>
    </body>
    </html>
    """
    
    params = {
        "from": SENDER_EMAIL,
        "to": [transfer.email_confirmation],
        "subject": f"Confirmation de virement - Réf: {transfer.reference}",
        "html": html_content
    }
    
    email = await asyncio.to_thread(resend.Emails.send, params)
    logger.info(f"Email sent successfully: {email.get('id')}")
    return email

# ===================== DIRECT DEBITS ROUTES =====================

@api_router.get("/direct-debits/{user_id}")
async def get_direct_debits(user_id: str):
    debits = await db.direct_debits.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    return debits

@api_router.post("/direct-debits")
async def create_direct_debit(debit: DirectDebit):
    await db.direct_debits.insert_one(debit.model_dump())
    return {"success": True, "message": "Domiciliation créée", "debit": debit.model_dump()}

@api_router.delete("/direct-debits/{debit_id}")
async def cancel_direct_debit(debit_id: str):
    result = await db.direct_debits.update_one(
        {"id": debit_id},
        {"$set": {"statut": "annule"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Prélèvement non trouvé")
    return {"success": True, "message": "Domiciliation annulée"}

# ===================== NOTIFICATIONS ROUTES =====================

@api_router.get("/notifications/{user_id}")
async def get_notifications(user_id: str):
    notifications = await db.notifications.find({"user_id": user_id}, {"_id": 0}).to_list(100)
    notifications.sort(key=lambda x: x.get("date", ""), reverse=True)
    return notifications

@api_router.put("/notifications/{notif_id}/read")
async def mark_notification_read(notif_id: str):
    await db.notifications.update_one({"id": notif_id}, {"$set": {"lu": True}})
    return {"success": True}

@api_router.get("/notifications/{user_id}/unread-count")
async def get_unread_count(user_id: str):
    count = await db.notifications.count_documents({"user_id": user_id, "lu": False})
    return {"count": count}

# ===================== RIB PDF GENERATION =====================

@api_router.get("/rib/{account_id}/pdf")
async def generate_rib_pdf(account_id: str):
    account = await db.accounts.find_one({"id": account_id}, {"_id": 0})
    if not account:
        raise HTTPException(status_code=404, detail="Compte non trouvé")
    
    user = await db.users.find_one({"id": account["user_id"]}, {"_id": 0, "password": 0})
    if not user:
        raise HTTPException(status_code=404, detail="Utilisateur non trouvé")
    
    # Generate PDF
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=A4, topMargin=2*cm, bottomMargin=2*cm)
    
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        spaceAfter=30,
        textColor=colors.HexColor('#E60028')
    )
    
    elements = []
    
    # Title
    elements.append(Paragraph("RELEVÉ D'IDENTITÉ BANCAIRE (RIB)", title_style))
    elements.append(Spacer(1, 20))
    
    # User info
    elements.append(Paragraph(f"<b>Titulaire:</b> {user['prenom']} {user['nom']}", styles['Normal']))
    elements.append(Paragraph(f"<b>Adresse:</b> {user['adresse']}", styles['Normal']))
    elements.append(Paragraph(f"{user['code_postal']} {user['ville']}, France", styles['Normal']))
    elements.append(Spacer(1, 20))
    
    # Agency info
    elements.append(Paragraph("<b>Agence Société Générale: Marvejols</b>", styles['Normal']))
    elements.append(Paragraph("Adresse: 24 B Boulevard de Chambrun, 48100", styles['Normal']))
    elements.append(Paragraph("Marvejols, France", styles['Normal']))
    elements.append(Spacer(1, 30))
    
    # RIB Table
    rib_data = [
        ['Code Banque', 'Code Guichet', 'Numéro de Compte', 'Clé RIB', 'BIC'],
        [account['code_banque'], account['code_guichet'], account['numero_compte'], account['cle_rib'], account['bic']]
    ]
    
    rib_table = Table(rib_data, colWidths=[3*cm, 3*cm, 4*cm, 2*cm, 4*cm])
    rib_table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1F2937')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 10),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, 1), colors.HexColor('#F4F5F7')),
        ('TEXTCOLOR', (0, 1), (-1, 1), colors.HexColor('#111827')),
        ('FONTNAME', (0, 1), (-1, 1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, 1), 11),
        ('GRID', (0, 0), (-1, -1), 1, colors.HexColor('#E5E7EB')),
        ('TOPPADDING', (0, 1), (-1, 1), 10),
        ('BOTTOMPADDING', (0, 1), (-1, 1), 10),
    ]))
    elements.append(rib_table)
    elements.append(Spacer(1, 30))
    
    # IBAN
    iban_style = ParagraphStyle(
        'IBAN',
        parent=styles['Normal'],
        fontSize=14,
        textColor=colors.HexColor('#E60028'),
        spaceAfter=10
    )
    elements.append(Paragraph(f"<b>IBAN:</b> {account['iban']}", iban_style))
    
    doc.build(elements)
    buffer.seek(0)
    
    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=RIB_{account['numero_compte']}.pdf"}
    )

# ===================== AGENCY INFO =====================

@api_router.get("/agency")
async def get_agency_info():
    return {
        "nom": "Société Générale - Agence Marvejols",
        "adresse": "24 B Boulevard de Chambrun",
        "code_postal": "48100",
        "ville": "Marvejols",
        "pays": "France",
        "email": "contact@marvejols.fr",
        "telephone": "04 66 32 XX XX",
        "horaires": {
            "mardi": "08h45 - 12h15 / 13h30 - 17h45",
            "mercredi": "08h45 - 12h15 / 13h30 - 17h45",
            "jeudi": "08h45 - 12h15 / 14h00 - 17h45",
            "vendredi": "08h45 - 12h15 / 13h30 - 17h45",
            "samedi": "08h45 - 13h00"
        },
        "image_url": "https://images.unsplash.com/photo-1760243875440-3556238664d6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1MDZ8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBiYW5rJTIwYnVpbGRpbmclMjBhcmNoaXRlY3R1cmV8ZW58MHx8fHwxNzc0OTg2MTQzfDA&ixlib=rb-4.1.0&q=85"
    }

# ===================== RELEVES (STATEMENTS) =====================

@api_router.get("/statements/{user_id}")
async def get_statements(user_id: str, account_id: Optional[str] = None):
    """Get account statements (list of transfers for a period)"""
    query = {"user_id": user_id}
    if account_id:
        query["compte_source_id"] = account_id
    
    transfers = await db.transfers.find(query, {"_id": 0}).to_list(1000)
    transfers.sort(key=lambda x: x.get("date", ""), reverse=True)
    
    return transfers

# ===================== STARTUP =====================

@app.on_event("startup")
async def startup_event():
    await seed_database()

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# ===================== ROOT ROUTES =====================

@api_router.get("/")
async def root():
    return {"message": "Banque API - Société Générale Clone"}

@api_router.get("/health")
async def health_check():
    return {"status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


