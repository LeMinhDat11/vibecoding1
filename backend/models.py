from sqlalchemy import Column, String, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class Class(Base):
    __tablename__ = "classes"

    class_id   = Column(String, primary_key=True, index=True)
    class_name = Column(String, nullable=False)
    advisor    = Column(String, nullable=False)
    students = relationship("Student", back_populates="class_")

class Student(Base):
    __tablename__ = "students"
    student_id = Column(String, primary_key=True, index=True)
    name       = Column(String, nullable=False)
    birth_year = Column(Integer, nullable=False)
    major      = Column(String, nullable=False)
    gpa        = Column(Float, nullable=False)
    class_id   = Column(String, ForeignKey("classes.class_id"), nullable=True)
    class_     = relationship("Class", back_populates="students")
