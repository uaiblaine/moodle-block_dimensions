# The star's accessible name says the action, not the card.
s/get_string\('favouritename', 'block_dimensions', \$name\)/get_string(\$isfavourite ? 'removefromfavourites' : 'addtofavourites', 'block_dimensions')/;
