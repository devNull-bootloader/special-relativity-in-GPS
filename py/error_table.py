import json
import error_model as em

STEP_S = 15

def make_table():
    times = range(0, 86400 + 1, STEP_S)
    systems = {}
    for name, s in em.SYSTEMS.items():
        ecc, sag = [], []
        for t in times:
            e_ns, s_ns = em.bounded_ns(name, t)
            ecc.append(round(float(e_ns), 4))
            sag.append(round(float(e_ns), 4))
        systems[name] = {
            "net_us_per_day": s["net_us_per_day"],
            "ecc_ns": ecc,
            "sagnac_ns": sag
        }

    return json.dumps({
        "step_s": STEP_S,
        "time_scale": em.TIME_SCALE,
        "bearing_deg": em.BEARING_DEG,
        "station": list(em.STATION),
        "c": em.c,
        "ns_to_m": em.NS_TO_M,
        "systems": systems
    })
