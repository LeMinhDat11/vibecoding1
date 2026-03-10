from pydantic import BaseModel, Field
from typing import Optional

class ClassCreate(BaseModel):
    class_id: str
    class_name: str
    advisor: str


class ClassOut(ClassCreate):
    class Config:
        from_attributes = True


class StudentCreate(BaseModel):
    student_id: str
    name: str
    birth_year: int = Field(..., ge=1990, le=2010)
    major: str
    gpa: float = Field(..., ge=0.0, le=4.0)
    class_id: Optional[str] = None


class StudentOut(StudentCreate):
    class Config:
        from_attributes = True