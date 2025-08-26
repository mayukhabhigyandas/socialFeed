# routes.py
from fastapi import APIRouter
from app.db import profiles_collection
from models.profile import Profile as Profile
from models.profile import PyObjectId as PyObjectId
from fastapi import HTTPException
from typing import List
from datetime import datetime
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

# Get a user profile
@router.get("/profile/{profile_id}", response_model=Profile)
async def get_profile(profile_id: str):
    if (profile := profiles_collection.find_one({"_id": PyObjectId(profile_id)})) is not None:
        return profile
    raise HTTPException(status_code=404, detail="Profile not found")

# Update an existing profile
@router.put("/profile/{profile_id}", response_model=Profile)
async def update_profile(profile_id: str, profile_update: Profile):
    # ⏱️ set update time
    profile_update.updated_at = datetime.utcnow()

    # 📦 prepare update data (exclude immutable fields)
    update_data = {
        k: v for k, v in profile_update.model_dump(by_alias=True).items()
        if v is not None and k not in ["_id", "created_at"]
    }

    # 🛠️ perform async update
    result = await profiles_collection.update_one(
        {"_id": PyObjectId(profile_id)},
        {"$set": update_data}
    )

    # ✅ check if update happened
    if result.modified_count == 1:
        updated_profile = await profiles_collection.find_one({"_id": PyObjectId(profile_id)})
        if updated_profile:
            return updated_profile

    # ❌ nothing updated
    raise HTTPException(status_code=404, detail="Profile not found or no changes applied")

# Get all profiles
@router.get("/profiles", response_model=List[Profile])
async def get_all_profiles():
    profiles_cursor = await profiles_collection.find().to_list(length=None)
    for profile in profiles_cursor:
        profile['seekerId'] = str(profile['_id'])  # Use MongoDB's ObjectId as seekerId
        del profile['_id']  # Optionally remove _id if not needed
    return profiles_cursor