import re
import difflib
import os
import csv

# --- Labeled training dataset for dynamic ML training ---
CATEGORY_DATA = [
    # Plumbing
    ("water leaking from tap in block A toilet", "Plumbing"),
    ("toilet flush not working wing B floor 2", "Plumbing"),
    ("clogged washbasin drain block A", "Plumbing"),
    ("water pipe burst mess washroom flooding", "Plumbing"),
    ("shower tap broken bathroom", "Plumbing"),
    ("leak water overflow bathroom", "Plumbing"),
    ("drain blockage sink water backflow", "Plumbing"),
    # Electrical
    ("ceiling fan not rotating in room 304-B", "Electrical"),
    ("corridor tube light light bulb fused", "Electrical"),
    ("switchboard sparks coridore", "Electrical"),
    ("power socket plug study table not working", "Electrical"),
    ("electric shock from water cooler", "Electrical"),
    ("AC heater not cooling power trip", "Electrical"),
    ("short circuit Corridor light wire sparking", "Electrical"),
    # Sanitation
    ("dustbin overflowing mess hall corridor", "Sanitation"),
    ("dirty corridor smell trash garbage floor", "Sanitation"),
    ("mosquito pest infestation mess area", "Sanitation"),
    ("corridor sweep clean dust hygiene", "Sanitation"),
    ("litter in lounge trash dump room", "Sanitation"),
    # Security
    ("room door lock broken key stuck door open", "Security"),
    ("suspicious stranger wandering corridor wing D", "Security"),
    ("laptop stolen common room block D study table", "Security"),
    ("hostel main gate security officer help lock", "Security"),
    ("unauthorized intruder entry block floor", "Security"),
    ("window lock damaged intruder hazard", "Security")
]

PRIORITY_DATA = [
    # High Priority
    ("spark switchboard fire risk corridor short circuit", "High"),
    ("electric shock cooler metallic touch", "High"),
    ("intruder suspicious stranger room wing D security", "High"),
    ("stolen laptop theft security emergency", "High"),
    ("medical emergency bleeding chest pain breathing room", "High"),
    ("door main lock broken wing safety", "High"),
    ("fire smoke canteen mess floor", "High"),
    # Medium Priority
    ("water leaking overflowing pipe tap restroom", "Medium"),
    ("clogged toilet washbasin blockage flush", "Medium"),
    ("fan stuck speed 5 humming sound room", "Medium"),
    ("tube light light corridor dark night", "Medium"),
    ("room wifi router not working study", "Medium"),
    # Low Priority
    ("overflowing dustbin garbage corridor clean mess", "Low"),
    ("dirty corridor needs sweeping dust bin lounge", "Low"),
    ("mosquito spray pest cleaning request corridor", "Low"),
    ("dusty table chair study room block A", "Low")
]

# --- Check ML Libraries Availability ---
try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.linear_model import LogisticRegression
    HAS_ML = True
except ImportError:
    HAS_ML = False

class AIEngine:
    def __init__(self):
        self.has_ml = HAS_ML
        self.category_vectorizer = None
        self.category_model = None
        self.priority_vectorizer = None
        self.priority_model = None

        if self.has_ml:
            try:
                self._train_models()
                print("HostelCare AI ML Engine initialized successfully with scikit-learn models.")
            except Exception as e:
                self.has_ml = False
                print(f"Error training ML models: {e}. Falling back to Rule-based engine.")
        else:
            print("scikit-learn not found. Running HostelCare AI in Rule-based fallback mode.")

    def _train_models(self):
        # Look for the dataset file
        csv_filename = "hostel_complaints_dataset (1).csv"
        if not os.path.exists(csv_filename):
            csv_filename = "hostel_complaints_dataset.csv"

        cat_texts = []
        cat_labels = []
        pri_texts = []
        pri_labels = []

        if os.path.exists(csv_filename):
            print(f"Loading training data from {csv_filename}...")
            try:
                # Mapping of dataset categories to UI standard categories
                cat_map = {
                    "electrical": "Electrical",
                    "wifi": "Electrical",
                    "plumbing": "Plumbing",
                    "cleanliness": "Sanitation",
                    "sanitation": "Sanitation",
                    "safety": "Security",
                    "security": "Security",
                    "food": "Sanitation"
                }
                
                with open(csv_filename, mode='r', encoding='utf-8') as f:
                    reader = csv.DictReader(f)
                    for row in reader:
                        text = row.get("complaint_text", "")
                        category = row.get("category", "")
                        priority = row.get("priority", "")
                        
                        if text:
                            # Normalize text
                            text_lower = text.lower()
                            # Standardize category labels
                            norm_cat = cat_map.get(category.lower(), category.capitalize())
                            # Standardize priority labels
                            norm_pri = "High" if priority.lower() == "critical" else priority.capitalize()
                            
                            cat_texts.append(text_lower)
                            cat_labels.append(norm_cat)
                            
                            pri_texts.append(text_lower)
                            pri_labels.append(norm_pri)
            except Exception as e:
                print(f"Error reading CSV: {e}. Falling back to default training data.")
                cat_texts, cat_labels, pri_texts, pri_labels = [], [], [], []

        # Fallback to hardcoded training data if CSV loading failed or was empty
        if not cat_texts:
            print("Using default hardcoded training dataset.")
            cat_texts = [d[0] for d in CATEGORY_DATA]
            cat_labels = [d[1] for d in CATEGORY_DATA]
            pri_texts = [d[0] for d in PRIORITY_DATA]
            pri_labels = [d[1] for d in PRIORITY_DATA]

        # 1. Train Category Classifier
        self.category_vectorizer = TfidfVectorizer(lowercase=True, stop_words='english', ngram_range=(1, 2))
        x_cat = self.category_vectorizer.fit_transform(cat_texts)
        self.category_model = LogisticRegression(C=1.0)
        self.category_model.fit(x_cat, cat_labels)

        # 2. Train Priority Classifier
        self.priority_vectorizer = TfidfVectorizer(lowercase=True, stop_words='english', ngram_range=(1, 2))
        x_pri = self.priority_vectorizer.fit_transform(pri_texts)
        self.priority_model = LogisticRegression(C=1.0)
        self.priority_model.fit(x_pri, pri_labels)

    def predict_category(self, title, description):
        text = f"{title} {description}".lower()
        
        if self.has_ml:
            try:
                vec = self.category_vectorizer.transform([text])
                pred = self.category_model.predict(vec)[0]
                return pred
            except Exception:
                pass
                
        # Fallback Rule-based category matching
        if re.search(r"leak|water|tap|pipe|flush|drain|toilet|washbasin|clog|plumb|shower|sink|puddle", text):
            return "Plumbing"
        elif re.search(r"light|fan|bulb|switch|wire|power|electricity|spark|shock|heater|ac|socket|plug|electric|fused", text):
            return "Electrical"
        elif re.search(r"clean|garbage|sweep|smell|trash|mess|mosquito|pest|dustbin|dirty|odour|litter", text):
            return "Sanitation"
        elif re.search(r"lock|key|theft|stolen|stranger|gate|intruder|break-in|robbery|thief|suspicious", text):
            return "Security"
        return "Other"

    def predict_priority(self, title, description):
        text = f"{title} {description}".lower()
        
        if self.has_ml:
            try:
                vec = self.priority_vectorizer.transform([text])
                pred = self.priority_model.predict(vec)[0]
                return pred
            except Exception:
                pass
                
        # Fallback Rule-based priority matching
        if re.search(r"spark|shock|short circuit|burning|smell|fire|bleeding|chest pain|unconscious|intruder|thief|stolen|theft|rob|broken lock", text):
            return "High"
        elif re.search(r"leak|water overflowing|clog|stuck|broken|wifi down|no light|fused", text):
            return "Medium"
        return "Low"

    def check_duplicate(self, title, block, active_complaints):
        """
        Check if there is an active complaint in the same block with similar content.
        Uses Python's SequenceMatcher for text string similarity.
        """
        if not title or len(title) < 5:
            return None

        clean_title = title.lower()
        block_complaints = [c for c in active_complaints if c.get("block") == block and c.get("status") != "Resolved"]

        for comp in block_complaints:
            comp_title = comp.get("title", "").lower()
            similarity = difflib.SequenceMatcher(None, clean_title, comp_title).ratio()
            
            # 45% similarity triggers duplicate alert
            if similarity >= 0.45:
                return {
                    "id": comp.get("id"),
                    "title": comp.get("title"),
                    "room": comp.get("room"),
                    "similarity": round(similarity * 100, 1)
                }
        return None
