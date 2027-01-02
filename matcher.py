"""Find the character whose profile is closest to the user's ideal partner."""
import json
import math
from functools import lru_cache

EMBED_MODEL = "gemini-embedding-2"

with open("characters.json", encoding="utf-8") as file:
    CHARACTERS = json.load(file)


def embed(client, text):
    result = client.models.embed_content(model=EMBED_MODEL, contents=text)
    return result.embeddings[0].values


@lru_cache  # each profile is embedded once, then remembered
def profile_vector(client_factory, name, profile):
    return embed(client_factory(), f"title: {name} | text: {profile}")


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
