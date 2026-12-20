import asyncio
import logging
import os
import uuid
from contextlib import suppress
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal, Optional

import requests
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, FastAPI, HTTPException
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, ConfigDict, EmailStr, Field
from pymongo import ASCENDING, DESCENDING, IndexModel, ReturnDocument
from pymongo.errors import DuplicateKeyError
from starlette.middleware.cors import CORSMiddleware

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

try:
    from backend.clerk_auth import clerk_router, require_user
except ModuleNotFoundError:
    from clerk_auth import clerk_router, require_user

client = AsyncIOMotorClient(os.environ['MONGO_URL'])
db = client[os.environ['DB_NAME']]

INDEXES: dict[str, list[IndexModel]] = {
    "news": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("date", DESCENDING)], name="date_desc")],
    "announcements": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("date", DESCENDING)], name="date_desc")],
    "messages": [IndexModel([("id", ASCENDING)], name="id", unique=True), IndexModel([("created_at", DESCENDING)], name="created_desc")],
    "users": [IndexModel([("user_id", ASCENDING)], name="user_id", unique=True)],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logging.getLogger(__name__).error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)


app = FastAPI()
api = APIRouter(prefix="/api")

# ---------- Roles ----------
ROLES = ["admin", "member"]
DEFAULT_ROLE = "member"
RETIRED_ROLES: dict = {}
RANK = {r: len(ROLES) - i for i, r in enumerate(ROLES)}
ENV = "live" if os.environ.get("CLERK_PUBLISHABLE_KEY", "").startswith("pk_live_") else "preview"
IN_ENV = {"env": {"$in": [ENV, None]}}


def effective_role(role) -> str:
    role = RETIRED_ROLES.get(role, role)
    return role if role in ROLES else DEFAULT_ROLE


def _clerk_user(user_id: str) -> dict:
    r = requests.get(f"https://api.clerk.com/v1/users/{user_id}", timeout=10,
                     headers={"Authorization": f"Bearer {os.environ['CLERK_SECRET_KEY']}", "User-Agent": "cnam-site"})
    r.raise_for_status()
    return r.json()


def _verified_emails(data: dict) -> list[str]:
    return [e["email_address"].lower() for e in data.get("email_addresses", [])
            if (e.get("verification") or {}).get("status") == "verified"]


async def current_member(user: dict = Depends(require_user)) -> dict:
    uid = user["user_id"]
    member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member is None or not member.get("role"):
        data = _clerk_user(uid)
        admins = {e.strip().lower() for e in os.environ.get("ADMIN_EMAIL", "").split(",") if e.strip()}
        emails = _verified_emails(data)
        role = "admin" if any(e in admins for e in emails) else DEFAULT_ROLE
        email = emails[0] if emails else ""
        await db.users.update_one({"user_id": uid, "role": {"$in": [None, ""]}}, {"$set": {"role": role}})
        try:
            member = await db.users.find_one_and_update(
                {"user_id": uid},
                {"$setOnInsert": {"user_id": uid, "role": role, "email": email,
                                  "created_at": datetime.now(timezone.utc).isoformat()}},
                upsert=True, projection={"_id": 0}, return_document=ReturnDocument.AFTER)
        except DuplicateKeyError:
            member = await db.users.find_one({"user_id": uid}, {"_id": 0})
    if member.get("env") != ENV:
        await db.users.update_one({"user_id": uid}, {"$set": {"env": ENV}})
    return {**member, "env": ENV, "role": effective_role(member["role"])}


def require_role(*roles: str):
    async def check(member: dict = Depends(current_member)) -> dict:
        if member["role"] not in roles:
            raise HTTPException(status_code=403, detail="Not allowed")
        return member
    return check


admin_only = require_role("admin")

# ---------- Models ----------


class NewsIn(BaseModel):
    title_ar: str = Field(min_length=1)
    title_fr: str = ""
    title_en: str = ""
    body_ar: str = ""
    body_fr: str = ""
    body_en: str = ""
    image: str = ""
    video_url: str = ""
    date: str = Field(min_length=8)


class News(NewsIn):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))


class AnnouncementIn(BaseModel):
    title_ar: str = Field(min_length=1)
    title_fr: str = ""
    title_en: str = ""
    kind: Literal["tender", "notice", "recruitment"] = "tender"
    link: str = ""
    date: str = Field(min_length=8)


class Announcement(AnnouncementIn):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))


class MessageIn(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    phone: str = Field(default="", max_length=40)
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=5, max_length=5000)


class Message(MessageIn):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    resolved: bool = False


class MessagePatch(BaseModel):
    resolved: bool


class RolePatch(BaseModel):
    role: str

# ---------- Public ----------


@api.get("/")
async def root():
    return {"message": "CNAM API"}


@api.get("/news", response_model=list[News])
async def list_news(limit: int = 50):
    docs = await db.news.find({}, {"_id": 0}).sort("date", -1).limit(min(limit, 200)).to_list(200)
    return [News(**d) for d in docs]


@api.get("/news/{news_id}", response_model=News)
async def get_news(news_id: str):
    doc = await db.news.find_one({"id": news_id}, {"_id": 0})
    if not doc:
        raise HTTPException(404, "Not found")
    return News(**doc)


@api.get("/announcements", response_model=list[Announcement])
async def list_announcements(limit: int = 50):
    docs = await db.announcements.find({}, {"_id": 0}).sort("date", -1).limit(min(limit, 200)).to_list(200)
    return [Announcement(**d) for d in docs]


@api.post("/messages", response_model=Message)
async def create_message(body: MessageIn):
    msg = Message(**body.model_dump())
    await db.messages.insert_one(msg.model_dump())
    return msg

# ---------- Auth / admin ----------


@api.get("/me")
async def me(member: dict = Depends(current_member)):
    return {"user_id": member["user_id"], "email": member.get("email", ""), "role": member["role"]}


@api.post("/admin/news", response_model=News)
async def create_news(body: NewsIn, _: dict = Depends(admin_only)):
    item = News(**body.model_dump())
    await db.news.insert_one(item.model_dump())
    return item


@api.put("/admin/news/{news_id}", response_model=News)
async def update_news(news_id: str, body: NewsIn, _: dict = Depends(admin_only)):
    doc = await db.news.find_one_and_update({"id": news_id}, {"$set": body.model_dump()},
                                            projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(404, "Not found")
    return News(**doc)


@api.delete("/admin/news/{news_id}")
async def delete_news(news_id: str, _: dict = Depends(admin_only)):
    if (await db.news.delete_one({"id": news_id})).deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@api.post("/admin/announcements", response_model=Announcement)
async def create_ann(body: AnnouncementIn, _: dict = Depends(admin_only)):
    item = Announcement(**body.model_dump())
    await db.announcements.insert_one(item.model_dump())
    return item


@api.put("/admin/announcements/{ann_id}", response_model=Announcement)
async def update_ann(ann_id: str, body: AnnouncementIn, _: dict = Depends(admin_only)):
    doc = await db.announcements.find_one_and_update({"id": ann_id}, {"$set": body.model_dump()},
                                                     projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(404, "Not found")
    return Announcement(**doc)


@api.delete("/admin/announcements/{ann_id}")
async def delete_ann(ann_id: str, _: dict = Depends(admin_only)):
    if (await db.announcements.delete_one({"id": ann_id})).deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@api.get("/admin/messages", response_model=list[Message])
async def list_messages(_: dict = Depends(admin_only)):
    docs = await db.messages.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return [Message(**d) for d in docs]


@api.patch("/admin/messages/{msg_id}", response_model=Message)
async def patch_message(msg_id: str, body: MessagePatch, _: dict = Depends(admin_only)):
    doc = await db.messages.find_one_and_update({"id": msg_id}, {"$set": {"resolved": body.resolved}},
                                                projection={"_id": 0}, return_document=ReturnDocument.AFTER)
    if not doc:
        raise HTTPException(404, "Not found")
    return Message(**doc)


@api.delete("/admin/messages/{msg_id}")
async def delete_message(msg_id: str, _: dict = Depends(admin_only)):
    if (await db.messages.delete_one({"id": msg_id})).deleted_count == 0:
        raise HTTPException(404, "Not found")
    return {"ok": True}


@api.get("/users")
async def list_users(member: dict = Depends(admin_only)):
    docs = await db.users.find(IN_ENV, {"_id": 0}).sort("created_at", -1).to_list(500)
    users = [{"user_id": d["user_id"], "email": d.get("email", ""), "role": effective_role(d.get("role"))} for d in docs]
    grantable = [r for r in ROLES if RANK[r] <= RANK[member["role"]]]
    return {"users": users, "roles": grantable}


@api.patch("/users/{user_id}/role")
async def set_role(user_id: str, body: RolePatch, member: dict = Depends(admin_only)):
    if body.role not in ROLES or RANK[body.role] > RANK[member["role"]]:
        raise HTTPException(400, "Invalid role")
    target = await db.users.find_one({"user_id": user_id, **IN_ENV}, {"_id": 0})
    if not target:
        raise HTTPException(404, "Not found")
    if effective_role(target.get("role")) == "admin" and body.role != "admin":
        if await db.users.count_documents({"role": "admin", **IN_ENV}) <= 1:
            raise HTTPException(400, "At least one admin is required")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": body.role}})
    return {"user_id": user_id, "role": body.role}

# ---------- Seed (original site content) ----------

SEED_NEWS = [
    dict(title_ar="اكنام … نحو تأمين صحي شامل و خدمات أقرب من المؤمنين",
         title_fr="La CNAM… vers une assurance maladie universelle et des services plus proches des assurés",
         title_en="CNAM… towards universal health insurance and services closer to the insured",
         body_ar="فيديو يعرض جهود الصندوق الوطني للتأمين الصحي نحو تأمين صحي شامل وتقريب الخدمات من المؤمنين.",
         body_fr="Une vidéo présentant les efforts de la CNAM vers une couverture santé universelle et des services plus proches des assurés.",
         body_en="A video presenting CNAM's efforts towards universal health coverage and services closer to the insured.",
         image="/img/news-dec.jpeg", video_url="https://www.youtube.com/watch?v=2EV7jUycHko", date="2026-12-17"),
    dict(title_ar="فيديو يلخص أبرز محطات المنتدى الإقليمي للاستثمار في القطاع الصحي، بمشاركة الصندوق الوطني للتأمين الصحي، نواكشوط 13 – 14 يوليو 2026",
         title_fr="Vidéo : les temps forts du Forum régional sur l'investissement dans le secteur de la santé, Nouakchott, 13 – 14 juillet 2026",
         title_en="Video: highlights of the Regional Forum on Health Sector Investment, Nouakchott, 13 – 14 July 2026",
         body_ar="أبرز محطات المنتدى الإقليمي للاستثمار في القطاع الصحي بمشاركة الصندوق.",
         body_fr="Les temps forts du Forum régional avec la participation de la CNAM.",
         body_en="Highlights of the Regional Forum with CNAM's participation.",
         image="/img/forum2.jpeg", video_url="https://www.youtube.com/watch?v=2EV7jUycHko", date="2026-07-15"),
    dict(title_ar="الصندوق الوطني للتأمين الصحي يشارك في المنتدى الإقليمي للاستثمار في القطاع الصحي",
         title_fr="La Caisse Nationale d'Assurance Maladie participe au Forum régional sur l'investissement dans le secteur de la santé",
         title_en="The National Health Insurance Fund takes part in the Regional Forum on Health Sector Investment",
         body_ar="شارك الصندوق الوطني للتأمين الصحي في أشغال المنتدى الإقليمي للاستثمار في القطاع الصحي.",
         body_fr="La Caisse Nationale d'Assurance Maladie (CNAM) a participé aux travaux du Forum régional sur l'investissement dans le secteur de la santé.",
         body_en="The National Health Insurance Fund (CNAM) took part in the Regional Forum on Health Sector Investment.",
         image="/img/forum1.jpeg", date="2026-07-13"),
    dict(title_ar="توقيع اتفاقية شراكة بين الصندوق الوطني للتأمين الصحي مع عدد من المستشفيات الكبرى في انواكشوط",
         title_fr="Signature d'une convention de partenariat entre la CNAM et plusieurs grands hôpitaux de Nouakchott",
         title_en="Partnership agreement signed between CNAM and several major hospitals in Nouakchott",
         body_ar="توقيع اتفاقية شراكة بين الصندوق الوطني للتأمين الصحي مع عدد من المستشفيات الكبرى في انواكشوط.",
         body_fr="Signature d'une convention de partenariat entre la CNAM et plusieurs grands hôpitaux de Nouakchott.",
         body_en="A partnership agreement was signed between CNAM and several major hospitals in Nouakchott.",
         image="/img/hospitals.jpeg", date="2026-02-27"),
]

_PAA = "الخطة السنوية المحدَّثة للمشتريات لسنة 2026."
SEED_ANN = [
    ("PAA actualisé le 13 novembre 2026", "Updated procurement plan — 13 November 2026", "2026-11-15"),
    ("PAA actualisé le 16 octobre 2026", "Updated procurement plan — 16 October 2026", "2026-10-20"),
    ("PAA actualisé le 17 septembre 2026", "Updated procurement plan — 17 September 2026", "2026-09-18"),
    ("PAA actualisé le 11 septembre 2026", "Updated procurement plan — 11 September 2026", "2026-09-11"),
    ("PAA actualisé le 13 juillet 2026", "Updated procurement plan — 13 July 2026", "2026-07-22"),
    ("Le marché à commande des fournitures 2026/2027", "Framework supply contract 2026/2027", "2026-07-08"),
]


async def seed():
    if await db.news.count_documents({}) == 0:
        await db.news.insert_many([News(**n).model_dump() for n in SEED_NEWS])
    if await db.announcements.count_documents({}) == 0:
        await db.announcements.insert_many([
            Announcement(title_ar=_PAA if "PAA" in fr else "صفقة طلبيات اللوازم 2026/2027", title_fr=fr, title_en=en, date=d).model_dump()
            for fr, en, d in SEED_ANN])


app.include_router(api)
app.include_router(clerk_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


@app.on_event("startup")
async def startup():
    app.state.index_task = asyncio.create_task(ensure_indexes())
    await seed()
    for old, new in RETIRED_ROLES.items():
        await db.users.update_many({"role": old}, {"$set": {"role": new}})


@app.on_event("shutdown")
async def shutdown_db_client():
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()
