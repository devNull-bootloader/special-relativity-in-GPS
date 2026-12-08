import json
import numpy as np

# Constants
GM = 3.986e14
R_EARTH = 6.371e6
SIM_HOURS = 24
FRAMES = 480
TIME_STEP_HOURS = SIM_HOURS / FRAMES
EARTH_ROTATION_PER_FRAME = 2 * np.pi / FRAMES

# Satellite data (name, altitude_km, orbital_radius_m, dilation_us_per_day, color)
SATELLITES = [
    ("ISS", 400, 6.771e6, -24.7, "#ff4444"),
    ("Null-altitude", 3186, 9.557e6, 0.0, "#ffaa00"),
    ("GPS", 20200, 26.57e6, 38.5, "#44ff44"),
    ("Galileo", 23222, 29.6e6, 40.7, "#44aaff"),
    ("Geostationary", 35786, 42.164e6, 46.5, "#aa44ff")
]

def make_data(csv_text):
    # Pre-compute orbital parameters
    sat_data = []
    for name, alt_km, r_m, dilation, color in SATELLITES:
        period_seconds = 2 * np.pi * np.sqrt(r_m**3 / GM)
        period_hours = period_seconds / 3600
        angular_velocity = 2 * np.pi / period_seconds
        sat_data.append({
            "name": name,
            "alt_km": alt_km,
            "radius_m": r_m,
            "radius_km": r_m / 1000,
            "dilation_us_per_day": dilation,
            "color": color,
            "period_hours": period_hours,
            "angular_velocity": angular_velocity
        })

    # Pre-compute frame data
    frame_data = []
    for frame in range(FRAMES):
        elapsed_hours = frame * TIME_STEP_HOURS
        elapsed_seconds = elapsed_hours * 3600
        earth_angle = frame * EARTH_ROTATION_PER_FRAME

        sat_positions = []
        for sat in sat_data:
            angle = sat["angular_velocity"] * elapsed_seconds
            x_sat = sat["radius_km"] * np.cos(angle)
            y_sat = sat["radius_km"] * np.sin(angle)

            orient_length = sat["radius_km"] * 0.12
            x_toward_earth = x_sat - orient_length * np.cos(angle)
            y_toward_earth = y_sat - orient_length * np.sin(angle)

            cumulative_dilation = sat["dilation_us_per_day"] * (elapsed_hours / SIM_HOURS)

            sat_positions.append({
                "x": x_sat,
                "y": y_sat,
                "x_toward": x_toward_earth,
                "y_toward": y_toward_earth,
                "dilation": cumulative_dilation
            })

        frame_data.append({
            "earth_angle": earth_angle,
            "sat_positions": sat_positions
        })

    # Reorganize per satellite for browser
    sats = []
    for i, sat in enumerate(sat_data):
        sats.append({
            "name": sat["name"],
            "alt_km": sat["alt_km"],
            "radius_km": sat["radius_km"],
            "dilation_us_per_day": sat["dilation_us_per_day"],
            "color": sat["color"],
            "x": [f["sat_positions"][i]["x"] for f in frame_data],
            "y": [f["sat_positions"][i]["y"] for f in frame_data],
            "x_toward": [f["sat_positions"][i]["x_toward"] for f in frame_data],
            "y_toward": [f["sat_positions"][i]["y_toward"] for f in frame_data],
            "dilation": [f["sat_positions"][i]["dilation"] for f in frame_data]
        })

    return json.dumps({
        "fps": 20,
        "earth_radius_km": R_EARTH / 1000,
        "earth_angle": [f["earth_angle"] for f in frame_data],
        "sats": sats
    })
