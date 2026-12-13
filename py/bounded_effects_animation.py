import json
import numpy as np
from bounded_utilities import *

# Constants
SIM_HOURS = 24
FRAMES = 480
TIME_STEP_HOURS = SIM_HOURS / FRAMES
EARTH_ROTATION_PER_FRAME = 2 * np.pi / FRAMES

# Satellite data
SATELLITES = [
    ("GPS", 20200, 0.015, "#44ff44"),
    ("Galileo", 23222, 0.000394, "#44aaff"),
    ("GLONASS", 19100, 0.0015, "#ff4444"),
    ("BeiDou", 21528, 0.006801, "aa44ff")
]

# Ground station
GROUND_LAT = 53.1
GROUND_LON = 8.8
GROUND_ALT = 10
ground_ecef = latlon_to_ecef(GROUND_LAT, GROUND_LON, GROUND_ALT)

# Pre-compute satellite orbital parameters
sat_data = []
for name, alt_km, e, color in SATELLITES:
    r_orbit_m = R_EARTH + alt_km * 1000
    a = r_orbit_m
    period_s = 2 * np.pi * np.sqrt(a**3 / GM)
    period_h = period_s / 3600
    angular_velocity = 2 * np.pi / period_s

    sat_data.append({
        "name": name,
        "alt_km": alt_km,
        "a": a,
        "e": e,
        "period_s": period_s,
        "period_h": period_h,
        "angular_velocity": angular_velocity,
        "color": color,
        "radius_km": r_orbit_m / 1000
    })

# Pre-compute frame data
frame_data = []
for frame in range(FRAMES):
    elapsed_hours = frame * TIME_STEP_HOURS
    elapsed_s = elapsed_hours * 3600
    earth_angle = frame * EARTH_ROTATION_PER_FRAME

    sat_positions = []
    for sat in sat_data:
        M = (2 * np.pi * elapsed_s) / sat["period_s"]
        M = M % (2 * np.pi)

        E = kepler_solver(M, sat["e"])
        nu = true_anomaly(E, sat["e"])

        r = satellite_distance(sat["a"], sat["e"], nu)
        v = satellite_velocity(sat["a"], sat["e"], nu)

        x_orb = r * np.cos(nu)
        y_orb = r * np.sin(nu)
        z_orb = 0

        x_sat = (r / 1000) * np.cos(nu)
        y_sat = (r / 1000) * np.sin(nu)

        orient_length = sat["radius_km"] * 0.12
        x_toward = x_sat - orient_length * np.cos(nu)
        y_toward = y_sat - orient_length * np.sin(nu)

        ecc_corr = eccentricity_correction_ns(sat["a"], sat["e"], E, sat["period_s"])
        r_sat_ecef = satellite_position_ecef(r, nu - earth_angle)
        sagnac_corr = sagnac_correction_ns(r_sat_ecef, ground_ecef)
        bounded_total = ecc_corr + sagnac_corr
        position_error_km = bounded_total * 0.0003

        sat_positions.append({
            "x": x_sat,
            "y": y_sat,
            "x_toward": x_toward,
            "y_toward": y_toward,
            "ecc": ecc_corr,
            "sagnac": sagnac_corr,
            "bounded_total": bounded_total,
            "position_error_km": position_error_km
        })

        frame_data.append({
            "earth_angle": earth_angle,
            "sat_positions": sat_positions,
        })


def make_data(csv_text):
    # Reorganize per satellite for browser
    sats = []
    for i, sat in enumerate(sat_data):
        sats.append({
            "name": sat["name"],
            "alt_km": sat["alt_km"],
            "e": sat["e"],
            "radius_km": sat["radius_km"],
            "color": sat["color"],
            "x": [f["sat_positions"][i]["x"] for f in frame_data],
            "y": [f["sat_positions"][i]["y"] for f in frame_data],
            "x_toward": [f["sat_positions"][i]["x_toward"] for f in frame_data],
            "y_toward": [f["sat_positions"][i]["y_toward"] for f in frame_data],
            "ecc": [f["sat_positions"][i]["ecc"] for f in frame_data],
            "sagnac": [f["sat_positions"][i]["sagnac"] for f in frame_data],
            "bounded": [f["sat_positions"][i]["bounded_total"] for f in frame_data],
        })

    return json.dumps({
        "fps": 20,
        "earth_radius_km": R_EARTH / 1000,
        "earth_angle": [f["earth_angle"] for f in frame_data],
        "ground_km": [ground_ecef[0] / 1000, ground_ecef[1] / 1000],
        "sats": sats,
    })
