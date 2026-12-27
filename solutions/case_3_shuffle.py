"""A card shuffler.

Every order of the deck should be equally likely.

Symptom: each single shuffle looks random.
What theory knows: every card is equally likely to end in every place.

This is the repaired version.
"""

def shuffle(rng, cards):
    """Return the cards in random order."""
    cards = list(cards)
    n = len(cards)
    for i in range(n - 1, -1, -1):
        j = int((i + 1) * rng.random())
        cards[i], cards[j] = cards[j], cards[i]
    return cards
