from pydantic import BaseModel
from typing import List, Optional

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class QuestionBase(BaseModel):
    question_text: str
    field: str
    techs: str
    is_scenario: bool
    source: str

class QuestionResponse(QuestionBase):
    id: int

    class Config:
        from_attributes = True

class QuestionProgressUpdate(BaseModel):
    question_id: int
    is_checked: bool

class QuestionProgressResponse(BaseModel):
    id: int
    question_id: int
    is_checked: bool

    class Config:
        from_attributes = True

class FieldStats(BaseModel):
    field: str
    total_questions: int
    checked_questions: int
    percentage: float
