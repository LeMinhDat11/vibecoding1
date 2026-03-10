from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
import csv, io
from fastapi.responses import StreamingResponse

from database import SessionLocal, engine
import models, schemas

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Student Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ── CLASSES ──────────────────────────────────────────────────────────────────

@app.get("/classes", response_model=List[schemas.ClassOut])
def list_classes(db: Session = Depends(get_db)):
    return db.query(models.Class).all()

@app.post("/classes", response_model=schemas.ClassOut, status_code=201)
def create_class(data: schemas.ClassCreate, db: Session = Depends(get_db)):
    if db.query(models.Class).filter(models.Class.class_id == data.class_id).first():
        raise HTTPException(400, "class_id already exists")
    obj = models.Class(**data.dict())
    db.add(obj); db.commit(); db.refresh(obj)
    return obj

@app.put("/classes/{class_id}", response_model=schemas.ClassOut)
def update_class(class_id: str, data: schemas.ClassCreate, db: Session = Depends(get_db)):
    obj = db.query(models.Class).filter(models.Class.class_id == class_id).first()
    if not obj: raise HTTPException(404, "Class not found")
    for k, v in data.dict().items(): setattr(obj, k, v)
    db.commit(); db.refresh(obj)
    return obj

@app.delete("/classes/{class_id}", status_code=204)
def delete_class(class_id: str, db: Session = Depends(get_db)):
    obj = db.query(models.Class).filter(models.Class.class_id == class_id).first()
    if not obj: raise HTTPException(404, "Class not found")
    db.delete(obj); db.commit()

# ── STUDENTS ─────────────────────────────────────────────────────────────────

@app.get("/students", response_model=List[schemas.StudentOut])
def list_students(search: Optional[str] = Query(None), db: Session = Depends(get_db)):
    q = db.query(models.Student)
    if search:
        q = q.filter(models.Student.name.ilike(f"%{search}%"))
    return q.all()

@app.post("/students", response_model=schemas.StudentOut, status_code=201)
def create_student(data: schemas.StudentCreate, db: Session = Depends(get_db)):
    if db.query(models.Student).filter(models.Student.student_id == data.student_id).first():
        raise HTTPException(400, "student_id already exists")
    obj = models.Student(**data.dict())
    db.add(obj); db.commit(); db.refresh(obj)
    return obj

@app.put("/students/{student_id}", response_model=schemas.StudentOut)
def update_student(student_id: str, data: schemas.StudentCreate, db: Session = Depends(get_db)):
    obj = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not obj: raise HTTPException(404, "Student not found")
    for k, v in data.dict().items(): setattr(obj, k, v)
    db.commit(); db.refresh(obj)
    return obj

@app.delete("/students/{student_id}", status_code=204)
def delete_student(student_id: str, db: Session = Depends(get_db)):
    obj = db.query(models.Student).filter(models.Student.student_id == student_id).first()
    if not obj: raise HTTPException(404, "Student not found")
    db.delete(obj); db.commit()

# ── STATISTICS ────────────────────────────────────────────────────────────────

@app.get("/students/stats")
def get_stats(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    total = len(students)
    avg_gpa = round(sum(s.gpa for s in students) / total, 2) if total else 0
    by_major = {}
    for s in students:
        by_major[s.major] = by_major.get(s.major, 0) + 1
    return {"total": total, "avg_gpa": avg_gpa, "by_major": by_major}

# ── EXPORT CSV ───────────────────────────────────────────────────────────────

@app.get("/students/export")
def export_csv(db: Session = Depends(get_db)):
    students = db.query(models.Student).all()
    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["student_id", "name", "birth_year", "major", "gpa", "class_id"])
    for s in students:
        writer.writerow([s.student_id, s.name, s.birth_year, s.major, s.gpa, s.class_id])
    output.seek(0)
    return StreamingResponse(output, media_type="text/csv",
                             headers={"Content-Disposition": "attachment; filename=students.csv"})