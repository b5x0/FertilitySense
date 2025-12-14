# FertilitySense

### AI-Powered Predictive Intelligence for IVF Success & Risk Management

**FertilitySense** is a clinical support tool designed to assist embryologists and fertility specialists. By leveraging historical clinical data and predictive algorithms, it estimates the probability of IVF success (Live Birth Rate) while simultaneously flagging critical risks such as Ovarian Hyperstimulation Syndrome (OHSS), Multiple Gestation, and Age-Related Aneuploidy.

---

## Key Features

* **Real-Time Prediction Engine:** Instantly calculates success probability based on 7+ biomarkers (AMH, FSH, BMI, Age, etc.).
* **Risk Stratification:** Automatically flags high-risk scenarios (e.g., >20% risk of Twins/Triplets).
* **Dynamic Data Generation:** Includes a self-healing backend that generates scientifically accurate synthetic training data based on HFEA (UK) statistical guidelines.
* **Doctor's Dashboard:** A clean, medical-grade UI for rapid patient assessment.

---

## Tech Stack

* **Frontend:** React (Vite), Tailwind CSS, Recharts (Data Visualization), Lucide React.
* **Backend:** Python (FastAPI), Uvicorn.
* **AI/ML:** Scikit-Learn (Random Forest Classifier), Pandas/NumPy for data processing.

---

## Future Roadmap: The "Bio-AI" Era

While the current MVP operates on **clinical phenotypes** (Age, BMI), our Phase 2 roadmap introduces **Genomic Precision**:

1. **PGT-P Integration:** Utilizing Polygenic Risk Scoring on pre-implantation embryos to predict complex health outcomes (Diabetes, Cardiac issues).
2. **Endometrial Transcriptomics:** AI analysis of uterine lining RNA to predict the precise implantation window.
3. **Patient Companion App:** A mobile interface for mental health support and direct clinic communication.

---

## Installation & Setup

### 1. Backend (The Intelligence)

Navigate to the backend folder and install the required libraries:

    cd backend
    pip install fastapi uvicorn pandas scikit-learn numpy pydantic

Run the server (this will automatically generate the dataset and train the AI model):

    uvicorn main:app --reload

The server will start at http://127.0.0.1:8000.

### 2. Frontend (The Dashboard)

Open a new terminal, navigate to the frontend folder, and start the React app:

    cd frontend
    npm install
    npm run dev

The dashboard will launch at http://localhost:5173.

---

## Usage Logic (How the AI Thinks)

The AI model is trained on a synthetic dataset mirroring real-world fertility decline curves:

* **Age > 35:** Success rates drop non-linearly (the "fertility cliff").
* **Multiple Embryo Transfer:** Increases success slightly but spikes "Multiple Gestation" risk significantly.
* **AMH Levels:** Correlate with oocyte yield (quantity) but not necessarily quality.
* **Genetic Risk:** Age is used as a proxy for chromosomal aneuploidy (Trisomy 21) based on standard medical statistics.

---

## Requirements (Python)

Save this list as "requirements.txt" in your backend folder for easy installation:

fastapi
uvicorn
pandas
numpy
scikit-learn
pydantic

---

Built for the Hackathon 2025.