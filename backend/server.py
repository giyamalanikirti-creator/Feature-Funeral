from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
import uuid
from datetime import datetime, timezone
from emergentintegrations.llm.chat import LlmChat, UserMessage
import json

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class Feature(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    category: str
    release_date: str
    owner: str
    dependencies: List[str] = []
    visibility_level: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class FeatureCreate(BaseModel):
    name: str
    description: str
    category: str
    release_date: str
    owner: str
    dependencies: List[str] = []
    visibility_level: str

class AnalyticsEvent(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    feature_id: str
    event_type: str
    user_segment: str
    depth: int = 1
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AnalyticsEventCreate(BaseModel):
    feature_id: str
    event_type: str
    user_segment: str
    depth: int = 1

class SupportTicket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    feature_id: str
    severity: str
    description: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SupportTicketCreate(BaseModel):
    feature_id: str
    severity: str
    description: str

class FeatureInsight(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    feature_id: str
    status_classification: str
    evidence_summary: str
    failure_mode: Optional[str] = None
    sunset_risk: str
    recommendation: str
    health_score: float
    generated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SunsetPlan(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    feature_id: str
    funeral_dossier: str
    stakeholder_summary: str
    sunset_playbook: Dict[str, Any]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions
async def get_ai_chat():
    api_key = os.environ.get('EMERGENT_LLM_KEY')
    chat = LlmChat(
        api_key=api_key,
        session_id=str(uuid.uuid4()),
        system_message="You are a senior product analyst specializing in feature analysis for SaaS products. You provide cautious, data-driven insights about feature health and sunset recommendations. Always use precise, non-alarmist language."
    )
    chat.with_model("anthropic", "claude-sonnet-4-5-20250929")
    return chat

async def calculate_feature_health(feature_id: str) -> Dict[str, Any]:
    events = await db.analytics_events.find({"feature_id": feature_id}, {"_id": 0}).to_list(1000)
    tickets = await db.support_tickets.find({"feature_id": feature_id}, {"_id": 0}).to_list(100)
    
    total_events = len(events)
    unique_users = len(set(e.get('user_segment', 'unknown') for e in events))
    avg_depth = sum(e.get('depth', 1) for e in events) / max(total_events, 1)
    support_burden = len(tickets)
    high_severity_tickets = len([t for t in tickets if t.get('severity') == 'high'])
    
    adoption_score = min(unique_users / 10, 1.0) * 100
    engagement_score = min(avg_depth / 5, 1.0) * 100
    support_score = max(0, 100 - (support_burden * 10))
    
    health_score = (adoption_score * 0.4 + engagement_score * 0.3 + support_score * 0.3)
    
    return {
        "health_score": round(health_score, 2),
        "total_events": total_events,
        "unique_users": unique_users,
        "avg_depth": round(avg_depth, 2),
        "support_tickets": support_burden,
        "high_severity_tickets": high_severity_tickets
    }

async def generate_ai_insight(feature: dict, health_data: dict) -> dict:
    chat = await get_ai_chat()
    
    prompt = f"""Analyze this feature and provide a structured assessment:

Feature: {feature['name']}
Description: {feature['description']}
Category: {feature['category']}
Release Date: {feature['release_date']}
Visibility: {feature['visibility_level']}

Metrics:
- Health Score: {health_data['health_score']}/100
- Total Usage Events: {health_data['total_events']}
- Unique Users: {health_data['unique_users']}
- Average Engagement Depth: {health_data['avg_depth']}
- Support Tickets: {health_data['support_tickets']}
- High Severity Issues: {health_data['high_severity_tickets']}

Provide a JSON response with:
1. status_classification: one of [Healthy, At Risk, Zombie Feature, Legacy Burden, Candidate for Sunset]
2. evidence_summary: brief explanation (2-3 sentences)
3. failure_mode: why it might be failing (if applicable)
4. sunset_risk: what happens if removed
5. recommendation: one of [Improve discoverability, Simplify UX, Merge with another feature, Deprecate quietly, Sunset with migration, Keep but stop investing]

Use cautious language: 'likely', 'suggests', 'based on available signals'."""
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    try:
        response_text = response.strip()
        if response_text.startswith('```json'):
            response_text = response_text[7:]
        if response_text.endswith('```'):
            response_text = response_text[:-3]
        response_text = response_text.strip()
        
        insight_data = json.loads(response_text)
        return insight_data
    except:
        return {
            "status_classification": "At Risk",
            "evidence_summary": f"Based on a health score of {health_data['health_score']}, this feature shows moderate performance.",
            "failure_mode": "Insufficient data for detailed analysis",
            "sunset_risk": "Impact unclear without additional data",
            "recommendation": "Collect more usage data before making decisions"
        }

# Routes
@api_router.get("/")
async def root():
    return {"message": "Feature Funeral API", "version": "1.0.0"}

# Features
@api_router.post("/features", response_model=Feature)
async def create_feature(input: FeatureCreate):
    feature_dict = input.model_dump()
    feature_obj = Feature(**feature_dict)
    doc = feature_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.features.insert_one(doc)
    return feature_obj

@api_router.get("/features", response_model=List[Feature])
async def get_features():
    features = await db.features.find({}, {"_id": 0}).to_list(1000)
    for f in features:
        if isinstance(f.get('created_at'), str):
            f['created_at'] = datetime.fromisoformat(f['created_at'])
    return features

@api_router.get("/features/{feature_id}", response_model=Feature)
async def get_feature(feature_id: str):
    feature = await db.features.find_one({"id": feature_id}, {"_id": 0})
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    if isinstance(feature.get('created_at'), str):
        feature['created_at'] = datetime.fromisoformat(feature['created_at'])
    return feature

@api_router.put("/features/{feature_id}", response_model=Feature)
async def update_feature(feature_id: str, input: FeatureCreate):
    feature = await db.features.find_one({"id": feature_id}, {"_id": 0})
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    update_data = input.model_dump()
    await db.features.update_one({"id": feature_id}, {"$set": update_data})
    
    updated_feature = await db.features.find_one({"id": feature_id}, {"_id": 0})
    if isinstance(updated_feature.get('created_at'), str):
        updated_feature['created_at'] = datetime.fromisoformat(updated_feature['created_at'])
    return updated_feature

@api_router.delete("/features/{feature_id}")
async def delete_feature(feature_id: str):
    result = await db.features.delete_one({"id": feature_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Feature not found")
    return {"message": "Feature deleted successfully"}

# Analytics
@api_router.post("/analytics/events", response_model=AnalyticsEvent)
async def create_analytics_event(input: AnalyticsEventCreate):
    event_dict = input.model_dump()
    event_obj = AnalyticsEvent(**event_dict)
    doc = event_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.analytics_events.insert_one(doc)
    return event_obj

@api_router.get("/analytics/summary")
async def get_analytics_summary():
    features = await db.features.find({}, {"_id": 0}).to_list(1000)
    total_features = len(features)
    
    insights = await db.feature_insights.find({}, {"_id": 0}).to_list(1000)
    
    status_counts = {
        "Healthy": 0,
        "At Risk": 0,
        "Zombie Feature": 0,
        "Legacy Burden": 0,
        "Candidate for Sunset": 0
    }
    
    for insight in insights:
        status = insight.get('status_classification', 'At Risk')
        if status in status_counts:
            status_counts[status] += 1
    
    return {
        "total_features": total_features,
        "status_distribution": status_counts,
        "features_analyzed": len(insights)
    }

# Support Tickets
@api_router.post("/support/tickets", response_model=SupportTicket)
async def create_support_ticket(input: SupportTicketCreate):
    ticket_dict = input.model_dump()
    ticket_obj = SupportTicket(**ticket_dict)
    doc = ticket_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    await db.support_tickets.insert_one(doc)
    return ticket_obj

# Feature Health
@api_router.get("/features/{feature_id}/health")
async def get_feature_health(feature_id: str):
    feature = await db.features.find_one({"id": feature_id}, {"_id": 0})
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    health_data = await calculate_feature_health(feature_id)
    return health_data

# AI Analysis
@api_router.post("/features/{feature_id}/analyze")
async def analyze_feature(feature_id: str):
    feature = await db.features.find_one({"id": feature_id}, {"_id": 0})
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    health_data = await calculate_feature_health(feature_id)
    ai_insight = await generate_ai_insight(feature, health_data)
    
    insight_obj = FeatureInsight(
        feature_id=feature_id,
        status_classification=ai_insight.get('status_classification', 'At Risk'),
        evidence_summary=ai_insight.get('evidence_summary', ''),
        failure_mode=ai_insight.get('failure_mode'),
        sunset_risk=ai_insight.get('sunset_risk', ''),
        recommendation=ai_insight.get('recommendation', ''),
        health_score=health_data['health_score']
    )
    
    doc = insight_obj.model_dump()
    doc['generated_at'] = doc['generated_at'].isoformat()
    
    await db.feature_insights.update_one(
        {"feature_id": feature_id},
        {"$set": doc},
        upsert=True
    )
    
    return insight_obj

@api_router.get("/features/{feature_id}/insights")
async def get_feature_insights(feature_id: str):
    insight = await db.feature_insights.find_one({"feature_id": feature_id}, {"_id": 0})
    if not insight:
        raise HTTPException(status_code=404, detail="No insights found for this feature")
    
    if isinstance(insight.get('generated_at'), str):
        insight['generated_at'] = datetime.fromisoformat(insight['generated_at'])
    return insight

# Sunset Planning
@api_router.post("/features/{feature_id}/sunset-plan")
async def create_sunset_plan(feature_id: str):
    feature = await db.features.find_one({"id": feature_id}, {"_id": 0})
    if not feature:
        raise HTTPException(status_code=404, detail="Feature not found")
    
    insight = await db.feature_insights.find_one({"feature_id": feature_id}, {"_id": 0})
    
    chat = await get_ai_chat()
    prompt = f"""Create a sunset plan for this feature:

Feature: {feature['name']}
Description: {feature['description']}
Status: {insight.get('status_classification', 'Unknown') if insight else 'Unknown'}
Recommendation: {insight.get('recommendation', 'Unknown') if insight else 'Unknown'}

Provide a JSON response with:
1. funeral_dossier: A respectful summary of the feature's history and why it's being considered for sunset (3-4 sentences)
2. stakeholder_summary: A single-slide explanation suitable for stakeholders (2-3 bullet points)
3. sunset_playbook: An object with keys:
   - user_communication: Draft message for users
   - timeline: Suggested timeline
   - rollback_plan: How to rollback if needed
   - success_metrics: How to measure success post-removal

Be professional and data-driven."""
    
    message = UserMessage(text=prompt)
    response = await chat.send_message(message)
    
    try:
        response_text = response.strip()
        if response_text.startswith('```json'):
            response_text = response_text[7:]
        if response_text.endswith('```'):
            response_text = response_text[:-3]
        response_text = response_text.strip()
        
        plan_data = json.loads(response_text)
    except:
        plan_data = {
            "funeral_dossier": f"The {feature['name']} feature has served its purpose in the product lifecycle.",
            "stakeholder_summary": "Feature sunset recommended based on usage analysis.",
            "sunset_playbook": {
                "user_communication": "We are retiring this feature.",
                "timeline": "30-day notice period",
                "rollback_plan": "Feature can be re-enabled within 90 days",
                "success_metrics": "No increase in support tickets post-removal"
            }
        }
    
    # Handle stakeholder_summary if it comes as list or string
    stakeholder_summary = plan_data.get('stakeholder_summary', '')
    if isinstance(stakeholder_summary, list):
        stakeholder_summary = '\n'.join(stakeholder_summary)
    
    plan_obj = SunsetPlan(
        feature_id=feature_id,
        funeral_dossier=plan_data.get('funeral_dossier', ''),
        stakeholder_summary=stakeholder_summary,
        sunset_playbook=plan_data.get('sunset_playbook', {})
    )
    
    doc = plan_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.sunset_plans.update_one(
        {"feature_id": feature_id},
        {"$set": doc},
        upsert=True
    )
    
    return plan_obj

@api_router.get("/features/{feature_id}/sunset-plan")
async def get_sunset_plan(feature_id: str):
    plan = await db.sunset_plans.find_one({"feature_id": feature_id}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="No sunset plan found for this feature")
    
    if isinstance(plan.get('created_at'), str):
        plan['created_at'] = datetime.fromisoformat(plan['created_at'])
    return plan

# Dashboard
@api_router.get("/dashboard/overview")
async def get_dashboard_overview():
    features = await db.features.find({}, {"_id": 0}).to_list(1000)
    insights = await db.feature_insights.find({}, {"_id": 0}).to_list(1000)
    
    total_features = len(features)
    analyzed_features = len(insights)
    
    status_counts = {
        "Healthy": 0,
        "At Risk": 0,
        "Zombie Feature": 0,
        "Legacy Burden": 0,
        "Candidate for Sunset": 0
    }
    
    avg_health_score = 0
    if insights:
        avg_health_score = sum(i.get('health_score', 0) for i in insights) / len(insights)
    
    for insight in insights:
        status = insight.get('status_classification', 'At Risk')
        if status in status_counts:
            status_counts[status] += 1
    
    return {
        "total_features": total_features,
        "analyzed_features": analyzed_features,
        "status_distribution": status_counts,
        "average_health_score": round(avg_health_score, 2)
    }

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()