# The trail scrolls sideways again and clips its tooltips.
s/(\.competency-trail \{\n    display: flex;)/$1\n    overflow-x: auto;/;
