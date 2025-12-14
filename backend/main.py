import os
import numpy as np
import pandas as pd
import uuid
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, validator
from sklearn.ensemble import RandomForestClassifier
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# --- CORS: Allow Frontend to talk to Backend ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- GLOBAL VARIABLES ---
model_viability = None
model_multiples = None
CSV_FILENAME = "ivf_hackathon_dataset.csv"

# --- DATA GENERATOR (The "Factory") ---
def generate_fallback_csv(filename):
    print(f"🔨 Generating fresh training data for {filename}...")
    data = []
    # Generate 500 fictitious patients based on HFEA statistics
    for _ in range(500):
        # Age skewed towards 30s-40s
        age = int(np.random.beta(2, 5) * 32 + 18)
        
        # BMI (Standard medical distribution)
        bmi = round(np.random.lognormal(3.22, 0.2), 1)
        
        # AMH (declines with age) & FSH (increases as AMH drops)
        amh = max(0.1, (4.5 * np.exp(-0.1 * (age - 25))) + np.random.normal(0, 0.5))
        fsh = max(2.0, (15 / (amh + 0.5)) + np.random.normal(0, 1))
        
        male_factor = np.random.choice([0, 1], p=[0.6, 0.4])
        transfer_type = np.random.choice(["Fresh", "Frozen"], p=[0.4, 0.6])
        
        # --- Synthetic "Ground Truth" Logic ---
        # Base success rate
        success_prob = 0.65
        if age > 35: success_prob -= 0.15
        if age > 40: success_prob -= 0.35
        if bmi > 35 or bmi < 18: success_prob -= 0.1
        if fsh > 15: success_prob -= 0.2
        
        is_success = 1 if np.random.random() < success_prob else 0
        
        # Multiple Pregnancy Risk Logic (High risk if young + multiple embryos implied)
        is_multiple = 0
        if is_success:
            risk_factor = 0.05 # Base risk
            if age < 35: risk_factor += 0.15 # Younger women have higher twin rates if 2 embryos
            if np.random.random() < risk_factor:
                is_multiple = 1

        data.append({
            "age": age,
            "bmi": bmi,
            "duration_infertility_years": np.random.randint(0, 8),
            "amh_ng_ml": round(amh, 2),
            "fsh_iu_l": round(fsh, 2),
            "diagnosis_male_factor": male_factor,
            "transfer_type": transfer_type,
            "outcome_live_birth": is_success,
            "risk_multiple_pregnancy": is_multiple
        })
    
    df = pd.DataFrame(data)
    df.to_csv(filename, index=False)
    print("✅ New dataset created successfully!")

# --- REQUEST SCHEMA ---
class PatientData(BaseModel):
    age: int
    bmi: float
    duration: int
    amh: float
    fsh: float
    maleFactor: str
    spermConc: str = "" 
    protocol: str
    transferType: str

    @validator('age', 'duration', pre=True)
    def parse_int(cls, v):
        return int(v) if str(v).isdigit() else 0

    @validator('bmi', 'amh', 'fsh', pre=True)
    def parse_float(cls, v):
        try:
            return float(v)
        except:
            return 0.0

# --- STARTUP EVENT (The "Self-Healing" Logic) ---
@app.on_event("startup")
def load_and_train_model():
    global model_viability, model_multiples
    
    # 1. Check if file exists. If not, make it.
    if not os.path.exists(CSV_FILENAME):
        generate_fallback_csv(CSV_FILENAME)

    # 2. Try to read it. If corrupted, DELETE and REGENERATE.
    try:
        print("Training AI Models...")
        df = pd.read_csv(CSV_FILENAME)
    except Exception as e:
        print(f"⚠️ CSV Corrupted ({e}). Deleting and regenerating...")
        os.remove(CSV_FILENAME)
        generate_fallback_csv(CSV_FILENAME)
        df = pd.read_csv(CSV_FILENAME)
        
    # 3. Train the Brain
    try:
        df['is_male'] = df['diagnosis_male_factor']
        df['is_frozen'] = df['transfer_type'].apply(lambda x: 1 if x == 'Frozen' else 0)
        
        features = ['age', 'bmi', 'duration_infertility_years', 'amh_ng_ml', 'fsh_iu_l', 'is_male', 'is_frozen']
        
        X = df[features]
        y_via = df['outcome_live_birth']
        y_mult = df['risk_multiple_pregnancy']

        model_viability = RandomForestClassifier(n_estimators=100, max_depth=10).fit(X, y_via)
        model_multiples = RandomForestClassifier(n_estimators=100, max_depth=5).fit(X, y_mult)
        print("✅ AI Ready to Predict!")
        
    except Exception as e:
        print(f"❌ CRITICAL ERROR during training: {e}")

# --- API ENDPOINT ---
@app.post("/predict")
def predict_ivf_outcome(data: PatientData):
    if model_viability is None:
        raise HTTPException(status_code=500, detail="Model not ready.")

    # Convert Frontend Inputs to Model Features
    input_vector = np.array([[
        data.age,
        data.bmi,
        data.duration,
        data.amh,
        data.fsh,
        1 if data.maleFactor == "yes" else 0,
        1 if data.transferType == "frozen" else 0
    ]])

    # Get Probability (0-100)
    success_prob = model_viability.predict_proba(input_vector)[0][1] * 100
    multi_prob = model_multiples.predict_proba(input_vector)[0][1] * 100

    # Rules Engine for "Warnings"
    risks = []
    
    # 1. Multiple Pregnancy Risk
    if multi_prob > 20:
        risks.append({"id": "mult", "label": f"High Risk: Multiple Gestation ({int(multi_prob)}%)", "severity": "warning"})
        
    # 2. Genetic Risk (Trisomy) - Based on Biological Fact (Age)
    if data.age >= 40:
         risks.append({"id": "tri", "label": "High Risk: Aneuploidy / Trisomy 21", "severity": "danger"})
    elif data.age >= 37:
         risks.append({"id": "tri_warn", "label": "Elevated Genetic Risk", "severity": "warning"})

    # 3. Ovarian Reserve Warning
    if data.amh < 0.8:
         risks.append({"id": "dor", "label": "Diminished Ovarian Reserve", "severity": "warning"})

    return {
        "viability": round(success_prob, 1),
        "risks": risks,
        "timestamp": "Live AI Inference"
    }