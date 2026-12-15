# NetPulse AI – Machine Learning Service

## AI-Powered Network Outage Prediction

The NetPulse AI Machine Learning Service is a Python-based inference service responsible for predicting potential network outages using a trained Random Forest machine-learning model.

The service is developed using Python, FastAPI, and scikit-learn. It receives network performance metrics from the Spring Boot backend, processes the input features, performs model inference, and returns outage prediction results.

The Spring Boot backend handles business logic, database persistence, alert generation, and incident management. The Python service is dedicated to machine-learning inference.

---

## 1. Responsibilities of the ML Service

The ML service is responsible for:

- Receiving network performance metrics from the Spring Boot backend.
- Validating incoming prediction requests.
- Preparing input features for model inference.
- Loading the trained Random Forest model.
- Predicting network outage probability.
- Determining the corresponding risk level.
- Returning prediction results through REST APIs.
- Providing model version information.

The ML service does not directly manage network towers, alerts, incidents, or PostgreSQL application records.

---

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Python | Machine-learning development |
| FastAPI | REST API development |
| scikit-learn | Machine-learning model framework |
| Random Forest | Outage prediction algorithm |
| NumPy | Numerical operations, if used by the inference pipeline |
| Pandas | Data processing, if used by the inference pipeline |
| Joblib / Pickle | Model serialization and loading, depending on the saved artifact |
| Uvicorn | ASGI server |
| Pydantic | Request and response validation |

---

## 3. High-Level Architecture

```text
          Spring Boot Backend
                   |
                   |
            PredictionService
                   |
                   v
             MLServiceClient
                   |
                   |
              REST Request
                   |
                   v
           Python FastAPI Service
                   |
                   v
          Request Validation
                   |
                   v
           Feature Preparation
                   |
                   v
          Random Forest Model
                   |
                   v
             Model Inference
                   |
                   v
          Outage Probability
                   |
                   v
             Risk Assessment
                   |
                   v
           Prediction Response
                   |
                   v
          Spring Boot Backend
                   |
                   v
          OutagePrediction
              PostgreSQL
```

### Architecture Responsibilities

**Spring Boot Backend**
- Collects and manages network metrics.
- Sends prediction requests to the ML service.
- Stores prediction results.
- Applies operational alert rules.

**Python FastAPI Service**
- Accepts network metric features.
- Validates and prepares the input.
- Executes model inference.
- Returns prediction results.

**Random Forest Model**
- Processes network performance features.
- Predicts outage probability.
- Provides the model output used by the backend.

---

## 4. Machine Learning Model

The project uses a trained Random Forest model for network outage prediction.

### Random Forest

Random Forest is an ensemble machine-learning algorithm that combines multiple decision trees to produce a prediction.

For classification tasks, individual trees contribute predictions that are combined to produce the final classification.

If the model supports probability estimation, the service can retrieve class probabilities using the model's probability prediction functionality.

### Model Responsibilities

The trained model is used to:

- Analyze network performance metrics.
- Identify patterns associated with network outages.
- Estimate outage probability.
- Support network risk classification.

### Model Artifact

The trained model is serialized and stored as a `.pkl` file.

Example placeholder:

```text
models/
└── random_forest_model.pkl
```

The actual model filename and path must match the inference implementation.

**Important:** The model artifact must be obtained from the project team or training pipeline. The inference service must use the correct trained model.

---

## 5. Network Metrics and Model Features

The overall monitoring system collects the following network metrics:

| Metric | Description |
|---|---|
| Latency | Time taken for network communication |
| Jitter | Variation in packet delay |
| Packet Loss | Percentage of packets lost during transmission |
| Throughput | Network data transfer rate |
| CPU Usage | Processor utilization |
| Memory Usage | Memory utilization |
| Temperature | Equipment temperature |
| Alarm Count | Number of recorded network alarms |

The exact features used by the Random Forest model must be verified against the model training code.

**Important:** The inference service must use exactly the same feature names, order, units, encoding, and preprocessing as the training pipeline.

Do not assume that every collected metric is necessarily a model input.

---

## 6. Prediction Workflow

The ML prediction workflow is as follows:

1. Spring Boot collects network performance metrics.
2. `PredictionService` prepares the prediction request.
3. `MLServiceClient` sends the request to FastAPI.
4. FastAPI receives and validates the input.
5. The service prepares the model input features.
6. The trained Random Forest model performs inference.
7. The service obtains the model prediction and, where supported, outage probability.
8. The service determines the risk level according to the configured prediction logic.
9. FastAPI returns the prediction response.
10. Spring Boot saves the result as an `OutagePrediction` record.

---

## 7. API Integration

The ML service communicates with the Spring Boot backend through REST APIs.

### API Configuration

The following details must be confirmed from the actual FastAPI source code:

| Configuration | Value |
|---|---|
| Framework | FastAPI |
| Server | Uvicorn |
| Host | Project-specific |
| Port | Project-specific |
| Prediction endpoint | Project-specific |
| Request schema | Defined by the FastAPI implementation |
| Response schema | Prediction response contract |

### Expected Prediction Response Contract

The backend integration expects the prediction response to contain the following information:

```json
{
  "outage_prediction": 1,
  "outage_probability": 0.78,
  "risk_level": "HIGH",
  "model_version": "1.0"
}
```

This is an illustrative response structure. Confirm the exact JSON types, field names, and probability calculation against the actual FastAPI implementation.

### Response Field Description

| Field | Description |
|---|---|
| `outage_prediction` | Model's predicted outage class |
| `outage_probability` | Estimated outage probability |
| `risk_level` | Assigned network risk category |
| `model_version` | Version of the deployed model |

The example probability of `0.78` represents 78%.

The backend and frontend must use a consistent probability representation.

---

## 8. Installation and Setup

### Prerequisites

Install the following:

- Python version supported by the project's dependencies.
- pip
- FastAPI
- Uvicorn
- scikit-learn
- Git
- Trained Random Forest model artifact.

### Step 1: Clone the Repository

Use the ML service repository URL supplied by the project team.

```bash
git clone <ML_SERVICE_REPOSITORY_URL>
cd <ML_SERVICE_REPOSITORY_FOLDER>
```

### Step 2: Create a Virtual Environment

On Windows:

```cmd
python -m venv .venv
```

Activate it using Windows Command Prompt:

```cmd
.venv\Scripts\activate
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

On macOS/Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### Step 3: Install Dependencies

If the repository contains `requirements.txt`:

```bash
pip install -r requirements.txt
```

If the dependency file is not available, obtain the correct package versions from the ML project team rather than installing arbitrary versions.

### Step 4: Verify the Model Artifact

Ensure that the trained `.pkl` file is available at the path expected by the inference code.

For example:

```text
ML-Service/
│
├── app/
├── models/
│   └── random_forest_model.pkl
├── requirements.txt
└── README.md
```

This is an illustrative directory structure, not a verified representation of the current repository.

---

## 9. Start the FastAPI Service

The following is a generic Uvicorn command.

Replace the module name and application variable with the actual values in the project:

```bash
uvicorn <MODULE_NAME>:<APP_VARIABLE> --host 127.0.0.1 --port <ML_SERVICE_PORT>
```

For example, if the application is defined in `main.py` as `app`, the command would use `main:app`.

The actual port must match the configuration used by the Spring Boot `MLServiceClient`.

Once the service starts, verify its availability using the configured host and port.

FastAPI commonly provides interactive API documentation at:

```text
http://127.0.0.1:<ML_SERVICE_PORT>/docs
```

This URL is available when the service's Swagger documentation is enabled.

---

## 10. Integration with Spring Boot

The Python service is integrated with the backend through the following components:

- `PredictionService`
- `MLServiceClient`
- `PredictionRequestDTO`
- `PredictionResponseDTO`

### Integration Workflow

```text
NetworkMetric
      |
      v
PredictionService
      |
      v
MLServiceClient
      |
      v
FastAPI Prediction API
      |
      v
Random Forest Model
      |
      v
PredictionResponseDTO
      |
      v
PredictionService
      |
      v
OutagePrediction
      |
      v
PostgreSQL
```

Spring Boot remains responsible for:

- Saving prediction records.
- Managing tower and metric relationships.
- Evaluating alert rules.
- Creating alerts and incidents.
- Exposing prediction information to the React frontend.

The Python service only performs model inference and returns its results.

---

## 11. Model Training and Inference Consistency

A critical requirement is maintaining consistency between model training and inference.

The following must remain identical:

- Feature names.
- Feature ordering.
- Data types.
- Feature units.
- Missing-value handling.
- Encoding.
- Scaling or other preprocessing, if applicable.
- Model class and probability interpretation.

If preprocessing is part of the training pipeline, it should be included in the saved inference pipeline or reproduced identically during inference.

A mismatch between training and inference can produce incorrect or unreliable predictions.

---

## 12. Error Handling and Troubleshooting

| Problem | Possible Checks |
|---|---|
| FastAPI service does not start | Verify Python installation, dependencies, module name, and application variable. |
| Model file not found | Check the model path and ensure the correct `.pkl` artifact is available. |
| Backend cannot connect to FastAPI | Verify the ML service host, port, and backend client configuration. |
| Invalid request error | Compare incoming JSON fields and data types with the Pydantic request model. |
| Prediction fails | Inspect FastAPI logs, input features, and model compatibility. |
| Unexpected predictions | Verify training/inference feature order, units, preprocessing, and model version. |
| Probability field is missing | Confirm that the trained model supports probability estimation and inspect inference logic. |
| Dependency errors | Activate the correct virtual environment and install the pinned dependencies. |

---

## 13. Important Development Notes

- The ML service is dedicated to outage inference.
- Spring Boot owns application persistence and business logic.
- Keep the trained model artifact synchronized with the inference implementation.
- Do not change feature order without updating the model pipeline and backend request mapping.
- Use the same preprocessing during training and inference.
- Validate incoming prediction requests.
- Handle model-loading and inference errors appropriately.
- Keep model artifacts and dependency versions documented.
- Do not expose unnecessary internal model details through public APIs.
- Confirm the actual endpoint, host, port, and JSON schema against the checked-out source code.

---

## 14. Team Member Setup Checklist

- [ ] Obtain the ML service repository.
- [ ] Install the supported Python version.
- [ ] Create and activate a virtual environment.
- [ ] Install dependencies from `requirements.txt`.
- [ ] Obtain the trained Random Forest `.pkl` model.
- [ ] Verify the model path in the inference code.
- [ ] Confirm model feature names and feature ordering.
- [ ] Confirm the FastAPI module and application variable.
- [ ] Confirm the prediction API endpoint and port.
- [ ] Start the FastAPI service.
- [ ] Test the prediction endpoint using the documented request schema.
- [ ] Verify the response fields and probability representation.
- [ ] Configure the Spring Boot `MLServiceClient` with the correct service URL.
- [ ] Test end-to-end prediction integration with Spring Boot.

---

## 15. Conclusion

The NetPulse AI Machine Learning Service provides the predictive intelligence behind the network monitoring platform.

By combining Python, FastAPI, scikit-learn, and a trained Random Forest model, it analyzes network performance metrics and estimates potential outage risk.

Integrated with the Spring Boot backend, the service enables the overall system to identify potential network failures, support proactive monitoring, and trigger appropriate operational workflows.

The ML service operates as a dedicated inference component within the larger NetPulse AI architecture.
