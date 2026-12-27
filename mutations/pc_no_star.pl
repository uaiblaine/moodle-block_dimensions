# Offer the favourite star on every card, whatever the flag, the list's owner or the setting decided.
s/favourite_fields\(\n(\s+)\$offerstar,/favourite_fields(\n$1true,/;
