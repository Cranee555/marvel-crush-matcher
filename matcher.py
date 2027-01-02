"""Find the character whose profile is closest to the user's ideal partner."""
import json
import math
from pathlib import Path

EMBED_MODEL = "gemini-embedding-2"
CACHE = Path("vectors.json")

with open("characters.json", encoding="utf-8") as file:
    CHARACTERS = json.load(file)


def embed(client, text):
    result = client.models.embed_content(model=EMBED_MODEL, contents=text)
    return result.embeddings[0].values


def profile_vector(client_factory, name, profile):
    """Embed a profile once and save it. A changed profile is embedded again."""
    saved = json.loads(CACHE.read_text()) if CACHE.exists() else {}
    key = f"{EMBED_MODEL}|title: {name} | text: {profile}"
    if key not in saved:
        saved[key] = embed(client_factory(), key.split("|", 1)[1])
        CACHE.write_text(json.dumps(saved))
    return saved[key]


def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (math.hypot(*a) * math.hypot(*b))


def rank(client_factory, ideal_partner, match_with):
    query = embed(client_factory(), f"task: search result | query: {ideal_partner}")
    scores = []
    for c in CHARACTERS:
        if match_with == "Anyone" or c["group"] == match_with.lower():
            vector = profile_vector(client_factory, c["name"], c["profile"])
            scores.append((cosine(query, vector), c["name"]))
    return [name for _, name in sorted(scores, reverse=True)]
