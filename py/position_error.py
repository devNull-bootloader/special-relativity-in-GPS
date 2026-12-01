import json
import numpy as np

position_error_per_day_km = 11.5
frames = 24
time_step = 1


def make_data(csv_text):
    time_hours = np.arange(frames) * time_step

    corrected_distance = np.zeros(frames)
    uncorrected_distance = position_error_per_day_km / 24 * time_hours

    np.random.seed(42)
    corrected_distance += np.random.normal(0, 0.001, frames)

    return json.dumps({
        "fps": 5,
        "hours": time_hours.tolist(),
        "corrected": corrected_distance.tolist(),
        "uncorrected": uncorrected_distance.tolist()
    })
