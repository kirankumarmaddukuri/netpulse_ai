
import pandas as pd

# Load dataset
df = pd.read_csv("training/dataset/network_metrics.csv")

# Required columns
features = [
    "latency",
    "jitter",
    "packet_loss",
    "throughput",
    "cpu_usage",
    "memory_usage",
    "temperature",
    "alarm_count"
]

target = "outage"

# Check columns
print("Dataset shape:", df.shape)
print("\nMissing values:")
print(df[features + [target]].isnull().sum())

# Check target distribution
print("\nOutage distribution:")
print(df[target].value_counts())

# Check target classes
print("\nUnique outage values:")
print(df[target].unique())

# Check feature data types
print("\nData types:")
print(df[features + [target]].dtypes)

# Check missing or invalid target values
if df[target].isnull().any():
    print("\nERROR: Missing outage labels!")

elif not set(df[target].unique()).issubset({0, 1}):
    print("\nERROR: Outage must contain only 0 and 1!")

else:
    print("\nDataset basic validation passed!")
