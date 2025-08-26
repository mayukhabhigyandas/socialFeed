# models/reaction.py
from pydantic import BaseModel, Field
from datetime import datetime
from models.profile import PyObjectId
from bson import ObjectId

class ReactionBase(BaseModel):
    type: str  # e.g., "like", "love", "haha", etc.

class ReactionCreate(ReactionBase):
    pass

class ReactionDB(ReactionBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    post_id: PyObjectId = Field(...)
    user_id: PyObjectId = Field(...)
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str, PyObjectId: str}
